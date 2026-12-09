import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Checkbox } from '@dhis2/ui';
import cx from 'classnames';
import { getSupport, type DemoModel } from './modelSupport';
import demo from '../demo.module.css';
import styles from './ModelSupportDemo.module.css';

type Props = {
    /** Made-up models and the column names each one reads. */
    models?: DemoModel[];
    /** The column names the reader can tick. */
    columns?: string[];
    initialColumns?: string[];
};

const getDefaultModels = (): DemoModel[] => [
    { name: i18n.t('Package A, default'), reads: ['rainfall', 'mean_temperature'] },
    { name: i18n.t('Package A with humidity'), reads: ['rainfall', 'mean_temperature', 'humidity'] },
    { name: i18n.t('Seasonal median'), reads: [] },
];

const DEFAULT_COLUMNS = ['rainfall', 'mean_temperature', 'humidity', 'Rainfall'];

/** Tick the columns a dataset has and see which models can run on it, like Model support on New dataset. */
export const ModelSupportDemo = ({
    models = getDefaultModels(),
    columns = DEFAULT_COLUMNS,
    initialColumns = ['Rainfall', 'mean_temperature'],
}: Props) => {
    const [selected, setSelected] = useState(() => initialColumns.filter(column => columns.includes(column)));
    const { rows, supportedCount } = getSupport(models, selected);

    const toggle = (column: string, checked: boolean) => setSelected(current => (
        checked ? [...current, column] : current.filter(name => name !== column)
    ));

    return (
        <div className={demo.demo}>
            <fieldset className={styles.columns}>
                <legend className={styles.legend}>{i18n.t('Columns in the dataset')}</legend>
                {columns.map(column => (
                    <Checkbox
                        key={column}
                        label={column}
                        checked={selected.includes(column)}
                        onChange={({ checked }) => toggle(column, checked)}
                        dense
                    />
                ))}
            </fieldset>
            <p className={styles.summary} aria-live="polite">
                {i18n.t('{{count}} of {{total}} models can use this dataset', { count: supportedCount, total: rows.length })}
            </p>
            <ul className={styles.models}>
                {rows.map(({ model, missing }) => (
                    <li key={model.name} className={styles.model}>
                        <span className={cx(styles.dot, { [styles.canRun]: missing.length === 0 })} aria-hidden />
                        <div>
                            <div>
                                {model.name}
                                {' · '}
                                {missing.length === 0
                                    ? i18n.t('Can run')
                                    : i18n.t('Needs {{columns}}', { columns: missing.join(', '), interpolation: { escapeValue: false } })}
                            </div>
                            <div className={styles.detail}>
                                {model.reads.length === 0
                                    ? i18n.t('Reads only past cases')
                                    : i18n.t('Reads {{columns}}', { columns: model.reads.join(', '), interpolation: { escapeValue: false } })}
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};
