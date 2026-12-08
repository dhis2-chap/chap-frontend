import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    InTheApp,
    KeyPoints,
    P,
    SubSection,
    Table,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'metric': {
        term: () => i18n.t('Metric'),
        definition: () => i18n.t('A rule that turns the forecasts and reported values of an evaluation into one number, so models can be compared.'),
        article: 'metrics',
    },
    'log1p': {
        term: () => i18n.t('log1p'),
        definition: () => i18n.t('log(1 + cases). Metrics on this scale have no unit and let small and large districts count about the same.'),
        article: 'metrics',
    },
    'probabilistic-metric': {
        term: () => i18n.t('Probabilistic metric'),
        definition: () => i18n.t('A metric that scores the whole forecast or one of its bands, not only the median.'),
        article: 'metrics',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'metrics/one-number': {
        title: () => i18n.t('How a metric turns many forecasts into one number'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A <backtest>backtest</backtest> makes many forecasts. For every organisation unit, every split and every period ahead, Chap has a forecast and the value that was really reported. A metric scores each of those pairs, then combines the scores into one number, usually by averaging them.'),
                        { backtest: children => <ArticleLink to="backtests">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Chap forecasts are probabilistic. A forecast is many possible values, and the chart shows them as the <b>median forecast</b> (the middle line) with a 50% band and an 80% band around it. See <bands>forecasts and bands</bands>.'),
                        { bands: children => <ArticleLink to="forecasts-and-bands">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'metrics/two-kinds': {
        title: () => i18n.t('Two kinds of metric'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Some metrics look only at the median. Others look at the whole forecast, or at one of its bands. Both kinds are useful, but they answer different questions.')}
                </P>
                <Table
                    head={['', i18n.t('Deterministic'), i18n.t('Probabilistic')]}
                    rows={[
                        [i18n.t('Looks at'), i18n.t('The median only'), i18n.t('The whole forecast, or a band')],
                        [i18n.t('Examples'), i18n.t('MAE, RMSE, MAPE'), i18n.t('CRPS, coverage, Winkler score')],
                        [i18n.t('Does not see'), i18n.t('Whether the model was honest about how unsure it was'), i18n.t('CRPS misses nothing. Coverage and the Winkler score see one band only, not the median.')],
                    ]}
                />
                <P>
                    {i18n.t('Two models can have the same median and very different bands. A deterministic metric gives them the same score. A probabilistic one can tell them apart.')}
                </P>
            </>
        ),
    },
    'metrics/which-metric': {
        title: () => i18n.t('Which metric answers which question'),
        Body: () => (
            <>
                <Table
                    head={[i18n.t('Question'), i18n.t('Metric')]}
                    rows={[
                        [i18n.t('How good was the whole forecast, the median and the bands?'), <ArticleLink key="crps" to="crps">{i18n.t('CRPS')}</ArticleLink>],
                        [i18n.t('How many cases was the median off, on average?'), <ArticleLink key="mae" to="mae">{i18n.t('MAE')}</ArticleLink>],
                        [i18n.t('How far off was the median, when big misses count extra?'), <ArticleLink key="rmse" to="rmse">{i18n.t('RMSE')}</ArticleLink>],
                        [i18n.t('How far off was the median, as a share of what was reported?'), <ArticleLink key="mape" to="mape">{i18n.t('MAPE')}</ArticleLink>],
                        [i18n.t('How often did the reported value land inside the band?'), <ArticleLink key="coverage" to="coverage">{i18n.t('Coverage')}</ArticleLink>],
                        [i18n.t('Was the band narrow and still right?'), <ArticleLink key="winkler" to="winkler-score">{i18n.t('Winkler score')}</ArticleLink>],
                    ]}
                />
                <P>
                    {i18n.t('When metrics disagree, that is information, not a problem. Ask which question matters for your decision. For comparing models in general, CRPS is the one to start with, because it scores the whole forecast.')}
                </P>
                <SubSection title={i18n.t('Metrics to compare, plots to understand')}>
                    <P>
                        {i18n.t('A metric hides where and when a model went wrong. Once the numbers have told you which models are worth a closer look, open the plots to see the forecasts against what was reported, per organisation unit and period.')}
                    </P>
                </SubSection>
            </>
        ),
    },
    'metrics/defaults': {
        title: () => i18n.t('The default metrics, and which way is better'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Unless your administrator has changed them, Chap shows these six first, in this order. The ones marked (log1p) are on the log scale, log(1 + cases).')}
                </P>
                <Table
                    head={[i18n.t('Metric'), i18n.t('Better')]}
                    rows={[
                        [i18n.t('CRPS (log1p)'), i18n.t('Lower')],
                        [i18n.t('Winkler 25-75 (log1p)'), i18n.t('Lower')],
                        [i18n.t('MAE'), i18n.t('Lower')],
                        [i18n.t('RMSE'), i18n.t('Lower')],
                        [i18n.t('MAPE'), i18n.t('Lower')],
                        [i18n.t('Coverage 10-90'), i18n.t('Higher, up to 0.8')],
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('Most metrics are errors, so <b>lower is better</b>. Coverage is the main exception. It is the share of reported values inside a band, and <b>higher is better, up to a target</b> of 0.8 for the 80% band and 0.5 for the 50% band. A few others are best <b>close to a target</b>, such as Ratio Above Truth, which should be near 0.5 (see <bias>sample bias</bias>).'),
                        { bias: children => <ArticleLink to="sample-bias">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('You do not need to remember which is which. The info icon next to each metric says "Lower is better.", "Higher is better.", "Higher is better, up to the target of 0.8." or "Closer to the target of 0.5 is better."')}
                </P>
                <P>
                    {rich(
                        i18n.t('The rest, such as CRPS, Coverage 25-75 and Winkler Score 10-90, appear when you click <b>Show all metrics</b>. A score is only meaningful next to the score of a <baseline>baseline model</baseline> on the same data.'),
                        { baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'metrics/log-scale': {
        title: () => i18n.t('The log scale (log1p)'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Metrics with <b>(log1p)</b> in the name are calculated on log(1 + cases) instead of on cases. Both the forecast and the reported value are transformed first. The 1 is added so that zero cases still works.'),
                    )}
                </P>
                <P>
                    {i18n.t('On the log scale a forecast that is half the real value scores about the same in a small and a large district. In cases, the large district would dominate the average.')}
                </P>
                <Example>
                    <Table
                        head={[i18n.t('District'), i18n.t('Forecast'), i18n.t('Reported'), i18n.t('Miss in cases'), i18n.t('Miss on log scale')]}
                        rows={[
                            [i18n.t('Small'), '5', '10', '5', '0.6'],
                            [i18n.t('Large'), '500', '1000', '500', '0.7'],
                        ]}
                    />
                    <P>{i18n.t('Both forecasts are half of what was reported. In cases one miss is 100 times the other. On the log scale they are almost the same.')}</P>
                </Example>
                <Callout kind="warning">
                    <P>
                        {i18n.t('A log-scale score has no unit. A CRPS (log1p) of 0.4 is not 0.4 cases and not 40%. Read it against the baseline model\'s score on the same evaluation.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'metrics/in-the-app': {
        title: () => i18n.t('Metrics in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Open an evaluation from <evaluations>Evaluations</evaluations> to see the <b>Evaluation metrics</b> card. Benchmark tables on the <benchmarks>Benchmarks</benchmarks> page show one column per metric.'),
                        {
                            evaluations: children => <AppLink to="/evaluate">{children}</AppLink>,
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                        },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('An administrator can choose which metrics are shown first, and in which order, in <defaults>Settings, Modeling defaults</defaults>. The order also decides which metric models are ranked by.'),
                        { defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'metrics/check': {
        title: () => i18n.t('Check your understanding of metrics'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('A model has a CRPS (log1p) of 0.4. What does that tell you on its own?')}
                options={[
                    {
                        label: i18n.t('The forecasts were off by about 0.4 cases'),
                        explanation: i18n.t('The log1p metrics have no unit. The number is not cases.'),
                    },
                    {
                        label: i18n.t('The model is 40% wrong'),
                        explanation: i18n.t('It is not a percentage either. Of the scores themselves, only MAPE is in percent.'),
                    },
                    {
                        label: i18n.t('Very little, until you compare it with a baseline on the same data'),
                        correct: true,
                        explanation: i18n.t('A score means something only next to another model\'s score on the same evaluation. If a simple baseline scores 0.5, the model is about 20% better.'),
                    },
                ]}
            />
        ),
    },
    'metrics/key-points': {
        title: () => i18n.t('Metrics in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A metric turns every forecast and reported value of an evaluation into one number.'),
                    i18n.t('MAE, RMSE and MAPE look at the median only. CRPS, coverage and the Winkler score look at the whole forecast or a band.'),
                    i18n.t('Most metrics are lower-is-better. Coverage should reach its target, and a few others, such as Ratio Above Truth, should be close to one.'),
                    i18n.t('Read every score against a baseline on the same data, then look at the plots.'),
                ]}
            />
        ),
    },
} satisfies Record<`metrics/${string}`, Explanation>;
