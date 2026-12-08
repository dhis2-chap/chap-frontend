import type { ReactNode } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Choice } from '../../blocks';
import type { ComposeBase } from './modelService';

/**
 * The commands for the Compose file Chap Core was started from. Shares the group "compose-base" with every other
 * choice of it, so the reader picks once.
 */
export const ComposeBaseChoice = ({ children }: { children: (base: ComposeBase) => ReactNode }) => (
    <Choice
        label={i18n.t('How you run Chap Core')}
        group="compose-base"
        options={[
            { id: 'ghcr', label: i18n.t('Released images, compose.ghcr.yml'), body: children('ghcr') },
            { id: 'checkout', label: i18n.t('A copy of the code, compose.yml'), body: children('checkout') },
        ]}
    />
);
