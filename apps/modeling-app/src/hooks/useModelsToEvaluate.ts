import { ModelTemplateRole } from '@dhis2-chap/ui';
import { getTemplateName } from '../utils/configuredModelName';
import { useModels } from './useModels';
import { useModelTemplates } from './useModelTemplates';

/**
 * The configured models to choose between for an evaluation. Chap Core runs the baseline models
 * with every evaluation, from 2.5.0 where modeling packages got a role, so they are not offered as a choice.
 */
export const useModelsToEvaluate = () => {
    const { models, isLoading, error } = useModels();
    const { modelTemplates } = useModelTemplates();
    const baselineNames = modelTemplates?.filter(template => template.role === ModelTemplateRole.BASELINE).map(template => template.name) ?? [];

    return {
        modelTemplates,
        models: models?.filter(model => !baselineNames.includes(getTemplateName(model))),
        isLoading,
        error,
    };
};
