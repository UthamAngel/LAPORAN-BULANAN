// ============================================================================
// TAHAP 2: PENGATURAN & AUTENTIKASI ADMIN (FIREBASE AUTH)
// - Hanya 1 akun admin (dibuat manual di Firebase Console)
// - Tidak ada fitur pendaftaran admin dari website
// ============================================================================
window.ADMIN_CONFIG = {
  adminEmail: "rustamlapodi8184@gmail.com",
  // Opsional: isi UID admin dari Firebase Console untuk validasi ganda di sisi klien
  // (Keamanan utama tetap di Firestore Security Rules pada Tahap 9)
  adminUid: ""
};

window.AdminState = {
  user: null,
  role: null, // "admin" | "pelihat" | "tamu" | null
  isAdmin: false,
  checked: false,
  listeners: []
};

window.AdminAuth = {
  onChange(cb) {
    window.AdminState.listeners.push(cb);
  },

  notify() {
    window.AdminState.listeners.forEach((cb) => cb(window.AdminState));
    this.updateUI();
  },

  isAdminUser(user) {
    if (!user) return false;
    const emailMatch = (user.email || "").trim().toLowerCase() === window.ADMIN_CONFIG.adminEmail.trim().toLowerCase();
    if (window.ADMIN_CONFIG.adminUid) {
      return emailMatch && user.uid === window.ADMIN_CONFIG.adminUid;
    }
    return emailMatch;
  },

  init() {
    if (window.FB && window.FB.auth) {
      window.FB.auth.onAuthStateChanged((user) => {
        window.AdminState.user = user || null;
        window.AdminState.isAdmin = this.isAdminUser(user);
        window.AdminState.role = window.AdminState.isAdmin ? "admin" : null;
        window.AdminState.checked = true;
        this.notify();

        if (window.AuthGate && typeof window.AuthGate.onAuthResolved === "function") {
          window.AuthGate.onAuthResolved(user, window.AdminState.role);
        }
      });
    } else {
      window.AdminState.checked = true;
      this.notify();
      if (window.AuthGate && typeof window.AuthGate.onAuthResolved === "function") {
        window.AuthGate.onAuthResolved(null, null);
      }
    }
  },

  async loginAdmin(email, password) {
    const cleanEmail = (email || "").trim().toLowerCase();
    if (!window.FB || !window.FB.auth) {
      throw new Error("Layanan Firebase Authentication belum tersedia.");
    }
    try {
      const cred = await window.FB.auth.signInWithEmailAndPassword(cleanEmail, password);
      if (!this.isAdminUser(cred.user)) {
        await window.FB.auth.signOut();
        throw new Error("Username atau password salah.");
      }
      window.AdminState.user = cred.user;
      window.AdminState.isAdmin = true;
      window.AdminState.role = "admin";
      this.notify();
      return cred.user;
    } catch (err) {
      if (err.code === "auth/too-many-requests") {
        throw new Error("Terlalu banyak percobaan login gagal. Silakan tunggu beberapa saat sebelum mencoba lagi.");
      }
      if (err.code === "auth/network-request-failed") {
        throw new Error("Koneksi internet bermasalah. Periksa jaringan Anda.");
      }
      if (err.code === "auth/operation-not-allowed") {
        throw new Error("Login Email/Password belum diaktifkan di Firebase Console.");
      }
      // Pesan umum agar tidak membocorkan apakah akun terdaftar
      throw new Error("Username atau password salah.");
    }
  },

  async logout() {
    if (window.FB && window.FB.auth && window.FB.auth.currentUser) {
      await window.FB.auth.signOut();
    }
    window.AdminState.user = null;
    window.AdminState.isAdmin = false;
    window.AdminState.role = null;
    this.notify();
    if (window.AuthGate) {
      window.AuthGate.hideAppShell();
      window.AuthGate.showEntryGate();
    }
  },

  canEdit() {
    const isPrevYear = window.DataStore && window.DataStore.isYearLocked(window.DataStore.currentYear);
    return window.AdminState.isAdmin && !isPrevYear;
  },

  requireAdmin(actionLabel = "mengubah data") {
    if (!window.AdminState.isAdmin) {
      if (window.UI) window.UI.toast(`Akses terkunci. Hanya Admin yang dapat ${actionLabel}.`, "warning");
      return false;
    }
    if (window.DataStore && window.DataStore.isYearLocked(window.DataStore.currentYear)) {
      if (window.UI) window.UI.toast(`Tahun ${window.DataStore.currentYear} adalah arsip tahun sebelumnya dan tidak dapat diubah lagi.`, "warning");
      return false;
    }
    return true;
  },

  updateUI() {
    const btn = document.getElementById("adminAuthBtn");
    const badge = document.getElementById("modeStatusBadge");
    if (!btn) return;

    if (window.AdminState.isAdmin) {
      btn.innerHTML = `<i data-lucide="shield-check"></i><span>Admin</span>`;
      btn.classList.add("is-admin");
      if (badge) {
        const locked = window.DataStore && window.DataStore.isYearLocked(window.DataStore.currentYear);
        badge.innerHTML = locked
          ? `<span class="dot locked"></span> Arsip (Baca Saja)`
          : `<span class="dot active"></span> Mode Admin (Edit Aktif)`;
      }
    } else {
      btn.innerHTML = `<i data-lucide="log-out"></i><span>Keluar</span>`;
      btn.classList.remove("is-admin");
      if (badge) {
        badge.innerHTML = `<span class="dot readonly"></span> Belum Masuk`;
      }
    }
    if (window.lucide) window.lucide.createIcons();
  }
};
