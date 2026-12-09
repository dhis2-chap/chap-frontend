import { useEffect, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import styles from './Code.module.css';

type CopyStatus = 'idle' | 'copied' | 'manual';

const COPIED_FOR_MS = 2000;

/**
 * A command or file for the reader to copy. Not translated. `file` names the file the text goes in; the name is shown
 * above the text and is not copied.
 */
export const Code = ({ file, children }: { file?: string; children: string }) => {
    const [status, setStatus] = useState<CopyStatus>('idle');

    useEffect(() => {
        if (status !== 'copied') return;
        const timer = setTimeout(() => setStatus('idle'), COPIED_FOR_MS);
        return () => clearTimeout(timer);
    }, [status]);

    const copy = () => {
        if (!navigator.clipboard) {
            setStatus('manual');
            return;
        }
        navigator.clipboard.writeText(children)
            .then(() => setStatus('copied'))
            .catch(() => setStatus('manual'));
    };

    const button = (
        <button type="button" className={styles.copy} onClick={copy}>
            {status === 'copied' ? i18n.t('Copied') : i18n.t('Copy')}
        </button>
    );

    return (
        <div className={cx(styles.code, { [styles.withFile]: file })}>
            {file && (
                <div className={styles.file}>
                    <span className={styles.fileName}>{file}</span>
                    {button}
                </div>
            )}
            <pre><code>{children}</code></pre>
            {!file && button}
            <p className={cx(styles.status, { [styles.visuallyHidden]: status !== 'manual' })} role="status">
                {status === 'copied' && i18n.t('Copied')}
                {status === 'manual' && i18n.t('Select the text and copy it')}
            </p>
        </div>
    );
};
