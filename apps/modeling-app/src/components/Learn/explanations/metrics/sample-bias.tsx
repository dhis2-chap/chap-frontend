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
    rich,
} from '../../blocks';
import { SampleBiasDemo } from '../../interactive/SampleBiasDemo/SampleBiasDemo';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'ratio-above-truth': {
        term: () => i18n.t('Ratio Above Truth'),
        definition: () => i18n.t('The share of forecast samples above the reported value, averaged over a backtest. 0.5 means the forecasts do not lean high or low.'),
        article: 'sample-bias',
    },
    'sample-bias': {
        term: () => i18n.t('Sample bias'),
        definition: () => i18n.t('A model\'s tendency to forecast too high or too low again and again.'),
        article: 'sample-bias',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'sample-bias/idea': {
        title: () => i18n.t('How Ratio Above Truth measures sample bias'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A Chap forecast is not one number but many possible values, called <b>samples</b>. The band in the plots is a picture of them, see <bands>forecasts and bands</bands>. If the model has no lean, the reported value should land somewhere in the middle of the samples, with about half of them above it and half below.'),
                        { bands: children => <ArticleLink to="forecasts-and-bands">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Chap looks at every forecast in a <backtest>backtest</backtest>, one organisation unit and one period at a time, and at every number of periods ahead it was made. For each one it counts the share of samples above the reported value. <b>Ratio Above Truth</b> is the average of those shares.'),
                        { backtest: children => <ArticleLink to="backtests">{children}</ArticleLink> },
                    )}
                </P>
                <Example>
                    <Table
                        head={[i18n.t('Month'), i18n.t('Samples above reported'), i18n.t('Share')]}
                        rows={[
                            [i18n.t('Month 1'), i18n.t('14 of 20'), '0.70'],
                            [i18n.t('Month 2'), i18n.t('16 of 20'), '0.80'],
                            [i18n.t('Month 3'), i18n.t('12 of 20'), '0.60'],
                        ]}
                    />
                    <P>{i18n.t('Ratio Above Truth = (0.70 + 0.80 + 0.60) ÷ 3 = 0.70. Most of the forecast was above what happened, month after month, so this model forecasts too high.')}</P>
                </Example>
            </>
        ),
    },
    'sample-bias/reading': {
        title: () => i18n.t('Reading Ratio Above Truth'),
        Body: () => (
            <>
                <List
                    items={[
                        rich(i18n.t('<b>About 0.5</b> means no lean. The reported value usually lands in the middle of the forecast.')),
                        rich(i18n.t('<b>Above 0.5</b> means the model forecasts too high. Most samples are above what was reported.')),
                        rich(i18n.t('<b>Below 0.5</b> means the model forecasts too low. Most samples are below what was reported.')),
                    ]}
                />
                <Figure caption={i18n.t('Move the slider to make every forecast higher or lower and watch the ratio leave 0.5. Then go back to 0 and tick the box to make the forecast far too sure.')}>
                    <SampleBiasDemo />
                </Figure>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('A ratio of 0.5 does not mean the band is right. A forecast that is far too sure has nearly all samples above or nearly all below what happened, yet it can still average 0.5. The ratio checks the direction, not the width. Check the width with <coverage>coverage</coverage>.'),
                            { coverage: children => <ArticleLink to="coverage">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
                <Callout kind="note">
                    <P>
                        {i18n.t('Only samples above the reported value count, not samples equal to it. When 0 cases were reported and the forecast was 0 too, no sample is above, so that period counts as 0 and not as the 0.5 of a forecast with no lean. In places with many weeks of zero cases, a ratio a little below 0.5 can come from those zeros rather than from a model that forecasts too low.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'sample-bias/why-it-matters': {
        title: () => i18n.t('Why sample bias matters for a decision'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A model that leans high warns too often and asks for more stock, staff or spraying than is needed. People soon stop trusting its signals. A model that leans low is the more dangerous one for early warning, because it stays quiet while cases rise.')}
                </P>
                <P>
                    {rich(
                        i18n.t('Other scores can hide the lean. Two models can have the same <mae>MAE</mae>, one missing by 20 cases in both directions and the other always 20 cases too low. Ratio Above Truth tells them apart. Read it next to <crps>CRPS</crps> and the <baseline>baseline models</baseline>, not alone.'),
                        {
                            mae: children => <ArticleLink to="mae">{children}</ArticleLink>,
                            crps: children => <ArticleLink to="crps">{children}</ArticleLink>,
                            baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink>,
                        },
                    )}
                </P>
            </>
        ),
    },
    'sample-bias/plots': {
        title: () => i18n.t('The sample bias plots'),
        Body: () => (
            <>
                <P>
                    {i18n.t('One number for the whole backtest, Ratio Above Truth, can hide where the lean is. Two plots break it down.')}
                </P>
                <SubSection title={i18n.t('Sample Bias by Horizon')}>
                    <P>
                        {i18n.t('One bar per forecast horizon. A model can have no lean one period ahead and still lean further out. If the bars move away from 0.5 as the horizon grows, trust the later periods of a forecast less.')}
                    </P>
                </SubSection>
                <SubSection title={i18n.t('Sample Bias by Time Period')}>
                    <P>
                        {i18n.t('One line per organisation unit over the periods of the backtest. Look for a season where the lines dip, such as a peak the model reached too late, or one organisation unit whose line stays far from 0.5 while the others do not.')}
                    </P>
                </SubSection>
            </>
        ),
    },
    'sample-bias/in-the-app': {
        title: () => i18n.t('Sample bias in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Open an evaluation from <evaluations>Evaluations</evaluations>. In the Evaluation metrics widget, press Show all metrics to find "Ratio Above Truth". It shows "target 0.5", and the value turns yellow when it is more than 0.15 away from 0.5. An administrator can add it to the Default metrics in <defaults>Modeling defaults</defaults> so it is always shown.'),
                        {
                            evaluations: children => <AppLink to="/evaluate">{children}</AppLink>,
                            defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink>,
                        },
                    )}
                </P>
                <P>
                    {i18n.t('When you compare with a baseline model, a positive number means the model is closer to 0.5 than the baseline. The plots are under Evaluation plots on the same page. Choose Sample Bias by Horizon or Sample Bias by Time Period in Select visualization.')}
                </P>
            </InTheApp>
        ),
    },
    'sample-bias/check': {
        title: () => i18n.t('Check your understanding of sample bias'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('An evaluation shows Ratio Above Truth 0.30. What does that tell you?')}
                options={[
                    {
                        label: i18n.t('The model forecasts too high'),
                        explanation: i18n.t('It is the other way round. Only 30% of the samples were above what was reported, so most of the forecast was below it.'),
                    },
                    {
                        label: i18n.t('The model tends to forecast too low'),
                        correct: true,
                        explanation: i18n.t('Most of the forecast sat below the reported cases. For early warning this can mean missed outbreaks, so look at the plots to see where it happens.'),
                    },
                    {
                        label: i18n.t('The forecast bands are too narrow'),
                        explanation: i18n.t('The ratio checks the direction, not the width. A forecast can be far too sure and still average 0.5. Check coverage for the width.'),
                    },
                ]}
            />
        ),
    },
    'sample-bias/key-points': {
        title: () => i18n.t('Sample bias in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Ratio Above Truth is the share of the forecast above what was reported, averaged over the backtest.'),
                    i18n.t('0.5 means no lean. Above means too high, below means too low.'),
                    i18n.t('0.5 does not prove the band is right. Check coverage for that.'),
                    i18n.t('Use the sample bias plots to see at which horizon, season or place the lean appears.'),
                ]}
            />
        ),
    },
} satisfies Record<`sample-bias/${string}`, Explanation>;
