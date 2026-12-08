import { describe, expect, it } from 'vitest';
import { DEFAULT_MODEL_SERVICE, getChapAdminInstall, getComposeCommand, getComposeOverride, getStartCommands, toServiceName } from './modelService';

describe('model service setup', () => {
    it('turns any name into a Compose service name', () => {
        expect(toServiceName('  My Model (v2) ')).toBe('my-model-v2');
        expect(toServiceName('ewars_plus')).toBe('ewars_plus');
        expect(toServiceName('***')).toBe('my-model');
    });

    it('registers the service with Chap Core through the Compose network', () => {
        const yaml = getComposeOverride(DEFAULT_MODEL_SERVICE);
        expect(yaml).toContain('  my-model:\n    image: ghcr.io/my-org/my-model:v1.0.0');
        expect(yaml).toContain('SERVICEKIT_ORCHESTRATOR_URL: http://chap:8000/v2/services/$$register');
        expect(yaml).toContain('SERVICEKIT_REGISTRATION_KEY: ${SERVICEKIT_REGISTRATION_KEY:-}');
        expect(yaml).toContain('condition: service_healthy');
    });

    it('builds from a local folder when asked', () => {
        const input = { ...DEFAULT_MODEL_SERVICE, source: 'folder' as const, folder: '../dengue-model' };
        expect(getComposeOverride(input)).toContain('    build:\n      context: ../dengue-model');
        expect(getStartCommands(input).split('\n')).toEqual([
            'docker compose -f compose.yml -f compose.marketplace.yml -f compose.override.yml build my-model',
            'docker compose -f compose.yml -f compose.marketplace.yml -f compose.override.yml up -d my-model',
        ]);
    });

    it('keeps compose.override.yml last and leaves out the marketplace file when there is none', () => {
        const input = { ...DEFAULT_MODEL_SERVICE, hasMarketplaceModels: false };
        expect(getComposeCommand(input, 'logs')).toBe('docker compose -f compose.yml -f compose.override.yml logs');
    });

    it('installs a published image with chap-admin', () => {
        expect(getChapAdminInstall({ ...DEFAULT_MODEL_SERVICE, name: 'Dengue model' }))
            .toBe('chap-admin install dengue-model --image ghcr.io/my-org/my-model:v1.0.0 --accept-risk');
    });
});
