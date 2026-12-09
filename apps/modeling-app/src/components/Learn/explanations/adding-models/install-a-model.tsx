import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Choice,
    Code,
    InTheApp,
    P,
    Steps,
    Terms,
    rich,
} from '../../blocks';
import { ComposeBaseChoice } from '../../interactive/ModelServiceSetup/ComposeBaseChoice';
import { ModelServiceSetup } from '../../interactive/ModelServiceSetup/ModelServiceSetup';
import { COMPOSE_BASE_FILES, type ComposeBase } from '../../interactive/ModelServiceSetup/modelService';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'chap-admin': {
        term: () => i18n.t('chap-admin'),
        definition: () => i18n.t('The command a Chap administrator uses to install, update and uninstall models in chap-core. It comes with chap-core 2.4 or newer.'),
        article: 'install-a-model',
    },
} satisfies Record<string, Definition>;

const MARKETPLACE_MODEL = 'chapkit_simple_multistep_model';

// chap-admin assumes compose.yml, so another base file is named in every chap-admin command.
const chapAdmin = (base: ComposeBase, command: string) =>
    `chap-admin ${command}${base === 'checkout' ? '' : ` --compose-file ${COMPOSE_BASE_FILES[base]}`}`;

// A made-up custom model and its next version, as published by the template's workflow for the git tag v1.1.0.
const UPDATE_OWN_MODEL = 'update my_model --image ghcr.io/my-org/my-model:1.1.0 --accept-risk';

