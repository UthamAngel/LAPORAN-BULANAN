// ============================================================================
// TAHAP 7: PANEL ADMIN
// Hanya dapat dibuka setelah login sebagai Admin.
// Menampilkan Aktivitas Terakhir, Percobaan Login Gagal, dan Pengaturan
// Batas Pelihat Harian (integrasi penuh pembatasan harian di Tahap 8).
// ============================================================================

window.ViewsAdmin = {
  subTab: "aktivitas", // "aktivitas" | "gagal" | "pengaturan"

  setSubTab(tab) {
    this.subTab = tab;
    const content = document.getElementById("mainView");
    if (content) this.render(content);
  },

  todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },

  async render(container) {
    if (!window.AdminState.isAdmin) {
      container.innerHTML = `<div class="glass-card empty-card">Akses ditolak. Panel Admin hanya dapat dibuka oleh Admin sekolah.</div>`;
      return;
    }

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Panel Admin Sekolah</h2>
          <p class="card-sub">Monitoring aktivitas perangkat, percobaan login gagal, &amp; pengaturan batas pelihat harian</p>
        </div>
        <div class="subtab-bar">
          <button class="subtab-btn ${this.subTab === "aktivitas" ? "active" : ""}" onclick="window.ViewsAdmin.setSubTab('aktivitas')">
            <i data-lucide="activity"></i><span>Aktivitas Terakhir</span>
          </button>
          <button class="subtab-btn ${this.subTab === "gagal" ? "active" : ""}" onclick="window.ViewsAdmin.setSubTab('gagal')">
            <i data-lucide="shield-alert"></i><span>Login Gagal</span>
          </button>
          <button class="subtab-btn ${this.subTab === "pengaturan" ? "active" : ""}" onclick="window.ViewsAdmin.setSubTab('pengaturan')">
            <i data-lucide="settings"></i><span>Pengaturan Batas Harian</span>
          </button>
        </div>
      </div>
      <div id="adminPanelContent" class="glass-card"><div class="empty-cell">Memuat data Panel Admin...</div></div>
    `;
    if (window.lucide) window.lucide.createIcons();

    const target = document.getElementById("adminPanelContent");
    if (this.subTab === "aktivitas") await this.renderAktivitas(target);
    else if (this.subTab === "gagal") await this.renderGagal(target);
    else await this.renderPengaturan(target);
    if (window.lucide) window.lucide.createIcons();
  },

  async fetchLogs(limitNum = 100) {
    if (!window.FB || !window.FB.db) return [];
    try {
      const qs = await window.FB.db
        .collection("logAktivitas")
        .orderBy("waktu", "desc")
        .limit(limitNum)
        .get();
      return qs.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
      console.warn("Gagal memuat logAktivitas:", e.message);
      return [];
    }
  },

  async renderAktivitas(el) {
    const logs = await this.fetchLogs(100);
    const okLogs = logs.filter((l) => l.aktivitas !== "Login Gagal");

    const rows = okLogs.length ? okLogs.map((l, i) => `
      <tr>
        <td class="text-center">${i + 1}</td>
        <td><strong>${window.Utils.esc(l.username || "-")}</strong></td>
        <td class="text-center"><span class="badge ${l.jenisPengguna === "Admin" ? "success" : ""}">${window.Utils.esc(l.jenisPengguna || "-")}</span></td>
        <td>${window.Utils.esc(l.waktuTeks || l.waktu || "-")}</td>
        <td class="text-center">${window.Utils.esc(l.perangkat || "-")}</td>
        <td>${window.Utils.esc(l.sistemOperasi || "-")}</td>
        <td>${window.Utils.esc(l.browser || "-")}</td>
        <td class="text-center">${window.Utils.esc(l.ukuranLayar || "-")}</td>
      </tr>
    `).join("") : `<tr><td colspan="8" class="empty-cell">Belum ada aktivitas login yang tercatat.</td></tr>`;

    el.innerHTML = `
      <div class="card-header">
        <div>
          <h3>Aktivitas Login Terakhir (${okLogs.length} catatan)</h3>
          <p class="card-sub">Menampilkan perangkat, sistem operasi, browser, dan ukuran layar (tanpa IP asli)</p>
        </div>
        <div class="btn-group">
          <button class="btn-secondary btn-sm" onclick="window.ViewsAdmin.render(document.getElementById('mainView'))">
            <i data-lucide="refresh-cw"></i><span>Muat Ulang</span>
          </button>
          <button class="btn-danger btn-sm" onclick="window.ViewsAdmin.clearLogs()">
            <i data-lucide="trash-2"></i><span>Bersihkan Log</span>
          </button>
        </div>
      </div>
      <div class="table-wrap identity-table-wrap">
        <table class="data-table identity-table">
          <thead>
            <tr>
              <th class="col-no">No</th><th>Pengguna</th><th class="text-center">Jenis</th>
              <th>Tanggal &amp; Jam</th><th class="text-center">Perangkat</th>
              <th>Sistem Operasi</th><th>Browser</th><th class="text-center">Layar</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  },

  async renderGagal(el) {
    const logs = await this.fetchLogs(120);
    const failed = logs.filter((l) => l.aktivitas === "Login Gagal");

    const rows = failed.length ? failed.map((l, i) => `
      <tr>
        <td class="text-center">${i + 1}</td>
        <td><strong class="text-red">${window.Utils.esc(l.username || "-")}</strong></td>
        <td>${window.Utils.esc(l.waktuTeks || l.waktu || "-")}</td>
        <td class="text-center">${window.Utils.esc(l.perangkat || "-")}</td>
        <td>${window.Utils.esc(l.sistemOperasi || "-")} / ${window.Utils.esc(l.browser || "-")}</td>
        <td class="text-center">${window.Utils.esc(l.ukuranLayar || "-")}</td>
      </tr>
    `).join("") : `<tr><td colspan="6" class="empty-cell">Belum ada percobaan login gagal.</td></tr>`;

    el.innerHTML = `
      <div class="card-header">
        <div>
          <h3>Percobaan Login Gagal (Total: ${failed.length} kali)</h3>
          <p class="card-sub">Catatan keamanan pengganti notifikasi email — password tidak pernah disimpan</p>
        </div>
        <button class="btn-secondary btn-sm" onclick="window.ViewsAdmin.render(document.getElementById('mainView'))">
          <i data-lucide="refresh-cw"></i><span>Muat Ulang</span>
        </button>
      </div>
      <div class="table-wrap identity-table-wrap">
        <table class="data-table identity-table">
          <thead>
            <tr>
              <th class="col-no">No</th><th>Email/Username Dicoba</th>
              <th>Tanggal &amp; Jam</th><th class="text-center">Perangkat</th>
              <th>OS / Browser</th><th class="text-center">Layar</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  },

  async renderPengaturan(el) {
    let batas = 50;
    let jumlahHariIni = 0;
    const tKey = this.todayKey();

    if (window.FB && window.FB.db) {
      try {
        const setDoc = await window.FB.db.collection("pengaturan").doc("harian").get();
        if (setDoc.exists && Number(setDoc.data().batasPelihatHarian) > 0) {
          batas = Number(setDoc.data().batasPelihatHarian);
        }
      } catch (e) {}
      try {
        const dayDoc = await window.FB.db.collection("pelihatHarian").doc(tKey).get();
        if (dayDoc.exists) {
          const d = dayDoc.data();
          jumlahHariIni = Number(d.jumlah) || (Array.isArray(d.daftarUid) ? d.daftarUid.length : 0);
        }
      } catch (e) {}
    }

    const pct = Math.min(100, Math.round((jumlahHariIni / Math.max(1, batas)) * 100));

    el.innerHTML = `
      <div class="card-header">
        <div>
          <h3>Pengaturan Batas Pelihat Harian</h3>
          <p class="card-sub">Admin tetap dapat masuk kapan saja walaupun batas harian sudah tercapai</p>
        </div>
      </div>

      <div class="limit-summary-box mb-16">
        <div class="limit-stat">
          Hari ini (${tKey}) sudah masuk: <strong>${jumlahHariIni} dari ${batas}</strong>
        </div>
        <div class="limit-bar-track">
          <div class="limit-bar-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <form id="adminLimitForm" class="form-grid" style="max-width:460px;">
        <div class="form-group full-span">
          <label>Batas Pelihat Unik per Hari</label>
          <input type="number" name="batas" min="1" max="10000" required value="${batas}">
        </div>
        <div class="form-actions full-span" style="justify-content:flex-start;">
          <button type="submit" class="btn-primary">
            <i data-lucide="save"></i><span>Simpan Batas Harian</span>
          </button>
        </div>
      </form>
    `;

    document.getElementById("adminLimitForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!window.AdminAuth.requireAdmin("mengubah pengaturan batas harian")) return;
      const newLimit = Math.max(1, Number(e.target.batas.value) || 50);
      try {
        await window.FB.db.collection("pengaturan").doc("harian").set({
          batasPelihatHarian: newLimit,
          modeTamuAktif: true,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        window.UI.toast(`Batas pelihat harian berhasil diubah menjadi ${newLimit} pengguna/hari.`, "success");
        this.renderPengaturan(el);
      } catch (err) {
        window.UI.toast("Gagal menyimpan pengaturan: " + err.message, "error");
      }
    });
  },

  async clearLogs() {
    if (!window.AdminAuth.requireAdmin("menghapus log aktivitas")) return;
    if (!confirm("Hapus seluruh catatan log aktivitas yang ada?")) return;
    try {
      const qs = await window.FB.db.collection("logAktivitas").limit(200).get();
      const batch = window.FB.db.batch();
      qs.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      window.UI.toast("Log aktivitas berhasil dibersihkan.", "info");
      this.render(document.getElementById("mainView"));
    } catch (err) {
      window.UI.toast("Gagal membersihkan log: " + err.message, "error");
    }
  }
};
