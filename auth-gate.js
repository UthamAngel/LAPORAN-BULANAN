// ============================================================================
// TAHAP 4: LOADING SCREEN, PILIHAN MASUK (ADMIN & PELIHAT TANPA AKUN)
// ============================================================================

window.AuthGate = {
  loadingDone: false,
  authResolved: false,
  pendingUser: null,
  pendingRole: null,

  init() {
    this.hideAppShell();
    this.showLoading();

    setTimeout(() => {
      this.loadingDone = true;
      this.tryReveal();
    }, 1000);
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
      setTimeout(() => el.classList.remove("active", "fade-out"), 380);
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
          infoBox.innerHTML = "Membuka mode Pelihat...";
          infoBox.style.display = "block";
        }
        const user = await window.AdminAuth.enterAsPelihat();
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
          <input type="password" name="password" required autocomplete="new-password" placeholder="Masukkan kata sandi">
        </div>
        <div id="gateAdminError" class="auth-error"></div>
        <div class="auth-actions">
          <button type="submit" id="gateAdminSubmitBtn" class="btn-primary full-width">
            <i data-lucide="log-in"></i><span>Masuk sebagai Admin</span>
          </button>
        </div>
      </form>
    `;
    window.UI.openModal("Login Admin Sekolah", html);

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
        btn.innerHTML = `<i data-lucide="log-in"></i><span>Masuk sebagai Admin</span>`;
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  window.AuthGate.init();
});
