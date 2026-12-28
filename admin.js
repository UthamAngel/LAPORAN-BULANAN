// ============================================================================
// TAHAP 2 & TAHAP 3: AUTENTIKASI ADMIN & PELIHAT (FIREBASE AUTH)
// - Admin: 1 akun email (dibuat manual di Firebase Console)
// - Pelihat: login username + password -> internal email username@smp07waesama.local
// - Tidak ada pendaftaran bebas dari website
// ============================================================================
window.ADMIN_CONFIG = {
  adminEmail: "rustamlapodi8184@gmail.com",
  // Opsional: isi UID admin dari Firebase Console untuk validasi ganda di sisi klien
  adminUid: "",
  viewerDomain: "smp07waesama.local"
};

window.AdminState = {
  user: null,
  role: null, // "admin" | "pelihat" | "tamu" | null
  username: "",
  isAdmin: false,
  isPelihat: false,
  isTamu: false,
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
    if (!user || user.isAnonymous) return false;
    const emailMatch = (user.email || "").trim().toLowerCase() === window.ADMIN_CONFIG.adminEmail.trim().toLowerCase();
    if (window.ADMIN_CONFIG.adminUid) {
      return emailMatch && user.uid === window.ADMIN_CONFIG.adminUid;
    }
    return emailMatch;
  },

  usernameToEmail(username) {
    const clean = String(username || "").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
    return `${clean}@${window.ADMIN_CONFIG.viewerDomain}`;
  },

  emailToUsername(email) {
    const suffix = `@${window.ADMIN_CONFIG.viewerDomain}`;
    const lower = String(email || "").toLowerCase();
    return lower.endsWith(suffix) ? lower.slice(0, -suffix.length) : lower;
  },

  isViewerEmail(email) {
    return String(email || "").toLowerCase().endsWith(`@${window.ADMIN_CONFIG.viewerDomain}`);
  },

  async checkViewerBlocked(uid) {
    if (!window.FB || !window.FB.db || !uid) return false;
    try {
      const doc = await window.FB.db.collection("akunPelihat").doc(uid).get();
      if (doc.exists && doc.data().status === "diblokir") {
        return true;
      }
    } catch (e) {
      // Abaikan jika rules belum memperbolehkan baca sebelum Tahap 9
    }
    return false;
  },

  init() {
    if (window.FB && window.FB.auth) {
      window.FB.auth.onAuthStateChanged(async (user) => {
        if (!user) {
          window.AdminState.user = null;
          window.AdminState.role = null;
          window.AdminState.username = "";
          window.AdminState.isAdmin = false;
          window.AdminState.isPelihat = false;
          window.AdminState.isTamu = false;
        } else if (this.isAdminUser(user)) {
          window.AdminState.user = user;
          window.AdminState.role = "admin";
          window.AdminState.username = "Admin";
          window.AdminState.isAdmin = true;
          window.AdminState.isPelihat = false;
          window.AdminState.isTamu = false;
        } else if (!user.isAnonymous && this.isViewerEmail(user.email)) {
          const blocked = await this.checkViewerBlocked(user.uid);
          if (blocked) {
            await window.FB.auth.signOut();
            window.AdminState.user = null;
            window.AdminState.role = null;
            window.AdminState.isPelihat = false;
            if (window.UI) window.UI.toast("Akun Anda sedang diblokir oleh Admin.", "error");
          } else {
            window.AdminState.user = user;
            window.AdminState.role = "pelihat";
            window.AdminState.username = this.emailToUsername(user.email);
            window.AdminState.isAdmin = false;
            window.AdminState.isPelihat = true;
            window.AdminState.isTamu = false;
          }
        } else {
          // Tamu (Anonymous) akan diaktifkan penuh pada Tahap 4
          window.AdminState.user = user;
          window.AdminState.role = user.isAnonymous ? "tamu" : null;
          window.AdminState.username = user.isAnonymous ? "Tamu" : "";
          window.AdminState.isAdmin = false;
          window.AdminState.isPelihat = false;
          window.AdminState.isTamu = !!user.isAnonymous;
        }

        window.AdminState.checked = true;
        this.notify();

        if (window.AuthGate && typeof window.AuthGate.onAuthResolved === "function") {
          window.AuthGate.onAuthResolved(window.AdminState.user, window.AdminState.role);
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
      return cred.user;
    } catch (err) {
      if (err.code === "auth/too-many-requests") {
        throw new Error("Terlalu banyak percobaan login gagal. Silakan tunggu beberapa saat.");
      }
      if (err.code === "auth/network-request-failed") {
        throw new Error("Koneksi internet bermasalah. Periksa jaringan Anda.");
      }
      throw new Error("Username atau password salah.");
    }
  },

  async loginPelihat(username, password) {
    const cleanUser = String(username || "").trim().toLowerCase();
    if (!cleanUser || !password) {
      throw new Error("Username atau password salah.");
    }
    // Tolak jika seseorang mencoba memasukkan email langsung
    if (cleanUser.includes("@")) {
      throw new Error("Username atau password salah.");
    }
    if (!window.FB || !window.FB.auth) {
      throw new Error("Layanan Firebase Authentication belum tersedia.");
    }

    const internalEmail = this.usernameToEmail(cleanUser);
    try {
      const cred = await window.FB.auth.signInWithEmailAndPassword(internalEmail, password);
      const blocked = await this.checkViewerBlocked(cred.user.uid);
      if (blocked) {
        await window.FB.auth.signOut();
        throw new Error("Akun Anda sedang diblokir oleh Admin.");
      }
      return cred.user;
    } catch (err) {
      if (err.message === "Akun Anda sedang diblokir oleh Admin.") throw err;
      if (err.code === "auth/too-many-requests") {
        throw new Error("Terlalu banyak percobaan login gagal. Silakan tunggu beberapa saat.");
      }
      if (err.code === "auth/network-request-failed") {
        throw new Error("Koneksi internet bermasalah. Periksa jaringan Anda.");
      }
      // Pesan umum tanpa membocorkan status username
      throw new Error("Username atau password salah.");
    }
  },

  async logout() {
    if (window.FB && window.FB.auth && window.FB.auth.currentUser) {
      await window.FB.auth.signOut();
    }
    window.AdminState.user = null;
    window.AdminState.role = null;
    window.AdminState.username = "";
    window.AdminState.isAdmin = false;
    window.AdminState.isPelihat = false;
    window.AdminState.isTamu = false;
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
    } else if (window.AdminState.isPelihat) {
      btn.innerHTML = `<i data-lucide="user-check"></i><span>${window.Utils.esc(window.AdminState.username || "Pelihat")}</span>`;
      btn.classList.remove("is-admin");
      if (badge) {
        badge.innerHTML = `<span class="dot readonly"></span> Mode Pelihat (Baca Saja)`;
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
