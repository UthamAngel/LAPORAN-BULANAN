// ============================================================================
// APP CONTROLLER, ROUTING, FLOATING PILL NAV, SKELETON, & UI FEEDBACK
// ============================================================================

window.NAV_ITEMS = [
  { id: "grafik", label: "Grafik", icon: "bar-chart-3", grad: "grad-1" },
  { id: "umum", label: "Data Umum", icon: "school", grad: "grad-2" },
  { id: "identitas", label: "Identitas", icon: "id-card", grad: "grad-3" },
  { id: "rekap", label: "Rekap Data", icon: "pie-chart", grad: "grad-4" },
  { id: "sarpras", label: "Sarana & Prasarana", icon: "building-2", grad: "grad-5" },
  { id: "perpustakaan", label: "Perpustakaan", icon: "book-open", grad: "grad-6" }
];

window.MORE_NAV_ITEMS = [
  { id: "mutasi", label: "Mutasi Keluar", icon: "user-minus", grad: "grad-7" },
  { id: "naiklulus", label: "Naik dan Lulus", icon: "graduation-cap", grad: "grad-8" },
  { id: "excel", label: "Unduh Excel", icon: "file-spreadsheet", grad: "grad-9" }
];

window.UI = {
  currentRoute: "grafik",
  drawerOpen: false,

  toast(msg, type = "info") {
    const host = document.getElementById("toastContainer");
    if (!host) return;
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    const icon = type === "success" ? "check-circle-2" : type === "warning" ? "alert-triangle" : type === "error" ? "x-circle" : "info";
    el.innerHTML = `<i data-lucide="${icon}"></i><span>${window.Utils.esc(msg)}</span>`;
    host.appendChild(el);
    if (window.lucide) window.lucide.createIcons();
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 350);
    }, 3600);
  },

  openModal(title, bodyHtml, wide = false) {
    const overlay = document.getElementById("modalOverlay");
    const box = document.getElementById("modalBox");
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = bodyHtml;
    box.classList.toggle("wide", !!wide);
    overlay.classList.add("open");
    if (window.lucide) window.lucide.createIcons();
  },

  closeModal() {
    document.getElementById("modalOverlay").classList.remove("open");
  },

  openLoginModal() {
    if (window.AdminState.isPelihat) {
      this.openModal(
        "Akun Pelihat Aktif",
        `<div class="auth-status-card">
          <div class="auth-avatar grad-3"><i data-lucide="user-check"></i></div>
          <h4>${window.Utils.esc(window.AdminState.username || "Pelihat")}</h4>
          <p class="card-sub">Mode Pelihat (Baca Saja): Anda dapat melihat data, Cetak PDF, dan Unduh Excel, namun tidak dapat mengubah data.</p>
          <div class="form-actions" style="justify-content:center;margin-top:16px;">
            <button class="btn-secondary" onclick="window.UI.closeModal()">Tutup</button>
            <button class="btn-danger" onclick="window.UI.doLogout()"><i data-lucide="log-out"></i> Keluar (Logout)</button>
          </div>
        </div>`
      );
      return;
    }
    if (window.AdminState.isAdmin) {
      this.openModal(
        "Akun Admin Aktif",
        `<div class="auth-status-card">
          <div class="auth-avatar grad-1"><i data-lucide="shield-check"></i></div>
          <h4>${window.Utils.esc(window.AdminState.user?.email || "")}</h4>
          <p class="card-sub">Anda memiliki hak penuh untuk melihat, menambah, mengubah, menghapus data, serta Cetak PDF dan Unduh Excel.</p>
          <div class="form-actions" style="justify-content:center;margin-top:16px;">
            <button class="btn-secondary" onclick="window.UI.closeModal()">Tutup</button>
            <button class="btn-danger" onclick="window.UI.doLogout()"><i data-lucide="log-out"></i> Keluar (Logout)</button>
          </div>
        </div>`
      );
      return;
    }
    if (window.AuthGate) window.AuthGate.openAdminLoginForm();
  },

  async doLogout() {
    await window.AdminAuth.logout();
    this.closeModal();
    this.toast("Anda telah keluar dari akun Admin.", "info");
    this.renderActiveView(false);
  },

  showSkeleton() {
    const view = document.getElementById("mainView");
    if (!view) return;
    view.innerHTML = `
      <div class="skeleton-wrap">
        <div class="skel skel-title"></div>
        <div class="kpi-grid">
          <div class="skel skel-card"></div>
          <div class="skel skel-card"></div>
          <div class="skel skel-card"></div>
          <div class="skel skel-card"></div>
        </div>
        <div class="skel skel-panel"></div>
      </div>
    `;
  },

  renderNav() {
    const pill = document.getElementById("pillNavBar");
    const drawer = document.getElementById("moreDrawer");
    if (!pill || !drawer) return;

    const mainButtons = window.NAV_ITEMS.map((it) => `
      <button class="pill-tab ${this.currentRoute === it.id ? "active" : ""}" onclick="window.UI.navigate('${it.id}')" title="${it.label}">
        <span class="tab-icon ${it.grad}"><i data-lucide="${it.icon}"></i></span>
        <span class="tab-label">${it.label}</span>
      </button>
    `).join("");

    const isMoreActive = window.MORE_NAV_ITEMS.some((m) => m.id === this.currentRoute);
    pill.innerHTML = `${mainButtons}
      <button class="pill-tab hamburger-tab ${isMoreActive || this.drawerOpen ? "active" : ""}" onclick="window.UI.toggleDrawer(event)" title="Fitur Lainnya">
        <span class="tab-icon grad-menu"><i data-lucide="menu"></i></span>
        <span class="tab-label">Lainnya</span>
      </button>
    `;

    drawer.innerHTML = window.MORE_NAV_ITEMS.map((it) => `
      <button class="drawer-item ${this.currentRoute === it.id ? "active" : ""}" onclick="window.UI.navigate('${it.id}')">
        <span class="tab-icon ${it.grad}"><i data-lucide="${it.icon}"></i></span>
        <span>${it.label}</span>
      </button>
    `).join("");

    drawer.classList.toggle("open", this.drawerOpen);
    if (window.lucide) window.lucide.createIcons();
  },

  toggleDrawer(e) {
    if (e) e.stopPropagation();
    this.drawerOpen = !this.drawerOpen;
    const drawer = document.getElementById("moreDrawer");
    if (drawer) drawer.classList.toggle("open", this.drawerOpen);
  },

  navigate(route) {
    this.currentRoute = route;
    this.drawerOpen = false;
    this.renderNav();
    this.renderActiveView(true);
  },

  renderPeriodControls() {
    const yearSel = document.getElementById("yearSelect");
    const monthSel = document.getElementById("monthSelect");
    if (!yearSel || !monthSel) return;

    yearSel.innerHTML = window.DataStore.years.map((y) => {
      const tag = y < window.DataStore.activeSystemYear ? " (Arsip)" : y === window.DataStore.activeSystemYear ? " (Aktif)" : " (Mendatang)";
      return `<option value="${y}" ${y === window.DataStore.currentYear ? "selected" : ""}>${y}${tag}</option>`;
    }).join("");

    monthSel.innerHTML = window.CONSTANTS.MONTHS.map((m, idx) =>
      `<option value="${idx + 1}" ${idx + 1 === window.DataStore.currentMonth ? "selected" : ""}>${m}</option>`
    ).join("");
  },

  async promptAddYear() {
    if (!window.AdminAuth.requireAdmin("menambahkan tahun laporan baru")) return;
    const nextY = Math.max(...window.DataStore.years) + 1;
    const input = prompt("Masukkan Tahun Laporan yang ingin ditambahkan (tidak dapat dihapus):", String(nextY));
    if (!input) return;
    try {
      await window.DataStore.addYear(input.trim());
      this.renderPeriodControls();
      this.toast(`Tahun ${input.trim()} berhasil ditambahkan.`, "success");
    } catch (err) {
      this.toast(err.message, "warning");
    }
  },

  renderActiveView(withSkeleton = false) {
    const view = document.getElementById("mainView");
    if (!view) return;
    if (withSkeleton) {
      this.showSkeleton();
      setTimeout(() => this._mountRoute(view), 220);
    } else {
      this._mountRoute(view);
    }
  },

  _mountRoute(view) {
    if (window.ViewsCharts) window.ViewsCharts.destroyAll();
    view.classList.remove("view-fade");
    void view.offsetWidth;
    view.classList.add("view-fade");

    switch (this.currentRoute) {
      case "grafik": window.ViewsCharts.render(view); break;
      case "umum": window.ViewsGeneral.render(view); break;
      case "identitas": window.ViewsIdentity.render(view); break;
      case "rekap": window.ViewsRecap.render(view); break;
      case "sarpras": window.ViewsFacilities.renderSarpras(view); break;
      case "perpustakaan": window.ViewsFacilities.renderPerpustakaan(view); break;
      case "mutasi": window.ViewsMutations.renderMutasi(view); break;
      case "naiklulus": window.ViewsMutations.renderNaikLulus(view); break;
      case "excel": window.ViewsMutations.renderExcel(view); break;
      default: window.ViewsCharts.render(view);
    }
    if (window.AdminAuth) window.AdminAuth.updateUI();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  // Tutup drawer jika klik di luar
  document.addEventListener("click", () => {
    if (window.UI.drawerOpen) {
      window.UI.drawerOpen = false;
      const d = document.getElementById("moreDrawer");
      if (d) d.classList.remove("open");
    }
  });

  document.getElementById("yearSelect").addEventListener("change", (e) => {
    window.DataStore.setPeriod(e.target.value, window.DataStore.currentMonth);
    window.UI.renderActiveView(true);
  });

  document.getElementById("monthSelect").addEventListener("change", (e) => {
    window.DataStore.setPeriod(window.DataStore.currentYear, e.target.value);
    window.UI.renderActiveView(true);
  });

  document.getElementById("modalOverlay").addEventListener("click", (e) => {
    if (e.target.id === "modalOverlay") window.UI.closeModal();
  });

  window.UI.renderPeriodControls();
  window.UI.renderNav();
  window.UI.showSkeleton();

  window.DataStore.onChange(() => {
    window.UI.renderPeriodControls();
    window.UI.renderActiveView(false);
  });

  window.AdminAuth.init();
  window.DataStore.init();
});
