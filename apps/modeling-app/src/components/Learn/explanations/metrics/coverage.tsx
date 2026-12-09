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
    P,
    Table,
    rich,
} from '../../blocks';
import { MetricPlayground } from '../../interactive/MetricPlayground/MetricPlayground';
import type { Definition, Explanation } from '../types';

export const definitions = {
    coverage: {
        term: () => i18n.t('Coverage'),
        definition: () => i18n.t('The share of reported values that fell inside a band of the forecast.'),
        article: 'coverage',
    },
    calibration: {
        term: () => i18n.t('Calibration'),
        definition: () => i18n.t('Whether the bands mean what they say. An 80% band should hold the reported value about 80% of the time.'),
        article: 'coverage',
    },
    overconfident: {
        term: () => i18n.t('Overconfident'),
        definition: () => i18n.t('A model whose bands are too narrow, so the reported value falls outside them more often than it should.'),
        article: 'coverage',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'coverage/calculation': {
        title: () => i18n.t('How coverage is calculated'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Every forecast has a 50% band and an 80% band around the median (see <bands>forecasts and bands</bands>). For every period and organisation unit in the backtest, Chap checks whether the reported value was inside the band. Inside counts as 1, outside as 0. Coverage is the average, a number between 0 and 1.'),
                        { bands: children => <ArticleLink to="forecasts-and-bands">{children}</ArticleLink> },
                    )}
                </P>
                <Table
                    head={[i18n.t('Metric'), i18n.t('Band'), i18n.t('Target')]}
                    rows={[
                        [i18n.t('Coverage 10-90'), i18n.t('The 80% band. Its edges are the 10th and the 90th of every 100 possible values, sorted from low to high, hence 10-90.'), '0.8'],
                        [i18n.t('Coverage 25-75'), i18n.t('The 50% band. Its edges are the 25th and the 75th of every 100 possible values, hence 25-75.'), '0.5'],
                    ]}
                />
                <Example>
                    <P>
                        {i18n.t('A backtest has 20 forecasts. The reported value was inside the 80% band 13 times. Coverage 10-90 = 13 ÷ 20 = 0.65, well below the target of 0.8.')}
                    </P>
                </Example>
            </>
        ),
    },
    'coverage/calibration': {
        title: () => i18n.t('Calibration of forecast bands'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A forecast is <b>calibrated</b> when its bands mean what they say. An 80% band should hold the reported value about 80% of the time, and a 50% band about half the time.'),
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('If coverage is <b>too low</b>, the bands are too narrow. The model is overconfident, and what is reported often comes as a surprise. That matters when you use the bands to decide whether a week is unusual.'),
                    )}
                </P>
                <Figure caption={i18n.t('The same made-up forecast checked against 20 periods. Make the forecast narrower and coverage drops below the target. Make it very wide and coverage reaches 1, while CRPS and the Winkler score get worse.')}>
                    <MetricPlayground metric="coverage" />
                </Figure>
            </>
        ),
    },
    'coverage/above-target': {
        title: () => i18n.t('Coverage above the target'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Chap treats coverage at or above the target as good. A coverage of 0.95 is not marked as worse than 0.8. Bands that are a bit too wide are less often a problem than bands that are too narrow.')}
                </P>
                <P>
                    {i18n.t('But any model can reach full coverage by making its bands very wide. A band from 0 to 10,000 cases always holds the reported value and tells you nothing. A coverage close to 1 is often a sign that the bands are wider than they need to be.')}
                </P>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('Coverage is a warning sign, not a score to pick a model by. It is not a proper scoring rule, so it rewards wide bands. Use it to check a model, and use <crps>CRPS</crps> or the <winkler>Winkler score</winkler> to compare models, since they weigh how wide the band is against whether it was right.'),
                            {
                                crps: children => <ArticleLink to="crps">{children}</ArticleLink>,
                                winkler: children => <ArticleLink to="winkler-score">{children}</ArticleLink>,
                            },
                        )}
                    </P>
                </Callout>
                <P>
                    {i18n.t('With only a few forecasts, coverage jumps around. With 10 forecasts, one more value inside the band moves it by 0.1. Read it with care on short evaluations.')}
                </P>
            </>
        ),
    },
    'coverage/in-the-app': {
        title: () => i18n.t('Coverage in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Coverage 10-90 is one of the default metrics in the <b>Evaluation metrics</b> widget of an <evaluations>evaluation</evaluations>, shown with "target 0.8" next to it. When the score is more than 0.15 below its target, it is shown in a warning colour. Coverage 25-75 appears under <b>Show all metrics</b>.'),
                        { evaluations: children => <AppLink to="/evaluate">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('In a benchmark table on the <benchmarks>Benchmarks</benchmarks> page, every run at or above the target is highlighted as best. With <b>Compare with baseline</b> ticked, coverage shows how much closer to the target the model is than the baseline. Positive means closer.'),
                        { benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'coverage/check': {
        title: () => i18n.t('Check your understanding of coverage'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Model A has a Coverage 10-90 of 0.62. Model B has 0.97. What can you say?')}
                options={[
                    {
                        label: i18n.t('Model B is the better model, because its coverage is higher'),
                        explanation: i18n.t('Coverage rewards wide bands. Model B may simply have very wide bands. Compare the models with CRPS or the Winkler score.'),
                    },
                    {
                        label: i18n.t('Model A\'s bands are too narrow, and model B\'s may be wider than needed'),
                        correct: true,
                        explanation: i18n.t('0.62 is well below the 0.8 target, so A is overconfident. 0.97 is fine by the target, but check whether B\'s bands are so wide that they are not useful.'),
                    },
                    {
                        label: i18n.t('Both are fine, because coverage has no right answer'),
                        explanation: i18n.t('Coverage has a target. 0.62 is far below 0.8, which means the reported value fell outside the 80% band much more often than it should.'),
                    },
                ]}
            />
        ),
    },
    'coverage/key-points': {
        title: () => i18n.t('Coverage in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Coverage is the share of reported values inside a band. The targets are 0.8 for the 80% band and 0.5 for the 50% band.'),
                    i18n.t('Well below the target means the model is overconfident.'),
                    i18n.t('Very wide bands always reach the target, so coverage is a check, not a way to pick a model.'),
                    i18n.t('Compare models with CRPS or the Winkler score, and read coverage next to them.'),
                ]}
            />
        ),
    },
} satisfies Record<`coverage/${string}`, Explanation>;
