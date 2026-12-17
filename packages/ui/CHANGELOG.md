# @dhis2-chap/ui

## 7.9.0

### Patch Changes

-   @dhis2-chap/core@7.9.0

## 7.8.0

### Patch Changes

-   @dhis2-chap/core@7.8.0

## 7.7.0

### Patch Changes

-   d674ced: Choose the target data first in decision support setup. Compare forecasts side by side under the evaluation table. Decision support setup is the last entry of the main menu. The standard evaluation form also supports automatic tuning on Chap Core 2.9.0 and later [CLIM-1752].
-   9f844be: Load the UI package translations, so the settings page and other shared components are translated, and make a few missed strings translatable.
-   Updated dependencies [6969bf1]
    -   @dhis2-chap/core@7.7.0

## 7.6.1

### Patch Changes

-   183cf12: Sync translations from Transifex for the modeling app and UI package, including complete French and Portuguese translations.
    -   @dhis2-chap/core@7.6.1

## 7.6.0

### Minor Changes

-   8a5873b: Add optional response actions to signal policy levels and show them beside signals in the review page [CLIM-1892]
-   32dd06e: Review the signals of a prediction run on their own page: approve, decline or reopen them per organisation unit or in bulk, next to the forecast and the evaluation scores of the run's signal policy. Export the signal review table for other Chap frontends. [CLIM-1750]

### Patch Changes

-   @dhis2-chap/core@7.6.0

## 7.5.0

### Minor Changes

-   806d344: Add model performance monitoring to prediction setups, comparing evaluation splits and prediction runs with a baseline. Requires Chap Core 2.6.0 [CLIM-1386].

### Patch Changes

-   3595b4c: Send dataset observations in the smaller columnar format on Chap Core 2.7.0 and later, while keeping data checks and imports compatible with older versions. [CLIM-1805]
    -   @dhis2-chap/core@7.5.0

## 7.4.0

### Minor Changes

-   98b008f: Add a Download debug info action for failed jobs, saving backend diagnostics with the app version, DHIS2 version, and browser in one JSON file. Remind users to check logs for data values before sharing. Regenerate the API client from the local Chap Core 2.6.0.dev0 backend. Load weekly or monthly backtest defaults for the selected period type, and add an Include archived models toggle to benchmark details. [CLIM-1276]
-   e9ee87a: Show outbreak detection scores for a selected alert policy on evaluation details, with per-level and overall policy metrics and optional forecast horizon grouping, compared with a baseline model. [CLIM-1137]

### Patch Changes

-   037832c: Support both old and new Chap Core job responses when creating datasets. [CLIM-1634]
-   c1ca076: Show the threshold lines of the alert policy a prediction ran with, hidden while exploring thresholds, and import that policy's alert codes. With Chap Core 2.6.0 or later, this uses the policy recorded for each run instead of the setup's current policy. Block imports when the outbreak indicator's value type cannot store the imported values.
-   d6100e9: Rename alerts and alert policies to signals and signal policies throughout the modeling app, including chart labels. Keep the existing Chap Core API contract and redirect the old alerts page link to signals.
-   71ccf38: Add a Modeling defaults settings tab for selecting and ordering metrics, the default baseline model, and independent weekly and monthly backtest defaults. Benchmarks and evaluation metrics show the selected metrics in the configured order by default, with an option to show all. Write the product name as Chap throughout the apps.
    -   @dhis2-chap/core@7.4.0

## 7.3.2

### Patch Changes

-   @dhis2-chap/core@7.3.2

## 7.3.1

### Patch Changes

-   @dhis2-chap/core@7.3.1

## 7.3.0

### Minor Changes

-   ab4b8f1: Choose a colour for each alert level from green, yellow, orange and red presets or a custom colour, and edit the colours of existing policies. Show recorded alerts on prediction plots by default, with a toggle in Prediction settings. Recorded alert overlays require CHAP Core 2.5.0 or later and are hidden on older versions.

### Patch Changes

