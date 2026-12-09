import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { STAGES, splitItems, stageIndex, type ItemKey, type StageKey } from './stages';
import styles from './ModelStages.module.css';

type StageText = {
    title: string;
    description: string;
    who: string;
    where: string;
    example: string;
};

const stageText = (stage: StageKey): StageText => ({
    package: {
        title: i18n.t('Modeling package'),
        description: i18n.t('The code of a model, with its choices still open. The screens call it a model template.'),
        who: i18n.t('Model developers'),
        where: i18n.t('Model template on the New model page, Modeling packages on the New evaluation page'),
        example: i18n.t('Rain and season model, version 1.2'),
    },
    configured: {
        title: i18n.t('Configured model'),
        description: i18n.t('The package with every choice made. This is what you evaluate, and what a score belongs to.'),
        who: i18n.t('You, the default configuration or automatic tuning'),
        where: i18n.t('Each row on the Models page'),
        example: i18n.t('Rain and season model [lag-2]'),
    },
    trained: {
        title: i18n.t('Trained model'),
        description: i18n.t('The configured model after it has learned from past data. This is what makes the forecast.'),
        who: i18n.t('Chap, at every prediction run and at each training run of a backtest'),
        where: i18n.t('Not listed. Chap makes it each time it runs the model.'),
        example: i18n.t('Trained on your data up to last month'),
    },
    forecast: {
        title: i18n.t('Forecast'),
        description: i18n.t('Many possible values for each coming period and place, shown as a median line and bands.'),
        who: i18n.t('The trained model'),
        where: i18n.t('Prediction and evaluation plots'),
        example: i18n.t('The next 3 months, for every district'),
    },
})[stage];

const itemText = (item: ItemKey, fixed: boolean): string => ({
    method: i18n.t('The method and its code'),
    requiredCovariate: i18n.t('Rainfall, a covariate the package needs'),
    lag: fixed
        ? i18n.t('Lag set to 2 months')
        : i18n.t('Lag, a user option. How many months back it looks at rainfall, 3 by default.'),
    extraCovariate: fixed
        ? i18n.t('Temperature added as an additional covariate')
        : i18n.t('Additional covariates, if you want any'),
    trainingData: fixed
        ? i18n.t('The data it learned from, up to the latest reported month')
        : i18n.t('The data it will learn from'),
    learnedEffects: fixed
        ? i18n.t('How much rain and season change cases in your districts')
        : i18n.t('How much rain and season change cases'),
    futureValues: fixed
        ? i18n.t('Many possible case counts for each coming month')
        : i18n.t('The cases in the coming months'),
})[item];

type Props = {
    initialStage?: StageKey;
};

/** The four stages of a model in Chap, with a made-up modeling package. Choose a stage to see what is fixed and what is still open. */
export const ModelStages = ({ initialStage = 'package' }: Props) => {
    const [stage, setStage] = useState<StageKey>(initialStage);
    const text = stageText(stage);
    const { fixed, open } = splitItems(stage);

    return (
        <div className={styles.stages}>
            <ol className={styles.steps}>
                {STAGES.map(key => (
                    <li key={key}>
                        <button
                            type="button"
                            aria-pressed={stage === key}
                            className={cx(styles.step, {
                                [styles.current]: stage === key,
                                [styles.done]: stageIndex(key) < stageIndex(stage),
                            })}
                            onClick={() => setStage(key)}
                        >
                            <span className={styles.stepNumber}>{stageIndex(key) + 1}</span>
                            <span className={styles.stepTitle}>{stageText(key).title}</span>
                        </button>
                    </li>
                ))}
            </ol>

            <div className={styles.panel}>
                <p className={styles.example}>{text.example}</p>
                <p className={styles.description}>{text.description}</p>
                <dl className={styles.facts}>
                    <div>
                        <dt>{i18n.t('Who makes it')}</dt>
                        <dd>{text.who}</dd>
                    </div>
                    <div>
                        <dt>{i18n.t('In the app')}</dt>
                        <dd>{text.where}</dd>
                    </div>
                </dl>
                <div className={styles.columns}>
                    <div>
                        <p className={styles.columnTitle}>{i18n.t('Fixed')}</p>
                        <ul className={cx(styles.items, styles.fixedItems)}>
                            {fixed.map(item => <li key={item}>{itemText(item, true)}</li>)}
                        </ul>
                    </div>
                    <div>
                        <p className={styles.columnTitle}>{i18n.t('Still open')}</p>
                        {open.length > 0
                            ? (
                                    <ul className={cx(styles.items, styles.openItems)}>
                                        {open.map(item => <li key={item}>{itemText(item, false)}</li>)}
                                    </ul>
                                )
                            : <p className={styles.nothing}>{i18n.t('Nothing. Everything is settled.')}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};
