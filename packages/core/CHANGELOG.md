# @dhis2-chap/core

## 7.9.0

## 7.8.0

## 7.7.0

### Patch Changes

-   6969bf1: Remove a delay on pages that count the periods of a dataset, such as the dataset import form and the evaluation forms. Counting a few years of monthly or weekly data took up to half a second on every render and now takes a few milliseconds once.

## 7.6.1

## 7.6.0

## 7.5.0

## 7.4.0

## 7.3.2

## 7.3.1

## 7.3.0

## 7.2.0

## 7.1.0

## 7.0.0

### Patch Changes

-   d87d55e: Cache resolved fixed periods in the period engine so chart period sorting no longer regenerates a full year of localized periods per comparison, cutting endemic threshold toggle rendering from seconds to tens of milliseconds

## 6.3.0

## 6.2.1

## 6.2.0

## 6.1.0

## 6.0.0

### Minor Changes

-   7f26cb9: Replace native monthly and weekly period inputs with DHIS2-aware period picker components backed by multi-calendar period generation.
