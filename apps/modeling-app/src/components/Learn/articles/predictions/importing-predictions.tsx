import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('To use a forecast in DHIS2, you import a prediction run into DHIS2 data elements from the Modeling App. From there, DHIS2\'s own charts, maps and dashboards can show it next to the reported cases.')}
        </Lead>
        <Explain id="importing-predictions/data-elements" />
        <Explain id="forecasts-and-bands/five-quantiles" showTitle={false} />
        <Explain id="importing-predictions/setting-up-data-elements" />
        <Explain id="importing-predictions/default-import-mapping" />
        <Explain id="importing-predictions/signal-outputs" />
        <Explain id="importing-predictions/clear-previous-values" />
        <Explain id="importing-predictions/using-in-dhis2" />
        <Explain id="importing-predictions/in-the-app" />
        <Explain id="importing-predictions/check" />
        <Explain id="importing-predictions/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'importing-predictions',
    topic: 'predictions',
    order: 4,
    title: () => i18n.t('Importing predictions'),
    summary: () => i18n.t('How to send a prediction run to DHIS2 data elements, with its quantiles, signal outputs and the option to clear old values.'),
    keywords: () => [
        i18n.t('DHIS2'),
        i18n.t('data element'),
        i18n.t('import mapping'),
        i18n.t('outbreak indicator'),
        i18n.t('dashboard'),
        i18n.t('clear previous values'),
    ],
    related: ['forecasts-and-bands', 'prediction-setups', 'signal-policies', 'signal-review'],
    Content,
};
