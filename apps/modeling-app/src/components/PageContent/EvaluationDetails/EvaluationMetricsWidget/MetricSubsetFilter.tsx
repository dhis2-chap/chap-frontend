import { useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { useQuery } from '@tanstack/react-query';
import { CircularLoader, MultiSelectField, MultiSelectOption } from '@dhis2/ui';
import { getPeriodNameFromId, MetricsService } from '@dhis2-chap/ui';
import { ChapErrorNotice } from '@/components/ChapErrorNotice';
import { useOrgUnitsById } from '@/hooks/useOrgUnitsById';
import { aggregateMetricCells, getMetricCellOptions, parseMetricCells } from './metricSubset';
import styles from './EvaluationMetricsWidget.module.css';

/* The scores of every forecast are loaded only once the filter is opened, since Chap Core computes them on request. */
export const useMetricSubset = (evaluationId: number) => {
    const [isOpen, setIsOpen] = useState(false);
    const [orgUnitIds, setOrgUnitIds] = useState<string[]>([]);
    const [periodIds, setPeriodIds] = useState<string[]>([]);
    const cells = useQuery({
        queryKey: ['evaluation-metric-cells', evaluationId],
        queryFn: async () => parseMetricCells(await MetricsService.getMetricsCsvV1CrudMetricCsvGet(evaluationId)),
        enabled: isOpen,
        staleTime: Infinity,
        retry: 0,
        refetchOnWindowFocus: false,
    });
    const metrics = useMemo(() => {
        if (!isOpen || !cells.data || (orgUnitIds.length === 0 && periodIds.length === 0)) return undefined;
        return aggregateMetricCells(cells.data, orgUnitIds, periodIds);
    }, [isOpen, cells.data, orgUnitIds, periodIds]);

    const toggle = () => {
        setIsOpen(!isOpen);
        setOrgUnitIds([]);
        setPeriodIds([]);
    };

    return { isOpen, toggle, cells, orgUnitIds, setOrgUnitIds, periodIds, setPeriodIds, metrics };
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
