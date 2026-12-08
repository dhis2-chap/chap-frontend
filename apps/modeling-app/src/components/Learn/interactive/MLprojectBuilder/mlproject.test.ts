import { describe, expect, it } from 'vitest';
import { DEFAULT_MLPROJECT, getMLproject, parseCovariates, toYamlString } from './mlproject';

describe('MLproject builder', () => {
    it('writes the file of the guide, with a version and a description', () => {
        expect(getMLproject(DEFAULT_MLPROJECT, 'r')).toBe([
            'name: my_model',
            'version: 1.0.0',
            '',
            'meta_data:',
            '  display_name: My dengue model',
            '  description: Poisson regression from rainfall and temperature.',
            '  author: Jane Doe',
            '  author_assessed_status: red',
            '',
            'supported_period_type: month',
            '',
            'required_covariates:',
            '  - rainfall',
            '  - mean_temperature',
            '',
            'entry_points:',
            '  train:',
            '    parameters:',
            '      train_data: str',
            '      model: str',
            '    command: "Rscript train.R {train_data} {model}"',
            '  predict:',
            '    parameters:',
            '      model: str',
            '      historic_data: str',
            '      future_data: str',
            '      out_file: str',
            '    command: "Rscript predict.R {model} {historic_data} {future_data} {out_file}"',
        ].join('\n'));
    });

    it('runs the Python scripts and records their packages with uv', () => {
        const file = getMLproject({ ...DEFAULT_MLPROJECT, recordPackages: true }, 'python');
        expect(file).toContain('uv_env: pyproject.toml');
        expect(file).toContain('command: "python train.py {train_data} {model}"');
        expect(getMLproject({ ...DEFAULT_MLPROJECT, recordPackages: true }, 'r')).toContain('renv_env: renv.lock');
    });

    it('adds a user option, its tuning range and the config file the scripts read it from', () => {
        const file = getMLproject({ ...DEFAULT_MLPROJECT, withOption: true, optionName: 'N lags', tuneLow: 8, tuneHigh: 2 }, 'python');
        expect(file).toContain([
            'user_options:',
            '  n_lags:',
            '    type: integer',
            '    default: 3',
            '    description: How many past periods of cases the model reads',
            '',
            'hpo_search_space:',
            '  n_lags:',
            '    low: 2',
            '    high: 8',
            '    type: int',
        ].join('\n'));
        expect(file).toContain('      model_config: str\n    command: "python train.py {train_data} {model} {model_config}"');
        expect(file).toContain('command: "python predict.py {model} {historic_data} {future_data} {out_file} {model_config}"');
        expect(getMLproject({ ...DEFAULT_MLPROJECT, withOption: true, tuneOption: false }, 'r')).not.toContain('hpo_search_space');
    });

    it('leaves out empty details and quotes values YAML would read as something else', () => {
        const file = getMLproject({ ...DEFAULT_MLPROJECT, author: ' ', version: '2.0', requiredCovariates: '' }, 'r');
        expect(file).not.toContain('author:');
        expect(file).toContain('version: "2.0"');
        expect(file).not.toContain('required_covariates');
        expect(toYamlString('Dengue: a model')).toBe('"Dengue: a model"');
        expect(toYamlString('yes')).toBe('"yes"');
        expect(toYamlString('1.1.0')).toBe('1.1.0');
    });

    it('reads covariates separated by commas or spaces, once each', () => {
        expect(parseCovariates(' rainfall,mean_temperature  rainfall ')).toEqual(['rainfall', 'mean_temperature']);
    });
});
