// ============================================
// UNIFIED VENDING DASHBOARD - MAIN APP
// ============================================

let currentUser = null;
let currentRole = 'admin';
let charts = {};
let currentCustomerData = null;
let currentCustomerPassword = '';
let currentAdminSession = { email: '', password: '' };
let liveRefreshTimer = null;
const CUSTOM_LOGO_KEY = 'customLogo';
const SETTINGS_KEY = 'dashboardSettings';

function syncAdminSessionGlobal() {
    window.currentAdminSession = { ...currentAdminSession };
}

syncAdminSessionGlobal();

const DEMO_CUSTOMERS = [
    { customer_number: 'CUS001', full_name: 'Ahmed Khan',    email: 'ahmed@demo.com', phone: '0300-1111111', password: 'Ahmed@123', height: 175, weight: 72, gender: 'male',   total_visits: 2 },
    { customer_number: 'CUS002', full_name: 'Sara Ali',      email: 'sara@demo.com',  phone: '0321-2222222', password: 'Sara@456',  height: 163, weight: 58, gender: 'female', total_visits: 5 },
    { customer_number: 'CUS003', full_name: 'Bilal Mahmood', email: 'bilal@demo.com', phone: '0333-3333333', password: 'Bilal@789', height: 180, weight: 80, gender: 'male',   total_visits: 1 }
];

const DEMO_TRANSACTIONS = [
    { customer_number: 'CUS001', customer_name: 'Ahmed Khan',    product_name: 'Protein Shake',  amount: 150, machine_id: 'VM-001' },
    { customer_number: 'CUS001', customer_name: 'Ahmed Khan',    product_name: 'Apple Juice',    amount: 80,  machine_id: 'VM-002' },
    { customer_number: 'CUS002', customer_name: 'Sara Ali',      product_name: 'Energy Bar',     amount: 120, machine_id: 'VM-001' },
    { customer_number: 'CUS002', customer_name: 'Sara Ali',      product_name: 'Mineral Water',  amount: 50,  machine_id: 'VM-001' },
    { customer_number: 'CUS002', customer_name: 'Sara Ali',      product_name: 'Protein Shake',  amount: 150, machine_id: 'VM-003' },
    { customer_number: 'CUS002', customer_name: 'Sara Ali',      product_name: 'Green Tea',      amount: 70,  machine_id: 'VM-002' },
    { customer_number: 'CUS002', customer_name: 'Sara Ali',      product_name: 'Nuts Pack',      amount: 200, machine_id: 'VM-001' },
    { customer_number: 'CUS003', customer_name: 'Bilal Mahmood', product_name: 'Mineral Water',  amount: 50,  machine_id: 'VM-002' }
];

function getCustomerNumber(record) {
    return record?.customer_number || record?.customer_id || record?.customerId || '';
}

function getCustomerName(record) {
    return record?.full_name || record?.name || getCustomerNumber(record) || 'Customer';
}

function normalizeCustomerRecord(record) {
    if (!record) return null;
    const customerNumber = getCustomerNumber(record);
    return {
        ...record,
        customer_number: customerNumber,
        full_name: getCustomerName(record)
    };
}

async function apiJson(path, options = {}) {
    const response = await fetch(path, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.ok === false) {
        throw new Error(payload.message || `Request failed (${response.status})`);
    }
    return payload;
}

async function findCustomerInSupabase(customerId) {
    if (!_sb) return null;

    try {
        const byNumber = await _sb.from('customers').select('*').eq('customer_number', customerId).maybeSingle();
        if (!byNumber.error && byNumber.data) return normalizeCustomerRecord(byNumber.data);
    } catch (e) {}

    try {
        const byId = await _sb.from('customers').select('*').eq('customer_id', customerId).maybeSingle();
        if (!byId.error && byId.data) return normalizeCustomerRecord(byId.data);
    } catch (e) {}

    return null;
}

async function insertCustomerToSupabase(customerData) {
    if (!_sb) return false;

    const normalized = normalizeCustomerRecord(customerData);
    try {
        const fullInsert = await _sb.from('customers').insert([normalized]);
        if (!fullInsert.error) return true;
    } catch (e) {}

    try {
        const minimal = {
            customer_id: normalized.customer_number,
            password: normalized.password || ''
        };
        const minimalInsert = await _sb.from('customers').insert([minimal]);
        if (!minimalInsert.error) return true;
    } catch (e) {}

    // Final fallback: schemas that require numeric "id" without default value.
    try {
        let nextId = 1;
        const idProbe = await _sb.from('customers').select('id').order('id', { ascending: false }).limit(1);
        if (!idProbe.error && idProbe.data && idProbe.data.length > 0) {
            nextId = Number(idProbe.data[0].id || 0) + 1;
        }

        const withId = {
            id: nextId,
            customer_id: normalized.customer_number,
            password: normalized.password || ''
        };
        const withIdInsert = await _sb.from('customers').insert([withId]);
        return !withIdInsert.error;
    } catch (e) {}

    return false;
}

function saveSettings() {
    const s = {
        fullName:     (document.getElementById('settingsFullName')?.value   || '').trim(),
        email:        (document.getElementById('settingsEmail')?.value       || '').trim(),
        phone:        (document.getElementById('settingsPhone')?.value       || '').trim(),
        department:   (document.getElementById('settingsDepartment')?.value  || '').trim(),
        theme:        document.querySelector('input[name="theme"]:checked')?.value || 'dark',
        notifEmail:   document.getElementById('notifEmail')?.checked   ?? true,
        notifMachine: document.getElementById('notifMachine')?.checked ?? true,
        notifWeekly:  document.getElementById('notifWeekly')?.checked  ?? false
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    alert('✅ Settings saved! Changes will persist across sessions.');
}

function startLiveRefresh() {
    if (liveRefreshTimer) clearInterval(liveRefreshTimer);

    liveRefreshTimer = setInterval(async () => {
        const activePage = document.querySelector('.page.active')?.id || '';

        if (currentRole === 'admin') {
            if (typeof loadDashboardData === 'function') loadDashboardData();
            if (activePage === 'admin-users') {
                await loadAdminUsersTable();
            }
            return;
        }

        if (currentRole === 'user' && currentUser) {
            await loadCustomerProfile(currentUser);
            if (activePage === 'customer-orders') {
                await loadCustomerOrders();
            }
            if (activePage === 'customer-health') {
                loadCustomerHealth();
            }
        }
    }, 10000);
}

function stopLiveRefresh() {
    if (liveRefreshTimer) {
        clearInterval(liveRefreshTimer);
        liveRefreshTimer = null;
    }
}

function loadSettings() {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return;
    try {
        const s = JSON.parse(raw);
        const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined && v !== '') el.value = v; };
        setVal('settingsFullName',   s.fullName);
        setVal('settingsEmail',      s.email);
        setVal('settingsPhone',      s.phone);
        setVal('settingsDepartment', s.department);
        const themeEl = document.querySelector(`input[name="theme"][value="${s.theme || 'dark'}"]`);
        if (themeEl) themeEl.checked = true;
        const setChk = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.checked = v; };
        setChk('notifEmail',   s.notifEmail);
        setChk('notifMachine', s.notifMachine);
        setChk('notifWeekly',  s.notifWeekly);
    } catch(e) { console.warn('loadSettings error', e); }
}

function applyLogoToAll(logoSrc) {
    if (!logoSrc) return;

    const logoMain = document.getElementById('logoMain');
    const logoSidebar = document.getElementById('logoSidebar');

    if (logoMain) logoMain.src = logoSrc;
    if (logoSidebar) logoSidebar.src = logoSrc;
}

async function restoreCustomLogo() {
    try {
        const payload = await apiJson('/api/public/settings');
        const logoPath = payload?.settings?.logo_path || '';
        if (logoPath) {
            applyLogoToAll(logoPath);
            localStorage.setItem(CUSTOM_LOGO_KEY, logoPath);
            return;
        }
    } catch (e) {
        // ignore and fall back to local cache
    }

    const savedLogo = localStorage.getItem(CUSTOM_LOGO_KEY);
    if (savedLogo) applyLogoToAll(savedLogo);
}

// ============================================
// LOGIN FUNCTIONALITY
// ============================================

let customerCounter = 1; // For generating customer IDs

