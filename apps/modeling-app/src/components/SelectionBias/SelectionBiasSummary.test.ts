import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import type { BacktestSpecificationRead, MetricInfo, SelectionBias } from '@dhis2-chap/ui';
import { SelectionBiasSummary } from './SelectionBiasSummary';
import { useSelectionBias } from './useSelectionBias';

vi.mock('./useSelectionBias', () => ({ useSelectionBias: vi.fn() }));
// Learning links open a side panel through the router, which these static renders do not have.
vi.mock('@/components/Learn', () => ({
    LearnLink: () => null,
    useLearnPanel: () => ({ open: () => undefined }),
    getLearnArticle: () => undefined,
    getMetricArticleId: () => undefined,
}));
vi.mock('@dhis2/ui', () => ({
    Tag: ({ children }: { children: ReactNode }) => createElement('span', null, children),
}));

const metric = { id: 'crps_log1p', displayName: 'CRPS (log)', comparisonOp: 'skill_ratio' } as MetricInfo;
const specification = {
    id: 8,
    metrics: [metric, { id: 'coverage_10_90', displayName: 'Coverage' }],
    baselines: [{ configuredModel: { id: 59, name: 'seasonal_shift_persistence', modelTemplate: { name: 'seasonal_shift_persistence', displayName: 'Seasonal shift persistence' } }, status: 'done' }],
    backtests: [
        { id: 7, modelId: 'auto_regressive_monthly', configuredModel: { id: 3 } },
        { id: 6, modelId: 'chap_ewars_monthly', configuredModel: { id: 1 } },
    ],
} as BacktestSpecificationRead;

const bias: SelectionBias = {
    metricId: 'crps_log1p',
    baselineModel: 'seasonal_shift_persistence',
    comparisonDescription: '',
    horizonDistances: [1, 2, 3],
    gapSplits: 2,
    splitPeriods: [],
    candidates: [
        { backtestId: 7, configuredModelId: 3, modelName: 'auto_regressive_monthly', validationValue: 0.122, nDrawsPicked: 1200 },
        { backtestId: 6, configuredModelId: 1, modelName: 'chap_ewars_monthly:weekly', validationValue: 0.08, nDrawsPicked: 300 },
    ],
    selectedBacktestId: 7,
    validationValue: 0.122,
    estimatedBias: 0.0122,
    estimatedValue: 0.1098,
    blockSize: 3,
    nDraws: 2000,
    nDrawsScored: 1500,
};

const query = (result: { data?: SelectionBias; error?: unknown }) => vi.mocked(useSelectionBias).mockReturnValue(result as ReturnType<typeof useSelectionBias>);
const render = (props: Partial<Parameters<typeof SelectionBiasSummary>[0]> = {}) =>
    renderToStaticMarkup(createElement(SelectionBiasSummary, { specification, metric, ...props }));
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

beforeEach(() => {
    vi.mocked(useSelectionBias).mockReset();
});

it('says what the best model scored, how much of it is luck and what to expect on new data', () => {
    query({ data: bias });
    const html = render({ getModelName: backtestId => (backtestId === 7 ? 'Auto-regressive' : undefined) });
    expect(text(html)).toContain('Best model Auto-regressive In the evaluation +12.2% Estimated bias +1.22% Expected on new data +11%');
    expect(html).toContain('CRPS (log) compared with Seasonal shift persistence, where positive is better.');
    expect(html).toContain('Chap drew the evaluation splits again 1,500 times, and another model came out best in 300 of the draws.');
});

it('has no bias to report when the same model comes out best in every draw', () => {
    const [best, other] = bias.candidates;
    query({ data: { ...bias, candidates: [{ ...best, nDrawsPicked: 1500 }, { ...other, nDrawsPicked: 0 }], estimatedBias: 0, estimatedValue: 0.122 } });
    const html = render();
    expect(text(html)).toContain('Estimated bias 0% Expected on new data +12.2%');
    expect(html).toContain('the same model came out best every time.');
});

it('shows why Chap Core could not estimate bias when only one candidate finished', () => {
    const reason = 'Need at least 2 models on the specification, found 1';
    query({ error: { status: 422, body: { detail: reason } } });
    const html = render({ specification: { ...specification, backtests: specification.backtests.slice(0, 1) } });
    expect(text(html)).toContain(`Selection bias Experimental Not estimated: ${reason}`);
});

it('leaves the choice of metric to Chap Core when the metric cannot be compared with a baseline', () => {
    query({});
    expect(render({ metric: { ...metric, comparisonOp: null } })).toBe('');
    expect(useSelectionBias).toHaveBeenLastCalledWith(8, undefined);
});
