// ============================================================================
// KATEGORI: COVER LAPORAN BULANAN (Pratinjau Live, Edit Modal, & Cetak PDF A4)
// - Bulan: diubah menggunakan tombol navigasi (‹ / ›)
// - Tahun: terbaca otomatis dari periode aktif
// - Tahun Pelajaran: diisi secara manual & tersimpan
// ============================================================================

window.ViewsCover = {
  storageKey: "lbs_cover_data_v1",
  draftMonthIndex: 0, // 0..11 saat modal edit terbuka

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
    const mIndex = Math.max(0, Math.min(11, m - 1));
    const mName = window.CONSTANTS.MONTHS[mIndex] || "Juli";
    return {
      line1: "PEMERINTAH KABUPATEN BURU SELATAN",
      line2: "DINAS PENDIDIKAN",
      line3: "SMP. NEGERI 07 WAESAMA",
      alamat: "Alamat : Jalan Pattimura - Lena",
      judul: "LAPORAN BULANAN",
      monthIndex: mIndex,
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
        const mIdx = (typeof saved.monthIndex === "number" && saved.monthIndex >= 0 && saved.monthIndex <= 11)
          ? saved.monthIndex
          : def.monthIndex;
        const mName = window.CONSTANTS.MONTHS[mIdx] || "Juli";
        return {
          line1: saved.line1 || def.line1,
          line2: saved.line2 || def.line2,
          line3: saved.line3 || def.line3,
          alamat: saved.alamat || def.alamat,
          judul: saved.judul || def.judul,
          monthIndex: mIdx,
          bulanText: this.spaceLetters(mName),
          tahunText: String(window.DataStore.currentYear), // selalu otomatis dari periode aktif
          tahunPelajaran: (saved.tahunPelajaran && String(saved.tahunPelajaran).trim()) ? String(saved.tahunPelajaran).trim() : def.tahunPelajaran,
          logoMode: saved.logoMode === "color" ? "color" : "bw"
        };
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
    const logoFilter = cfg.logoMode === "bw" ? "filter: grayscale(100%) contrast(1.2) brightness(1.05);" : "";
    return `
      <div class="cover-frame-1">
        <div class="cover-frame-2">
          <div class="cover-frame-3">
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
      .cover-frame-1 {
        background: #ffffff;
        color: #000000;
        font-family: "Times New Roman", Times, serif;
        border: 3px solid #000000;
        padding: 4px;
        width: 100%;
        box-sizing: border-box;
      }
      .cover-frame-2 {
        border: 1.5px solid #000000;
        padding: 4px;
        box-sizing: border-box;
      }
      .cover-frame-3 {
        border: 2.5px solid #000000;
        padding: ${forPrint ? "24px 30px 22px 30px" : "26px 30px 24px 30px"};
        text-align: center;
        box-sizing: border-box;
        min-height: ${forPrint ? "162mm" : "460px"};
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
      .cv-month-nav {
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.18);
        border-radius: 10px;
        padding: 4px 6px;
      }
      .cv-month-nav-btn {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        border: 1px solid rgba(255,255,255,0.22);
        background: rgba(255,255,255,0.1);
        color: #f8fafc;
        font-size: 1.15rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .cv-month-nav-btn:hover { background: rgba(255, 44, 223, 0.35); border-color: rgba(255, 44, 223, 0.7); }
      .cv-month-display {
        flex: 1;
        text-align: center;
        font-weight: 700;
        letter-spacing: 2px;
        font-size: 0.92rem;
        color: #f8fafc;
      }
      @media (max-width: 680px) {
        .cover-frame-3 { padding: 18px 14px; min-height: 360px; }
        .cv-l1, .cv-l2, .cv-l3 { font-size: 13pt; }
        .cover-main-title { font-size: 22pt; letter-spacing: 1.5px; }
        .cover-logo-center img { width: 110px; height: 110px; }
        .cover-month-row, .cover-tapel-row { font-size: 12.5pt; gap: 10px; }
      }
    `;
  },

  stepMonth(delta) {
    this.draftMonthIndex = (this.draftMonthIndex + delta + 12) % 12;
    const mName = window.CONSTANTS.MONTHS[this.draftMonthIndex] || "Juli";
    const disp = document.getElementById("cvMonthDisplay");
    const hid = document.getElementById("cvMonthIndexInput");
    if (disp) disp.textContent = this.spaceLetters(mName);
    if (hid) hid.value = String(this.draftMonthIndex);
  },

  openEditModal() {
    if (!window.AdminAuth.requireAdmin("mengedit Cover Laporan Bulanan")) return;
    const cfg = this.loadConfig();
    this.draftMonthIndex = cfg.monthIndex;

    const bodyHtml = `
      <form id="coverEditForm" class="form-grid">
        <div class="form-group full-span"><label>Baris 1 (Pemerintah Daerah)</label><input name="line1" value="${window.Utils.esc(cfg.line1)}"></div>
        <div class="form-group full-span"><label>Baris 2 (Instansi)</label><input name="line2" value="${window.Utils.esc(cfg.line2)}"></div>
        <div class="form-group full-span"><label>Baris 3 (Nama Sekolah)</label><input name="line3" value="${window.Utils.esc(cfg.line3)}"></div>
        <div class="form-group full-span"><label>Alamat Sekolah</label><input name="alamat" value="${window.Utils.esc(cfg.alamat)}"></div>
        <div class="form-group full-span"><label>Judul Cover</label><input name="judul" value="${window.Utils.esc(cfg.judul)}"></div>

        <div class="form-group">
          <label>Bulan (Tombol Navigasi)</label>
          <div class="cv-month-nav">
            <button type="button" class="cv-month-nav-btn" onclick="window.ViewsCover.stepMonth(-1)" title="Bulan Sebelumnya">&lsaquo;</button>
            <span id="cvMonthDisplay" class="cv-month-display">${window.Utils.esc(cfg.bulanText)}</span>
            <button type="button" class="cv-month-nav-btn" onclick="window.ViewsCover.stepMonth(1)" title="Bulan Berikutnya">&rsaquo;</button>
          </div>
          <input type="hidden" id="cvMonthIndexInput" name="monthIndex" value="${cfg.monthIndex}">
        </div>

        <div class="form-group">
          <label>Tahun (Otomatis)</label>
          <input value="${window.Utils.esc(String(window.DataStore.currentYear))}" readonly style="opacity:0.75;cursor:not-allowed;">
        </div>

        <div class="form-group">
          <label>Tahun Pelajaran (Manual)</label>
          <input name="tahunPelajaran" value="${window.Utils.esc(cfg.tahunPelajaran)}" placeholder="Contoh: 2026 / 2027">
        </div>

        <div class="form-group">
          <label>Warna Logo Tut Wuri Handayani</label>
          <select name="logoMode">
            <option value="bw" ${cfg.logoMode === "bw" ? "selected" : ""}>Hitam Putih (Sesuai Contoh)</option>
            <option value="color" ${cfg.logoMode === "color" ? "selected" : ""}>Berwarna</option>
          </select>
        </div>

        <div class="form-group full-span btn-group" style="margin-top:8px;">
          <button type="submit" class="btn-primary"><i data-lucide="save"></i><span>Simpan Cover</span></button>
          <button type="button" class="btn-secondary" onclick="window.ViewsCover.resetDefault()"><span>Reset Default</span></button>
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()"><span>Batal</span></button>
        </div>
      </form>
    `;
    window.UI.openModal("Edit Cover Laporan Bulanan", bodyHtml, true);
    if (window.lucide) window.lucide.createIcons();

    const form = document.getElementById("coverEditForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const def = this.getDefaults();
        const mIdx = Math.max(0, Math.min(11, parseInt(fd.get("monthIndex"), 10) || 0));
        const newCfg = {
          line1: String(fd.get("line1") || "").trim() || def.line1,
          line2: String(fd.get("line2") || "").trim() || def.line2,
          line3: String(fd.get("line3") || "").trim() || def.line3,
          alamat: String(fd.get("alamat") || "").trim() || def.alamat,
          judul: String(fd.get("judul") || "").trim() || def.judul,
          monthIndex: mIdx,
          bulanText: this.spaceLetters(window.CONSTANTS.MONTHS[mIdx] || "Juli"),
          tahunText: String(window.DataStore.currentYear),
          tahunPelajaran: String(fd.get("tahunPelajaran") || "").trim() || def.tahunPelajaran,
          logoMode: fd.get("logoMode") === "color" ? "color" : "bw"
        };
        this.saveConfig(newCfg);
        window.UI.closeModal();
        window.UI.toast("Cover Laporan Bulanan berhasil disimpan.", "success");
        const view = document.getElementById("mainView");
        if (view) this.render(view);
      });
    }
  },

  resetDefault() {
    if (!window.AdminAuth.requireAdmin("mereset Cover Laporan Bulanan")) return;
    if (!confirm("Kembalikan teks Cover ke format awal sekolah?")) return;
    try { localStorage.removeItem(this.storageKey); } catch (e) {}
    if (window.UI && window.UI.closeModal) window.UI.closeModal();
    window.UI.toast("Cover dikembalikan ke format awal.", "info");
    const view = document.getElementById("mainView");
    if (view) this.render(view);
  },

  render(container) {
    const cfg = this.loadConfig();
    let logoSrc = "2.jpg";
    try { logoSrc = new URL("2.jpg", window.location.href).href; } catch (e) {}

    container.innerHTML = `
      <style>${this.getCoverStyles(false)}</style>
      <div class="section-top-bar">
        <div>
          <h2>Cover Laporan Bulanan</h2>
          <p class="card-sub">Bulan pakai tombol navigasi • Tahun otomatis (${window.DataStore.currentYear}) • Tahun Pelajaran manual</p>
        </div>
        <div class="btn-group">
          <button type="button" class="btn-primary admin-only" onclick="window.ViewsCover.openEditModal()">
            <i data-lucide="pencil"></i><span>Edit Cover</span>
          </button>
          <button type="button" class="btn-pdf" onclick="window.ViewsCover.printPDF()">
            <i data-lucide="printer"></i><span>Cetak PDF A4</span>
          </button>
        </div>
      </div>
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
