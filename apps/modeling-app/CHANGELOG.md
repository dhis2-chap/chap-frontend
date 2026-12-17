# @dhis2-chap/modeling-app

## 7.9.0

### Minor Changes

-   19c184f: Show each location's scores for the left and right evaluation beside its plots on the Compare evaluations page, for the split period shown and over all split periods. In the decision support setup the split period slider stays in view while scrolling through the plots.
-   19c184f: Filter the Evaluation metrics widget by organisation units and forecast periods, with the comparison to a baseline or comparison model over the same subset.

### Patch Changes

-   19c184f: Open a model's evaluation from the evaluation table in the decision support setup
-   e953584: Fix importing predictions with "clear previous values" failing when the clear window reaches past the data set's open future periods. DHIS2 answers with HTTP 409 when it ignores those values; the app now checks that import summary instead of failing. The "Clear previous values" option now explains what it clears.
    -   @dhis2-chap/ui@7.9.0
    -   @dhis2-chap/core@7.9.0

## 7.8.0

### Minor Changes

-   8189099: Add in-app learning material [CLIM-1685]: a Learn section with short, translatable articles on every concept in the app, from datasets and backtests to metrics, predictions and signals, with interactive examples and a glossary, plus step-by-step guides for running Chap Core, adding models and extending Chap Core. Question mark links on the app's pages open the article next to the page you are on.

### Patch Changes

-   c605881: Show the forecasts in the decision support setup with the evaluation result chart from the evaluation page, one split period at a time and for all locations or one, instead of stitching all splits into one line that mixed forecast horizons.
-   ad4361f: Update Vega, Highcharts and React Router to fix known security issues, and accept only numeric prediction ids in the URL.
-   c605881: Show the Signal policies page and its menu link only with Chap Core 2.6.0 or later, which stores the output codes the page sets and edits.
    -   @dhis2-chap/ui@7.8.0
    -   @dhis2-chap/core@7.8.0

## 7.7.0

### Minor Changes

-   ddf2602: Show the decision support setup only when it is turned on under experimental features [CLIM-1752].
-   d674ced: Choose the target data first in decision support setup. Compare forecasts side by side under the evaluation table. Decision support setup is the last entry of the main menu. The standard evaluation form also supports automatic tuning on Chap Core 2.9.0 and later [CLIM-1752].
-   6969bf1: Add an experimental decision support setup that goes from DHIS2 data to a prediction setup in three steps: decision and data, evaluate, create prediction setup. An overview lists the setups and the stage each one is at. Where Chap Core 2.9.0 supports it, evaluating a modeling package can tune its configuration automatically, and the evaluation table and the benchmark page say how much of the lead of the best model is expected to be luck [CLIM-1752].
-   a542250: Show "Update available" in the menu when a newer Modeling App or Chap Core release is out, with how to update in Settings.
-   ce8975b: Allow creating datasets with masked disease-case ranges and show saved ranges in the dataset inspect view. Requires Chap Core 2.6.0 [CLIM-1703].
-   ddf2602: Choose modeling packages when evaluating a saved dataset, then one or more configurations of each: a saved configuration, a custom one, or automatic tuning [CLIM-1752].
-   46b90a2: Warn before starting an evaluation when too few backtest splits are selected to estimate selection bias, and name the backtest parameters that make the data too short. [CLIM-2142]

### Patch Changes

