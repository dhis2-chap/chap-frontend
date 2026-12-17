import { useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { CircularLoader, MultiSelectField, MultiSelectOption } from '@dhis2/ui';
import { getPeriodNameFromId } from '@dhis2-chap/ui';
import { ChapErrorNotice } from '@/components/ChapErrorNotice';
import { useOrgUnitsById } from '@/hooks/useOrgUnitsById';
import { aggregateMetricCells, getMetricCellOptions } from './metricSubset';
import { useMetricCells } from './useMetricData';
import styles from './EvaluationMetricsWidget.module.css';

/* Loads the scores of every forecast once the filter is opened, the reference model's too, to compare the same subset. */
export const useMetricSubset = (evaluationId: number, referenceEvaluationId?: number) => {
    const [isOpen, setIsOpen] = useState(false);
    const [orgUnitIds, setOrgUnitIds] = useState<string[]>([]);
    const [periodIds, setPeriodIds] = useState<string[]>([]);
    const cells = useMetricCells(evaluationId, isOpen);
    const referenceCells = useMetricCells(referenceEvaluationId, isOpen);
    const isFiltered = isOpen && (orgUnitIds.length > 0 || periodIds.length > 0);
    const metrics = useMemo(
        () => (isFiltered && cells.data ? aggregateMetricCells(cells.data, orgUnitIds, periodIds) : undefined),
        [isFiltered, cells.data, orgUnitIds, periodIds],
    );
    const referenceMetrics = useMemo(
        () => (isFiltered && referenceCells.data ? aggregateMetricCells(referenceCells.data, orgUnitIds, periodIds) : undefined),
        [isFiltered, referenceCells.data, orgUnitIds, periodIds],
    );

    const toggle = () => {
        setIsOpen(!isOpen);
        setOrgUnitIds([]);
        setPeriodIds([]);
    };

    return { isOpen, toggle, cells, referenceCells, orgUnitIds, setOrgUnitIds, periodIds, setPeriodIds, metrics, referenceMetrics };
};

type Props = {
    subset: ReturnType<typeof useMetricSubset>;
};

export const MetricSubsetFilter = ({ subset }: Props) => {
    const { cells, orgUnitIds, setOrgUnitIds, periodIds, setPeriodIds } = subset;
    const options = useMemo(() => getMetricCellOptions(cells.data ?? []), [cells.data]);
    const orgUnits = useOrgUnitsById(options.orgUnitIds);
    /* Sorted by name, with ids for org units DHIS2 does not know. */
    const orgUnitOptions = orgUnits.data?.organisationUnits ?? options.orgUnitIds.map(id => ({ id, displayName: id }));

    if (cells.isInitialLoading) return <CircularLoader small />;
    if (cells.isError) {
        return <ChapErrorNotice error={cells.error as Error} title={i18n.t('Could not load the scores per organisation unit and period')} />;
    }

    return (
        <div className={styles.filters}>
            <MultiSelectField
                dense
                filterable
                clearable
                clearText={i18n.t('Clear')}
                label={i18n.t('Organisation units')}
                placeholder={i18n.t('All organisation units')}
                noMatchText={i18n.t('No organisation units match your search')}
                loading={orgUnits.isInitialLoading}
                selected={orgUnitIds}
                onChange={({ selected }) => setOrgUnitIds(selected)}
                dataTest="metric-subset-org-units"
            >
                {orgUnitOptions.map(({ id, displayName }) => (
                    <MultiSelectOption key={id} value={id} label={displayName} />
                ))}
            </MultiSelectField>
            <MultiSelectField
                dense
                filterable
                clearable
                clearText={i18n.t('Clear')}
                label={i18n.t('Forecast periods')}
                placeholder={i18n.t('All periods')}
                noMatchText={i18n.t('No periods match your search')}
                selected={periodIds}
                onChange={({ selected }) => setPeriodIds(selected)}
                dataTest="metric-subset-periods"
            >
                {options.periodIds.map(periodId => (
                    <MultiSelectOption key={periodId} value={periodId} label={getPeriodNameFromId(periodId)} />
                ))}
            </MultiSelectField>
        </div>
    );
};
