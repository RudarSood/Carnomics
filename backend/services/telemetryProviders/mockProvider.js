function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function randomBetween(min, max) {
    return min + Math.random() * (max - min);
}

function pickSignal() {
    const n = Math.random();
    if (n < 0.15) return 'Weak';
    if (n < 0.7) return 'Good';
    return 'Excellent';
}

function nextTelemetry(previous = {}) {
    const speed = clamp((previous.speedKmph ?? 0) + randomBetween(-12, 16), 0, 120);
    const odometerDelta = speed > 3 ? speed / 360 : randomBetween(0, 0.03);
    const odometer = clamp((previous.odometerKm ?? 10000) + odometerDelta, 0, 999999);
    const fuelOrBattery = clamp((previous.fuelOrBatteryPct ?? 90) - randomBetween(0.02, 0.2), 0, 100);
    const tempBase = speed > 40 ? 96 : 88;
    const engineTemp = clamp(tempBase + randomBetween(-6, 8), 70, 120);

    return {
        odometerKm: Number(odometer.toFixed(1)),
        speedKmph: Number(speed.toFixed(1)),
        fuelOrBatteryPct: Number(fuelOrBattery.toFixed(1)),
        engineTempC: Number(engineTemp.toFixed(1)),
        signal: pickSignal(),
        generatedAt: new Date()
    };
}

module.exports = { nextTelemetry };
