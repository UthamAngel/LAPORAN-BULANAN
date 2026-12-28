// ============================================================================
// KATEGORI: GRAFIK
// 5 Grafik interaktif (Chart.js) + Cetak PDF A4 Landscape masing-masing
// ============================================================================

window.ViewsCharts = {
  instances: {},

  destroyAll() {
    Object.values(this.instances).forEach((ch) => {
      if (ch && typeof ch.destroy === "function") ch.destroy();
    });
    this.instances = {};
  },

  render(container) {
    this.destroyAll();
    const snap = window.DataStore.getCurrent();
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;

    const totalGuru = (snap.teachers || []).length;
    const totalTendik = (snap.staff || []).length;
    const totalSiswa = (snap.students || []).length;
    const totalRusakSarpras = window.CONSTANTS.SARPRAS_LIST.reduce((acc, s) => {
      const d = snap.sarpras?.[s.key] || {};
      return acc + (Number(d.rusakBerat) || 0) + (Number(d.rusakRingan) || 0);
    }, 0);

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon grad-1"><i data-lucide="user-check"></i></div>
          <div>
            <div class="kpi-value">${totalGuru}</div>
            <div class="kpi-label">Total Guru Aktif</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon grad-2"><i data-lucide="briefcase"></i></div>
          <div>
            <div class="kpi-value">${totalTendik}</div>
            <div class="kpi-label">Tenaga Kependidikan</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon grad-3"><i data-lucide="graduation-cap"></i></div>
          <div>
            <div class="kpi-value">${totalSiswa}</div>
            <div class="kpi-label">Total Siswa Aktif</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon grad-4"><i data-lucide="alert-triangle"></i></div>
          <div>
            <div class="kpi-value">${totalRusakSarpras}</div>
            <div class="kpi-label">Ruang Rusak (Berat/Ringan)</div>
          </div>
        </div>
      </div>

      <div class="charts-grid">
        <div class="glass-card chart-card">
          <div class="card-header">
            <div>
              <h3>Grafik Keadaan Guru</h3>
              <p class="card-sub">Berdasarkan Status (PNS, PPPK, Honor Sekolah) — L & P • ${period}</p>
            </div>
            <button class="btn-pdf" onclick="window.ViewsCharts.printGuru()">
              <i data-lucide="printer"></i><span>Cetak PDF</span>
            </button>
          </div>
          <div class="chart-wrap"><canvas id="chartGuru"></canvas></div>
        </div>

        <div class="glass-card chart-card">
          <div class="card-header">
            <div>
              <h3>Grafik Keadaan Tenaga Kependidikan</h3>
              <p class="card-sub">Berdasarkan Status (PNS, PPPK, Honor Sekolah) — L & P • ${period}</p>
            </div>
            <button class="btn-pdf" onclick="window.ViewsCharts.printTendik()">
              <i data-lucide="printer"></i><span>Cetak PDF</span>
            </button>
          </div>
          <div class="chart-wrap"><canvas id="chartTendik"></canvas></div>
        </div>

        <div class="glass-card chart-card">
          <div class="card-header">
            <div>
              <h3>Grafik Keadaan Siswa</h3>
              <p class="card-sub">Berdasarkan Kelas (VII.A s.d. IX.B) — L & P • ${period}</p>
            </div>
            <button class="btn-pdf" onclick="window.ViewsCharts.printSiswa()">
              <i data-lucide="printer"></i><span>Cetak PDF</span>
            </button>
          </div>
          <div class="chart-wrap"><canvas id="chartSiswa"></canvas></div>
        </div>

        <div class="glass-card chart-card">
          <div class="card-header">
            <div>
              <h3>Tingkat Kerusakan Sarana & Prasarana</h3>
              <p class="card-sub">Berdasarkan Ruang (Rusak Berat, Rusak Ringan, Baik) • ${period}</p>
            </div>
            <button class="btn-pdf" onclick="window.ViewsCharts.printSarpras()">
              <i data-lucide="printer"></i><span>Cetak PDF</span>
            </button>
          </div>
          <div class="chart-wrap chart-tall"><canvas id="chartSarpras"></canvas></div>
        </div>

        <div class="glass-card chart-card full-span">
          <div class="card-header">
            <div>
              <h3>Tingkat Kerusakan Buku Perpustakaan</h3>
              <p class="card-sub">Berdasarkan Kelas dan Mata Pelajaran (Baik vs Rusak) • ${period}</p>
            </div>
            <button class="btn-pdf" onclick="window.ViewsCharts.printBuku()">
              <i data-lucide="printer"></i><span>Cetak PDF</span>
            </button>
          </div>
          <div class="chart-wrap chart-tall"><canvas id="chartBuku"></canvas></div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();
    this.drawCharts(snap);
  },

  drawCharts(snap) {
    if (typeof Chart === "undefined") return;
    const commonOpt = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#f8fafc", font: { family: "Plus Jakarta Sans", size: 12 } } }
      },
      scales: {
        x: { ticks: { color: "#e2e8f0" }, grid: { color: "rgba(255,255,255,0.08)" } },
        y: { beginAtZero: true, ticks: { color: "#e2e8f0", precision: 0 }, grid: { color: "rgba(255,255,255,0.08)" } }
      }
    };

    const statuses = window.CONSTANTS.STATUS_GTK;
    const countLP = (list, filterFn) => ({
      l: list.filter((x) => filterFn(x) && x.jk === "L").length,
      p: list.filter((x) => filterFn(x) && x.jk === "P").length
    });

    // 1. Guru
    const guruData = statuses.map((st) => countLP(snap.teachers || [], (x) => x.status === st));
    this.instances.guru = new Chart(document.getElementById("chartGuru"), {
      type: "bar",
      data: {
        labels: statuses,
        datasets: [
          { label: "Laki-laki (L)", data: guruData.map((d) => d.l), backgroundColor: "rgba(0, 20, 255, 0.85)", borderRadius: 8 },
          { label: "Perempuan (P)", data: guruData.map((d) => d.p), backgroundColor: "rgba(255, 44, 223, 0.85)", borderRadius: 8 }
        ]
      },
      options: commonOpt
    });

    // 2. Tenaga Kependidikan
    const tendikData = statuses.map((st) => countLP(snap.staff || [], (x) => x.status === st));
    this.instances.tendik = new Chart(document.getElementById("chartTendik"), {
      type: "bar",
      data: {
        labels: statuses,
        datasets: [
          { label: "Laki-laki (L)", data: tendikData.map((d) => d.l), backgroundColor: "rgba(56, 189, 248, 0.88)", borderRadius: 8 },
          { label: "Perempuan (P)", data: tendikData.map((d) => d.p), backgroundColor: "rgba(244, 114, 182, 0.88)", borderRadius: 8 }
        ]
      },
      options: commonOpt
    });

    // 3. Siswa
    const classes = window.CONSTANTS.CLASSES;
    const siswaData = classes.map((c) => countLP(snap.students || [], (x) => x.kelas === c));
    this.instances.siswa = new Chart(document.getElementById("chartSiswa"), {
      type: "bar",
      data: {
        labels: classes,
        datasets: [
          { label: "Laki-laki (L)", data: siswaData.map((d) => d.l), backgroundColor: "rgba(99, 102, 241, 0.88)", borderRadius: 8 },
          { label: "Perempuan (P)", data: siswaData.map((d) => d.p), backgroundColor: "rgba(236, 72, 153, 0.88)", borderRadius: 8 }
        ]
      },
      options: commonOpt
    });

    // 4. Sarpras
    const spLabels = window.CONSTANTS.SARPRAS_LIST.map((s) => s.label.replace("Ruang ", "").replace("Rumah Dinas ", "RD "));
    const spBerat = window.CONSTANTS.SARPRAS_LIST.map((s) => Number(snap.sarpras?.[s.key]?.rusakBerat) || 0);
    const spRingan = window.CONSTANTS.SARPRAS_LIST.map((s) => Number(snap.sarpras?.[s.key]?.rusakRingan) || 0);
    const spBaik = window.CONSTANTS.SARPRAS_LIST.map((s) => {
      const d = snap.sarpras?.[s.key] || {};
      return Math.max(0, (Number(d.jumlah) || 0) - (Number(d.rusakBerat) || 0) - (Number(d.rusakRingan) || 0));
    });
    this.instances.sarpras = new Chart(document.getElementById("chartSarpras"), {
      type: "bar",
      data: {
        labels: spLabels,
        datasets: [
          { label: "Rusak Berat", data: spBerat, backgroundColor: "rgba(239, 68, 68, 0.9)", borderRadius: 5 },
          { label: "Rusak Ringan", data: spRingan, backgroundColor: "rgba(245, 158, 11, 0.9)", borderRadius: 5 },
          { label: "Baik", data: spBaik, backgroundColor: "rgba(34, 197, 94, 0.85)", borderRadius: 5 }
        ]
      },
      options: {
        ...commonOpt,
        scales: {
          x: { stacked: true, ticks: { color: "#e2e8f0", font: { size: 10 } }, grid: { color: "rgba(255,255,255,0.06)" } },
          y: { stacked: true, beginAtZero: true, ticks: { color: "#e2e8f0", precision: 0 }, grid: { color: "rgba(255,255,255,0.08)" } }
        }
      }
    });

    // 5. Buku Perpustakaan
    const bLabels = window.CONSTANTS.BOOKS_LIST.map((b) =>
      b.label.length > 18 ? b.label.slice(0, 16) + "…" : b.label
    );
    const bBaik = window.CONSTANTS.BOOKS_LIST.map((b) => {
      const d = snap.books?.[b.key];
      if (!b.hasClasses) return Number(d?.baik) || 0;
      return (Number(d?.VII?.baik) || 0) + (Number(d?.VIII?.baik) || 0) + (Number(d?.IX?.baik) || 0);
    });
    const bRusak = window.CONSTANTS.BOOKS_LIST.map((b) => {
      const d = snap.books?.[b.key];
      if (!b.hasClasses) return Number(d?.rusak) || 0;
      return (Number(d?.VII?.rusak) || 0) + (Number(d?.VIII?.rusak) || 0) + (Number(d?.IX?.rusak) || 0);
    });
    this.instances.buku = new Chart(document.getElementById("chartBuku"), {
      type: "bar",
      data: {
        labels: bLabels,
        datasets: [
          { label: "Jumlah Baik", data: bBaik, backgroundColor: "rgba(16, 185, 129, 0.88)", borderRadius: 6 },
          { label: "Jumlah Rusak", data: bRusak, backgroundColor: "rgba(255, 44, 223, 0.88)", borderRadius: 6 }
        ]
      },
      options: commonOpt
    });
  },

  printGuru() {
    const snap = window.DataStore.getCurrent();
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let rows = "";
    let tL = 0, tP = 0;
    window.CONSTANTS.STATUS_GTK.forEach((st) => {
      const l = (snap.teachers || []).filter((x) => x.status === st && x.jk === "L").length;
      const p = (snap.teachers || []).filter((x) => x.status === st && x.jk === "P").length;
      tL += l; tP += p;
      rows += `<tr><td>${st}</td><td class="text-center">${l}</td><td class="text-center">${p}</td><td class="text-center">${l + p}</td></tr>`;
    });
    rows += `<tr class="total-row"><td>Total</td><td class="text-center">${tL}</td><td class="text-center">${tP}</td><td class="text-center">${tL + tP}</td></tr>`;
    const table = `<table><thead><tr><th>Status Guru</th><th>Laki-laki (L)</th><th>Perempuan (P)</th><th>Jumlah</th></tr></thead><tbody>${rows}</tbody></table>`;
    window.PdfPrint.printChartCanvas("chartGuru", "GRAFIK KEADAAN GURU", `Periode: ${period}`, table, this.instances.guru);
  },

  printTendik() {
    const snap = window.DataStore.getCurrent();
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let rows = "";
    let tL = 0, tP = 0;
    window.CONSTANTS.STATUS_GTK.forEach((st) => {
      const l = (snap.staff || []).filter((x) => x.status === st && x.jk === "L").length;
      const p = (snap.staff || []).filter((x) => x.status === st && x.jk === "P").length;
      tL += l; tP += p;
      rows += `<tr><td>${st}</td><td class="text-center">${l}</td><td class="text-center">${p}</td><td class="text-center">${l + p}</td></tr>`;
    });
    rows += `<tr class="total-row"><td>Total</td><td class="text-center">${tL}</td><td class="text-center">${tP}</td><td class="text-center">${tL + tP}</td></tr>`;
    const table = `<table><thead><tr><th>Status Tenaga Kependidikan</th><th>Laki-laki (L)</th><th>Perempuan (P)</th><th>Jumlah</th></tr></thead><tbody>${rows}</tbody></table>`;
    window.PdfPrint.printChartCanvas("chartTendik", "GRAFIK KEADAAN TENAGA KEPENDIDIKAN", `Periode: ${period}`, table, this.instances.tendik);
  },

  printSiswa() {
    const snap = window.DataStore.getCurrent();
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let rows = "";
    let tL = 0, tP = 0;
    window.CONSTANTS.CLASSES.forEach((c) => {
      const l = (snap.students || []).filter((x) => x.kelas === c && x.jk === "L").length;
      const p = (snap.students || []).filter((x) => x.kelas === c && x.jk === "P").length;
      tL += l; tP += p;
      rows += `<tr><td>${c}</td><td class="text-center">${l}</td><td class="text-center">${p}</td><td class="text-center">${l + p}</td></tr>`;
    });
    rows += `<tr class="total-row"><td>Total</td><td class="text-center">${tL}</td><td class="text-center">${tP}</td><td class="text-center">${tL + tP}</td></tr>`;
    const table = `<table><thead><tr><th>Kelas</th><th>Laki-laki (L)</th><th>Perempuan (P)</th><th>Jumlah</th></tr></thead><tbody>${rows}</tbody></table>`;
    window.PdfPrint.printChartCanvas("chartSiswa", "GRAFIK KEADAAN SISWA", `Periode: ${period}`, table, this.instances.siswa);
  },

  printSarpras() {
    const snap = window.DataStore.getCurrent();
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let rows = "";
    window.CONSTANTS.SARPRAS_LIST.forEach((s, i) => {
      const d = snap.sarpras?.[s.key] || {};
      const j = Number(d.jumlah) || 0, b = Number(d.rusakBerat) || 0, r = Number(d.rusakRingan) || 0;
      rows += `<tr><td class="text-center">${i + 1}</td><td>${s.label}</td><td class="text-center">${j}</td><td class="text-center">${b}</td><td class="text-center">${r}</td><td class="text-center">${Math.max(0, j - b - r)}</td></tr>`;
    });
    const table = `<table><thead><tr><th>No</th><th>Jenis Ruang</th><th>Jumlah</th><th>Rusak Berat</th><th>Rusak Ringan</th><th>Baik</th></tr></thead><tbody>${rows}</tbody></table>`;
    window.PdfPrint.printChartCanvas("chartSarpras", "GRAFIK TINGKAT KERUSAKAN SARANA DAN PRASARANA", `Periode: ${period}`, table, this.instances.sarpras);
  },

  printBuku() {
    const snap = window.DataStore.getCurrent();
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let rows = "";
    window.CONSTANTS.BOOKS_LIST.forEach((b, i) => {
      const d = snap.books?.[b.key];
      let j = 0, r = 0, bk = 0;
      if (b.hasClasses) {
        ["VII", "VIII", "IX"].forEach((k) => {
          j += Number(d?.[k]?.jumlah) || 0;
          r += Number(d?.[k]?.rusak) || 0;
          bk += Number(d?.[k]?.baik) || 0;
        });
      } else {
        j = Number(d?.jumlah) || 0; r = Number(d?.rusak) || 0; bk = Number(d?.baik) || 0;
      }
      rows += `<tr><td class="text-center">${i + 1}</td><td>${b.label}</td><td class="text-center">${j}</td><td class="text-center">${r}</td><td class="text-center">${bk}</td></tr>`;
    });
    const table = `<table><thead><tr><th>No</th><th>Mata Pelajaran / Kategori</th><th>Total Buku</th><th>Rusak</th><th>Baik</th></tr></thead><tbody>${rows}</tbody></table>`;
    window.PdfPrint.printChartCanvas("chartBuku", "GRAFIK TINGKAT KERUSAKAN BUKU PERPUSTAKAAN", `Periode: ${period}`, table, this.instances.buku);
  }
};
