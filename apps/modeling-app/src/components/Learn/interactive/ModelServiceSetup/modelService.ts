/** What an administrator tells the setup about their own model service. */
export type ModelServiceInput = {
    /** The Compose service name. */
    name: string;
    /** Run a published image, or build from a local folder. */
    source: 'image' | 'folder';
    image: string;
    folder: string;
    /** Models were installed with chap-admin, so compose.marketplace.yml exists and must stay in every command. */
    hasMarketplaceModels: boolean;
};

export const DEFAULT_MODEL_SERVICE: ModelServiceInput = {
    name: 'my-model',
    source: 'image',
    image: 'ghcr.io/my-org/my-model:v1.0.0',
    folder: '../my-model',
    hasMarketplaceModels: true,
};

/** A Compose service name: lower case letters, digits, dashes and underscores. */
export const toServiceName = (name: string) =>
    name.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^[-_]+|[-_]+$/g, '') || DEFAULT_MODEL_SERVICE.name;

/** The compose.override.yml that runs the model next to Chap Core and registers it there. */
export const getComposeOverride = (input: ModelServiceInput) => {
    const source = input.source === 'image'
        ? `    image: ${input.image.trim() || DEFAULT_MODEL_SERVICE.image}`
        : `    build:\n      context: ${input.folder.trim() || DEFAULT_MODEL_SERVICE.folder}`;
    return [
        'services:',
        `  ${toServiceName(input.name)}:`,
        source,
        '    restart: unless-stopped',
        '    environment:',
        // $$ is how Compose writes a literal $.
        '      SERVICEKIT_ORCHESTRATOR_URL: http://chap:8000/v2/services/$$register',
        '      SERVICEKIT_REGISTRATION_KEY: ${SERVICEKIT_REGISTRATION_KEY:-}',
        '    depends_on:',
        '      chap:',
        '        condition: service_healthy',
    ].join('\n');
};

/** A docker compose command for this deployment, with compose.override.yml last so its settings win. */
export const getComposeCommand = (input: ModelServiceInput, command: string) => {
    const files = ['compose.yml', ...(input.hasMarketplaceModels ? ['compose.marketplace.yml'] : []), 'compose.override.yml'];
    return `docker compose ${files.map(file => `-f ${file}`).join(' ')} ${command}`;
};

/** The commands that start the service, or rebuild and restart it after a change in a local folder. */
export const getStartCommands = (input: ModelServiceInput) => input.source === 'image'
    ? getComposeCommand(input, 'up -d')
    : [`build ${toServiceName(input.name)}`, `up -d ${toServiceName(input.name)}`].map(command => getComposeCommand(input, command)).join('\n');

/** chap-admin writes and starts the service itself, for a published image. */
export const getChapAdminInstall = (input: ModelServiceInput) =>
    `chap-admin install ${toServiceName(input.name)} --image ${input.image.trim() || DEFAULT_MODEL_SERVICE.image} --accept-risk`;
