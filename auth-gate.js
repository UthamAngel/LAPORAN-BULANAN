// ============================================================================
// TAHAP 8: LOADING SCREEN, GERBANG MASUK, TOGGLE PASSWORD, & BATAS HARIAN
// - Tombol gerbang: "Login" (Admin) & "Masuk" (Pelihat tanpa akun)
// - Icon mata tampil/sembunyi pada input kata sandi
// - Batas pelihat unik harian (default 50/hari, diatur admin di Panel Admin)
// ============================================================================

window.AuthGate = {
  loadingDone: false,
  authResolved: false,
  pendingUser: null,
  pendingRole: null,

  init() {
    this.hideAppShell();
    this.showLoading();

    // Percepat loading: hapus jeda buatan 1 detik
    setTimeout(() => {
      this.loadingDone = true;
      this.tryReveal();
    }, 120);

    // Pengaman: jika jaringan/Firebase lambat, tetap buka gerbang masuk maks 3,5 detik
    setTimeout(() => {
      if (!this.authResolved) {
        this.authResolved = true;
        this.tryReveal();
      }
    }, 3500);
  },

  todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },

  async checkAndRegisterDailyViewer(uid) {
    if (!window.FB || !window.FB.db || !uid) return { allowed: true };
    const tKey = this.todayKey();
    let batas = 50;

    try {
      const setDoc = await window.FB.db.collection("pengaturan").doc("harian").get();
      if (setDoc.exists && Number(setDoc.data().batasPelihatHarian) > 0) {
        batas = Number(setDoc.data().batasPelihatHarian);
      }
    } catch (e) {
      // Gunakan default 50 jika pengaturan belum tersedia
    }

    const dayRef = window.FB.db.collection("pelihatHarian").doc(tKey);
    try {
      const dayDoc = await dayRef.get();
      let daftarUid = [];
      if (dayDoc.exists) {
        daftarUid = Array.isArray(dayDoc.data().daftarUid) ? dayDoc.data().daftarUid : [];
      }

      if (!daftarUid.includes(uid)) {
        if (daftarUid.length >= batas) {
          return {
            allowed: false,
            message: `Batas pelihat harian (${daftarUid.length} dari ${batas}) sudah tercapai hari ini. Silakan coba lagi besok.`
          };
        }
        daftarUid.push(uid);
        await dayRef.set({
          tanggal: tKey,
          daftarUid,
          jumlah: daftarUid.length,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
      return { allowed: true, count: daftarUid.length, batas };
    } catch (e) {
      console.warn("Pengecekan batas harian dilewati sementara:", e.message);
      return { allowed: true };
    }
  },

  onAuthResolved(user, role) {
    this.authResolved = true;
    this.pendingUser = user;
    this.pendingRole = role;
    this.tryReveal();
  },

  tryReveal() {
    if (!this.loadingDone || !this.authResolved) return;
    this.hideLoading();
    if (this.pendingUser && (this.pendingRole === "admin" || this.pendingRole === "pelihat")) {
      this.hideEntryGate();
      this.showAppShell();
      if (window.UI) window.UI.renderActiveView(false);
    } else {
      this.hideAppShell();
      this.showEntryGate();
    }
  },

  hideAppShell() {
    const shell = document.querySelector(".app-shell");
    if (shell) {
      shell.style.display = "none";
      shell.setAttribute("aria-hidden", "true");
    }
  },

  showAppShell() {
    const shell = document.querySelector(".app-shell");
    if (shell) {
      shell.style.display = "block";
      shell.setAttribute("aria-hidden", "false");
    }
    if (window.lucide) window.lucide.createIcons();
  },

  showLoading() {
    const el = document.getElementById("loadingScreen");
    if (el) el.classList.add("active");
  },

  hideLoading() {
    const el = document.getElementById("loadingScreen");
    if (el) {
      el.classList.add("fade-out");
      setTimeout(() => el.classList.remove("active", "fade-out"), 200);
    }
  },

  showEntryGate() {
    const gate = document.getElementById("entryGate");
    if (gate) gate.classList.add("active");
    if (window.lucide) window.lucide.createIcons();
  },

  hideEntryGate() {
    const gate = document.getElementById("entryGate");
    if (gate) gate.classList.remove("active");
  },

  togglePassword(btn) {
    const inp = document.getElementById("gateAdminPassword");
    if (!inp) return;
    const isPass = inp.type === "password";
    inp.type = isPass ? "text" : "password";
    btn.innerHTML = `<i data-lucide="${isPass ? "eye-off" : "eye"}"></i>`;
    if (window.lucide) window.lucide.createIcons();
  },

  async selectOption(mode) {
    const infoBox = document.getElementById("entryGateNotice");
    if (infoBox) infoBox.style.display = "none";

    if (mode === "admin") {
      this.openAdminLoginForm();
      return;
    }

    if (mode === "pelihat") {
      try {
        if (infoBox) {
          infoBox.innerHTML = "Memeriksa akses &amp; batas harian...";
          infoBox.style.display = "block";
        }
        const user = await window.AdminAuth.enterAsPelihat();
        const quota = await this.checkAndRegisterDailyViewer(user.uid);
        if (!quota.allowed) {
          await window.AdminAuth.logout();
          if (infoBox) {
            infoBox.innerHTML = window.Utils.esc(quota.message);
            infoBox.style.display = "block";
          }
          return;
        }
        if (window.ActivityLog) {
          window.ActivityLog.record({
            uid: user.uid,
            username: "Pelihat",
            jenisPengguna: "Pelihat",
            aktivitas: "Login Berhasil"
          });
        }
        this.hideEntryGate();
        this.showAppShell();
        window.UI.toast("Masuk sebagai Pelihat (Baca Saja, Cetak PDF & Unduh Excel aktif).", "success");
        window.UI.renderActiveView(true);
      } catch (err) {
        if (infoBox) {
          infoBox.innerHTML = window.Utils.esc(err.message);
          infoBox.style.display = "block";
        }
      }
    }
  },

  openAdminLoginForm() {
    const html = `
      <form id="gateAdminLoginForm" class="auth-form" autocomplete="off">
        <p class="card-sub mb-12">Masuk menggunakan akun Admin yang telah dibuat di Firebase Console.</p>
        <div class="form-group">
          <label>Email Admin</label>
          <input type="email" name="email" required autocomplete="off" placeholder="Masukkan email admin">
        </div>
        <div class="form-group">
          <label>Kata Sandi</label>
          <div class="password-wrap">
            <input type="password" id="gateAdminPassword" name="password" required autocomplete="new-password" placeholder="Masukkan kata sandi">
            <button type="button" class="pw-toggle-btn" onclick="window.AuthGate.togglePassword(this)" title="Tampilkan / Sembunyikan Kata Sandi" aria-label="Tampilkan kata sandi">
              <i data-lucide="eye"></i>
            </button>
          </div>
        </div>
        <div id="gateAdminError" class="auth-error"></div>
        <div class="auth-actions">
          <button type="submit" id="gateAdminSubmitBtn" class="btn-primary full-width">
            <i data-lucide="log-in"></i><span>Login</span>
          </button>
        </div>
      </form>
    `;
    window.UI.openModal("Login Admin", html);

    const form = document.getElementById("gateAdminLoginForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("gateAdminError");
      const btn = document.getElementById("gateAdminSubmitBtn");
      errBox.textContent = "";
      btn.disabled = true;
      btn.innerHTML = `<span>Memverifikasi...</span>`;

      const fd = new FormData(form);
      try {
        // Admin bebas dari batas pelihat harian
        const adminUser = await window.AdminAuth.loginAdmin(fd.get("email"), fd.get("password"));
        if (window.ActivityLog) {
          window.ActivityLog.record({
            uid: adminUser.uid,
            username: "Admin",
            jenisPengguna: "Admin",
            aktivitas: "Login Berhasil"
          });
        }
        window.UI.closeModal();
        this.hideEntryGate();
        this.showAppShell();
        window.UI.toast("Berhasil login sebagai Admin.", "success");
        window.UI.renderActiveView(true);
      } catch (err) {
        if (window.ActivityLog) {
          window.ActivityLog.recordFailedLogin(fd.get("email"));
        }
        errBox.textContent = err.message;
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="log-in"></i><span>Login</span>`;
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  window.AuthGate.init();
});
