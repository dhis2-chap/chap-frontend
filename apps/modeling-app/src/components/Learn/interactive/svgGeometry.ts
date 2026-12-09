/** A point in SVG coordinates. */
export type Point = { x: number; y: number };

/** Maps a value from the domain onto the range, in a straight line. */
export const linearScale = ([d0, d1]: [number, number], [r0, r1]: [number, number]) => (value: number) => (
    d1 === d0 ? r0 : r0 + ((value - d0) / (d1 - d0)) * (r1 - r0)
);

/** The smallest multiple of step that is at least the largest value. */
export const niceMax = (values: number[], step = 50) => (
    Math.max(step, Math.ceil(Math.max(0, ...values) / step) * step)
);

const format = (value: number) => String(Math.round(value * 10) / 10);

/** An SVG path through the points. */
export const linePath = (points: Point[]) => points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${format(point.x)} ${format(point.y)}`)
    .join(' ');

/** A closed SVG path between an upper and a lower line with the same x values. */
export const bandPath = (upper: Point[], lower: Point[]) => {
    if (upper.length === 0) return '';
    return `${linePath(upper)} ${linePath([...lower].reverse()).replace(/^M/, 'L')} Z`;
};
