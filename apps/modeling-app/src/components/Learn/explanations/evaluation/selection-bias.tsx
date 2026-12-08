import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    Figure,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    Terms,
    rich,
} from '../../blocks';
import { SelectionBiasDemo } from '../../interactive/SelectionBiasDemo/SelectionBiasDemo';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'selection-bias': {
        term: () => i18n.t('Selection bias (of a model choice)'),
        definition: () => i18n.t('How much better the model you picked looks in an evaluation than it can be expected to do on new data.'),
        article: 'selection-bias',
    },
    'expected-on-new-data': {
        term: () => i18n.t('Expected on new data'),
        definition: () => i18n.t('The best model\'s score compared with the baseline, minus the estimated selection bias.'),
        article: 'selection-bias',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'selection-bias/why': {
        title: () => i18n.t('Why the winner looks too good'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Every backtest score is part skill and part luck. Some months happen to suit one model better than another. When you pick the model with the highest score, you also pick the model that had the most luck, and that luck will not repeat.')}
                </P>
                <P>
                    {rich(
                        i18n.t('This is like <overfitting>overfitting</overfitting>, one level up. It is not one model fitted too closely to its training data, but your choice fitted too closely to one backtest.'),
                        { overfitting: children => <ArticleLink to="overfitting-and-data-leakage">{children}</ArticleLink> },
                    )}
                </P>
                <Figure caption={i18n.t('Made-up scores. Every model is really 10% better than the baseline. Change how many models are compared and how many splits they are scored on, then run the backtest again. The red line is the luck of the best model.')}>
                    <SelectionBiasDemo />
                </Figure>

                <SubSection title={i18n.t('It grows when')}>
                    <List
                        items={[
                            i18n.t('you compare more models, since each one is another chance for luck to win'),
                            i18n.t('the models are close in how good they really are, so luck decides the order'),
                            i18n.t('the evaluation has little data, with few splits or few places, so each score moves more by chance'),
                        ]}
                    />
                </SubSection>
                <Callout>
                    <P>
                        {i18n.t('This is not the same as selection bias in epidemiology, where the people or places in a study do not represent the population. Here it is about how a model was chosen.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'selection-bias/summary': {
        title: () => i18n.t('The selection bias summary'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Under the table of a benchmark, the app shows a Selection bias summary, marked Experimental. It looks at the best model of the benchmark by the first default metric, compared with the default baseline model.')}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Best model'),
                            definition: i18n.t('The model with the best score compared with the baseline, over all splits.'),
                        },
                        {
                            term: i18n.t('In the evaluation'),
                            definition: rich(
                                i18n.t('That score, compared with the baseline. Positive is better. For CRPS it is the relative improvement, see <comparing>Comparing models</comparing>.'),
                                { comparing: children => <ArticleLink to="comparing-models">{children}</ArticleLink> },
                            ),
                        },
                        {
                            term: i18n.t('Estimated bias'),
                            definition: i18n.t('How much of that lead Chap expects to be luck.'),
                        },
                        {
                            term: i18n.t('Expected on new data'),
                            definition: i18n.t('In the evaluation minus the estimated bias. Judge the model by this number.'),
                        },
                    ]}
                />
                <Example>
                    <P>
                        {i18n.t('In the evaluation +15%, Estimated bias +6%, Expected on new data +9%. The best model is still expected to beat the baseline, by less than the table suggests. Had the bias been +15% or more, you could not expect it to beat the baseline at all.')}
                    </P>
                </Example>

                <SubSection title={i18n.t('How Chap estimates it')}>
                    <P>
                        {i18n.t('No model is run again. Chap draws the splits of the evaluation again 2,000 times, in blocks of neighbouring splits, so in each draw some splits come up twice and some not at all. In each draw it picks the best model on the drawn splits, and then checks that pick against the overall best model on the splits the draw left out.')}
                    </P>
                    <P>
                        {i18n.t('If the same model comes out best in every draw, its lead does not depend on which splits happened to be in the backtest, and the bias is zero. The more often another model wins a draw, the larger the bias. The summary says how many draws another model won.')}
                    </P>
                    <P>
                        {i18n.t('The summary also says the estimate is rough. It comes from one benchmark, and it can come out too low, for example when the models do well or badly together for long stretches.')}
                    </P>
                </SubSection>

                <SubSection title={i18n.t('When it says Not estimated')}>
                    <P>
                        {i18n.t('Chap Core gives the reason. These are the common ones.')}
                    </P>
                    <List
                        items={[
                            i18n.t('Fewer than two models in the benchmark. Baselines and archived models do not count, and only the newest run of each model does.'),
                            i18n.t('The baseline model has not finished running on the benchmark yet.'),
                            i18n.t('Too few splits.'),
                        ]}
                    />
                    <P>
                        {rich(
                            i18n.t('The estimate needs many splits, and more when you forecast further ahead. Forecasts from neighbouring splits cover some of the same periods, so Chap only scores a left-out split that is far enough from every drawn one. It needs at least 4 splits with 1 forecast period, 9 with 2 and 20 with 3. The built-in monthly defaults, 3 forecast periods and 7 splits, are too few. The estimate also assumes a Step between splits of 1. See <params>Backtest parameters</params>.'),
                            { params: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                        )}
                    </P>
                </SubSection>
            </>
        ),
    },
    'selection-bias/what-to-do': {
        title: () => i18n.t('What to do about selection bias'),
        Body: () => (
            <>
                <List
                    items={[
                        i18n.t('Try few models, chosen for a reason before you see the results.'),
                        rich(
                            i18n.t('Compare them on the same benchmark, with the <baseline>baseline models</baseline> in it.'),
                            { baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                        ),
                        i18n.t('Judge the best model by Expected on new data. Subtract the bias, then check against the baseline again. If it no longer clearly beats the baseline, do not put it into a prediction setup.'),
                        rich(
                            i18n.t('Once a model is in use, <monitoring>monitor</monitoring> how it does on new data. That is the real test.'),
                            { monitoring: children => <ArticleLink to="monitoring">{children}</ArticleLink> },
                        ),
                    ]}
                />
                <Callout kind="warning">
                    <P>
                        {i18n.t('Picking the best of many evaluations is a risk, not a method. Adding models or configurations until one wins makes the winner look better without making it better.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'selection-bias/in-the-app': {
        title: () => i18n.t('Selection bias in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Open a benchmark on the <benchmarks>Benchmarks</benchmarks> page and look under the table. The same summary is under the evaluation table of a decision support setup. When you set backtest parameters for a <new>new evaluation</new>, the app warns if there are too few splits to estimate the selection bias. Both need Chap Core 2.9 or newer.'),
                        {
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                            new: children => <AppLink to="/evaluate/from-dataset">{children}</AppLink>,
                        },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'selection-bias/check-expected': {
        title: () => i18n.t('Check your understanding of selection bias'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Ten models were run on a benchmark. The best shows In the evaluation +12% and Estimated bias +9%. What do you expect on new data?')}
                options={[
                    {
                        label: i18n.t('About 12% better than the baseline'),
                        explanation: i18n.t('That is the backtest score, luck included. On new data the luck is gone.'),
                    },
                    {
                        label: i18n.t('About 3% better than the baseline, so barely better'),
                        correct: true,
                        explanation: i18n.t('12% minus 9% leaves 3%. With so little left, the model may not clearly beat the baseline.'),
                    },
                    {
                        label: i18n.t('Worse than every other model in the benchmark'),
                        explanation: i18n.t('The bias says the lead is mostly luck, not that the model is the worst. The others had less luck, not more skill.'),
                    },
                ]}
            />
        ),
    },
    'selection-bias/check-smaller': {
        title: () => i18n.t('Check what makes selection bias smaller'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Which change makes the selection bias smaller?')}
                options={[
                    {
                        label: i18n.t('Comparing more models'),
                        explanation: i18n.t('More models give luck more chances to win. The bias grows.'),
                    },
                    {
                        label: i18n.t('Scoring the models on more splits'),
                        correct: true,
                        explanation: i18n.t('More splits average out more of the luck in each score, so the winner owes less to it.'),
                    },
                    {
                        label: i18n.t('Comparing models that are about equally good'),
                        explanation: i18n.t('When models are close in skill, luck decides which wins. The bias grows.'),
                    },
                ]}
            />
        ),
    },
    'selection-bias/key-points': {
        title: () => i18n.t('Selection bias in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('The best model of a backtest is partly good and partly lucky. The luck does not carry over.'),
                    i18n.t('The bias grows with more models, models closer in skill, and less data.'),
                    i18n.t('Judge the winner by Expected on new data, and check it still beats the baseline.'),
                    i18n.t('The estimate needs many splits and is rough. Monitor the model once it is in use.'),
                ]}
            />
        ),
    },
} satisfies Record<`selection-bias/${string}`, Explanation>;
