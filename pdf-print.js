// ============================================================================
// CETAK PDF STANDAR A4 LANDSCAPE
// Cover resmi Kabupaten Buru Selatan / Dinas Pendidikan / SMP Negeri 07 Waesama
// Garis tebal di bawah cover, judul tengah, subjudul kiri, tanda tangan kanan bawah.
// ============================================================================

window.PdfPrint = {
  openPrintWindow(title, subtitle, bodyHtml) {
    const snap = window.DataStore.getCurrent();
    const g = snap.general || {};
    const desa = (g.identitasSekolah?.desa || "Lena").trim() || "Lena";
    const kepsekNama = (g.kepalaSekolah?.nama || "_____________________________").trim();
    const kepsekNip = (g.kepalaSekolah?.nip || "____________________").trim();
    const bulanNama = window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1];
    const tahun = window.DataStore.currentYear;
    const tanggalAuto = window.Utils.todayID();
    const c = window.CONSTANTS.COVER;

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>${window.Utils.esc(title)} - ${bulanNama} ${tahun}</title>
<style>
  @page {
    size: A4 landscape;
    margin: 12mm 14mm 12mm 14mm;
  }
  * { box-sizing: border-box; }
  body {
    font-family: "Times New Roman", Times, serif;
    color: #111;
    margin: 0;
    padding: 0;
    font-size: 10pt;
    line-height: 1.35;
    background: #fff;
  }
  .cover {
    text-align: center;
    padding-bottom: 6px;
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
    margin: 10px 0 16px 0;
    page-break-inside: avoid;
  }
  .chart-print-box img {
    max-width: 92%;
    max-height: 320px;
    border: 1px solid #ddd;
    padding: 8px;
    background: #fff;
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
    top: 12px;
    right: 12px;
    display: flex;
    gap: 8px;
    z-index: 999;
  }
  .print-toolbar button {
    background: linear-gradient(135deg, #FF2CDF, #0014FF);
    color: #fff;
    border: none;
    padding: 8px 16px;
    border-radius: 999px;
    font-family: sans-serif;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(0,0,0,0.2);
  }
  .print-toolbar button.secondary {
    background: #334155;
  }
  @media print {
    .print-toolbar { display: none !important; }
  }
  tr.total-row td {
    font-weight: bold;
    background: #f0f3f8;
  }
</style>
</head>
<body>
  <div class="print-toolbar">
    <button onclick="window.print()">Cetak / Simpan PDF (A4 Landscape)</button>
    <button class="secondary" onclick="window.close()">Tutup</button>
  </div>

  <div class="cover">
    <div class="l1">${c.line1}</div>
    <div class="l2">${c.line2}</div>
    <div class="l3">${c.line3}</div>
    <div class="l4">${c.line4}</div>
  </div>
  <div class="thick-line"></div>

  <div class="main-title">${window.Utils.esc(title)}</div>
  <div class="subtitle">${window.Utils.esc(subtitle)}</div>

  ${bodyHtml}

  <div class="signature-wrap">
    <div class="signature-box">
      <div>${window.Utils.esc(desa)}, ${tanggalAuto}</div>
      <div>Kepala Sekolah,</div>
      <div class="signature-space"></div>
      <div class="kepsek-name">${window.Utils.esc(kepsekNama)}</div>
      <div>NIP. ${window.Utils.esc(kepsekNip)}</div>
    </div>
  </div>

  <script>
    window.addEventListener("load", function() {
      setTimeout(function(){ window.print(); }, 400);
    });
  <\/script>
</body>
</html>`;

    const win = window.open("", "_blank", "width=1180,height=760");
    if (!win) {
      window.UI.toast("Pop-up diblokir browser. Izinkan pop-up untuk mencetak PDF.", "warning");
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  },

  printChartCanvas(canvasId, title, subtitle, summaryTableHtml = "") {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      window.UI.toast("Grafik belum tersedia untuk dicetak.", "warning");
      return;
    }
    const imgData = canvas.toDataURL("image/png", 1.0);
    const body = `
      <div class="chart-print-box">
        <img src="${imgData}" alt="${window.Utils.esc(title)}">
      </div>
      ${summaryTableHtml}
    `;
    this.openPrintWindow(title, subtitle, body);
  }
};
