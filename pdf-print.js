// ============================================================================
// CETAK PDF STANDAR A4 (PILIHAN ORIENTASI LANDSCAPE & PORTRAIT)
// - Keterangan warna (legend), label sumbu X/Y, dan grid grafik otomatis
//   berwarna gelap di atas latar putih saat dicetak agar selalu jelas!
// - Cover resmi Kabupaten Buru Selatan / Dinas Pendidikan / SMP Negeri 07 Waesama
// ============================================================================

window.PdfPrint = {
  // Ganti isi sel tabel cetak yang bernilai tepat 0 menjadi tanda kurang (-)
  replaceZeroCellsWithDash(html) {
    return String(html || "").replace(
      /(<td\b[^>]*>)([\s\S]*?)(<\/td>)/gi,
      (match, openTag, inner, closeTag) => {
        const trimmed = inner.trim();
        if (trimmed === "0") return `${openTag}-${closeTag}`;
        if (/^<(strong|b)>0<\/\1>$/i.test(trimmed)) {
          return `${openTag}${trimmed.replace("0", "-")}${closeTag}`;
        }
        return match;
      }
    );
  },

  openPrintWindow(title, subtitle, bodyHtml) {
    const snap = window.DataStore.getCurrent();
    const g = snap.general || {};
    const desa = (g.identitasSekolah?.desa || "Lena").trim() || "Lena";
    const kepsekNama = (g.kepalaSekolah?.nama || "_____________________________").trim();
    const kepsekNip = (g.kepalaSekolah?.nip || "____________________").trim();
    const bulanNama = window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1];
    const tahun = window.DataStore.currentYear;
    const nowObj = new Date();
    const defDay = nowObj.getDate();
    const defMonth = nowObj.getMonth() + 1;
    const defYear = window.DataStore.currentYear || nowObj.getFullYear();
    const tanggalAuto = `${defDay} ${window.CONSTANTS.MONTHS[defMonth - 1]} ${defYear}`;
    const dayOptions = ['<option value="">(Kosong)</option>'].concat(
      Array.from({ length: 31 }, (_, i) => i + 1).map((d) => `<option value="${d}" ${d === defDay ? "selected" : ""}>${d}</option>`)
    ).join("");
    const monthOptions = window.CONSTANTS.MONTHS.map((mn, i) => `<option value="${i + 1}" ${(i + 1) === defMonth ? "selected" : ""}>${mn}</option>`).join("");
    const yearOptions = Array.from({ length: 11 }, (_, i) => defYear - 5 + i).map((yr) => `<option value="${yr}" ${yr === defYear ? "selected" : ""}>${yr}</option>`).join("");
    const c = window.CONSTANTS.COVER;
    let logoUrl = "2.jpg";
    try { logoUrl = new URL("2.jpg", window.location.href).href; } catch (e) {}

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>${window.Utils.esc(title)} - ${bulanNama} ${tahun}</title>
<style id="pageOrientationStyle">
  @page {
    size: A4 landscape;
    margin: 12mm 14mm 12mm 14mm;
  }
</style>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: "Times New Roman", Times, serif;
    color: #111;
    margin: 0;
    padding: 58px 20px 24px 20px;
    font-size: 10pt;
    line-height: 1.35;
    background: #e2e8f0;
  }
  .paper {
    background: #fff;
    margin: 0 auto;
    padding: 12mm 14mm;
    box-shadow: 0 8px 30px rgba(0,0,0,0.18);
    width: 297mm;
    max-width: 100%;
    transition: width 0.25s ease;
  }
  body.mode-portrait .paper {
    width: 210mm;
  }
  .cover {
    position: relative;
    text-align: center;
    padding: 4px 86px 6px 86px;
    min-height: 76px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .cover-logo {
    position: absolute;
    left: 6px;
    top: 50%;
    transform: translateY(-50%);
    width: 68px;
    height: 68px;
    object-fit: contain;
  }
  .cover .l1 { font-size: 13pt; font-weight: bold; letter-spacing: 0.6px; }
  .cover .l2 { font-size: 12.5pt; font-weight: bold; letter-spacing: 0.5px; }
  .cover .l3 { font-size: 15pt; font-weight: bold; letter-spacing: 0.8px; margin-top: 2px; }
  .cover .l4 { font-size: 10.5pt; font-style: italic; margin-top: 2px; }
  .thick-line {
    border-top: 4px solid #000;
    border-bottom: 1.5px solid #000;
    height: 3px;
    margin: 6px 0 18px 0;
  }
  .main-title {
    text-align: center;
    font-size: 13pt;
    font-weight: bold;
    text-transform: uppercase;
    margin: 0 0 10px 0;
  }
  .subtitle {
    text-align: left;
    font-size: 10.5pt;
    font-weight: bold;
    margin: 0 0 10px 0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 14px;
    font-size: 9pt;
  }
  th, td {
    border: 1px solid #222;
    padding: 4px 6px;
    vertical-align: middle;
  }
  th {
    background: #eef1f6;
    font-weight: bold;
    text-align: center;
  }
  .text-center { text-align: center; }
  .text-right { text-align: right; }
  .section-bar {
    background: #f0f2f8;
    font-weight: bold;
    padding: 5px 8px;
    border: 1px solid #222;
    margin-top: 12px;
    font-size: 10pt;
  }
  .kv-table td { border: 1px solid #444; padding: 5px 8px; font-size: 9.5pt; }
  .kv-table td.label { width: 32%; font-weight: bold; background: #f8f9fc; }
  .chart-print-box {
    text-align: center;
    margin: 10px 0 14px 0;
    page-break-inside: avoid;
  }
  .chart-print-box img {
    max-width: 96%;
    max-height: 340px;
    border: 1px solid #cbd5e1;
    padding: 8px;
    background: #fff;
  }
  .chart-legend-print {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 16px;
    margin-top: 8px;
    font-family: Arial, sans-serif;
    font-size: 9.5pt;
    font-weight: bold;
    color: #111;
  }
  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .legend-swatch {
    width: 16px;
    height: 11px;
    border-radius: 2px;
    display: inline-block;
    border: 1px solid rgba(0,0,0,0.25);
  }
  .signature-wrap {
    width: 100%;
    display: flex;
    justify-content: flex-end;
    margin-top: 22px;
    page-break-inside: avoid;
  }
  .signature-box {
    width: 280px;
    text-align: left;
    font-size: 10.5pt;
    line-height: 1.45;
  }
  .signature-space { height: 58px; }
  .kepsek-name {
    font-weight: bold;
    text-decoration: underline;
  }
  .print-toolbar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background: rgba(15, 23, 42, 0.96);
    padding: 10px 18px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    z-index: 999;
    font-family: "Segoe UI", Arial, sans-serif;
    box-shadow: 0 4px 16px rgba(0,0,0,0.35);
  }
  .toolbar-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .toolbar-label {
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 600;
    margin-right: 4px;
  }
  .tb-btn {
    background: #334155;
    color: #f8fafc;
    border: 1px solid rgba(255,255,255,0.2);
    padding: 7px 14px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.18s ease;
  }
  .tb-btn:hover { filter: brightness(1.12); }
  .tb-btn.active {
    background: #0ea5e9;
    border-color: #38bdf8;
    color: #fff;
  }
  .tb-btn.print-main {
    background: linear-gradient(135deg, #FF2CDF, #0014FF);
    border: none;
    padding: 8px 18px;
  }
  @media print {
    body {
      background: #fff;
      padding: 0;
    }
    .paper {
      width: 100% !important;
      padding: 0;
      box-shadow: none;
    }
    .print-toolbar { display: none !important; }
    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }
  tr.total-row td {
    font-weight: bold;
    background: #f0f3f8;
  }
</style>
</head>
<body class="mode-landscape">
  <div class="print-toolbar">
    <div class="toolbar-group">
      <span class="toolbar-label">Orientasi Kertas:</span>
      <button type="button" id="btnLandscape" class="tb-btn active" onclick="setOrientation('landscape')">A4 Landscape</button>
      <button type="button" id="btnPortrait" class="tb-btn" onclick="setOrientation('portrait')">A4 Portrait</button>
    </div>
    <div class="toolbar-group">
      <span class="toolbar-label">Tanggal &amp; Bulan TTD:</span>
      <select id="sigDay" onchange="applySigDate(true)" style="padding:5px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.28);background:#1e293b;color:#f8fafc;font-size:12px;cursor:pointer;">${dayOptions}</select>
      <select id="sigMonth" onchange="applySigDate(true)" style="padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,0.28);background:#1e293b;color:#f8fafc;font-size:12px;cursor:pointer;">${monthOptions}</select>
      <select id="sigYear" onchange="applySigDate(true)" style="padding:5px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.28);background:#1e293b;color:#f8fafc;font-size:12px;cursor:pointer;">${yearOptions}</select>
      <button type="button" class="tb-btn" style="padding:5px 10px;font-size:11.5px;" onclick="resetSigToday()">Hari Ini</button>
    </div>
    <div class="toolbar-group">
      <button type="button" class="tb-btn print-main" onclick="window.print()">Cetak / Simpan PDF</button>
      <button type="button" class="tb-btn" onclick="window.close()">Tutup</button>
    </div>
  </div>

  <div class="paper">
    <div class="cover">
      <img class="cover-logo" src="${logoUrl}" alt="Logo" onerror="this.style.display='none'">
      <div class="l1">${c.line1}</div>
      <div class="l2">${c.line2}</div>
      <div class="l3">${c.line3}</div>
      <div class="l4">${c.line4}</div>
    </div>
    <div class="thick-line"></div>

    <div class="main-title">${window.Utils.esc(title)}</div>
    <div class="subtitle">${window.Utils.esc(subtitle)}</div>

    ${this.replaceZeroCellsWithDash(bodyHtml)}

    <div class="signature-wrap">
      <div class="signature-box">
        <div>${window.Utils.esc(desa)}, <span id="sigDateText">${tanggalAuto}</span></div>
        <div>Kepala Sekolah,</div>
        <div class="signature-space"></div>
        <div class="kepsek-name">${window.Utils.esc(kepsekNama)}</div>
        <div>NIP. ${window.Utils.esc(kepsekNip)}</div>
      </div>
    </div>
  </div>

  <script>
    function setOrientation(mode) {
      var styleEl = document.getElementById("pageOrientationStyle");
      var bLand = document.getElementById("btnLandscape");
      var bPort = document.getElementById("btnPortrait");
      if (mode === "portrait") {
        styleEl.innerHTML = "@page { size: A4 portrait; margin: 12mm 12mm 12mm 12mm; }";
        document.body.className = "mode-portrait";
        bPort.classList.add("active");
        bLand.classList.remove("active");
      } else {
        styleEl.innerHTML = "@page { size: A4 landscape; margin: 12mm 14mm 12mm 14mm; }";
        document.body.className = "mode-landscape";
        bLand.classList.add("active");
        bPort.classList.remove("active");
      }
    }
    var ID_MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
    var SIG_KEY = "lbs_sig_date_v1";
    function applySigDate(save) {
      var dEl = document.getElementById("sigDay");
      var mEl = document.getElementById("sigMonth");
      var yEl = document.getElementById("sigYear");
      var txt = document.getElementById("sigDateText");
      if (!dEl || !mEl || !yEl || !txt) return;
      var d = dEl.value;
      var m = parseInt(mEl.value, 10) || 1;
      var y = yEl.value;
      txt.textContent = (d ? d + " " : "....... ") + ID_MONTHS[m - 1] + " " + y;
      if (save) {
        try { localStorage.setItem(SIG_KEY, JSON.stringify({ d: d, m: String(m), y: y })); } catch (e) {}
      }
    }
    function resetSigToday() {
      var now = new Date();
      var dEl = document.getElementById("sigDay");
      var mEl = document.getElementById("sigMonth");
      var yEl = document.getElementById("sigYear");
      if (dEl) dEl.value = String(now.getDate());
      if (mEl) mEl.value = String(now.getMonth() + 1);
      if (yEl) yEl.value = String(now.getFullYear());
      try { localStorage.removeItem(SIG_KEY); } catch (e) {}
      applySigDate(false);
    }
    (function initSigDate() {
      try {
        var raw = localStorage.getItem(SIG_KEY);
        if (raw) {
          var saved = JSON.parse(raw);
          var dEl = document.getElementById("sigDay");
          var mEl = document.getElementById("sigMonth");
          var yEl = document.getElementById("sigYear");
          if (dEl && saved.d !== undefined) dEl.value = saved.d;
          if (mEl && saved.m) mEl.value = saved.m;
          if (yEl && saved.y) yEl.value = saved.y;
          applySigDate(false);
        }
      } catch (e) {}
    })();
  <\/script>
</body>
</html>`;

    const win = window.open("", "_blank", "width=1200,height=780");
    if (!win) {
      window.UI.toast("Pop-up diblokir browser. Izinkan pop-up untuk mencetak PDF.", "warning");
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  },

  // Render snapshot grafik dengan warna teks hitam & latar putih agar keterangan warna 100% terlihat di PDF
  exportChartImageForPrint(canvasId, chartInstance) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return { imgData: "", legendHtml: "" };

    let legendHtml = "";
    if (chartInstance && chartInstance.data && Array.isArray(chartInstance.data.datasets)) {
      legendHtml = `<div class="chart-legend-print">` +
        chartInstance.data.datasets.map((ds) => {
          const color = Array.isArray(ds.backgroundColor) ? ds.backgroundColor[0] : (ds.backgroundColor || "#333");
          return `<span class="legend-item"><span class="legend-swatch" style="background:${color};"></span><span>${window.Utils.esc(ds.label || "")}</span></span>`;
        }).join("") + `</div>`;
    }

    // Jika tersedia instance Chart.js, buat salinan sementara dengan teks hitam di latar putih
    if (chartInstance && typeof Chart !== "undefined") {
      try {
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = canvas.width || 900;
        tempCanvas.height = canvas.height || 420;
        const ctx = tempCanvas.getContext("2d");

        const printPlugin = {
          id: "whiteBgForPrint",
          beforeDraw(chart) {
            const c = chart.ctx;
            c.save();
            c.fillStyle = "#ffffff";
            c.fillRect(0, 0, chart.width, chart.height);
            c.restore();
          }
        };

        const printConfig = {
          type: chartInstance.config.type,
          data: JSON.parse(JSON.stringify(chartInstance.config.data)),
          options: {
            responsive: false,
            animation: false,
            devicePixelRatio: 2,
            plugins: {
              legend: {
                display: true,
                position: "top",
                labels: {
                  color: "#111827",
                  font: { family: "Arial, sans-serif", size: 13, weight: "bold" },
                  boxWidth: 18,
                  padding: 16
                }
              }
            },
            scales: {
              x: {
                stacked: !!(chartInstance.config.options?.scales?.x?.stacked),
                ticks: { color: "#111827", font: { family: "Arial, sans-serif", size: 11, weight: "bold" } },
                grid: { color: "rgba(0,0,0,0.08)" }
              },
              y: {
                stacked: !!(chartInstance.config.options?.scales?.y?.stacked),
                beginAtZero: true,
                ticks: { color: "#111827", precision: 0, font: { family: "Arial, sans-serif", size: 11, weight: "bold" } },
                grid: { color: "rgba(0,0,0,0.12)" }
              }
            }
          },
          plugins: [printPlugin]
        };

        const tempChart = new Chart(ctx, printConfig);
        const imgData = tempCanvas.toDataURL("image/png", 1.0);
        tempChart.destroy();
        return { imgData, legendHtml };
      } catch (e) {
        console.warn("Fallback ke snapshot canvas standar:", e);
      }
    }

    return { imgData: canvas.toDataURL("image/png", 1.0), legendHtml };
  },

  printChartCanvas(canvasId, title, subtitle, summaryTableHtml = "", chartInstance = null) {
    const { imgData, legendHtml } = this.exportChartImageForPrint(canvasId, chartInstance);
    if (!imgData) {
      window.UI.toast("Grafik belum tersedia untuk dicetak.", "warning");
      return;
    }
    const body = `
      <div class="chart-print-box">
        <img src="${imgData}" alt="${window.Utils.esc(title)}">
        ${legendHtml}
      </div>
      ${summaryTableHtml}
    `;
    this.openPrintWindow(title, subtitle, body);
  }
};
