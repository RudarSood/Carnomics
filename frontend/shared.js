/**
 * Carnomics Shared Navigation & Auth
 * Include this in every dashboard page.
 * It injects sidebar, topbar, toast container and handles auth.
 */

// ── Config ───────────────────────────────────────────────────
const API_BASE = (() => {
    const h = window.location.hostname;
    // Production: When hosted on carnomics.online or Cloudflare Pages
    if (h.includes('carnomics.online') || h.includes('pages.dev')) {
        // NOTE: Replace 'carnomics-api' below with your actual Render service name if it differs!
        return 'https://carnomics-api.onrender.com/api';
    }
    // Local development (Codespaces, DevTunnels)
    if (h.includes('github.dev') || h.includes('devtunnels.ms')) {
        return window.location.protocol + '//' + h.replace('-8080.', '-5000.').replace(':8080', ':5000') + '/api';
    }
    // Local development (localhost)
    return 'http://localhost:5000/api';
})();
const ACCENT_STORAGE_KEY = 'carnomics_accent_color';

function applyAccentColor(color) {
    if (!color) return;
    document.documentElement.style.setProperty('--primary', color);
}

function applySavedAccentColor() {
    const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
    if (saved) applyAccentColor(saved);
}

applySavedAccentColor();

// ── Auth ─────────────────────────────────────────────────────
// Checks sessionStorage first (no Remember Me), then localStorage (Remember Me)
function getToken()  { return sessionStorage.getItem('token') || localStorage.getItem('token'); }
function getUser()   { try { return JSON.parse(sessionStorage.getItem('user') || localStorage.getItem('user')) || {}; } catch { return {}; } }
function authHeader(){ const t=getToken(); return t?{'Authorization':'Bearer '+t,'Content-Type':'application/json'}:{'Content-Type':'application/json'}; }

async function apiFetch(path, opts={}) {
    const res = await fetch(API_BASE + path, { ...opts, headers: { ...authHeader(), ...(opts.headers||{}) } });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'HTTP '+res.status);
    return data;
}

function requireAuth() {
    if (!getToken()) { window.location.href = 'index.html'; return false; }
    return true;
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    window.location.href = 'index.html';
}

// ── Toast ─────────────────────────────────────────────────────
window.Notify = (function(){
    const ICONS = { success:'fa-circle-check', error:'fa-circle-xmark', warning:'fa-triangle-exclamation', info:'fa-circle-info' };
    let container;
    function getC(){ if(!container){ container=document.getElementById('toast-container'); if(!container){ container=document.createElement('div'); container.id='toast-container'; document.body.appendChild(container); }} return container; }
    function show(type,title,msg,dur=4500){
        const c=getC(), t=document.createElement('div');
        t.className='toast '+type; t.style.setProperty('--toast-duration',dur+'ms');
        t.innerHTML=`<i class="fa-solid ${ICONS[type]} toast-icon"></i><div class="toast-body"><div class="toast-title">${title}</div>${msg?`<div class="toast-message">${msg}</div>`:''}</div><button class="toast-close"><i class="fa-solid fa-xmark"></i></button><div class="toast-progress"></div>`;
        c.appendChild(t);
        const close=()=>{ t.style.animation='toastOut 0.35s ease forwards'; setTimeout(()=>t.remove(),340); };
        t.querySelector('.toast-close').addEventListener('click',close);
        setTimeout(close,dur);
    }
    return { success:(a,b,d)=>show('success',a,b,d), error:(a,b,d)=>show('error',a,b,d), warning:(a,b,d)=>show('warning',a,b,d), info:(a,b,d)=>show('info',a,b,d) };
})();

// ── Navigation HTML ───────────────────────────────────────────
const NAV_ITEMS = [
    { group: 'Main' },
    { href: 'index.html',           icon: 'fa-house',         label: 'Dashboard',       id: 'dashboard' },
    { href: 'car-database.html',    icon: 'fa-database',      label: 'Car Database',    id: 'car-database' },
    { href: 'car-comparison.html',  icon: 'fa-scale-balanced',label: 'Comparison',      id: 'comparison' },
    { href: 'my-garage.html',       icon: 'fa-warehouse',     label: 'My Garage',       id: 'garage' },
    { group: 'Tools' },
    { href: 'analysis-tools.html',  icon: 'fa-chart-line',    label: 'Analytics',       id: 'analytics' },
    { href: 'service-tracker.html', icon: 'fa-screwdriver-wrench', label: 'Service Tracker', id: 'service' },
    { group: 'Account' },
    { href: 'settings.html',        icon: 'fa-gear',          label: 'Settings',        id: 'settings' },
];

