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
    Table,
    Terms,
    rich,
} from '../../blocks';
import { SelectionBiasDemo } from '../../interactive/SelectionBiasDemo/SelectionBiasDemo';
import { getMinimumSelectionBiasSplits } from '@/components/NewEvaluationForm/selectionBiasSplits';
import type { Definition, Explanation } from '../types';

// The rows of the table of fewest splits: the forecast periods most backtests use.
const MINIMUM_SPLITS_SHOWN = [1, 2, 3, 4, 5];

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
                        {i18n.t('The estimate needs more splits the further ahead each split forecasts, because neighbouring splits forecast some of the same periods.')}
                    </P>
                    <Table
                        head={[i18n.t('Forecast periods'), i18n.t('Fewest splits')]}
                        rows={MINIMUM_SPLITS_SHOWN.map(nPeriods => [String(nPeriods), String(getMinimumSelectionBiasSplits(nPeriods))])}
                    />
                    <P>
                        {rich(
                            i18n.t('So the monthly defaults, 3 forecast periods and 7 splits, have too few splits. See <params>Backtest parameters</params>.'),
                            { params: children => <ArticleLink to="backtest-parameters" section="backtest-parameters/selection-bias-splits">{children}</ArticleLink> },
                        )}
                    </P>
                </SubSection>
            </>
        ),
    },
    'selection-bias/how-estimated': {
        title: () => i18n.t('How Chap estimates the selection bias'),
        Body: () => (
            <>
                <P>
                    {i18n.t('No model is run again. Chap replays the benchmark about 2,000 times. Each replay draws the splits at random, so some splits count twice and some not at all, and asks which model would have won.')}
                </P>
                <P>
                    {i18n.t('If the same model wins every replay, its lead does not hang on a few lucky splits, and the estimated bias is zero. When another model wins a replay, Chap looks at the splits that replay left out, and at how much worse that winner did there than the overall best model. The estimated bias is the average of this over all replays. The summary says how many replays another model won.')}
                </P>
                <P>
                    {i18n.t('The estimate is rough. It comes from one benchmark, and it comes out too low when all the models do well, or all do badly, for long stretches such as a whole season.')}
                </P>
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
