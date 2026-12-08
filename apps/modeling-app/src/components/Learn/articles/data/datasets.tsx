import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A dataset is a copy of DHIS2 data saved in Chap, for chosen organisation units and periods. You import it once and reuse it, so every model in an evaluation is scored on exactly the same data.')}
        </Lead>
        <Explain id="datasets/what-it-holds" />
        <Explain id="datasets/column-names" />
        <Explain id="datasets/periods-and-locations" />
        <Explain id="datasets/history" />
        <Explain id="backtest-parameters/history-needed" />
        <Explain id="datasets/masked-ranges" />
        <Explain id="datasets/check-the-data" />
        <Explain id="datasets/in-the-app" />
        <Explain id="datasets/check-history" />
        <Explain id="datasets/check-column-names" />
        <Explain id="datasets/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'datasets',
    topic: 'data',
    order: 1,
    title: () => i18n.t('Datasets'),
    summary: () => i18n.t('What a dataset holds, how to name its columns so models find them, and how much history an evaluation needs.'),
    keywords: () => [
        i18n.t('data'),
        i18n.t('import'),
        i18n.t('target column'),
        i18n.t('column name'),
        i18n.t('masked ranges'),
        i18n.t('data completeness'),
        i18n.t('not enough history'),
        i18n.t('too short to evaluate'),
        i18n.t('organisation units'),
    ],
    related: ['covariates', 'backtest-parameters', 'backtests', 'models'],
    Content,
};
