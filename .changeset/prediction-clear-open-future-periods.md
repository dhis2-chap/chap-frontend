---
'@dhis2-chap/modeling-app': patch
---

Fix importing predictions with "clear previous values" when the clear window reaches past the data set's open future periods. The clear now stops at the latest period DHIS2 accepts, and DHIS2 import summaries returned with HTTP 409 are checked by the app instead of failing the import outright. Import errors now include DHIS2's conflict messages.
