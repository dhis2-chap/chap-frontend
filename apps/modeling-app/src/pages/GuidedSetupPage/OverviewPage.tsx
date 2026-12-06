import i18n from '@dhis2/d2-i18n';
import { Button, CircularLoader } from '@dhis2/ui';
import { Card } from '@dhis2-chap/ui';
import { useNavigate } from 'react-router-dom';
import { ChapErrorNotice } from '../../components/ChapErrorNotice';
import { LearnLink } from '../../components/Learn';
import { describeDataset, getRunModelName, type GuidedProgress } from './useGuidedProgress';
import { describeBacktestParameters, type GuidedSetupSummary } from './guidedStatus';
import { SetupFlow, StageTag } from './SetupFlow';
import { useGuidedOverview } from './useGuidedOverview';
import styles from './GuidedSetupPage.module.css';

const getStageSummary = ({ stage, runs, chosenRuns, runningCount }: GuidedSetupSummary) => {
    const running = i18n.t('{{count}} models running', { count: runningCount, defaultValue: '{{count}} model running', defaultValue_plural: '{{count}} models running' });
    switch (stage) {
        case 'inUse':
            return i18n.t('Prediction setup with {{models}}', { models: chosenRuns.map(getRunModelName).join(', '), interpolation: { escapeValue: false } });
        case 'readyToChoose': {
            const evaluated = i18n.t('{{count}} models evaluated, none in use', {
                count: runs.length,
                defaultValue: '{{count}} model evaluated, none in use',
                defaultValue_plural: '{{count}} models evaluated, none in use',
            });
            return runningCount ? `${evaluated} · ${running}` : evaluated;
        }
        case 'evaluating':
            return running;
        default:
            return i18n.t('No models evaluated yet');
    }
};

/** Every setup that has been started, what stage it is at and a way back into it, and under them how a setup goes. */
export const OverviewPage = ({ progress }: { progress: GuidedProgress }) => {
    const navigate = useNavigate();
    const { setups, isLoading, error } = useGuidedOverview(progress.importedDatasets);

    return (
        <div className={styles.page}>
            <Card className={styles.card}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h3 className={styles.title}>{i18n.t('Your decision support setups')}</h3>
                        <p className={styles.description}>
                            {i18n.t('A setup is the decision to support, its data and the backtest parameters its models are evaluated with.')}
                        </p>
                    </div>
                    <span className={styles.nowrap}>
                        <Button primary onClick={() => navigate('/guided/data?import=true')} dataTest="guided-new-setup">
                            {i18n.t('Start a new setup')}
                        </Button>
                    </span>
                </div>
                {error ? (
                    <ChapErrorNotice error={error} title={i18n.t('Could not load your setups')} />
                ) : isLoading ? <CircularLoader small /> : (
                    <ul className={styles.list}>
                        {setups.map((setup) => {
                            const { dataset, specification } = setup;
                            return (
                                <li key={`${dataset.id}-${specification?.id}`} className={styles.listItem} data-test={`guided-setup-${dataset.id}-${specification?.id ?? 'new'}`}>
                                    <div className={styles.modelRow}>
                                        <span className={styles.itemLabel}>
                                            <span className={styles.itemName}>{dataset.name}</span>
                                            <span className={styles.muted}>
                                                {[
                                                    describeDataset(dataset),
                                                    specification && describeBacktestParameters(specification),
                                                ].filter(Boolean).join(' · ')}
                                            </span>
                                            <span className={styles.muted}>{getStageSummary(setup)}</span>
                                        </span>
                                        <div className={styles.row}>
                                            <StageTag stage={setup.stage} />
                                            {setup.chosenRuns.length > 0 && (
                                                // Predictions are run from the prediction setup; the newest one where the setup has several.
                                                <Button
                                                    small
                                                    onClick={() => navigate(`/predictions/${Math.max(...setup.chosenRuns.map(run => run.predictionSetupId!))}`)}
                                                    dataTest={`guided-prediction-setup-${dataset.id}-${specification?.id ?? 'new'}`}
                                                >
                                                    {i18n.t('Open prediction setup')}
                                                </Button>
                                            )}
                                            <Button small onClick={() => navigate(progress.pathTo(setup.step, dataset.id, specification?.id))} dataTest={`guided-continue-${dataset.id}-${specification?.id ?? 'new'}`}>
                                                {i18n.t('Continue')}
                                            </Button>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Card>
            <Card className={styles.card}>
                <div>
                    <h3 className={styles.title}>
                        {i18n.t('From data to predictions')}
                        {' '}
                        <LearnLink article="how-chap-works" variant="icon" />
                    </h3>
                    <p className={styles.description}>
                        {i18n.t('Three steps take a setup to a prediction setup. The tag on each setup above says which step it is waiting at.')}
                    </p>
                </div>
                <SetupFlow />
            </Card>
        </div>
    );
};
