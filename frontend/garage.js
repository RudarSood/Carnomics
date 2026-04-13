let garageVehicles = [];
let selectedVehicleId = null;
let stream = null;
let poller = null;

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

function openAddModal() {
    const modal = document.getElementById('add-vehicle-modal');
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
}

function closeAddModal() {
    const modal = document.getElementById('add-vehicle-modal');
    modal.classList.add('hidden');
    modal.style.display = 'none';
}

function renderStats() {
    setText('g-total', garageVehicles.length);
    const attention = garageVehicles.filter(v => v.condition && v.condition.status !== 'Good').length;
    const reminders = garageVehicles.reduce((sum, v) => sum + (v.dueReminders || 0), 0);
    setText('g-attn', attention);
    setText('g-rem', reminders);
}

function renderVehicleList() {
    const list = document.getElementById('vehicle-list');
    if (!garageVehicles.length) {
        list.innerHTML = '<div class="empty-state" style="padding:24px"><i class="fas fa-car-side"></i><h3>No vehicles yet</h3><p>Add your first car to begin tracking.</p></div>';
        return;
    }
    list.innerHTML = garageVehicles.map(v => {
        const active = selectedVehicleId === v._id ? ' active' : '';
        const conditionClass = v.condition?.status === 'Critical' ? 'status-critical'
            : v.condition?.status === 'Needs Service' ? 'status-needs' : 'status-good';
        return `<div class="vehicle-item${active}" data-id="${v._id}">
            <div class="vehicle-item-inner">
                <div class="vehicle-item-text">
                    <div class="vehicle-item-title">${v.nickname}</div>
                    <div class="vehicle-item-sub">${v.make} ${v.model} • ${v.plateNumber}</div>
                </div>
                <span class="status-badge ${conditionClass}">${v.condition?.status || 'Good'}</span>
            </div>
        </div>`;
    }).join('');

    list.querySelectorAll('.vehicle-item').forEach(item => {
        item.addEventListener('click', () => {
            selectedVehicleId = item.dataset.id;
            renderVehicleList();
            renderVehicleDetails();
        });
    });
}

function renderVehicleDetails() {
    const empty = document.getElementById('detail-empty');
    const content = document.getElementById('detail-content');
    const vehicle = garageVehicles.find(v => v._id === selectedVehicleId);
    if (!vehicle) {
        empty.classList.remove('hidden');
        content.classList.add('hidden');
        return;
    }

    empty.classList.add('hidden');
    content.classList.remove('hidden');

    setText('d-title', vehicle.nickname);
    setText('d-sub', `${vehicle.make} ${vehicle.model} • ${vehicle.year} • ${vehicle.plateNumber}`);

    const statusEl = document.getElementById('d-status');
    const status = vehicle.condition?.status || 'Good';
    statusEl.textContent = status;
    statusEl.className = 'status-badge ' + (
        status === 'Critical' ? 'status-critical' : status === 'Needs Service' ? 'status-needs' : 'status-good'
    );

    const t = vehicle.latestTelemetry || {};
    setText('t-odo', `${t.odometerKm ?? '--'} km`);
    setText('t-speed', `${t.speedKmph ?? '--'} km/h`);
    setText('t-fuel', `${t.fuelOrBatteryPct ?? '--'}%`);
    setText('t-temp', `${t.engineTempC ?? '--'}°C`);

    loadReminders();
}

async function loadVehicles() {
    const resp = await apiFetch('/garage/vehicles');
    garageVehicles = resp.data || [];
    if (!selectedVehicleId && garageVehicles.length) selectedVehicleId = garageVehicles[0]._id;
    if (selectedVehicleId && !garageVehicles.some(v => v._id === selectedVehicleId)) {
        selectedVehicleId = garageVehicles.length ? garageVehicles[0]._id : null;
    }
    renderStats();
    renderVehicleList();
    renderVehicleDetails();
}

