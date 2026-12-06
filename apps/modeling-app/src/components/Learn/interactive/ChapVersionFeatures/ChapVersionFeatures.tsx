import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { IconCheckmarkCircle16, IconCross16 } from '@dhis2/ui';
import { compareVersions } from '@/utils/compareVersions';
import { getVersionSteps, hasFeature, type VersionedFeature } from './versionFeatures';
import styles from './ChapVersionFeatures.module.css';

export type ChapVersionFeature = VersionedFeature & {
    /** What the reader sees or can do, in a few words. */
    label: string;
};

type Props = {
    features: ChapVersionFeature[];
    /** The oldest Chap Core version the app works with. Shown as the first choice. */
    oldestSupported?: string;
    /** The Chap Core version the reader runs, if known. It is marked as theirs and chosen at first. */
    currentVersion?: string;
    /** The version chosen at first. Defaults to the reader's version, else the oldest one, which lacks the most. */
    initialVersion?: string;
};

/** Choose a Chap Core version to see which features of the Modeling App it has. */
export const ChapVersionFeatures = ({ features, oldestSupported, currentVersion, initialVersion }: Props) => {
    const versions = getVersionSteps(features, oldestSupported, [currentVersion, initialVersion]);
    // The reader's version may arrive after the first render, so it is only a fallback for the choice.
    const [chosen, setVersion] = useState<string | undefined>(initialVersion);
    const version = chosen ?? currentVersion ?? versions[0];

    if (!version) return null;

    const sorted = [...features].sort((a, b) => compareVersions(a.minVersion, b.minVersion));
    const availableCount = sorted.filter(feature => hasFeature(version, feature)).length;

    return (
        <div className={styles.picker}>
            <p className={styles.label} aria-hidden="true">{i18n.t('Chap Core version')}</p>
            <div className={styles.versions} role="group" aria-label={i18n.t('Chap Core version')}>
                {versions.map(step => (
                    <button
                        key={step}
                        type="button"
                        className={cx(styles.version, { [styles.selected]: step === version })}
                        aria-pressed={step === version}
                        onClick={() => setVersion(step)}
                    >
                        {step === currentVersion ? i18n.t('{{version}} (yours)', { version: step }) : step}
                    </button>
                ))}
            </div>
            <p className={styles.summary} aria-live="polite">
                {i18n.t('Chap Core {{version}} has {{available}} of these {{total}} features.', {
                    version,
                    available: availableCount,
                    total: sorted.length,
                })}
            </p>
            <ul className={styles.features}>
                {sorted.map((feature) => {
                    const available = hasFeature(version, feature);
                    return (
                        <li key={feature.id} className={cx(styles.feature, { [styles.missing]: !available })}>
                            <span className={styles.icon} aria-hidden="true">
                                {available ? <IconCheckmarkCircle16 /> : <IconCross16 />}
                            </span>
                            <span className={styles.featureLabel}>
                                {feature.label}
                                <span className={styles.srOnly}>
                                    {available ? i18n.t('Available') : i18n.t('Not available')}
                                </span>
                            </span>
                            <span className={styles.needs}>
                                {i18n.t('{{version}} or newer', { version: feature.minVersion })}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};
