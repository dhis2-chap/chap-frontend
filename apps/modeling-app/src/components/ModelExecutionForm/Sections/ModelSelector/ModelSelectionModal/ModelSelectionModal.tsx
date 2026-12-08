import { useMemo, useState } from 'react';
import {
    Button,
    ButtonStrip,
    Checkbox,
    IconArrowRight16,
    IconCalendar16,
    IconCheckmark16,
    IconDimensionData16,
    IconWorld16,
    Input,
    MenuItem,
    Modal,
    ModalActions,
    ModalContent,
    ModalTitle,
    MultiSelect,
    MultiSelectOption,
    SingleSelect,
    Tag,
    Tooltip,
} from '@dhis2/ui';
import { IconFlag16 } from '@dhis2/ui-icons';
import i18n from '@dhis2/d2-i18n';
import { PERIOD_TYPES } from '@dhis2-chap/core';
import cn from 'classnames';
import { AuthorAssessedStatus, type ModelSpecRead } from '@dhis2-chap/ui';
import { toDataTestKey } from '@/utils/dataTestKey';
import { ModelCommit } from '@/components/ModelCommit';
import { LearnLink } from '@/components/Learn';
import styles from './ModelSelectionModal.module.css';
import { ModelHealthBadge, ModelHealthNotice } from '@/components/ModelHealth/ModelHealth';
import { hasRevisionMismatch } from '@/utils/modelHealth';

type Props = {
    models?: ModelSpecRead[];
    /** Models already evaluated on this data, marked so they are not picked twice by mistake. */
    evaluatedIds?: number[];
    /** The list offers modeling packages, with one configured model standing for each, so the modal says packages instead of models. */
    packages?: boolean;
    onClose: () => void;
} & ({
    multiple?: false;
    selectedModel?: ModelSpecRead;
    onConfirm: (model: ModelSpecRead) => void;
} | {
    multiple: true;
    selectedModels: ModelSpecRead[];
    onConfirm: (models: ModelSpecRead[]) => void;
});

type ReadinessConfig = {
    label: string;
    description: string;
    color: string;
    rank: number;
};

const READINESS_BY_STATUS: Record<AuthorAssessedStatus, ReadinessConfig> = {
    [AuthorAssessedStatus.GREEN]: {
        label: i18n.t('Production'),
        description: i18n.t('Approved for general use.'),
        color: '#2e7d32',
        rank: 0,
    },
    [AuthorAssessedStatus.YELLOW]: {
        label: i18n.t('Testing'),
        description: i18n.t('Prepared for more extensive testing; not yet approved for production.'),
        color: '#f57f17',
        rank: 1,
    },
    [AuthorAssessedStatus.ORANGE]: {
        label: i18n.t('Limited'),
        description: i18n.t('Tested on a small dataset. Requires manual tuning and close monitoring.'),
        color: '#ef6c00',
        rank: 2,
    },
    [AuthorAssessedStatus.RED]: {
        label: i18n.t('Experimental'),
        description: i18n.t('An early prototype with no formal validation - only for initial experimentation.'),
        color: '#c62828',
        rank: 3,
    },
    [AuthorAssessedStatus.GRAY]: {
        label: i18n.t('Deprecated'),
        description: i18n.t('This model is not intended for use or has been deprecated.'),
        color: '#666666',
        rank: 4,
    },
};

const READINESS_FILTER_STATUSES = [
    AuthorAssessedStatus.GREEN,
    AuthorAssessedStatus.YELLOW,
    AuthorAssessedStatus.ORANGE,
    AuthorAssessedStatus.RED,
    AuthorAssessedStatus.GRAY,
];

const PERIOD_TYPE_LABELS: Record<string, string> = {
    month: i18n.t('Monthly'),
    MONTH: i18n.t('Monthly'),
    year: i18n.t('Yearly'),
    YEAR: i18n.t('Yearly'),
    week: i18n.t('Weekly'),
    WEEK: i18n.t('Weekly'),
    day: i18n.t('Daily'),
    DAY: i18n.t('Daily'),
    any: i18n.t('Any period'),
    ANY: i18n.t('Any period'),
};

const getReadiness = (model: ModelSpecRead): ReadinessConfig | undefined =>
    model.authorAssessedStatus
        ? READINESS_BY_STATUS[model.authorAssessedStatus]
        : undefined;

export const getAuthorLine = (model: ModelSpecRead): string => (
    [model.author || i18n.t('Unknown'), model.organization].filter(Boolean).join(' · ')
);