function escapeAttr(s) {
    if (s == null) return '';
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function escapeHtml(s) {
    if (s == null) return '';
    const d = document.createElement('div');
    d.textContent = String(s);
    return d.innerHTML;
}

function formatNotifTime(iso) {
    try {
        const d = new Date(iso);
        const now = new Date();
        if (Number.isNaN(d.getTime())) return '';
        const diffH = (now - d) / 36e5;
        if (diffH < 24 && now.toDateString() === d.toDateString()) {
            return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        }
        return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
    } catch { return ''; }
}

function navAvatarMarkup(user) {
    const initial = (user.name || 'U').charAt(0).toUpperCase();
    const av = user.profile && user.profile.avatar;
    if (av && typeof av === 'string' && av.startsWith('data:image/')) {
        return `<div class="user-avatar" id="nav-avatar"><img src="${escapeAttr(av)}" alt="" class="avatar-img"></div>`;
    }
    return `<div class="user-avatar" id="nav-avatar">${initial}</div>`;
}

function sbAvatarMarkup(user) {
    const initial = (user.name || 'U').charAt(0).toUpperCase();
    const av = user.profile && user.profile.avatar;
    if (av && typeof av === 'string' && av.startsWith('data:image/')) {
        return `<div class="sb-avatar"><img src="${escapeAttr(av)}" alt="" class="avatar-img"></div>`;
    }
    return `<div class="sb-avatar">${initial}</div>`;
}

function buildSidebar(activePage) {
    const user = getUser();

    let navHtml = '';
    for (const item of NAV_ITEMS) {
        if (item.group) {
            navHtml += `<div class="sidebar-section-label">${item.group}</div>`;
        } else {
            const active = item.id === activePage ? ' active' : '';
            navHtml += `<a href="${item.href}" class="sidebar-link${active}" data-tooltip="${item.label}"><i class="fas ${item.icon}"></i><span>${item.label}</span></a>`;
        }
    }

    const sidebarHtml = `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-header">
        <div class="logo-icon"><img src="assets/carnomics-logo.png" alt="Carnomics logo" class="brand-logo-img"></div>
        <h2>Carnomics</h2>
        <button class="sidebar-toggle-btn" id="sidebar-toggle"><i class="fas fa-chevron-left"></i></button>
      </div>
      <div class="sidebar-menu">${navHtml}</div>
      <div class="sidebar-footer">
        <div class="sidebar-user">
          ${sbAvatarMarkup(user)}
          <div class="sb-info">
            <div class="sb-name">${user.name||'User'}</div>
            <div class="sb-email">${user.email||''}</div>
          </div>
        </div>
        <button onclick="logout()" class="sidebar-link" style="border:none;background:none;width:100%;cursor:pointer;color:var(--danger);" data-tooltip="Logout">
          <i class="fas fa-sign-out-alt"></i><span>Logout</span>
        </button>
      </div>
    </aside>`;

    const topbarHtml = `
    <div class="top-bar" id="top-bar">
      <button class="mobile-menu-btn" id="mobile-menu-btn"><i class="fas fa-bars"></i></button>
      <div class="search-bar">
        <i class="fas fa-search"></i>
        <input type="text" placeholder="Search cars, brands..." id="global-search">
      </div>
      <div class="top-bar-right">
        <div class="notif-wrap">
          <button type="button" class="notif-btn" id="notif-btn" title="Notifications">
            <i class="fas fa-bell"></i>
            <span class="notif-badge" id="notif-badge" style="display:none">0</span>
          </button>
          <div class="notif-dropdown" id="notif-dropdown">
            <div class="notif-dropdown-head">
              <span>Notifications</span>
              <button type="button" class="notif-mark-read" id="notif-mark-read">Mark all read</button>
            </div>
            <div class="notif-dropdown-body" id="notif-list"></div>
          </div>
        </div>
        <div class="user-btn" id="user-btn">
          ${navAvatarMarkup(user)}
          <span id="nav-username">${(user.name||'User').split(' ')[0]}</span>
          <i class="fas fa-chevron-down" style="font-size:.65rem;color:var(--text-muted)"></i>
          <div class="dropdown-menu" id="profile-dropdown">
            <div style="padding:10px 14px 8px;border-bottom:1px solid var(--card-border);margin-bottom:6px">
              <div id="nav-dropdown-name" style="font-weight:700;font-size:.9rem">${user.name||'User'}</div>
              <div id="nav-dropdown-email" style="font-size:.75rem;color:var(--text-muted)">${user.email||''}</div>
            </div>
            <a href="settings.html" class="dropdown-item"><i class="fas fa-gear"></i> Settings</a>
            <div class="dropdown-divider"></div>
            <a href="#" class="dropdown-item danger" onclick="logout()"><i class="fas fa-sign-out-alt"></i> Logout</a>
          </div>
        </div>
      </div>
    </div>`;

    const overlay = `<div class="sidebar-overlay" id="sidebar-overlay"></div>`;
    return { sidebarHtml, topbarHtml, overlay };
}

function initSharedNav(activePage) {
    if (!requireAuth()) return;

    const { sidebarHtml, topbarHtml, overlay } = buildSidebar(activePage);
    const wrapper = document.getElementById('app-wrapper');
    if (!wrapper) return;

    wrapper.insertAdjacentHTML('afterbegin', overlay + sidebarHtml);
    const mc = wrapper.querySelector('.main-content');
    if (mc) mc.insertAdjacentHTML('afterbegin', topbarHtml);

    // Sidebar collapse
    const sidebar  = document.getElementById('sidebar');
    const toggleBtn= document.getElementById('sidebar-toggle');
    const mobileBtn= document.getElementById('mobile-menu-btn');
    const sOverlay = document.getElementById('sidebar-overlay');

    toggleBtn?.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        wrapper.classList.toggle('sidebar-collapsed');
        const ic = toggleBtn.querySelector('i');
        if(ic) ic.className = sidebar.classList.contains('collapsed') ? 'fas fa-chevron-right' : 'fas fa-chevron-left';
    });

    mobileBtn?.addEventListener('click', () => {
        sidebar.classList.add('mobile-open');
        sOverlay.classList.add('show');
    });
    sOverlay?.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        sOverlay.classList.remove('show');
    });

    // User dropdown
    const userBtn  = document.getElementById('user-btn');
    const dropdown = document.getElementById('profile-dropdown');
    const notifDropdown = document.getElementById('notif-dropdown');
    const notifBtn = document.getElementById('notif-btn');

    userBtn?.addEventListener('click', e => {
        e.stopPropagation();
        notifDropdown?.classList.remove('show');
        dropdown?.classList.toggle('show');
    });

    notifBtn?.addEventListener('click', e => {
        e.stopPropagation();
        dropdown?.classList.remove('show');
        notifDropdown?.classList.toggle('show');
        if (notifDropdown?.classList.contains('show')) loadNotificationsPanel();
    });

    document.getElementById('notif-mark-read')?.addEventListener('click', async e => {
        e.stopPropagation();
        try {
            await apiFetch('/users/notifications/read', { method: 'PATCH', body: JSON.stringify({ all: true }) });
            await loadNotificationsPanel();
            await updateNotifBadge();
        } catch (err) {
            Notify.error('Notifications', err.message || 'Could not update');
        }
    });

    document.addEventListener('click', () => {
        dropdown?.classList.remove('show');
        notifDropdown?.classList.remove('show');
    });

    updateNotifBadge();

    notifDropdown?.addEventListener('click', e => e.stopPropagation());

    // Global search
    document.getElementById('global-search')?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target.value.trim())
            window.location.href = 'car-database.html?q=' + encodeURIComponent(e.target.value.trim());
    });

    // Scroll reveal
    initScrollReveal();
}

