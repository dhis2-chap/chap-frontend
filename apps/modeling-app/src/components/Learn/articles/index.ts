import type { LearnArticle } from '../types';
import { article as howChapWorks } from './start/how-chap-works';
import { article as decisionSupportSetup } from './start/decision-support-setup';
import { article as datasets } from './data/datasets';
import { article as covariates } from './data/covariates';
import { article as models } from './models/models';
import { article as configurationsAndTuning } from './models/configurations-and-tuning';
import { article as modelStatusAndHealth } from './models/model-status-and-health';
import { article as baselineModels } from './models/baseline-models';
import { article as backtests } from './evaluation/backtests';
import { article as backtestParameters } from './evaluation/backtest-parameters';
import { article as readingEvaluationResults } from './evaluation/reading-evaluation-results';
import { article as comparingModels } from './evaluation/comparing-models';
import { article as selectionBias } from './evaluation/selection-bias';
import { article as overfittingAndDataLeakage } from './evaluation/overfitting-and-data-leakage';
import { article as metrics } from './metrics/metrics';
import { article as crps } from './metrics/crps';
import { article as mae } from './metrics/mae';
import { article as rmse } from './metrics/rmse';
import { article as mape } from './metrics/mape';
import { article as coverage } from './metrics/coverage';
import { article as winklerScore } from './metrics/winkler-score';
import { article as sampleBias } from './metrics/sample-bias';
import { article as orgUnitRanking } from './metrics/org-unit-ranking';
import { article as outbreakMetrics } from './metrics/outbreak-metrics';
import { article as forecastsAndBands } from './predictions/forecasts-and-bands';
import { article as predictionSetups } from './predictions/prediction-setups';
import { article as monitoring } from './predictions/monitoring';
import { article as importingPredictions } from './predictions/importing-predictions';
import { article as thresholds } from './signals/thresholds';
import { article as signalPolicies } from './signals/signal-policies';
import { article as signalReview } from './signals/signal-review';
import { article as jobs } from './running/jobs';
import { article as chapConnection } from './running/chap-connection';
import { article as addingModels } from './adding-models/adding-models';
import { article as bringYourModel } from './adding-models/bring-your-model';
import { article as packageAndPublish } from './adding-models/package-and-publish';
import { article as marketplaceListing } from './adding-models/marketplace-listing';
import { article as installAModel } from './adding-models/install-a-model';
import { article as runChapCore } from './running/run-chap-core';
import { article as extendChapCore } from './contributing/extend-chap-core';

export const learnArticles: LearnArticle[] = [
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
