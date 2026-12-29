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

  matchesCategory(val, cat, categories) {
    const v = String(val || "").trim();
    if (cat === "Lainnya") {
      return v === "Lainnya" || (v !== "" && !categories.includes(v));
    }
    return v === cat;
  },

  countRows(list, getter, categories) {
    return categories.map((cat) => {
      const m = list.filter((x) => this.matchesCategory(getter(x), cat, categories));
      const l = m.filter((x) => x.jk === "L").length;
      const p = m.filter((x) => x.jk === "P").length;
      return { label: cat, l, p, total: l + p };
    });
  },

  countRowsByClass(list, getter, categories) {
    const classes = window.CONSTANTS.CLASSES || [];
    return categories.map((cat) => {
      const m = list.filter((x) => this.matchesCategory(getter(x), cat, categories));
      const byClass = {};
      let l = 0;
      let p = 0;
      classes.forEach((cls) => {
        const cm = m.filter((x) => x.kelas === cls);
        const cl = cm.filter((x) => x.jk === "L").length;
        const cp = cm.filter((x) => x.jk === "P").length;
        byClass[cls] = { l: cl, p: cp };
        l += cl;
        p += cp;
      });
      return { label: cat, byClass, l, p, total: l + p };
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
    const classes = window.CONSTANTS.CLASSES || [];
    const ages = [10, 11, 12, 13, 14, 15, 16, 17, 18];
    return ages.map((ag) => {
      const m = list.filter((x) => window.Utils.calcAge(x.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth) === ag);
      const byClass = {};
      let l = 0;
      let p = 0;
      classes.forEach((cls) => {
        const cm = m.filter((x) => x.kelas === cls);
        const cl = cm.filter((x) => x.jk === "L").length;
        const cp = cm.filter((x) => x.jk === "P").length;
        byClass[cls] = { l: cl, p: cp };
        l += cl;
        p += cp;
      });
      return { label: `${ag} Tahun`, byClass, l, p, total: l + p };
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

  buildClassMatrixCard(title, rows, printMode = false) {
    const classes = window.CONSTANTS.CLASSES || [];
    const colTotals = {};
    classes.forEach((cls) => { colTotals[cls] = { l: 0, p: 0 }; });
    let tL = 0, tP = 0;

    const headRow1 = `<th rowspan="2" style="vertical-align:middle;">Kategori</th>`
      + classes.map((cls) => `<th colspan="2" class="text-center">${window.Utils.esc(cls)}</th>`).join("")
      + `<th colspan="3" class="text-center">Jumlah</th>`;
    const headRow2 = classes.map(() => `<th class="text-center">L</th><th class="text-center">P</th>`).join("")
      + `<th class="text-center">L</th><th class="text-center">P</th><th class="text-center">Total</th>`;

    const body = rows.map((r) => {
      tL += r.l;
      tP += r.p;
      const clsCells = classes.map((cls) => {
        const c = (r.byClass && r.byClass[cls]) ? r.byClass[cls] : { l: 0, p: 0 };
        colTotals[cls].l += c.l;
        colTotals[cls].p += c.p;
        return `<td class="text-center">${c.l}</td><td class="text-center">${c.p}</td>`;
      }).join("");
      return `<tr>
        <td>${window.Utils.esc(r.label)}</td>
        ${clsCells}
        <td class="text-center">${r.l}</td>
        <td class="text-center">${r.p}</td>
        <td class="text-center"><strong>${r.total}</strong></td>
      </tr>`;
    }).join("") + `<tr class="total-row">
      <td>Jumlah Total</td>
      ${classes.map((cls) => `<td class="text-center">${colTotals[cls].l}</td><td class="text-center">${colTotals[cls].p}</td>`).join("")}
      <td class="text-center">${tL}</td>
      <td class="text-center">${tP}</td>
      <td class="text-center">${tL + tP}</td>
    </tr>`;

    if (printMode) {
      return `<div class="section-bar">${title}</div>
      <table><thead><tr>${headRow1}</tr><tr>${headRow2}</tr></thead><tbody>${body}</tbody></table>`;
    }
    return `
      <div class="glass-card recap-card" style="grid-column: 1 / -1;">
        <h3>${title}</h3>
        <div class="table-wrap">
          <table class="data-table compact">
            <thead><tr>${headRow1}</tr><tr>${headRow2}</tr></thead>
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
        this.buildClassMatrixCard("Berdasarkan Agama Siswa (Per Kelas)", this.countRowsByClass(list, (x) => x.agama, window.CONSTANTS.RELIGIONS)),
        this.buildClassMatrixCard("Berdasarkan Pendidikan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.pendidikan || "", window.CONSTANTS.EDU_PARENT)),
        this.buildClassMatrixCard("Berdasarkan Pekerjaan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.pekerjaan || "", window.CONSTANTS.JOB_PARENT)),
        this.buildClassMatrixCard("Berdasarkan Penghasilan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.penghasilan || "", window.CONSTANTS.INCOME_PARENT)),
        this.buildClassMatrixCard("Berdasarkan Usia Siswa (Per Kelas - Otomatis)", this.countAgesSiswa(list))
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
        this.buildClassMatrixCard("2. Rekap Jumlah Siswa Berdasarkan Agama (Per Kelas)", this.countRowsByClass(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), true),
        this.buildClassMatrixCard("3. Rekap Jumlah Siswa Berdasarkan Pendidikan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.pendidikan || "", window.CONSTANTS.EDU_PARENT), true),
        this.buildClassMatrixCard("4. Rekap Jumlah Siswa Berdasarkan Pekerjaan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.pekerjaan || "", window.CONSTANTS.JOB_PARENT), true),
        this.buildClassMatrixCard("5. Rekap Jumlah Siswa Berdasarkan Penghasilan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.penghasilan || "", window.CONSTANTS.INCOME_PARENT), true),
        this.buildClassMatrixCard("6. Rekap Jumlah Siswa Berdasarkan Usia (Per Kelas)", this.countAgesSiswa(list), true)
      ].join("");
      window.PdfPrint.openPrintWindow("REKAPITULASI KEADAAN SISWA", `Periode: ${period} (Otomatis - Per Kelas L/P)`, body);
    }
  }
};
