import type { Definition, Explanation } from './types';
import * as howChapWorks from './start/how-chap-works';
import * as decisionSupportSetup from './start/decision-support-setup';
import * as datasets from './data/datasets';
import * as covariates from './data/covariates';
import * as models from './models/models';
import * as configurationsAndTuning from './models/configurations-and-tuning';
import * as modelStatusAndHealth from './models/model-status-and-health';
import * as baselineModels from './models/baseline-models';
import * as backtests from './evaluation/backtests';
import * as backtestParameters from './evaluation/backtest-parameters';
import * as readingEvaluationResults from './evaluation/reading-evaluation-results';
import * as comparingModels from './evaluation/comparing-models';
import * as selectionBias from './evaluation/selection-bias';
import * as overfittingAndDataLeakage from './evaluation/overfitting-and-data-leakage';
import * as metrics from './metrics/metrics';
import * as crps from './metrics/crps';
import * as mae from './metrics/mae';
import * as rmse from './metrics/rmse';
import * as mape from './metrics/mape';
import * as coverage from './metrics/coverage';
import * as winklerScore from './metrics/winkler-score';
import * as sampleBias from './metrics/sample-bias';
import * as orgUnitRanking from './metrics/org-unit-ranking';
import * as outbreakMetrics from './metrics/outbreak-metrics';
import * as forecastsAndBands from './predictions/forecasts-and-bands';
import * as predictionSetups from './predictions/prediction-setups';
import * as monitoring from './predictions/monitoring';
import * as importingPredictions from './predictions/importing-predictions';
import * as thresholds from './signals/thresholds';
import * as signalPolicies from './signals/signal-policies';
import * as signalReview from './signals/signal-review';
import * as jobs from './running/jobs';
import * as chapConnection from './running/chap-connection';
import * as addingModels from './adding-models/adding-models';
import * as bringYourModel from './adding-models/bring-your-model';
import * as packageAndPublish from './adding-models/package-and-publish';
import * as marketplaceListing from './adding-models/marketplace-listing';
import * as installAModel from './adding-models/install-a-model';
import * as runChapCore from './running/run-chap-core';
import * as extendChapCore from './contributing/extend-chap-core';

/**
 * Every explanation module, one per article. Each exports `explanations` (ids are '<article id>/<slug>')
 * and `definitions` (ids are the term in kebab case, such as 'mae' or 'forecast-horizon').
 */
export const explanationModules = [
    howChapWorks,
    decisionSupportSetup,
    datasets,
    covariates,
    models,
    configurationsAndTuning,
    modelStatusAndHealth,
    baselineModels,
    backtests,
    backtestParameters,
    readingEvaluationResults,
    comparingModels,
    selectionBias,
    overfittingAndDataLeakage,
    metrics,
    crps,
    mae,
    rmse,
    mape,
    coverage,
    winklerScore,
    sampleBias,
    orgUnitRanking,
    outbreakMetrics,
    forecastsAndBands,
    predictionSetups,
    monitoring,
    importingPredictions,
    thresholds,
    signalPolicies,
    signalReview,
    jobs,
    chapConnection,
    addingModels,
    bringYourModel,
    packageAndPublish,
    marketplaceListing,
    installAModel,
    runChapCore,
    extendChapCore,
];

const allExplanations = {
    ...howChapWorks.explanations,
    ...decisionSupportSetup.explanations,
    ...datasets.explanations,
    ...covariates.explanations,
    ...models.explanations,
    ...configurationsAndTuning.explanations,
    ...modelStatusAndHealth.explanations,
    ...baselineModels.explanations,
    ...backtests.explanations,
    ...backtestParameters.explanations,
    ...readingEvaluationResults.explanations,
    ...comparingModels.explanations,
    ...selectionBias.explanations,
    ...overfittingAndDataLeakage.explanations,
    ...metrics.explanations,
    ...crps.explanations,
    ...mae.explanations,
    ...rmse.explanations,
    ...mape.explanations,
    ...coverage.explanations,
    ...winklerScore.explanations,
    ...sampleBias.explanations,
    ...orgUnitRanking.explanations,
    ...outbreakMetrics.explanations,
    ...forecastsAndBands.explanations,
    ...predictionSetups.explanations,
    ...monitoring.explanations,
    ...importingPredictions.explanations,
    ...thresholds.explanations,
    ...signalPolicies.explanations,
    ...signalReview.explanations,
    ...jobs.explanations,
    ...chapConnection.explanations,
    ...addingModels.explanations,
    ...bringYourModel.explanations,
    ...packageAndPublish.explanations,
    ...marketplaceListing.explanations,
    ...installAModel.explanations,
    ...runChapCore.explanations,
    ...extendChapCore.explanations,
} satisfies Record<string, Explanation>;

export type ExplanationId = keyof typeof allExplanations;
export const learnExplanations: Record<ExplanationId, Explanation> = allExplanations;

const allDefinitions = {
    ...howChapWorks.definitions,
    ...decisionSupportSetup.definitions,
    ...datasets.definitions,
    ...covariates.definitions,
    ...models.definitions,
    ...configurationsAndTuning.definitions,
    ...modelStatusAndHealth.definitions,
    ...baselineModels.definitions,
    ...backtests.definitions,
    ...backtestParameters.definitions,
    ...readingEvaluationResults.definitions,
    ...comparingModels.definitions,
    ...selectionBias.definitions,
    ...overfittingAndDataLeakage.definitions,
    ...metrics.definitions,
    ...crps.definitions,
    ...mae.definitions,
    ...rmse.definitions,
    ...mape.definitions,
    ...coverage.definitions,
    ...winklerScore.definitions,
    ...sampleBias.definitions,
    ...orgUnitRanking.definitions,
    ...outbreakMetrics.definitions,
    ...forecastsAndBands.definitions,
    ...predictionSetups.definitions,
    ...monitoring.definitions,
    ...importingPredictions.definitions,
    ...thresholds.definitions,
    ...signalPolicies.definitions,
    ...signalReview.definitions,
    ...jobs.definitions,
    ...chapConnection.definitions,
    ...addingModels.definitions,
    ...bringYourModel.definitions,
    ...packageAndPublish.definitions,
    ...marketplaceListing.definitions,
    ...installAModel.definitions,
    ...runChapCore.definitions,
    ...extendChapCore.definitions,
} satisfies Record<string, Definition>;

export type DefinitionId = keyof typeof allDefinitions;
export const learnDefinitions: Record<DefinitionId, Definition> = allDefinitions;

export const isExplanationId = (value: string): value is ExplanationId => value in learnExplanations;
export const isDefinitionId = (value: string): value is DefinitionId => value in learnDefinitions;

export type { Definition, Explanation } from './types';
