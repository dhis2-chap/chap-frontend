import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import { definitions } from '../../explanations/start/decision-support-setup';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('The decision support setup takes you from DHIS2 data to a prediction setup in three steps, starting from the decision the forecasts should help you make. It is experimental and will change.')}
        </Lead>
        <Explain id="decision-support-setup/what-it-is" />
        <Explain id="decision-support-setup/turning-on" />
        <Explain id="decision-support-setup/steps" />
        <Explain id="decision-support-setup/good-enough" />
        <Explain id="decision-support-setup/other-parameters" />
        <Explain id="decision-support-setup/in-the-app" />
        <Explain id="decision-support-setup/check" />
        <Explain id="decision-support-setup/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'decision-support-setup',
    topic: 'start',
    order: 2,
    title: () => i18n.t('Decision support setup'),
    summary: definitions['decision-support-setup'].definition,
    keywords: () => [
        i18n.t('guided setup'),
        i18n.t('experimental'),
        i18n.t('wizard'),
        i18n.t('copy setup'),
        i18n.t('evaluation table'),
    ],
    related: ['how-chap-works', 'backtest-parameters', 'comparing-models', 'prediction-setups'],
    Content,
};
