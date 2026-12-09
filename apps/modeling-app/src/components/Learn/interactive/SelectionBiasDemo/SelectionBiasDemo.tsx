import { useId, useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { averageWinnerLuck, drawBacktest } from './winnerLuck';
import styles from './SelectionBiasDemo.module.css';

type Props = {
    /** How many models are compared at first. */
    initialModels?: number;
    /** How many splits the backtest has at first. */
    initialSplits?: number;
    /** The real skill of every model compared with the baseline: 0.1 is 10% better. */
    trueSkill?: number;
    /** How much one split's score moves by luck, in the same units. */
    splitSpread?: number;
    /** The first seed. The same seed always draws the same scores. */
    seed?: number;
};

const MAX_MODELS = 20;
const MIN_SPLITS = 3;
const MAX_SPLITS = 40;
const ROUNDS = 600;

const WIDTH = 400;
const LABEL_WIDTH = 64;
const RIGHT = 12;
const TOP = 22;
const ROW = 15;
const BOTTOM = 26;
const DOMAIN = [-0.3, 0.6] as const;
const TICKS = [-0.2, 0, 0.2, 0.4];

const percent = (value: number) =>
    value.toLocaleString(undefined, { style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' });
const plainPercent = (value: number) => value.toLocaleString(undefined, { style: 'percent', maximumFractionDigits: 0 });

const Slider = ({ label, value, min, max, onChange }: {
    label: string; value: number; min: number; max: number; onChange: (value: number) => void;
}) => {
    const id = useId();
    return (
        <div className={styles.slider}>
            <label htmlFor={id} className={styles.sliderLabel}>{label}</label>
            <input id={id} type="range" min={min} max={max} step={1} value={value} onChange={event => onChange(Number(event.target.value))} />
            <span className={styles.sliderValue}>{value}</span>
        </div>
    );
};

/**
 * Models that are all equally good are scored on a made-up backtest. Change how many there are and
 * how many splits they are scored on, draw again, and see how far the best one's score lands above
 * the skill every model really has.
 */
export const SelectionBiasDemo = ({ initialModels = 6, initialSplits = 7, trueSkill = 0.1, splitSpread = 0.2, seed: initialSeed = 1 }: Props) => {
    const [models, setModels] = useState(initialModels);
    const [splits, setSplits] = useState(initialSplits);
    const [seed, setSeed] = useState(initialSeed);
    const settings = useMemo(() => ({ models, splits, trueSkill, splitSpread }), [models, splits, trueSkill, splitSpread]);
    const { scores, winner } = useMemo(() => drawBacktest(settings, seed), [settings, seed]);
    // The same seed for every draw, so the average moves with the settings and not with the button.
    const bias = useMemo(() => averageWinnerLuck(settings, ROUNDS, initialSeed), [settings, initialSeed]);

    const height = TOP + models * ROW + BOTTOM;
    const plotRight = WIDTH - RIGHT;
    const x = (value: number) => {
        const clamped = Math.min(DOMAIN[1], Math.max(DOMAIN[0], value));
        return LABEL_WIDTH + ((clamped - DOMAIN[0]) / (DOMAIN[1] - DOMAIN[0])) * (plotRight - LABEL_WIDTH);
    };
    const rowY = (index: number) => TOP + index * ROW + ROW / 2;
    const bottom = TOP + models * ROW;
    const best = scores[winner];

    const mainReadout = () => {
        if (models === 1) {
            return i18n.t('With one model there is nothing to pick. Its score of {{best}} is off from its true skill of {{truth}} by chance, as often up as down.', {
                best: percent(best),
                truth: plainPercent(trueSkill),
            });
        }
        if (best < trueSkill) {
            return i18n.t('Model {{number}} comes out best with {{best}}, below the true skill of every model, {{truth}}. Luck can pull scores down too, but it seldom does for the best one.', {
                number: winner + 1,
                best: percent(best),
                truth: plainPercent(trueSkill),
            });
        }
        return i18n.t('Model {{number}} comes out best with {{best}}. Every model is really {{truth}} better than the baseline, so {{luck}} of its score is luck that will not carry over to new data.', {
            number: winner + 1,
            best: percent(best),
            truth: plainPercent(trueSkill),
            luck: percent(best - trueSkill),
        });
    };

    return (
        <div className={styles.demo}>
            <svg
                className={styles.plot}
                viewBox={`0 0 ${WIDTH} ${height}`}
                role="img"
                aria-label={i18n.t('Backtest scores of equally good models compared with the baseline, {{models}} in all. The best scores {{best}}, the true skill is {{truth}}.', {
                    models,
                    best: percent(best),
                    truth: percent(trueSkill),
                })}
            >
                {TICKS.map(tick => (
                    <g key={tick}>
                        <line className={styles.grid} x1={x(tick)} x2={x(tick)} y1={TOP} y2={bottom} />
                        <text className={styles.tick} x={x(tick)} y={bottom + 13} textAnchor="middle">{percent(tick)}</text>
                    </g>
                ))}
                <text className={styles.axisTitle} x={(LABEL_WIDTH + plotRight) / 2} y={height - 2} textAnchor="middle">
                    {i18n.t('Score compared with the baseline')}
                </text>
                <line className={styles.baseline} x1={x(0)} x2={x(0)} y1={TOP - 4} y2={bottom} />
                <text className={styles.lineLabel} x={x(0) - 3} y={TOP - 8} textAnchor="end">{i18n.t('Baseline')}</text>
                <line className={styles.truth} x1={x(trueSkill)} x2={x(trueSkill)} y1={TOP - 4} y2={bottom} />
                <text className={styles.truthLabel} x={x(trueSkill) + 3} y={TOP - 8}>{i18n.t('True skill of every model')}</text>
                {scores.map((score, index) => (
                    <g key={index}>
                        <text className={cx(styles.rowLabel, { [styles.winnerLabel]: index === winner })} x={LABEL_WIDTH - 8} y={rowY(index)} textAnchor="end" dominantBaseline="middle">
                            {i18n.t('Model {{number}}', { number: index + 1 })}
                        </text>
                        {index === winner && <line className={styles.luck} x1={x(trueSkill)} x2={x(score)} y1={rowY(index)} y2={rowY(index)} />}
                        <circle className={index === winner ? styles.winner : styles.score} cx={x(score)} cy={rowY(index)} r={index === winner ? 5 : 4} />
                    </g>
                ))}
            </svg>
            <div className={styles.controls}>
                <Slider label={i18n.t('Models compared')} value={models} min={1} max={MAX_MODELS} onChange={setModels} />
                <Slider label={i18n.t('Splits in the backtest')} value={splits} min={MIN_SPLITS} max={MAX_SPLITS} onChange={setSplits} />
                <div>
                    <button type="button" className={styles.again} onClick={() => setSeed(current => current + 1)}>{i18n.t('Run the backtest again')}</button>
                </div>
            </div>
            <div className={styles.readout} aria-live="polite">
                <p className={styles.main}>
                    {mainReadout()}
                </p>
                <p className={styles.average}>
                    {models === 1
                        ? i18n.t('With one model nothing is picked, so there is no selection bias. Add models to see it appear.')
                        : i18n.t('Over {{rounds}} backtests with these settings, the best model looked {{bias}} better than it is, on average. That average is the selection bias, read the same way as Estimated bias in the app.', {
                                rounds: ROUNDS.toLocaleString(),
                                bias: percent(bias),
                            })}
                </p>
            </div>
        </div>
    );
};
