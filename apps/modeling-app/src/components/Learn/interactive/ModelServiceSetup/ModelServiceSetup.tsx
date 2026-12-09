import { useId, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { AppLink, Choice, Code, P, Steps, rich } from '../../blocks';
import { ComposeBaseChoice } from './ComposeBaseChoice';
import {
    COMPOSE_BASE_FILES,
    DEFAULT_MODEL_SERVICE,
    getChapAdminInstall,
    getChapAdminUpdate,
    getComposeCommand,
    getComposeOverride,
    getConfigurationRequest,
    getLogCommands,
    getMarketplaceServiceName,
    getRegistrationChecks,
    toServiceName,
    getNextVersionTag,
    withImageTag,
    type ModelServiceInput,
} from './modelService';
import styles from './ModelServiceSetup.module.css';

// A made-up next version, to show the update command.

const ChapAdminSteps = ({ input }: { input: ModelServiceInput }) => (
    <Steps
        steps={[
            {
                title: i18n.t('Install the model'),
                body: (
                    <>
                        <P>{i18n.t('chap-admin writes the service, starts it, waits for it to register with chap-core and adds one default configuration. If any of that fails, it removes the service again, so the command is safe to repeat.')}</P>
                        <Code>{getChapAdminInstall(input)}</Code>
                        <P>{i18n.t('--accept-risk confirms that you accept responsibility for running code the marketplace has not reviewed, and for using its forecasts.')}</P>
                        <P>
                            {rich(i18n.t('chap-admin writes the service into <code>compose.marketplace.yml</code>. Name that file in every later docker compose command, or the model is left out and stops working.'))}
                        </P>
                        <Code>{getComposeCommand(input, true, 'up -d')}</Code>
                    </>
                ),
            },
            {
                title: i18n.t('Find it in the app'),
                body: (
                    <>
                        <P>
                            {rich(
                                i18n.t('The model is now on the <models>Models</models> page, with a configuration named default, and in the model picker of a new evaluation. If it is not, read the logs of both sides. chap-admin names the service {{service}}.', {
                                    service: getMarketplaceServiceName(input),
                                    interpolation: { escapeValue: false },
                                }),
                                { models: children => <AppLink to="/models">{children}</AppLink> },
                            )}
                        </P>
                        <Code>{getLogCommands(input, true)}</Code>
                    </>
                ),
            },
            {
                title: i18n.t('Update it to a new version'),
                body: (
                    <>
                        <P>{i18n.t('Publish the new version as a new image, then give chap-admin the new image. chap-core keeps the old version next to the new one, with its evaluations. If the new version does not start, chap-admin goes back to the old one.')}</P>
                        <Code>{getChapAdminUpdate(input, withImageTag(input.image || DEFAULT_MODEL_SERVICE.image, getNextVersionTag(input.image || DEFAULT_MODEL_SERVICE.image)))}</Code>
                    </>
                ),
            },
        ]}
    />
);

const ManualSteps = ({ input, update }: { input: ModelServiceInput; update: (change: Partial<ModelServiceInput>) => void }) => {
    const name = toServiceName(input.name);
    return (
        <>
            <P>{i18n.t('Write the service yourself, for example to change its settings. chap-admin cannot update a model it did not install, so new versions are up to you as well.')}</P>
            <label className={styles.check}>
                <input
                    type="checkbox"
                    checked={input.hasMarketplaceModels}
                    onChange={event => update({ hasMarketplaceModels: event.target.checked })}
                />
                {i18n.t('Other models are already installed with chap-admin')}
            </label>
            <Steps
                steps={[
                    {
                        title: i18n.t('Declare the service'),
                        body: (
                            <>
                                <P>
                                    {i18n.t('Save this in the chap-core folder, next to {{file}}. The service finds chap-core by its Compose name, chap, and registers itself there when it starts.', {
                                        file: COMPOSE_BASE_FILES[input.base],
                                        interpolation: { escapeValue: false },
                                    })}
                                </P>
                                <Code file="compose.override.yml">{getComposeOverride(input)}</Code>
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
                                <Code>{getComposeCommand(input, false, 'up -d')}</Code>
                                <P>{i18n.t('For a new version, change the image in compose.override.yml, run the same command again and repeat the next two steps. The app keeps showing the old version until the new one has a configuration.')}</P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Check that it registered'),
                        body: (
                            <>
                                <P>{i18n.t('The first request lists the services that registered. The second gets the model template chap-core stored for yours, with its id. Put in the id your service is listed under. That is the id the model reports, not the service name.')}</P>
                                <Code>{getRegistrationChecks(input)}</Code>
                                <P>{i18n.t('An answer with code 409 says why chap-core refused the template, for example because the image reports no commit.')}</P>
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
                                                        i18n.t('Open <new>New model</new>, choose the model template, give the configuration a name and save. This works for the first version. A later version is not offered there until it has a configuration, so use the API for it.'),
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
                                                    <P>{i18n.t('Put in the template id from the previous step.')}</P>
                                                    <Code>{getConfigurationRequest(input)}</Code>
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
                                        i18n.t('The model is now on the <models>Models</models> page and in the model picker of a new evaluation. If it is not, read the logs of both sides. The service is named {{service}}.', {
                                            service: name,
                                            interpolation: { escapeValue: false },
                                        }),
                                        { models: children => <AppLink to="/models">{children}</AppLink> },
                                    )}
                                </P>
                                <Code>{getLogCommands(input, false)}</Code>
                            </>
                        ),
                    },
                ]}
            />
        </>
    );
};

