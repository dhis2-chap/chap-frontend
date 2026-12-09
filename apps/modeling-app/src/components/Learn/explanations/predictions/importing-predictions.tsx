import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'default-import-mapping': {
        term: () => i18n.t('Default import mapping'),
        definition: () => i18n.t('The DHIS2 data elements a prediction setup imports its quantiles and outbreak indicator into, unless you choose others.'),
        article: 'importing-predictions',
    },
    'outbreak-indicator': {
        term: () => i18n.t('Outbreak indicator'),
        definition: () => i18n.t('A DHIS2 data element that gets a signal code for each place and forecast period of an imported run.'),
        article: 'importing-predictions',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'importing-predictions/data-elements': {
        title: () => i18n.t('Five data elements, one per quantile'),
        Body: () => (
            <P>
                {rich(
                    i18n.t('A forecast is a range of possible values, summed up by five <bands>quantiles</bands>. Each quantile goes into its own data element, with one value for every organisation unit and forecast period of the run.'),
                    { bands: children => <ArticleLink to="forecasts-and-bands">{children}</ArticleLink> },
                )}
            </P>
        ),
    },
    'importing-predictions/setting-up-data-elements': {
        title: () => i18n.t('Setting up the data elements in DHIS2'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Someone with access to DHIS2 metadata creates the five data elements for the quantiles once, before the first import.')}
                </P>
                <List
                    items={[
                        i18n.t('Make them aggregate data elements, not indicators. The import fields only list data elements.'),
                        i18n.t('Use a value type that holds decimals, such as Number. Quantiles are worked out from the model\'s possible values and are often not whole numbers.'),
                        rich(i18n.t('Put <b>low</b>, <b>mid low</b>, <b>median</b>, <b>mid high</b> or <b>high</b> in their names. Each import field suggests data elements whose name contains its word.')),
                        i18n.t('Keep them apart from the data elements for reported cases, so a forecast is never mistaken for a count.'),
                        i18n.t('Check their aggregation type. If it is Sum, DHIS2 adds the values up whenever a chart shows a larger area or a longer period than the run, and the result is not a quantile.'),
                    ]}
                />
                <P>
                    {i18n.t('Before it writes anything, the app asks DHIS2 to check the whole import. If DHIS2 would reject any value, nothing is imported.')}
                </P>
                <SubSection title={i18n.t('The outbreak indicator')}>
                    <P>
                        {i18n.t('To import signal outputs, you also need a data element for the outbreak indicator. Give it the value type Number, Integer, a zero or positive integer, Text or Long text, or an option set that holds every code. Number and the integer types only work when every code is a number. A type for positive integers only cannot store the 0 for no signal. The app refuses other types.')}
                    </P>
                    <Callout kind="note">
                        <P>
                            {i18n.t('In DHIS2, a data element only keeps zeros if it is set to store zero data values. Turn this on for the outbreak indicator, or the 0 for no outbreak can go missing.')}
                        </P>
                    </Callout>
                </SubSection>
            </>
        ),
    },
    'importing-predictions/default-import-mapping': {
        title: () => i18n.t('The default import mapping'),
        Body: () => (
            <P>
                {rich(
                    i18n.t('Choosing five data elements at every import is slow and easy to get wrong. A <setups>prediction setup</setups> can keep a default. Turn on <b>Set default import mapping</b> when you create the setup, or later with <b>Edit setup</b>. The import page then starts with those data elements filled in, and you can still change them there.'),
                    { setups: children => <ArticleLink to="prediction-setups">{children}</ArticleLink> },
                )}
            </P>
        ),
    },
    'importing-predictions/signal-outputs': {
        title: () => i18n.t('Importing signal outputs'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Under <b>Signal output</b>, turn on <b>Use signal outputs</b> to also import an <b>Outbreak indicator</b>, one value for each organisation unit and forecast period.'),
                    )}
                </P>
                <List
                    items={[
                        rich(
                            i18n.t('If the run was made with a <policies>signal policy</policies>, each organisation unit and period gets the import code of the most severe level its forecast reaches. A table shows which code each level imports, and what is imported when no level is reached. With chap-core older than 2.6, the app uses the setup\'s current signal policy instead of the one the run was made with.'),
                            { policies: children => <ArticleLink to="signal-policies">{children}</ArticleLink> },
                        ),
                        rich(
                            i18n.t('Without a signal policy, it gets 1 when an outbreak is likely and 0 otherwise, using the <thresholds>threshold</thresholds> and the minimum outbreak probability shown. You can also import the <b>Endemic threshold (optional)</b> into a data element of its own.'),
                            { thresholds: children => <ArticleLink to="thresholds">{children}</ArticleLink> },
                        ),
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('The app checks that the outbreak indicator can store every code. See <setup>the outbreak indicator</setup> for the value types it accepts.'),
                        { setup: children => <ArticleLink to="importing-predictions" section="importing-predictions/setting-up-data-elements">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('The import does not look at the <review>review</review>. A declined signal is still imported with its level\'s code. Review the signals first, and agree in your team what to do about declined ones before you import.'),
                        { review: children => <ArticleLink to="signal-review">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'importing-predictions/clear-previous-values': {
        title: () => i18n.t('Clearing previous values on import'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Each run forecasts a slightly different set of periods. Tick <b>Clear previous values</b> to delete the old values of the chosen data elements first, for the run\'s organisation units, from 12 months before to 12 months after its forecast. For weekly data the window is 52 weeks. Then the new values are imported.'),
                    )}
                </P>
                <P>
                    {i18n.t('This keeps old forecasts from showing up next to new ones. You need the DHIS2 authority to delete data values. Without it, the box cannot be ticked.')}
                </P>
                <Callout kind="warning">
                    <P>
                        {i18n.t('Clearing deletes values in DHIS2 for good. Only tick it when those data elements hold nothing but Chap forecasts. Deleting a prediction run in Chap does not remove values already imported into DHIS2.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'importing-predictions/using-in-dhis2': {
        title: () => i18n.t('Using imported predictions in DHIS2'),
        Body: () => (
            <>
                <P>
                    {i18n.t('The imported values are ordinary DHIS2 data. Charts and maps read them from the analytics tables, so they show after the next analytics run.')}
                </P>
                <List
                    items={[
                        i18n.t('A line chart of reported cases with Median, Quantile low and Quantile high shows the forecast with its 80% band as two lines.'),
                        i18n.t('A map of the outbreak indicator shows where signals fired.'),
                        i18n.t('Put both on a dashboard and share it with the people who act on it.'),
                    ]}
                />
                <Callout kind="warning">
                    <P>
                        {i18n.t('Do not let DHIS2 add quantiles up across places or periods. The sum of the districts\' medians is not the median for the province, and the sum of their Quantile high values is not its 80% band. Show the run\'s own organisation units and periods.')}
                    </P>
                </Callout>
                <Example>
                    <P>
                        {i18n.t('Two districts each have a Quantile high of 50 cases. The two are rarely both high in the same month, so the province\'s own Quantile high is usually below 50 + 50 = 100. It reaches 100 only if the districts always rise and fall together.')}
                    </P>
                </Example>
            </>
        ),
    },
    'importing-predictions/in-the-app': {
        title: () => i18n.t('Importing predictions in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Open a prediction setup under <predict>Predict</predict>. In its <b>Predictions</b> list choose <b>Import</b> for a run, or open the run and choose <b>Import</b>. This opens the <b>Import prediction</b> page.'),
                        { predict: children => <AppLink to="/predictions">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'importing-predictions/check': {
        title: () => i18n.t('Check your understanding of importing predictions'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('You imported Quantile high for every district and a DHIS2 chart shows its total for the whole province. What is that total?')}
                options={[
                    {
                        label: i18n.t('The province\'s Quantile high'),
                        explanation: i18n.t('Quantiles do not add up. All districts are rarely high in the same period, so the sum is usually higher than the province\'s own Quantile high.'),
                    },
                    {
                        label: i18n.t('Not a quantile of anything. Show the districts one by one instead'),
                        correct: true,
                        explanation: i18n.t('Chap forecasts the run\'s own organisation units. Their quantiles cannot be summed into a quantile for a larger area.'),
                    },
                    {
                        label: i18n.t('The highest number of cases the province can get'),
                        explanation: i18n.t('Quantile high is the top of the 80% band, not a maximum, even for a single district.'),
                    },
                ]}
            />
        ),
    },
    'importing-predictions/key-points': {
        title: () => i18n.t('Importing predictions in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Each of the five quantiles goes into its own aggregate data element. A default import mapping on the setup fills them in for you.'),
                    i18n.t('Never add quantiles up across districts or periods. Show the run\'s own organisation units.'),
                    i18n.t('Signal outputs import a code per place and period into an outbreak indicator.'),
                    i18n.t('Clear previous values deletes old forecasts first, and needs the authority to delete data values.'),
                ]}
            />
        ),
    },
} satisfies Record<`importing-predictions/${string}`, Explanation>;
