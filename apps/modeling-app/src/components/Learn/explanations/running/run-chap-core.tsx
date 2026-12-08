import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Code,
    KeyPoints,
    P,
    Steps,
    SubSection,
    Table,
    Terms,
    rich,
} from '../../blocks';
import { ComposeBaseChoice } from '../../interactive/ModelServiceSetup/ComposeBaseChoice';
import type { ComposeBase } from '../../interactive/ModelServiceSetup/modelService';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'api-token': {
        term: () => i18n.t('API token'),
        definition: () => i18n.t('A secret that clients send to Chap Core to prove they may use it. Off unless whoever runs Chap Core sets one.'),
        article: 'run-chap-core',
    },
} satisfies Record<string, Definition>;

const COMPOSE_FILE: Record<ComposeBase, string> = {
    ghcr: 'compose.ghcr.yml',
    checkout: 'compose.yml',
};

/** The -f flags of every docker compose command, once models are installed with chap-admin. */
const composeFlags = (base: ComposeBase) => `-f ${COMPOSE_FILE[base]} -f compose.marketplace.yml`;

const RELEASE = 'v2.9.0';

const ENV_GHCR = `CHAP_IMAGE_TAG=${RELEASE}
POSTGRES_PASSWORD=ReplaceThisWithYourPassword`;

const ENV_CHECKOUT = 'POSTGRES_PASSWORD=ReplaceThisWithYourPassword';

const ADD_REGISTRATION_KEY = 'echo "SERVICEKIT_REGISTRATION_KEY=$(openssl rand -hex 32)" >> .env';

const HEALTH_CHECKS = `curl http://127.0.0.1:8000/health
curl http://127.0.0.1:8000/health/ready`;

const BACKUP = (base: ComposeBase) => `docker compose ${composeFlags(base)} exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > backup_$(date +%Y%m%d_%H%M%S).sql`;

const GetTheFiles = ({ base }: { base: ComposeBase }) => {
    if (base === 'ghcr') {
        return (
            <>
                <P>
                    {i18n.t('Make a folder for Chap Core and download the compose file into it. It pulls ready-made images, so nothing is built on the server.')}
                </P>
                <Code>{'mkdir chap && cd chap\ncurl -O https://raw.githubusercontent.com/dhis2-chap/chap-core/master/compose.ghcr.yml'}</Code>
            </>
        );
    }
    return (
        <>
            <P>
                {i18n.t('Download the code of Chap Core and choose the release to run. Docker builds the images from it on the server. {{release}} is an example. Use the newest release.', { release: RELEASE })}
            </P>
            <Code>{`git clone https://github.com/dhis2-chap/chap-core.git\ncd chap-core\ngit checkout ${RELEASE}\ncp .env.example .env`}</Code>
        </>
    );
};

const WriteTheEnvFile = ({ base }: { base: ComposeBase }) => (
    <>
        <P>
            {base === 'ghcr'
                ? rich(i18n.t('Create a file named .env next to the compose file. Pin the release in <code>CHAP_IMAGE_TAG</code>, so a restart never brings a new version by surprise. {{release}} is an example. Use the newest release.', { release: RELEASE }))
                : rich(i18n.t('Change <code>POSTGRES_PASSWORD</code> in the .env file you copied. The release is the one you checked out.'))}
        </P>
        <Code file=".env">{base === 'ghcr' ? ENV_GHCR : ENV_CHECKOUT}</Code>
        <P>
            {i18n.t('Choose the database password before the first start, since the database keeps the password it was created with. Chap Core puts it into a web address, so use only letters and digits. This command makes one.')}
        </P>
        <Code>{'openssl rand -hex 24'}</Code>
        <P>
            {rich(i18n.t('Then add a <code>SERVICEKIT_REGISTRATION_KEY</code>, on every install. Without it, anything on the Docker network can register as a model service. The model services read the same key from this file.'))}
        </P>
        <Code>{ADD_REGISTRATION_KEY}</Code>
    </>
);

const StartChapCore = ({ base }: { base: ComposeBase }) => (
    <>
        <P>
            {base === 'ghcr'
                ? i18n.t('Start Chap Core in the background. The first start downloads the images, which takes a few minutes.')
                : i18n.t('Start Chap Core in the background. The first start builds the images, which takes several minutes.')}
        </P>
        <Code>{`docker compose -f ${COMPOSE_FILE[base]} up -d`}</Code>
    </>
);