// Models without a supported period type run on any period, matching getPeriodLabel.
const normalizePeriodType = (periodType: unknown): string => (
    typeof periodType === 'string' ? periodType.toUpperCase() : PERIOD_TYPES.ANY
);

const getPeriodLabel = (model: ModelSpecRead): string => {
    const key = model.supportedPeriodType as string | undefined;

    if (!key) {
        return i18n.t('Any period');
    }

    return PERIOD_TYPE_LABELS[key] ?? key;
};

const getModelName = (model: ModelSpecRead): string =>
    model.displayName || model.name;

export const sortByReadiness = (models: ModelSpecRead[]): ModelSpecRead[] =>
    [...models].sort((a, b) => {
        const rankA = getReadiness(a)?.rank ?? Number.MAX_SAFE_INTEGER;
        const rankB = getReadiness(b)?.rank ?? Number.MAX_SAFE_INTEGER;

        if (rankA !== rankB) {
            return rankA - rankB;
        }

        return getModelName(a).localeCompare(getModelName(b));
    });

const getSelectButtonLabel = (multiple: boolean, isSelected: boolean): string => {
    if (multiple) {
        return isSelected ? i18n.t('Remove from selection') : i18n.t('Add to selection');
    }
    return isSelected ? i18n.t('Selected') : i18n.t('Use this model');
};

