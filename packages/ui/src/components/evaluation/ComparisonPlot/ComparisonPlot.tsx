import React, { ReactNode } from 'react';
import styles from './ComparisonPlot.module.css';
import { ResultPlot, ZoomRange } from '../ResultPlot/ResultPlot';
import { EvaluationPerOrgUnit } from '../../../interfaces/Evaluation';

interface ComparisonPlotProps {
    orgUnitsData: EvaluationPerOrgUnit;
    nameLabel?: string;
    maxY?: number;
    zoomRange?: ZoomRange | null;
    onZoomChange?: (range: ZoomRange | null) => void;
    /* Shown beside the plots, such as the org unit's scores. A stable function keeps the memoised plots from re-rendering. */
    renderAside?: (orgUnitId: string) => ReactNode;
}

export const ComparisonPlot = React.memo(function ComparisonPlot({
    orgUnitsData,
    nameLabel,
    maxY,
    zoomRange,
    onZoomChange,
    renderAside,
}: ComparisonPlotProps) {
    return (
        <div className={styles.comparionBox}>
            <div className={styles.title}>{orgUnitsData.orgUnitName}</div>
            <div className={styles.body}>
                <div className={styles.comparionBoxSideBySide}>
                    {orgUnitsData.models.map((modelData, index) => (
                        <div
                            key={`${orgUnitsData.orgUnitId}-${modelData.modelName}-${index}`}
                            className={styles.comparionBoxSideBySideItem}
                        >
                            <ResultPlot
                                data={modelData.data}
                                modelName={modelData.modelName}
                                nameLabel={nameLabel}
                                maxY={maxY}
                                zoomRange={zoomRange}
                                onZoomChange={onZoomChange}
                            />
                        </div>
                    ))}
                </div>
                {renderAside && <div className={styles.aside}>{renderAside(orgUnitsData.orgUnitId)}</div>}
            </div>
        </div>
    );
});