// Wait for DOM to load before attaching event listeners
document.addEventListener('DOMContentLoaded', function() {
    restoreCustomLogo();
    loadSettings();
    ensureDemoDataOnLoad();

    // Role selection handler
    document.querySelectorAll('input[name="role"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const adminForm = document.getElementById('adminLoginForm');
            const customerForm = document.getElementById('customerLoginOptions');

            if (this.value === 'admin') {
                adminForm.classList.remove('hidden');
                customerForm.classList.add('hidden');
            } else {
                adminForm.classList.add('hidden');
                customerForm.classList.remove('hidden');
            }
        });
    });

    // Customer type selection handler
    document.querySelectorAll('input[name="customerType"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const existingForm = document.getElementById('existingCustomerForm');
            const newForm = document.getElementById('newCustomerForm');

            if (this.value === 'existing') {
                existingForm.classList.remove('hidden');
                newForm.classList.add('hidden');
            } else {
                existingForm.classList.add('hidden');
                newForm.classList.remove('hidden');
            }
        });
    });

    // Admin login form handler
    document.getElementById('loginForm').addEventListener('submit', async function(e) {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email) || !password) {
            alert('Please enter a valid email and password');
            return;
        }

        try {
            await apiJson('/api/auth/admin-login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });
        } catch (err) {
            alert(err.message || 'Invalid admin credentials');
            return;
        }

        currentUser = email;
        currentRole = 'admin';
        currentAdminSession = { email, password };
        syncAdminSessionGlobal();
        currentCustomerPassword = '';
        initSupabase();

        // Set avatar and greeting
        setUserAvatar(currentUser);
        const userGreeting = document.getElementById('userGreeting');
        if (userGreeting) userGreeting.textContent = currentUser.split('@')[0];

        // Hide login, show dashboard
        document.getElementById('loginModal').classList.remove('active');
        document.getElementById('dashboard').classList.remove('hidden');

        // Update UI
        updateDashboardForRole(currentRole);
        initializeCharts();

        // Show home page
        showPage('home');
        if (typeof loadDashboardData === 'function') loadDashboardData();
        startLiveRefresh();

        this.reset();
    });

    document.getElementById('existingCustomerLoginForm').addEventListener('submit', async function(e) {
        e.preventDefault();

        const customerId = document.getElementById('customerId').value.trim().toUpperCase();
        const password   = document.getElementById('customerLoginPassword').value.trim();

        if (!customerId || !password) {
            alert('Please enter your Customer Number and Password.');
            return;
        }

        const submitBtn = this.querySelector('button[type="submit"]');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Checking...'; }

        let customerName = customerId;
        try {
            const loginResult = await apiJson('/api/auth/customer-login', {
                method: 'POST',
                body: JSON.stringify({ customer_number: customerId, password })
            });
            const customerData = normalizeCustomerRecord(loginResult.customer || {});
            customerName = customerData?.full_name || customerId;
            currentCustomerData = customerData;
            localStorage.setItem(`customer_${customerId}`, JSON.stringify({ ...customerData, password }));
        } catch (err) {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Login'; }
            alert(err.message || 'Customer login failed. Please check Customer Number and Password.');
            return;
        }

        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Login'; }

        currentUser = customerId;
        currentRole = 'user';
        currentCustomerPassword = password;
        currentAdminSession = { email: '', password: '' };
        syncAdminSessionGlobal();
        _sb = null;

        setUserAvatar(customerName || customerId);
        const userGreeting = document.getElementById('userGreeting');
        if (userGreeting) userGreeting.textContent = `${customerName} (${customerId})`;

        document.getElementById('loginModal').classList.remove('active');
        document.getElementById('dashboard').classList.remove('hidden');

        updateDashboardForRole(currentRole);
        initializeCharts();
        showPage('home');
        startLiveRefresh();

        this.reset();
    });

    // New customer registration form handler
    document.getElementById('newCustomerRegistrationForm').addEventListener('submit', async function(e) {
        e.preventDefault();

        const name     = document.getElementById('customerName')?.value.trim();
        const phone    = document.getElementById('customerPhone')?.value.trim();
        const password = document.getElementById('customerPassword')?.value.trim();
        const height   = document.getElementById('customerHeight').value;
        const weight   = document.getElementById('customerWeight').value;
        const gender   = document.getElementById('customerGender').value;
        const email    = document.getElementById('customerEmail').value.trim();

        if (!name || !phone || !password) {
            alert('Please fill in Full Name, Phone Number, and Password.');
            return;
        }
        if (password.length < 6) {
            alert('Password must be at least 6 characters.');
            return;
        }

        const submitBtn = this.querySelector('button[type="submit"]');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Creating...'; }

        let customerData;
        try {
            const registration = await apiJson('/api/auth/customer-register', {
                method: 'POST',
                body: JSON.stringify({
                    full_name: name,
                    phone,
                    password,
                    email: email || null,
                    height: height ? parseInt(height) : null,
                    weight: weight ? parseInt(weight) : null,
                    gender: gender || null
                })
            });
            customerData = normalizeCustomerRecord(registration.customer || {});
        } catch (err) {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Create Account & Login'; }
            alert(err.message || 'Registration failed. Please try again.');
            return;
        }

        const customerId = getCustomerNumber(customerData);
        customerCounter++;
        localStorage.setItem(`customer_${customerId}`, JSON.stringify({ ...customerData, password }));

        currentUser = customerId;
        currentRole = 'user';
        currentCustomerPassword = password;
        currentAdminSession = { email: '', password: '' };
        syncAdminSessionGlobal();
        _sb = null;

        setUserAvatar(email || customerId);
        const userGreeting = document.getElementById('userGreeting');
        if (userGreeting) userGreeting.textContent = `${name} (${customerId})`;

        document.getElementById('loginModal').classList.remove('active');
        document.getElementById('dashboard').classList.remove('hidden');

        updateDashboardForRole(currentRole);
        initializeCharts();
        showPage('home');
        startLiveRefresh();

        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Create Account & Login'; }

        alert(
            `✅ Account Created!\n\n` +
            `👤 Name: ${name}\n` +
            `🔢 Customer Number: ${customerId}\n` +
            `📞 Phone: ${phone}\n` +
            `🔑 Password: ${password}\n\n` +
            `Please save your Customer Number and Password for future logins.`
        );

        this.reset();
    });

    const syncBtn = document.getElementById('syncCustomersBtn');
    if (syncBtn) {
        syncBtn.addEventListener('click', handleAdminSyncClick);
    }
});

async function handleAdminSyncClick(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    try {
        await syncCustomersToSupabaseAdmin();
    } catch (e) {
        alert(`Sync action failed: ${e?.message || e}`);
    }
    return false;
}

// Set user avatar using DiceBear (cartoon/animated style) based on email seed
function setUserAvatar(email){
    try{
        const seed = encodeURIComponent(email);
        const avatarUrl = `https://api.dicebear.com/6.x/adventurer/svg?seed=${seed}`;
        const img = document.getElementById('userAvatar');
        if (img) img.src = avatarUrl;
    }catch(e){ console.warn('Avatar load failed', e); }
}

// Show test credentials
function showTestCredentials() {
    // Also update the demo credentials block if present
    const demo = document.getElementById('demoCredentials');
    if (demo) {
        demo.style.border = '1px solid #e5e7eb';
        demo.style.padding = '8px';
        demo.style.background = '#fbfbff';
    }
    alert(
        'Demo credentials:\n\n' +
        'Admin: admin@iiee.edu / admin\n\n' +
        'Customer 1: CUS001 / Ahmed@123\n' +
        'Customer 2: CUS002 / Sara@456\n' +
        'Customer 3: CUS003 / Bilal@789\n\n' +
        '(Use Existing Customer login to test these accounts)'
    );
}

// Update dashboard based on role
function updateDashboardForRole(role) {
    const adminSection = document.getElementById('adminSection');
    const customerSection = document.getElementById('customerSection');
    const userGreeting = document.getElementById('userGreeting');
    const userRoleDisplay = document.getElementById('userRoleDisplay');
    const profileCard = document.getElementById('customerProfileCard');
    
    if (role === 'admin') {
        adminSection.classList.remove('hidden');
        customerSection.classList.add('hidden');
        if (profileCard) profileCard.classList.add('hidden');
        userGreeting.textContent = 'Admin';
        userRoleDisplay.textContent = 'Admin Panel';
        // show Supabase Live Data button (create if missing)
        ensureLiveDataButton();
    } else {
        adminSection.classList.add('hidden');
        customerSection.classList.remove('hidden');
        if (profileCard) profileCard.classList.remove('hidden');
        userGreeting.textContent = 'Customer';
        userRoleDisplay.textContent = 'Customer';
        removeLiveDataButton();
        // load customer profile data
        loadCustomerProfile(currentUser);
    }
}

async function loadCustomerProfile(customerNumber) {
    if (!customerNumber || currentRole !== 'user' || customerNumber !== currentUser) return;
    const profileCard = document.getElementById('customerProfileCard');
    if (!profileCard) return;

    if (!currentCustomerPassword) {
        currentCustomerData = null;
        renderCustomerOrders([], 'custRecentOrders', 5);
        return;
    }

    let customerData = null;
    let transactions = [];

    try {
        const payload = await apiJson('/api/customer/profile', {
            method: 'POST',
            body: JSON.stringify({ customer_number: customerNumber, password: currentCustomerPassword })
        });
        customerData = normalizeCustomerRecord(payload.customer || null);
        transactions = Array.isArray(payload.transactions) ? payload.transactions : [];
    } catch (e) {
        currentCustomerData = null;
        renderCustomerOrders([], 'custRecentOrders', 5);
        const recentEl = document.getElementById('custRecentOrders');
        if (recentEl) {
            recentEl.innerHTML = `<div style="color:#ef4444;padding:12px 0">Could not load your records securely. Please login again.</div>`;
        }
        return;
    }

    if (customerData) {
        customerData = normalizeCustomerRecord(customerData);
        currentCustomerData = customerData; // store globally for health page
        const el = n => document.getElementById(n);
        el('custDisplayName').textContent  = customerData.full_name || customerNumber;
        el('custDisplayNumber').textContent = getCustomerNumber(customerData) || customerNumber;
        el('custDisplayVisits').textContent = customerData.total_visits || transactions.length || 0;
        el('custDisplayPhone').textContent  = customerData.phone || '—';
        const totalSpent = transactions.reduce((s, t) => s + (Number(t.amount) || 0), 0);
        el('custDisplaySpent').textContent  = totalSpent > 0 ? `₨${totalSpent}` : '₨0';
        // avatar initial
        const avatarEl = el('custAvatarCircle');
        if (avatarEl) avatarEl.textContent = (customerData.full_name || customerNumber).charAt(0).toUpperCase();
        // user greeting
        const ug = document.getElementById('userGreeting');
        if (ug) ug.textContent = customerData.full_name || customerNumber;
    }

    // render recent orders
    renderCustomerOrders(transactions, 'custRecentOrders', 5);
}

async function loadCustomerOrders() {
    if (!currentUser || currentRole !== 'user') return;
    if (!currentCustomerPassword) {
        renderCustomerOrders([], 'customerOrdersList', 0);
        const container = document.getElementById('customerOrdersList');
        if (container) container.innerHTML = `<div style="text-align:center;padding:2rem;color:#ef4444">Session expired. Please login again.</div>`;
        return;
    }

    let transactions = [];
    try {
        const payload = await apiJson('/api/customer/transactions', {
            method: 'POST',
            body: JSON.stringify({ customer_number: currentUser, password: currentCustomerPassword })
        });
        transactions = Array.isArray(payload.transactions) ? payload.transactions : [];
    } catch (e) {
        renderCustomerOrders([], 'customerOrdersList', 0);
        const container = document.getElementById('customerOrdersList');
        if (container) container.innerHTML = `<div style="text-align:center;padding:2rem;color:#ef4444">Could not load your order record securely. Please login again.</div>`;
        return;
    }
    renderCustomerOrders(transactions, 'customerOrdersList', 0);
}

