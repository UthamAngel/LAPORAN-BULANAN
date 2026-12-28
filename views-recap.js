// ============================================================================
// KATEGORI: REKAP DATA (Terisi Otomatis, Read-Only)
// Terpisah: Rekap Guru, Rekap Tenaga Kependidikan, Rekap Siswa + Cetak PDF
// ============================================================================

window.ViewsRecap = {
  subTab: "guru",

  setSubTab(tab) {
    this.subTab = tab;
    const content = document.getElementById("mainView");
    if (content) this.render(content);
  },

  countRows(list, getter, categories) {
    return categories.map((cat) => {
      const m = list.filter((x) => getter(x) === cat);
      const l = m.filter((x) => x.jk === "L").length;
      const p = m.filter((x) => x.jk === "P").length;
      return { label: cat, l, p, total: l + p };
    });
  },

  countAgesGTK(list) {
    const brackets = [
      { label: "< 25 Tahun", fn: (a) => a < 25 },
      { label: "25 - 30 Tahun", fn: (a) => a >= 25 && a <= 30 },
      { label: "31 - 35 Tahun", fn: (a) => a >= 31 && a <= 35 },
      { label: "36 - 40 Tahun", fn: (a) => a >= 36 && a <= 40 },
      { label: "41 - 45 Tahun", fn: (a) => a >= 41 && a <= 45 },
      { label: "46 - 50 Tahun", fn: (a) => a >= 46 && a <= 50 },
      { label: "51 - 55 Tahun", fn: (a) => a >= 51 && a <= 55 },
      { label: "> 55 Tahun", fn: (a) => a > 55 }
    ];
    return brackets.map((b) => {
      const m = list.filter((x) => {
        const age = window.Utils.calcAge(x.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth);
        return age !== "" && b.fn(age);
      });
      const l = m.filter((x) => x.jk === "L").length;
      const p = m.filter((x) => x.jk === "P").length;
      return { label: b.label, l, p, total: l + p };
    });
  },

  countAgesSiswa(list) {
    const ages = [10, 11, 12, 13, 14, 15, 16, 17, 18];
    return ages.map((ag) => {
      const m = list.filter((x) => window.Utils.calcAge(x.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth) === ag);
      const l = m.filter((x) => x.jk === "L").length;
      const p = m.filter((x) => x.jk === "P").length;
      return { label: `${ag} Tahun`, l, p, total: l + p };
    });
  },

  buildTableCard(title, rows, printMode = false) {
    let tL = 0, tP = 0;
    const body = rows.map((r) => {
      tL += r.l; tP += r.p;
      return `<tr>
        <td>${window.Utils.esc(r.label)}</td>
        <td class="text-center">${r.l}</td>
        <td class="text-center">${r.p}</td>
        <td class="text-center"><strong>${r.total}</strong></td>
      </tr>`;
    }).join("") + `<tr class="total-row">
      <td>Jumlah Total</td>
      <td class="text-center">${tL}</td>
      <td class="text-center">${tP}</td>
      <td class="text-center">${tL + tP}</td>
    </tr>`;

    if (printMode) {
      return `<div class="section-bar">${title}</div>
      <table><thead><tr><th>Kategori</th><th>Laki-laki (L)</th><th>Perempuan (P)</th><th>Jumlah</th></tr></thead><tbody>${body}</tbody></table>`;
    }
    return `
      <div class="glass-card recap-card">
        <h3>${title}</h3>
        <div class="table-wrap">
          <table class="data-table compact">
            <thead><tr><th>Kategori</th><th>L</th><th>P</th><th>Jumlah</th></tr></thead>
            <tbody>${body}</tbody>
          </table>
        </div>
      </div>`;
  },

  render(container) {
    const snap = window.DataStore.getCurrent();
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let gridHtml = "";
    let titleLabel = "";

    if (this.subTab === "guru") {
      titleLabel = "Rekap Otomatis Keadaan Guru";
      const list = snap.teachers || [];
      gridHtml = [
        this.buildTableCard("Berdasarkan Status Guru", this.countRows(list, (x) => x.status, window.CONSTANTS.STATUS_GTK)),
        this.buildTableCard("Berdasarkan Agama Guru", this.countRows(list, (x) => x.agama, window.CONSTANTS.RELIGIONS)),
        this.buildTableCard("Berdasarkan Pendidikan Guru", this.countRows(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK)),
        this.buildTableCard("Berdasarkan Golongan Ruang", this.countRows(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN)),
        this.buildTableCard("Berdasarkan Usia (Otomatis dari Tgl Lahir)", this.countAgesGTK(list))
      ].join("");
    } else if (this.subTab === "tendik") {
      titleLabel = "Rekap Otomatis Keadaan Tenaga Kependidikan";
      const list = snap.staff || [];
      gridHtml = [
        this.buildTableCard("Berdasarkan Status Tendik", this.countRows(list, (x) => x.status, window.CONSTANTS.STATUS_GTK)),
        this.buildTableCard("Berdasarkan Agama Tendik", this.countRows(list, (x) => x.agama, window.CONSTANTS.RELIGIONS)),
        this.buildTableCard("Berdasarkan Pendidikan Tendik", this.countRows(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK)),
        this.buildTableCard("Berdasarkan Golongan Ruang", this.countRows(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN)),
        this.buildTableCard("Berdasarkan Usia (Otomatis dari Tgl Lahir)", this.countAgesGTK(list))
      ].join("");
    } else {
      titleLabel = "Rekap Otomatis Keadaan Siswa";
      const list = snap.students || [];
      gridHtml = [
        this.buildTableCard("Berdasarkan Kelas", this.countRows(list, (x) => x.kelas, window.CONSTANTS.CLASSES)),
        this.buildTableCard("Berdasarkan Agama Siswa", this.countRows(list, (x) => x.agama, window.CONSTANTS.RELIGIONS)),
        this.buildTableCard("Berdasarkan Pendidikan Ayah", this.countRows(list, (x) => x.ayah?.pendidikan || "", window.CONSTANTS.EDU_PARENT)),
        this.buildTableCard("Berdasarkan Pekerjaan Ayah", this.countRows(list, (x) => x.ayah?.pekerjaan || "", window.CONSTANTS.JOB_PARENT)),
        this.buildTableCard("Berdasarkan Penghasilan Ayah", this.countRows(list, (x) => x.ayah?.penghasilan || "", window.CONSTANTS.INCOME_PARENT)),
        this.buildTableCard("Berdasarkan Usia Siswa (Otomatis)", this.countAgesSiswa(list))
      ].join("");
    }

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>${titleLabel}</h2>
          <p class="card-sub">Periode ${period} • Terisi otomatis & terkunci (hanya baca, tidak berdasarkan nama)</p>
        </div>
        <div class="btn-group">
          <button class="btn-pdf" onclick="window.ViewsRecap.printPDF()">
            <i data-lucide="printer"></i><span>Cetak PDF Rekap</span>
          </button>
        </div>
      </div>
      <div class="subtab-bar mb-16">
        <button class="subtab-btn ${this.subTab === "guru" ? "active" : ""}" onclick="window.ViewsRecap.setSubTab('guru')">
          <i data-lucide="user-check"></i><span>Rekap Guru</span>
        </button>
        <button class="subtab-btn ${this.subTab === "tendik" ? "active" : ""}" onclick="window.ViewsRecap.setSubTab('tendik')">
          <i data-lucide="briefcase"></i><span>Rekap Tenaga Kependidikan</span>
        </button>
        <button class="subtab-btn ${this.subTab === "siswa" ? "active" : ""}" onclick="window.ViewsRecap.setSubTab('siswa')">
          <i data-lucide="graduation-cap"></i><span>Rekap Siswa</span>
        </button>
      </div>
      <div class="recap-grid">${gridHtml}</div>
    `;
    if (window.lucide) window.lucide.createIcons();
  },

  printPDF() {
    const snap = window.DataStore.getCurrent();
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    if (this.subTab === "guru") {
      const list = snap.teachers || [];
      const body = [
        this.buildTableCard("1. Rekap Jumlah Berdasarkan Status Guru", this.countRows(list, (x) => x.status, window.CONSTANTS.STATUS_GTK), true),
        this.buildTableCard("2. Rekap Jumlah Berdasarkan Agama Guru", this.countRows(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), true),
        this.buildTableCard("3. Rekap Jumlah Berdasarkan Pendidikan Guru", this.countRows(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK), true),
        this.buildTableCard("4. Rekap Jumlah Berdasarkan Golongan Guru", this.countRows(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN), true),
        this.buildTableCard("5. Rekap Jumlah Berdasarkan Usia Guru", this.countAgesGTK(list), true)
      ].join("");
      window.PdfPrint.openPrintWindow("REKAPITULASI KEADAAN GURU", `Periode: ${period} (Otomatis - Tidak Berdasarkan Nama)`, body);
    } else if (this.subTab === "tendik") {
      const list = snap.staff || [];
      const body = [
        this.buildTableCard("1. Rekap Jumlah Berdasarkan Status Tenaga Kependidikan", this.countRows(list, (x) => x.status, window.CONSTANTS.STATUS_GTK), true),
        this.buildTableCard("2. Rekap Jumlah Berdasarkan Agama Tenaga Kependidikan", this.countRows(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), true),
        this.buildTableCard("3. Rekap Jumlah Berdasarkan Pendidikan Tenaga Kependidikan", this.countRows(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK), true),
        this.buildTableCard("4. Rekap Jumlah Berdasarkan Golongan Tenaga Kependidikan", this.countRows(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN), true),
        this.buildTableCard("5. Rekap Jumlah Berdasarkan Usia Tenaga Kependidikan", this.countAgesGTK(list), true)
      ].join("");
      window.PdfPrint.openPrintWindow("REKAPITULASI KEADAAN TENAGA KEPENDIDIKAN", `Periode: ${period} (Otomatis - Tidak Berdasarkan Nama)`, body);
    } else {
      const list = snap.students || [];
      const body = [
        this.buildTableCard("1. Rekap Jumlah Siswa Berdasarkan Kelas", this.countRows(list, (x) => x.kelas, window.CONSTANTS.CLASSES), true),
        this.buildTableCard("2. Rekap Jumlah Siswa Berdasarkan Agama", this.countRows(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), true),
        this.buildTableCard("3. Rekap Jumlah Siswa Berdasarkan Pendidikan Ayah", this.countRows(list, (x) => x.ayah?.pendidikan || "", window.CONSTANTS.EDU_PARENT), true),
        this.buildTableCard("4. Rekap Jumlah Siswa Berdasarkan Pekerjaan Ayah", this.countRows(list, (x) => x.ayah?.pekerjaan || "", window.CONSTANTS.JOB_PARENT), true),
        this.buildTableCard("5. Rekap Jumlah Siswa Berdasarkan Penghasilan Ayah", this.countRows(list, (x) => x.ayah?.penghasilan || "", window.CONSTANTS.INCOME_PARENT), true),
        this.buildTableCard("6. Rekap Jumlah Siswa Berdasarkan Usia", this.countAgesSiswa(list), true)
      ].join("");
      window.PdfPrint.openPrintWindow("REKAPITULASI KEADAAN SISWA", `Periode: ${period} (Otomatis - Tidak Berdasarkan Nama)`, body);
    }
  }
};
