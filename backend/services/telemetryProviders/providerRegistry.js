const mockProvider = require('./mockProvider');

let activeProvider = mockProvider;

function setTelemetryProvider(provider) {
    if (!provider || typeof provider.nextTelemetry !== 'function') {
        throw new Error('Telemetry provider must expose nextTelemetry(previous)');
    }
    activeProvider = provider;
}

function getTelemetryProvider() {
    return activeProvider;
}

module.exports = { setTelemetryProvider, getTelemetryProvider };