export const explanations = {
    'install-a-model/before-you-start': {
        title: () => i18n.t('Before you start'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('This is for Chap administrators. You need a terminal on the server where chap-core runs with Docker Compose, in the folder with its compose file. Nothing here is done in the Modeling App, until the last step. If chap-core does not run yet, start with <run>Run chap-core on a server</run>.'),
                        { run: children => <ArticleLink to="run-chap-core">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(i18n.t('Models run as model services next to chap-core. Install <code>chap-admin</code> with uv, in the same version as your chap-core, since it talks to chap-core\'s API. Replace 2.9.0 with your version.'))}
                </P>
                <Code>{'uv tool install chap-core==2.9.0 --python 3.13'}</Code>
                <P>
                    {rich(i18n.t('If chap-core requires an API token, export <code>CHAP_API_TOKEN</code> in the shell first, and <code>SERVICEKIT_REGISTRATION_KEY</code> if it is set. chap-admin reads them from the shell, not from the .env file.'))}
                </P>
                <P>
                    {rich(i18n.t('chap-admin calls chap-core on localhost. If <code>CHAP_BIND_ADDRESS</code> is set to another address, also export <code>CHAP_URL</code> with it, such as <code>{{url}}</code> for the made-up address 10.0.0.5.', { url: 'http://10.0.0.5:8000', interpolation: { escapeValue: false } }))}
                </P>
                <P>
                    {rich(i18n.t('chap-admin expects chap-core to run from <code>compose.yml</code>. If it runs from <code>compose.ghcr.yml</code>, add <code>--compose-file compose.ghcr.yml</code> to every chap-admin command, as the commands below do when you choose it.'))}
                </P>
            </>
        ),
    },
    'install-a-model/install': {
        title: () => i18n.t('Install a model, step by step'),
        Body: () => (
            <Choice
                label={i18n.t('The model comes from')}
                group="model-origin"
                options={[
                    {
                        id: 'marketplace',
                        label: i18n.t('The Chap Model Marketplace'),
                        body: (
                            <Steps
                                steps={[
                                    {
                                        title: i18n.t('Install the models'),
                                        body: (
                                            <>
                                                <P>{i18n.t('Install every model that has a verified stable version, or one model by its marketplace id. Models already installed are skipped.')}</P>
                                                <ComposeBaseChoice>
                                                    {base => <Code>{[chapAdmin(base, 'install-all'), chapAdmin(base, `install ${MARKETPLACE_MODEL}`)].join('\n')}</Code>}
                                                </ComposeBaseChoice>
                                                <P>
                                                    {rich(i18n.t('chap-admin starts each model service, waits for it to register with chap-core and adds the model\'s verified configurations. A model that does not start or register within a minute is removed again, so the command is safe to repeat. On machines that are not AMD64, such as Apple Silicon, add <code>--platform linux/amd64</code>.'))}
                                                </P>
                                            </>
                                        ),
                                    },
                                    {
                                        title: i18n.t('Keep the marketplace file in every command'),
                                        body: (
                                            <>
                                                <P>
                                                    {rich(i18n.t('chap-admin writes the services into <code>compose.marketplace.yml</code>. Name it in every later docker compose command, or the models are left out and stop working.'))}
                                                </P>
                                                <ComposeBaseChoice>
                                                    {base => <Code>{`docker compose -f ${COMPOSE_BASE_FILES[base]} -f compose.marketplace.yml up -d`}</Code>}
                                                </ComposeBaseChoice>
                                            </>
                                        ),
                                    },
                                    {
                                        title: i18n.t('Find the models in the app'),
                                        body: (
                                            <P>
                                                {rich(
                                                    i18n.t('The models are now on the <models>Models</models> page, with their configurations, and in the model picker of a new evaluation.'),
                                                    { models: children => <AppLink to="/models">{children}</AppLink> },
                                                )}
                                            </P>
                                        ),
                                    },
                                ]}
                            />
                        ),
                    },
                    {
                        id: 'own',
                        label: i18n.t('Your own image'),
                        body: (
                            <>
                                <P>
                                    {rich(
                                        i18n.t('For a model that is not in the marketplace, such as one your team built and <publish>published as an image</publish>. Fill in your model, and the steps follow.'),
                                        { publish: children => <ArticleLink to="package-and-publish">{children}</ArticleLink> },
                                    )}
                                </P>
                                <ModelServiceSetup />
                            </>
                        ),
                    },
                ]}
            />
        ),
    },
    'install-a-model/update-and-uninstall': {
        title: () => i18n.t('Update and uninstall models'),
        Body: () => (
            <>
                <ComposeBaseChoice>
                    {base => <Code>{[`update ${MARKETPLACE_MODEL}`, 'update-all', `uninstall ${MARKETPLACE_MODEL}`].map(command => chapAdmin(base, command)).join('\n')}</Code>}
                </ComposeBaseChoice>
                <Terms
                    items={[
                        {
                            term: i18n.t('Update'),
                            definition: i18n.t('Registers the model\'s new verified stable version next to the old one, with its configurations. Earlier versions and their evaluations stay. A failed update restores the previous version. update-all updates every marketplace model whose stable version changed.'),
                        },
                        {
                            term: i18n.t('Uninstall'),
                            definition: i18n.t('Hides every version of the model from the pickers. Nothing is deleted, so its evaluations stay readable.'),
                        },
                    ]}
                />
                <P>
                    {rich(i18n.t('Your own model gets a new version when its service reports one. For a model built from an MLproject file, that is its <code>version</code> line. Publish the new image and update with the command below. An image built from other code under the same version is refused, and the model shows "Needs update" in the app.'))}
                </P>
                <ComposeBaseChoice>
                    {base => <Code>{chapAdmin(base, UPDATE_OWN_MODEL)}</Code>}
                </ComposeBaseChoice>
            </>
        ),
    },
    'install-a-model/troubleshooting': {
        title: () => i18n.t('If a model does not show up or does not run'),
        Body: () => (
            <Terms
                items={[
                    {
                        term: i18n.t('The model is listed, but its runs fail'),
                        definition: i18n.t('The model service has stopped. A registration lasts 30 seconds and the service renews it on its own, so a stopped container drops out. Start the service again.'),
                    },
                    {
                        term: i18n.t('The service registered, but no model appears'),
                        definition: rich(i18n.t('The model template has no configuration yet. Add one with New model. If the template itself is missing, the image may report no commit, because it was built without the GIT_REVISION build argument. Rebuild it with the template\'s Dockerfile. Otherwise chap-core could not read the service\'s options. Open New model again, which makes chap-core try again.')),
                    },
                    {
                        term: i18n.t('The model shows "Needs update"'),
                        definition: i18n.t('The running image is built from other code than its version was registered with, or reports no commit. Release the change as a new version and register it again.'),
                    },
                    {
                        term: i18n.t('Registration is refused'),
                        definition: rich(i18n.t('chap-core expects a key the service does not send. Set <code>SERVICEKIT_REGISTRATION_KEY</code> in the .env file of chap-core, also when <code>CHAP_API_TOKEN</code> is set, restart chap-core and start the service again. The services read the key from the same .env file.')),
                    },
                    {
                        term: i18n.t('Something else'),
                        definition: rich(i18n.t('Read the logs of both sides with <code>docker compose logs chap</code> and the same command with the model\'s service name, with the same <code>-f</code> files you start chap-core with. chap-admin names a service marketplace- and the model name with dashes, such as marketplace-my-model.')),
                    },
                ]}
            />
        ),
    },
    'install-a-model/in-the-app': {
        title: () => i18n.t('Installed models in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Installed modeling packages appear under "Model template" on <new>New model</new>, and their configured models on the <models>Models</models> page. "View info" shows the version, commit, covariates and user options the model reports.'),
                        {
                            new: children => <AppLink to="/models/new">{children}</AppLink>,
                            models: children => <AppLink to="/models">{children}</AppLink>,
                        },
                    )}
                </P>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('An installed model is not yet a trusted one. <rely>Evaluate it against the baselines</rely> on your own data before anyone uses its forecasts.'),
                            { rely: children => <ArticleLink to="adding-models" section="adding-models/before-you-rely">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
            </InTheApp>
        ),
    },
} satisfies Record<`install-a-model/${string}`, Explanation>;
