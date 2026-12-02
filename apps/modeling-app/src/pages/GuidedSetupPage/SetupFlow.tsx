import type { ReactNode } from 'react';
import i18n from '@dhis2/d2-i18n';
import { IconArrowRight24, Tag } from '@dhis2/ui';
import type { GuidedStage } from './guidedStatus';
import styles from './GuidedSetupPage.module.css';

/** The stage a setup is at, in the same words in the diagram and on each setup. */
export const StageTag = ({ stage }: { stage: GuidedStage }) => {
    switch (stage) {
        case 'inUse':
            return <Tag positive>{i18n.t('Has a prediction setup')}</Tag>;
        case 'readyToChoose':
            return <Tag neutral>{i18n.t('Ready for a prediction setup')}</Tag>;
        case 'evaluating':
            return <Tag>{i18n.t('Evaluating')}</Tag>;
        default:
            return <Tag>{i18n.t('Not evaluated')}</Tag>;
    }
};

type Step = {
    marker: ReactNode;
    title: string;
    text: string;
    /** The stage of a setup that is waiting at this step. */
    stage?: GuidedStage;
    /** What "model" means at this step. */
    model?: string;
};

/**
 * The way from data to predictions in one picture: the three steps of a setup and the prediction
 * setup they end in, the stage a setup has while it waits at each, and what the model is by then.
 */
export const SetupFlow = () => {
    const steps: Step[] = [
        {
            marker: 1,
            title: i18n.t('Decision and data'),
            text: i18n.t('Choose the decision, target data and optional signal policy, then import the data from DHIS2.'),
        },
        {
            marker: 2,
            title: i18n.t('Evaluate'),
            text: i18n.t('Choose how far ahead to predict, test modeling packages on the data with a backtest and compare them with simple baselines.'),
            stage: 'notEvaluated',
            model: i18n.t('A modeling package with its configuration chosen is a configured model'),
        },
        {
            marker: 3,
            title: i18n.t('Create prediction setup'),
            text: i18n.t('Choose the configured model to use, with its signals and where the results go in DHIS2.'),
            stage: 'readyToChoose',
            model: i18n.t('The configured model you choose'),
        },
        {
            marker: <IconArrowRight24 />,
            title: i18n.t('Prediction setup'),
            text: i18n.t('Run predictions from the prediction setup, review their signals and import them into DHIS2.'),
            stage: 'inUse',
            model: i18n.t('A trained model, the configured model trained on your newest data'),
        },
    ];

    return (
        <ol className={styles.flow} aria-label={i18n.t('How a setup goes from data to predictions')} data-test="guided-flow">
            {steps.map(({ marker, title, text, stage, model }) => (
                <li key={title} className={styles.flowStep}>
                    <div className={styles.flowHeading}>
                        <span className={styles.marker} aria-hidden>{marker}</span>
                        <span className={styles.stepperTitle}>{title}</span>
                    </div>
                    <p className={styles.muted}>{text}</p>
                    {stage && <span><StageTag stage={stage} /></span>}
                    {model && (
                        <p className={styles.flowModel}>
                            <span className={styles.flowModelLabel}>{i18n.t('Model')}</span>
                            {model}
                        </p>
                    )}
                </li>
            ))}
        </ol>
    );
};