-   13d69af: Use the signed-in user's DHIS2 language for metric descriptions, plot titles, and other translated text from Chap Core.
-   d8afab6: Show the setup's data and where values are missing on the guided Decision and data step.
-   6969bf1: Remove the dataset origin filter. The datasets list and the dataset choice of an evaluation show the datasets that were imported, and the benchmarks list shows every benchmark. Baseline models are no longer offered when choosing models to evaluate, since Chap Core runs them with every evaluation. The name of an evaluation in a benchmark is called job name, the default metrics on the settings page are called default metrics, and evaluations and benchmarks opened from the guided setup lead back to it [CLIM-1752].
-   6969bf1: Remove a delay on pages that count the periods of a dataset, such as the dataset import form and the evaluation forms. Counting a few years of monthly or weekly data took up to half a second on every render and now takes a few milliseconds once.
-   bbaf2d2: Load observed cases for prediction charts in small groups as you scroll, requesting only the two years shown.
-   d8afab6: Fetch DHIS2 analytics and geometry in batches of 200 locations, show import progress, and reuse checked dataset data when creating the dataset.
-   97c22ce: Start evaluations only from saved datasets and reuse the dataset when copying an evaluation. [CLIM-1942]
-   9f844be: Load the UI package translations, so the settings page and other shared components are translated, and make a few missed strings translatable.
-   Updated dependencies [d674ced]
-   Updated dependencies [6969bf1]
-   Updated dependencies [9f844be]
    -   @dhis2-chap/ui@7.7.0
    -   @dhis2-chap/core@7.7.0

## 7.6.1

### Patch Changes

-   183cf12: Sync translations from Transifex for the modeling app and UI package, including complete French and Portuguese translations.
-   Updated dependencies [183cf12]
    -   @dhis2-chap/ui@7.6.1
    -   @dhis2-chap/core@7.6.1

## 7.6.0

### Minor Changes

-   8a5873b: Add optional response actions to signal policy levels and show them beside signals in the review page [CLIM-1892]
-   32dd06e: Review the signals of a prediction run on their own page: approve, decline or reopen them per organisation unit or in bulk, next to the forecast and the evaluation scores of the run's signal policy. Export the signal review table for other Chap frontends. [CLIM-1750]

### Patch Changes

-   0acd9f3: Fetch seasonal policy threshold lines in one request on the prediction details page.
-   32dd06e: Offer debug info for cancelled and successful jobs from Chap Core 2.8.0, the first release that provides it. On Chap Core 2.7.0 the download failed. [CLIM-1749]
-   627a414: Add an app description so Transifex accepts the modeling app's translation strings again.
-   0e15899: Import DHIS2 evaluation data as a saved dataset, then start the evaluation from its ID. Use dataset validation for the import preview instead of the deprecated backtest-with-data endpoint. [CLIM-1914]
-   Updated dependencies [8a5873b]
-   Updated dependencies [32dd06e]
    -   @dhis2-chap/ui@7.6.0
    -   @dhis2-chap/core@7.6.0

## 7.5.0

### Minor Changes

-   e9b1d7f: Allow downloading debug info for cancelled and successful jobs (Chap Core 2.7.0+). [CLIM-1749]
-   806d344: Add model performance monitoring to prediction setups, comparing evaluation splits and prediction runs with a baseline. Requires Chap Core 2.6.0 [CLIM-1386].

### Patch Changes

-   70c2108: Load organisation unit names in batches so evaluations with many locations do not exceed the server's request URL limit [CLIM-1815]
-   3595b4c: Send dataset observations in the smaller columnar format on Chap Core 2.7.0 and later, while keeping data checks and imports compatible with older versions. [CLIM-1805]
-   bd2079b: Only show the alpha warning in unreleased Modeling App builds. Hide it in releases published to the App Hub and GitHub.
-   Updated dependencies [3595b4c]
-   Updated dependencies [806d344]
    -   @dhis2-chap/ui@7.5.0
    -   @dhis2-chap/core@7.5.0

## 7.4.0

### Minor Changes

-   9212bfb: Import the highest alert level per region and period from the prediction setup's alert policy, with editable output codes.
-   4f9902f: Compare evaluation predictions side by side with completed baseline models. Baselines appear at the end of the comparison picker and can be selected through shared comparison links. [CLIM-1644]
-   98b008f: Add a Download debug info action for failed jobs, saving backend diagnostics with the app version, DHIS2 version, and browser in one JSON file. Remind users to check logs for data values before sharing. Regenerate the API client from the local Chap Core 2.6.0.dev0 backend. Load weekly or monthly backtest defaults for the selected period type, and add an Include archived models toggle to benchmark details. [CLIM-1276]
-   51fb22e: Datasets created on Chap Core 2.6.0+ now save their target column, and evaluations always use it. To evaluate a different target, create a new dataset.

    Add a dataset details page showing how complete the target and every covariate are per period, and which locations are missing values. The same view appears after "Check data" when creating a dataset, and prediction setups show the completeness of their latest input data.