function renderCustomerOrders(transactions, containerId, limit) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const list = limit > 0 ? transactions.slice(0, limit) : transactions;
    if (!list || list.length === 0) {
        container.innerHTML = `<div style="text-align:center;padding:1.5rem;color:#666"><i class="fas fa-shopping-bag" style="font-size:2rem;opacity:0.4;display:block;margin-bottom:8px"></i>No purchases yet.</div>`;
        return;
    }
    const rows = list.map(t => `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.06)">
            <td style="padding:10px 12px">${t.product_name || '—'}</td>
            <td style="padding:10px 12px;color:#3ecf8e;font-weight:600">₨${t.amount || 0}</td>
            <td style="padding:10px 12px;color:#888">${t.machine_id || '—'}</td>
            <td style="padding:10px 12px;color:#aaa;font-size:0.8rem">${t.created_at ? new Date(t.created_at).toLocaleDateString('en-PK') : '—'}</td>
        </tr>`).join('');
    container.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:0.88rem">
            <thead><tr style="color:#888;background:rgba(255,255,255,0.04)">
                <th style="padding:10px 12px;text-align:left">Product</th>
                <th style="padding:10px 12px;text-align:left">Amount</th>
                <th style="padding:10px 12px;text-align:left">Machine</th>
                <th style="padding:10px 12px;text-align:left">Date</th>
            </tr></thead>
            <tbody>${rows}</tbody>
        </table>`;
    if (limit > 0 && transactions.length > limit) {
        container.innerHTML += `<p style="text-align:center;margin:8px 0 0;color:#888;font-size:0.8rem">Showing ${limit} of ${transactions.length} — <a href="#" onclick="showPage('customer-orders');loadCustomerOrders();return false;" style="color:#3ecf8e">View all</a></p>`;
    }
}


// ============================================
// CUSTOMER HEALTH & BMI TRACKER
// ============================================

function loadCustomerHealth() {
    const container = document.getElementById('healthContent');
    if (!container) return;
    const d = currentCustomerData;
    if (!d) {
        container.innerHTML = `<div style="text-align:center;padding:3rem;color:#666"><i class="fas fa-heartbeat" style="font-size:2rem;opacity:0.4;display:block;margin-bottom:8px"></i>No health data. Please login first.</div>`;
        return;
    }

    const h = Number(d.height) || 0;   // cm
    const w = Number(d.weight) || 0;   // kg
    const gender = (d.gender || 'male').toLowerCase();
    const name = d.full_name || 'Customer';
    const custNo = getCustomerNumber(d) || '';

    let bmi = 0, bmiStatus = 'N/A', bmiColor = '#888', bmiAdvice = '', dietKey = 'normal';
    if (h > 0 && w > 0) {
        const hm = h / 100;
        bmi = Math.round((w / (hm * hm)) * 10) / 10;
        if      (bmi < 18.5) { bmiStatus = 'Underweight'; bmiColor = '#60a5fa'; dietKey = 'underweight'; bmiAdvice = 'You need more calories & protein. Eat nutrient-dense foods to reach a healthy weight.'; }
        else if (bmi < 25)   { bmiStatus = 'Normal ✓';    bmiColor = '#3ecf8e'; dietKey = 'normal';      bmiAdvice = 'Great shape! Maintain your healthy weight with a balanced diet and regular activity.'; }
        else if (bmi < 30)   { bmiStatus = 'Overweight';  bmiColor = '#f59e0b'; dietKey = 'overweight';  bmiAdvice = 'Focus on low-calorie, high-fibre foods. Reduce fried/sugary items and stay active.'; }
        else                  { bmiStatus = 'Obese';       bmiColor = '#ef4444'; dietKey = 'obese';       bmiAdvice = 'Consult a doctor. Follow a strict low-calorie diet with daily exercise.'; }
    }
    const bmiPct = bmi > 0 ? Math.min(100, Math.max(0, ((bmi - 10) / 30) * 100)) : 0;
    const dietPlan = getDietPlan(dietKey, gender);

    container.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin-bottom:20px">
            <div style="background:rgba(255,255,255,0.05);border-radius:12px;padding:16px;text-align:center">
                <div style="font-size:1.2rem;font-weight:700;color:#f093fb">${name}</div>
                <div style="color:#888;font-size:0.75rem;margin-top:4px">Full Name</div>
            </div>
            <div style="background:rgba(255,255,255,0.05);border-radius:12px;padding:16px;text-align:center">
                <div style="font-size:1.2rem;font-weight:700;color:#22b6ee">${custNo}</div>
                <div style="color:#888;font-size:0.75rem;margin-top:4px">Customer No.</div>
            </div>
            <div style="background:rgba(255,255,255,0.05);border-radius:12px;padding:16px;text-align:center">
                <div style="font-size:1.4rem;font-weight:700;color:#3ecf8e">${h > 0 ? h + ' cm' : '—'}</div>
                <div style="color:#888;font-size:0.75rem;margin-top:4px">Height</div>
            </div>
            <div style="background:rgba(255,255,255,0.05);border-radius:12px;padding:16px;text-align:center">
                <div style="font-size:1.4rem;font-weight:700;color:#f59e0b">${w > 0 ? w + ' kg' : '—'}</div>
                <div style="color:#888;font-size:0.75rem;margin-top:4px">Weight</div>
            </div>
            <div style="background:rgba(255,255,255,0.05);border-radius:12px;padding:16px;text-align:center">
                <div style="font-size:1.2rem;font-weight:700;color:#a78bfa">${gender === 'female' ? '♀ Female' : '♂ Male'}</div>
                <div style="color:#888;font-size:0.75rem;margin-top:4px">Gender</div>
            </div>
        </div>

        ${bmi > 0 ? `
        <div style="background:rgba(255,255,255,0.04);border:1px solid ${bmiColor}44;border-radius:14px;padding:20px;margin-bottom:20px">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px">
                <div>
                    <div style="color:#888;font-size:0.8rem;margin-bottom:4px">Your BMI Score</div>
                    <div style="font-size:3rem;font-weight:800;color:${bmiColor};line-height:1">${bmi}</div>
                </div>
                <div style="text-align:right;max-width:260px">
                    <span style="background:${bmiColor}22;color:${bmiColor};border:1px solid ${bmiColor}66;padding:6px 16px;border-radius:20px;font-weight:700;font-size:0.95rem">${bmiStatus}</span>
                    <p style="color:#bbb;font-size:0.8rem;margin-top:8px;line-height:1.4">${bmiAdvice}</p>
                </div>
            </div>
            <div style="position:relative;height:12px;background:linear-gradient(to right,#60a5fa 0%,#3ecf8e 32%,#f59e0b 62%,#ef4444 100%);border-radius:6px">
                <div style="position:absolute;top:-5px;left:${bmiPct}%;transform:translateX(-50%);width:22px;height:22px;background:#fff;border:3px solid ${bmiColor};border-radius:50%;box-shadow:0 0 8px ${bmiColor}99"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.68rem;color:#666;margin-top:8px">
                <span>Underweight<br>&lt;18.5</span><span style="text-align:center">Normal<br>18.5–24.9</span><span style="text-align:center">Overweight<br>25–29.9</span><span style="text-align:right">Obese<br>≥30</span>
            </div>
        </div>` : `
        <div style="background:rgba(255,255,255,0.04);border-radius:14px;padding:20px;margin-bottom:20px;text-align:center;color:#888">
            Height/Weight data not found — BMI cannot be calculated.
        </div>`}

        <div style="background:rgba(255,255,255,0.04);border-radius:14px;padding:20px">
            <h3 style="margin:0 0 16px;color:#fff;font-size:1rem">📅 Your 7-Day Personalized Diet Plan</h3>
            <div style="display:grid;gap:8px">
                ${dietPlan.map((day, i) => `
                <details style="background:rgba(255,255,255,0.04);border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,0.07)">
                    <summary style="padding:12px 16px;cursor:pointer;font-weight:600;color:#ddd;display:flex;align-items:center;gap:10px;user-select:none">
                        <span style="background:${bmiColor}22;color:${bmiColor};border-radius:6px;padding:3px 10px;font-size:0.78rem;min-width:52px;text-align:center;flex-shrink:0">Day ${i+1}</span>
                        <span style="font-size:0.9rem">${day.label}</span>
                    </summary>
                    <div style="padding:4px 16px 14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">
                        <div style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.2);border-radius:8px;padding:10px">
                            <div style="color:#f59e0b;font-size:0.72rem;font-weight:700;margin-bottom:5px;letter-spacing:.5px">🌅 BREAKFAST</div>
                            <div style="color:#e0e0e0;font-size:0.84rem;line-height:1.4">${day.breakfast}</div>
                        </div>
                        <div style="background:rgba(62,207,142,0.08);border:1px solid rgba(62,207,142,0.2);border-radius:8px;padding:10px">
                            <div style="color:#3ecf8e;font-size:0.72rem;font-weight:700;margin-bottom:5px;letter-spacing:.5px">☀️ LUNCH</div>
                            <div style="color:#e0e0e0;font-size:0.84rem;line-height:1.4">${day.lunch}</div>
                        </div>
                        <div style="background:rgba(240,147,251,0.08);border:1px solid rgba(240,147,251,0.2);border-radius:8px;padding:10px">
                            <div style="color:#f093fb;font-size:0.72rem;font-weight:700;margin-bottom:5px;letter-spacing:.5px">🍎 SNACK</div>
                            <div style="color:#e0e0e0;font-size:0.84rem;line-height:1.4">${day.snack}</div>
                        </div>
                        <div style="background:rgba(34,182,238,0.08);border:1px solid rgba(34,182,238,0.2);border-radius:8px;padding:10px">
                            <div style="color:#22b6ee;font-size:0.72rem;font-weight:700;margin-bottom:5px;letter-spacing:.5px">🌙 DINNER</div>
                            <div style="color:#e0e0e0;font-size:0.84rem;line-height:1.4">${day.dinner}</div>
                        </div>
                    </div>
                </details>`).join('')}
            </div>
        </div>
    `;
}