async function updateNotifBadge() {
    const badge = document.getElementById('notif-badge');
    if (!badge) return;
    try {
        const res = await apiFetch('/users/notifications');
        const n = res.unreadCount ?? 0;
        if (n > 0) {
            badge.style.display = 'flex';
            badge.textContent = n > 99 ? '99+' : String(n);
        } else {
            badge.style.display = 'none';
        }
    } catch {
        badge.style.display = 'none';
    }
}

async function loadNotificationsPanel() {
    const list = document.getElementById('notif-list');
    if (!list) return;
    list.innerHTML = '<div class="notif-loading">Loading…</div>';
    try {
        const res = await apiFetch('/users/notifications');
        const items = res.data || [];
        const badge = document.getElementById('notif-badge');
        const n = res.unreadCount ?? 0;
        if (badge) {
            if (n > 0) {
                badge.style.display = 'flex';
                badge.textContent = n > 99 ? '99+' : String(n);
            } else {
                badge.style.display = 'none';
            }
        }
        if (!items.length) {
            list.innerHTML = '<div class="notif-empty">No notifications yet</div>';
            return;
        }
        list.innerHTML = items.map(item => {
            const link = item.link
                ? `<a href="${escapeAttr(item.link)}" class="notif-item-link">Open</a>`
                : '';
            const unread = item.read ? '' : ' notif-item--unread';
            return `
            <div class="notif-item${unread}">
              <div class="notif-item-title">${escapeHtml(item.title)}</div>
              <div class="notif-item-msg">${escapeHtml(item.message)}</div>
              <div class="notif-item-meta">
                <span class="notif-item-time">${escapeHtml(formatNotifTime(item.createdAt))}</span>
                ${link}
              </div>
            </div>`;
        }).join('');
    } catch {
        list.innerHTML = '<div class="notif-empty">Could not load notifications</div>';
    }
}

