// ============================================================================
// TAHAP 1: LOADING SCREEN & HALAMAN PILIHAN MASUK
// Mengunci tampilan data sekolah sampai pengguna masuk melalui salah satu opsi.
// ============================================================================

window.AuthGate = {
  selectedMode: null,

  init() {
    this.hideAppShell();
    this.showLoading();

    // Tampilkan loading screen sebentar lalu pindah ke halaman pilihan masuk
    setTimeout(() => {
      this.hideLoading();
      this.showEntryGate();
    }, 1200);
  },

  hideAppShell() {
    const shell = document.querySelector(".app-shell");
    if (shell) {
      shell.style.display = "none";
      shell.setAttribute("aria-hidden", "true");
    }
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

  selectOption(mode) {
    this.selectedMode = mode;
    const infoBox = document.getElementById("entryGateNotice");
    if (!infoBox) return;

    const labels = {
      admin: "Mode dipilih: <strong>Login Admin</strong>. Form login Firebase Admin akan diaktifkan pada <strong>Tahap 2</strong>.",
      pelihat: "Mode dipilih: <strong>Login Pelihat</strong>. Form login username &amp; password akan diaktifkan pada <strong>Tahap 3</strong>.",
      tamu: "Mode dipilih: <strong>Lihat Tanpa Akun</strong>. Firebase Anonymous Authentication akan diaktifkan pada <strong>Tahap 4</strong>."
    };

    infoBox.innerHTML = labels[mode] || "";
    infoBox.style.display = "block";
  }
};

document.addEventListener("DOMContentLoaded", () => {
  window.AuthGate.init();
});
