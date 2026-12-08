import { useId, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { Tag } from '@dhis2/ui';
import { applyReview, countReview, groupByOrgUnit, makeSignals, type ReviewStatus } from './review';
import styles from './SignalReviewDemo.module.css';

const statusLabel = (status: ReviewStatus) => ({
    pending: i18n.t('Pending'),
    approved: i18n.t('Approved'),
    declined: i18n.t('Declined'),
})[status];

// As the app colours a two-level policy without saved colours, the first level orange and the last red
// (ALERT_COLORS in components/BackendAlerts/alertLevelDisplay.ts).
const LEVEL_COLORS = ['#fb8c00', '#e53935'];

/** A signal level as the app shows it: a tag with a coloured dot. */
const LevelTag = ({ label, color }: { label: string; color: string }) => (
    <Tag>
        <span className={styles.levelTag}>
            <span className={styles.colorDot} style={{ background: color }} />
            {label}
        </span>
    </Tag>
);

/** Three made-up districts with pending signals. Approve, decline and reset them to see how the review works. */
export const SignalReviewDemo = () => {
    const idPrefix = useId();
    const [signals, setSignals] = useState(() => makeSignals([
        i18n.t('District A'),
        i18n.t('District B'),
        i18n.t('District C'),
    ]));
    const reviewer = i18n.t('you');
    const levelNames = [i18n.t('Monitor'), i18n.t('Respond')];
    const { pending, approved, declined, total } = countReview(signals);
    const review = (orgUnit: string, decision: ReviewStatus) => setSignals(current => applyReview(current, orgUnit, decision, reviewer));

    return (
        <div className={styles.demo}>
            <p className={cx(styles.status, { [styles.statusDone]: pending === 0 })} aria-live="polite">
                {pending === 0
                    ? i18n.t('All signals reviewed{{colon}} {{approved}} approved, {{declined}} declined.', { colon: ':', approved, declined })
                    : i18n.t('{{pending}} of {{total}} signals awaiting review ({{approved}} approved, {{declined}} declined).', {
                            pending, total, approved, declined,
                        })}
            </p>
            <ul className={styles.rows}>
                {groupByOrgUnit(signals).map((group, index) => (
                    <li key={group.orgUnit} className={styles.row} role="group" aria-labelledby={`${idPrefix}-${index}`}>
                        <div className={styles.rowHead}>
                            <span id={`${idPrefix}-${index}`} className={styles.orgUnit}>{group.orgUnit}</span>
                            <span className={styles.tags}>
                                {[...new Set(group.signals.map(signal => signal.status))].map(status => (
                                    <span key={status} className={cx(styles.tag, styles[status])}>{statusLabel(status)}</span>
                                ))}
                            </span>
                        </div>
                        <div className={styles.signals}>
                            {group.signals.map(signal => (
                                <span key={signal.id} className={styles.signal}>
                                    {i18n.t('Month {{number}}', { number: signal.period })}
                                    <LevelTag label={levelNames[signal.level]} color={LEVEL_COLORS[signal.level]} />
                                </span>
                            ))}
                        </div>
                        <div className={styles.rowFoot}>
                            <span className={styles.reviewedBy}>
                                {i18n.t('Reviewed by')}
                                {' '}
                                {[...new Set(group.signals.flatMap(signal => signal.reviewedBy ?? []))].join(', ') || '–'}
                            </span>
                            <span className={styles.actions}>
                                {group.isPending
                                    ? (
                                            <>
                                                <button type="button" className={styles.button} onClick={() => review(group.orgUnit, 'approved')}>
                                                    {i18n.t('Approve')}
                                                </button>
                                                <button type="button" className={styles.button} onClick={() => review(group.orgUnit, 'declined')}>
                                                    {i18n.t('Decline')}
                                                </button>
                                            </>
                                        )
                                    : (
                                            <button type="button" className={styles.button} onClick={() => review(group.orgUnit, 'pending')}>
                                                {i18n.t('Reset to pending')}
                                            </button>
                                        )}
                            </span>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};
