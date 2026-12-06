import { defaultRng } from '@zukhruf/random';

const DRAW_COUNT = 2000;

// Match estimate_selection_bias in Chap Core: at least half of its 2,000 seeded draws
// must leave a split outside every drawn block and its neighbouring forecast periods.
// https://github.com/dhis2-chap/chap-core/blob/433f0ce192f972b70e42d81b1fefd9c420134a51/chap_core/services/selection_bias_service.py#L171-L195
function hasEnoughSplits(nPeriods: number, nSplits: number) {
    const blockSize = Math.max(3, nPeriods);
    if (nSplits <= blockSize) return false;
    const blocksPerDraw = Math.ceil(nSplits / blockSize);
    // Core measures this gap in consecutive splits, regardless of the configured stride.
    const gap = nPeriods - 1;
    const rng = defaultRng(0);
    let scored = 0;
    for (let draw = 1; draw <= DRAW_COUNT; draw++) {
        let coveredUntil = 0;
        const blocks = rng.integers(0, nSplits, blocksPerDraw).map((start, index) => {
            // The final block may be shorter. A block crossing the end also covers splits from zero.
            const end = start + Math.min(blockSize, nSplits - index * blockSize);
            if (end > nSplits) coveredUntil = Math.max(coveredUntil, end - nSplits + gap);
            return { start, end };
        });
        blocks.sort((a, b) => a.start - b.start);
        for (const { start, end } of blocks) {
            if (start - gap > coveredUntil) break;
            coveredUntil = Math.max(coveredUntil, end + gap);
        }
        if (coveredUntil < nSplits) scored++;
        if (scored >= DRAW_COUNT / 2) return true;
        if (draw - scored > DRAW_COUNT / 2) return false;
    }
    return false;
}

function suggestSplitCount(nPeriods: number, nSplits: number) {
    if (hasEnoughSplits(nPeriods, nSplits)) return;

    // Counts need not pass in order. With five periods, 40 passes, 41 and 42 fail,
    // and 43 passes. Find the next count that works from the user's current selection.
    let next = Math.max(nPeriods, nSplits) + 1;
    while (!hasEnoughSplits(nPeriods, next)) next++;
    return next;
}

self.onmessage = ({ data }: MessageEvent<{ nPeriods: number; nSplits: number }>) => {
    self.postMessage(suggestSplitCount(data.nPeriods, data.nSplits));
};
