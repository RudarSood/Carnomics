/* eslint-disable no-undef */
'use strict';

// Dynamic API URL — works with localhost AND VS Code port forwarding tunnels
function getApiUrl() {
    const host = window.location.hostname;
    const protocol = window.location.protocol;

    // VS Code port forwarding: github.dev, devtunnels.ms, vscode-cdn.net tunnels
    // These URLs look like: https://xxx-8080.app.github.dev
    // Backend will be on port 5000, so swap 8080→5000 in the URL
    if (host.includes('github.dev') || host.includes('devtunnels.ms') || host.includes('gitpod.io')) {
        const backendHost = host.replace('-8080.', '-5000.').replace(':8080', ':5000');
        return `${protocol}//${backendHost}/api`;
    }

    // Running directly on localhost
    return 'http://localhost:5000/api';
}

const API_URL = getApiUrl();


// ============================================================
// AUTH HELPERS
// ============================================================
function getToken() { return localStorage.getItem('token'); }
function getUser()  { try { return JSON.parse(localStorage.getItem('user')) || {}; } catch { return {}; } }

function authHeader() {
  const t = getToken();
  return t ? { 'Authorization': `Bearer ${t}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
}

async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...authHeader(), ...(options.headers || {}) },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || `HTTP ${response.status}`);
  return data;
}

// ============================================================
// UI HELPERS
// ============================================================
function showModal(id) {
  const m = document.getElementById(id);
  if (m) { m.style.display = 'flex'; m.classList.add('open'); document.body.style.overflow = 'hidden'; }
}
function hideModal(id) {
  const m = document.getElementById(id);
  if (m) { m.style.display = 'none'; m.classList.remove('open'); document.body.style.overflow = ''; }
}

function setLoading(btnId, spinnerId, textId, loading) {
  const btn = document.getElementById(btnId);
  const spinner = document.getElementById(spinnerId);
  const text = document.getElementById(textId);
  if (!btn) return;
  btn.disabled = loading;
  if (spinner) spinner.style.display = loading ? 'inline-block' : 'none';
  if (text) text.style.opacity = loading ? '0.6' : '1';
}

function setFieldError(groupId, show) {
  const g = document.getElementById(groupId);
  if (g) g.classList.toggle('error', show);
}

// ============================================================
// DASHBOARD STATE
// ============================================================
function showDashboard() {
  const landing = document.getElementById('landing-page');
  const dash    = document.getElementById('dashboard');
  if (landing) landing.classList.add('hidden');
  if (dash)    dash.classList.remove('hidden');
  loadUserInfo();
  loadDashboardData();
}

function loadUserInfo() {
  const user = getUser();
  if (!user.name) return;
  const initial = user.name.charAt(0).toUpperCase();
  ['user-display-name', 'welcome-name', 'dropdown-name'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = id === 'welcome-name' ? user.name.split(' ')[0] : user.name;
  });
  ['dropdown-email'].forEach(id => {
    const el = document.getElementById(id);
    if (el && user.email) el.textContent = user.email;
  });
  const avatarEl = document.getElementById('user-avatar-text');
  if (avatarEl) avatarEl.textContent = initial;
}

async function loadDashboardData() {
  try {
    const data = await apiFetch('/cars');
    const cars = (data.success && data.data.length > 0) ? data.data : getFallbackCars();
    updateStatCards(cars);
    initCharts();
    if (typeof initScrollReveal === 'function') initScrollReveal();
  } catch (err) {
    console.warn('API unavailable, using fallback data:', err.message);
    const cars = getFallbackCars();
    updateStatCards(cars);
    initCharts();
  }
}

function getFallbackCars() {
  return [
    { brand:'Tata',          model:'Nexon EV',    mileage:312,  price:14.49, fuelType:'Electric' },
    { brand:'Maruti Suzuki', model:'Baleno',       mileage:22.4, price:6.61,  fuelType:'Petrol'   },
    { brand:'Mahindra',      model:'XUV700',       mileage:17.2, price:13.45, fuelType:'Diesel'   },
    { brand:'Hyundai',       model:'Creta',        mileage:16.8, price:10.84, fuelType:'Petrol'   },
    { brand:'Toyota',        model:'Innova Crysta',mileage:15.6, price:18.09, fuelType:'Diesel'   },
    { brand:'MG',            model:'ZS EV',        mileage:461,  price:22.58, fuelType:'Electric' },
  ];
}

function updateStatCards(cars) {
  const total = cars.length;
  const avgMileage = cars.reduce((s,c) => s + (Number(c.mileage)||0), 0) / (total || 1);
  const byBrand = cars.reduce((a,c) => { a[c.brand]=(a[c.brand]||0)+1; return a; }, {});
  const topBrand = Object.entries(byBrand).sort((a,b) => b[1]-a[1])[0]?.[0] || '—';
  const cheapest = cars.slice().sort((a,b) => (a.price||999)-(b.price||999))[0];
  const bestValue = cheapest ? `${cheapest.brand} ${cheapest.model}` : '—';

  const totalEl = document.getElementById('stat-total-cars');
  const mileEl  = document.getElementById('stat-avg-mileage');
  const brandEl = document.getElementById('stat-top-brand');
  const valEl   = document.getElementById('stat-best-value');

  if (totalEl) { totalEl.textContent = '0'; if (typeof animateCounter==='function') animateCounter(totalEl, total, ''); }
  if (mileEl)  mileEl.textContent  = avgMileage.toFixed(1) + ' km/l';
  if (brandEl) brandEl.textContent = topBrand;
  if (valEl)   valEl.textContent   = bestValue;
}

// ============================================================
// CHARTS
// ============================================================
function initCharts() {
  const chartDefaults = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#8888aa', font: { family: 'Inter' } } } }
  };

  // Market Trend Chart
  const trendCtx = document.getElementById('marketTrendChart');
  if (trendCtx && !trendCtx._chart) {
    trendCtx._chart = new Chart(trendCtx.getContext('2d'), {
      type: 'line',
      data: {
        labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul'],
        datasets: [
          { label:'SUV', data:[12,19,8,15,12,18,22], borderColor:'rgba(79,139,255,1)', backgroundColor:'rgba(79,139,255,0.08)', tension:0.4, fill:true, pointBackgroundColor:'rgba(79,139,255,1)', pointRadius:4 },
          { label:'EV',  data:[3,6,10,14,18,22,26],  borderColor:'rgba(168,85,247,1)', backgroundColor:'rgba(168,85,247,0.08)', tension:0.4, fill:true, pointBackgroundColor:'rgba(168,85,247,1)', pointRadius:4 },
          { label:'Hatchback', data:[20,18,16,22,19,24,21], borderColor:'rgba(34,197,94,1)', backgroundColor:'rgba(34,197,94,0.06)', tension:0.4, fill:true, pointBackgroundColor:'rgba(34,197,94,1)', pointRadius:4 },
        ]
      },
      options: { ...chartDefaults, scales: {
        y: { grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ color:'#8888aa' } },
        x: { grid:{ display:false }, ticks:{ color:'#8888aa' } }
      }}
    });
  }

  // Fuel Doughnut
  const fuelCtx = document.getElementById('fuelTypeChart');
  if (fuelCtx && !fuelCtx._chart) {
    fuelCtx._chart = new Chart(fuelCtx.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: ['Petrol','Diesel','Electric','CNG'],
        datasets: [{ data:[42,28,22,8],
          backgroundColor:['rgba(79,139,255,0.85)','rgba(245,158,11,0.85)','rgba(34,197,94,0.85)','rgba(56,189,248,0.85)'],
          borderWidth:0, hoverOffset:6
        }]
      },
      options: { ...chartDefaults, cutout:'72%',
        plugins: { ...chartDefaults.plugins, legend:{ position:'bottom', labels:{ color:'#8888aa', padding:16, font:{ family:'Inter' } } } }
      }
    });
  }
}

// ============================================================
// FORM VALIDATION
// ============================================================
function validateEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

function validateLoginForm() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-password').value;
  let ok = true;
  setFieldError('login-email-group',    !validateEmail(email)); if (!validateEmail(email)) ok = false;
  setFieldError('login-password-group', !pass);                 if (!pass) ok = false;
  return ok;
}

function validateSignupForm() {
  const name   = document.getElementById('signup-name').value.trim();
  const email  = document.getElementById('signup-email').value.trim();
  const pass   = document.getElementById('signup-password').value;
  const conf   = document.getElementById('signup-confirm-password').value;
  const terms  = document.getElementById('terms');
  let ok = true;
  setFieldError('signup-name-group',    !name);                         if (!name) ok = false;
  setFieldError('signup-email-group',   !validateEmail(email));         if (!validateEmail(email)) ok = false;
  setFieldError('signup-password-group', pass.length < 6);              if (pass.length < 6) ok = false;
  setFieldError('signup-confirm-group', pass !== conf);                 if (pass !== conf) ok = false;
  if (terms && !terms.checked) { Notify.warning('Terms Required', 'Please agree to our Terms and Privacy Policy.'); ok = false; }
  return ok;
}

// ============================================================
// AUTH HANDLERS
// ============================================================
async function handleLogin(e) {
  e.preventDefault();
  if (!validateLoginForm()) return;

  setLoading('login-submit-btn', 'login-spinner', 'login-btn-text', true);
  try {
    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const data = await apiFetch('/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user',  JSON.stringify(data.user));
    hideModal('login-modal');
    Notify.success('Welcome back!', `Good to see you, ${data.user.name.split(' ')[0]}!`);
    setTimeout(showDashboard, 400);
  } catch (err) {
    if (err.message.includes('Invalid credentials') || err.message.includes('not found')) {
      Notify.error('Login Failed', 'Incorrect email or password. Please try again.');
      setFieldError('login-password-group', true);
    } else if (err.message.includes('fetch') || err.message.includes('Failed')) {
      Notify.error('Connection Error', 'Cannot reach the server. Make sure the backend is running on port 5000.');
    } else {
      Notify.error('Login Failed', err.message);
    }
  } finally {
    setLoading('login-submit-btn', 'login-spinner', 'login-btn-text', false);
  }
}

async function handleSignup(e) {
  e.preventDefault();
  if (!validateSignupForm()) return;

  setLoading('signup-submit-btn', 'signup-spinner', 'signup-btn-text', true);
  try {
    const name     = document.getElementById('signup-name').value.trim();
    const email    = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const data = await apiFetch('/users/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user',  JSON.stringify(data.user));
    hideModal('signup-modal');
    Notify.success('Account Created! 🎉', `Welcome to Carnomics, ${data.user.name.split(' ')[0]}!`);
    setTimeout(showDashboard, 400);
  } catch (err) {
    if (err.message.toLowerCase().includes('duplicate') || err.message.toLowerCase().includes('already')) {
      Notify.error('Account Exists', 'This email is already registered. Please login instead.');
      setFieldError('signup-email-group', true);
    } else if (err.message.includes('fetch') || err.message.includes('Failed')) {
      Notify.error('Connection Error', 'Cannot reach the server. Make sure the backend is running on port 5000.');
    } else {
      Notify.error('Registration Failed', err.message);
    }
  } finally {
    setLoading('signup-submit-btn', 'signup-spinner', 'signup-btn-text', false);
  }
}

function handleLogout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  const dash    = document.getElementById('dashboard');
  const landing = document.getElementById('landing-page');
  if (dash)    dash.classList.add('hidden');
  if (landing) landing.classList.remove('hidden');
  Notify.info('Logged Out', 'You have been signed out successfully.');
}

// ============================================================
// SIDEBAR COLLAPSE
// ============================================================
function initSidebar() {
  const sidebar     = document.getElementById('sidebar');
  const mainContent = document.getElementById('main-content');
  const toggleBtn   = document.getElementById('sidebar-toggle');
  if (!sidebar || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    if (mainContent) mainContent.classList.toggle('expanded');
    const icon = toggleBtn.querySelector('i');
    if (icon) icon.className = sidebar.classList.contains('collapsed') ? 'fas fa-chevron-right' : 'fas fa-chevron-left';
  });
}

// ============================================================
// DROPDOWNS
// ============================================================
function initDropdowns() {
  const userBtn  = document.getElementById('user-btn');
  const dropdown = document.getElementById('profile-dropdown');
  const notifBtn = document.getElementById('notif-btn');

  if (userBtn && dropdown) {
    userBtn.addEventListener('click', e => {
      e.stopPropagation();
      dropdown.classList.toggle('show');
    });
  }

  if (notifBtn) {
    notifBtn.addEventListener('click', e => {
      e.stopPropagation();
      Notify.info('Notifications', 'You have 3 unread alerts. (Feature coming soon)');
      const badge = document.getElementById('notif-count');
      if (badge) badge.style.display = 'none';
    });
  }

  document.addEventListener('click', () => { if (dropdown) dropdown.classList.remove('show'); });
}

// ============================================================
// NAVBAR MOBILE MENU
// ============================================================
function initMobileMenu() {
  const toggle   = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  if (!toggle || !navLinks) return;
  toggle.addEventListener('click', () => navLinks.classList.toggle('mobile-open'));
}

// ============================================================
// LANDING PAGE BUTTONS
// ============================================================
function initLandingButtons() {
  const loginBtn    = document.getElementById('login-btn');
  const signupBtn   = document.getElementById('signup-btn');
  const getStarted  = document.getElementById('get-started-btn');
  const learnMore   = document.getElementById('learn-more-btn');
  const showSignup  = document.getElementById('show-signup');
  const showLogin   = document.getElementById('show-login');
  const closeLogin  = document.getElementById('close-login');
  const closeSignup = document.getElementById('close-signup');

  if (loginBtn)   loginBtn.addEventListener('click',   () => showModal('login-modal'));
  if (signupBtn)  signupBtn.addEventListener('click',  () => showModal('signup-modal'));
  if (getStarted) getStarted.addEventListener('click', () => showModal('login-modal'));
  if (learnMore)  learnMore.addEventListener('click',  () => document.getElementById('features')?.scrollIntoView({ behavior:'smooth' }));

  if (showSignup) showSignup.addEventListener('click', e => { e.preventDefault(); hideModal('login-modal');  showModal('signup-modal'); });
  if (showLogin)  showLogin.addEventListener('click',  e => { e.preventDefault(); hideModal('signup-modal'); showModal('login-modal');  });

  if (closeLogin)  closeLogin.addEventListener('click',  () => hideModal('login-modal'));
  if (closeSignup) closeSignup.addEventListener('click', () => hideModal('signup-modal'));

  // Close on backdrop click
  ['login-modal','signup-modal'].forEach(id => {
    const m = document.getElementById(id);
    if (m) m.addEventListener('click', e => { if (e.target === m) hideModal(id); });
  });
}

// ============================================================
// LOGOUT BUTTONS
// ============================================================
function initLogoutButtons() {
  ['logout-btn','dropdown-logout'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', e => { e.preventDefault(); handleLogout(); });
  });
}

// ============================================================
// GLOBAL SEARCH
// ============================================================
function initGlobalSearch() {
  const input = document.getElementById('global-search');
  if (!input) return;
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && input.value.trim()) {
      window.location.href = `car-database.html?q=${encodeURIComponent(input.value.trim())}`;
    }
  });
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Wire forms
  const loginForm  = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  if (loginForm)  loginForm.addEventListener('submit',  handleLogin);
  if (signupForm) signupForm.addEventListener('submit', handleSignup);

  initLandingButtons();
  initLogoutButtons();
  initSidebar();
  initDropdowns();
  initMobileMenu();
  initGlobalSearch();

  // Auto-show dashboard if already logged in
  if (getToken()) {
    showDashboard();
  } else {
    // Check URL
    const hash   = window.location.hash.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    if (hash === '#dashboard' || params.get('dashboard') === '1') {
      Notify.warning('Not Logged In', 'Please sign in to access the dashboard.');
      showModal('login-modal');
    }
  }
});