function refreshUserInUI() {
    const user = getUser();
    const initial = (user.name || 'U').charAt(0).toUpperCase();
    const av = user.profile && user.profile.avatar;

    const nav = document.getElementById('nav-avatar');
    if (nav) {
        if (av && av.startsWith('data:image/')) {
            nav.innerHTML = `<img src="${escapeAttr(av)}" alt="" class="avatar-img">`;
        } else {
            nav.textContent = initial;
        }
    }
    const nu = document.getElementById('nav-username');
    if (nu) nu.textContent = (user.name || 'User').split(' ')[0];

    const sb = document.querySelector('.sidebar-user .sb-avatar');
    if (sb) {
        if (av && av.startsWith('data:image/')) {
            sb.innerHTML = `<img src="${escapeAttr(av)}" alt="" class="avatar-img">`;
        } else {
            sb.textContent = initial;
        }
    }
    const sbName = document.querySelector('.sidebar-user .sb-name');
    if (sbName) sbName.textContent = user.name || 'User';
    const sbEmail = document.querySelector('.sidebar-user .sb-email');
    if (sbEmail) sbEmail.textContent = user.email || '';

    const pbig = document.getElementById('profile-big-avatar');
    if (pbig) {
        pbig.classList.remove('big-avatar--img');
        if (av && av.startsWith('data:image/')) {
            pbig.classList.add('big-avatar--img');
            pbig.innerHTML = `<img src="${escapeAttr(av)}" alt="">`;
        } else {
            pbig.textContent = initial;
        }
    }
    const pName = document.getElementById('profile-display-name');
    if (pName) pName.textContent = user.name || '—';
    const pEmail = document.getElementById('profile-display-email');
    if (pEmail) pEmail.textContent = user.email || '—';
    const ndn = document.getElementById('nav-dropdown-name');
    if (ndn) ndn.textContent = user.name || 'User';
    const nde = document.getElementById('nav-dropdown-email');
    if (nde) nde.textContent = user.email || '';
}

window.refreshUserInUI = refreshUserInUI;
window.updateNotifBadge = updateNotifBadge;

// ── Scroll reveal ─────────────────────────────────────────────
function initScrollReveal() {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    if (!els.length) return;
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.1 });
    els.forEach(el => obs.observe(el));
}

