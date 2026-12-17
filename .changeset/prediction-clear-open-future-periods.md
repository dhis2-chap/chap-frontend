---
'@dhis2-chap/modeling-app': patch
---

Fix importing predictions with "clear previous values" failing when the clear window reaches past the data set's open future periods. DHIS2 answers with HTTP 409 when it ignores those values; the app now checks that import summary instead of failing. The "Clear previous values" option now explains what it clears.
