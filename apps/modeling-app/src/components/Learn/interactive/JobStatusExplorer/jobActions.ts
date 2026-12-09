/*
 * Which actions the Jobs page offers for a job, by its status and type.
 * Follows the rules of the job actions menu on the Jobs page of the Modeling App, so the
 * illustration shows the same menu a user sees. The Chap Core versions that gate the
 * debug info are passed in, so they come from the feature gates of the app.
 */

export const JOB_STATUS_IDS = ['pending', 'running', 'success', 'failed', 'cancelled'] as const;
export type JobStatusId = (typeof JOB_STATUS_IDS)[number];

export const JOB_TYPE_IDS = ['evaluation', 'prediction', 'dataset'] as const;
export type JobTypeId = (typeof JOB_TYPE_IDS)[number];

export type JobActionId =
    | 'goToResult'
    | 'viewLogs'
    | 'downloadRequest'
    | 'downloadDebugInfo'
    | 'copyJobId'
    | 'cancel'
    | 'delete';

export type JobAction = {
    id: JobActionId;
    /** The oldest Chap Core version that offers the action, when it is not offered by every version. */
    minChapCore?: string;
};

/** The oldest Chap Core versions that offer debug info, for failed jobs and for finished or cancelled ones. */
export type DebugInfoVersions = {
    failed: string;
    completed: string;
};

export const isActiveStatus = (status: JobStatusId) => status === 'pending' || status === 'running';

/** The actions in the menu of a job, in the order the menu lists them. */
export const getJobActions = (status: JobStatusId, type: JobTypeId, debugInfoVersions: DebugInfoVersions): JobAction[] => {
    const actions: JobAction[] = [];
    // Only an evaluation has a result page to go to.
    if (status === 'success' && type === 'evaluation') actions.push({ id: 'goToResult' });
    if (status !== 'pending') actions.push({ id: 'viewLogs' });
    if (status === 'failed') {
        actions.push({ id: 'downloadRequest' });
        actions.push({ id: 'downloadDebugInfo', minChapCore: debugInfoVersions.failed });
    }
    if (status === 'success' || status === 'cancelled') {
        actions.push({ id: 'downloadDebugInfo', minChapCore: debugInfoVersions.completed });
    }
    actions.push({ id: 'copyJobId' });
    if (isActiveStatus(status)) actions.push({ id: 'cancel' });
    // A pending or running job must be cancelled before it can be deleted.
    if (!isActiveStatus(status)) actions.push({ id: 'delete' });
    return actions;
};
