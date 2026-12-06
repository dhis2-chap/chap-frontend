import { describe, expect, it } from 'vitest';
import { getJobActions, isActiveStatus, type JobStatusId, type JobTypeId } from './jobActions';

const versions = { failed: '9.1.0', completed: '9.2.0' };
const actionsOf = (status: JobStatusId, type: JobTypeId) => getJobActions(status, type, versions);
const ids = (status: JobStatusId, type: JobTypeId) => actionsOf(status, type).map(action => action.id);

describe('getJobActions', () => {
    it('lets a pending job be cancelled, but has no logs yet', () => {
        expect(ids('pending', 'evaluation')).toEqual(['copyJobId', 'cancel']);
    });

    it('shows logs and cancel while a job runs, and no delete', () => {
        expect(ids('running', 'prediction')).toEqual(['viewLogs', 'copyJobId', 'cancel']);
    });

    it('opens the result of a finished evaluation only', () => {
        expect(ids('success', 'evaluation')).toContain('goToResult');
        expect(ids('success', 'prediction')).not.toContain('goToResult');
        expect(ids('success', 'dataset')).not.toContain('goToResult');
    });

    it('offers the request and debug info of a failed job', () => {
        const actions = actionsOf('failed', 'dataset');
        expect(actions.map(action => action.id)).toEqual(['viewLogs', 'downloadRequest', 'downloadDebugInfo', 'copyJobId', 'delete']);
        expect(actions.find(action => action.id === 'downloadDebugInfo')?.minChapCore).toBe(versions.failed);
    });

    it('gates the debug info of finished and cancelled jobs by their own version', () => {
        for (const status of ['success', 'cancelled'] as const) {
            const debugInfo = actionsOf(status, 'evaluation').find(action => action.id === 'downloadDebugInfo');
            expect(debugInfo?.minChapCore).toBe(versions.completed);
        }
    });

    it('never offers both cancel and delete', () => {
        for (const status of ['pending', 'running', 'success', 'failed', 'cancelled'] as const) {
            const actions = ids(status, 'evaluation');
            expect(actions.includes('cancel') && actions.includes('delete')).toBe(false);
        }
    });
});

describe('isActiveStatus', () => {
    it('counts pending and running jobs as active', () => {
        expect(isActiveStatus('pending')).toBe(true);
        expect(isActiveStatus('running')).toBe(true);
        expect(isActiveStatus('failed')).toBe(false);
    });
});
