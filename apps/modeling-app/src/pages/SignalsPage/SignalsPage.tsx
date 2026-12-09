import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { CircularLoader, NoticeBox } from '@dhis2/ui';
import { PageHeader } from '@/features/common-features/PageHeader/PageHeader';
import { AlertPoliciesTable } from '@/components/BackendAlerts/AlertPoliciesTable';
import { CreateAlertPolicyModal } from '@/components/BackendAlerts/CreateAlertPolicyModal';
import { Features, useIsFeatureAvailable } from '@/hooks/useIsFeatureAvailable';

export const SignalsPage = () => {
    const [creating, setCreating] = useState(false);
    const { isAvailable, isLoading } = useIsFeatureAvailable(Features.SIGNAL_POLICIES);

    if (isLoading || !isAvailable) {
        return (
            <>
                <PageHeader pageTitle={i18n.t('Signal policies')} />
                {isLoading ? <CircularLoader /> : (
                    <NoticeBox title={i18n.t('Signal policies unavailable')}>
                        {i18n.t('This Chap server does not support signal policies. Update Chap Core to use them.')}
                    </NoticeBox>
                )}
            </>
        );
    }

    return (
        <>
            <PageHeader
                pageTitle={i18n.t('Signal policies')}
                pageDescription={i18n.t('Manage the policies used to raise signals from forecasts.')}
                learnArticle="signal-policies"
                setDrawerOpen={setCreating}
                setDrawerOpenText={i18n.t('New policy')}
            />
            <AlertPoliciesTable />
            {creating && <CreateAlertPolicyModal onClose={() => setCreating(false)} />}
        </>
    );
};
