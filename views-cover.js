// ============================================================================
// KATEGORI: COVER LAPORAN BULANAN (Pratinjau Live, Edit, & Cetak PDF A4)
// Menyesuaikan format resmi Pemerintah Kabupaten Buru Selatan / SMPN 07 Waesama
// ============================================================================

window.ViewsCover = {
  storageKey: "lbs_cover_data_v1",
  editing: false,

  spaceLetters(str) {
    return String(str || "").trim().toUpperCase().split("").join(" ");
  },

  defaultTahunPelajaran(year, month) {
    const y = Number(year) || new Date().getFullYear();
    const m = Number(month) || 7;
    return m >= 7 ? `${y} / ${y + 1}` : `${y - 1} / ${y}`;
  },

  getDefaults() {
    const y = window.DataStore.currentYear;
    const m = window.DataStore.currentMonth;
    const mName = window.CONSTANTS.MONTHS[m - 1] || "Juli";
    return {
      line1: "PEMERINTAH KABUPATEN BURU SELATAN",
      line2: "DINAS PENDIDIKAN",
      line3: "SMP. NEGERI 07 WAESAMA",
      alamat: "Alamat : Jalan Pattimura - Lena",
      judul: "LAPORAN BULANAN",
      autoPeriode: true,
      bulanText: this.spaceLetters(mName),
      tahunText: String(y),
      tahunPelajaran: this.defaultTahunPelajaran(y, m),
      logoMode: "bw" // "bw" | "color"
    };
  },

  loadConfig() {
    const def = this.getDefaults();
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        const saved = JSON.parse(raw);
        const merged = { ...def, ...saved };
        if (merged.autoPeriode !== false) {
          merged.bulanText = def.bulanText;
          merged.tahunText = def.tahunText;
          merged.tahunPelajaran = def.tahunPelajaran;
        }
        return merged;
      }
    } catch (e) {}
    return def;
  },

  saveConfig(cfg) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(cfg));
    } catch (e) {}
  },

  buildCoverMarkup(cfg, logoSrc) {
    const logoFilter = cfg.logoMode === "bw" ? "filter: grayscale(100%) contrast(1.25);" : "";
    return `
      <div class="cover-sheet-outer">
        <div class="cover-sheet-mid">
          <div class="cover-sheet-inner">
            <div class="cover-header-block">
              <div class="cv-l1">${window.Utils.esc(cfg.line1)}</div>
              <div class="cv-l2">${window.Utils.esc(cfg.line2)}</div>
              <div class="cv-l3">${window.Utils.esc(cfg.line3)}</div>
              <div class="cv-l4">${window.Utils.esc(cfg.alamat)}</div>
            </div>
            <div class="cover-double-rule"></div>

            <div class="cover-main-title">${window.Utils.esc(cfg.judul)}</div>

            <div class="cover-logo-center">
              <img src="${logoSrc}" alt="Logo Tut Wuri Handayani" style="${logoFilter}" onerror="this.style.display='none'">
            </div>

            <div class="cover-month-row">
              <span class="cv-bulan-label">BULAN</span>
              <span class="cv-bulan-eq">=</span>
              <span class="cv-bulan-val">${window.Utils.esc(cfg.bulanText)}</span>
              <span class="cv-tahun-val">${window.Utils.esc(cfg.tahunText)}</span>
            </div>

            <div class="cover-tapel-row">TAHUN PELAJARAN ${window.Utils.esc(cfg.tahunPelajaran)}</div>
          </div>
        </div>
      </div>`;
  },

  getCoverStyles(forPrint = false) {
    return `
      .cover-sheet-outer {
        background: #ffffff;
        color: #000000;
        font-family: "Times New Roman", Times, serif;
        padding: ${forPrint ? "8px" : "8px"};
        border: 4px double #000000;
        outline: 2px solid #000000;
        outline-offset: -9px;
        width: 100%;
        box-sizing: border-box;
      }
      .cover-sheet-mid {
        border: 1.5px solid #000000;
        padding: 5px;
        box-sizing: border-box;
      }
      .cover-sheet-inner {
        border: 2.5px solid #000000;
        padding: ${forPrint ? "28px 34px 26px 34px" : "26px 30px 24px 30px"};
        text-align: center;
        box-sizing: border-box;
        min-height: ${forPrint ? "165mm" : "460px"};
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
      }
      .cover-header-block {
        width: 100%;
        line-height: 1.18;
      }
      .cv-l1 { font-size: ${forPrint ? "20pt" : "18pt"}; font-weight: 900; letter-spacing: 0.8px; }
      .cv-l2 { font-size: ${forPrint ? "19pt" : "17pt"}; font-weight: 900; letter-spacing: 0.8px; margin-top: 2px; }
      .cv-l3 { font-size: ${forPrint ? "21pt" : "18.5pt"}; font-weight: 900; letter-spacing: 0.8px; margin-top: 2px; }
      .cv-l4 { font-size: ${forPrint ? "13pt" : "12pt"}; font-weight: 700; margin-top: 4px; }
      .cover-double-rule {
        width: 100%;
        border-top: 6px solid #000000;
        border-bottom: 2px solid #000000;
        height: 4px;
        margin: 10px 0 14px 0;
      }
      .cover-main-title {
        font-size: ${forPrint ? "42pt" : "34pt"};
        font-weight: 900;
        letter-spacing: 3px;
        margin: 8px 0 6px 0;
        line-height: 1.1;
      }
      .cover-logo-center {
        margin: 10px 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .cover-logo-center img {
        width: ${forPrint ? "165px" : "148px"};
        height: ${forPrint ? "165px" : "148px"};
        object-fit: contain;
      }
      .cover-month-row {
        display: flex;
        align-items: baseline;
        justify-content: center;
        gap: ${forPrint ? "22px" : "16px"};
        font-size: ${forPrint ? "20pt" : "17pt"};
        font-weight: 700;
        margin: 10px 0 4px 0;
        flex-wrap: wrap;
      }
      .cv-bulan-val {
        letter-spacing: 3px;
        min-width: 130px;
        text-align: center;
      }
      .cover-tapel-row {
        font-size: ${forPrint ? "20pt" : "17pt"};
        font-weight: 900;
        letter-spacing: 1px;
        margin-top: 4px;
      }
      @media (max-width: 680px) {
        .cover-sheet-inner { padding: 18px 14px; min-height: 360px; }
        .cv-l1, .cv-l2, .cv-l3 { font-size: 13pt; }
        .cover-main-title { font-size: 22pt; letter-spacing: 1.5px; }
        .cover-logo-center img { width: 110px; height: 110px; }
        .cover-month-row, .cover-tapel-row { font-size: 12.5pt; gap: 10px; }
      }
    `;
  },

  toggleEdit() {
    if (!window.AdminAuth.requireAdmin("mengedit Cover Laporan Bulanan")) return;
    this.editing = !this.editing;
    const view = document.getElementById("mainView");
    if (view) this.render(view);
  },

  saveFromForm(e) {
    e.preventDefault();
    if (!window.AdminAuth.requireAdmin("menyimpan Cover Laporan Bulanan")) return;
    const fd = new FormData(e.target);
    const autoPeriode = fd.get("autoPeriode") === "on";
    const def = this.getDefaults();
    const cfg = {
      line1: String(fd.get("line1") || "").trim() || def.line1,
      line2: String(fd.get("line2") || "").trim() || def.line2,
      line3: String(fd.get("line3") || "").trim() || def.line3,
      alamat: String(fd.get("alamat") || "").trim() || def.alamat,
      judul: String(fd.get("judul") || "").trim() || def.judul,
      autoPeriode,
      bulanText: autoPeriode ? def.bulanText : (String(fd.get("bulanText") || "").trim() || def.bulanText),
      tahunText: autoPeriode ? def.tahunText : (String(fd.get("tahunText") || "").trim() || def.tahunText),
      tahunPelajaran: autoPeriode ? def.tahunPelajaran : (String(fd.get("tahunPelajaran") || "").trim() || def.tahunPelajaran),
      logoMode: fd.get("logoMode") === "color" ? "color" : "bw"
    };
    this.saveConfig(cfg);
    this.editing = false;
    window.UI.toast("Cover Laporan Bulanan berhasil disimpan.", "success");
    const view = document.getElementById("mainView");
    if (view) this.render(view);
  },

  resetDefault() {
    if (!window.AdminAuth.requireAdmin("mereset Cover Laporan Bulanan")) return;
    if (!confirm("Kembalikan teks Cover ke format awal sekolah?")) return;
    try { localStorage.removeItem(this.storageKey); } catch (e) {}
    this.editing = false;
    window.UI.toast("Cover dikembalikan ke format awal.", "info");
    const view = document.getElementById("mainView");
    if (view) this.render(view);
  },

  render(container) {
    const cfg = this.loadConfig();
    let logoSrc = "2.jpg";
    try { logoSrc = new URL("2.jpg", window.location.href).href; } catch (e) {}

    const editPanel = this.editing ? `
      <div class="glass-card mb-16">
        <h3 style="margin-bottom:12px;">Edit Cover Laporan Bulanan</h3>
        <form onsubmit="window.ViewsCover.saveFromForm(event)" class="form-grid">
          <div class="form-group full-span"><label>Baris 1 (Pemerintah Daerah)</label><input name="line1" value="${window.Utils.esc(cfg.line1)}"></div>
          <div class="form-group full-span"><label>Baris 2 (Instansi)</label><input name="line2" value="${window.Utils.esc(cfg.line2)}"></div>
          <div class="form-group full-span"><label>Baris 3 (Nama Sekolah)</label><input name="line3" value="${window.Utils.esc(cfg.line3)}"></div>
          <div class="form-group full-span"><label>Alamat Sekolah</label><input name="alamat" value="${window.Utils.esc(cfg.alamat)}"></div>
          <div class="form-group full-span"><label>Judul Cover</label><input name="judul" value="${window.Utils.esc(cfg.judul)}"></div>
          <div class="form-group full-span" style="display:flex;align-items:center;gap:10px;">
            <input type="checkbox" id="chkAutoPeriode" name="autoPeriode" ${cfg.autoPeriode ? "checked" : ""} style="width:auto;transform:scale(1.2);">
            <label for="chkAutoPeriode" style="margin:0;cursor:pointer;">Otomatis ikuti Bulan, Tahun, dan Tahun Pelajaran yang aktif</label>
          </div>
          <div class="form-group"><label>Teks Bulan (Jika Manual)</label><input name="bulanText" value="${window.Utils.esc(cfg.bulanText)}" placeholder="J U L I"></div>
          <div class="form-group"><label>Tahun (Jika Manual)</label><input name="tahunText" value="${window.Utils.esc(cfg.tahunText)}" placeholder="2026"></div>
          <div class="form-group"><label>Tahun Pelajaran (Jika Manual)</label><input name="tahunPelajaran" value="${window.Utils.esc(cfg.tahunPelajaran)}" placeholder="2026 / 2027"></div>
          <div class="form-group"><label>Warna Logo Tut Wuri Handayani</label>
            <select name="logoMode">
              <option value="bw" ${cfg.logoMode === "bw" ? "selected" : ""}>Hitam Putih (Sesuai Contoh)</option>
              <option value="color" ${cfg.logoMode === "color" ? "selected" : ""}>Berwarna</option>
            </select>
          </div>
          <div class="form-group full-span btn-group" style="margin-top:8px;">
            <button type="submit" class="btn-primary"><i data-lucide="save"></i><span>Simpan Cover</span></button>
            <button type="button" class="btn-secondary" onclick="window.ViewsCover.toggleEdit()"><span>Batal</span></button>
            <button type="button" class="btn-secondary" onclick="window.ViewsCover.resetDefault()"><span>Reset Default</span></button>
          </div>
        </form>
      </div>` : "";

    container.innerHTML = `
      <style>${this.getCoverStyles(false)}</style>
      <div class="section-top-bar">
        <div>
          <h2>Cover Laporan Bulanan</h2>
          <p class="card-sub">Pratinjau langsung sesuai periode aktif • Dapat diedit & dicetak PDF A4</p>
        </div>
        <div class="btn-group">
          <button class="btn-secondary admin-only" onclick="window.ViewsCover.toggleEdit()">
            <i data-lucide="pencil"></i><span>${this.editing ? "Tutup Edit" : "Edit Cover"}</span>
          </button>
          <button class="btn-pdf" onclick="window.ViewsCover.printPDF()">
            <i data-lucide="printer"></i><span>Cetak PDF A4</span>
          </button>
        </div>
      </div>
      ${editPanel}
      <div class="glass-card" style="padding:18px;max-width:980px;margin:0 auto;">
        ${this.buildCoverMarkup(cfg, logoSrc)}
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    if (window.AdminAuth) window.AdminAuth.updateUI();
  },

  printPDF() {
    const cfg = this.loadConfig();
    let logoUrl = "2.jpg";
    try { logoUrl = new URL("2.jpg", window.location.href).href; } catch (e) {}

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>Cover Laporan Bulanan - ${window.Utils.esc(cfg.bulanText)} ${window.Utils.esc(cfg.tahunText)}</title>
<style id="coverOrientStyle">
  @page { size: A4 landscape; margin: 10mm; }
</style>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 58px 20px 24px 20px;
    background: #e2e8f0;
    font-family: "Times New Roman", Times, serif;
  }
  .paper {
    background: #ffffff;
    margin: 0 auto;
    padding: 10mm;
    width: 297mm;
    max-width: 100%;
    box-shadow: 0 8px 30px rgba(0,0,0,0.18);
  }
  body.mode-portrait .paper { width: 210mm; }
  .print-toolbar {
    position: fixed; top: 0; left: 0; right: 0;
    background: rgba(15, 23, 42, 0.96);
    padding: 10px 18px;
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
    z-index: 999; font-family: "Segoe UI", Arial, sans-serif;
  }
  .tb-group { display: flex; align-items: center; gap: 8px; }
  .tb-label { color: #cbd5e1; font-size: 12px; font-weight: 600; }
  .tb-btn {
    background: #334155; color: #f8fafc; border: 1px solid rgba(255,255,255,0.2);
    padding: 7px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 600; cursor: pointer;
  }
  .tb-btn.active { background: #0ea5e9; border-color: #38bdf8; }
  .tb-btn.print-main { background: linear-gradient(135deg, #FF2CDF, #0014FF); border: none; padding: 8px 18px; }
  ${this.getCoverStyles(true)}
  @media print {
    body { background: #fff; padding: 0; }
    .paper { width: 100% !important; padding: 0; box-shadow: none; }
    .print-toolbar { display: none !important; }
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  }
</style>
</head>
<body class="mode-landscape">
  <div class="print-toolbar">
    <div class="tb-group">
      <span class="tb-label">Orientasi Kertas:</span>
      <button type="button" id="btnL" class="tb-btn active" onclick="setOri('landscape')">A4 Landscape</button>
      <button type="button" id="btnP" class="tb-btn" onclick="setOri('portrait')">A4 Portrait</button>
    </div>
    <div class="tb-group">
      <button type="button" class="tb-btn print-main" onclick="window.print()">Cetak / Simpan PDF</button>
      <button type="button" class="tb-btn" onclick="window.close()">Tutup</button>
    </div>
  </div>
  <div class="paper">
    ${this.buildCoverMarkup(cfg, logoUrl)}
  </div>
  <script>
    function setOri(mode) {
      var st = document.getElementById("coverOrientStyle");
      var bL = document.getElementById("btnL");
      var bP = document.getElementById("btnP");
      if (mode === "portrait") {
        st.innerHTML = "@page { size: A4 portrait; margin: 10mm; }";
        document.body.className = "mode-portrait";
        bP.classList.add("active"); bL.classList.remove("active");
      } else {
        st.innerHTML = "@page { size: A4 landscape; margin: 10mm; }";
        document.body.className = "mode-landscape";
        bL.classList.add("active"); bP.classList.remove("active");
      }
    }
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
  }
};
