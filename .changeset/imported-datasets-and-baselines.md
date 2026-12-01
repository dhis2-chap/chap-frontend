---
'@dhis2-chap/modeling-app': patch
---

Remove the dataset origin filter. The datasets list and the dataset choice of an evaluation show the datasets that were imported, and the benchmarks list shows every benchmark. Baseline models are no longer offered when choosing models to evaluate, since Chap Core runs them with every evaluation. The name of an evaluation in a benchmark is called job name, the default metrics on the settings page are called default metrics, and evaluations and benchmarks opened from the guided setup lead back to it [CLIM-1752].