function getDietPlan(category, gender) {
    const isFemale = gender === 'female';
    const plans = {
        underweight: [
            { label: 'High-Protein Kickstart',    breakfast: 'Omelette (3 eggs) + whole wheat paratha + full-cream milk', lunch: 'Chicken curry + rice + salad + lassi',          snack: 'Protein Shake + banana + nuts pack',          dinner: 'Mutton/daal + naan + yogurt' },
            { label: 'Calorie Boost Day',          breakfast: 'Paratha with butter + fried eggs + mango juice',            lunch: 'Biryani + raita + cold drink',                  snack: 'Peanut butter + apple + protein bar',         dinner: 'Daal makhni + rice + butter naan' },
            { label: 'Muscle-Building Focus',      breakfast: 'Banana shake + boiled eggs (2) + whole grain toast',        lunch: 'Grilled chicken + brown rice + lentil soup',    snack: 'Nuts pack + protein shake',                   dinner: 'Beef/chicken stew + roti + salad' },
            { label: 'Energy-Dense Meals',         breakfast: 'Halwa puri + tea with full-cream milk',                    lunch: 'Nihari + naan + soft drink',                    snack: 'Dates (6–8) + almonds + milk',                dinner: 'Chicken karahi + roti + cucumber raita' },
            { label: 'Nutritious Variety',         breakfast: 'Parathas (2) + aloo bhurji + lassi',                       lunch: 'Chana masala + rice + salad',                   snack: 'Energy bar + fresh fruit juice',              dinner: 'Palak gosht + roti + yogurt' },
            { label: 'Healthy Fats Day',           breakfast: 'Avocado toast + boiled eggs + milk',                       lunch: 'Salmon/tuna salad + whole wheat bread + juice',  snack: 'Nut mix (almonds, walnuts, cashews)',          dinner: 'Grilled fish + rice + lentils' },
            { label: 'Weekend Treat & Recovery',   breakfast: 'French toast + banana + fresh orange juice',               lunch: 'BBQ platter (seekh kabab + naan) + raita',      snack: 'Protein shake + apple',                       dinner: 'Chicken tikka + naan + green salad' }
        ],
        normal: [
            { label: 'Balanced Start',             breakfast: 'Oatmeal + berries + green tea',                            lunch: 'Grilled chicken + brown rice + salad',           snack: 'Apple + protein bar',                         dinner: 'Daal + roti + yogurt' },
            { label: 'Clean Eating Day',           breakfast: 'Boiled eggs (2) + whole wheat toast + milk',               lunch: 'Vegetable biryani + raita + lemon water',        snack: 'Nuts pack + mineral water',                   dinner: 'Grilled fish + quinoa + greens' },
            { label: 'Active Day Fuel',            breakfast: 'Banana smoothie + whole grain cereal',                     lunch: 'Chicken sandwich + green salad + juice',          snack: 'Protein shake',                               dinner: 'Stir-fry chicken + vegetables + roti' },
            { label: 'Heart-Healthy Focus',        breakfast: 'Porridge + walnuts + honey + green tea',                   lunch: 'Tuna salad + whole wheat bread + water',         snack: 'Fresh fruit platter',                         dinner: 'Baked chicken + sweet potato + salad' },
            { label: 'Fibre-Rich Day',             breakfast: 'Whole wheat paratha + eggs + milk',                        lunch: 'Lentil soup + brown rice + salad',               snack: 'Energy bar + apple',                          dinner: 'Palak daal + roti + raita' },
            { label: 'Anti-Inflammatory Day',      breakfast: 'Green smoothie (spinach + banana + milk)',                  lunch: 'Grilled salmon + vegetables + lemon rice',       snack: 'Mixed nuts + mineral water',                  dinner: 'Chicken curry (light) + 2 chapati' },
            { label: 'Weekend Balanced Treat',     breakfast: 'Egg white omelette + whole wheat toast + orange juice',    lunch: 'Chicken tikka + naan + mint raita',              snack: 'Protein bar + banana',                        dinner: 'Grilled chicken + brown rice + salad' }
        ],
        overweight: [
            { label: 'Low-Calorie Cleanse',        breakfast: 'Green tea + boiled eggs (2) + 1 slice brown toast',        lunch: 'Grilled chicken breast + green salad (no dressing) + mineral water', snack: 'Cucumber slices + green tea',    dinner: 'Daal (light) + 1 roti + salad' },
            { label: 'High-Fibre Day',             breakfast: 'Oatmeal + skimmed milk + berries',                         lunch: 'Vegetable soup + whole wheat bread + water',     snack: 'Apple + mineral water',                       dinner: 'Steamed fish + stir-fry vegetables' },
            { label: 'Protein-Led Fat Burn',       breakfast: 'Egg white omelette (3 eggs) + green tea',                  lunch: 'Grilled chicken (skinless) + brown rice (small) + salad', snack: 'Protein shake (low-sugar)',           dinner: 'Grilled fish + boiled vegetables' },
            { label: 'Sugar-Free Day',             breakfast: 'Plain yogurt + banana + green tea',                        lunch: 'Lentil soup + 1 roti + salad',                  snack: 'Nuts (small handful) + water',                dinner: 'Chicken breast + quinoa + greens' },
            { label: 'Detox Day',                  breakfast: 'Lemon water (warm) + oats + skimmed milk',                 lunch: 'Vegetable stir-fry + brown rice + water',        snack: 'Green tea + 1 fruit',                         dinner: 'Steamed chicken + boiled vegetables' },
            { label: 'Low-Carb Focus',             breakfast: 'Boiled eggs + avocado + green tea',                        lunch: 'Grilled chicken salad + lemon dressing + water', snack: 'Celery + hummus',                             dinner: 'Baked fish + salad (no rice)' },
            { label: 'Weekend Light Meals',        breakfast: 'Smoothie: spinach + cucumber + lemon + water',             lunch: '1 chapati + daal (light) + salad',               snack: 'Mineral water + fresh fruit',                 dinner: 'Grilled chicken + vegetables + green tea' }
        ],
        obese: [
            { label: 'Strict Low-Calorie Day',     breakfast: 'Warm lemon water + boiled egg (1) + 1 slice brown toast',  lunch: 'Grilled chicken (80g) + large green salad + water', snack: 'Cucumber + green tea',                   dinner: '½ roti + daal (light) + salad' },
            { label: 'Liquid-Rich Day',            breakfast: 'Oat porridge (skimmed milk) + green tea',                  lunch: 'Vegetable clear soup + 1 whole wheat bread',    snack: 'Apple (1) + water',                           dinner: 'Boiled/steamed fish + vegetables' },
            { label: 'High-Protein Low-Carb',      breakfast: 'Egg whites (3) + green tea',                               lunch: 'Grilled chicken (skinless, 100g) + salad + water', snack: 'Low-sugar protein shake',                 dinner: 'Steamed chicken + steamed vegetables' },
            { label: 'Fibre Detox Day',            breakfast: 'Oats + water/skimmed milk + lemon',                        lunch: 'Lentil soup (thin) + 1 small roti',              snack: 'Green tea + 5 almonds',                       dinner: 'Grilled fish + large salad' },
            { label: 'Anti-Inflammatory Reset',    breakfast: 'Warm turmeric milk (skimmed) + 1 boiled egg',              lunch: '½ cup brown rice + grilled chicken + salad',     snack: 'Mineral water + orange (1)',                  dinner: 'Daal (thin) + 1 chapati + salad' },
            { label: 'Sugar & Fat Detox',          breakfast: 'Green tea + cucumber slices + 1 boiled egg',               lunch: 'Clear chicken broth + vegetables + water',       snack: 'Plain yogurt (low-fat, small)',                dinner: 'Steamed chicken + stir-fry greens' },
            { label: 'Weekend Recovery Day',       breakfast: 'Smoothie: spinach + cucumber + lemon + ice',               lunch: 'Salad bowl + grilled chicken (80g) + water',     snack: 'Green tea + 5 walnuts',                       dinner: 'Boiled fish + boiled vegetables + water' }
        ]
    };
    const plan = plans[category] || plans.normal;
    // slightly adjust for females (smaller portions implied in labels)
    if (isFemale) {
        return plan.map(d => ({ ...d, breakfast: d.breakfast.replace('(3 eggs)','(2 eggs)').replace('3 eggs','2 eggs') }));
    }
    return plan;
}

