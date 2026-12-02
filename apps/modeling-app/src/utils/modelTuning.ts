import i18n from '@dhis2/d2-i18n';
import { BacktestsService, type MakeHpoBacktestRequest, type ModelTemplateRead } from '@dhis2-chap/ui';
import { getTemplateName } from './configuredModelName';

/** How many configurations tuning tries unless the user says otherwise; the default of Chap Core. */
export const DEFAULT_TRIALS = 20;

/** The modeling package version a configured model runs. */
export const findModelTemplate = (templates: ModelTemplateRead[] | undefined, model?: { name: string; version?: string | null }) =>
    model && templates?.find(template => template.name === getTemplateName(model) && template.version === model.version);

/** The options tuning varies, or none where the modeling package cannot be tuned. */
export const getTunedOptions = (template?: ModelTemplateRead) =>
    template && !template.archived ? Object.keys(template.hpoSearchSpace ?? {}) : [];

export const startTuning = ({ name, modelName, nTrials, ...request }: MakeHpoBacktestRequest & { modelName: string }) =>
    BacktestsService.createHpoBacktestV1AnalyticsCreateHpoBacktestPost({
        ...request,
        name: `${name}/${i18n.t('{{model}} (tuned)', { model: modelName, interpolation: { escapeValue: false } })}`,
        nTrials: nTrials || DEFAULT_TRIALS,
    });
