import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    InTheApp,
    KeyPoints,
    List,
    P,
    Table,
    Terms,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'model-service': {
        term: () => i18n.t('Model service'),
        definition: () => i18n.t('A modeling package that runs in its own container next to Chap Core and registers itself there. Most are built with chapkit.'),
        article: 'adding-models',
    },
    'chap-model-marketplace': {
        term: () => i18n.t('Chap Model Marketplace'),
        definition: () => i18n.t('The public catalog of model services that a Chap administrator can install, each listed as Verified or Unverified.'),
        article: 'marketplace-listing',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'adding-models/two-kinds': {
        title: () => i18n.t('Two ways to add a model'),
        Body: () => (
            <>
                <P>{i18n.t('Adding a model can mean two different things, and they happen in different places.')}</P>
                <Table
                    head={[i18n.t('What you add'), i18n.t('Where'), i18n.t('What changes')]}
                    rows={[
                        [
                            i18n.t('A configured model of a modeling package that is already installed'),
                            i18n.t('New model, on the Models page of the app'),
                            i18n.t('Only the user options and covariates. The code stays the same.'),
                        ],
                        [
                            i18n.t('A new modeling package'),
                            i18n.t('Chap Core, on the server, by a Chap administrator'),
                            i18n.t('New code comes into Chap. This cannot be done from the app.'),
                        ],
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('<tuning>Configurations and tuning</tuning> explains the first. The rest of this text is about the second.'),
                        { tuning: children => <ArticleLink to="configurations-and-tuning">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'adding-models/model-services': {
        title: () => i18n.t('How a modeling package gets into Chap Core'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Most modeling packages run as a model service, a container that runs next to Chap Core. When it starts, it registers with Chap Core and keeps checking in. Chap Core stores it as a model template, with its version and the exact code it runs.')}
                </P>
                <P>
                    {i18n.t('Model services are usually built with chapkit, the toolkit the Chap team provides for wrapping a model. chapkit is the supported way, not the only one. A model packaged in another way works too, as long as it answers Chap Core in the same way.')}
                </P>
                <P>
                    {i18n.t('If a model service stops, the model stays in the list, but evaluations and predictions with it fail until the service is back.')}
                </P>
                <P>
                    {rich(
                        i18n.t('Older modeling packages are added another way. Chap Core reads a list of code repositories, each pinned to an exact commit, from its configuration files when it starts. The <baselines>baseline models</baselines> are built into Chap Core and need no installing.'),
                        { baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'adding-models/marketplace': {
        title: () => i18n.t('The Chap Model Marketplace'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('The <market>Chap Model Marketplace</market> lists model services that are ready to install. A Chap administrator <install>installs one with chap-admin</install>, a tool that comes with Chap Core. It starts the model service, waits for it to register and adds the configurations listed for the model, so the model is ready to choose in the app.'),
                        {
                            market: children => <ArticleLink to="marketplace-listing">{children}</ArticleLink>,
                            install: children => <ArticleLink to="install-a-model" section="install-a-model/install">{children}</ArticleLink>,
                        },
                    )}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Unverified'),
                            definition: i18n.t('Listed without a review of its code. Install it at your own risk.'),
                        },
                        {
                            term: i18n.t('Verified'),
                            definition: i18n.t('Three marketplace maintainers have reviewed the code and checked that the version registers with Chap Core, trains and predicts.'),
                        },
                    ]}
                />
                <Callout kind="warning">
                    <P>
                        {i18n.t('Verified does not mean that the model forecasts well. The marketplace checks that the model runs, not how good its forecasts are.')}
                    </P>
                </Callout>
                <P>
                    {i18n.t('A model that is not in the marketplace, such as one your own team built, can be installed from its container image. A model service that registers on its own has no configuration yet. Add one with New model before you can evaluate it.')}
                </P>
            </>
        ),
    },
    'adding-models/what-authors-describe': {
        title: () => i18n.t('What the authors of a model describe'),
        Body: () => (
            <>
                <P>
                    {i18n.t('The authors describe their modeling package when they package it. The app shows the description under "View info" on the Models page and in the model picker of a new evaluation.')}
                </P>
                <Terms
                    items={[
                        { term: i18n.t('Version and commit'), definition: i18n.t('Which version this is, and the exact code it runs.') },
                        { term: i18n.t('Supported period'), definition: i18n.t('The period type of data the model works with, such as weekly or monthly.') },
                        { term: i18n.t('Min and max prediction length'), definition: i18n.t('How many periods ahead the model can forecast.') },
                        { term: i18n.t('Required covariates'), definition: i18n.t('Data columns your dataset must have, such as rainfall.') },
                        { term: i18n.t('Allow free additional'), definition: i18n.t('Whether you may add covariates of your own.') },
                        { term: i18n.t('User options'), definition: i18n.t('The settings you can change, with their defaults. Packages that say which options can be tuned also support automatic tuning.') },
                        { term: i18n.t('Status'), definition: i18n.t('The authors\' own rating, from Experimental to Production.') },
                        { term: i18n.t('Author, organization, contact, documentation and citation'), definition: i18n.t('Who made the model, and where to read more about it.') },
                    ]}
                />
            </>
        ),
    },
    'adding-models/versions': {
        title: () => i18n.t('New versions of a model'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A new version of a modeling package is stored next to the old one, under the same name. Once it has a configuration, it becomes the version that New model offers. The old version is kept, so earlier evaluations still show the version they ran with.')}
                </P>
                <P>
                    {rich(
                        i18n.t('Scores belong to the version that ran. "Model updated" on an evaluation means the model now runs another version, so evaluate it again. A red "Needs update" means the code changed without a new version number. <status>Model status and health</status> explains both.'),
                        { status: children => <ArticleLink to="model-status-and-health">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('Uninstalling a modeling package hides it from the pickers but does not delete it, so its evaluations stay readable.')}
                </P>
            </>
        ),
    },
    'adding-models/before-you-rely': {
        title: () => i18n.t('Before you rely on a new model'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Each Chap installation chooses its own models and evaluates them on its own data. That a model is installed, Verified or rated Production does not tell you that it works in your districts.')}
                </P>
                <List
                    ordered
                    items={[
                        i18n.t('Check under "View info" that your dataset has the covariates and the period type the model needs.'),
                        rich(
                            i18n.t('Evaluate it on your data, together with the <baselines>baseline models</baselines> and with the same backtest parameters.'),
                            { baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                        ),
                        rich(
                            i18n.t('Put it into a prediction setup only if it beats the baselines by a margin that matters for your decision. <comparing>Comparing models</comparing> explains how to judge that.'),
                            { comparing: children => <ArticleLink to="comparing-models">{children}</ArticleLink> },
                        ),
                    ]}
                />
            </>
        ),
    },
    'adding-models/in-the-app': {
        title: () => i18n.t('Adding models in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('On the <models>Models</models> page, <new>New model</new> lists every installed modeling package under "Model template". If a package you expect is missing, or the page says "No model templates found", ask your Chap administrator to install it.'),
                        {
                            models: children => <AppLink to="/models">{children}</AppLink>,
                            new: children => <AppLink to="/models/new">{children}</AppLink>,
                        },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Once the package is installed and has a configuration, choose it on the <evaluate>New evaluation</evaluate> page like any other model.'),
                        { evaluate: children => <AppLink to="/evaluate/from-dataset">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'adding-models/guides': {
        title: () => i18n.t('Step-by-step guides'),
        Body: () => (
            <Table
                head={[i18n.t('Guide'), i18n.t('For'), i18n.t('What you end up with')]}
                rows={[
                    [
                        <ArticleLink key="bring" to="bring-your-model">{i18n.t('Make your model work with Chap')}</ArticleLink>,
                        i18n.t('Model developers'),
                        i18n.t('A train and a predict script, and an evaluation on example data'),
                    ],
                    [
                        <ArticleLink key="publish" to="package-and-publish">{i18n.t('Package and publish your model')}</ArticleLink>,
                        i18n.t('Model developers'),
                        i18n.t('A published container image'),
                    ],
                    [
                        <ArticleLink key="market" to="marketplace-listing">{i18n.t('The Chap Model Marketplace')}</ArticleLink>,
                        i18n.t('Model developers'),
                        i18n.t('A model any Chap installation can install'),
                    ],
                    [
                        <ArticleLink key="install" to="install-a-model">{i18n.t('Install a model in Chap Core')}</ArticleLink>,
                        i18n.t('Chap administrators'),
                        i18n.t('A model to choose in the Modeling App'),
                    ],
                ]}
            />
        ),
    },
    'adding-models/check': {
        title: () => i18n.t('Check your understanding of adding models'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('A colleague wants a modeling package from the Chap Model Marketplace in your Chap. What needs to happen?')}
                options={[
                    {
                        label: i18n.t('Choose it under "Model template" on the New model page'),
                        explanation: i18n.t('New model only lists packages that are already installed. It configures them, it does not install them.'),
                    },
                    {
                        label: i18n.t('A Chap administrator installs it in Chap Core, and then you evaluate it against the baselines'),
                        correct: true,
                        explanation: i18n.t('Installing happens on the server. After that, the model needs an evaluation on your data before you rely on it.'),
                    },
                    {
                        label: i18n.t('Nothing. Verified models show up in every Chap installation by themselves.'),
                        explanation: i18n.t('Each installation chooses its own models. Verified only means that the code was reviewed and that the model runs.'),
                    },
                ]}
            />
        ),
    },
    'adding-models/key-points': {
        title: () => i18n.t('Adding models in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('New model in the app configures a modeling package that is already installed.'),
                    i18n.t('A new modeling package is installed in Chap Core by a Chap administrator, often from the Chap Model Marketplace.'),
                    i18n.t('Most packages run as model services. If the service stops, the model cannot run.'),
                    i18n.t('Installed, Verified or Production is not a result on your data. Evaluate against the baselines first.'),
                ]}
            />
        ),
    },
} satisfies Record<`adding-models/${string}`, Explanation>;