// Ensure Live Data button exists in Admin Overview header
function ensureLiveDataButton(){
    const header = document.querySelector('#admin-overview .page-header');
    if (!header) return;
    if (document.getElementById('liveDataBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'liveDataBtn';
    btn.className = 'btn-secondary';
    btn.style.marginLeft = '10px';
    btn.textContent = 'Live Data (Supabase)';
    btn.onclick = function(){
        const modal = document.getElementById('supabaseModal');
        if (modal) { modal.classList.remove('hidden'); modal.classList.add('active'); }
    };
    header.appendChild(btn);
}

function removeLiveDataButton(){
    const btn = document.getElementById('liveDataBtn');
    if (btn) btn.remove();
}

// Supabase values are provided by index.html bootstrap (single source of truth).
const SB_URL     = window.SUPABASE_URL || 'https://achejbhaihhbmcloijqb.supabase.co';
const SB_KEY     = window.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFjaGVqYmhhaWhoYm1jbG9panFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4MzAxMjEsImV4cCI6MjA5NDQwNjEyMX0.Rn-aAhRwPuO48yHOO1yljtj1eE7rhc7vGOwUsvXU_GQ';
const SB_PROJECT = window.SUPABASE_PROJECT || parseSupabaseProjectRef(SB_URL) || 'achejbhaihhbmcloijqb';

function openUrlRobust(url) {
    try {
        const win = window.open(url, '_blank', 'noopener,noreferrer');
        if (win && !win.closed) return true;
    } catch (e) {}

    try {
        window.location.href = url;
        return true;
    } catch (e) {}

    try { navigator.clipboard.writeText(url); } catch (e) {}
    alert(`Link open nahi ho saka. URL clipboard me copy kar diya hai:\n${url}`);
    return false;
}

function openSupabaseLink(url, event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    openUrlRobust(url);
    return false;
}

function directConnectSupabase() {
    // Open Supabase Table Editor in a new window (shows live data)
    openUrlRobust(`https://supabase.com/dashboard/project/${SB_PROJECT}/editor`);
    // Also open Auth Users page
    setTimeout(() => openUrlRobust(`https://supabase.com/dashboard/project/${SB_PROJECT}/auth/users`), 300);
    // Load live data on dashboard too
    loadLiveCustomers();
}

async function loadLiveCustomers() {
    const container = document.getElementById('liveCustomersTable');
    if (!container) return;

    if (currentRole !== 'admin') {
        container.innerHTML = '<p style="color:#888;padding:12px">Supabase access is admin-only.</p>';
        return;
    }

    const loadLocalCustomers = () => {
        try {
            const localCustomers = JSON.parse(localStorage.getItem('customers') || '[]');
            const localTxns = JSON.parse(localStorage.getItem('demoTransactions') || '[]');
            return {
                customers: Array.isArray(localCustomers) ? localCustomers : [],
                transactions: Array.isArray(localTxns) ? localTxns : []
            };
        } catch (e) {
            return { customers: [], transactions: [] };
        }
    };

    if (!_sb) initSupabase();
    container.innerHTML = '<p style="color:#888;padding:12px">&#8635; Loading customer data...</p>';

    let customers = [];
    let allTxns = [];
    let dataSource = 'localStorage';

    try {
        if (_sb) {
            const [custRes, txnRes] = await Promise.all([
                _sb.from('customers').select('*').order('id', { ascending: true }),
                _sb.from('transactions').select('*').order('created_at', { ascending: false })
            ]);

            if (!custRes.error) {
                customers = (custRes.data || []).map(normalizeCustomerRecord);
                allTxns = txnRes?.data || [];
                dataSource = 'Supabase';
            }
        }

        // If Supabase is unavailable/empty, fallback to local demo data.
        if (customers.length === 0) {
            const local = loadLocalCustomers();
            customers = local.customers;
            allTxns = local.transactions;
            dataSource = 'localStorage';
        }

        if (customers.length === 0) {
            container.innerHTML = `<p style="color:#888;padding:12px">No customers yet. Click <b>Insert Demo Customers</b> above to add sample data.</p>`;
            return;
        }

        // group transactions per customer
        const txnMap = {};
        allTxns.forEach(t => {
            const txnCustomerNumber = getCustomerNumber(t);
            if (!txnMap[txnCustomerNumber]) txnMap[txnCustomerNumber] = [];
            txnMap[txnCustomerNumber].push(t);
        });

        let html = `<div style="display:grid;gap:18px;margin-top:4px">`;

        customers.forEach(cust => {
            const customerNumber = getCustomerNumber(cust);
            const custTxns   = txnMap[customerNumber] || [];
            const visits     = cust.total_visits || custTxns.length || 0;
            const totalSpent = custTxns.reduce((s, t) => s + (Number(t.amount) || 0), 0);

            // BMI
            const h = Number(cust.height) || 0;
            const w = Number(cust.weight) || 0;
            let bmi = 0, bmiLabel = '—', bmiColor = '#888', dietKey = 'normal', bmiAdvice = '';
            if (h > 0 && w > 0) {
                bmi = Math.round((w / Math.pow(h / 100, 2)) * 10) / 10;
                if      (bmi < 18.5) { bmiLabel = 'Underweight'; bmiColor = '#60a5fa'; dietKey = 'underweight'; bmiAdvice = 'Needs more calories & protein.'; }
                else if (bmi < 25)   { bmiLabel = 'Normal ✓';    bmiColor = '#3ecf8e'; dietKey = 'normal';      bmiAdvice = 'Healthy weight — maintain it!'; }
                else if (bmi < 30)   { bmiLabel = 'Overweight';  bmiColor = '#f59e0b'; dietKey = 'overweight';  bmiAdvice = 'Reduce calorie intake & exercise.'; }
                else                  { bmiLabel = 'Obese';       bmiColor = '#ef4444'; dietKey = 'obese';       bmiAdvice = 'Consult doctor, strict diet needed.'; }
            }
            const bmiPct = bmi > 0 ? Math.min(100, Math.max(0, ((bmi - 10) / 30) * 100)) : 0;

            // visit badge
            const visitBadge = visits >= 4
                ? `<span style="background:rgba(239,68,68,0.15);color:#f87171;border-radius:12px;padding:2px 9px;font-size:0.72rem;font-weight:700">🔥 Frequent</span>`
                : visits >= 2
                ? `<span style="background:rgba(245,158,11,0.15);color:#fbbf24;border-radius:12px;padding:2px 9px;font-size:0.72rem;font-weight:700">⭐ Regular</span>`
                : `<span style="background:rgba(99,102,241,0.15);color:#a78bfa;border-radius:12px;padding:2px 9px;font-size:0.72rem;font-weight:700">🆕 New</span>`;

            // transaction rows
            const txnRows = custTxns.length
                ? custTxns.map(t => `
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.05)">
                        <td style="padding:7px 10px;color:#ddd">${t.product_name || '—'}</td>
                        <td style="padding:7px 10px;color:#3ecf8e;font-weight:700">₨${t.amount || 0}</td>
                        <td style="padding:7px 10px;color:#888">${t.machine_id || '—'}</td>
                        <td style="padding:7px 10px;color:#aaa;font-size:0.75rem">${t.created_at ? new Date(t.created_at).toLocaleDateString('en-PK') : '—'}</td>
                    </tr>`).join('')
                : `<tr><td colspan="4" style="padding:12px;text-align:center;color:#555">No purchases recorded yet</td></tr>`;

            // diet plan (7 days)
            const plan = getDietPlan(dietKey, cust.gender || 'male');
            const dietRows = plan.map((day, i) => `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.04)">
                    <td style="padding:8px 10px;font-weight:600;color:${bmiColor};white-space:nowrap;font-size:0.78rem">Day ${i+1}</td>
                    <td style="padding:8px 10px;color:#ddd;font-size:0.78rem">
                        <span style="color:#f59e0b;font-size:0.68rem;font-weight:700">🌅 </span>${day.breakfast}<br>
                        <span style="color:#3ecf8e;font-size:0.68rem;font-weight:700">☀️ </span>${day.lunch}<br>
                        <span style="color:#f093fb;font-size:0.68rem;font-weight:700">🍎 </span>${day.snack}<br>
                        <span style="color:#22b6ee;font-size:0.68rem;font-weight:700">🌙 </span>${day.dinner}
                    </td>
                </tr>`).join('');

            html += `
            <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:14px;overflow:hidden">

                <!-- ── Customer Header ── -->
                <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:rgba(255,255,255,0.04);flex-wrap:wrap;gap:10px">
                    <div style="display:flex;align-items:center;gap:12px">
                        <div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#3ecf8e,#22b6ee);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.1rem;color:#000;flex-shrink:0">${(cust.full_name||'?').charAt(0)}</div>
                        <div>
                            <div style="font-weight:700;font-size:1rem;color:#fff">${cust.full_name || '—'}</div>
                            <div style="color:#3ecf8e;font-size:0.78rem;font-weight:600">${customerNumber || '—'} &bull; ${(cust.gender||'').charAt(0).toUpperCase()+(cust.gender||'').slice(1)}</div>
                        </div>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                        ${visitBadge}
                        <span style="background:rgba(255,255,255,0.07);color:#ccc;border-radius:12px;padding:3px 10px;font-size:0.72rem">👣 ${visits} visit${visits!==1?'s':''}</span>
                        <span style="background:rgba(62,207,142,0.12);color:#3ecf8e;border-radius:12px;padding:3px 10px;font-size:0.72rem;font-weight:700">₨${totalSpent} total spent</span>
                        <span style="background:rgba(${bmiColor.replace('#','').match(/../g).map(x=>parseInt(x,16)).join(',')},0.15);color:${bmiColor};border:1px solid ${bmiColor}55;border-radius:12px;padding:3px 10px;font-size:0.72rem;font-weight:700">${bmi>0?`BMI ${bmi} · `:''}${bmiLabel}</span>
                    </div>
                </div>

                <!-- ── Stats Row ── -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));border-bottom:1px solid rgba(255,255,255,0.06)">
                    ${[['📞','Phone',cust.phone||'—'],['📏','Height',h>0?h+' cm':'—'],['⚖️','Weight',w>0?w+' kg':'—'],['📧','Email',cust.email||'—'],['📅','Joined',cust.created_at?new Date(cust.created_at).toLocaleDateString('en-PK'):'—']].map(([icon,label,val])=>`
                    <div style="padding:10px 14px;border-right:1px solid rgba(255,255,255,0.05)">
                        <div style="color:#555;font-size:0.68rem;margin-bottom:3px">${icon} ${label}</div>
                        <div style="color:#ccc;font-size:0.8rem;word-break:break-all">${val}</div>
                    </div>`).join('')}
                </div>

                <!-- ── BMI Bar ── -->
                ${bmi > 0 ? `
                <div style="padding:12px 18px;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;gap:14px;flex-wrap:wrap">
                    <div style="font-size:1.6rem;font-weight:800;color:${bmiColor};line-height:1">${bmi}</div>
                    <div style="flex:1;min-width:160px">
                        <div style="position:relative;height:8px;background:linear-gradient(to right,#60a5fa 0%,#3ecf8e 32%,#f59e0b 62%,#ef4444 100%);border-radius:4px">
                            <div style="position:absolute;top:-4px;left:${bmiPct}%;transform:translateX(-50%);width:16px;height:16px;background:#fff;border:2.5px solid ${bmiColor};border-radius:50%"></div>
                        </div>
                        <div style="color:#888;font-size:0.72rem;margin-top:5px">${bmiAdvice}</div>
                    </div>
                    <span style="background:${bmiColor}22;color:${bmiColor};border:1px solid ${bmiColor}55;padding:4px 12px;border-radius:16px;font-size:0.78rem;font-weight:700">${bmiLabel}</span>
                </div>` : ''}

                <!-- ── Purchases + Diet ── -->
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:0">

                    <div style="padding:14px 16px;border-right:1px solid rgba(255,255,255,0.06)">
                        <div style="color:#888;font-size:0.7rem;font-weight:700;letter-spacing:.6px;margin-bottom:8px">🛒 PURCHASE HISTORY (${custTxns.length} transaction${custTxns.length!==1?'s':''})</div>
                        <table style="width:100%;border-collapse:collapse;font-size:0.78rem">
                            <thead><tr style="color:#555;font-size:0.68rem">
                                <th style="padding:4px 10px;text-align:left">Product</th>
                                <th style="padding:4px 10px;text-align:left">Amount</th>
                                <th style="padding:4px 10px;text-align:left">Machine</th>
                                <th style="padding:4px 10px;text-align:left">Date</th>
                            </tr></thead>
                            <tbody>${txnRows}</tbody>
                        </table>
                    </div>

                    <div style="padding:14px 16px">
                        <div style="color:#888;font-size:0.7rem;font-weight:700;letter-spacing:.6px;margin-bottom:8px">🥗 7-DAY DIET PLAN <span style="color:${bmiColor};font-weight:500">(${bmiLabel} BMI)</span></div>
                        <details>
                            <summary style="cursor:pointer;color:${bmiColor};font-size:0.82rem;font-weight:600;padding:6px 0;user-select:none">&#9654; Click to view full diet plan</summary>
                            <table style="width:100%;border-collapse:collapse;margin-top:8px">
                                ${dietRows}
                            </table>
                        </details>
                    </div>

                </div>
            </div>`;
        });

        html += `</div><p style="color:#666;font-size:0.75rem;margin-top:12px;text-align:right">👥 ${customers.length} customer${customers.length!==1?'s':''} · ${allTxns.length} total transaction${allTxns.length!==1?'s':''} · Source: <b>${dataSource}</b> · <a href="https://supabase.com/dashboard/project/${SB_PROJECT}/editor" target="_blank" style="color:#3ecf8e">Open in Supabase ↗</a></p>`;
        container.innerHTML = html;

    } catch(e) {
        const local = loadLocalCustomers();
        if (local.customers.length > 0) {
            customers = local.customers;
            allTxns = local.transactions;
            dataSource = 'localStorage';

            // group transactions per customer
            const txnMap = {};
            allTxns.forEach(t => {
                const txnCustomerNumber = getCustomerNumber(t);
                if (!txnMap[txnCustomerNumber]) txnMap[txnCustomerNumber] = [];
                txnMap[txnCustomerNumber].push(t);
            });

            let html = `<div style="display:grid;gap:18px;margin-top:4px">`;
            customers.forEach(cust => {
                const customerNumber = getCustomerNumber(cust);
                const custTxns = txnMap[customerNumber] || [];
                const visits = cust.total_visits || custTxns.length || 0;
                const totalSpent = custTxns.reduce((s, t) => s + (Number(t.amount) || 0), 0);
                html += `<div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:14px">
                    <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">
                        <div>
                            <div style="color:#fff;font-weight:700">${cust.full_name || '—'}</div>
                            <div style="color:#3ecf8e;font-size:0.82rem">${customerNumber || '—'}</div>
                        </div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap">
                            <span style="background:rgba(99,102,241,0.15);color:#a5b4fc;border-radius:12px;padding:3px 10px;font-size:0.72rem">Visits: ${visits}</span>
                            <span style="background:rgba(62,207,142,0.15);color:#3ecf8e;border-radius:12px;padding:3px 10px;font-size:0.72rem">Spent: ₨${totalSpent}</span>
                        </div>
                    </div>
                </div>`;
            });
            html += `</div><p style="color:#f59e0b;font-size:0.78rem;margin-top:12px">&#9888; Supabase not ready (${e.message}). Showing local demo data.</p>`;
            container.innerHTML = html;
            return;
        }

        container.innerHTML = `<p style="color:crimson">&#9888; Error: ${e.message}</p><p style="color:#888;font-size:0.8rem">Make sure the <b>customers</b> table exists. <a href="https://supabase.com/dashboard/project/${SB_PROJECT}/editor" target="_blank" style="color:#3ecf8e">Open Supabase ↗</a></p>`;
    }
}


function openSupabaseModal() {
    const m = document.getElementById('supabaseModal');
    if (!m) return;
    m.classList.remove('hidden');
    m.classList.add('active');
    const urlEl   = document.getElementById('supabaseUrl');
    const keyEl   = document.getElementById('supabaseKey');
    const tableEl = document.getElementById('supabaseTable');
    if (urlEl)   urlEl.value   = SB_URL;
    if (keyEl)   keyEl.value   = SB_KEY;
    if (tableEl) tableEl.value = 'users';
    // auto-connect immediately
    setTimeout(connectSupabase, 200);
}

function closeSupabaseModal(){
    const modal = document.getElementById('supabaseModal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('active'); }
    const results = document.getElementById('supabaseResults');
    if (results) results.innerHTML = '';
    // reset Open Project button
    const openBtn = document.getElementById('openSupabaseBtn');
    if (openBtn) { openBtn.disabled = true; openBtn.dataset.url = ''; }
}

async function connectSupabase(){
    const url = document.getElementById('supabaseUrl').value.trim();
    const key = document.getElementById('supabaseKey').value.trim();
    const table = document.getElementById('supabaseTable').value.trim();
    const resultsEl = document.getElementById('supabaseResults');
    resultsEl.innerHTML = '';
    if (!url || !key || !table) { alert('Please enter Supabase URL, anon key, and table name'); return; }

    try {
        const endpoint = `${url.replace(/\/$/, '')}/rest/v1/${table}?select=*`;
        resultsEl.innerHTML = '<p>Loading...</p>';
        const resp = await fetch(endpoint, {
            headers: {
                'apikey': key,
                'Authorization': `Bearer ${key}`
            }
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        if (!Array.isArray(data)) { resultsEl.innerHTML = '<p>No data or unexpected response.</p>'; return; }

        // Build simple table
        if (data.length === 0) { resultsEl.innerHTML = '<p>No rows returned.</p>'; return; }
        const tableEl = document.createElement('table');
        tableEl.className = 'data-table';
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        Object.keys(data[0]).forEach(k => { const th = document.createElement('th'); th.textContent = k; headerRow.appendChild(th); });
        thead.appendChild(headerRow);
        tableEl.appendChild(thead);
        const tbody = document.createElement('tbody');
        data.forEach(row => {
            const tr = document.createElement('tr');
            Object.values(row).forEach(val => { const td = document.createElement('td'); td.textContent = String(val); tr.appendChild(td); });
            tbody.appendChild(tr);
        });
        tableEl.appendChild(tbody);
        resultsEl.innerHTML = '';
        resultsEl.appendChild(tableEl);
        // Enable Open Project button to let user open their Supabase URL/dashboard
        const openBtn = document.getElementById('openSupabaseBtn');
        if (openBtn) {
            openBtn.disabled = false;
            // store cleaned base url for opening
            try { openBtn.dataset.url = new URL(url).href; } catch(e){ openBtn.dataset.url = url; }
        }
            // if possible, parse project ref and enable Studio button
            const studioBtn = document.getElementById('openStudioBtn');
            if (studioBtn) {
                const ref = parseSupabaseProjectRef(url);
                if (ref) { studioBtn.disabled = false; studioBtn.dataset.ref = ref; }
            }
    } catch (err) {
        resultsEl.innerHTML = `<pre style="color:crimson">${err}</pre>`;
    }
}

function openSupabaseCloud(){
    const url   = document.getElementById('supabaseUrl')?.value?.trim()  || 'https://achejbhaihhbmcloijqb.supabase.co';
    const ref   = parseSupabaseProjectRef(url) || 'achejbhaihhbmcloijqb';
    const table = (document.getElementById('supabaseTable')?.value?.trim() || '').toLowerCase();
    // Supabase Table Editor — opens the full table browser for the project
    const editorUrl = `https://supabase.com/dashboard/project/${ref}/editor`;
    openUrlRobust(editorUrl);
    // Also open Auth users page if table is users/customers
    if (table === 'users' || table === 'customers' || table === '') {
        const authUrl = `https://supabase.com/dashboard/project/${ref}/auth/users`;
        setTimeout(() => openUrlRobust(authUrl), 400);
    }
}

function parseSupabaseProjectRef(url){
    try{
        if(!url) return null;
        const u = new URL(url);
        const host = u.hostname; // e.g. abcdef.supabase.co
        const parts = host.split('.');
        if(parts.length>=3 && parts[1]==='supabase' && parts[2]=='co'){
            return parts[0];
        }
        // sometimes project-ref.supabase.co
        if(host.endsWith('supabase.co')){
            return host.split('.')[0];
        }
    }catch(e){ }
    return null;
}

function copyToClipboard(id){
    const el = document.getElementById(id);
    if(!el) return alert('Field not found');
    const v = el.value || el.placeholder || '';
    navigator.clipboard.writeText(v).then(()=>{
        const old = el.style.boxShadow;
        el.style.boxShadow = '0 0 0 3px rgba(34,211,238,0.3)';
        setTimeout(()=>{ el.style.boxShadow = old; },800);
    }).catch(()=>{ alert('Copy failed — please select and copy manually'); });
}

// ============================================
// DUMMY DATA & CUSTOMER AUTO-NUMBER
// ============================================

async function getNextCustomerNumber() {
    try {
        const arr = JSON.parse(localStorage.getItem('customers') || '[]');
        const nums = arr
            .map(c => getCustomerNumber(c))
            .filter(Boolean)
            .map(id => Number(String(id).replace(/[^0-9]/g, '')))
            .filter(n => Number.isFinite(n));
        const next = (nums.length ? Math.max(...nums) : 0) + 1;
        return `CUS${String(next).padStart(3, '0')}`;
    } catch (e) {
        return `CUS${customerCounter.toString().padStart(3, '0')}`;
    }
}

async function insertDummyCustomers() {
    if (!_sb) initSupabase();

    // Always keep local backup data available for customer logins/dashboards.
    DEMO_CUSTOMERS.forEach(c => localStorage.setItem(`customer_${c.customer_number}`, JSON.stringify(c)));
    localStorage.setItem('customers', JSON.stringify(DEMO_CUSTOMERS));
    localStorage.setItem('demoTransactions', JSON.stringify(DEMO_TRANSACTIONS));

    if (!_sb) {
        alert('Demo customers saved locally. Supabase not connected right now, so data will still appear in dashboards from local storage.');
        if (typeof loadLiveCustomers === 'function') loadLiveCustomers();
        return;
    }

    const btn = event?.target;
    if (btn) { btn.disabled = true; btn.textContent = 'Inserting...'; }

    try {
        // Insert customers if they do not already exist.
        for (const c of DEMO_CUSTOMERS) {
            const id = getCustomerNumber(c);
            const exists = await findCustomerInSupabase(id);
            if (!exists) {
                const ok = await insertCustomerToSupabase(c);
                if (!ok) throw new Error('customers table: could not insert demo customer ' + id);
            }
        }

        // Insert transactions only once to avoid duplicate history on repeated clicks.
        const txnProbe = await _sb.from('transactions').select('*', { count: 'exact', head: true });
        if (txnProbe.error) throw new Error('transactions table: ' + txnProbe.error.message);
        if ((txnProbe.count || 0) === 0) {
            const { error: tErr } = await _sb.from('transactions').insert(DEMO_TRANSACTIONS);
            if (tErr) throw new Error('transactions table: ' + tErr.message);
        }

        alert(
            '✅ 3 Demo Customers inserted in Supabase!\n\n' +
            '─────────────────────────────────\n' +
            '👤 CUS001 | Ahmed Khan\n' +
            '   Phone: 0300-1111111\n' +
            '   Password: Ahmed@123\n' +
            '   Visits: 2 transactions\n\n' +
            '👤 CUS002 | Sara Ali\n' +
            '   Phone: 0321-2222222\n' +
            '   Password: Sara@456\n' +
            '   Visits: 5 transactions\n\n' +
            '👤 CUS003 | Bilal Mahmood\n' +
            '   Phone: 0333-3333333\n' +
            '   Password: Bilal@789\n' +
            '   Visits: 1 transaction\n' +
            '─────────────────────────────────'
        );
        loadLiveCustomers();
    } catch(e) {
        const sql =
`-- Run this in Supabase SQL Editor first, then click Insert Demo Customers again
CREATE TABLE IF NOT EXISTS customers (
  customer_number TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  password TEXT,
  height INTEGER,
  weight INTEGER,
  gender TEXT,
  total_visits INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_number TEXT REFERENCES customers(customer_number),
  customer_name TEXT,
  product_name TEXT,
  amount NUMERIC(10,2),
  machine_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);`;
        alert('⚠️ Table not found. Run this SQL in Supabase SQL Editor:\n\nhttps://supabase.com/dashboard/project/achejbhaihhbmcloijqb/sql\n\n' + sql);
        // copy SQL to clipboard
        navigator.clipboard?.writeText(sql).catch(() => {});
        // Even if Supabase insert fails, show local demo data in admin dashboard.
        loadLiveCustomers();
    } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = '&#10010; Insert Demo Customers'; }
    }
}

async function ensureDemoDataOnLoad() {
    // Local seed guarantees that customer dashboards always have demo data.
    const hasLocalCustomers = DEMO_CUSTOMERS.every(c => localStorage.getItem(`customer_${c.customer_number}`));
    if (!hasLocalCustomers) {
        DEMO_CUSTOMERS.forEach(c => localStorage.setItem(`customer_${c.customer_number}`, JSON.stringify(c)));
    }

    if (!localStorage.getItem('customers')) {
        localStorage.setItem('customers', JSON.stringify(DEMO_CUSTOMERS));
    }
    if (!localStorage.getItem('demoTransactions')) {
        localStorage.setItem('demoTransactions', JSON.stringify(DEMO_TRANSACTIONS));
    }

    // Supabase auto-seed removed: customer side should not access Supabase.
}

async function loadAdminUsersTable() {
    if (currentRole !== 'admin') return;

    const tbody = document.querySelector('#admin-users .table-container tbody');
    if (!tbody) return;

    let customers = [];
    let sourceLabel = 'Server Live';

    if (currentAdminSession.email && currentAdminSession.password) {
        try {
            const query = new URLSearchParams({
                email: currentAdminSession.email,
                password: currentAdminSession.password
            });
            const payload = await apiJson(`/api/admin/customers?${query.toString()}`);
            if (Array.isArray(payload.customers)) {
                customers = payload.customers.map(normalizeCustomerRecord);
            }
        } catch (e) {
            customers = [];
        }
    }

    if (!customers.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 2rem; color: #ef4444;">Could not load complete customer records. Please verify admin login.</td></tr>';
        return;
    }

    const rows = customers.map((c) => {
        const id = getCustomerNumber(c) || '—';
        const name = getCustomerName(c) || 'Customer';
        const email = c.email || `${String(id).toLowerCase()}@local`; 
        const contact = c.phone || '—';
        const joinDate = c.created_at
            ? new Date(c.created_at).toLocaleDateString('en-PK')
            : new Date().toLocaleDateString('en-PK');

        return `
            <tr>
                <td>${name}</td>
                <td>${email}</td>
                <td>Customer</td>
                <td>${contact}</td>
                <td><span style="background:#16a34a22;color:#16a34a;padding:3px 10px;border-radius:999px;font-size:.75rem;">Active</span></td>
                <td>${joinDate}</td>
                <td>
                    <div style="display:flex;flex-direction:column;gap:4px;line-height:1.2">
                        <span style="color:#3ecf8e;font-size:.78rem;">ID: ${id}</span>
                        <span style="color:#f59e0b;font-size:.75rem;">Visits: ${c.total_visits || c.transaction_count || 0}</span>
                        <span style="color:#22d3ee;font-size:.75rem;">Spent: ₨${Number(c.total_spent || 0).toFixed(0)}</span>
                    </div>
                </td>
            </tr>`;
    }).join('');

    tbody.innerHTML = rows + `
        <tr>
            <td colspan="7" style="text-align:right;color:#888;font-size:.78rem;padding-top:10px;">
                Source: ${sourceLabel} · Total: ${customers.length}
            </td>
        </tr>`;
}

async function syncCustomersToSupabaseAdmin() {
    if (currentRole !== 'admin') {
        alert('Admin access required.');
        return;
    }

    const localCustomers = (() => {
        try {
            const arr = JSON.parse(localStorage.getItem('customers') || '[]');
            return Array.isArray(arr) ? arr.map(normalizeCustomerRecord) : [];
        } catch (e) {
            return [];
        }
    })();

    if (!localCustomers.length) {
        alert('No local customer records found to sync.');
        return;
    }

    const syncBtn = document.getElementById('syncCustomersBtn');
    if (syncBtn) {
        syncBtn.disabled = true;
        syncBtn.textContent = 'Syncing...';
    }

    // Try server-side sync first (recommended: uses backend key and avoids browser auth issues).
    try {
        const resp = await fetch('/api/admin/sync-customers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: currentAdminSession.email,
                password: currentAdminSession.password,
                customers: localCustomers
            })
        });

        if (resp.ok) {
            const payload = await resp.json();
            if (syncBtn) {
                syncBtn.disabled = false;
                syncBtn.textContent = 'Sync Customers to Supabase';
            }
            alert(`Sync complete. Inserted/Updated: ${payload.inserted || localCustomers.length}`);
            loadAdminUsersTable();
            return;
        }
    } catch (e) {
        // Fallback to direct browser sync below.
    }

    if (!_sb) initSupabase();
    if (!_sb) {
        if (syncBtn) {
            syncBtn.disabled = false;
            syncBtn.textContent = 'Sync Customers to Supabase';
        }
        alert('Sync failed: backend and Supabase client both unavailable.');
        return;
    }

    let inserted = 0;
    let skipped = 0;
    const failed = [];

    for (const customer of localCustomers) {
        const id = getCustomerNumber(customer);
        try {
            const existing = await findCustomerInSupabase(id);
            if (existing) {
                skipped += 1;
                continue;
            }
            const ok = await insertCustomerToSupabase(customer);
            if (ok) inserted += 1;
            else failed.push(id || 'unknown');
        } catch (e) {
            failed.push(id || 'unknown');
        }
    }

    if (!failed.length) {
        if (syncBtn) {
            syncBtn.disabled = false;
            syncBtn.textContent = 'Sync Customers to Supabase';
        }
        alert(`Sync complete. Inserted: ${inserted}, Skipped(existing): ${skipped}`);
        loadAdminUsersTable();
        return;
    }

    const sqlRows = localCustomers
        .map((c, idx) => {
            const cid = String(getCustomerNumber(c) || '').replace(/'/g, "''");
            const pwd = String(c.password || '12345').replace(/'/g, "''");
            const id = idx + 1;
            return `(${id}, '${cid}', '${pwd}')`;
        })
        .join(',\n');

    const sql =
`insert into public.customers (id, customer_id, password) values
${sqlRows}
on conflict (id) do update set
customer_id = excluded.customer_id,
password = excluded.password;`;

    try { navigator.clipboard.writeText(sql); } catch (e) {}

    alert(
        `Supabase blocked some inserts (failed: ${failed.length}).\n\n` +
        `Use this SQL in Supabase Table Editor/SQL Editor (already copied):\n\n${sql}`
    );

    if (syncBtn) {
        syncBtn.disabled = false;
        syncBtn.textContent = 'Sync Customers to Supabase';
    }
}

function showPage(pageName) {
    if (pageName.startsWith('admin-') && currentRole !== 'admin') {
        pageName = 'home';
    }
    if (pageName.startsWith('customer-') && currentRole !== 'user') {
        pageName = 'home';
    }

    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    // Show selected page
    const selectedPage = document.getElementById(pageName);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }
    
    // Update nav items
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    
    const activeNav = document.querySelector(`.nav-item[data-page="${pageName}"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
    
    // Update page title
    const titleMap = {
        'home': 'Welcome to AI Smart Vending',
        'admin-overview': 'Admin Overview',
        'admin-machines': 'Machine Management',
        'admin-inventory': 'Inventory Management',
        'admin-sales': 'Sales Report',
        'admin-users': 'User Management',
        'customer-browse': 'Browse Products',
        'customer-health': 'Health Tracker',
        'customer-orders': 'My Orders',
        'customer-nutrition': 'Nutrition Guide',
        'settings': 'Settings'
    };
    
    document.getElementById('pageTitle').textContent = titleMap[pageName] || 'Dashboard';
    
    // Close sidebar on mobile
    const sidebar = document.querySelector('.sidebar');
    if (window.innerWidth < 768) {
        sidebar.classList.remove('active');
    }
    
        // If admin is viewing the Admin Overview, ensure the Live Data (Supabase) button is present
        if (pageName === 'admin-overview' && currentRole === 'admin') {
            ensureLiveDataButton();
            loadLiveCustomers();
        }
        if ((pageName === 'home' || pageName === 'admin-overview') && currentRole === 'admin') {
            if (typeof loadDashboardData === 'function') loadDashboardData();
        }
        if (pageName === 'admin-users' && currentRole === 'admin') {
            loadAdminUsersTable();
        }
        // Load customer's orders when they navigate to My Orders
        if (pageName === 'customer-orders' && currentRole === 'user') {
            loadCustomerOrders();
        }
        // Load customer health when they navigate to Health Tracker
        if (pageName === 'customer-health' && currentRole === 'user') {
            loadCustomerHealth();
        }
}

// ============================================
// SIDEBAR TOGGLE
// ============================================

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('active');
}

// ============================================
// PROFILE MENU
// ============================================

function toggleProfileMenu() {
    const menu = document.getElementById('profileMenu');
    menu.classList.toggle('hidden');
    menu.classList.toggle('active');
}

// Close profile menu when clicking outside
document.addEventListener('click', function(event) {
    const menu = document.getElementById('profileMenu');
    const profileBtn = document.querySelector('.profile-btn');
    
    if (!menu.contains(event.target) && !profileBtn.contains(event.target)) {
        menu.classList.add('hidden');
        menu.classList.remove('active');
    }
});

// ============================================
// LOGOUT
// ============================================

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        currentCustomerPassword = '';
        currentAdminSession = { email: '', password: '' };
        syncAdminSessionGlobal();
        currentCustomerData = null;
        stopLiveRefresh();
        
        // Show login, hide dashboard
        document.getElementById('loginModal').classList.add('active');
        document.getElementById('dashboard').classList.add('hidden');
        
        // Clear form
        document.getElementById('loginForm').reset();
        
        // Reset to admin role
        document.querySelector('input[name="role"][value="admin"]').checked = true;
    }
}

// ============================================
// CHARTS INITIALIZATION
// ============================================

function initializeCharts() {
    const chartConfig = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                labels: {
                    color: '#94a3b8',
                    font: { family: "'Outfit', sans-serif" }
                }
            }
        },
        scales: {
            y: {
                ticks: { color: '#94a3b8' },
                grid: { color: 'rgba(255, 255, 255, 0.05)' }
            },
            x: {
                ticks: { color: '#94a3b8' },
                grid: { color: 'rgba(255, 255, 255, 0.05)' }
            }
        }
    };

    // Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        charts.sales = new Chart(salesCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Sales (₨)',
                    data: [2400, 1398, 2210, 2290, 2000, 2181, 2500],
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: chartConfig
        });
    }

    // Machine Status Chart
    const machineCtx = document.getElementById('machineChart');
    if (machineCtx) {
        charts.machine = new Chart(machineCtx, {
            type: 'doughnut',
            data: {
                labels: ['Active', 'Maintenance', 'Offline'],
                datasets: [{
                    data: [20, 3, 1],
                    backgroundColor: [
                        '#43e97b',
                        '#f5a623',
                        '#f5576c'
                    ]
                }]
            },
            options: chartConfig
        });
    }

    // Revenue Chart
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        charts.revenue = new Chart(revenueCtx, {
            type: 'bar',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Revenue (₨)',
                    data: [8400, 9210, 11290, 12000],
                    backgroundColor: 'rgba(34, 211, 238, 0.7)',
                    borderColor: '#22d3ee',
                    borderWidth: 1
                }]
            },
            options: chartConfig
        });
    }

    // Category Chart
    const categoryCtx = document.getElementById('categoryChart');
    if (categoryCtx) {
        charts.category = new Chart(categoryCtx, {
            type: 'pie',
            data: {
                labels: ['Fruits', 'Vegetables', 'Snacks', 'Beverages'],
                datasets: [{
                    data: [25, 20, 30, 25],
                    backgroundColor: [
                        '#6366f1',
                        '#22d3ee',
                        '#43e97b',
                        '#f5a623'
                    ]
                }]
            },
            options: chartConfig
        });
    }
}

// ============================================
// RESPONSIVE HANDLING
// ============================================

window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
        document.querySelector('.sidebar').classList.remove('active');
    }
});

// ============================================
// INITIALIZE ON LOAD
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Set focus to username field
    try { document.getElementById('loginEmail').focus(); } catch (e) {}
    
    // Initialize with demo data if needed
    console.log('Dashboard initialized successfully');
    // load gallery images (if available)
    loadGallery();
});

// Load images into the left gallery - High quality vending machine images
let _slideshow = {
    slides: [
        'pix/DISPENSING.jpg',
        'pix/Side-Angle.png',
        'pix/gettyimages-1034297924-612x612.jpg',
        'pix/gettyimages-1867958935-612x612.jpg',
        'pix/NUTS.jfif',
        'pix/PROTIEN SHAKES.jfif'
    ],
    index: 0,
    timer: null,
    delay: 5000 // 5 seconds per slide
};

function loadGallery() {
    const slideshowContainer = document.getElementById('slideshowContainer');
    const dotsContainer = document.getElementById('slideshowDots');
    if (!slideshowContainer || !dotsContainer) return;

    // Create dots
    _slideshow.slides.forEach((_, idx) => {
        const dot = document.createElement('div');
        dot.className = 'slideshow-dot' + (idx === 0 ? ' active' : '');
        dot.addEventListener('click', () => {
            _slideshow.index = idx;
            updateSlide();
            resetSlideshowTimer();
        });
        dotsContainer.appendChild(dot);
    });

    // Initialize slideshow
    startSlideshow();
    updateSlide();
}

function updateSlide() {
    const mainSlide = document.getElementById('mainSlide');
    const dots = document.querySelectorAll('.slideshow-dot');
    
    if (mainSlide && _slideshow.slides.length > 0) {
        mainSlide.src = _slideshow.slides[_slideshow.index];
        
        // Update active dot
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === _slideshow.index);
        });
    }
}

function nextSlide() {
    _slideshow.index = (_slideshow.index + 1) % _slideshow.slides.length;
    updateSlide();
}

function startSlideshow() {
    clearInterval(_slideshow.timer);
    _slideshow.timer = setInterval(nextSlide, _slideshow.delay);
}

function resetSlideshowTimer() {
    startSlideshow();
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Format currency
function formatCurrency(amount) {
    return '₨' + amount.toLocaleString('en-PK', { minimumFractionDigits: 0 });
}

// Format date
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-PK', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Get greeting based on time
function getTimeGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
}

// Add animation on scroll
function addScrollAnimation() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    });

    document.querySelectorAll('.stat-card, .machine-card, .food-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'all 0.5s ease-out';
        observer.observe(el);
    });
}

// ============================================
// IMAGE UPLOAD FUNCTIONALITY
// ============================================

function handleImageUpload(event) {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;
    
    // Convert files to data URLs
    const uploadedImages = [];
    let loadedCount = 0;
    
    files.forEach((file, index) => {
        if (index >= 5) return; // Max 5 images
        
        const reader = new FileReader();
        reader.onload = (e) => {
            uploadedImages.push(e.target.result);
            loadedCount++;
            
            // When all files are loaded, update slideshow
            if (loadedCount === files.length || uploadedImages.length === 5) {
                // Pad with existing images if needed
                while (uploadedImages.length < 5) {
                    uploadedImages.push(_slideshow.slides[uploadedImages.length]);
                }
                
                _slideshow.slides = uploadedImages.slice(0, 5);
                _slideshow.index = 0;
                
                // Reload gallery
                loadGallery();
                
                alert(`✓ ${uploadedImages.length} images uploaded!\n\nSlideshow updated with your pictures.`);
            }
        };
        reader.readAsDataURL(file);
    });
}

// Handle logo upload
function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
    }
    
    if (currentRole !== 'admin' || !currentAdminSession.email || !currentAdminSession.password) {
        alert('Only logged-in admin can update the permanent logo.');
        event.target.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
        const logoDataUrl = e.target.result;

        try {
            const payload = await apiJson('/api/admin/logo', {
                method: 'POST',
                body: JSON.stringify({
                    email: currentAdminSession.email,
                    password: currentAdminSession.password,
                    filename: file.name,
                    data_url: logoDataUrl
                })
            });
            const logoPath = payload.logo_path || logoDataUrl;
            applyLogoToAll(logoPath);
            localStorage.setItem(CUSTOM_LOGO_KEY, logoPath);
            alert('✓ Logo uploaded successfully!\n\nPermanent logo updated for all users.');
        } catch (err) {
            console.warn('Could not upload logo to server', err);
            alert(err.message || 'Logo upload failed. Please try again.');
        }

        event.target.value = '';
    };
    reader.readAsDataURL(file);
}

// Show logo options menu
function showLogoOptions(event) {
    event.preventDefault();
    const menu = document.getElementById('logoMenu');
    if (menu) {
        menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
    }
}

// Close logo menu
function closeLogoMenu() {
    const menu = document.getElementById('logoMenu');
    if (menu) {
        menu.style.display = 'none';
    }
}

// Change to preset logo
function changeLogo(logoPath) {
    applyLogoToAll(logoPath);
    localStorage.setItem(CUSTOM_LOGO_KEY, logoPath);
    closeLogoMenu();
}

// Call animation setup when page loads
window.addEventListener('load', function() {
    addScrollAnimation();
    restoreCustomLogo();
});
