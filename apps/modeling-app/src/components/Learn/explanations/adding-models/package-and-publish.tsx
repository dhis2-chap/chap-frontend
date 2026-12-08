import i18n from '@dhis2/d2-i18n';
import {
    ArticleLink,
    ByLanguage,
    Code,
    List,
    P,
    Steps,
    Table,
    Terms,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

const getFilesCommand = (template: string) => `mkdir -p .github/workflows && for f in Dockerfile .dockerignore compose.yml .github/workflows/ci.yml .github/workflows/publish-docker.yml; do curl -fsSL -o $f https://raw.githubusercontent.com/chap-models/${template}/main/$f; done`;

const DOCKERFILE_R = `FROM ghcr.io/dhis2-chap/chapkit-r-cli:latest
WORKDIR /work
COPY .Rprofile renv.lock ./
COPY renv/ renv/
RUN Rscript -e "renv::restore(prompt = FALSE)"
COPY . .

# The commit the image is built from, reported by the service. The publish workflow sets it.
ARG GIT_REVISION=""
ENV GIT_REVISION=\${GIT_REVISION}`;

const DOCKERFILE_PY = `FROM ghcr.io/dhis2-chap/chapkit-py-cli:latest
WORKDIR /work
COPY pyproject.toml ./
RUN uv pip install --python /app/.venv/bin/python -r pyproject.toml
COPY . .

# The commit the image is built from, reported by the service. The publish workflow sets it.
ARG GIT_REVISION=""
ENV GIT_REVISION=\${GIT_REVISION}`;

const GIT_PUSH = 'git add -A && git commit -m "Package the model as a Docker image" && git push';

const EVAL_IMAGE = 'chap eval --model-name http://localhost:9090 --run-config.is-chapkit-model --dataset-csv https://raw.githubusercontent.com/dhis2-chap/chap-core/master/example_data/laos_subset.csv --output-file eval.nc';

export const definitions = {
    'container-image': {
        term: () => i18n.t('Container image'),
        definition: () => i18n.t('A packaged model with everything it needs to run, which a Chap installation downloads and starts as a model service.'),
        article: 'package-and-publish',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'package-and-publish/before-you-start': {
        title: () => i18n.t('Before you start'),
        Body: () => (
            <P>
                {rich(
                    i18n.t('The model already works with <code>chap eval --run-config.as-chapkit</code>, as in <bring>Make your model work with Chap</bring>, and records its packages in <code>renv.lock</code> or <code>pyproject.toml</code>. You need Docker on your machine and the model in a GitHub repository.'),
                    { bring: children => <ArticleLink to="bring-your-model">{children}</ArticleLink> },
                )}
            </P>
        ),
    },
    'package-and-publish/steps': {
        title: () => i18n.t('Package and publish your model, step by step'),
        Body: () => (
            <Steps
                steps={[
                    {
                        title: i18n.t('Get the packaging files'),
                        body: (
                            <>
                                <P>{i18n.t('If you started from a template, you already have these files. Otherwise copy them from the template for your language.')}</P>
                                <Table
                                    head={[i18n.t('File'), i18n.t('What it does')]}
                                    rows={[
                                        ['Dockerfile', i18n.t('Builds the image from a chapkit base image, which runs the MLproject file as a model service, and installs the packages.')],
                                        ['.dockerignore', i18n.t('Keeps local files, such as installed packages and output, out of the image.')],
                                        ['compose.yml', i18n.t('Builds and starts the image with one command.')],
                                        ['.github/workflows/ci.yml', i18n.t('Tests the image on GitHub.')],
                                        ['.github/workflows/publish-docker.yml', i18n.t('Publishes the image on GitHub.')],
                                    ]}
                                />
                                <P>{i18n.t('This command downloads them all into your model\'s folder.')}</P>
                                <ByLanguage
                                    r={<Code>{getFilesCommand('mlproject_template_r')}</Code>}
                                    python={<Code>{getFilesCommand('mlproject_template_python')}</Code>}
                                />
                                <P>
                                    {rich(i18n.t('In <code>compose.yml</code>, rename the service from the template\'s name to your model\'s name.'))}
                                </P>
                                <P>
                                    {rich(i18n.t('The Dockerfile installs the packages before it copies the scripts, so editing a script does not reinstall them. It expects the files that recorded the packages, <code>renv.lock</code> with <code>.Rprofile</code> and the <code>renv</code> folder for R, or <code>pyproject.toml</code> for Python.'))}
                                </P>
                                <ByLanguage r={<Code file="Dockerfile">{DOCKERFILE_R}</Code>} python={<Code file="Dockerfile">{DOCKERFILE_PY}</Code>} />
                                <P>{i18n.t('The last two lines record the commit the image is built from. Chap Core and the marketplace use it to check which code runs, and do not accept an image without it. The publish workflow fills it in.')}</P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Build and test the image on your machine'),
                        body: (
                            <>
                                <P>{i18n.t('From your model\'s folder, build and start the image. The first build takes a few minutes.')}</P>
                                <Code>{'docker compose up --build'}</Code>
                                <P>{i18n.t('The model now answers at localhost port 9090. In another terminal, check that Chap can use it.')}</P>
                                <Code>{EVAL_IMAGE}</Code>
                                <P>
                                    {rich(i18n.t('Stop it with Ctrl+C or <code>docker compose down</code>.'))}
                                </P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Push to GitHub'),
                        body: (
                            <>
                                <P>{i18n.t('GitHub builds and publishes the image every time you push to the main branch. Commit the new files and push them.')}</P>
                                <Code>{GIT_PUSH}</Code>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Follow the build on GitHub'),
                        body: (
                            <List
                                ordered
                                items={[
                                    rich(i18n.t('Open the repository on GitHub and choose the <b>Actions</b> tab. <b>CI</b> builds the image, starts it and evaluates it. <b>Publish Docker image</b> publishes it.')),
                                    rich(i18n.t('When both have a green check mark, the image is published as <code>{{image}}</code>, and also tagged with the short commit it was built from. It is listed under <b>Packages</b> on the repository\'s front page.', { image: 'ghcr.io/your-user/your-repo:latest', interpolation: { escapeValue: false } })),
                                    rich(i18n.t('The first time, open the package and check its visibility. If it is private, make it public under <b>Package settings</b>, so that a Chap installation can download it.')),
                                ]}
                            />
                        ),
                    },
                    {
                        title: i18n.t('Publish a fixed version'),
                        body: (
                            <>
                                <P>{i18n.t('Set the version in the MLproject file, such as 1.0.0, and push it. Then push a tag with the same number and a v in front. The image then also gets the tag 1.0.0. For every later change, raise the version and tag again.')}</P>
                                <Code>{'git tag v1.0.0 && git push --tags'}</Code>
                                <P>
                                    {rich(
                                        i18n.t('A Chap administrator can now <install>install the model</install> from the image. To make it available to every Chap installation, <list>list it on the Chap Model Marketplace</list>.'),
                                        {
                                            install: children => <ArticleLink to="install-a-model">{children}</ArticleLink>,
                                            list: children => <ArticleLink to="marketplace-listing">{children}</ArticleLink>,
                                        },
                                    )}
                                </P>
                            </>
                        ),
                    },
                ]}
            />
        ),
    },
    'package-and-publish/troubleshooting': {
        title: () => i18n.t('If the build or the test fails'),
        Body: () => (
            <Terms
                items={[
                    { term: i18n.t('The build fails on a missing package'), definition: rich(i18n.t('The package is not in <code>renv.lock</code> or <code>pyproject.toml</code>. Record it and build again.')) },
                    { term: i18n.t('The evaluation fails against the image, but worked before'), definition: rich(i18n.t('The image most likely lacks a file that <code>.dockerignore</code> leaves out, or a system library a package needs. <code>docker compose logs</code> shows what your scripts print.')) },
                    { term: i18n.t('A workflow on GitHub fails'), definition: i18n.t('Open it to see which step failed and its output.') },
                ]}
            />
        ),
    },
} satisfies Record<`package-and-publish/${string}`, Explanation>;
