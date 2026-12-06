# Learn: in-app learning material

Short articles that explain the ideas behind the Modeling App, shown where users need them.

- **`/learn`** lists every article by topic, with search. **`/learn/<id>`** shows one article as a page, and
  **`/learn/glossary`** lists the terms the articles define.
- **The side panel** shows an article next to the current page when the URL has `?learn=<id>`, so a user can read
  about a concept without leaving the form or result they are looking at. Back closes it, and the URL can be shared.
- **`<LearnLink article="backtests" />`** opens the panel from any page. `variant="icon"` gives a compact question
  mark for headings, form labels and table headers. `PageHeader` takes `learnArticle` for the page's main concept,
  and `MetricInfoIcon` opens the article for its metric (`getMetricArticleId`).

## Add or change an article

1. Add the id to `LEARN_ARTICLE_IDS` in `types.ts` (ids are URLs: keep them stable).
2. Write `articles/<topic>/<id>.tsx`, exporting `article: LearnArticle`, and import it in `articles/index.ts`.
   Copy the shape of an existing article, such as `articles/metrics/mae.tsx`.
3. Build the body from `blocks/`: `Lead`, `Section`, `P`, `Example`, `Figure`, `Callout`, `InTheApp`, `Check`,
   `KeyPoints`, and `ArticleLink`/`AppLink` for links.
4. `pnpm vitest run apps/modeling-app/src/components/Learn` checks ids, topics, related links and the glossary.

Text rules:

- Every visible string goes through `i18n.t`, so articles are translated like the rest of the app. Title, summary and
  glossary terms are functions, so they are translated at render time.
- Keep one paragraph per string, and put markup inside a sentence with `rich()` (`<b>`, `<i>` and named link tags).
- No colons inside `i18n.t` strings: they break translation extraction (see CLAUDE.md).
- Facts come from the app and Chap Core source, not from memory. Use made-up numbers in examples and say so.
- Use the Chap terminology (dhis2-chap/user-stories `terminology.yaml`): modeling package (the screens still say
  model template), configured model, evaluation and backtest, the 50% and 80% bands.

## Interactive examples

`interactive/` holds the illustrations articles use: props only, made-up data, no data fetching, with their logic in
plain `.ts` files and unit tests. They are written so they can move to the shared Chap blocks components later.

Parts of the text are adapted from the [Chap learning material](https://github.com/dhis2-chap/learning-material)
(CC BY 4.0); every article credits it.
