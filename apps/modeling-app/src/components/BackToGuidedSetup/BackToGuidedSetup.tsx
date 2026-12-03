import i18n from '@dhis2/d2-i18n';
import { Button, IconArrowLeft16 } from '@dhis2/ui';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

const PARAM = 'returnTo';

/** For links that leave the guided setup: tells the page they open which step to lead back to. Empty anywhere else. */
export const useGuidedReturnQuery = () => {
    const { pathname, search } = useLocation();
    return pathname.startsWith('/guided/') ? `?${PARAM}=${encodeURIComponent(pathname + search)}` : '';
};

/** The guided step a page was opened from; undefined when it was opened from anywhere else. */
export const useGuidedReturnPath = () => {
    const [searchParams] = useSearchParams();
    const returnTo = searchParams.get(PARAM);
    return returnTo?.startsWith('/guided/') ? returnTo : undefined;
};

/** Leads back to the guided step the page was opened from. Renders nothing for a page opened from anywhere else. */
export const BackToGuidedSetup = ({ className }: { className?: string }) => {
    const navigate = useNavigate();
    const returnTo = useGuidedReturnPath();
    if (!returnTo) return null;

    return (
        <Button className={className} small icon={<IconArrowLeft16 />} onClick={() => navigate(returnTo)} dataTest="back-to-guided-setup">
            {i18n.t('Back to decision support setup')}
        </Button>
    );
};
