import { NoticeBox, SingleSelectField, SingleSelectOption } from '@dhis2/ui';
import i18n from '@dhis2/d2-i18n';
import { ModelTemplateRead } from '@dhis2-chap/ui';
import { LearnLink } from '@/components/Learn';
import styles from './ModelTemplateSelector.module.css';

type Props = {
    modelTemplates: ModelTemplateRead[];
    selectedModelId: string;
    selectedModel?: ModelTemplateRead;
    onModelChange: (modelId: string) => void;
    validationText?: string;
    /** The template is given, so there is none to select; what is worth knowing about it is still shown. */
    isFixed?: boolean;
};

export const ModelTemplateSelector = ({
    modelTemplates,
    selectedModelId,
    selectedModel,
    onModelChange,
    validationText,
    isFixed,
}: Props) => {
    const isDeprecated = selectedModel?.authorAssessedStatus === 'gray';

    return (
        <>
            {!isFixed && (
                <SingleSelectField
                    label={i18n.t('Model template')}
                    helpText={i18n.t('Select the base model template')}
                    placeholder={i18n.t('Select a model template')}
                    selected={selectedModelId}
                    onChange={({ selected }) => {
                        onModelChange(selected ?? '');
                    }}
                    error={Boolean(validationText)}
                    validationText={validationText}
                    required
                >
                    {modelTemplates.map(template => (
                        <SingleSelectOption
                            key={template.id}
                            value={template.id.toString()}
                            label={template.displayName || template.name}
                        />
                    ))}
                </SingleSelectField>
            )}
            {!isFixed && (
                <LearnLink className={styles.learnLink} article="models" label={i18n.t('What is a model template?')} />
            )}

            {isDeprecated && (
                <NoticeBox warning title={i18n.t('Deprecated model')}>
                    {i18n.t('This model is deprecated and may be removed in the future.')}
                </NoticeBox>
            )}
        </>
    );
};
