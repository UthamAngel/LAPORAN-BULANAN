// ============================================================================
// KATEGORI: PENGANTAR LAPORAN BULANAN (Pratinjau Live, Edit Modal, & Cetak PDF A4)
// Aturan sama dengan Cover:
// - Bulan: diubah menggunakan tombol navigasi (‹ / ›)
// - Tahun: terbaca otomatis dari periode aktif
// - Tahun Pelajaran: diisi secara manual & tersimpan
// - Kanan & kiri kop menggunakan logo 2.jpg (kiri) & logo.jpg (kanan)
// ============================================================================

window.ViewsPengantar = {
  storageKey: "lbs_pengantar_data_v1",
  draftMonthIndex: 0,

  defaultTahunPelajaran(year, month) {
    const y = Number(year) || new Date().getFullYear();
    const m = Number(month) || 7;
    return m >= 7 ? `${y} / ${y + 1}` : `${y - 1} / ${y}`;
  },

  lastDayOfMonth(year, monthIdx) {
    return new Date(Number(year), Number(monthIdx) + 1, 0).getDate();
  },

  getDefaults() {
    const y = window.DataStore.currentYear;
    const m = window.DataStore.currentMonth;
    const mIdx = Math.max(0, Math.min(11, m - 1));
    const snap = window.DataStore.getCurrent();
    const g = (snap && snap.general) || {};
    const desa = (g.identitasSekolah?.desa || "Lena").trim() || "Lena";
    const kepsekNama = (g.kepalaSekolah?.nama || "MANSUR LETETUNY, S.Pd., Gr.").trim();
    const kepsekNip = (g.kepalaSekolah?.nip || "19910412 2002321 1 021").trim();

    return {
      line1: "PEMERINTAH KABUPATEN BURU SELATAN",
      line2: "DINAS PENDIDIKAN",
      line3: "SMP. NEGERI 07 WAESAMA",
      alamat: "Alamat : Jalan Pattimura - Lena",
      nomorSurat: `421.3/19/SMPN 07 Wsm/${y}`,
      lampiran: "1 ( Satu ) Jepitan",
      perihal: "Laporan Bulanan",
      tujuan1: "Kepala Dinas Pendidikan",
      tujuan2: "c.q Bidang Pendidikan Sekolah Menengah Pertama (SMP)",
      tujuan3: "Kabupaten Buru Selatan",
      tujuanKota: "Namrole",
      monthIndex: mIdx,
      tahunText: String(y),
      tahunPelajaran: this.defaultTahunPelajaran(y, m),
      desa,
      tanggalTtd: "",
      kepsekNama,
      kepsekNip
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
        return {
          ...def,
          ...saved,
          monthIndex: mIdx,
          tahunText: String(window.DataStore.currentYear), // selalu otomatis dari periode aktif
          tahunPelajaran: (saved.tahunPelajaran && String(saved.tahunPelajaran).trim()) ? String(saved.tahunPelajaran).trim() : def.tahunPelajaran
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

  buildMarkup(cfg, logoLeftUrl, logoRightUrl, sigDateStr) {
    const mName = window.CONSTANTS.MONTHS[cfg.monthIndex] || "Januari";
    return `
      <div class="pg-sheet">
        <div class="pg-kop">
          <img class="pg-logo-left" src="${logoLeftUrl}" alt="Tut Wuri Handayani" onerror="this.style.display='none'">
          <div class="pg-kop-text">
            <div class="pg-l1">${window.Utils.esc(cfg.line1)}</div>
            <div class="pg-l2">${window.Utils.esc(cfg.line2)}</div>
            <div class="pg-l3">${window.Utils.esc(cfg.line3)}</div>
            <div class="pg-l4">${window.Utils.esc(cfg.alamat)}</div>
          </div>
        </div>
        <div class="pg-double-rule"></div>

        <table class="pg-meta-table">
          <tr><td class="pg-mk">Nomor Surat</td><td class="pg-meq">=</td><td>${window.Utils.esc(cfg.nomorSurat)}</td></tr>
          <tr><td class="pg-mk">Lampiran</td><td class="pg-meq">=</td><td>${window.Utils.esc(cfg.lampiran)}</td></tr>
          <tr><td class="pg-mk">Perihal</td><td class="pg-meq">=</td><td><em><strong>${window.Utils.esc(cfg.perihal)}</strong></em></td></tr>
        </table>

        <div class="pg-tujuan">
          <div class="pg-indent">Kepada Yth;</div>
          <div>${window.Utils.esc(cfg.tujuan1)}</div>
          ${(cfg.tujuan2 && cfg.tujuan2 !== "-") ? `<div>${window.Utils.esc(cfg.tujuan2)}</div>` : ""}
          <div>${window.Utils.esc(cfg.tujuan3)}</div>
          <div>di.</div>
          <div class="pg-indent" style="text-decoration:underline;">${window.Utils.esc(cfg.tujuanKota)}</div>
        </div>

        <div class="pg-body">
          <p>Bersama ini kami sampaikan Laporan Bulanan, Bulan <strong>${window.Utils.esc(mName)}</strong> &nbsp;Tahun Pelajaran <strong>${window.Utils.esc(cfg.tahunPelajaran)}</strong></p>
          <p>Demikian Laporan Bulanan ini dibuat, atas perhatiannya diucapkan terima kasih.</p>
        </div>

        <div class="pg-sig-wrap">
          <div class="pg-sig-box">
            <div>${window.Utils.esc(cfg.desa)}, <span id="pgSigDateText">${window.Utils.esc(sigDateStr)}</span></div>
            <div class="pg-sig-role">KEPALA SEKOLAH</div>
            <div class="pg-sig-space"></div>
            <div class="pg-sig-name">${window.Utils.esc(cfg.kepsekNama)}</div>
            <div>NIP. ${window.Utils.esc(cfg.kepsekNip)}</div>
          </div>
        </div>
      </div>`;
  },

  getStyles(forPrint = false) {
    return `
      .pg-sheet {
        background: #ffffff;
        color: #000000;
        font-family: "Times New Roman", Times, serif;
        padding: ${forPrint ? "8px 18px 18px 18px" : "26px 34px 30px 34px"};
        font-size: ${forPrint ? "12pt" : "11.5pt"};
        line-height: 1.45;
        box-sizing: border-box;
        width: 100%;
      }
      .pg-kop {
        position: relative;
        text-align: center;
        padding: 4px 92px;
        min-height: 82px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .pg-logo-left, .pg-logo-right {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: ${forPrint ? "74px" : "68px"};
        height: ${forPrint ? "74px" : "68px"};
        object-fit: contain;
      }
      .pg-logo-left { left: 4px; }
      .pg-logo-right { right: 4px; }
      .pg-kop-text { line-height: 1.18; }
      .pg-l1 { font-size: ${forPrint ? "16pt" : "14.5pt"}; font-weight: 900; letter-spacing: 0.6px; }
      .pg-l2 { font-size: ${forPrint ? "17pt" : "15.5pt"}; font-weight: 900; letter-spacing: 0.6px; }
      .pg-l3 { font-size: ${forPrint ? "18pt" : "16.5pt"}; font-weight: 900; letter-spacing: 0.6px; }
      .pg-l4 { font-size: ${forPrint ? "11.5pt" : "11pt"}; font-weight: 600; margin-top: 2px; }
      .pg-double-rule {
        width: 100%;
        border-top: 4px solid #000000;
        border-bottom: 1.5px solid #000000;
        height: 4px;
        margin: 8px 0 22px 0;
      }
      .pg-meta-table {
        border-collapse: collapse;
        margin: 0 0 20px 18px;
        font-size: ${forPrint ? "12pt" : "11.5pt"};
      }
      .pg-meta-table td {
        border: none;
        padding: 2px 6px 2px 0;
        vertical-align: top;
      }
      .pg-mk { width: 118px; }
      .pg-meq { width: 18px; text-align: center; }
      .pg-tujuan {
        margin: 10px 0 26px 140px;
        line-height: 1.45;
      }
      .pg-indent { padding-left: 28px; }
      .pg-body {
        margin: 0 18px 28px 18px;
        line-height: 1.7;
      }
      .pg-body p { margin: 0 0 14px 0; }
      .pg-sig-wrap {
        display: flex;
        justify-content: flex-end;
        margin-top: 26px;
        padding-right: 18px;
        page-break-inside: avoid;
      }
      .pg-sig-box {
        width: 290px;
        text-align: left;
        line-height: 1.45;
      }
      .pg-sig-role { font-weight: 900; margin-top: 12px; letter-spacing: 0.4px; }
      .pg-sig-space { height: 64px; }
      .pg-sig-name { font-weight: 900; text-decoration: underline; }
      .pg-month-nav {
        display: flex; align-items: center; gap: 8px;
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.18);
        border-radius: 10px; padding: 4px 6px;
      }
      .pg-month-nav-btn {
        width: 34px; height: 34px; border-radius: 8px;
        border: 1px solid rgba(255,255,255,0.22);
        background: rgba(255,255,255,0.1); color: #f8fafc;
        font-size: 1.15rem; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .pg-month-nav-btn:hover { background: rgba(255, 44, 223, 0.35); border-color: rgba(255, 44, 223, 0.7); }
      .pg-month-display {
        flex: 1; text-align: center; font-weight: 700;
        font-size: 0.94rem; color: #f8fafc;
      }
      @media (max-width: 680px) {
        .pg-sheet { padding: 16px 14px; font-size: 10pt; }
        .pg-kop { padding: 4px 56px; min-height: 62px; }
        .pg-logo-left, .pg-logo-right { width: 46px; height: 46px; }
        .pg-l1, .pg-l2, .pg-l3 { font-size: 11pt; }
        .pg-tujuan { margin-left: 24px; }
        .pg-sig-box { width: 220px; }
      }
    `;
  },

  stepMonth(delta) {
    this.draftMonthIndex = (this.draftMonthIndex + delta + 12) % 12;
    const mName = window.CONSTANTS.MONTHS[this.draftMonthIndex] || "Januari";
    const disp = document.getElementById("pgMonthDisplay");
    const hid = document.getElementById("pgMonthIndexInput");
    if (disp) disp.textContent = mName;
    if (hid) hid.value = String(this.draftMonthIndex);
  },

  openEditModal() {
    if (!window.AdminAuth.requireAdmin("mengedit Pengantar Laporan Bulanan")) return;
    const cfg = this.loadConfig();
    this.draftMonthIndex = cfg.monthIndex;
    const mName = window.CONSTANTS.MONTHS[cfg.monthIndex] || "Januari";

    const bodyHtml = `
      <form id="pgEditForm" class="form-grid">
        <div class="form-group full-span"><label>Baris 1 (Pemerintah Daerah)</label><input name="line1" value="${window.Utils.esc(cfg.line1)}"></div>
        <div class="form-group full-span"><label>Baris 2 (Instansi)</label><input name="line2" value="${window.Utils.esc(cfg.line2)}"></div>
        <div class="form-group full-span"><label>Baris 3 (Nama Sekolah)</label><input name="line3" value="${window.Utils.esc(cfg.line3)}"></div>
        <div class="form-group full-span"><label>Alamat Sekolah</label><input name="alamat" value="${window.Utils.esc(cfg.alamat)}"></div>

        <div class="form-group full-span"><label>Nomor Surat</label><input name="nomorSurat" value="${window.Utils.esc(cfg.nomorSurat)}"></div>
        <div class="form-group"><label>Lampiran</label><input name="lampiran" value="${window.Utils.esc(cfg.lampiran)}"></div>
        <div class="form-group"><label>Perihal</label><input name="perihal" value="${window.Utils.esc(cfg.perihal)}"></div>

        <div class="form-group">
          <label>Tujuan Baris 1 (Pilihan)</label>
          <select name="tujuan1">
            <option value="Kepala Dinas Pendidikan" ${cfg.tujuan1 === "Kepala Dinas Pendidikan" ? "selected" : ""}>Kepala Dinas Pendidikan</option>
            <option value="Koordinator Wilayah" ${cfg.tujuan1 === "Koordinator Wilayah" ? "selected" : ""}>Koordinator Wilayah</option>
          </select>
        </div>
        <div class="form-group">
          <label>Tujuan Baris 2 (Pilihan)</label>
          <select name="tujuan2">
            <option value="c.q Bidang Pendidikan Sekolah Menengah Pertama (SMP)" ${cfg.tujuan2 === "c.q Bidang Pendidikan Sekolah Menengah Pertama (SMP)" ? "selected" : ""}>c.q Bidang Pendidikan Sekolah Menengah Pertama (SMP)</option>
            <option value="-" ${cfg.tujuan2 === "-" ? "selected" : ""}>-</option>
          </select>
        </div>
        <div class="form-group"><label>Tujuan Baris 3 (Manual)</label><input name="tujuan3" value="${window.Utils.esc(cfg.tujuan3)}" placeholder="Mis. Kabupaten Buru Selatan"></div>
        <div class="form-group"><label>Kota Tujuan di. (Manual)</label><input name="tujuanKota" value="${window.Utils.esc(cfg.tujuanKota)}" placeholder="Mis. Namrole"></div>

        <div class="form-group">
          <label>Bulan (Tombol Navigasi)</label>
          <div class="pg-month-nav">
            <button type="button" class="pg-month-nav-btn" onclick="window.ViewsPengantar.stepMonth(-1)" title="Bulan Sebelumnya">&lsaquo;</button>
            <span id="pgMonthDisplay" class="pg-month-display">${window.Utils.esc(mName)}</span>
            <button type="button" class="pg-month-nav-btn" onclick="window.ViewsPengantar.stepMonth(1)" title="Bulan Berikutnya">&rsaquo;</button>
          </div>
          <input type="hidden" id="pgMonthIndexInput" name="monthIndex" value="${cfg.monthIndex}">
        </div>

        <div class="form-group">
          <label>Tahun (Otomatis)</label>
          <input value="${window.Utils.esc(String(window.DataStore.currentYear))}" readonly style="opacity:0.75;cursor:not-allowed;">
        </div>

        <div class="form-group"><label>Tahun Pelajaran (Manual)</label><input name="tahunPelajaran" value="${window.Utils.esc(cfg.tahunPelajaran)}" placeholder="2025 / 2026"></div>
        <div class="form-group"><label>Desa / Tempat TTD</label><input name="desa" value="${window.Utils.esc(cfg.desa)}"></div>
        <div class="form-group"><label>Tanggal TTD (Manual)</label><input name="tanggalTtd" value="${window.Utils.esc(cfg.tanggalTtd || "")}" placeholder="Kosongkan / isi mis. 28"></div>
        <div class="form-group"><label>Nama Kepala Sekolah</label><input name="kepsekNama" value="${window.Utils.esc(cfg.kepsekNama)}"></div>
        <div class="form-group"><label>NIP Kepala Sekolah</label><input name="kepsekNip" value="${window.Utils.esc(cfg.kepsekNip)}"></div>

        <div class="form-group full-span btn-group" style="margin-top:8px;">
          <button type="submit" class="btn-primary"><i data-lucide="save"></i><span>Simpan Pengantar</span></button>
          <button type="button" class="btn-secondary" onclick="window.ViewsPengantar.resetDefault()"><span>Reset Default</span></button>
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()"><span>Batal</span></button>
        </div>
      </form>
    `;
    window.UI.openModal("Edit Pengantar Laporan Bulanan", bodyHtml, true);
    if (window.lucide) window.lucide.createIcons();

    const form = document.getElementById("pgEditForm");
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
          nomorSurat: String(fd.get("nomorSurat") || "").trim() || def.nomorSurat,
          lampiran: String(fd.get("lampiran") || "").trim() || def.lampiran,
          perihal: String(fd.get("perihal") || "").trim() || def.perihal,
          tujuan1: String(fd.get("tujuan1") || "").trim() || def.tujuan1,
          tujuan2: String(fd.get("tujuan2") || "").trim() || def.tujuan2,
          tujuan3: String(fd.get("tujuan3") || "").trim() || def.tujuan3,
          tujuanKota: String(fd.get("tujuanKota") || "").trim() || def.tujuanKota,
          monthIndex: mIdx,
          tahunText: String(window.DataStore.currentYear),
          tahunPelajaran: String(fd.get("tahunPelajaran") || "").trim() || def.tahunPelajaran,
          desa: String(fd.get("desa") || "").trim() || def.desa,
          tanggalTtd: String(fd.get("tanggalTtd") || "").trim(),
          kepsekNama: String(fd.get("kepsekNama") || "").trim() || def.kepsekNama,
          kepsekNip: String(fd.get("kepsekNip") || "").trim() || def.kepsekNip
        };
        this.saveConfig(newCfg);
        window.UI.closeModal();
        window.UI.toast("Pengantar Laporan Bulanan berhasil disimpan.", "success");
        const view = document.getElementById("mainView");
        if (view) this.render(view);
      });
    }
  },

  resetDefault() {
    if (!window.AdminAuth.requireAdmin("mereset Pengantar Laporan Bulanan")) return;
    if (!confirm("Kembalikan teks Pengantar ke format awal sekolah?")) return;
    try { localStorage.removeItem(this.storageKey); } catch (e) {}
    if (window.UI && window.UI.closeModal) window.UI.closeModal();
    window.UI.toast("Pengantar dikembalikan ke format awal.", "info");
    const view = document.getElementById("mainView");
    if (view) this.render(view);
  },

  render(container) {
    const cfg = this.loadConfig();
    let logoLeftUrl = "2.jpg";
    let logoRightUrl = "logo.jpg";
    try { logoLeftUrl = new URL("2.jpg", window.location.href).href; } catch (e) {}
    try { logoRightUrl = new URL("logo.jpg", window.location.href).href; } catch (e) {}
    const tglStr = (cfg.tanggalTtd && String(cfg.tanggalTtd).trim()) ? String(cfg.tanggalTtd).trim() : ".......";
    const sigDateStr = `${tglStr} ${window.CONSTANTS.MONTHS[cfg.monthIndex]} ${window.DataStore.currentYear}`;

    container.innerHTML = `
      <style>${this.getStyles(false)}</style>
      <div class="section-top-bar">
        <div>
          <h2>Pengantar Laporan Bulanan</h2>
          <p class="card-sub">Bulan pakai tombol navigasi • Tahun otomatis (${window.DataStore.currentYear}) • Tahun Pelajaran manual</p>
        </div>
        <div class="btn-group">
          <button type="button" class="btn-primary admin-only" onclick="window.ViewsPengantar.openEditModal()">
            <i data-lucide="pencil"></i><span>Edit Pengantar</span>
          </button>
          <button type="button" class="btn-pdf" onclick="window.ViewsPengantar.printPDF()">
            <i data-lucide="printer"></i><span>Cetak PDF A4</span>
          </button>
        </div>
      </div>
      <div class="glass-card" style="padding:18px;max-width:980px;margin:0 auto;">
        ${this.buildMarkup(cfg, logoLeftUrl, logoRightUrl, sigDateStr)}
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    if (window.AdminAuth) window.AdminAuth.updateUI();
  },

  printPDF() {
    const cfg = this.loadConfig();
    let logoLeftUrl = "2.jpg";
    let logoRightUrl = "logo.jpg";
    try { logoLeftUrl = new URL("2.jpg", window.location.href).href; } catch (e) {}
    try { logoRightUrl = new URL("logo.jpg", window.location.href).href; } catch (e) {}

    const defYear = Number(window.DataStore.currentYear) || new Date().getFullYear();
    const defMonth = cfg.monthIndex + 1;
    const manualDay = (cfg.tanggalTtd && String(cfg.tanggalTtd).trim()) ? String(cfg.tanggalTtd).trim() : "";
    const sigDateStr = `${manualDay || "......."} ${window.CONSTANTS.MONTHS[defMonth - 1]} ${defYear}`;

    const dayOptions = [`<option value="" ${manualDay === "" ? "selected" : ""}>(Kosong)</option>`].concat(
      Array.from({ length: 31 }, (_, i) => i + 1).map((d) => `<option value="${d}" ${String(d) === manualDay ? "selected" : ""}>${d}</option>`)
    ).join("");
    const monthOptions = window.CONSTANTS.MONTHS.map((mn, i) => `<option value="${i + 1}" ${(i + 1) === defMonth ? "selected" : ""}>${mn}</option>`).join("");
    const yearOptions = Array.from({ length: 11 }, (_, i) => defYear - 5 + i).map((yr) => `<option value="${yr}" ${yr === defYear ? "selected" : ""}>${yr}</option>`).join("");

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>Pengantar Laporan Bulanan - ${window.Utils.esc(window.CONSTANTS.MONTHS[cfg.monthIndex])} ${defYear}</title>
<style id="pgOrientStyle">
  @page { size: A4 landscape; margin: 12mm; }
</style>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 58px 20px 24px 20px; background: #e2e8f0; font-family: "Times New Roman", Times, serif; }
  .paper { background: #fff; margin: 0 auto; padding: 12mm; width: 297mm; max-width: 100%; box-shadow: 0 8px 30px rgba(0,0,0,0.18); }
  body.mode-portrait .paper { width: 210mm; }
  .print-toolbar {
    position: fixed; top: 0; left: 0; right: 0; background: rgba(15,23,42,0.96);
    padding: 10px 18px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
    z-index: 999; font-family: "Segoe UI", Arial, sans-serif;
  }
  .tb-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .tb-label { color: #cbd5e1; font-size: 12px; font-weight: 600; }
  .tb-btn {
    background: #334155; color: #f8fafc; border: 1px solid rgba(255,255,255,0.2);
    padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; cursor: pointer;
  }
  .tb-btn.active { background: #0ea5e9; border-color: #38bdf8; }
  .tb-btn.print-main { background: linear-gradient(135deg, #FF2CDF, #0014FF); border: none; padding: 7px 16px; }
  .tb-sel {
    padding: 5px 8px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.28);
    background: #1e293b; color: #f8fafc; font-size: 12px; cursor: pointer;
  }
  ${this.getStyles(true)}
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
      <span class="tb-label">Orientasi:</span>
      <button type="button" id="btnL" class="tb-btn active" onclick="setOri('landscape')">A4 Landscape</button>
      <button type="button" id="btnP" class="tb-btn" onclick="setOri('portrait')">A4 Portrait</button>
    </div>
    <div class="tb-group">
      <span class="tb-label">Tanggal &amp; Bulan TTD:</span>
      <select id="pgSigD" class="tb-sel" onchange="applyPgDate()">${dayOptions}</select>
      <select id="pgSigM" class="tb-sel" onchange="applyPgDate()">${monthOptions}</select>
      <select id="pgSigY" class="tb-sel" onchange="applyPgDate()">${yearOptions}</select>
    </div>
    <div class="tb-group">
      <button type="button" class="tb-btn print-main" onclick="window.print()">Cetak / Simpan PDF</button>
      <button type="button" class="tb-btn" onclick="window.close()">Tutup</button>
    </div>
  </div>
  <div class="paper">
    ${this.buildMarkup(cfg, logoLeftUrl, logoRightUrl, sigDateStr)}
  </div>
  <script>
    var ID_MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
    function setOri(mode) {
      var st = document.getElementById("pgOrientStyle");
      var bL = document.getElementById("btnL");
      var bP = document.getElementById("btnP");
      if (mode === "portrait") {
        st.innerHTML = "@page { size: A4 portrait; margin: 12mm; }";
        document.body.className = "mode-portrait";
        bP.classList.add("active"); bL.classList.remove("active");
      } else {
        st.innerHTML = "@page { size: A4 landscape; margin: 12mm; }";
        document.body.className = "mode-landscape";
        bL.classList.add("active"); bP.classList.remove("active");
      }
    }
    function applyPgDate() {
      var d = document.getElementById("pgSigD").value;
      var m = parseInt(document.getElementById("pgSigM").value, 10) || 1;
      var y = document.getElementById("pgSigY").value;
      var el = document.getElementById("pgSigDateText");
      if (el) el.textContent = (d ? d + " " : "....... ") + ID_MONTHS[m - 1] + " " + y;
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