const UpdateChapCore = ({ base }: { base: ComposeBase }) => {
    if (base === 'ghcr') {
        return (
            <>
                <P>
                    {rich(i18n.t('Set <code>CHAP_IMAGE_TAG</code> in .env to the new release, then pull the images and start again.'))}
                </P>
                <Code>{`docker compose ${composeFlags(base)} pull\ndocker compose ${composeFlags(base)} up -d`}</Code>
            </>
        );
    }
    return (
        <>
            <P>
                {i18n.t('Check out the new release, then build and start again. Replace {{release}} with the release you update to.', { release: RELEASE })}
            </P>
            <Code>{`git fetch --tags\ngit checkout ${RELEASE}\ndocker compose ${composeFlags(base)} up --build -d`}</Code>
        </>
    );
};

const RESTORE_DATABASE = (base: ComposeBase) => `docker compose ${composeFlags(base)} down --volumes
docker compose ${composeFlags(base)} up -d postgres`;

const LOAD_BACKUP = (base: ComposeBase) => `cat backup_20261208_120000.sql | docker compose ${composeFlags(base)} exec -T postgres sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'`;

const START_AGAIN = (base: ComposeBase) => `docker compose ${composeFlags(base)} up ${base === 'ghcr' ? '-d' : '--build -d'}`;

const SERVICE_LOGS = (base: ComposeBase) => `docker compose ${composeFlags(base)} ps
docker compose ${composeFlags(base)} logs --tail 100 worker`;

const RollBack = () => (
    <SubSection title={i18n.t('If the update goes wrong')}>
        <Callout kind="warning">
            <P>
                {i18n.t('Going back deletes the database and loads the backup instead. Anything done after the backup is lost.')}
            </P>
        </Callout>
        <ComposeBaseChoice>
            {base => <RollBackSteps base={base} />}
        </ComposeBaseChoice>
    </SubSection>
);

const RollBackSteps = ({ base }: { base: ComposeBase }) => (
    <Steps
        steps={[
            {
                title: i18n.t('Go back to the version you had'),
                body: (
                    <P>
                        {base === 'ghcr'
                            ? rich(i18n.t('Set <code>CHAP_IMAGE_TAG</code> in .env back to the version you had before.'))
                            : i18n.t('Check out the release you had before with git checkout.')}
                    </P>
                ),
            },
            {
                title: i18n.t('Delete the database and start it empty'),
                body: (
                    <>
                        <P>
                            {i18n.t('This stops Chap Core and deletes its data, so do it only when you have the backup. Then only the database starts again, empty.')}
                        </P>
                        <Code>{RESTORE_DATABASE(base)}</Code>
                    </>
                ),
            },
            {
                title: i18n.t('Load the backup'),
                body: (
                    <>
                        <P>{i18n.t('Wait a few seconds for the database to start. Replace the file name with the name of your backup.')}</P>
                        <Code>{LOAD_BACKUP(base)}</Code>
                    </>
                ),
            },
            {
                title: i18n.t('Start everything again'),
                body: (
                    <>
                        <P>{i18n.t('Then check /health/ready, as after any start.')}</P>
                        <Code>{START_AGAIN(base)}</Code>
                    </>
                ),
            },
        ]}
    />
);