// ── Number counter ───────────────────────────────────────────
function animateCounter(el, target, suffix='', dur=1400) {
    const start = performance.now();
    const update = t => {
        const p = Math.min((t-start)/dur, 1);
        const v = Math.round(target * (1-Math.pow(1-p,3)));
        el.textContent = v.toLocaleString('en-IN') + suffix;
        if(p<1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
}

function initCounters() {
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if(e.isIntersecting){
                animateCounter(e.target, +e.target.dataset.count, e.target.dataset.suffix||'');
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-count]').forEach(el => obs.observe(el));
}

// ── Spinner ───────────────────────────────────────────────────
function showPageLoader() {
    const d = document.createElement('div');
    d.id = 'page-loader';
    d.innerHTML = `<div class="big-spinner"></div><p>Loading...</p>`;
    d.style.cssText = 'position:fixed;inset:0;background:var(--bg);z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;';
    document.body.appendChild(d);
}
function hidePageLoader() { document.getElementById('page-loader')?.remove(); }

// ── Format helpers ────────────────────────────────────────────
function formatPrice(p) { return p ? '₹' + p.toFixed(2) + 'L' : '—'; }
function fuelBadge(f) {
    const m = { Electric:'#22c55e', Petrol:'#4f8bff', Diesel:'#f59e0b', Hybrid:'#a855f7', CNG:'#38bdf8' };
    return `<span style="background:${(m[f]||'#888')}22;color:${m[f]||'#888'};border:1px solid ${(m[f]||'#888')}44;padding:2px 10px;border-radius:50px;font-size:.72rem;font-weight:700">${f||'—'}</span>`;
}

// ── Car image system — fetches real photos from Wikipedia API ──
const MANAGED_IMAGE_BASE = API_BASE.replace('/api', '') + '/api/managed-car-image/';

// Maps "Brand Model" → Wikipedia article title for thumbnail lookup
const WIKI_ARTICLE_MAP = {
    'Tata Nexon EV Max':          'Tata_Nexon',
    'Tata Punch EV':              'Tata_Punch',
    'Maruti Suzuki Baleno':       'Suzuki_Baleno',
    'Maruti Suzuki Grand Vitara': 'Suzuki_Grand_Vitara',
    'Mahindra XUV700':            'Mahindra_XUV700',
    'Hyundai Creta':              'Hyundai_Creta',
    'Toyota Innova Hycross':      'Toyota_Innova_Hycross',
    'MG ZS EV':                   'MG_ZS',
    'Kia Seltos':                 'Kia_Seltos',
    'Honda City':                 'Honda_City',
    'Skoda Slavia':               'Škoda_Slavia',
    'Volkswagen Taigun':          'Volkswagen_Taigun',
};
// Local curated images for specific cars
const LOCAL_CAR_IMAGES = {
    'tata nexon ev max': MANAGED_IMAGE_BASE + 'nexon-ev-max',
    'tata punch ev': MANAGED_IMAGE_BASE + 'punch-ev',
    'maruti suzuki baleno': MANAGED_IMAGE_BASE + 'baleno',
    'maruti suzuki grand vitara': MANAGED_IMAGE_BASE + 'grand-vitara',
    'mahindra xuv700': MANAGED_IMAGE_BASE + 'xuv700',
    'toyota innova hycross': MANAGED_IMAGE_BASE + 'hycross',
    'hyundai creta': MANAGED_IMAGE_BASE + 'creta',
    'mg zs ev': MANAGED_IMAGE_BASE + 'zs-ev',
    'kia seltos': MANAGED_IMAGE_BASE + 'seltos',
    'honda city': MANAGED_IMAGE_BASE + 'city',
    'skoda slavia': MANAGED_IMAGE_BASE + 'slavia',
    'volkswagen taigun': MANAGED_IMAGE_BASE + 'taigun',
};
const LOCAL_MODEL_KEYWORDS = {
    'nexon ev max': MANAGED_IMAGE_BASE + 'nexon-ev-max',
    'punch ev': MANAGED_IMAGE_BASE + 'punch-ev',
    'baleno': MANAGED_IMAGE_BASE + 'baleno',
    'xuv700': MANAGED_IMAGE_BASE + 'xuv700',
    'grand vitara': MANAGED_IMAGE_BASE + 'grand-vitara',
    'hycross': MANAGED_IMAGE_BASE + 'hycross',
    'creta': MANAGED_IMAGE_BASE + 'creta',
    'zs ev': MANAGED_IMAGE_BASE + 'zs-ev',
    'seltos': MANAGED_IMAGE_BASE + 'seltos',
    'city': MANAGED_IMAGE_BASE + 'city',
    'slavia': MANAGED_IMAGE_BASE + 'slavia',
    'taigun': MANAGED_IMAGE_BASE + 'taigun',
};

function normalizeCarKey(value) {
    return (value || '').toString().trim().toLowerCase().replace(/\s+/g, ' ');
}

function shouldPreferManagedImage(car) {
    const modelKey = normalizeCarKey(car?.model);
    return modelKey.includes('nexon ev max')
        || modelKey.includes('baleno')
        || modelKey.includes('xuv700')
        || modelKey.includes('hycross')
        || modelKey.includes('creta')
        || modelKey.includes('zs ev')
        || modelKey.includes('slavia')
        || modelKey.includes('grand vitara')
        || modelKey.includes('seltos')
        || modelKey.includes('city')
        || modelKey.includes('taigun')
        || modelKey.includes('punch ev');
}

function getLocalCarImage(brand, model) {
    const fullKey = normalizeCarKey(`${brand || ''} ${model || ''}`);
    if (LOCAL_CAR_IMAGES[fullKey]) return LOCAL_CAR_IMAGES[fullKey];

    const modelKey = normalizeCarKey(model);
    for (const [keyword, imagePath] of Object.entries(LOCAL_MODEL_KEYWORDS)) {
        if (modelKey.includes(keyword)) return imagePath;
    }
    return '';
}

function normalizeProvidedImageUrl(image) {
    if (!image || typeof image !== 'string') return '';
    const trimmed = image.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (trimmed.startsWith('data:')) return trimmed;
    if (trimmed.startsWith('blob:')) return trimmed;
    // Treat local assets paths as invalid unless bundled in frontend.
    // This prevents broken DB image URLs from overriding reliable wiki/local fallbacks.
    if (trimmed.startsWith('/assets/')) return '';
    if (trimmed.startsWith('assets/')) return '';
    return '';
}

function resolveCarImage(car) {
    if (shouldPreferManagedImage(car)) {
        return getCarImage(car?.brand, car?.model);
    }
    const provided = normalizeProvidedImageUrl(car?.image);
    if (provided) return provided;
    return getCarImage(car?.brand, car?.model);
}

function hasProvidedCarImage(car) {
    if (shouldPreferManagedImage(car)) return false;
    return !!normalizeProvidedImageUrl(car?.image);
}

async function fetchResolvedCarImage(car) {
    if (shouldPreferManagedImage(car)) {
        return fetchCarImage(car?.brand, car?.model);
    }
    const provided = normalizeProvidedImageUrl(car?.image);
    if (provided) return provided;
    return fetchCarImage(car?.brand, car?.model);
}
// Extra model keywords → wiki article (for user-added cars)
const WIKI_MODEL_MAP = {
    'Nexon':        'Tata_Nexon',
    'Punch':        'Tata_Punch',
    'Baleno':       'Suzuki_Baleno',
    'Grand Vitara': 'Suzuki_Grand_Vitara',
    'XUV700':       'Mahindra_XUV700',
    'Creta':        'Hyundai_Creta',
    'Innova':       'Toyota_Innova',
    'ZS EV':        'MG_ZS',
    'Seltos':       'Kia_Seltos',
    'City':         'Honda_City',
    'Slavia':       'Škoda_Slavia',
    'Taigun':       'Volkswagen_Taigun',
    'Swift':        'Suzuki_Swift',
    'Scorpio':      'Mahindra_Scorpio',
    'Brezza':       'Maruti_Suzuki_Brezza',
    'Safari':       'Tata_Safari_(2021)',
    'Harrier':      'Tata_Harrier',
    'Venue':        'Hyundai_Venue',
    'i20':          'Hyundai_i20',
    'Sonet':        'Kia_Sonet',
    'EV6':          'Kia_EV6',
    'Virtus':       'Volkswagen_Virtus',
    'Fortuner':     'Toyota_Fortuner',
    'Hector':       'MG_Hector',
    'Thar':         'Mahindra_Thar',
    'Altroz':       'Tata_Altroz',
};

// In-memory cache for fetched image URLs
const _wikiImageCache = {};

// Generate a placeholder SVG as a data URI with car brand/model text
function _carPlaceholder(brand, model) {
    const label = (model || brand || 'Car').substring(0, 20);
    const hue = Math.abs([...label].reduce((h, c) => h + c.charCodeAt(0), 0) % 360);
    return `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="hsl(${hue},40%,12%)"/>
        <stop offset="100%" stop-color="hsl(${hue},50%,8%)"/>
        </linearGradient></defs>
        <rect width="640" height="360" fill="url(#g)"/>
        <text x="320" y="155" text-anchor="middle" font-family="Arial,sans-serif" font-size="52" fill="hsl(${hue},70%,65%)" opacity="0.7">🚗</text>
        <text x="320" y="210" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" font-weight="bold" fill="hsl(${hue},60%,75%)">${label}</text>
        <text x="320" y="235" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="hsl(${hue},30%,50%)">${brand||''}</text>
        </svg>`
    )}`;
}

// Synchronous: returns a cached URL or placeholder immediately
function getCarImage(brand, model) {
    const fullKey = ((brand || '') + ' ' + (model || '')).trim();
    const localImage = getLocalCarImage(brand, model);
    if (localImage) return localImage;
    // Return cached Wikipedia image if available
    if (_wikiImageCache[fullKey]) return _wikiImageCache[fullKey];
    // Return placeholder (real image will load async and update via fetchCarImage)
    return _carPlaceholder(brand, model);
}

// Async: fetches real image from Wikipedia and updates cache + DOM
async function fetchCarImage(brand, model) {
    const fullKey = ((brand || '') + ' ' + (model || '')).trim();
    const localImage = getLocalCarImage(brand, model);
    if (localImage) {
        _wikiImageCache[fullKey] = localImage;
        return localImage;
    }
    if (_wikiImageCache[fullKey]) return _wikiImageCache[fullKey];

    // Find the Wikipedia article title for this car
    let wikiTitle = WIKI_ARTICLE_MAP[fullKey];
    if (!wikiTitle) {
        for (const [keyword, title] of Object.entries(WIKI_MODEL_MAP)) {
            if (model && model.toLowerCase().includes(keyword.toLowerCase())) {
                wikiTitle = title;
                break;
            }
        }
    }
    if (!wikiTitle) {
        // Generic search: try "Brand_Model" as article title
        wikiTitle = fullKey.replace(/\s+/g, '_');
    }

    try {
        const resp = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiTitle)}`);
        if (resp.ok) {
            const data = await resp.json();
            const imgUrl = data.thumbnail?.source || data.originalimage?.source;
            if (imgUrl) {
                // Get a larger version by requesting 800px width
                const largeUrl = imgUrl.replace(/\/\d+px-/, '/800px-');
                // Route through our backend proxy to bypass ORB/CORS
                const proxyUrl = API_BASE.replace('/api', '') + '/api/image-proxy?url=' + encodeURIComponent(largeUrl);
                _wikiImageCache[fullKey] = proxyUrl;
                return proxyUrl;
            }
        }
    } catch (e) {
        console.warn('Wiki image fetch failed for', fullKey, e);
    }

    // Cache so we don't retry failed lookups
    _wikiImageCache[fullKey] = _carPlaceholder(brand, model);
    return _wikiImageCache[fullKey];
}

// Preload images for an array of cars (call this after loading car data)
async function preloadCarImages(cars) {
    const promises = cars.map(async (car) => {
        const url = await fetchCarImage(car.brand, car.model);
        // Update all img elements that match this car
        document.querySelectorAll(`img[data-car-key="${car.brand} ${car.model}"]`).forEach(img => {
            if (url && !url.startsWith('data:')) img.src = url;
        });
    });
    await Promise.allSettled(promises);
}

// Legacy compat — some pages reference CAR_IMAGES.default
const CAR_IMAGES = { default: _carPlaceholder('', 'Car') };


