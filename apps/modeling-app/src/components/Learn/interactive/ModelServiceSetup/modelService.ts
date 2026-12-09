/**
 * The Compose file Chap Core was started from. They are alternatives, never used together (Chap Core
 * docs/webapi/docker-compose-doc.md): compose.ghcr.yml pulls released images, compose.yml comes with a checkout.
 */
export type ComposeBase = 'ghcr' | 'checkout';

export const COMPOSE_BASE_FILES: Record<ComposeBase, string> = {
    ghcr: 'compose.ghcr.yml',
    checkout: 'compose.yml',
};

/** What an administrator tells the setup about their own model service. */
export type ModelServiceInput = {
    /** The model's name for chap-admin, also the Compose service name without chap-admin. */
    name: string;
    /** The published image, with its version tag. */
    image: string;
    base: ComposeBase;
    /** Without chap-admin: models were installed with chap-admin, so compose.marketplace.yml exists and must stay in every command. */
    hasMarketplaceModels: boolean;
    /** Chap Core requires an API token, so every request sends it. */
    tokenRequired: boolean;
};

export const DEFAULT_MODEL_SERVICE: ModelServiceInput = {
    name: 'my_model',
    // The template's publish workflow tags the image 1.0.0 for the git tag v1.0.0 (docker/metadata-action semver).
    image: 'ghcr.io/my-org/my-model:1.0.0',
    base: 'ghcr',
    hasMarketplaceModels: true,
    tokenRequired: false,
};

/**
 * A model name that both chap-admin install and Docker Compose accept: lower case letters, digits and underscores,
 * starting with a letter or digit (Chap Core chap_core/cli_endpoints/marketplace.py, _prepare). No dashes.
 */
export const toServiceName = (name: string) =>
    name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || DEFAULT_MODEL_SERVICE.name;

/** The Compose service chap-admin writes for a model: marketplace- and the name with dashes (marketplace.py, _service_name). */
export const getMarketplaceServiceName = (input: ModelServiceInput) => `marketplace-${toServiceName(input.name).replace(/_/g, '-')}`;

const getImage = (input: ModelServiceInput) => input.image.trim() || DEFAULT_MODEL_SERVICE.image;

/** The same image with another tag, such as the next version. A digest or a missing tag is replaced too. */
export const withImageTag = (image: string, tag: string) => {
    const name = image.trim().split('@')[0];
    const slash = name.lastIndexOf('/');
    const colon = name.lastIndexOf(':');
    return `${colon > slash ? name.slice(0, colon) : name}:${tag}`;
};

/**
 * The tag of the next version of an image: the minor version of the current tag one up, such as 1.2.3 to 1.3.0 or
 * v2.0 to v2.1.0. An image without a version tag gets 1.1.0.
 */
export const getNextVersionTag = (image: string) => {
    const name = image.trim().split('@')[0];
    const tag = name.lastIndexOf(':') > name.lastIndexOf('/') ? name.slice(name.lastIndexOf(':') + 1) : '';
    const version = /^(v?)(\d+)\.(\d+)(?:\.\d+)?$/.exec(tag);
    return version ? `${version[1]}${version[2]}.${Number(version[3]) + 1}.0` : '1.1.0';
};

/** chap-admin assumes compose.yml, so any other base file is named (marketplace.py, ComposeArg). */
const composeFileOption = (input: ModelServiceInput) =>
    input.base === 'checkout' ? '' : ` --compose-file ${COMPOSE_BASE_FILES[input.base]}`;

/** chap-admin writes the service, starts it, waits for it to register and adds one default configuration. */
export const getChapAdminInstall = (input: ModelServiceInput) =>
    `chap-admin install ${toServiceName(input.name)} --image ${getImage(input)} --accept-risk${composeFileOption(input)}`;

/** Moves a model installed with chap-admin to a new image, kept next to the old version. */
export const getChapAdminUpdate = (input: ModelServiceInput, image: string) =>
    `chap-admin update ${toServiceName(input.name)} --image ${image} --accept-risk${composeFileOption(input)}`;

/** The files of every docker compose command, in order. chap-admin keeps its services in compose.marketplace.yml. */
export const getComposeFiles = (input: ModelServiceInput, withChapAdmin: boolean) => [
    COMPOSE_BASE_FILES[input.base],
    ...(withChapAdmin || input.hasMarketplaceModels ? ['compose.marketplace.yml'] : []),
    // Listed last, so its settings win. Compose ignores it as soon as any file is named with -f.
    ...(withChapAdmin ? [] : ['compose.override.yml']),
];

/** A docker compose command for this deployment. */
export const getComposeCommand = (input: ModelServiceInput, withChapAdmin: boolean, command: string) =>
    `docker compose ${getComposeFiles(input, withChapAdmin).map(file => `-f ${file}`).join(' ')} ${command}`;

/** The commands that show the logs of Chap Core and of the model service. */
export const getLogCommands = (input: ModelServiceInput, withChapAdmin: boolean) => [
    getComposeCommand(input, withChapAdmin, 'logs chap'),
    getComposeCommand(input, withChapAdmin, `logs ${withChapAdmin ? getMarketplaceServiceName(input) : toServiceName(input.name)}`),
].join('\n');

/** The compose.override.yml that runs the model next to Chap Core and registers it there. */
export const getComposeOverride = (input: ModelServiceInput) => [
    'services:',
    `  ${toServiceName(input.name)}:`,
    `    image: ${getImage(input)}`,
    '    restart: unless-stopped',
    '    environment:',
    // $$ is how Compose writes a literal $.
    '      SERVICEKIT_ORCHESTRATOR_URL: http://chap:8000/v2/services/$$register',
    '      SERVICEKIT_REGISTRATION_KEY: ${SERVICEKIT_REGISTRATION_KEY:-}',
    '    depends_on:',
    '      chap:',
    '        condition: service_healthy',
].join('\n');

// The token is read from the shell, as chap-admin does, so it never ends up in a copied command.
const AUTHORIZATION = '-H "Authorization: Bearer $CHAP_API_TOKEN"';

const curl = (input: ModelServiceInput, rest: string) =>
    `curl ${input.tokenRequired ? `${AUTHORIZATION} ` : ''}${rest}`;

const post = (input: ModelServiceInput, path: string, body: string) => [
    `curl -X POST http://localhost:8000${path} \\`,
    ...(input.tokenRequired ? [`  ${AUTHORIZATION} \\`] : []),
    '  -H \'Content-Type: application/json\' \\',
    `  -d '${body}'`,
].join('\n');

/**
 * Lists the registered services, then stores the model template of one of them and returns it with its id. Storing is
 * needed for a new version, which the template listing leaves out until it has a configuration (Chap Core crud.py,
 * add_model_template_from_service; database.py, _make_live_template_version). A version already stored is returned as
 * it is.
 */
export const getRegistrationChecks = (input: ModelServiceInput) => [
    curl(input, 'http://localhost:8000/v2/services'),
    post(input, '/v1/crud/model-templates/from-service', '{"serviceId": "<service id>"}'),
].join('\n');

/** Adds a configuration with the defaults of every user option to a stored model template. */
export const getConfigurationRequest = (input: ModelServiceInput) =>
    post(input, '/v1/crud/configured-models', '{"name": "default", "modelTemplateId": <id>, "userOptionValues": {}}');
