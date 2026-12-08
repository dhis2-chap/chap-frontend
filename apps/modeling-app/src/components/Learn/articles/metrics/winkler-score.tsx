import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import { definitions } from '../../explanations/metrics/winkler-score';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('The Winkler score rewards a band that is narrow and still holds what was reported. It is the width of the band, plus a penalty when the reported value falls outside it. Tight and right scores best.')}
        </Lead>
        <Explain id="winkler-score/how-it-works" />
        <Explain id="winkler-score/penalty-factors" />
        <Explain id="winkler-score/balance" />
        <Explain id="winkler-score/versions" />
        <Explain id="winkler-score/in-the-app" />
        <Explain id="winkler-score/check" />
        <Explain id="winkler-score/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'winkler-score',
    topic: 'metrics',
    order: 7,
    title: () => i18n.t('Winkler score'),
    summary: definitions['winkler-score'].definition,
    keywords: () => [i18n.t('interval score'), i18n.t('Winkler 25-75'), i18n.t('Winkler 10-90'), i18n.t('prediction interval'), i18n.t('band width')],
    related: ['coverage', 'crps', 'forecasts-and-bands', 'metrics'],
    Content,
};
