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
    Table,
    Term,
    rich,
} from '../../blocks';
import { BandReader } from '../../interactive/BandReader/BandReader';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'quantile': {
        term: () => i18n.t('Quantile'),
        definition: () => i18n.t('A value with a given share of the possible forecast values below it. Quantile 0.9 has nine in ten below it.'),
        article: 'forecasts-and-bands',
    },
    'prediction-interval': {
        term: () => i18n.t('Prediction interval'),
        definition: () => i18n.t('The band around the median that holds a given share of the possible values, such as 80% from quantile 0.1 to 0.9.'),
        article: 'forecasts-and-bands',
    },
    'probabilistic-forecast': {
        term: () => i18n.t('Probabilistic forecast'),
        definition: () => i18n.t('A forecast that gives many possible values with how likely they are, instead of a single number.'),
        article: 'forecasts-and-bands',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'forecasts-and-bands/many-possible-values': {
        title: () => i18n.t('A forecast is many possible values, not one'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Nobody knows exactly how many cases next month will bring. So a Chap model does not give one answer. It gives <b>many possible values</b> for each place and period, some low, most in the middle, some high. Forecasts like this are called probabilistic.'),
                    )}
                </P>
                <P>
                    {i18n.t('The app sums up those values with five numbers, called quantiles. A quantile says how many of the possible values lie below a number.')}
                </P>
                <Example>
                    <P>
                        {i18n.t('Imagine the model lists 100 possible case counts for next month and you sort them from low to high. The 10th value is quantile 0.1, the 50th is the median (quantile 0.5) and the 90th is quantile 0.9. If the 10th value is 40 and the 90th is 120, the model expects about 80 of its 100 values to lie between 40 and 120 cases.')}
                    </P>
                </Example>
            </>
        ),
    },
    'forecasts-and-bands/reading-the-plot': {
        title: () => i18n.t('Reading a forecast plot'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Every forecast plot in the app has the same parts. Try them below on a made-up forecast.')}
                </P>
                <Figure caption={i18n.t('Choose a part of the plot under the chart to have it explained, and pick how many months ahead to read. The numbers are made up.')}>
                    <BandReader />
                </Figure>
                <List
                    items={[
                        rich(i18n.t('<b>Median prediction</b>, the middle line. Half of the possible values are below it and half above.')),
                        rich(i18n.t('<b>50% prediction interval</b>, the darker band, from quantile 0.25 to 0.75. It holds the middle half of the possible values.')),
                        rich(i18n.t('<b>80% prediction interval</b>, the lighter band, from quantile 0.1 to 0.9. It holds eight in ten of the possible values.')),
                        rich(i18n.t('<b>Actual values</b>, the cases that were really reported, where they are known.')),
                    ]}
                />
            </>
        ),
    },
    'forecasts-and-bands/five-quantiles': {
        title: () => i18n.t('The five quantiles behind a forecast'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A forecast\'s five quantiles appear in its plot, in the table view of a prediction and in the DHIS2 data elements you import into.')}
                </P>
                <Table
                    head={[i18n.t('Quantile'), i18n.t('What it is'), i18n.t('Import field')]}
                    rows={[
                        [i18n.t('Quantile 0.1 (low)'), i18n.t('Bottom of the 80% band'), i18n.t('Quantile low')],
                        [i18n.t('Quantile 0.25'), i18n.t('Bottom of the 50% band'), i18n.t('Quantile mid low')],
                        [i18n.t('Quantile 0.5 (median)'), i18n.t('The middle line'), i18n.t('Median')],
                        [i18n.t('Quantile 0.75'), i18n.t('Top of the 50% band'), i18n.t('Quantile mid high')],
                        [i18n.t('Quantile 0.9 (high)'), i18n.t('Top of the 80% band'), i18n.t('Quantile high')],
                    ]}
                />
            </>
        ),
    },
    'forecasts-and-bands/periods-ahead': {
        title: () => i18n.t('Each period ahead is its own forecast'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A prediction run forecasts several periods, for example the next three months. How many is set by the <params>backtest parameters</params> of the evaluation the prediction setup was made from, kept within what the modeling package supports. These are the forecast periods. How far ahead one of them lies is its <horizon>forecast horizon</horizon>.'),
                        {
                            params: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink>,
                            horizon: children => <Term id="forecast-horizon">{children}</Term>,
                        },
                    )}
                </P>
                <P>
                    {i18n.t('Each period ahead is a separate answer with its own band. The further ahead, the less the model knows, so the bands usually get wider. A wide band three months out is the model being honest, not broken.')}
                </P>
                <P>
                    {rich(
                        i18n.t('This is also why a backtest scores every period ahead. A model can be good one month ahead and no better than a <baseline>baseline</baseline> three months ahead. Plan your decisions around the horizon where the model is still useful.'),
                        { baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'forecasts-and-bands/misreadings': {
        title: () => i18n.t('Common misreadings of forecast bands'),
        Body: () => (
            <>
                <Callout kind="warning">
                    <P>
                        {i18n.t('The 80% band is not the lowest and highest possible number. Even a perfect model sees the reported value land above the band about 1 time in 10, and below it about 1 time in 10. One value outside the band does not mean the model failed.')}
                    </P>
                </Callout>
                <List
                    items={[
                        i18n.t('The median is not a target or a promise. It is the middle of the possible values. Plan for the band, not only the line.'),
                        i18n.t('A narrow band is not always better. A band that is too narrow misses the reported value far more often than it should, and gives false comfort.'),
                        i18n.t('The 50% band is not a worse forecast than the 80% band. It is the same forecast, read more tightly. The reported value should be inside it about half the time.'),
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('Whether the bands hold what they promise can only be judged over many periods and places. That check is called calibration, and the <coverage>coverage</coverage> metric measures it. <crps>CRPS</crps> scores the whole range of values at once.'),
                        {
                            coverage: children => <ArticleLink to="coverage">{children}</ArticleLink>,
                            crps: children => <ArticleLink to="crps">{children}</ArticleLink>,
                        },
                    )}
                </P>
            </>
        ),
    },
    'forecasts-and-bands/in-the-app': {
        title: () => i18n.t('Forecasts and bands in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Open a prediction setup under <predict>Predict</predict> and view a run. The <b>Prediction result</b> shows the forecast as a <b>Chart</b>, a <b>Table</b> of the five quantiles and a <b>Map</b> of the median. Evaluation plots use the same median and bands.'),
                        { predict: children => <AppLink to="/predictions">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('To send the quantiles to DHIS2, read <import>Importing predictions</import>.'),
                        { import: children => <ArticleLink to="importing-predictions">{children}</ArticleLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'forecasts-and-bands/check': {
        title: () => i18n.t('Check your understanding of forecast bands'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Next month\'s 80% band is 40 to 120 cases. Then 130 cases are reported. What does this tell you?')}
                options={[
                    {
                        label: i18n.t('The model is broken'),
                        explanation: i18n.t('A value above the 80% band is expected about 1 time in 10. One such value says little about the model.'),
                    },
                    {
                        label: i18n.t('On its own, very little. Check how often reported values fall outside the band over many periods'),
                        correct: true,
                        explanation: i18n.t('If far more than 1 in 10 land above the band, the band is too narrow. Coverage measures this.'),
                    },
                    {
                        label: i18n.t('The band should have been 0 to 200 cases'),
                        explanation: i18n.t('A band that wide would almost always contain the value, but it would not help anyone decide anything.'),
                    },
                ]}
            />
        ),
    },
    'forecasts-and-bands/key-points': {
        title: () => i18n.t('Forecasts and bands in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A forecast is many possible values. The median is the middle, the bands show how unsure the model is.'),
                    i18n.t('The 80% band runs from quantile 0.1 to 0.9. About 1 in 10 reported values should land above it.'),
                    i18n.t('Each period ahead is its own forecast, and the bands usually widen further ahead.'),
                    i18n.t('Judge the bands over many periods, with coverage, not on one value.'),
                ]}
            />
        ),
    },
} satisfies Record<`forecasts-and-bands/${string}`, Explanation>;
