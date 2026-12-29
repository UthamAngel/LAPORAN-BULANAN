// ============================================================================
// KATEGORI: REKAP DATA (Terisi Otomatis, Read-Only)
// Mode: Bulanan | Semester 1 (Juli–Desember) | Semester 2 (Januari–Juni) | Tahunan (Semester 1 & 2)
// Terpisah: Rekap Guru, Rekap Tenaga Kependidikan, Rekap Siswa + Cetak PDF
// ============================================================================

window.ViewsRecap = {
  subTab: "guru",
  recapMode: "bulanan", // "bulanan" | "sem1" | "sem2" | "tahunan"

  setSubTab(tab) {
    this.subTab = tab;
    const content = document.getElementById("mainView");
    if (content) this.render(content);
  },

  setRecapMode(mode) {
    this.recapMode = mode;
    const content = document.getElementById("mainView");
    if (content) this.render(content);
  },

  getPeriodMeta() {
    const year = window.DataStore.currentYear;
    const curMonth = window.DataStore.currentMonth;
    const monthsName = window.CONSTANTS.MONTHS;
    if (this.recapMode === "sem1") {
      return {
        label: `Semester 1 (Juli – Desember ${year})`,
        shortLabel: "Semester 1",
        months: [7, 8, 9, 10, 11, 12],
        refMonth: 12,
        year
      };
    }
    if (this.recapMode === "sem2") {
      return {
        label: `Semester 2 (Januari – Juni ${year})`,
        shortLabel: "Semester 2",
        months: [1, 2, 3, 4, 5, 6],
        refMonth: 6,
        year
      };
    }
    if (this.recapMode === "tahunan") {
      return {
        label: `Tahunan ${year} (Semester 1 & 2)`,
        shortLabel: "Tahunan",
        months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        refMonth: 12,
        year
      };
    }
    return {
      label: `${monthsName[curMonth - 1]} ${year}`,
      shortLabel: "Bulanan",
      months: [curMonth],
      refMonth: curMonth,
      year
    };
  },

  countMutations(type, year, months) {
    const arr = (window.DataStore.mutations && window.DataStore.mutations[type]) || [];
    return arr.filter((x) => Number(x.mutasiYear) === Number(year) && months.includes(Number(x.mutasiMonth))).length;
  },

  countGraduated(year) {
    const g = (window.DataStore.graduated && window.DataStore.graduated[String(year)]) || [];
    return g.length;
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

  countAgesGTK(list, refYear, refMonth) {
    const statuses = window.CONSTANTS.STATUS_GTK || [];
    const ry = refYear || window.DataStore.currentYear;
    const rm = refMonth || window.DataStore.currentMonth;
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
        const age = window.Utils.calcAge(x.tglLahir, ry, rm);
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

  countAgesSiswa(list, refYear, refMonth) {
    const classes = window.CONSTANTS.CLASSES || [];
    const ry = refYear || window.DataStore.currentYear;
    const rm = refMonth || window.DataStore.currentMonth;
    const ages = [10, 11, 12, 13, 14, 15, 16, 17, 18];
    return ages.map((ag) => {
      const m = list.filter((x) => window.Utils.calcAge(x.tglLahir, ry, rm) === ag);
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

  buildMonthlyProgressionCard(typeKey, label, year, months, printMode = false) {
    let totalMut = 0;
    const rowsHtml = months.map((m) => {
      const snap = window.DataStore.getEffectiveSnapshot(year, m);
      const list = snap[typeKey] || [];
      const l = list.filter((x) => x.jk === "L").length;
      const p = list.filter((x) => x.jk === "P").length;
      const mut = this.countMutations(typeKey, year, [m]);
      totalMut += mut;
      const mName = window.CONSTANTS.MONTHS[m - 1];
      return `<tr>
        <td>${mName} ${year}</td>
        <td class="text-center">${l}</td>
        <td class="text-center">${p}</td>
        <td class="text-center"><strong>${l + p}</strong></td>
        <td class="text-center">${mut}</td>
      </tr>`;
    }).join("");

    const lastSnap = window.DataStore.getEffectiveSnapshot(year, months[months.length - 1]);
    const lastList = lastSnap[typeKey] || [];
    const lastL = lastList.filter((x) => x.jk === "L").length;
    const lastP = lastList.filter((x) => x.jk === "P").length;

    const footHtml = `<tr class="total-row">
      <td>Posisi Akhir Periode (${window.CONSTANTS.MONTHS[months[months.length - 1] - 1]})</td>
      <td class="text-center">${lastL}</td>
      <td class="text-center">${lastP}</td>
      <td class="text-center">${lastL + lastP}</td>
      <td class="text-center">${totalMut}</td>
    </tr>`;

    const thead = `<tr><th>Bulan</th><th class="text-center">L</th><th class="text-center">P</th><th class="text-center">Jumlah</th><th class="text-center">Mutasi Keluar</th></tr>`;
    const title = `Perkembangan Bulanan ${label}`;
    if (printMode) {
      return `<div class="section-bar">${title}</div><table><thead>${thead}</thead><tbody>${rowsHtml}${footHtml}</tbody></table>`;
    }
    return `
      <div class="glass-card recap-card" style="grid-column: 1 / -1;">
        <h3>${title}</h3>
        <div class="table-wrap">
          <table class="data-table compact"><thead>${thead}</thead><tbody>${rowsHtml}${footHtml}</tbody></table>
        </div>
      </div>`;
  },

  buildAnnualComparisonCard(year, printMode = false) {
    const sem2Months = [1, 2, 3, 4, 5, 6];
    const sem1Months = [7, 8, 9, 10, 11, 12];
    const snapJun = window.DataStore.getEffectiveSnapshot(year, 6);
    const snapDes = window.DataStore.getEffectiveSnapshot(year, 12);
    const gradCount = this.countGraduated(year);

    const makeRow = (label, key) => {
      const a = snapJun[key] || [];
      const b = snapDes[key] || [];
      const aL = a.filter((x) => x.jk === "L").length;
      const aP = a.filter((x) => x.jk === "P").length;
      const bL = b.filter((x) => x.jk === "L").length;
      const bP = b.filter((x) => x.jk === "P").length;
      const m2 = this.countMutations(key, year, sem2Months);
      const m1 = this.countMutations(key, year, sem1Months);
      return `<tr>
        <td>${label}</td>
        <td class="text-center">${aL}</td><td class="text-center">${aP}</td><td class="text-center"><strong>${aL + aP}</strong></td><td class="text-center">${m2}</td>
        <td class="text-center">${bL}</td><td class="text-center">${bP}</td><td class="text-center"><strong>${bL + bP}</strong></td><td class="text-center">${m1}</td>
        <td class="text-center"><strong>${bL + bP}</strong></td><td class="text-center"><strong>${m1 + m2}</strong></td>
      </tr>`;
    };

    const thead = `
      <tr>
        <th rowspan="2" style="vertical-align:middle;">Kategori</th>
        <th colspan="4" class="text-center">Semester 2 (Jan – Jun ${year})</th>
        <th colspan="4" class="text-center">Semester 1 (Jul – Des ${year})</th>
        <th colspan="2" class="text-center">Rekap Akhir Tahun</th>
      </tr>
      <tr>
        <th class="text-center">L</th><th class="text-center">P</th><th class="text-center">Total</th><th class="text-center">Mutasi</th>
        <th class="text-center">L</th><th class="text-center">P</th><th class="text-center">Total</th><th class="text-center">Mutasi</th>
        <th class="text-center">Jml Akhir</th><th class="text-center">Total Mutasi</th>
      </tr>`;
    const body = makeRow("Guru", "teachers")
      + makeRow("Tenaga Kependidikan", "staff")
      + makeRow("Siswa", "students")
      + `<tr class="total-row"><td colspan="9">Total Siswa Lulus Tahun ${year}</td><td colspan="2" class="text-center">${gradCount}</td></tr>`;

    const title = `Ringkasan Tahunan ${year} (Perbandingan Semester 1 & Semester 2)`;
    if (printMode) {
      return `<div class="section-bar">${title}</div><table><thead>${thead}</thead><tbody>${body}</tbody></table>`;
    }
    return `
      <div class="glass-card recap-card" style="grid-column: 1 / -1;">
        <h3>${title}</h3>
        <div class="table-wrap">
          <table class="data-table compact"><thead>${thead}</thead><tbody>${body}</tbody></table>
        </div>
      </div>`;
  },

  buildDetailCards(snap, refYear, refMonth, printMode = false) {
    const statuses = window.CONSTANTS.STATUS_GTK || [];
    const classes = window.CONSTANTS.CLASSES || [];
    const suffix = this.recapMode === "bulanan" ? "" : ` (Akhir ${window.CONSTANTS.MONTHS[refMonth - 1]} ${refYear})`;

    if (this.subTab === "guru") {
      const list = snap.teachers || [];
      return [
        this.buildTableCard(`Berdasarkan Status Guru${suffix}`, this.countRows(list, (x) => x.status, statuses), printMode),
        this.buildGroupMatrixCard(`Berdasarkan Agama Guru (Per Status)${suffix}`, this.countRowsByStatus(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), statuses, printMode),
        this.buildGroupMatrixCard(`Berdasarkan Pendidikan Guru (Per Status)${suffix}`, this.countRowsByStatus(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK), statuses, printMode),
        this.buildGroupMatrixCard(`Berdasarkan Golongan Ruang (Per Status)${suffix}`, this.countRowsByStatus(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN), statuses, printMode),
        this.buildGroupMatrixCard(`Berdasarkan Usia Guru (Per Status - Otomatis)${suffix}`, this.countAgesGTK(list, refYear, refMonth), statuses, printMode)
      ];
    }
    if (this.subTab === "tendik") {
      const list = snap.staff || [];
      return [
        this.buildTableCard(`Berdasarkan Status Tendik${suffix}`, this.countRows(list, (x) => x.status, statuses), printMode),
        this.buildGroupMatrixCard(`Berdasarkan Agama Tendik (Per Status)${suffix}`, this.countRowsByStatus(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), statuses, printMode),
        this.buildGroupMatrixCard(`Berdasarkan Pendidikan Tendik (Per Status)${suffix}`, this.countRowsByStatus(list, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK), statuses, printMode),
        this.buildGroupMatrixCard(`Berdasarkan Golongan Ruang (Per Status)${suffix}`, this.countRowsByStatus(list, (x) => x.golongan, window.CONSTANTS.GOLONGAN), statuses, printMode),
        this.buildGroupMatrixCard(`Berdasarkan Usia Tendik (Per Status - Otomatis)${suffix}`, this.countAgesGTK(list, refYear, refMonth), statuses, printMode)
      ];
    }
    const list = snap.students || [];
    return [
      this.buildTableCard(`Berdasarkan Kelas${suffix}`, this.countRows(list, (x) => x.kelas, classes), printMode),
      this.buildGroupMatrixCard(`Berdasarkan Agama Siswa (Per Kelas)${suffix}`, this.countRowsByClass(list, (x) => x.agama, window.CONSTANTS.RELIGIONS), classes, printMode),
      this.buildGroupMatrixCard(`Berdasarkan Pendidikan Ayah (Per Kelas)${suffix}`, this.countRowsByClass(list, (x) => x.ayah?.pendidikan || "", window.CONSTANTS.EDU_PARENT), classes, printMode),
      this.buildGroupMatrixCard(`Berdasarkan Pekerjaan Ayah (Per Kelas)${suffix}`, this.countRowsByClass(list, (x) => x.ayah?.pekerjaan || "", window.CONSTANTS.JOB_PARENT), classes, printMode),
      this.buildGroupMatrixCard(`Berdasarkan Penghasilan Ayah (Per Kelas)${suffix}`, this.countRowsByClass(list, (x) => x.ayah?.penghasilan || "", window.CONSTANTS.INCOME_PARENT), classes, printMode),
      this.buildGroupMatrixCard(`Berdasarkan Usia Siswa (Per Kelas - Otomatis)${suffix}`, this.countAgesSiswa(list, refYear, refMonth), classes, printMode)
    ];
  },

  render(container) {
    const pm = this.getPeriodMeta();
    const snap = window.DataStore.getEffectiveSnapshot(pm.year, pm.refMonth);
    const titleMap = {
      guru: "Rekap Otomatis Keadaan Guru",
      tendik: "Rekap Otomatis Keadaan Tenaga Kependidikan",
      siswa: "Rekap Otomatis Keadaan Siswa"
    };
    const keyMap = { guru: "teachers", tendik: "staff", siswa: "students" };
    const nameMap = { guru: "Guru", tendik: "Tenaga Kependidikan", siswa: "Siswa" };

    const extraCards = [];
    if (this.recapMode === "tahunan") {
      extraCards.push(this.buildAnnualComparisonCard(pm.year, false));
    }
    if (this.recapMode !== "bulanan") {
      extraCards.push(this.buildMonthlyProgressionCard(keyMap[this.subTab], `${nameMap[this.subTab]} (${pm.label})`, pm.year, pm.months, false));
    }
    const detailCards = this.buildDetailCards(snap, pm.year, pm.refMonth, false);
    const gridHtml = [...extraCards, ...detailCards].join("");

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>${titleMap[this.subTab]}</h2>
          <p class="card-sub">Periode ${pm.label} • Otomatis dari data bulanan (tidak mengubah data yang ada)</p>
        </div>
        <div class="btn-group">
          <button class="btn-pdf" onclick="window.ViewsRecap.printPDF()">
            <i data-lucide="printer"></i><span>Cetak PDF ${pm.shortLabel}</span>
          </button>
        </div>
      </div>
      <div class="subtab-bar mb-12">
        <button class="subtab-btn ${this.recapMode === "bulanan" ? "active" : ""}" onclick="window.ViewsRecap.setRecapMode('bulanan')">
          <i data-lucide="calendar"></i><span>Bulanan</span>
        </button>
        <button class="subtab-btn ${this.recapMode === "sem1" ? "active" : ""}" onclick="window.ViewsRecap.setRecapMode('sem1')">
          <i data-lucide="calendar-range"></i><span>Semester 1 (Jul–Des)</span>
        </button>
        <button class="subtab-btn ${this.recapMode === "sem2" ? "active" : ""}" onclick="window.ViewsRecap.setRecapMode('sem2')">
          <i data-lucide="calendar-days"></i><span>Semester 2 (Jan–Jun)</span>
        </button>
        <button class="subtab-btn ${this.recapMode === "tahunan" ? "active" : ""}" onclick="window.ViewsRecap.setRecapMode('tahunan')">
          <i data-lucide="layers"></i><span>Tahunan (Sem 1 & 2)</span>
        </button>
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
    const pm = this.getPeriodMeta();
    const snap = window.DataStore.getEffectiveSnapshot(pm.year, pm.refMonth);
    const keyMap = { guru: "teachers", tendik: "staff", siswa: "students" };
    const nameMap = { guru: "Guru", tendik: "Tenaga Kependidikan", siswa: "Siswa" };
    const titleMap = {
      guru: "REKAPITULASI KEADAAN GURU",
      tendik: "REKAPITULASI KEADAAN TENAGA KEPENDIDIKAN",
      siswa: "REKAPITULASI KEADAAN SISWA"
    };

    const parts = [];
    if (this.recapMode === "tahunan") {
      parts.push(this.buildAnnualComparisonCard(pm.year, true));
    }
    if (this.recapMode !== "bulanan") {
      parts.push(this.buildMonthlyProgressionCard(keyMap[this.subTab], `${nameMap[this.subTab]} (${pm.label})`, pm.year, pm.months, true));
    }
    const details = this.buildDetailCards(snap, pm.year, pm.refMonth, true);
    const body = [...parts, ...details].join("");

    window.PdfPrint.openPrintWindow(
      `${titleMap[this.subTab]} - ${pm.shortLabel.toUpperCase()}`,
      `Periode: ${pm.label} (Otomatis - L/P)`,
      body
    );
  }
};
