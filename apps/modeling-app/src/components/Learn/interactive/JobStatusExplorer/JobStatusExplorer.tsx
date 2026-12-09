import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { getJobActions, JOB_TYPE_IDS, type DebugInfoVersions, type JobActionId, type JobStatusId, type JobTypeId } from './jobActions';
import styles from './JobStatusExplorer.module.css';

/* The labels are the ones the Jobs page uses, so the reader recognises them. */
const statusLabel = (status: JobStatusId) => ({
    pending: i18n.t('Pending'),
    running: i18n.t('Running'),
    success: i18n.t('Success'),
    failed: i18n.t('Failed'),
    cancelled: i18n.t('Cancelled'),
}[status]);

const statusText = (status: JobStatusId) => ({
    pending: i18n.t('The job waits in the queue of the Chap server until it can start. Evaluations, predictions and baseline runs share that queue.'),
    running: i18n.t('chap-core is working on the job. The page checks again every few seconds, so you can leave it open or come back later.'),
    success: i18n.t('The job finished. Its result is saved in chap-core, also if you were not watching.'),
    failed: i18n.t('The job stopped with an error. Read the logs first. They often show what went wrong.'),
    cancelled: i18n.t('Someone cancelled the job before it finished. A cancelled job cannot be resumed. Start it again to get a result.'),
}[status]);

const typeLabel = (type: JobTypeId) => ({
    evaluation: i18n.t('Create evaluation'),
    prediction: i18n.t('Make prediction'),
    dataset: i18n.t('Create dataset'),
}[type]);

const actionLabel = (action: JobActionId) => ({
    goToResult: i18n.t('Go to result'),
    viewLogs: i18n.t('View Logs'),
    downloadRequest: i18n.t('Download request'),
    downloadDebugInfo: i18n.t('Download debug info'),
    copyJobId: i18n.t('Copy Job ID'),
    cancel: i18n.t('Cancel'),
    delete: i18n.t('Delete'),
}[action]);

const actionText = (action: JobActionId) => ({
    goToResult: i18n.t('Opens the evaluation the job made.'),
    viewLogs: i18n.t('Shows what the model and chap-core wrote while the job ran.'),
    downloadRequest: i18n.t('Saves the request as it was sent to chap-core. It can hold the data itself.'),
    downloadDebugInfo: i18n.t('Saves a file for the people who run Chap, with the error, versions and logs.'),
    copyJobId: i18n.t('Copies the id, so you can point others to this exact job.'),
    cancel: i18n.t('Stops the job. This cannot be undone.'),
    delete: i18n.t('Removes the job from the list. This cannot be undone.'),
}[action]);

type Props = {
    /** The oldest Chap Core versions that offer Download debug info. */
    debugInfoVersions: DebugInfoVersions;
    initialStatus?: JobStatusId;
    initialType?: JobTypeId;
};

const StatusButton = ({ status, selected, onSelect }: { status: JobStatusId; selected: JobStatusId; onSelect: (status: JobStatusId) => void }) => (
    <button
        type="button"
        className={cx(styles.status, styles[status], { [styles.selected]: status === selected })}
        aria-pressed={status === selected}
        onClick={() => onSelect(status)}
    >
        {statusLabel(status)}
    </button>
);

/** The life of a job on the Jobs page: choose a status to see what it means and what the menu offers. */
export const JobStatusExplorer = ({ debugInfoVersions, initialStatus = 'failed', initialType = 'evaluation' }: Props) => {
    const [status, setStatus] = useState<JobStatusId>(initialStatus);
    const [type, setType] = useState<JobTypeId>(initialType);
    const actions = getJobActions(status, type, debugInfoVersions);

    return (
        <div className={styles.explorer}>
            <div className={styles.types} role="group" aria-label={i18n.t('Job type')}>
                {JOB_TYPE_IDS.map(id => (
                    <button
                        key={id}
                        type="button"
                        className={cx(styles.type, { [styles.typeSelected]: id === type })}
                        aria-pressed={id === type}
                        onClick={() => setType(id)}
                    >
                        {typeLabel(id)}
                    </button>
                ))}
            </div>

            <div className={styles.lifecycle} role="group" aria-label={i18n.t('Job status')}>
                <div className={styles.row}>
                    <StatusButton status="pending" selected={status} onSelect={setStatus} />
                    <span className={styles.arrow} aria-hidden="true">{'→'}</span>
                    <StatusButton status="running" selected={status} onSelect={setStatus} />
                    <span className={styles.arrow} aria-hidden="true">{'→'}</span>
                    <span className={styles.ends}>
                        <StatusButton status="success" selected={status} onSelect={setStatus} />
                        <StatusButton status="failed" selected={status} onSelect={setStatus} />
                    </span>
                </div>
                <div className={styles.row}>
                    <span className={styles.cancelNote}>{i18n.t('Cancel, while pending or running')}</span>
                    <span className={styles.arrow} aria-hidden="true">{'→'}</span>
                    <StatusButton status="cancelled" selected={status} onSelect={setStatus} />
                </div>
            </div>

            <div className={styles.detail} aria-live="polite">
                <p className={styles.detailTitle}>
                    {typeLabel(type)}
                    {' '}
                    <span className={cx(styles.pill, styles[status])}>{statusLabel(status)}</span>
                </p>
                <p className={styles.text}>{statusText(status)}</p>
                <p className={styles.menuTitle}>{i18n.t('The actions menu offers')}</p>
                <ul className={styles.actions}>
                    {actions.map(action => (
                        <li key={action.id}>
                            <span className={styles.actionLabel}>{actionLabel(action.id)}</span>
                            {' '}
                            {actionText(action.id)}
                            {action.minChapCore && (
                                <span className={styles.version}>
                                    {' '}
                                    {i18n.t('Needs chap-core {{version}} or newer.', { version: action.minChapCore })}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
