import { useNavigate } from 'react-router-dom';
import i18n from '@dhis2/d2-i18n';
import { PageHeader } from '../../features/common-features/PageHeader/PageHeader';
import { EvaluationDetails } from '../../components/PageContent/EvaluationDetails';
import { useGuidedReturnPath } from '../../components/BackToGuidedSetup/BackToGuidedSetup';
import { Button, IconArrowLeft16 } from '@dhis2/ui';

export const EvaluationDetailsPage: React.FC = () => {
    const navigate = useNavigate();
    // Opened from the guided setup, the evaluation leads back to the step it was opened from.
    const guidedReturnPath = useGuidedReturnPath();

    return (
        <>
            <PageHeader
                pageTitle={i18n.t('Evaluation details')}
                pageDescription={i18n.t('Deep dive into a specific evaluation run to assess its performance and reliability.')}
                learnArticle="reading-evaluation-results"
                learnLabel={i18n.t('How to read these results')}
            />
            <div>
                <Button
                    small
                    icon={<IconArrowLeft16 />}
                    onClick={() => {
                        navigate(guidedReturnPath ?? '/evaluate');
                    }}
                >
                    {guidedReturnPath ? i18n.t('Back to decision support setup') : i18n.t('Back to evaluations')}
                </Button>
            </div>

            <EvaluationDetails />
        </>
    );
};