/**
 * Installs an administrator's own published model next to Chap Core, step by step: with chap-admin, or by writing the
 * Compose service by hand. The reader fills in the model's name and image, and every file and command follows.
 */
export const ModelServiceSetup = ({ initial }: { initial?: Partial<ModelServiceInput> }) => {
    const [input, setInput] = useState<ModelServiceInput>({ ...DEFAULT_MODEL_SERVICE, ...initial });
    const update = (change: Partial<ModelServiceInput>) => setInput(previous => ({ ...previous, ...change }));
    const hintId = useId();

    return (
        <div className={styles.setup}>
            <fieldset className={styles.fields}>
                <legend className={styles.legend}>{i18n.t('Your model')}</legend>
                {/* The hint sits outside the label, so it is read once, as the description, and not as part of the name. */}
                <div className={styles.field}>
                    <label className={styles.field}>
                        <span>{i18n.t('Name')}</span>
                        <input
                            value={input.name}
                            onChange={event => update({ name: event.target.value })}
                            spellCheck={false}
                            aria-describedby={hintId}
                        />
                    </label>
                    <small id={hintId} className={styles.hint}>
                        {i18n.t('chap-admin accepts only lower case letters, digits and underscores, so other characters become underscores. The commands below use {{name}}.', {
                            name: toServiceName(input.name),
                            interpolation: { escapeValue: false },
                        })}
                    </small>
                </div>
                <label className={styles.field}>
                    <span>{i18n.t('Published image, with its version')}</span>
                    <input value={input.image} onChange={event => update({ image: event.target.value })} spellCheck={false} />
                </label>
                <label className={styles.check}>
                    <input
                        type="checkbox"
                        checked={input.tokenRequired}
                        onChange={event => update({ tokenRequired: event.target.checked })}
                    />
                    {i18n.t('chap-core requires an API token')}
                </label>
            </fieldset>

            <ComposeBaseChoice>
                {base => (
                    <Choice
                        label={i18n.t('Install it')}
                        group="model-service-method"
                        options={[
                            { id: 'chap-admin', label: i18n.t('With chap-admin'), body: <ChapAdminSteps input={{ ...input, base }} /> },
                            { id: 'manual', label: i18n.t('Without chap-admin'), body: <ManualSteps input={{ ...input, base }} update={update} /> },
                        ]}
                    />
                )}
            </ComposeBaseChoice>
        </div>
    );
};
