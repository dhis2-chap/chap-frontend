import i18n from '@dhis2/d2-i18n';
import { Modal, ModalContent, ModalTitle } from '@dhis2/ui';
import type { ConfiguredModelDB, ModelTemplateRead } from '@dhis2-chap/ui';
import { NewModelFormContainer } from '../../components/PageContent/NewConfiguredModel/NewModelForm/NewModelFormContainer';

type Props = {
    modelTemplates: ModelTemplateRead[];
    templateId: number;
    /** The name the evaluation step gives the modeling package. */
    modelingPackageName: string;
    onCreated: (model: ConfiguredModelDB) => void;
    onClose: () => void;
};

/** Makes a configured model of one modeling package with a configuration of the user's own, without leaving the evaluation step. */
export const CustomConfigurationModal = ({ modelTemplates, templateId, modelingPackageName, onCreated, onClose }: Props) => (
    <Modal large onClose={onClose}>
        <ModalTitle>{i18n.t('Set your own configuration for {{modelingPackage}}', { modelingPackage: modelingPackageName, interpolation: { escapeValue: false } })}</ModalTitle>
        <ModalContent>
            <NewModelFormContainer
                modelTemplates={modelTemplates}
                templateId={templateId}
                onCreated={(model) => {
                    onCreated(model);
                    onClose();
                }}
            />
        </ModalContent>
    </Modal>
);