-   5ac76da: Recognise encrypted route authentication and require token re-entry before edits that would discard it. Store new tokens encrypted on supported DHIS2 versions and warn for publicly readable routes [CLIM-1417].

    Store new and replacement CHAP tokens encrypted on DHIS2 2.40.7+, 2.41.4+, and 2.42+: as DHIS2 `api-token` authentication for Chap Core 2.5.0+ (dhis2-chap/chap-core#728), and as encrypted `api-headers` Bearer authentication for older or unreachable Chap Core servers. Regenerate the backend client from Chap Core 2.5.0.dev0.

    **Existing installations:** API tokens previously entered through the Modeling App may be stored in plain text in the route's Authorization header, readable by users with access to the route configuration. Upgrading the app does not migrate these tokens automatically. A warning now identifies affected routes. On supported DHIS2 versions, edit the route and re-enter the token to replace the plain-text header with encrypted authentication. If the token may have been exposed, rotate it on the CHAP server and save the new token in the route. The apps no longer set tokens on older DHIS2 versions, which can only store them in plain text; upgrade DHIS2 before migrating. Existing tokens can still be removed there.

    -   @dhis2-chap/core@7.3.0

## 7.2.0

### Minor Changes

-   5313507: Add a Datasets page where data can be imported once, named per covariate, and reused across evaluations (CLIM-1075). While building a dataset, the app suggests column names from CHAP, shows how many models can use it and which columns to add to support more, and lists the DHIS2 data items each column used in earlier datasets first in the data item picker. A data check has CHAP validate the data in a dry run and previews which locations it would leave out before anything is saved (needs a CHAP Core version with `dryRun` on make-dataset), and the locations CHAP leaves out on import are shown afterwards. New evaluations can now start from a saved dataset, with importing from DHIS2 as the second option.

    Datasets created by evaluations and predictions are hidden from the Datasets page and the saved-dataset evaluation form, with an Origin filter that can be cleared to show them. This needs a CHAP Core version that flags datasets created manually; older versions keep showing all datasets (CLIM-1163).

### Patch Changes

-   516bc99: Add a download request action for failed jobs, requiring CHAP Core support for retrieving the original job request.
-   787a772: Highlight the forecast line corresponding to the selected minimum outbreak probability in prediction tiles and alert previews.
-   e7439b4: Regenerate the CHAP Core API client from chap-core master, adding model template service endpoints, alerts, and backtest parameter defaults.
-   37499b5: Regenerate the CHAP Core API client from chap-core master, adding multi-model backtest and backtest specification endpoints.
-   80eb938: Use metric names, descriptions, units, targets, and target behavior from CHAP Core in the evaluation metrics widget.
    -   @dhis2-chap/core@7.2.0

## 7.1.0

### Minor Changes

-   e025041: Add labelled year boundaries to prediction charts so users can compare peaks across years [CLIM-1082].

### Patch Changes

-   @dhis2-chap/core@7.1.0

## 7.0.0

### Minor Changes

-   d87d55e: Redesign threshold strategy selection for prediction runs against the typed thresholds API. Strategies are fetched from the backend and each strategy exposes its parameters (standard deviations, percentile band, baseline years) in the run details panel and the alert output dialog. The percentile strategy renders a WHO endemic channel band computed in a single request. Threshold calculation shows loading and error states with a retry action, and importing alert outputs is blocked while a calculation is in progress or failed.

### Patch Changes

-   169eb1a: Use readable abbreviated month labels on evaluation and prediction chart axes and tooltips instead of raw period ids, and format period labels in the active locale
-   d259df4: Restore the chart menu on prediction tiles so predictions can be viewed in full screen.
-   Updated dependencies [d87d55e]
    -   @dhis2-chap/core@7.0.0

## 6.3.0

### Patch Changes

-   f1dba36: Fix uncertainty area chart x-axis ordering for weekly data: padded (2025W03) and unpadded (2025W3) week ids are now canonicalized and merged into a single chronologically sorted axis, and gaps in actual data no longer connect across missing weeks.
    -   @dhis2-chap/core@6.3.0

## 6.2.1

### Patch Changes

-   6d1ec81: Remove dead metric plot widget and generated metric plot client code now superseded by evaluation visualisations.
    -   @dhis2-chap/core@6.2.1

## 6.2.0

### Patch Changes

-   9e57d36: Remount uncertainty charts when their backing data changes to avoid stale Highcharts series points.
    -   @dhis2-chap/core@6.2.0

## 6.1.0

### Minor Changes

-   9b029ac: Add organisation unit, split period, and horizon filters to the custom evaluation plots widget, deriving the available filters from each visualization's facet coordinates and fetching filtered plots on demand. Supports grid layout plots and removes the metric plots experimental setting. Regenerates the API client with the new `maxHorizonDistance` backtest field.

### Patch Changes

-   @dhis2-chap/core@6.1.0

## 6.0.0

### Major Changes

-   c063516: rework the end-to-end prediction flow around prediction setups, with a per-setup dashboard, follow-up forecasting, persisted import mappings, and outbreak alerts

### Minor Changes

-   7f26cb9: Replace native monthly and weekly period inputs with DHIS2-aware period picker components backed by multi-calendar period generation.
-   4e396b2: Add a DHIS2 dashboard plugin for CHAP uncertainty charts and allow uncertainty area charts to receive an explicit chart height for dashboard layouts.

### Patch Changes

-   6f83436: Remove the mock endemic threshold fallback and route completed evaluation jobs to their result dashboard.
-   6f83436: Regenerate the CHAP API client with the latest backtest request fields.
-   Updated dependencies [7f26cb9]
    -   @dhis2-chap/core@6.0.0

## 5.1.0

## 5.0.0

### Major Changes

-   9d9e103: Release v5.0.0 to support CHAP v1.3.0

    BREAKING CHANGES:

    -   The modeling app now requires CHAP v1.3.0 or higher to work.
    -   Upgraded @dhis2/cli-app-scripts from 12.8.0-alpha.3 to 12.11.0 (latest stable).

## 4.0.1

### Patch Changes

-   c5bc1e3: fix: normalize and stabilize evaluation chart axes

## 4.0.0

## 3.3.0

### Patch Changes

-   56cfc6a: Added two extra eslint checks and refactored accordingly
-   015930a: refactor: convert CSS width/height to logical properties
-   23e228a: Update readme with correct package manager and changeset workflow [CLIM-366]

## 3.2.1

### Patch Changes

-   1de692b: added custom release scripts and changelog management
