import { describe, expect, it } from 'vitest';
import {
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
} from './modelService';

const checkout = { ...DEFAULT_MODEL_SERVICE, base: 'checkout' as const };

describe('model service setup', () => {
    it('turns any name into a name chap-admin accepts', () => {
        expect(toServiceName('  My Model (v2) ')).toBe('my_model_v2');
        expect(toServiceName('ewars_plus')).toBe('ewars_plus');
        expect(toServiceName('***')).toBe('my_model');
        expect(toServiceName('dengue-model')).toBe('dengue_model');
    });

    it('installs and updates a published image with chap-admin', () => {
        expect(getChapAdminInstall({ ...checkout, name: 'Dengue model', image: 'ghcr.io/my-org/my-model:v1.0.0' }))
            .toBe('chap-admin install dengue_model --image ghcr.io/my-org/my-model:v1.0.0 --accept-risk');
        expect(getChapAdminUpdate(checkout, 'ghcr.io/my-org/my-model:1.1.0'))
            .toBe('chap-admin update my_model --image ghcr.io/my-org/my-model:1.1.0 --accept-risk');
    });

    it('names the base file for chap-admin when it is not compose.yml', () => {
        expect(getChapAdminInstall(DEFAULT_MODEL_SERVICE))
            .toBe('chap-admin install my_model --image ghcr.io/my-org/my-model:1.0.0 --accept-risk --compose-file compose.ghcr.yml');
    });

    it('reads the logs of the service chap-admin wrote', () => {
        expect(getMarketplaceServiceName({ ...DEFAULT_MODEL_SERVICE, name: 'dengue_model' })).toBe('marketplace-dengue-model');
        expect(getLogCommands(DEFAULT_MODEL_SERVICE, true).split('\n')).toEqual([
            'docker compose -f compose.ghcr.yml -f compose.marketplace.yml logs chap',
            'docker compose -f compose.ghcr.yml -f compose.marketplace.yml logs marketplace-my-model',
        ]);
    });

    it('swaps the tag of an image', () => {
        expect(withImageTag('ghcr.io/my-org/my-model:1.0.0', '1.1.0')).toBe('ghcr.io/my-org/my-model:1.1.0');
        expect(getNextVersionTag('ghcr.io/my-org/my-model:1.2.3')).toBe('1.3.0');
        expect(getNextVersionTag('ghcr.io/my-org/my-model:v2.0')).toBe('v2.1.0');
        expect(getNextVersionTag('ghcr.io/my-org/my-model:latest')).toBe('1.1.0');
        expect(getNextVersionTag('localhost:5000/my-model')).toBe('1.1.0');
        expect(withImageTag('localhost:5000/my-model', '1.1.0')).toBe('localhost:5000/my-model:1.1.0');
        expect(withImageTag('ghcr.io/my-org/my-model@sha256:abc', '1.1.0')).toBe('ghcr.io/my-org/my-model:1.1.0');
    });

    it('registers the service with Chap Core through the Compose network', () => {
        const yaml = getComposeOverride(DEFAULT_MODEL_SERVICE);
        expect(yaml).toContain('  my_model:\n    image: ghcr.io/my-org/my-model:1.0.0');
        expect(yaml).toContain('SERVICEKIT_ORCHESTRATOR_URL: http://chap:8000/v2/services/$$register');
        expect(yaml).toContain('SERVICEKIT_REGISTRATION_KEY: ${SERVICEKIT_REGISTRATION_KEY:-}');
        expect(yaml).toContain('condition: service_healthy');
    });

    it('keeps compose.override.yml last and leaves out the marketplace file when there is none', () => {
        expect(getComposeCommand(DEFAULT_MODEL_SERVICE, false, 'up -d'))
            .toBe('docker compose -f compose.ghcr.yml -f compose.marketplace.yml -f compose.override.yml up -d');
        expect(getComposeCommand({ ...checkout, hasMarketplaceModels: false }, false, 'logs'))
            .toBe('docker compose -f compose.yml -f compose.override.yml logs');
    });

    it('sends the API token only when Chap Core requires one', () => {
        expect(getRegistrationChecks(DEFAULT_MODEL_SERVICE)).not.toContain('Authorization');
        const withToken = { ...DEFAULT_MODEL_SERVICE, tokenRequired: true };
        expect(getRegistrationChecks(withToken).split('\n')).toEqual([
            'curl -H "Authorization: Bearer $CHAP_API_TOKEN" http://localhost:8000/v2/services',
            'curl -X POST http://localhost:8000/v1/crud/model-templates/from-service \\',
            '  -H "Authorization: Bearer $CHAP_API_TOKEN" \\',
            '  -H \'Content-Type: application/json\' \\',
            '  -d \'{"serviceId": "<service id>"}\'',
        ]);
        expect(getConfigurationRequest(withToken)).toContain('  -H "Authorization: Bearer $CHAP_API_TOKEN" \\\n');
    });
});
