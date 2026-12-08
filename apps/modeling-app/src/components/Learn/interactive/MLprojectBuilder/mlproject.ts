/*
 * Writes an MLproject file from a few answers. The keys are the ones chapkit reads (chapkit src/chapkit/cli/mlproject.py,
 * parse_mlproject and build_ml_service_info) and Chap Core accepts (chap_core/external/model_configuration.py,
 * ModelTemplateConfigV2, which forbids unknown top-level keys).
 */

export type MLprojectLanguage = 'r' | 'python';

/** supported_period_type: chapkit and Chap Core accept week, month or any. */
export type MLprojectPeriodType = 'month' | 'week' | 'any';

/** meta_data.author_assessed_status, from not for use (gray) to validated (green). */
export type MaturityStatus = 'gray' | 'red' | 'orange' | 'yellow' | 'green';

export const MATURITY_STATUSES: MaturityStatus[] = ['gray', 'red', 'orange', 'yellow', 'green'];

export type MLprojectInput = {
    name: string;
    version: string;
    displayName: string;
    description: string;
    author: string;
    status: MaturityStatus;
    periodType: MLprojectPeriodType;
    /** Column names, separated by commas. */
    requiredCovariates: string;
    /** Adds renv_env or uv_env, once the packages are recorded. */
    recordPackages: boolean;
    /** One whole-number setting users can change. */
    withOption: boolean;
    optionName: string;
    optionDescription: string;
    optionDefault: number;
    /** Lists the setting under hpo_search_space, so Chap can tune it between tuneLow and tuneHigh. */
    tuneOption: boolean;
    tuneLow: number;
    tuneHigh: number;
};

export const DEFAULT_MLPROJECT: MLprojectInput = {
    name: 'my_model',
    version: '1.0.0',
    displayName: 'My dengue model',
    description: 'Poisson regression from rainfall and temperature.',
    author: 'Jane Doe',
    status: 'red',
    periodType: 'month',
    requiredCovariates: 'rainfall, mean_temperature',
    recordPackages: false,
    withOption: false,
    optionName: 'n_lags',
    optionDescription: 'How many past periods of cases the model reads',
    optionDefault: 3,
    tuneOption: true,
    tuneLow: 1,
    tuneHigh: 6,
};

const LANGUAGE = {
    r: { run: 'Rscript', extension: 'R', environment: 'renv_env: renv.lock' },
    python: { run: 'python', extension: 'py', environment: 'uv_env: pyproject.toml' },
} as const;

/** Lower case letters, digits and underscores, so the name works as an id and as a key. */
export const toIdentifier = (value: string, fallback: string) =>
    value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || fallback;

const YAML_PLAIN = /^\w[\w .,()/-]*$/;
const YAML_OTHER_TYPE = /^(true|false|yes|no|on|off|null|[-+]?[\d_]+(\.[\d_]*)?([eE][-+]?\d+)?|[-+]?\.\d+|0[xob]\w*)$/i;

/** A YAML string value. Anything that could read as a number, a boolean or null, or break the line, is quoted. */
export const toYamlString = (value: string) => {
    const text = value.trim();
    return YAML_PLAIN.test(text) && !YAML_OTHER_TYPE.test(text) ? text : JSON.stringify(text);
};

const toWholeNumber = (value: number, fallback: number) => (Number.isFinite(value) ? Math.round(value) : fallback);

export const parseCovariates = (value: string) =>
    [...new Set(value.split(/[,\s]+/).map(name => name.trim()).filter(Boolean))];

const entryPoint = (
    name: 'train' | 'predict',
    language: MLprojectLanguage,
    parameters: string[],
) => {
    const { run, extension } = LANGUAGE[language];
    return [
        `  ${name}:`,
        '    parameters:',
        ...parameters.map(parameter => `      ${parameter}: str`),
        `    command: "${run} ${name}.${extension} ${parameters.map(parameter => `{${parameter}}`).join(' ')}"`,
    ];
};

/** The user option and, if Chap may tune it, its range. */
const getOptionLines = (input: MLprojectInput) => {
    const option = toIdentifier(input.optionName, DEFAULT_MLPROJECT.optionName);
    const [low, high] = [toWholeNumber(input.tuneLow, DEFAULT_MLPROJECT.tuneLow), toWholeNumber(input.tuneHigh, DEFAULT_MLPROJECT.tuneHigh)]
        .sort((a, b) => a - b);
    const lines = [
        'user_options:',
        `  ${option}:`,
        '    type: integer',
        `    default: ${toWholeNumber(input.optionDefault, DEFAULT_MLPROJECT.optionDefault)}`,
        ...(input.optionDescription.trim() ? [`    description: ${toYamlString(input.optionDescription)}`] : []),
        '',
    ];
    if (!input.tuneOption) return lines;
    return [...lines, 'hpo_search_space:', `  ${option}:`, `    low: ${low}`, `    high: ${high}`, '    type: int', ''];
};

/** The MLproject file for the answers, in the language of the scripts. */
export const getMLproject = (input: MLprojectInput, language: MLprojectLanguage): string => {
    const covariates = parseCovariates(input.requiredCovariates);
    // The scripts read the chosen option values from the file Chap passes as {model_config}.
    const config = input.withOption ? ['model_config'] : [];
    const metaData = [
        ['display_name', input.displayName],
        ['description', input.description],
        ['author', input.author],
    ].filter(([, value]) => value.trim());

    const optionLines = input.withOption ? getOptionLines(input) : [];

    const lines = [
        `name: ${toIdentifier(input.name, DEFAULT_MLPROJECT.name)}`,
        `version: ${toYamlString(input.version.trim() || DEFAULT_MLPROJECT.version)}`,
        '',
        'meta_data:',
        ...metaData.map(([key, value]) => `  ${key}: ${toYamlString(value)}`),
        `  author_assessed_status: ${input.status}`,
        '',
        `supported_period_type: ${input.periodType}`,
        '',
        ...(covariates.length
            ? ['required_covariates:', ...covariates.map(name => `  - ${toYamlString(name)}`), '']
            : []),
        ...(input.recordPackages ? [LANGUAGE[language].environment, ''] : []),
        ...optionLines,
        'entry_points:',
        ...entryPoint('train', language, ['train_data', 'model', ...config]),
        ...entryPoint('predict', language, ['model', 'historic_data', 'future_data', 'out_file', ...config]),
    ];
    return lines.join('\n');
};
