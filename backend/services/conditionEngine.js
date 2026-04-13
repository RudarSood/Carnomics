function evaluateVehicleCondition({ telemetry, reminders }) {
    const now = Date.now();
    const pendingReminders = (reminders || []).filter(r => r.status !== 'Done');
    const overdue = pendingReminders.filter(r => new Date(r.dueDate).getTime() < now);
    const dueSoon = pendingReminders.filter(r => {
        const dueMs = new Date(r.dueDate).getTime();
        return dueMs >= now && dueMs <= now + 7 * 24 * 60 * 60 * 1000;
    });

    const temp = telemetry?.engineTempC ?? 0;
    const fuelOrBattery = telemetry?.fuelOrBatteryPct ?? 100;

    if (overdue.length > 0 || temp >= 110 || fuelOrBattery <= 10) {
        return { status: 'Critical', reason: overdue.length ? 'Overdue reminders' : 'Telemetry threshold exceeded' };
    }
    if (dueSoon.length > 0 || temp >= 100 || fuelOrBattery <= 20) {
        return { status: 'Needs Service', reason: dueSoon.length ? 'Reminder due soon' : 'Warning telemetry range' };
    }
    return { status: 'Good', reason: 'No immediate issue detected' };
}

module.exports = { evaluateVehicleCondition };
