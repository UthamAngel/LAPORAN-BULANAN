// ============================================================================
// PENGATURAN ADMIN
// Ubah email di bawah ini jika ingin mengganti akun Admin yang berhak mengedit
// ============================================================================
window.ADMIN_CONFIG = {
  adminEmail: "rustamlapodi8184@gmail.com",
  // Kata sandi default hanya untuk mode demo lokal jika Firebase Auth belum diaktifkan
  // Pada penggunaan produksi, gunakan akun yang terdaftar di Firebase Authentication
  allowLocalFallback: false
};

window.AdminState = {
  user: null,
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

  isAdminEmail(email) {
    if (!email) return false;
    return email.trim().toLowerCase() === window.ADMIN_CONFIG.adminEmail.trim().toLowerCase();
  },

  init() {
    if (window.FB && window.FB.auth) {
      window.FB.auth.onAuthStateChanged((user) => {
        window.AdminState.user = user;
        window.AdminState.isAdmin = !!(user && this.isAdminEmail(user.email));
        window.AdminState.checked = true;
        this.notify();
      });
    } else {
      const saved = sessionStorage.getItem("lbs_local_admin");
      if (saved === window.ADMIN_CONFIG.adminEmail) {
        window.AdminState.user = { email: saved };
        window.AdminState.isAdmin = true;
      }
      window.AdminState.checked = true;
      this.notify();
    }
  },

  async login(email, password) {
    const cleanEmail = (email || "").trim().toLowerCase();
    if (!this.isAdminEmail(cleanEmail)) {
      throw new Error("Email tidak terdaftar sebagai Admin sekolah. Hubungi administrator.");
    }

    if (window.FB && window.FB.auth) {
      try {
        const cred = await window.FB.auth.signInWithEmailAndPassword(cleanEmail, password);
        window.AdminState.user = cred.user;
        window.AdminState.isAdmin = true;
        this.notify();
        return cred.user;
      } catch (err) {
        if (err.code === "auth/operation-not-allowed") {
          throw new Error("Autentikasi Email/Password belum diaktifkan di Firebase Console.");
        } else if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
          throw new Error("Email atau kata sandi salah. Jika belum memiliki akun di Firebase Auth, klik tab Daftar Admin.");
        } else if (err.code === "auth/wrong-password") {
          throw new Error("Kata sandi salah.");
        }
        throw new Error(err.message || "Gagal login.");
      }
    } else if (window.ADMIN_CONFIG.allowLocalFallback) {
      sessionStorage.setItem("lbs_local_admin", cleanEmail);
      window.AdminState.user = { email: cleanEmail };
      window.AdminState.isAdmin = true;
      this.notify();
      return window.AdminState.user;
    } else {
      throw new Error("Layanan Firebase Auth tidak tersedia.");
    }
  },

  async register(email, password) {
    const cleanEmail = (email || "").trim().toLowerCase();
    if (!this.isAdminEmail(cleanEmail)) {
      throw new Error("Hanya email Admin yang ditentukan di admin.js yang dapat didaftarkan.");
    }
    if (!password || password.length < 6) {
      throw new Error("Kata sandi minimal 6 karakter.");
    }
    if (window.FB && window.FB.auth) {
      try {
        const cred = await window.FB.auth.createUserWithEmailAndPassword(cleanEmail, password);
        window.AdminState.user = cred.user;
        window.AdminState.isAdmin = true;
        this.notify();
        return cred.user;
      } catch (err) {
        if (err.code === "auth/email-already-in-use") {
          throw new Error("Email admin sudah terdaftar. Silakan langsung login.");
        }
        throw new Error(err.message || "Gagal mendaftarkan admin.");
      }
    }
    throw new Error("Layanan Firebase Auth tidak tersedia.");
  },

  async resetPassword(email) {
    const cleanEmail = (email || "").trim().toLowerCase();
    if (!this.isAdminEmail(cleanEmail)) {
      throw new Error("Hanya email Admin terdaftar yang dapat melakukan reset kata sandi.");
    }
    if (window.FB && window.FB.auth) {
      await window.FB.auth.sendPasswordResetEmail(cleanEmail);
      return true;
    }
    throw new Error("Layanan Firebase Auth tidak tersedia.");
  },

  async logout() {
    if (window.FB && window.FB.auth && window.FB.auth.currentUser) {
      await window.FB.auth.signOut();
    }
    sessionStorage.removeItem("lbs_local_admin");
    window.AdminState.user = null;
    window.AdminState.isAdmin = false;
    this.notify();
  },

  canEdit() {
    // Tahun sebelumnya terkunci permanen & hanya admin yang boleh mengedit
    const isPrevYear = window.DataStore && window.DataStore.isYearLocked(window.DataStore.currentYear);
    return window.AdminState.isAdmin && !isPrevYear;
  },

  requireAdmin(actionLabel = "mengubah data") {
    if (!window.AdminState.isAdmin) {
      window.UI.toast(`Akses terkunci. Silakan login sebagai Admin (${window.ADMIN_CONFIG.adminEmail}) untuk ${actionLabel}.`, "warning");
      window.UI.openLoginModal();
      return false;
    }
    if (window.DataStore && window.DataStore.isYearLocked(window.DataStore.currentYear)) {
      window.UI.toast(`Tahun ${window.DataStore.currentYear} adalah arsip tahun sebelumnya dan tidak dapat diubah lagi.`, "warning");
      return false;
    }
    return true;
  },

  updateUI() {
    const btn = document.getElementById("adminAuthBtn");
    const badge = document.getElementById("modeStatusBadge");
    if (!btn) return;
    if (window.AdminState.isAdmin) {
      btn.innerHTML = `<i data-lucide="shield-check"></i><span>Admin Aktif</span>`;
      btn.classList.add("is-admin");
      if (badge) {
        const locked = window.DataStore && window.DataStore.isYearLocked(window.DataStore.currentYear);
        badge.innerHTML = locked
          ? `<span class="dot locked"></span> Arsip (Baca Saja)`
          : `<span class="dot active"></span> Mode Admin (Edit Aktif)`;
      }
    } else {
      btn.innerHTML = `<i data-lucide="lock"></i><span>Login Admin</span>`;
      btn.classList.remove("is-admin");
      if (badge) {
        badge.innerHTML = `<span class="dot readonly"></span> Mode Tamu (Baca Saja)`;
      }
    }
    if (window.lucide) window.lucide.createIcons();
  }
};
