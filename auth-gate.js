// ============================================================================
// TAHAP 1, 2, & 3: LOADING SCREEN, PILIHAN MASUK, LOGIN ADMIN, & LOGIN PELIHAT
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

  selectOption(mode) {
    const infoBox = document.getElementById("entryGateNotice");
    if (infoBox) infoBox.style.display = "none";

    if (mode === "admin") {
      this.openAdminLoginForm();
      return;
    }
    if (mode === "pelihat") {
      this.openPelihatLoginForm();
      return;
    }

    if (infoBox) {
      infoBox.innerHTML = "Mode dipilih: <strong>Lihat Tanpa Akun</strong>. Firebase Anonymous Authentication akan diaktifkan pada <strong>Tahap 4</strong>.";
      infoBox.style.display = "block";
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
        await window.AdminAuth.loginAdmin(fd.get("email"), fd.get("password"));
        window.UI.closeModal();
        this.hideEntryGate();
        this.showAppShell();
        window.UI.toast("Berhasil login sebagai Admin.", "success");
        window.UI.renderActiveView(true);
      } catch (err) {
        errBox.textContent = err.message;
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="log-in"></i><span>Masuk sebagai Admin</span>`;
        if (window.lucide) window.lucide.createIcons();
      }
    });
  },

  openPelihatLoginForm() {
    const html = `
      <form id="gatePelihatLoginForm" class="auth-form" autocomplete="off">
        <p class="card-sub mb-12">Masuk menggunakan <strong>username</strong> dan <strong>password</strong> yang diberikan oleh Admin sekolah.</p>
        <div class="form-group">
          <label>Username</label>
          <input type="text" name="username" required autocomplete="off" placeholder="Contoh: guru01">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" name="password" required autocomplete="new-password" placeholder="Masukkan password">
        </div>
        <div id="gatePelihatError" class="auth-error"></div>
        <div class="auth-actions">
          <button type="submit" id="gatePelihatSubmitBtn" class="btn-primary full-width">
            <i data-lucide="user-check"></i><span>Masuk sebagai Pelihat</span>
          </button>
        </div>
      </form>
    `;
    window.UI.openModal("Login Pelihat", html);

    const form = document.getElementById("gatePelihatLoginForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("gatePelihatError");
      const btn = document.getElementById("gatePelihatSubmitBtn");
      errBox.textContent = "";
      btn.disabled = true;
      btn.innerHTML = `<span>Memverifikasi...</span>`;

      const fd = new FormData(form);
      try {
        await window.AdminAuth.loginPelihat(fd.get("username"), fd.get("password"));
        window.UI.closeModal();
        this.hideEntryGate();
        this.showAppShell();
        window.UI.toast("Berhasil login sebagai Pelihat (Baca Saja).", "success");
        window.UI.renderActiveView(true);
      } catch (err) {
        errBox.textContent = err.message;
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="user-check"></i><span>Masuk sebagai Pelihat</span>`;
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  window.AuthGate.init();
});
