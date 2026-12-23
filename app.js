// ===== KONFIGURASI =====
const PASSWORD = "623022";
// Ganti dengan Web App URL dari Google Apps Script milikmu
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzyZ_bcKr1U6xzF6a3BbiZZTSMnPgR0HToNYUWMe3835OuSlePM9cI2pyeYZvlEaR_B/exec";

const STORAGE_KEY = "keuangan_transaksi_v1";
const AUTH_KEY = "keuangan_sudah_login";

// ===== UTIL =====
const rupiah = (n) => "Rp" + Number(n || 0).toLocaleString("id-ID");

const tanggalFormat = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("id-ID", {
    day: "2-digit", month: "short", year: "numeric"
  });
};

// ===== DATA TRANSAKSI (LOCAL STORAGE) =====
function getTransaksi() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function simpanTransaksiLokal(data) {
  const list = getTransaksi();
  list.push({ ...data, id: Date.now() });
  // Urutkan dari tanggal terbaru
  list.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function hapusTransaksiLokal(id) {
  const list = getTransaksi().filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function hitungRingkasan(list = getTransaksi()) {
  let masuk = 0;
  let keluar = 0;
  list.forEach((item) => {
    masuk += Number(item.pemasukan || 0);
    keluar += Number(item.pengeluaran || 0);
  });
  return { masuk, keluar, saldo: masuk - keluar };
}

// ===== PENGATURAN LAYAR KUNCI & SESI =====
function initAuth(onUnlocked) {
  const lockScreen = document.getElementById("lockScreen");
  const appEl = document.getElementById("app");
  const passwordInput = document.getElementById("passwordInput");
  const unlockBtn = document.getElementById("unlockBtn");
  const lockError = document.getElementById("lockError");
  const logoutBtn = document.getElementById("logoutBtn");
  const tanggalHariIni = document.getElementById("tanggalHariIni");

  function buka() {
    sessionStorage.setItem(AUTH_KEY, "true");
    if (lockScreen) lockScreen.style.display = "none";
    if (appEl) appEl.style.display = "block";
    if (tanggalHariIni) {
      tanggalHariIni.textContent = new Date().toLocaleDateString("id-ID", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
      });
    }
    if (typeof onUnlocked === "function") onUnlocked();
  }

  // Jika sudah login di tab ini, langsung buka (tidak perlu ketik password tiap pindah halaman)
  if (sessionStorage.getItem(AUTH_KEY) === "true") {
    buka();
  } else if (passwordInput) {
    passwordInput.focus();
  }

  function cobaBuka() {
    if (!passwordInput) return;
    if (passwordInput.value.trim() === PASSWORD) {
      if (lockError) lockError.textContent = "";
      buka();
    } else {
      if (lockError) lockError.textContent = "Password salah. Coba lagi.";
      lockScreen.classList.remove("shake");
      void lockScreen.offsetWidth;
      lockScreen.classList.add("shake");
      passwordInput.value = "";
      passwordInput.focus();
    }
  }

  if (unlockBtn) unlockBtn.addEventListener("click", cobaBuka);
  if (passwordInput) {
    passwordInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") cobaBuka();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem(AUTH_KEY);
      window.location.href = "index.html";
    });
  }
}

function updateKartuRingkasan() {
  const { masuk, keluar, saldo } = hitungRingkasan();
  const sumMasuk = document.getElementById("sumMasuk");
  const sumKeluar = document.getElementById("sumKeluar");
  const sumSaldo = document.getElementById("sumSaldo");

  if (sumMasuk) sumMasuk.textContent = rupiah(masuk);
  if (sumKeluar) sumKeluar.textContent = rupiah(keluar);
  if (sumSaldo) {
    sumSaldo.textContent = rupiah(saldo);
    sumSaldo.style.color = saldo < 0 ? "#c2413a" : "#1b2430";
  }
}