async function loadReminders() {
    const vehicle = garageVehicles.find(v => v._id === selectedVehicleId);
    const list = document.getElementById('rem-list');
    if (!vehicle) {
        list.innerHTML = '';
        return;
    }
    const resp = await apiFetch(`/garage/vehicles/${vehicle._id}/reminders`);
    const reminders = resp.data || [];
    if (!reminders.length) {
        list.innerHTML = '<div style="font-size:.84rem;color:var(--text-muted);padding:8px 0">No reminders yet</div>';
        return;
    }
    list.innerHTML = reminders.map(r => `
        <div class="rem-item">
          <div class="rem-item-body">
            <div class="rem-type">${r.reminderType}</div>
            <div class="rem-due">Due ${new Date(r.dueDate).toLocaleDateString('en-IN')}</div>
          </div>
          <div class="rem-item-actions">
            <button class="btn-icon" title="Mark done" data-done="${r._id}"><i class="fas fa-check"></i></button>
            <button class="btn-icon" title="Delete" data-del="${r._id}"><i class="fas fa-trash"></i></button>
          </div>
        </div>
    `).join('');

    list.querySelectorAll('[data-done]').forEach(btn => btn.addEventListener('click', async () => {
        await apiFetch(`/garage/reminders/${btn.dataset.done}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: 'Done' })
        });
        await loadVehicles();
    }));
    list.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', async () => {
        await apiFetch(`/garage/reminders/${btn.dataset.del}`, { method: 'DELETE' });
        await loadVehicles();
    }));
}

function upsertTelemetry(vehicleId, telemetry) {
    const idx = garageVehicles.findIndex(v => v._id === vehicleId);
    if (idx === -1) return;
    garageVehicles[idx].latestTelemetry = telemetry;
    renderVehicleDetails();
}

function startSSE() {
    const token = getToken();
    if (!token) return false;
    const base = API_BASE.replace('/api', '');
    stream = new EventSource(`${base}/api/garage/stream?token=${encodeURIComponent(token)}`);
    stream.addEventListener('telemetry', ev => {
        try {
            const payload = JSON.parse(ev.data);
            upsertTelemetry(payload.vehicleId, payload.telemetry);
        } catch (_) {}
    });
    stream.onerror = () => {
        stream?.close();
        stream = null;
        if (!poller) {
            poller = setInterval(async () => {
                try { await loadVehicles(); } catch (_) {}
            }, 15000);
        }
    };
    return true;
}

async function onAddVehicle(e) {
    e.preventDefault();
    const body = {
        nickname: document.getElementById('v-nickname').value.trim(),
        plateNumber: document.getElementById('v-plate').value.trim().toUpperCase(),
        make: document.getElementById('v-make').value.trim(),
        model: document.getElementById('v-model').value.trim(),
        year: Number(document.getElementById('v-year').value)
    };
    await apiFetch('/garage/vehicles', { method: 'POST', body: JSON.stringify(body) });
    document.getElementById('vehicle-form').reset();
    closeAddModal();
    Notify.success('Vehicle Added', `${body.nickname} added to your garage`);
    await loadVehicles();
}

async function onAddReminder(e) {
    e.preventDefault();
    const vehicle = garageVehicles.find(v => v._id === selectedVehicleId);
    if (!vehicle) return;
    const type = document.getElementById('rem-type').value.trim();
    const dueDate = document.getElementById('rem-date').value;
    await apiFetch(`/garage/vehicles/${vehicle._id}/reminders`, {
        method: 'POST',
        body: JSON.stringify({ reminderType: type, dueDate })
    });
    document.getElementById('rem-form').reset();
    await loadVehicles();
}

document.addEventListener('DOMContentLoaded', async () => {
    initSharedNav('garage');
    const params = new URLSearchParams(window.location.search);
    const openAddFromQuery = params.get('add') === '1' || params.get('add') === 'true';

    document.getElementById('btn-open-add').addEventListener('click', openAddModal);
    document.getElementById('close-add-modal').addEventListener('click', closeAddModal);
    document.getElementById('add-vehicle-modal').addEventListener('click', e => {
        if (e.target === e.currentTarget) closeAddModal();
    });
    document.getElementById('vehicle-form').addEventListener('submit', onAddVehicle);
    document.getElementById('rem-form').addEventListener('submit', onAddReminder);

    try {
        await loadVehicles();
        if (!startSSE() && !poller) {
            poller = setInterval(loadVehicles, 15000);
        }
    } catch (err) {
        Notify.error('Garage Load Failed', err.message || 'Unable to load garage');
    }

    if (openAddFromQuery) {
        openAddModal();
        window.history.replaceState({}, '', window.location.pathname);
    }
});
