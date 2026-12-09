import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Button, Checkbox, CircularLoader, NoticeBox } from '@dhis2/ui';
import { Card, MakeBacktestsResponse } from '@dhis2-chap/ui';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../features/common-features/PageHeader/PageHeader';
import { ChapErrorNotice } from '../../components/ChapErrorNotice';
import { BackToGuidedSetup } from '../../components/BackToGuidedSetup/BackToGuidedSetup';
import { AddBenchmarkModels } from './AddBenchmarkModels';
import { BenchmarkTable } from './BenchmarkTable';
import { BenchmarkRunsIndicator } from './BenchmarkRunsIndicator';
import { useRunningBenchmarkJobs } from './useRunningBenchmarkJobs';
import { isValidSpecificationId, useBacktestSpecification } from './useBacktestSpecification';
import { SpecificationSummary } from './SpecificationParameters';
import styles from './BenchmarksPage.module.css';

export const BenchmarkDetailsPage = () => {
    const { specificationId } = useParams();
    const id = Number(specificationId);
    // Keep model selection and submission feedback scoped to the current specification.
    return <BenchmarkDetails key={specificationId} id={id} />;
};

const BenchmarkDetails = ({ id }: { id: number }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const addingModels = searchParams.get('addModels') === 'true';
    const setAddingModels = (open: boolean) => setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        if (open) next.set('addModels', 'true');
        else next.delete('addModels');
        return next;
    }, { replace: true });
    const [submitted, setSubmitted] = useState<MakeBacktestsResponse>();
    const [includeArchived, setIncludeArchived] = useState(false);
    // Comparison models are offered as references next to the built-in baselines.
    const query = useBacktestSpecification(id, includeArchived, true);
    const runningJobs = useRunningBenchmarkJobs();

    if (!isValidSpecificationId(id)) return <NoticeBox error title={i18n.t('Invalid benchmark')} />;
    if (query.isLoading) return <div className={styles.loading}><CircularLoader /></div>;
    if (query.error) {
        return (
            <ChapErrorNotice error={query.error} title={i18n.t('Could not load benchmark')}>
                {includeArchived && <Button small onClick={() => setIncludeArchived(false)}>{i18n.t('Hide archived models')}</Button>}
            </ChapErrorNotice>
        );
    }
    if (!query.data) return null;
    const specification = query.data;
    const { dataset } = specification;

    return (
        <>
            <PageHeader
                pageTitle={dataset.name}
                pageDescription={i18n.t('Benchmark {{id}}. Compare model runs that share this dataset and backtest setup.', { id: `#${id}` })}
                learnArticle="comparing-models"
                learnLabel={i18n.t('How to compare models')}
            />
            <div className={styles.stack}>
                <BackToGuidedSetup className={styles.backToGuided} />
                <Card className={styles.card}>
                    <SpecificationSummary specification={specification} orgUnitCount={specification.orgUnits.length} />
                </Card>
                {submitted && (
                    <NoticeBox title={i18n.t('Model runs queued')}>
                        {i18n.t('{{count}} model runs queued. Completed results will appear in the benchmarks.', { count: submitted.jobs.length })}
                        {' '}
                        <Link to="/jobs">{i18n.t('View jobs and failures')}</Link>
                        {submitted.specificationId !== id && (
                            <p><Link to={`/evaluate/benchmarks/${submitted.specificationId}`}>{i18n.t('Open the benchmark returned by Chap')}</Link></p>
                        )}
                    </NoticeBox>
                )}
                <Card className={styles.card}>
                    <BenchmarkTable
                        specification={specification}
                        options={(
                            <>
                                <Checkbox
                                    dense
                                    label={i18n.t('Include archived models')}
                                    checked={includeArchived}
                                    onChange={({ checked }) => setIncludeArchived(checked)}
                                />
                                <BenchmarkRunsIndicator specification={specification} runningJobs={runningJobs} />
                            </>
                        )}
                        actions={<Button small primary disabled={addingModels} onClick={() => setAddingModels(true)}>{i18n.t('Add models')}</Button>}
                    >
                        {addingModels && (
                            <AddBenchmarkModels
                                specification={specification}
                                onClose={() => setAddingModels(false)}
                                onSuccess={(result) => {
                                    setSubmitted(result);
                                    setAddingModels(false);
                                }}
                            />
                        )}
                    </BenchmarkTable>
                </Card>
            </div>
        </>
    );
};
