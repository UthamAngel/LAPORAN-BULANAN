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

  countRowsByGroup(list, getter, categories, groupGetter, groups) {
    return categories.map((cat) => {
      const m = list.filter((x) => this.matchesCategory(getter(x), cat, categories));
      const byGroup = {};
      let l = 0;
      let p = 0;
      groups.forEach((grp) => {
        const gm = m.filter((x) => groupGetter(x) === grp);
        const gl = gm.filter((x) => x.jk === "L").length;
        const gp = gm.filter((x) => x.jk === "P").length;
        byGroup[grp] = { l: gl, p: gp };
        l += gl;
        p += gp;
      });
      return { label: cat, byGroup, l, p, total: l + p };
    });
  },

  countRowsByClass(list, getter, categories) {
    return this.countRowsByGroup(list, getter, categories, (x) => x.kelas, window.CONSTANTS.CLASSES || []);
  },

  countRowsByStatus(list, getter, categories) {
    return this.countRowsByGroup(list, getter, categories, (x) => x.status, window.CONSTANTS.STATUS_GTK || []);
  },

  countAgesGTK(list) {
    const statuses = window.CONSTANTS.STATUS_GTK || [];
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
      const byGroup = {};
      let l = 0;
      let p = 0;
      statuses.forEach((st) => {
        const sm = m.filter((x) => x.status === st);
        const sl = sm.filter((x) => x.jk === "L").length;
        const sp = sm.filter((x) => x.jk === "P").length;
        byGroup[st] = { l: sl, p: sp };
        l += sl;
        p += sp;
      });
      return { label: b.label, byGroup, l, p, total: l + p };
    });
  },

  countAgesSiswa(list) {
    const classes = window.CONSTANTS.CLASSES || [];
    const ages = [10, 11, 12, 13, 14, 15, 16, 17, 18];
    return ages.map((ag) => {
      const m = list.filter((x) => window.Utils.calcAge(x.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth) === ag);
      const byGroup = {};
      let l = 0;
      let p = 0;
      classes.forEach((cls) => {
        const cm = m.filter((x) => x.kelas === cls);
        const cl = cm.filter((x) => x.jk === "L").length;
        const cp = cm.filter((x) => x.jk === "P").length;
        byGroup[cls] = { l: cl, p: cp };
        l += cl;
        p += cp;
      });
      return { label: `${ag} Tahun`, byGroup, l, p, total: l + p };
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

  buildGroupMatrixCard(title, rows, groups, printMode = false) {
    const colTotals = {};
    groups.forEach((grp) => { colTotals[grp] = { l: 0, p: 0 }; });
    let tL = 0, tP = 0;

    const headRow1 = `<th rowspan="2" style="vertical-align:middle;">Kategori</th>`
      + groups.map((grp) => `<th colspan="2" class="text-center">${window.Utils.esc(grp)}</th>`).join("")
      + `<th colspan="3" class="text-center">Jumlah</th>`;
    const headRow2 = groups.map(() => `<th class="text-center">L</th><th class="text-center">P</th>`).join("")
      + `<th class="text-center">L</th><th class="text-center">P</th><th class="text-center">Total</th>`;

    const body = rows.map((r) => {
      tL += r.l;
      tP += r.p;
      const grpCells = groups.map((grp) => {
        const g = (r.byGroup && r.byGroup[grp]) ? r.byGroup[grp] : { l: 0, p: 0 };
        colTotals[grp].l += g.l;
        colTotals[grp].p += g.p;
        return `<td class="text-center">${g.l}</td><td class="text-center">${g.p}</td>`;
      }).join("");
      return `<tr>
        <td>${window.Utils.esc(r.label)}</td>
        ${grpCells}
        <td class="text-center">${r.l}</td>
        <td class="text-center">${r.p}</td>
        <td class="text-center"><strong>${r.total}</strong></td>
      </tr>`;
    }).join("") + `<tr class="total-row">
      <td>Jumlah Total</td>
      ${groups.map((grp) => `<td class="text-center">${colTotals[grp].l}</td><td class="text-center">${colTotals[grp].p}</td>`).join("")}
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
    const statuses = window.CONSTANTS.STATUS_GTK || [];
    const classes = window.CONSTANTS.CLASSES || [];
    let gridHtml = "";
    let titleLabel = "";

    if (this.subTab === "guru") {
      titleLabel = "Rekap Otomatis Keadaan Guru";
      const list = snap.teachers || [];
      gridHtml = [
        this.buildTableCard("Berdasarkan Status Guru", this.countRows(list, (x) => x.status, statuses)),
        this.buildGroupMatrixCard("Berdasarkan Agama Guru (Per Status)", this.countRowsByStatus(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), statuses),
        this.buildGroupMatrixCard("Berdasarkan Pendidikan Guru (Per Status)", this.countRowsByStatus(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK), statuses),
        this.buildGroupMatrixCard("Berdasarkan Golongan Ruang (Per Status)", this.countRowsByStatus(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN), statuses),
        this.buildGroupMatrixCard("Berdasarkan Usia Guru (Per Status - Otomatis)", this.countAgesGTK(list), statuses)
      ].join("");
    } else if (this.subTab === "tendik") {
      titleLabel = "Rekap Otomatis Keadaan Tenaga Kependidikan";
      const list = snap.staff || [];
      gridHtml = [
        this.buildTableCard("Berdasarkan Status Tendik", this.countRows(list, (x) => x.status, statuses)),
        this.buildGroupMatrixCard("Berdasarkan Agama Tendik (Per Status)", this.countRowsByStatus(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), statuses),
        this.buildGroupMatrixCard("Berdasarkan Pendidikan Tendik (Per Status)", this.countRowsByStatus(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK), statuses),
        this.buildGroupMatrixCard("Berdasarkan Golongan Ruang (Per Status)", this.countRowsByStatus(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN), statuses),
        this.buildGroupMatrixCard("Berdasarkan Usia Tendik (Per Status - Otomatis)", this.countAgesGTK(list), statuses)
      ].join("");
    } else {
      titleLabel = "Rekap Otomatis Keadaan Siswa";
      const list = snap.students || [];
      gridHtml = [
        this.buildTableCard("Berdasarkan Kelas", this.countRows(list, (x) => x.kelas, classes)),
        this.buildGroupMatrixCard("Berdasarkan Agama Siswa (Per Kelas)", this.countRowsByClass(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), classes),
        this.buildGroupMatrixCard("Berdasarkan Pendidikan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.pendidikan || "", window.CONSTANTS.EDU_PARENT), classes),
        this.buildGroupMatrixCard("Berdasarkan Pekerjaan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.pekerjaan || "", window.CONSTANTS.JOB_PARENT), classes),
        this.buildGroupMatrixCard("Berdasarkan Penghasilan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.penghasilan || "", window.CONSTANTS.INCOME_PARENT), classes),
        this.buildGroupMatrixCard("Berdasarkan Usia Siswa (Per Kelas - Otomatis)", this.countAgesSiswa(list), classes)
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
    const statuses = window.CONSTANTS.STATUS_GTK || [];
    const classes = window.CONSTANTS.CLASSES || [];
    if (this.subTab === "guru") {
      const list = snap.teachers || [];
      const body = [
        this.buildTableCard("1. Rekap Jumlah Berdasarkan Status Guru", this.countRows(list, (x) => x.status, statuses), true),
        this.buildGroupMatrixCard("2. Rekap Jumlah Berdasarkan Agama Guru (Per Status)", this.countRowsByStatus(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), statuses, true),
        this.buildGroupMatrixCard("3. Rekap Jumlah Berdasarkan Pendidikan Guru (Per Status)", this.countRowsByStatus(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK), statuses, true),
        this.buildGroupMatrixCard("4. Rekap Jumlah Berdasarkan Golongan Guru (Per Status)", this.countRowsByStatus(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN), statuses, true),
        this.buildGroupMatrixCard("5. Rekap Jumlah Berdasarkan Usia Guru (Per Status)", this.countAgesGTK(list), statuses, true)
      ].join("");
      window.PdfPrint.openPrintWindow("REKAPITULASI KEADAAN GURU", `Periode: ${period} (Otomatis - Per Status L/P)`, body);
    } else if (this.subTab === "tendik") {
      const list = snap.staff || [];
      const body = [
        this.buildTableCard("1. Rekap Jumlah Berdasarkan Status Tenaga Kependidikan", this.countRows(list, (x) => x.status, statuses), true),
        this.buildGroupMatrixCard("2. Rekap Jumlah Berdasarkan Agama Tenaga Kependidikan (Per Status)", this.countRowsByStatus(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), statuses, true),
        this.buildGroupMatrixCard("3. Rekap Jumlah Berdasarkan Pendidikan Tenaga Kependidikan (Per Status)", this.countRowsByStatus(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK), statuses, true),
        this.buildGroupMatrixCard("4. Rekap Jumlah Berdasarkan Golongan Tenaga Kependidikan (Per Status)", this.countRowsByStatus(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN), statuses, true),
        this.buildGroupMatrixCard("5. Rekap Jumlah Berdasarkan Usia Tenaga Kependidikan (Per Status)", this.countAgesGTK(list), statuses, true)
      ].join("");
      window.PdfPrint.openPrintWindow("REKAPITULASI KEADAAN TENAGA KEPENDIDIKAN", `Periode: ${period} (Otomatis - Per Status L/P)`, body);
    } else {
      const list = snap.students || [];
      const body = [
        this.buildTableCard("1. Rekap Jumlah Siswa Berdasarkan Kelas", this.countRows(list, (x) => x.kelas, classes), true),
        this.buildGroupMatrixCard("2. Rekap Jumlah Siswa Berdasarkan Agama (Per Kelas)", this.countRowsByClass(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), classes, true),
        this.buildGroupMatrixCard("3. Rekap Jumlah Siswa Berdasarkan Pendidikan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.pendidikan || "", window.CONSTANTS.EDU_PARENT), classes, true),
        this.buildGroupMatrixCard("4. Rekap Jumlah Siswa Berdasarkan Pekerjaan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.pekerjaan || "", window.CONSTANTS.JOB_PARENT), classes, true),
        this.buildGroupMatrixCard("5. Rekap Jumlah Siswa Berdasarkan Penghasilan Ayah (Per Kelas)", this.countRowsByClass(list, (x) => x.ayah?.penghasilan || "", window.CONSTANTS.INCOME_PARENT), classes, true),
        this.buildGroupMatrixCard("6. Rekap Jumlah Siswa Berdasarkan Usia (Per Kelas)", this.countAgesSiswa(list), classes, true)
      ].join("");
      window.PdfPrint.openPrintWindow("REKAPITULASI KEADAAN SISWA", `Periode: ${period} (Otomatis - Per Kelas L/P)`, body);
    }
  }
};