-   f76ead8: Compare evaluation and benchmark metrics with built-in baselines and comparison models. The evaluation page shows each metric's improvement over the selected reference, and the benchmark table can show every score as its comparison with a baseline. [CLIM-1348]
-   e9ee87a: Show outbreak detection scores for a selected alert policy on evaluation details, with per-level and overall policy metrics and optional forecast horizon grouping, compared with a baseline model. [CLIM-1137]
-   f50baf8: Filter prediction charts by one or more alert levels, and use organisation unit terminology in prediction details.
-   71ccf38: Add a Modeling defaults settings tab for selecting and ordering metrics, the default baseline model, and independent weekly and monthly backtest defaults. Benchmarks and evaluation metrics show the selected metrics in the configured order by default, with an option to show all. Write the product name as Chap throughout the apps.

### Patch Changes

-   44927c1: Prevent evaluations with forecast periods outside any selected model's supported range, and show the incompatible models and their allowed ranges.
-   037832c: Support both old and new Chap Core job responses when creating datasets. [CLIM-1634]
-   c1ca076: Show the threshold lines of the alert policy a prediction ran with, hidden while exploring thresholds, and import that policy's alert codes. With Chap Core 2.6.0 or later, this uses the policy recorded for each run instead of the setup's current policy. Block imports when the outbreak indicator's value type cannot store the imported values.
-   d6100e9: Rename alerts and alert policies to signals and signal policies throughout the modeling app, including chart labels. Keep the existing Chap Core API contract and redirect the old alerts page link to signals.
-   Updated dependencies [037832c]
-   Updated dependencies [98b008f]
-   Updated dependencies [e9ee87a]
-   Updated dependencies [c1ca076]
-   Updated dependencies [d6100e9]
-   Updated dependencies [71ccf38]
    -   @dhis2-chap/ui@7.4.0
    -   @dhis2-chap/core@7.4.0

## 7.3.2

### Patch Changes

-   c42e1d2: Use the associated evaluation's saved forecast horizon when running predictions, bounded by the model's supported range.
-   5540248: Show missing climate data details and retry guidance when a prediction run is rejected, including organisation-unit names and expandable lists of missing periods.
    -   @dhis2-chap/ui@7.3.2
    -   @dhis2-chap/core@7.3.2

## 7.3.1

### Patch Changes

-   3c5a8c6: Send only the selected model's covariates when running an evaluation or prediction, block runs while one is unmapped, and send a data item mapped to several covariates under each of them [CLIM-1499].
    -   @dhis2-chap/ui@7.3.1
    -   @dhis2-chap/core@7.3.1

## 7.3.0

### Minor Changes

-   98a7f2b: Add an Alert policies page for creating and deleting alert policies with tiered levels, saved from least to most strict (CLIM-1136). Prediction setups can be given an alert policy when created or edited, and the setup page shows which policy its runs use. Requires the CHAP Core alert-policy REST endpoints.
-   ab4b8f1: Choose a colour for each alert level from green, yellow, orange and red presets or a custom colour, and edit the colours of existing policies. Show recorded alerts on prediction plots by default, with a toggle in Prediction settings. Recorded alert overlays require CHAP Core 2.5.0 or later and are hidden on older versions.
-   90b097b: Filter prediction detail plots by recorded alert level, together with region search.

### Patch Changes

