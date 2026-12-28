// ============================================================================
// KATEGORI: MUTASI KELUAR, NAIK DAN LULUS, & UNDUH EXCEL
// ============================================================================

window.ViewsMutations = {
  mutasiTab: "teachers", // teachers | staff | students
  naikTab: "naik", // naik | lulus | daftar_lulus

  setMutasiTab(tab) {
    this.mutasiTab = tab;
    const content = document.getElementById("mainView");
    if (content) this.renderMutasi(content);
  },

  setNaikTab(tab) {
    this.naikTab = tab;
    const content = document.getElementById("mainView");
    if (content) this.renderNaikLulus(content);
  },

  // ========================== MUTASI KELUAR ==========================
  renderMutasi(container) {
    const mut = window.DataStore.mutations || { teachers: [], staff: [], students: [] };
    const list = mut[this.mutasiTab] || [];
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    const labelMap = { teachers: "Guru", staff: "Tenaga Kependidikan", students: "Siswa" };

    const rows = list.length ? list.map((m, i) => `
      <tr>
        <td class="text-center">${i + 1}</td>
        <td><strong>${window.Utils.esc(m.nama)}</strong></td>
        <td>${this.mutasiTab === "students" ? `NISN: ${window.Utils.esc(m.nisn || "-")}` : `NIP: ${window.Utils.esc(m.nip || "-")}`}</td>
        <td class="text-center">${this.mutasiTab === "students" ? window.Utils.esc(m.kelasAwal || m.kelas || "-") : window.Utils.esc(m.status || "-")}</td>
        <td>${window.CONSTANTS.MONTHS[(m.mutasiMonth || 1) - 1]} ${m.mutasiYear || "-"}</td>
        <td>${window.Utils.esc(m.alasan || "Mutasi Keluar")}</td>
        <td class="actions-cell">
          <button class="btn-sm btn-primary" onclick="window.ViewsMutations.undoMutasi('${this.mutasiTab}','${m.mutasiId}')">
            <i data-lucide="rotate-ccw"></i><span>Batalkan Mutasi</span>
          </button>
        </td>
      </tr>
    `).join("") : `<tr><td colspan="7" class="empty-cell">Belum ada ${labelMap[this.mutasiTab]} yang berstatus Mutasi Keluar.</td></tr>`;

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Mutasi Keluar</h2>
          <p class="card-sub">Pembatalan akan mengembalikan data ke bulan aktif saat ini (${period})</p>
        </div>
        <div class="subtab-bar">
          <button class="subtab-btn ${this.mutasiTab === "teachers" ? "active" : ""}" onclick="window.ViewsMutations.setMutasiTab('teachers')">
            <i data-lucide="user-check"></i><span>Guru (${(mut.teachers || []).length})</span>
          </button>
          <button class="subtab-btn ${this.mutasiTab === "staff" ? "active" : ""}" onclick="window.ViewsMutations.setMutasiTab('staff')">
            <i data-lucide="briefcase"></i><span>Tenaga Kependidikan (${(mut.staff || []).length})</span>
          </button>
          <button class="subtab-btn ${this.mutasiTab === "students" ? "active" : ""}" onclick="window.ViewsMutations.setMutasiTab('students')">
            <i data-lucide="graduation-cap"></i><span>Siswa (${(mut.students || []).length})</span>
          </button>
        </div>
      </div>

      <div class="glass-card">
        <div class="card-header">
          <h3>Daftar ${labelMap[this.mutasiTab]} Mutasi Keluar</h3>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>No</th><th>Nama Lengkap</th><th>${this.mutasiTab === "students" ? "NISN" : "NIP"}</th>
                <th>${this.mutasiTab === "students" ? "Kelas Awal" : "Status"}</th>
                <th>Bulan Mutasi</th><th>Keterangan</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  },

  async undoMutasi(type, mutasiId) {
    if (!window.AdminAuth.requireAdmin("membatalkan Mutasi Keluar")) return;
    if (!confirm("Batalkan mutasi keluar dan kembalikan ke bulan aktif saat ini?")) return;
    await window.DataStore.cancelMutation(type, mutasiId);
  },

  // ========================== NAIK DAN LULUS ==========================
  renderNaikLulus(container) {
    const year = window.DataStore.currentYear;
    const snapJuly = window.DataStore.getEffectiveSnapshot(year, 7);
    const studentsJuly = snapJuly.students || [];

    let bodyHtml = "";
    if (this.naikTab === "naik") {
      const targetClasses = ["VII.A", "VII.B", "VIII.A", "VIII.B"];
      const list = window.Utils.sortStudents(studentsJuly.filter((s) => targetClasses.includes(s.kelas)));
      const rows = list.length ? list.map((s, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td><strong>${window.Utils.esc(s.nama)}</strong><div class="sub-cell">NISN: ${window.Utils.esc(s.nisn || "-")}</div></td>
          <td class="text-center"><span class="badge">${window.Utils.esc(s.kelas)}</span></td>
          <td class="text-center">${window.Utils.nextClass(s.kelas)}</td>
          <td class="text-center">${window.Utils.esc(s.statusKenaikan || "Belum Diproses")}</td>
          <td class="actions-cell">
            <button class="btn-sm btn-success" onclick="window.ViewsMutations.promote('${s.id}','NAIK')">
              <i data-lucide="arrow-up-right"></i><span>Naik</span>
            </button>
            <button class="btn-sm btn-danger" onclick="window.ViewsMutations.promote('${s.id}','TIDAK_NAIK')">
              <i data-lucide="minus-circle"></i><span>Tidak Naik</span>
            </button>
          </td>
        </tr>
      `).join("") : `<tr><td colspan="6" class="empty-cell">Tidak ada siswa kelas VII.A, VII.B, VIII.A, VIII.B pada Juli ${year}.</td></tr>`;

      bodyHtml = `
        <div class="glass-card">
          <div class="card-header">
            <div>
              <h3>Kenaikan Kelas (VII.A, VII.B, VIII.A, VIII.B)</h3>
              <p class="card-sub">Proses berlaku efektif Bulan Juli ${year} — siswa Naik otomatis pindah ke jenjang kelas berikutnya.</p>
            </div>
            <div class="btn-group">
              ${targetClasses.map((c) => `<button class="btn-sm btn-primary" onclick="window.ViewsMutations.bulk('${c}','NAIK')">Naikkan Semua ${c}</button>`).join("")}
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>No</th><th>Nama Siswa</th><th>Kelas Asal</th><th>Tujuan Kelas</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      `;
    } else if (this.naikTab === "lulus") {
      const targetClasses = ["IX.A", "IX.B"];
      const list = window.Utils.sortStudents(studentsJuly.filter((s) => targetClasses.includes(s.kelas)));
      const rows = list.length ? list.map((s, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td><strong>${window.Utils.esc(s.nama)}</strong><div class="sub-cell">NISN: ${window.Utils.esc(s.nisn || "-")}</div></td>
          <td class="text-center"><span class="badge">${window.Utils.esc(s.kelas)}</span></td>
          <td class="text-center">${window.Utils.esc(s.statusKenaikan || "Belum Diproses")}</td>
          <td class="actions-cell">
            <button class="btn-sm btn-success" onclick="window.ViewsMutations.promote('${s.id}','LULUS')">
              <i data-lucide="award"></i><span>Lulus</span>
            </button>
            <button class="btn-sm btn-danger" onclick="window.ViewsMutations.promote('${s.id}','TIDAK_LULUS')">
              <i data-lucide="x-circle"></i><span>Tidak Lulus</span>
            </button>
          </td>
        </tr>
      `).join("") : `<tr><td colspan="5" class="empty-cell">Tidak ada siswa kelas IX.A atau IX.B pada Juli ${year}.</td></tr>`;

      bodyHtml = `
        <div class="glass-card">
          <div class="card-header">
            <div>
              <h3>Kelulusan Siswa (IX.A & IX.B)</h3>
              <p class="card-sub">Siswa yang Lulus pada Juli ${year} tersimpan di Daftar Siswa Lulus Tahun ${year}.</p>
            </div>
            <div class="btn-group">
              <button class="btn-sm btn-primary" onclick="window.ViewsMutations.bulk('IX.A','LULUS')">Luluskan Semua IX.A</button>
              <button class="btn-sm btn-primary" onclick="window.ViewsMutations.bulk('IX.B','LULUS')">Luluskan Semua IX.B</button>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>No</th><th>Nama Siswa</th><th>Kelas</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      const gradAll = window.DataStore.graduated || {};
      const gradYears = Object.keys(gradAll).sort((a, b) => Number(b) - Number(a));
      bodyHtml = gradYears.length ? gradYears.map((gy) => `
        <div class="glass-card mb-16">
          <div class="card-header">
            <h3>Daftar Siswa Lulus Tahun ${gy}</h3>
            <span class="badge">${gradAll[gy].length} Siswa</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>No</th><th>Nama Siswa</th><th>NISN</th><th>Kelas Asal</th><th>Status</th><th>Tahun Lulus</th></tr></thead>
              <tbody>
                ${gradAll[gy].map((s, i) => `
                  <tr>
                    <td class="text-center">${i + 1}</td>
                    <td><strong>${window.Utils.esc(s.nama)}</strong></td>
                    <td>${window.Utils.esc(s.nisn || "-")}</td>
                    <td class="text-center">${window.Utils.esc(s.kelas)}</td>
                    <td class="text-center"><span class="badge success">Lulus</span></td>
                    <td class="text-center">${gy}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `).join("") : `<div class="glass-card empty-card">Belum ada data Siswa Lulus tersimpan.</div>`;
    }

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Naik Kelas dan Lulus</h2>
          <p class="card-sub">Proses otomatis terhubung ke Bulan Juli ${year}</p>
        </div>
        <div class="subtab-bar">
          <button class="subtab-btn ${this.naikTab === "naik" ? "active" : ""}" onclick="window.ViewsMutations.setNaikTab('naik')">
            <i data-lucide="trending-up"></i><span>Naik / Tidak Naik</span>
          </button>
          <button class="subtab-btn ${this.naikTab === "lulus" ? "active" : ""}" onclick="window.ViewsMutations.setNaikTab('lulus')">
            <i data-lucide="award"></i><span>Lulus Kelas IX</span>
          </button>
          <button class="subtab-btn ${this.naikTab === "daftar_lulus" ? "active" : ""}" onclick="window.ViewsMutations.setNaikTab('daftar_lulus')">
            <i data-lucide="scroll-text"></i><span>Daftar Siswa Lulus</span>
          </button>
        </div>
      </div>
      ${bodyHtml}
    `;
    if (window.lucide) window.lucide.createIcons();
  },

  async promote(id, decision) {
    if (!window.AdminAuth.requireAdmin("memproses kenaikan/kelulusan")) return;
    await window.DataStore.processPromotion(id, decision);
  },

  async bulk(kelas, decision) {
    if (!window.AdminAuth.requireAdmin("memproses massal kenaikan/kelulusan")) return;
    if (!confirm(`Proses ${decision === "LULUS" ? "LULUS" : "NAIK"} untuk seluruh siswa kelas ${kelas} pada Juli ${window.DataStore.currentYear}?`)) return;
    await window.DataStore.bulkPromoteClass(kelas, decision);
  },

  // ========================== UNDUH EXCEL ==========================
  renderExcel(container) {
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    const items = [
      { title: "Data Guru & Keadaan GTK", desc: "Identitas lengkap Guru + rekap L/P menurut Jumlah, Pendidikan, Usia, Agama, & Golongan (A4 Landscape).", icon: "user-check", grad: "grad-1", fn: "window.ExcelExport.exportGuru()" },
      { title: "Data Siswa", desc: "Seluruh identitas siswa beserta data Ayah & Ibu tersusun rapi (A4 Landscape).", icon: "graduation-cap", grad: "grad-2", fn: "window.ExcelExport.exportSiswa()" },
      { title: "Sarana dan Prasarana", desc: "Rekap 14 jenis ruang beserta kondisi Baik, Rusak Ringan, & Rusak Berat (A4 Landscape).", icon: "building-2", grad: "grad-3", fn: "window.ExcelExport.exportSarpras()" },
      { title: "Buku Perpustakaan", desc: "Daftar seluruh buku mata pelajaran kelas VII, VIII, IX & bacaan lain (A4 Landscape).", icon: "book-open", grad: "grad-4", fn: "window.ExcelExport.exportPerpustakaan()" },
      { title: "Rekap Absen Guru & Tendik", desc: "Format absensi bulanan (Hadir, Sakit, Izin, Alpha) untuk seluruh GTK (A4 Landscape).", icon: "clipboard-check", grad: "grad-5", fn: "window.ExcelExport.exportAbsenGTK()" },
      { title: "Rekap Absen Siswa", desc: "Format absensi bulanan (Hadir, Sakit, Izin, Alpha) untuk seluruh siswa aktif (A4 Landscape).", icon: "calendar-check-2", grad: "grad-6", fn: "window.ExcelExport.exportAbsenSiswa()" }
    ];

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Unduh Laporan Excel (.xlsx)</h2>
          <p class="card-sub">Periode ${period} • Format kertas A4 Landscape, terkonfirmasi langsung dari data web</p>
        </div>
      </div>
      <div class="excel-grid">
        ${items.map((it) => `
          <div class="glass-card excel-card">
            <div class="excel-icon ${it.grad}"><i data-lucide="${it.icon}"></i></div>
            <h3>${it.title}</h3>
            <p class="card-sub">${it.desc}</p>
            <button class="btn-primary full-width" onclick="${it.fn}">
              <i data-lucide="file-spreadsheet"></i><span>Unduh Excel</span>
            </button>
          </div>
        `).join("")}
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  }
};
