import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { AppLink, Callout, Choice, Code, P, Steps, rich } from '../../blocks';
import {
    DEFAULT_MODEL_SERVICE,
    getChapAdminInstall,
    getComposeCommand,
    getComposeOverride,
    getStartCommands,
    toServiceName,
    type ModelServiceInput,
} from './modelService';
import styles from './ModelServiceSetup.module.css';

const CONFIGURED_MODEL_REQUEST = `curl -X POST http://localhost:8000/v1/crud/configured-models \\
  -H 'Content-Type: application/json' \\
  -d '{"name": "default", "modelTemplateId": <id>, "userOptionValues": {}}'`;

/**
 * Runs an administrator's own model service next to Chap Core, step by step. The reader fills in the model's name and
 * image or folder, and every file and command in the steps follows.
 */
export const ModelServiceSetup = ({ initial = DEFAULT_MODEL_SERVICE }: { initial?: ModelServiceInput }) => {
    const [input, setInput] = useState<ModelServiceInput>(initial);
    const update = (change: Partial<ModelServiceInput>) => setInput(previous => ({ ...previous, ...change }));
    const name = toServiceName(input.name);

    return (
        <div className={styles.setup}>
            <fieldset className={styles.fields}>
                <legend className={styles.legend}>{i18n.t('Your model')}</legend>
                <label className={styles.field}>
                    <span>{i18n.t('Service name')}</span>
                    <input value={input.name} onChange={event => update({ name: event.target.value })} spellCheck={false} />
                </label>
                <div className={styles.field}>
                    <span>{i18n.t('The model comes from')}</span>
                    <div className={styles.sources} role="radiogroup">
                        <label>
                            <input type="radio" checked={input.source === 'image'} onChange={() => update({ source: 'image' })} />
                            {i18n.t('A published image')}
                        </label>
                        <label>
                            <input type="radio" checked={input.source === 'folder'} onChange={() => update({ source: 'folder' })} />
                            {i18n.t('A folder on this server')}
                        </label>
                    </div>
                </div>
                {input.source === 'image' ? (
                    <label className={styles.field}>
                        <span>{i18n.t('Image')}</span>
                        <input value={input.image} onChange={event => update({ image: event.target.value })} spellCheck={false} />
                    </label>
                ) : (
                    <label className={styles.field}>
                        <span>{i18n.t('Folder, from the Chap Core folder')}</span>
                        <input value={input.folder} onChange={event => update({ folder: event.target.value })} spellCheck={false} />
                    </label>
                )}
                <label className={styles.check}>
                    <input
                        type="checkbox"
                        checked={input.hasMarketplaceModels}
                        onChange={event => update({ hasMarketplaceModels: event.target.checked })}
                    />
                    {i18n.t('Models are already installed with chap-admin')}
                </label>
            </fieldset>

            {input.source === 'image' && (
                <Callout>
                    <P>{i18n.t('chap-admin can do the first four steps for you. It writes the service, starts it, waits for it to register and adds one default configuration.')}</P>
                    <Code>{getChapAdminInstall(input)}</Code>
                </Callout>
            )}

            <Steps
                steps={[
                    {
                        title: i18n.t('Declare the service'),
                        body: (
                            <>
                                <P>
                                    {rich(i18n.t('Save this as <code>compose.override.yml</code> in the Chap Core folder, next to <code>compose.yml</code>. The service finds Chap Core by its Compose name, chap, and registers itself there when it starts.'))}
                                </P>
                                <Code>{getComposeOverride(input)}</Code>
                                <P>
                                    {rich(i18n.t('<b>List the file explicitly, last, in every docker compose command.</b> As soon as a command names any file with <code>-f</code>, Compose ignores <code>compose.override.yml</code> without a warning, and the model never starts.'))}
                                </P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Start it'),
                        body: (
                            <>
                                <Code>{getStartCommands(input)}</Code>
                                {input.source === 'folder' && (
                                    <P>{i18n.t('Run the same commands again after every change to the model. For a server, a published image is more robust than a folder.')}</P>
                                )}
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Check that it registered'),
                        body: (
                            <>
                                <P>{i18n.t('The service should be listed, and Chap Core should have stored a model template for it.')}</P>
                                <Code>{'curl http://localhost:8000/v2/services\ncurl http://localhost:8000/v1/crud/model-templates'}</Code>
                                <P>{i18n.t('The template is named after the id the model reports, not after the service name.')}</P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Give it a configuration'),
                        body: (
                            <>
                                <P>{i18n.t('Registration creates no configuration, and a model only runs with one. Add it in whichever way suits you.')}</P>
                                <Choice
                                    label={i18n.t('Add it')}
                                    group="configuration-method"
                                    options={[
                                        {
                                            id: 'app',
                                            label: i18n.t('In the Modeling App'),
                                            body: (
                                                <P>
                                                    {rich(
                                                        i18n.t('Open <new>New model</new>, choose the model template, give the configuration a name and save.'),
                                                        { new: children => <AppLink to="/models/new">{children}</AppLink> },
                                                    )}
                                                </P>
                                            ),
                                        },
                                        {
                                            id: 'api',
                                            label: i18n.t('With the API'),
                                            body: (
                                                <>
                                                    <P>{i18n.t('Put in the template id from the previous step. Add an Authorization header with your API token if Chap Core requires one.')}</P>
                                                    <Code>{CONFIGURED_MODEL_REQUEST}</Code>
                                                </>
                                            ),
                                        },
                                    ]}
                                />
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Find it in the app'),
                        body: (
                            <>
                                <P>
                                    {rich(
                                        i18n.t('The model is now on the <models>Models</models> page and in the model picker of a new evaluation. If it is not, look at the logs of both sides.'),
                                        { models: children => <AppLink to="/models">{children}</AppLink> },
                                    )}
                                </P>
                                <Code>{`docker compose logs chap\n${getComposeCommand(input, `logs ${name}`)}`}</Code>
                            </>
                        ),
                    },
                ]}
            />
        </div>
    );
};