-   d595d01: Show model authors beneath model names in the model selection list [CLIM-1120].
-   5ac76da: Recognise encrypted route authentication and require token re-entry before edits that would discard it. Store new tokens encrypted on supported DHIS2 versions and warn for publicly readable routes [CLIM-1417].

    Store new and replacement CHAP tokens encrypted on DHIS2 2.40.7+, 2.41.4+, and 2.42+: as DHIS2 `api-token` authentication for Chap Core 2.5.0+ (dhis2-chap/chap-core#728), and as encrypted `api-headers` Bearer authentication for older or unreachable Chap Core servers. Regenerate the backend client from Chap Core 2.5.0.dev0.

    **Existing installations:** API tokens previously entered through the Modeling App may be stored in plain text in the route's Authorization header, readable by users with access to the route configuration. Upgrading the app does not migrate these tokens automatically. A warning now identifies affected routes. On supported DHIS2 versions, edit the route and re-enter the token to replace the plain-text header with encrypted authentication. If the token may have been exposed, rotate it on the CHAP server and save the new token in the route. The apps no longer set tokens on older DHIS2 versions, which can only store them in plain text; upgrade DHIS2 before migrating. Existing tokens can still be removed there.

-   5390c24: Show server errors inline when adding or editing a CHAP route, with administrator guidance for URLs that are not permitted [CLIM-1305].
-   Updated dependencies [ab4b8f1]
-   Updated dependencies [cabdadf]
-   Updated dependencies [5ac76da]
    -   @dhis2-chap/ui@7.3.0
    -   @dhis2-chap/core@7.3.0

## 7.2.0

### Minor Changes

-   efc846c: Expose all backtest parameters when evaluating saved datasets or importing from DHIS2, with CHAP Core defaults, labels and descriptions, count validation, a weather-provider picker, and backend validation messages. Show the stored configuration in evaluation details (CLIM-1131). Requires CHAP Core 2.4.0; older versions keep the previous fixed settings. On CHAP Core 2.4.0, weekly evaluations use the same CHAP Core defaults as monthly ones instead of 12 forecast periods and a step of 4.
-   7ceae29: Add benchmark overview actions to view a benchmark, add models, download its scores as CSV, or start a new evaluation with its dataset preselected.
-   30102fb: Add searchable, clearable dataset filters to the Evaluations and Benchmarks lists.
-   8d4f581: Show job logs directly from the dataset creation form while an import is running or after it fails, and refresh open logs when the job status changes. A created dataset can go straight to a new evaluation [CLIM-1182].
-   f597b39: Pick the target column when evaluating a saved dataset
-   516bc99: Add a download request action for failed jobs, requiring CHAP Core support for retrieving the original job request.
-   4357c62: Add benchmarks under Evaluate, filtered to manually created datasets by default, with sortable model benchmarks, aggregate metrics CSV downloads, and model runs using an existing evaluation specification. Requires Chap Core 2.4.0 or later; the menu entry is hidden on older versions.
-   e5385a5: Show model versions and commit SHAs when selecting models, commit SHAs in model details, and model versions in evaluation details, with links to GitHub revisions where available [CLIM-1179].
-   faf9271: Add a New benchmark action and a dedicated saved-dataset evaluation flow explaining how datasets and backtest parameters group model runs into benchmarks.
-   406ef2d: Show running and failed prediction jobs in the prediction setup's Predictions table, with a status column and a View Logs action for every run [CLIM-1157].
-   5313507: Add a Datasets page where data can be imported once, named per covariate, and reused across evaluations (CLIM-1075). While building a dataset, the app suggests column names from CHAP, shows how many models can use it and which columns to add to support more, and lists the DHIS2 data items each column used in earlier datasets first in the data item picker. A data check has CHAP validate the data in a dry run and previews which locations it would leave out before anything is saved (needs a CHAP Core version with `dryRun` on make-dataset), and the locations CHAP leaves out on import are shown afterwards. New evaluations can now start from a saved dataset, with importing from DHIS2 as the second option.

    Datasets created by evaluations and predictions are hidden from the Datasets page and the saved-dataset evaluation form, with an Origin filter that can be cleared to show them. This needs a CHAP Core version that flags datasets created manually; older versions keep showing all datasets (CLIM-1163).

-   c65da29: Flag models whose service revision no longer matches the stored version in the picker, Models table, model details and execution forms. Explain the mismatch, prevent evaluations and predictions from starting such a model, and recheck health before a job is submitted. Models stay listed and usable if their health can't be loaded.
-   e5aeac7: Use the shared model selection modal for saved dataset evaluations and allow evaluating multiple compatible models at once in a single request, so all resulting backtests share one evaluation specification (CLIM-1184).

### Patch Changes

-   737fb20: Align the Compare evaluations header with the selector bar on wide screens.
-   83e974b: Label saved-dataset jobs as "Create evaluation" and include them in the evaluation filter alongside inline-data evaluations.
-   319ab0f: Keep the jobs table responsive when changing the page size [CLIM-1259].
-   787a772: Highlight the forecast line corresponding to the selected minimum outbreak probability in prediction tiles and alert previews.
-   80eb938: Use metric names, descriptions, units, targets, and target behavior from CHAP Core in the evaluation metrics widget.
-   Updated dependencies [516bc99]
-   Updated dependencies [787a772]
-   Updated dependencies [5313507]
-   Updated dependencies [e7439b4]
-   Updated dependencies [37499b5]
-   Updated dependencies [80eb938]
    -   @dhis2-chap/ui@7.2.0
    -   @dhis2-chap/core@7.2.0

## 7.1.0

### Minor Changes

-   b1bbae4: Add breadcrumbs to nested evaluation, prediction, and model pages so users can see their location and return to parent pages.
-   e025041: Add labelled year boundaries to prediction charts so users can compare peaks across years [CLIM-1082].

### Patch Changes

-   107bff9: Fix the evaluations table model filter being silently dropped when combined with text search, caused by columnFilters being assembled as a numeric-keyed object instead of an array.
    Also reset the page parameter when the model or search filter changes, so filtering while on a later page no longer leaves the table empty.
-   Updated dependencies [e025041]
    -   @dhis2-chap/ui@7.1.0
    -   @dhis2-chap/core@7.1.0

## 7.0.0

### Major Changes

-   3d0de4f: Release v7 of the modeling app.

    BREAKING CHANGES:

    -   The modeling app now requires CHAP Core 2.3.0 or newer. The thresholds
        API was redesigned in CHAP Core 2.3.0 and is not backwards compatible,
        so prediction runs do not work against older backends. The app reports
        an incompatible version instead of failing at runtime [CLIM-1092].
    -   Evaluation plots now require the facet coordinate endpoints introduced
        in CHAP Core 2.3.0 and no longer fall back to whole-plot rendering on
        older backends [CLIM-1039].

### Minor Changes

-   8653b60: Add CHAP API token configuration to route settings, including replacement and removal. Settings now reports whether the server accepted, rejected or is missing the token, rather than only whether one is stored, and a refused request explains the token problem and where to fix it instead of showing a bare "Unauthorized" [CLIM-1044].
-   ceeaff1: Add optional endemic threshold data element mapping to the prediction import, importing endemic threshold values by period across the full plotted range (historical and forecast periods) alongside predicted values [CLIM-942]
-   cd48553: Make evaluation plots available without experimental features and fix predicted vs actual plots to show only the selected forecast horizon. Plot filters now name split periods the way the rest of the app does and label horizons as "1 period ahead". Opening another evaluation now resets the plot filters and result selections instead of carrying over the previous evaluation's choices [CLIM-1039].
-   dafaa03: Require CHAP Core 2.3.0 or newer. The redesigned thresholds API in CHAP Core 2.3.0 is not backwards compatible, so prediction runs do not work against older backends. The app now reports an incompatible version instead of failing at runtime [CLIM-1092].
-   33b491f: Show aggregate metrics on the evaluation details screen [CLIM-1037]. The widget
    shows five headline metrics by default with the rest behind a toggle, explains
    each metric in plain language, hides the backend's demonstration metrics, and
    flags calibration metrics that sit far from their expected value.
-   d87d55e: Redesign threshold strategy selection for prediction runs against the typed thresholds API. Strategies are fetched from the backend and each strategy exposes its parameters (standard deviations, percentile band, baseline years) in the run details panel and the alert output dialog. The percentile strategy renders a WHO endemic channel band computed in a single request. Threshold calculation shows loading and error states with a retry action, and importing alert outputs is blocked while a calculation is in progress or failed.

### Patch Changes

-   44aa78b: Allow evaluations for models without covariates to pass data validation with only their target mapped [CLIM-1048].
-   169eb1a: Use readable abbreviated month labels on evaluation and prediction chart axes and tooltips instead of raw period ids, and format period labels in the active locale
-   57cbb84: Show a dismissible red banner on DHIS2 2.40 stating that the version is no longer supported and should be upgraded to get the latest features.
-   37eded4: Push release version commits through the GitHub API so they are GPG-signed and satisfy the repository's signed-commit rules
-   bd4ba64: Add a View action to the evaluation menu to open evaluation details.
-   Updated dependencies [d87d55e]
-   Updated dependencies [169eb1a]
-   Updated dependencies [d87d55e]
-   Updated dependencies [d259df4]
    -   @dhis2-chap/core@7.0.0
    -   @dhis2-chap/ui@7.0.0

## 6.3.0

### Minor Changes

-   66bf2bf: Add organisation unit group selector next to the level selector in the org unit selection modal, with validation that all org units within selected groups are on the same level

### Patch Changes

-   Updated dependencies [f1dba36]
    -   @dhis2-chap/ui@6.3.0
    -   @dhis2-chap/core@6.3.0

## 6.2.1

### Patch Changes

-   4a23853: Disable experimental feature toggles and show a notice when the user lacks the F_CHAP_MODELING_APP authority.
-   89edc9a: Fix "Cannot read properties of undefined (reading 'digest')" when starting a dry run or import from a non-HTTPS, non-localhost origin, by replacing the SHA-256 cache key with a plain concatenated string key that doesn't depend on crypto.subtle.
-   6d1ec81: Remove dead metric plot widget and generated metric plot client code now superseded by evaluation visualisations.
-   Updated dependencies [6d1ec81]
    -   @dhis2-chap/ui@6.2.1
    -   @dhis2-chap/core@6.2.1

## 6.2.0

### Minor Changes

-   c25cee8: Add edit schedule dialog to toggle scheduling on prediction setups.
-   eefd45f: Add outbreak indicator data element field to prediction setup create and edit forms. All data element mapping fields are now optional.

### Patch Changes

-   c60ed44: Show active prediction setup jobs in the recent activity widget and open the widget by default.
-   f578a4f: Fix HTML entity escaping of quotes in prune confirmation dialog.
-   b9cb565: Update creating-a-prediction user guide with real screenshots and remove em dashes.
-   Updated dependencies [9e57d36]
    -   @dhis2-chap/ui@6.2.0
    -   @dhis2-chap/core@6.2.0

## 6.1.0

### Minor Changes

-   9b029ac: Add organisation unit, split period, and horizon filters to the custom evaluation plots widget, deriving the available filters from each visualization's facet coordinates and fetching filtered plots on demand. Supports grid layout plots and removes the metric plots experimental setting. Regenerates the API client with the new `maxHorizonDistance` backtest field.
-   8c080d6: Add a reusable bug report dialog with report templates and app diagnostics context.

### Patch Changes

-   df66ef3: Prevent stale browser-cached analytics responses from producing empty evaluation data.
-   Updated dependencies [9b029ac]
    -   @dhis2-chap/ui@6.1.0
    -   @dhis2-chap/core@6.1.0

## 6.0.0

### Major Changes

-   c063516: rework the end-to-end prediction flow around prediction setups, with a per-setup dashboard, follow-up forecasting, persisted import mappings, and outbreak alerts

### Minor Changes

-   dadb379: Add an optional clear-and-import flow for prediction run imports so previous DHIS2 values can be deleted before importing replacement prediction values.
-   5b57e6c: Add a Recent activity bar chart for summarizing system job activity, with chart-driven drilldown and date range filtering across activity and jobs tables.
-   7f26cb9: Replace native monthly and weekly period inputs with DHIS2-aware period picker components backed by multi-calendar period generation.
-   af3ba9b: Add an experimental scheduling status widget to the prediction setup dashboard.
-   6384d83: Redesign model selection as a searchable split view with readiness, period, author, target, and covariate details.
-   8d5557e: Suggest matching DHIS2 data elements when configuring quantile import mappings for prediction setup creation, editing, and prediction run imports.
-   d360aab: Unify dataset and metrics downloads on the evaluations table into a single Download modal. The new Metrics (CSV) download is gated to chap-core 1.4.1+.

### Patch Changes

-   81d3867: Add e2e coverage for showing archived models when Include archived is enabled.
-   6f83436: Remove the mock endemic threshold fallback and route completed evaluation jobs to their result dashboard.
-   964a33c: Add user guides for viewing evaluation results, comparing evaluations, and configuring modeling app settings.
-   bf5dc44: Refine concept guide wording and interactive examples for covariates and prediction intervals.
-   875bad7: Use query aliases for long evaluation data requests on older DHIS2 versions.
-   Updated dependencies [6f83436]
-   Updated dependencies [c063516]
-   Updated dependencies [6f83436]
-   Updated dependencies [7f26cb9]
-   Updated dependencies [4e396b2]
    -   @dhis2-chap/ui@6.0.0
    -   @dhis2-chap/core@6.0.0

## 5.1.0

### Minor Changes

-   2a85290: increase performance and functionality on the compare page

### Patch Changes

-   5dfb831: Add user guide on configuring a model from a model template
-   b3c2086: fix: use query alias API for analytics fetching to avoid URI too long errors [CLIM-711]
    -   @dhis2-chap/ui@5.1.0

## 5.0.0

### Major Changes

-   9d9e103: Release v5.0.0 to support CHAP v1.3.0

    BREAKING CHANGES:

    -   The modeling app now requires CHAP v1.3.0 or higher to work.
    -   Upgraded @dhis2/cli-app-scripts from 12.8.0-alpha.3 to 12.11.0 (latest stable).

### Patch Changes

-   Updated dependencies [9d9e103]
    -   @dhis2-chap/ui@5.0.0

## 4.0.1

### Patch Changes

-   48f8a5b: added the code and displayName properties on exported geojson data
-   5541260: ci: update automatic tests to also run against the latest chap-core release
-   c5bc1e3: fix: normalize and stabilize evaluation chart axes
-   cbfe3f7: added e2e test framework and initial test
-   0a998e3: fix: new evaluation form crashes when selecting root org unit
-   Updated dependencies [c5bc1e3]
    -   @dhis2-chap/ui@4.0.1

## 4.0.0

### Major Changes

-   cb83b46: Support Chap v1.1.5

### Minor Changes

-   cb83b46: use api dry run for import summaries and add backtest request download

### Patch Changes

-   @dhis2-chap/ui@4.0.0

## 3.3.0

### Minor Changes

-   e0fda6c: Fixed the broken "Go to result" link in the jobs table [CLIM-233]
-   ade3a88: Added dataset download action to model executions (>v1.1.4)
-   7f47137: Add experimental settings with feature toggles and gate evaluation/metric plots behind them.

### Patch Changes

-   56cfc6a: Added two extra eslint checks and refactored accordingly
-   015930a: refactor: convert CSS width/height to logical properties
-   23e228a: Update readme with correct package manager and changeset workflow [CLIM-366]
-   fb53c25: chore: updated OpenAPI client
-   6281371: docs: fix broken links and minor language fixes
-   7369720: Refresh backtests list on mount and window focus so completed evaluations appear without manual refresh. [CLIM-223]
-   Updated dependencies [56cfc6a]
-   Updated dependencies [015930a]
-   Updated dependencies [23e228a]
    -   @dhis2-chap/ui@3.3.0

## 3.2.1

### Patch Changes

-   1de692b: added custom release scripts and changelog management
-   Updated dependencies [1de692b]
    -   @dhis2-chap/ui@3.2.1