export const explanations = {
    'run-chap-core/what-runs': {
        title: () => i18n.t('What runs on a Chap server'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Chap Core runs as a few containers that Docker Compose starts together. Their names show up in docker compose commands and logs.')}
                </P>
                <Terms
                    items={[
                        {
                            term: 'chap',
                            definition: i18n.t('The API. The Modeling App talks to it through the DHIS2 route, on port 8000.'),
                        },
                        {
                            term: 'worker',
                            definition: i18n.t('Runs the jobs. It trains the models, makes the forecasts and works out the metrics.'),
                        },
                        {
                            term: 'redis',
                            definition: i18n.t('The queue of jobs, with their status and logs.'),
                        },
                        {
                            term: 'postgres',
                            definition: i18n.t('The database with the datasets, evaluations, prediction setups and predictions.'),
                        },
                        {
                            term: i18n.t('Model services'),
                            definition: rich(
                                i18n.t('One container for each model installed with chap-admin. Each registers with Chap Core when it starts. See <install>Install a model</install>.'),
                                { install: children => <ArticleLink to="install-a-model">{children}</ArticleLink> },
                            ),
                        },
                    ]}
                />
                <P>
                    {i18n.t('The queue and the database sit on a network of their own inside Docker. The model services cannot reach them.')}
                </P>
                <Callout kind="warning">
                    <P>
                        {i18n.t('The data is kept in Docker volumes, so docker compose down keeps it. Adding --volumes to down deletes the database for good.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'run-chap-core/install': {
        title: () => i18n.t('Start Chap Core, step by step'),
        Body: () => (
            <>
                <P>
                    {i18n.t('There are two ways to run it. Released images need only one file and are the simplest on a server. A copy of the code builds the images on the server.')}
                </P>
                <ComposeBaseChoice>
                    {base => (
                        <Steps
                            steps={[
                                {
                                    title: i18n.t('Check that Docker runs'),
                                    body: (
                                        <>
                                            <P>
                                                {i18n.t('You need a terminal on the server, and Docker with Compose installed and running. This command shows the version of Compose when it is.')}
                                            </P>
                                            <Code>{'docker compose version'}</Code>
                                        </>
                                    ),
                                },
                                {
                                    title: i18n.t('Get the files'),
                                    body: <GetTheFiles base={base} />,
                                },
                                {
                                    title: i18n.t('Write the settings file'),
                                    body: <WriteTheEnvFile base={base} />,
                                },
                                {
                                    title: i18n.t('Start Chap Core'),
                                    body: <StartChapCore base={base} />,
                                },
                                {
                                    title: i18n.t('Check that it runs'),
                                    body: (
                                        <>
                                            <P>
                                                {i18n.t('The first address answers healthy when the API is up. The second also checks the database, the queue and the worker, and names the one that is down. If you set CHAP_BIND_ADDRESS, use that address instead of 127.0.0.1.')}
                                            </P>
                                            <Code>{HEALTH_CHECKS}</Code>
                                        </>
                                    ),
                                },
                                {
                                    title: i18n.t('Next steps'),
                                    body: (
                                        <>
                                            <P>
                                                {i18n.t('Install the Modeling app from App Hub in DHIS2\'s App Management, and give the user roles that should use it the app and the F_CHAP_MODELING_APP authority.')}
                                            </P>
                                            <P>
                                                {rich(
                                                    i18n.t('<models>Install the models</models>, then add the route in the Modeling App, as described in <route>The route to the Chap server</route>.'),
                                                    {
                                                        models: children => <ArticleLink to="install-a-model">{children}</ArticleLink>,
                                                        route: children => <ArticleLink to="chap-connection" section="chap-connection/route">{children}</ArticleLink>,
                                                    },
                                                )}
                                            </P>
                                        </>
                                    ),
                                },
                            ]}
                        />
                    )}
                </ComposeBaseChoice>
            </>
        ),
    },
    'run-chap-core/keep-it-private': {
        title: () => i18n.t('Who can reach Chap Core'),
        Body: () => (
            <>
                <P>
                    {i18n.t('By default Chap Core only answers on the server itself, at 127.0.0.1. That is the safest setup, and it is enough when DHIS2 runs on the same server outside Docker.')}
                </P>
                <P>
                    {rich(
                        i18n.t('When DHIS2 runs somewhere else, set <code>CHAP_BIND_ADDRESS</code> in .env to the private address DHIS2 uses to reach the server. Chap Core then stops answering on 127.0.0.1, so use the new address for your own checks too. See <address>Which address to enter</address>.'),
                        { address: children => <ArticleLink to="chap-connection" section="chap-connection/which-address">{children}</ArticleLink> },
                    )}
                </P>
                <Callout kind="warning">
                    <P>
                        {i18n.t('Never set CHAP_BIND_ADDRESS to 0.0.0.0 on a server. On Linux, ports that Docker opens skip firewall rules such as ufw, so Chap Core would answer every network the server is on.')}
                    </P>
                    <P>
                        {i18n.t('If Chap Core must be reached over the internet, put a reverse proxy with HTTPS in front of it and set an API token.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'run-chap-core/tokens': {
        title: () => i18n.t('API tokens'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Chap Core needs no token by default. That is fine when only DHIS2 can reach it. To require one, add CHAP_API_TOKEN to .env and start Chap Core again with docker compose up -d, with the same -f files as before. It is an admin token, so it allows everything.')}
                </P>
                <P>
                    {i18n.t('Use at least 32 characters. Chap Core only logs a warning for a shorter token and still starts, so check the length yourself. This command makes a good token.')}
                </P>
                <Code>{'echo "CHAP_API_TOKEN=$(openssl rand -hex 32)" >> .env'}</Code>
                <P>
                    {rich(
                        i18n.t('Then enter the same token in the route, under <route>Chap API token</route>. This command shows it.'),
                        { route: children => <ArticleLink to="chap-connection" section="chap-connection/route">{children}</ArticleLink> },
                    )}
                </P>
                <Code>{'grep CHAP_API_TOKEN .env'}</Code>
                <P>
                    {i18n.t('From Chap Core 2.9.0 you can also give each client a named token of its own, with a tier, in a settings file. Most servers need only the single token.')}
                </P>
                <P>
                    {i18n.t('To see what a token allows, ask Chap Core 2.9.0 or newer. The answer names the token, its tier and its permissions. If it says anonymous, the token did not match. Replace YOUR_TOKEN with the token.')}
                </P>
                <Code>{'curl -H "Authorization: Bearer YOUR_TOKEN" http://127.0.0.1:8000/v1/auth/me'}</Code>
            </>
        ),
    },
    'run-chap-core/update': {
        title: () => i18n.t('Update Chap Core'),
        Body: () => (
            <>
                <P>
                    {rich(i18n.t('Every docker compose command needs the same -f files you started with, including <code>compose.marketplace.yml</code> once you have installed models with chap-admin. Docker Compose does not remember them, and a command without them leaves the models out. Leave that file out only if you have not installed any models yet.'))}
                </P>
                <ComposeBaseChoice>
                    {base => (
                        <Steps
                            steps={[
                                {
                                    title: i18n.t('Back up the database'),
                                    body: (
                                        <>
                                            <P>
                                                {i18n.t('This saves the whole database to a file in the current folder. Keep it until the new version has run well for a while.')}
                                            </P>
                                            <Code>{BACKUP(base)}</Code>
                                        </>
                                    ),
                                },
                                {
                                    title: i18n.t('Change the version and start again'),
                                    body: <UpdateChapCore base={base} />,
                                },
                                {
                                    title: i18n.t('Check the new version'),
                                    body: (
                                        <>
                                            <P>
                                                {i18n.t('Chap Core updates its database by itself when it starts, so there is nothing else to run. Check that it answers.')}
                                            </P>
                                            <Code>{HEALTH_CHECKS}</Code>
                                            <P>
                                                {rich(
                                                    i18n.t('Then open <settings>Settings</settings> in the Modeling App. General shows the version of Chap Core.'),
                                                    { settings: children => <AppLink to="/settings">{children}</AppLink> },
                                                )}
                                            </P>
                                        </>
                                    ),
                                },
                                {
                                    title: i18n.t('Update chap-admin to match'),
                                    body: (
                                        <>
                                            <P>
                                                {i18n.t('If you install models with chap-admin, update it to the same version, since it talks to the API of Chap Core. Replace 2.9.0 with your version.')}
                                            </P>
                                            <Code>{'uv tool install chap-core==2.9.0 --python 3.13'}</Code>
                                        </>
                                    ),
                                },
                            ]}
                        />
                    )}
                </ComposeBaseChoice>
                <RollBack />
            </>
        ),
    },
    'run-chap-core/when-something-fails': {
        title: () => i18n.t('When something does not work'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Each part of Chap Core writes a log. These commands list the parts with their state, and show the last lines the worker wrote. Replace worker with the name of another part to read its log.')}
                </P>
                <ComposeBaseChoice>
                    {base => <Code>{SERVICE_LOGS(base)}</Code>}
                </ComposeBaseChoice>
                <Terms
                    items={[
                        {
                            term: i18n.t('/health/ready names a part that is down'),
                            definition: i18n.t('Read the last lines of that part\'s log, then start Chap Core again with docker compose up -d, with the same -f files as before.'),
                        },
                        {
                            term: i18n.t('Every job stays Pending'),
                            definition: i18n.t('The worker has stopped or cannot reach the queue. Its log says why.'),
                        },
                        {
                            term: i18n.t('A model run fails'),
                            definition: rich(
                                i18n.t('Start with View Logs on the Jobs page, as in <jobs>When a job fails</jobs>. The worker log, and the log of the model service under its name in the list, show more.'),
                                { jobs: children => <ArticleLink to="jobs" section="jobs/when-a-job-fails">{children}</ArticleLink> },
                            ),
                        },
                        {
                            term: i18n.t('Problems right after an update'),
                            definition: rich(
                                i18n.t('Go back to the version you had and load the backup, as in <update>Update Chap Core</update>.'),
                                { update: children => <ArticleLink to="run-chap-core" section="run-chap-core/update">{children}</ArticleLink> },
                            ),
                        },
                    ]}
                />
            </>
        ),
    },
    'run-chap-core/settings': {
        title: () => i18n.t('Server settings'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Put the settings in the .env file next to the compose file, not on the command line, so every later command uses them. After a change, start Chap Core again with docker compose up -d, with the same -f files as before.')}
                </P>
                <Table
                    head={[i18n.t('Setting'), i18n.t('What it does'), i18n.t('If you leave it out')]}
                    rows={[
                        [
                            'CHAP_IMAGE_TAG',
                            i18n.t('The release to run, such as {{release}}. Only for compose.ghcr.yml.', { release: RELEASE }),
                            i18n.t('The newest release, which changes when a new one comes out.'),
                        ],
                        [
                            'POSTGRES_PASSWORD',
                            i18n.t('The database password. Use letters and digits, and set it before the first start.'),
                            i18n.t('chap, which is fine only for a trial.'),
                        ],
                        [
                            'CHAP_BIND_ADDRESS',
                            i18n.t('The address Chap Core answers on. Set the private address when DHIS2 runs on another machine. Never 0.0.0.0.'),
                            i18n.t('127.0.0.1, so only the server itself can reach it.'),
                        ],
                        [
                            'CHAP_ROOT_PATH',
                            i18n.t('The path a reverse proxy serves Chap Core under, such as /chap. The route address then ends with that path and /**.'),
                            i18n.t('Chap Core is served at the root of its address.'),
                        ],
                        [
                            'CHAP_API_TOKEN',
                            i18n.t('The single API token, at least 32 characters long. It allows everything.'),
                            i18n.t('No token is needed.'),
                        ],
                        [
                            'SERVICEKIT_REGISTRATION_KEY',
                            i18n.t('The key model services register with. Set it on every install.'),
                            i18n.t('Anything on the Docker network can register as a model service.'),
                        ],
                        [
                            'CHAP_API_WORKERS',
                            i18n.t('How many requests the API answers side by side. Each heavy request, such as a plot of a large evaluation, needs its own memory, about 3.3 GB at 500 locations in one test. Choose it by the memory of the server.'),
                            i18n.t('1, so one slow request holds up the others.'),
                        ],
                    ]}
                />
            </>
        ),
    },
    'run-chap-core/check': {
        title: () => i18n.t('Check your understanding of running Chap Core'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Chap Core runs, but DHIS2 on another machine cannot reach it. What do you change?')}
                options={[
                    {
                        label: i18n.t('Set CHAP_BIND_ADDRESS to the private address of the Chap server'),
                        correct: true,
                        explanation: i18n.t('By default Chap Core only answers on 127.0.0.1, the server itself. The private address lets DHIS2 reach it over the internal network.'),
                    },
                    {
                        label: i18n.t('Set CHAP_BIND_ADDRESS to 0.0.0.0'),
                        explanation: i18n.t('That works, but it opens Chap Core to every network the server is on, past the firewall. Never do it on a server.'),
                    },
                    {
                        label: i18n.t('Increase the response timeout of the route'),
                        explanation: i18n.t('The timeout helps with slow answers. Here the request never reaches Chap Core.'),
                    },
                ]}
            />
        ),
    },
    'run-chap-core/key-points': {
        title: () => i18n.t('Running Chap Core in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Chap Core is a few containers started with Docker Compose. The data lives in Docker volumes.'),
                    i18n.t('Pin the release, set a database password and a registration key before the first start.'),
                    i18n.t('Check /health and /health/ready after every start and update.'),
                    i18n.t('Keep Chap Core private. Never bind it to 0.0.0.0, and use a token and HTTPS if it must be reached from outside.'),
                    i18n.t('Back up the database before an update, and keep the backup until you know you will not need to go back.'),
                    i18n.t('Use the same -f files in every docker compose command.'),
                ]}
            />
        ),
    },
} satisfies Record<`run-chap-core/${string}`, Explanation>;
