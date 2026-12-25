const API_BASE = "http://localhost:3000";
const themeBtn = document.getElementById("themeBtn");

const SUN_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
const MOON_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;

function applyTheme(mode) {
  if (mode === "light") {
    document.body.classList.add("light");
    themeBtn.innerHTML = MOON_SVG;
  } else {
    document.body.classList.remove("light");
    themeBtn.innerHTML = SUN_SVG;
  }
}

chrome.storage.local.get("bungkusin_ext_theme", ({ bungkusin_ext_theme }) => {
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  applyTheme(bungkusin_ext_theme || (prefersLight ? "light" : "dark"));
});

themeBtn.addEventListener("click", async () => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  applyTheme(next);
  await chrome.storage.local.set({ bungkusin_ext_theme: next });
});

const loginView = document.getElementById("loginView");
const appsView = document.getElementById("appsView");
const logoutBtn = document.getElementById("logoutBtn");
const loginBtn = document.getElementById("loginBtn");
const errMsg = document.getElementById("errMsg");
const appsGrid = document.getElementById("appsGrid");
const pkgName = document.getElementById("pkgName");
const pkgType = document.getElementById("pkgType");
const searchApp = document.getElementById("searchApp");
let allApps = [];

function renderApps(apps) {
  appsGrid.innerHTML = "";
  if (apps.length === 0) {
    appsGrid.innerHTML = `<p style="grid-column:span 3; font-size:11px; color:#94a3b8; text-align:center; padding:16px 0;">Aplikasi tidak ditemukan.</p>`;
    return;
  }
  apps.forEach((app) => {
    const domain = new URL(app.url).hostname;
    const btn = document.createElement("button");
    btn.className = "app-card";
    btn.innerHTML = `
      <div class="app-icon" style="background:#fff; padding:4px;">
        <img src="https://www.google.com/s2/favicons?domain=${domain}&sz=128" alt="${app.name}" style="width:22px; height:22px; object-fit:contain; border-radius:4px;" />
      </div>
      <div class="app-name">${app.name}</div>
    `;
    btn.addEventListener("click", () => {
      chrome.runtime.sendMessage({
        type: "OPEN_APP",
        url: app.url,
        cookies: app.cookies || [],
      });
    });
    appsGrid.appendChild(btn);
  });
}

searchApp.addEventListener("input", () => {
  const q = searchApp.value.toLowerCase();
  renderApps(allApps.filter((a) => a.name.toLowerCase().includes(q)));
});

function showError(msg) {
  errMsg.textContent = msg;
  errMsg.classList.remove("hidden");
}

async function loadApps(token) {
  try {
    const res = await fetch(`${API_BASE}/api/extension/apps`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      await chrome.storage.local.remove("bungkusin_token");
      loginView.classList.remove("hidden");
      appsView.classList.add("hidden");
      logoutBtn.classList.add("hidden");
      return;
    }

    const data = await res.json();
    document.querySelector(".header").classList.add("logged-in");
    loginView.classList.add("hidden");
    appsView.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");

    if (!data.subscription) {
      pkgName.textContent = "TIDAK AKTIF";
      pkgType.textContent = "Belum berlangganan";
      appsGrid.innerHTML = `<p style="grid-column:span 3; font-size:11px; color:#94a3b8; text-align:center; padding:20px 0;">Silakan beli paket di website Bungkusin terlebih dahulu.</p>`;
      return;
    }

    pkgName.textContent = data.subscription.packageName;
    pkgType.textContent = data.subscription.accountType === "PRIVATE" ? "Pribadi" : "Bersama";
    allApps = data.apps;
    renderApps(allApps);
  } catch {
    showError("Gagal terhubung ke server localhost:3000.");
  }
}

loginBtn.addEventListener("click", async () => {
  errMsg.classList.add("hidden");
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await fetch(`${API_BASE}/api/extension/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      showError(data.error || "Login gagal.");
      return;
    }
    await chrome.storage.local.set({ bungkusin_token: data.token });
    loadApps(data.token);
  } catch {
    showError("Server tidak merespons. Pastikan npm run dev berjalan.");
  }
});

const logoutModal = document.getElementById("logoutModal");
const cancelLogoutBtn = document.getElementById("cancelLogoutBtn");
const confirmLogoutBtn = document.getElementById("confirmLogoutBtn");

logoutBtn.addEventListener("click", () => {
  logoutModal.classList.remove("hidden");
});

cancelLogoutBtn.addEventListener("click", () => {
  logoutModal.classList.add("hidden");
});

confirmLogoutBtn.addEventListener("click", async () => {
  logoutModal.classList.add("hidden");
  await chrome.storage.local.remove("bungkusin_token");
  document.querySelector(".header").classList.remove("logged-in");
  appsView.classList.add("hidden");
  logoutBtn.classList.add("hidden");
  loginView.classList.remove("hidden");
});

chrome.storage.local.get("bungkusin_token", ({ bungkusin_token }) => {
  if (bungkusin_token) loadApps(bungkusin_token);
});
