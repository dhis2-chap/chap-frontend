# Learn: in-app learning material

Short articles that explain the ideas behind the Modeling App, shown where users need them.

- **`/learn`** lists every article by topic, with search. **`/learn/<id>`** shows one article as a page, and
  **`/learn/glossary`** lists the terms the articles define.
- **The side panel** shows an article next to the current page when the URL has `?learn=<id>`, so a user can read
  about a concept without leaving the form or result they are looking at. Back closes it, and the URL can be shared. It is a plain
  side panel, not a dialog: the page stays usable, and Escape closes the panel only while focus is in it.
- **`<LearnLink article="backtests" />`** opens the panel from any page. `variant="icon"` gives a compact question
  mark for headings, form labels and table headers. `PageHeader` takes `learnArticle` for the page's main concept,
  and `MetricInfoIcon` opens the article for its metric (`getMetricArticleId`).

## Point at the material

Every article and every section of one has an address, so anything in the app, a doc, a ticket or a chat message can
point at it.

- **In the app:** `<LearnLink article="install-a-model" section="install-a-model/troubleshooting" />` opens the side
  panel at that section. Inside articles, `<ArticleLink to="…" section="…">` does the same.
- **Anywhere else:** `getLearnPath(article, section?)` gives the path, such as
  `/learn/install-a-model?learnSection=install-a-model%2Ftroubleshooting`. On any page, `?learn=<id>&learnSection=<id>`
  opens the side panel at the section.
- **Show it in place:** `<Explain id="install-a-model/troubleshooting" />` renders the section itself on any page.

A section id is the explanation id (`<article id>/<slug>`), and the types only accept ids that exist.

## Reusable pieces

The material is written once and shown in many places. Nothing explanatory lives only inside an article.

- **Explanations** (`explanations/<topic>/<article id>.tsx`, `explanations`): one idea each, with a title and a body,
  such as `mae/what-it-misses` or `backtests/check`. Show one anywhere with `<Explain id="mae/what-it-misses" />`
  (`showTitle={false}` when the page already has a heading). Write each one so it reads well on its own: no
  "as above" or "this article", and a title that names its subject.
- **Definitions** (same files, `definitions`): a term and one sentence, such as `mae` or `forecast-horizon`. The
  glossary, search, article summaries and metric tooltips (`MetricInfoIcon`, through `getMetricDefinitionId`) use
  them. Show one with `<Definition id="mae" readMore />`.
- **Interactive illustrations** (`interactive/`, exported from `@/components/Learn`) and the **building blocks**
  (`blocks/`) can be placed on any page.
- **Articles** (`articles/<topic>/<id>.tsx`) are thin: a lead paragraph, then `<Explain>` blocks in reading order.

Everything is exported from `@/components/Learn`.

## Add or change an article

1. Add the id to `LEARN_ARTICLE_IDS` in `types.ts` (ids are URLs: keep them stable).
2. Write `explanations/<topic>/<id>.tsx` with its `explanations` and `definitions`, and add it to
   `explanations/index.ts`. Copy `explanations/metrics/mae.tsx`. Explanation files must not import `Explain`, the
   registry or the articles.
3. Write `articles/<topic>/<id>.tsx`, exporting `article: LearnArticle`, and import it in `articles/index.ts`. Copy
   `articles/metrics/mae.tsx`. Reuse explanations from other articles with `<Explain>` instead of repeating them.
4. Build bodies from `blocks/`: `Lead`, `Section`, `P`, `Example`, `Figure`, `Callout`, `InTheApp` (with an optional
   `title`), `Check`, `KeyPoints`, and `ArticleLink`/`AppLink` for links. `<Term id="baseline-model">` marks a word
   in a sentence: it shows the definition on hover and opens its article on click. `Flow` shows numbered steps, such
   as the path from DHIS2 data to a signal. Guides use `Steps` (a checklist the reader ticks off), `Code` (a command
   or file with a copy button; `file="compose.yml"` names the file) and `Choice`/`ByLanguage` (variants such as R and
   Python, where the reader's pick is shared by every choice with the same `group`). New illustrations build their
   controls from `Slider` and `ToggleGroup`.
5. `pnpm vitest run apps/modeling-app/src/components/Learn` checks ids, topics, related links, definitions and the
   glossary.

Text rules:

- Every visible string goes through `i18n.t`, so articles are translated like the rest of the app. Titles, summaries,
  terms and definitions are functions, so they are translated at render time.
- Keep one paragraph per string, and put markup inside a sentence with `rich()` (`<b>`, `<i>` and named link tags).
- No colons inside `i18n.t` strings: they break translation extraction (see CLAUDE.md).
- Text that is not translated, such as a command or an arrow, is written as `{'…'}`. ESLint flags a bare string in
  JSX, so a forgotten `i18n.t` shows up.
- Keep everything in the app: no links to external documentation. Bring the steps in as a guide instead.
- Facts come from the app and Chap Core source, not from memory. Use made-up numbers in examples and say so.
- Use the Chap terminology (dhis2-chap/user-stories `terminology.yaml`): modeling package (the screens still say
  model template), configured model, evaluation and backtest, the 50% and 80% bands.

## Interactive examples

`interactive/` holds the illustrations: props only, made-up data, no data fetching, with their logic in
plain `.ts` files and unit tests.

## Use it in another app

`blocks/`, `interactive/`, `rich.tsx`, `links.ts` and `LearnProvider.tsx` import nothing from the router or the rest
of the Modeling App, apart from the id types in `types.ts` and `explanations/` (article, explanation and definition
ids), which another app replaces with its own. They need only react, `@dhis2/d2-i18n`, `@dhis2/ui`, classnames and
date-fns. Another app copies those folders and wraps
its page in `<LearnProvider value={{ Link }}>`, where `Link` renders a link to an app path. Add `panel` for a side
panel and `definitions` for `Term`. Without a panel, article links are plain links to `/learn/<id>`. The Modeling App
does this in `components/layout/RouterLearnProvider.tsx`.

An ESLint rule (`eslint.config.mts`) stops those folders from importing `@/…`, `@docs/…`, `@dhis2-chap/…` or
react-router, and `portable.test.ts` renders every block and illustration without a router or mocks. When a value
must match the app, such as the minimum probabilities of a signal policy, keep a copy next to the illustration and
test that it equals the app's. `explanations/` and `articles/` describe the Modeling App and may import from it.

Learn stays a folder of this app until a second app uses it. Then move the portable folders to the shared Chap
blocks (for example `@chap-blocks/ui/learn`).

## Markdown

The TSX files are the only source. Articles are not written in Markdown, because the translation extraction reads
`i18n.t` in code and not Markdown, the ids and deep links are type-checked, and the illustrations and quizzes are
components.

To read the material outside the app, for a review, a docs site or an AI assistant, run `pnpm learn:export`. It
writes every article as Markdown to `learn-export/<topic>/<id>.md` (not committed). `htmlToMarkdown` in
`markdown.ts` turns rendered material into Markdown, so another app can do the same with its own pages. A figure
comes out as its caption, and a quiz as its question and options. Never edit the export: change the TSX and export
again.

Parts of the text are adapted from the [Chap learning material](https://github.com/dhis2-chap/learning-material)
(CC BY 4.0); every article credits it.