export const ModelSelectionModal = (props: Props) => {
    const { models, evaluatedIds = [], onClose, multiple, packages } = props;
    const [selectedIds, setSelectedIds] = useState<number[]>(() =>
        props.multiple ? props.selectedModels.map(model => model.id) : [],
    );
    const [search, setSearch] = useState('');
    const [periodTypeFilter, setPeriodTypeFilter] = useState<string>();
    const [statusFilters, setStatusFilters] = useState<string[]>([]);
    const [focusedId, setFocusedId] = useState<number | undefined>(undefined);

    const handleModalClose = () => {
        onClose();
    };

    const toggleSelected = (model: ModelSpecRead) => setSelectedIds(ids => ids.includes(model.id)
        ? ids.filter(id => id !== model.id)
        : [...ids, model.id]);

    const handleModelUse = (model: ModelSpecRead) => {
        if (props.multiple) {
            toggleSelected(model);
        } else {
            props.onConfirm(model);
            handleModalClose();
        }
    };

    const sortedModels = useMemo(
        () => sortByReadiness(models ?? []),
        [models],
    );

    // Ignore selected IDs whose model has since disappeared from the list.
    const selectedModels = sortedModels.filter(model => selectedIds.includes(model.id));

    const handleConfirmSelection = () => {
        if (props.multiple) {
            props.onConfirm(selectedModels);
            handleModalClose();
        }
    };

    const filteredModels = useMemo(() => {
        const query = search.trim().toLowerCase();

        return sortedModels.filter((model) => {
            const normalizedPeriodType = normalizePeriodType(model.supportedPeriodType);
            const matchesSearch = (
                !query
                || getModelName(model).toLowerCase().includes(query)
                || (model.description ?? '').toLowerCase().includes(query)
                || getAuthorLine(model).toLowerCase().includes(query)
            );
            const matchesPeriodType = (
                !periodTypeFilter
                || normalizedPeriodType === periodTypeFilter
                || normalizedPeriodType === PERIOD_TYPES.ANY
            );
            const matchesStatus = (
                statusFilters.length === 0
                || (model.authorAssessedStatus && statusFilters.includes(model.authorAssessedStatus))
            );

            return matchesSearch && matchesPeriodType && matchesStatus;
        });
    }, [periodTypeFilter, search, sortedModels, statusFilters]);

    const focusedModel = useMemo(
        () => filteredModels.find(model => model.id === focusedId) ?? filteredModels[0],
        [filteredModels, focusedId],
    );

    const focusedReadiness = focusedModel ? getReadiness(focusedModel) : undefined;
    const isModelSelected = (model: ModelSpecRead) => props.multiple
        ? selectedIds.includes(model.id)
        : props.selectedModel?.id === model.id;
    const isFocusedModelSelected = focusedModel ? isModelSelected(focusedModel) : false;
    const hasAuthorNote = focusedModel?.authorNote && focusedModel.authorNote !== 'No Author note yet';

    return (
        <Modal fluid onClose={handleModalClose}>
            <ModalTitle>{packages ? i18n.t('Select modeling packages') : multiple ? i18n.t('Select Models') : i18n.t('Select Model')}</ModalTitle>
            <ModalContent>
                <div className={styles.stage}>
                    <div className={cn(styles.wrapper, { [styles.multiple]: multiple })}>
                        <aside className={styles.rail}>
                            <div className={styles.controls}>
                                <Input
                                    dense
                                    placeholder={packages ? i18n.t('Search modeling packages') : i18n.t('Search models')}
                                    value={search}
                                    onChange={({ value }) => setSearch(value ?? '')}
                                />
                                <div className={styles.filters}>
                                    <SingleSelect
                                        dense
                                        clearable
                                        clearText={i18n.t('Clear')}
                                        selected={periodTypeFilter ?? ''}
                                        placeholder={i18n.t('Period type')}
                                        onChange={({ selected }) => setPeriodTypeFilter(selected || undefined)}
                                        dataTest="model-period-type-filter"
                                    >
                                        <MenuItem
                                            label={i18n.t('Monthly')}
                                            value={PERIOD_TYPES.MONTH}
                                        />
                                        <MenuItem
                                            label={i18n.t('Weekly')}
                                            value={PERIOD_TYPES.WEEK}
                                        />
                                    </SingleSelect>
                                    <MultiSelect
                                        dense
                                        selected={statusFilters}
                                        placeholder={i18n.t('Status')}
                                        prefix={i18n.t('Status')}
                                        clearable
                                        clearText={i18n.t('Clear statuses')}
                                        collapseSelectionAfter={1}
                                        inputMaxHeight="26px"
                                        onChange={({ selected }) => setStatusFilters(selected)}
                                        dataTest="model-status-filter"
                                    >
                                        {READINESS_FILTER_STATUSES.map(status => (
                                            <MultiSelectOption
                                                key={status}
                                                label={READINESS_BY_STATUS[status].label}
                                                value={status}
                                            />
                                        ))}
                                    </MultiSelect>
                                </div>
                            </div>

                            <ul className={styles.list}>
                                {filteredModels.map((model) => {
                                    const readiness = getReadiness(model);
                                    const isFocused = focusedModel?.id === model.id;
                                    const isSelected = isModelSelected(model);
                                    const modelStableId = model.name || String(model.id);

                                    return (
                                        <li key={model.id} className={styles.listRow}>
                                            {multiple && (
                                                <Checkbox
                                                    dense
                                                    className={styles.listCheckbox}
                                                    checked={isSelected}
                                                    disabled={hasRevisionMismatch(model) && !isSelected}
                                                    onChange={() => toggleSelected(model)}
                                                    label={<span className={styles.visuallyHidden}>{getModelName(model)}</span>}
                                                    dataTest={`model-toggle-${toDataTestKey(modelStableId)}`}
                                                />
                                            )}
                                            <button
                                                type="button"
                                                className={cn(styles.listItem, {
                                                    [styles.listItemFocused]: isFocused,
                                                })}
                                                onClick={() => setFocusedId(model.id)}
                                                data-test={`model-inspect-${toDataTestKey(modelStableId)}`}
                                                aria-current={isFocused ? 'true' : undefined}
                                            >
                                                <span
                                                    className={styles.dot}
                                                    style={{ backgroundColor: readiness?.color ?? '#b0b0b0' }}
                                                />
                                                <div className={styles.listLabel}>
                                                    <div className={styles.listName}>
                                                        <span className={styles.listNameText}>{getModelName(model)}</span>
                                                        <ModelHealthBadge model={model} />
                                                        {evaluatedIds.includes(model.id) && <Tag positive>{i18n.t('Evaluated')}</Tag>}
                                                    </div>
                                                    <span className={styles.listAuthor} title={getAuthorLine(model)}>
                                                        {getAuthorLine(model)}
                                                    </span>
                                                </div>
                                                {!multiple && isSelected && <IconCheckmark16 color="#1565c0" />}
                                            </button>
                                        </li>
                                    );
                                })}
                                {filteredModels.length === 0 && (
                                    <li className={styles.noResults}>{packages ? i18n.t('No modeling packages found') : i18n.t('No models found')}</li>
                                )}
                            </ul>
                        </aside>

                        <section className={styles.detail}>
                            {focusedModel ? (
                                <>
                                    <div className={styles.detailBody}>
                                        <header className={styles.detailHeader}>
                                            <div>
                                                <h3 className={styles.detailName}>{getModelName(focusedModel)}</h3>
                                                {evaluatedIds.includes(focusedModel.id) && <Tag positive>{i18n.t('Evaluated')}</Tag>}
                                            </div>
                                        </header>

                                        <p className={styles.detailDescription}>{focusedModel.description}</p>

                                        <ModelHealthNotice model={focusedModel} />

                                        <dl className={styles.specs}>
                                            <div className={styles.spec}>
                                                <dt>{i18n.t('Version')}</dt>
                                                <dd>{focusedModel.version || '—'}</dd>
                                            </div>
                                            <div className={styles.spec}>
                                                <dt>{i18n.t('Commit')}</dt>
                                                <dd>
                                                    <ModelCommit
                                                        sourceDigest={focusedModel.sourceDigest}
                                                        sourceUrl={focusedModel.sourceUrl}
                                                    />
                                                </dd>
                                            </div>
                                            <div className={styles.spec}>
                                                <dt>
                                                    <IconCalendar16 color="#212934" />
                                                    {i18n.t('Period')}
                                                </dt>
                                                <dd>{getPeriodLabel(focusedModel)}</dd>
                                            </div>
                                            <div className={styles.spec}>
                                                <dt>
                                                    <IconArrowRight16 color="#212934" />
                                                    {i18n.t('Target')}
                                                </dt>
                                                <dd>{focusedModel.target?.displayName}</dd>
                                            </div>
                                            <div className={styles.spec}>
                                                <dt>
                                                    <IconDimensionData16 color="#212934" />
                                                    {i18n.t('Covariates')}
                                                </dt>
                                                <dd>
                                                    {focusedModel.covariates && focusedModel.covariates.length > 0
                                                        ? focusedModel.covariates.map(covariate => covariate.displayName).join(', ')
                                                        : i18n.t('None')}
                                                </dd>
                                            </div>
                                            <div className={styles.spec}>
                                                <dt>
                                                    <IconWorld16 color="#212934" />
                                                    {i18n.t('Author')}
                                                </dt>
                                                <dd>{getAuthorLine(focusedModel)}</dd>
                                            </div>
                                            {focusedReadiness && (
                                                <div className={styles.spec}>
                                                    <dt>
                                                        <IconFlag16 color="#212934" />
                                                        {i18n.t('Status')}
                                                    </dt>
                                                    <dd>
                                                        <Tooltip content={focusedReadiness.description}>
                                                            <span className={styles.readinessPill}>
                                                                <span
                                                                    className={styles.readinessLegendDot}
                                                                    style={{ backgroundColor: focusedReadiness.color }}
                                                                />
                                                                {focusedReadiness.label}
                                                            </span>
                                                        </Tooltip>
                                                    </dd>
                                                </div>
                                            )}
                                        </dl>

                                        {hasAuthorNote && (
                                            <div className={styles.authorNote}>
                                                <span className={styles.authorNoteLabel}>
                                                    {i18n.t('Author note')}
                                                    {' '}
                                                    <LearnLink article="adding-models" section="adding-models/what-authors-describe" variant="icon" />
                                                </span>
                                                {focusedModel.authorNote}
                                            </div>
                                        )}
                                    </div>

                                    <div className={styles.detailActions}>
                                        <ButtonStrip end>
                                            <Button
                                                small
                                                disabled={hasRevisionMismatch(focusedModel) && !isFocusedModelSelected}
                                                primary={!isFocusedModelSelected}
                                                onClick={() => handleModelUse(focusedModel)}
                                                icon={isFocusedModelSelected ? <IconCheckmark16 /> : undefined}
                                                dataTest={`model-select-${toDataTestKey(focusedModel.name || String(focusedModel.id))}`}
                                            >
                                                {getSelectButtonLabel(!!multiple, isFocusedModelSelected)}
                                            </Button>
                                        </ButtonStrip>
                                    </div>
                                </>
                            ) : (
                                <div className={styles.detailEmpty}>{packages ? i18n.t('Select a modeling package to see details') : i18n.t('Select a model to see details')}</div>
                            )}
                        </section>
                    </div>
                </div>
            </ModalContent>
            {multiple && (
                <ModalActions>
                    <ButtonStrip end>
                        <Button secondary onClick={handleModalClose}>{i18n.t('Cancel')}</Button>
                        <Button
                            primary
                            disabled={!selectedModels.length}
                            onClick={handleConfirmSelection}
                        >
                            {packages
                                ? i18n.t('Use selected modeling packages ({{count}})', { count: selectedModels.length })
                                : i18n.t('Use selected models ({{count}})', { count: selectedModels.length })}
                        </Button>
                    </ButtonStrip>
                </ModalActions>
            )}
        </Modal>
    );
};
