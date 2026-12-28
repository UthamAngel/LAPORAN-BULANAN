// ============================================================================
// MODUL TAMBAH DATA MASSAL & IMPORT EXCEL IDENTITAS OTOMATIS
// Mendukung Identitas Guru, Tenaga Kependidikan, dan Siswa
// ============================================================================

window.ImportBulk = {
  state: {
    type: "teachers", // "teachers" | "staff" | "students"
    headers: [],
    rawRows: [],
    mapping: {},
    sheetNames: [],
    workbook: null
  },

  // Definisi skema kolom & alias untuk auto-mapping pintar dari file Excel
  SCHEMAS: {
    teachers: {
      label: "Guru",
      fields: [
        { k: "nama", label: "Nama Lengkap", required: true, aliases: ["nama lengkap", "nama guru", "nama", "nama gtk"] },
        { k: "nip", label: "NIP", aliases: ["nip", "no nip"] },
        { k: "nuptk", label: "NUPTK", aliases: ["nuptk", "no nuptk"] },
        { k: "jk", label: "Jenis Kelamin (L/P)", aliases: ["l/p", "jk", "jenis kelamin", "kelamin", "gender"] },
        { k: "tempatLahir", label: "Tempat Lahir", aliases: ["tempat lahir", "tmp lahir", "tmpt lahir"] },
        { k: "tglLahir", label: "Tanggal Lahir", aliases: ["tanggal lahir", "tgl lahir", "tgl. lahir", "dob"] },
        { k: "agama", label: "Agama", aliases: ["agama", "religi"] },
        { k: "pangkat", label: "Pangkat", aliases: ["pangkat"] },
        { k: "golongan", label: "Golongan Ruang", aliases: ["golongan ruang", "golongan", "gol/ruang", "gol"] },
        { k: "status", label: "Status (PNS/PPPK/Honor)", aliases: ["status", "status kepegawaian", "status guru"] },
        { k: "pendidikan", label: "Pendidikan Terakhir", aliases: ["pendidikan terakhir", "pendidikan", "pend terakhir", "pend"] },
        { k: "tahunLulus", label: "Tahun Lulus", aliases: ["tahun lulus", "thn lulus", "lulus"] },
        { k: "sekolahTerakhir", label: "Nama Sekolah Terakhir", aliases: ["nama sekolah terakhir", "sekolah terakhir", "universitas", "instansi lulus"] },
        { k: "mapel", label: "Mata Pelajaran", aliases: ["mata pelajaran", "mapel", "bidang studi"] },
        { k: "jabatan", label: "Jabatan", aliases: ["jabatan", "tugas tambahan"] },
        { k: "sertifikasi", label: "Sertifikasi (Sudah/Belum)", aliases: ["sertifikasi", "status sertifikasi", "serdik"] }
      ]
    },
    staff: {
      label: "Tenaga Kependidikan",
      fields: [
        { k: "nama", label: "Nama Lengkap", required: true, aliases: ["nama lengkap", "nama tendik", "nama", "nama gtk"] },
        { k: "nip", label: "NIP", aliases: ["nip", "no nip"] },
        { k: "nuptk", label: "NUPTK", aliases: ["nuptk", "no nuptk"] },
        { k: "jk", label: "Jenis Kelamin (L/P)", aliases: ["l/p", "jk", "jenis kelamin", "kelamin"] },
        { k: "tempatLahir", label: "Tempat Lahir", aliases: ["tempat lahir", "tmp lahir"] },
        { k: "tglLahir", label: "Tanggal Lahir", aliases: ["tanggal lahir", "tgl lahir", "tgl. lahir"] },
        { k: "agama", label: "Agama", aliases: ["agama"] },
        { k: "pangkat", label: "Pangkat", aliases: ["pangkat"] },
        { k: "golongan", label: "Golongan Ruang", aliases: ["golongan ruang", "golongan", "gol/ruang", "gol"] },
        { k: "status", label: "Status (PNS/PPPK/Honor)", aliases: ["status", "status kepegawaian"] },
        { k: "pendidikan", label: "Pendidikan Terakhir", aliases: ["pendidikan terakhir", "pendidikan", "pend"] },
        { k: "tahunLulus", label: "Tahun Lulus", aliases: ["tahun lulus", "thn lulus"] },
        { k: "sekolahTerakhir", label: "Nama Sekolah Terakhir", aliases: ["nama sekolah terakhir", "sekolah terakhir"] },
        { k: "jabatan", label: "Jabatan", aliases: ["jabatan", "tugas"] }
      ]
    },
    students: {
      label: "Siswa",
      fields: [
        { k: "nama", label: "Nama Siswa", required: true, aliases: ["nama siswa", "nama lengkap", "nama peserta didik", "nama"] },
        { k: "nis", label: "NIS", aliases: ["nis", "no induk", "nomor induk"] },
        { k: "nisn", label: "NISN", aliases: ["nisn"] },
        { k: "kelas", label: "Kelas", aliases: ["kelas", "rombel", "kls"] },
        { k: "jk", label: "Jenis Kelamin (L/P)", aliases: ["l/p", "jk", "jenis kelamin", "kelamin"] },
        { k: "tempatLahir", label: "Tempat Lahir", aliases: ["tempat lahir", "tmp lahir"] },
        { k: "tglLahir", label: "Tanggal Lahir", aliases: ["tanggal lahir", "tgl lahir", "tgl. lahir"] },
        { k: "agama", label: "Agama", aliases: ["agama"] },
        { k: "sekolahAsal", label: "Sekolah Asal", aliases: ["sekolah asal", "asal sekolah", "sd asal"] },
        { k: "ayah_nama", label: "Nama Ayah", aliases: ["nama ayah", "ayah"] },
        { k: "ayah_tahunLahir", label: "Tahun Lahir Ayah", aliases: ["tahun lahir ayah", "thn lahir ayah"] },
        { k: "ayah_pendidikan", label: "Pendidikan Ayah", aliases: ["pendidikan ayah", "pend. ayah", "pend ayah"] },
        { k: "ayah_pekerjaan", label: "Pekerjaan Ayah", aliases: ["pekerjaan ayah", "kerja ayah"] },
        { k: "ayah_penghasilan", label: "Penghasilan Ayah", aliases: ["penghasilan ayah", "gaji ayah"] },
        { k: "ibu_nama", label: "Nama Ibu", aliases: ["nama ibu", "ibu"] },
        { k: "ibu_tahunLahir", label: "Tahun Lahir Ibu", aliases: ["tahun lahir ibu", "thn lahir ibu"] },
        { k: "ibu_pendidikan", label: "Pendidikan Ibu", aliases: ["pendidikan ibu", "pend. ibu", "pend ibu"] },
        { k: "ibu_pekerjaan", label: "Pekerjaan Ibu", aliases: ["pekerjaan ibu", "kerja ibu"] },
        { k: "ibu_penghasilan", label: "Penghasilan Ibu", aliases: ["penghasilan ibu", "gaji ibu"] }
      ]
    }
  },

  norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9/ ]+/g, " ").replace(/\s+/g, " ").trim();
  },

  // Hanya anggap NIP/NISN valid jika memiliki minimal 6 digit angka (agar "-", "0", dsb tidak dianggap sama!)
  isRealId(v) {
    const digits = String(v || "").replace(/\D/g, "");
    return digits.length >= 6;
  },

  cleanId(v) {
    return String(v || "").replace(/\D/g, "");
  },

  normalizeGender(v) {
    const s = this.norm(v);
    if (!s) return "L";
    if (s === "p" || s === "pr" || s === "f" || s.startsWith("perem") || s.includes("wanita") || s.includes("cewek")) return "P";
    if (s === "l" || s === "lk" || s === "m" || s.startsWith("laki") || s.includes("pria")) return "L";
    if (s.startsWith("p")) return "P";
    return "L";
  },

  normalizeClass(v) {
    let s = String(v || "").toUpperCase().replace(/\s+/g, "").replace(/_/g, ".");
    if (/^(VII|VIII|IX)[AB]$/.test(s)) {
      s = s.slice(0, -1) + "." + s.slice(-1);
    }
    if (window.CONSTANTS.CLASSES.includes(s)) return s;
    return "VII.A";
  },

  normalizeStatus(v) {
    const s = this.norm(v);
    if (s.includes("pppk") || s.includes("p3k")) return "PPPK";
    if (s.includes("pns") || s.includes("asn")) return "PNS";
    return "Honor Sekolah";
  },

  normalizeDate(v) {
    if (v === null || v === undefined || v === "") return "";
    // Excel serial number
    if (typeof v === "number" && v > 10000 && v < 80000) {
      const utc = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86400000);
      return utc.toISOString().slice(0, 10);
    }
    const str = String(v).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    // DD/MM/YYYY or DD-MM-YYYY
    const m = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (m) {
      const dd = m[1].padStart(2, "0");
      const mm = m[2].padStart(2, "0");
      return `${m[3]}-${mm}-${dd}`;
    }
    const d = new Date(str);
    if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    return "";
  },

  // ========================== UNDUH TEMPLATE EXCEL ==========================
  downloadTemplate(type) {
    if (typeof XLSX === "undefined") {
      window.UI.toast("Pustaka Excel belum termuat.", "error");
      return;
    }
    const schema = this.SCHEMAS[type];
    const headers = schema.fields.map((f) => f.label);
    const sample = type === "students"
      ? ["Contoh Nama Siswa", "1234", "0099887766", "VII.A", "L", "Lena", "2013-05-14", "Islam", "SDN 1 Waesama", "Nama Ayah", "1985", "SMA", "Petani", "Rp 1.000.001 - Rp 2.000.000", "Nama Ibu", "1988", "SMA", "Lainnya", "Tidak Berpenghasilan"]
      : type === "teachers"
      ? ["Contoh Nama Guru, S.Pd", "198501012010011001", "1234567890123456", "L", "Ambon", "1985-01-01", "Islam", "Penata Muda Tk.I", "III.b", "PNS", "S1", "2008", "UNPATTI", "Matematika", "Guru Mapel", "Sudah"]
      : ["Contoh Nama Tendik", "199002022015011002", "2345678901234567", "P", "Lena", "1990-02-02", "Islam", "-", "Tanpa Golongan", "Honor Sekolah", "SMA", "2009", "SMA N 1 Waesama", "Petugas TU"];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers, sample]);
    ws["!cols"] = headers.map((h) => ({ wch: Math.max(16, h.length + 4) }));
    XLSX.utils.book_append_sheet(wb, ws, `Template ${schema.label}`);
    XLSX.writeFile(wb, `Template_Import_${schema.label.replace(/\s+/g, "_")}.xlsx`);
    window.UI.toast(`Template Excel ${schema.label} berhasil diunduh.`, "success");
  },

  // ========================== IMPORT EXCEL MODAL ==========================
  openImportModal(type) {
    if (!window.AdminAuth.requireAdmin(`mengimport data ${this.SCHEMAS[type].label}`)) return;
    this.state = { type, headers: [], rawRows: [], mapping: {}, sheetNames: [], workbook: null };
    const label = this.SCHEMAS[type].label;

    const body = `
      <div class="import-container">
        <div class="import-top-actions">
          <div>
            <p class="card-sub">Unggah file <strong>.xlsx, .xls, atau .csv</strong>. Sistem akan otomatis membaca baris header dan mencocokkan kolom ke formulir <strong>${label}</strong>.</p>
          </div>
          <button type="button" class="btn-secondary btn-sm" onclick="window.ImportBulk.downloadTemplate('${type}')">
            <i data-lucide="download"></i><span>Unduh Template</span>
          </button>
        </div>

        <label class="file-drop-zone" for="excelImportFile">
          <i data-lucide="file-spreadsheet"></i>
          <span>Klik untuk memilih file Excel / CSV</span>
          <small id="selectedFileName">Format: .xlsx, .xls, .csv</small>
          <input type="file" id="excelImportFile" accept=".xlsx,.xls,.csv" style="display:none" onchange="window.ImportBulk.handleFile(this.files[0])">
        </label>

        <div id="importSheetRow" class="form-group mt-12" style="display:none;">
          <label>Pilih Sheet Excel</label>
          <select id="importSheetSelect" onchange="window.ImportBulk.parseSheet(this.value)"></select>
        </div>

        <div id="importMappingArea" style="display:none;"></div>
        <div id="importPreviewArea" style="display:none;"></div>

        <div class="form-actions mt-12">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="button" id="btnConfirmImport" class="btn-primary" disabled onclick="window.ImportBulk.commitImport()">
            <i data-lucide="upload-cloud"></i><span>Import ke Website</span>
          </button>
        </div>
      </div>
    `;
    window.UI.openModal(`Import Excel Identitas ${label}`, body, true);
  },

  handleFile(file) {
    if (!file) return;
    if (typeof XLSX === "undefined") {
      window.UI.toast("Pustaka Excel belum termuat.", "error");
      return;
    }
    const fnEl = document.getElementById("selectedFileName");
    if (fnEl) fnEl.textContent = `File dipilih: ${file.name}`;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: "array", cellDates: false });
        this.state.workbook = wb;
        this.state.sheetNames = wb.SheetNames || [];

        const sheetRow = document.getElementById("importSheetRow");
        const sheetSel = document.getElementById("importSheetSelect");
        if (this.state.sheetNames.length > 1) {
          sheetRow.style.display = "flex";
          sheetSel.innerHTML = this.state.sheetNames.map((n) => `<option value="${window.Utils.esc(n)}">${window.Utils.esc(n)}</option>`).join("");
        } else {
          sheetRow.style.display = "none";
        }
        this.parseSheet(this.state.sheetNames[0]);
      } catch (err) {
        window.UI.toast("File Excel gagal dibaca: " + err.message, "error");
      }
    };
    reader.readAsArrayBuffer(file);
  },

  // Deteksi otomatis baris header meskipun ada kop surat di atas
  detectHeaderRow(aoa) {
    let bestIdx = 0;
    let bestScore = -1;
    const allAliases = this.SCHEMAS[this.state.type].fields.flatMap((f) => f.aliases);

    const limit = Math.min(20, aoa.length);
    for (let i = 0; i < limit; i++) {
      const row = aoa[i] || [];
      let score = 0;
      row.forEach((cell) => {
        const c = this.norm(cell);
        if (!c) return;
        if (allAliases.some((a) => c === a || (c.length >= 3 && c.includes(a)))) score += 2;
        else if (c.length > 1 && c.length < 30) score += 0.2;
      });
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    return bestIdx;
  },

  parseSheet(sheetName) {
    const ws = this.state.workbook.Sheets[sheetName];
    const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
    if (!aoa.length) {
      window.UI.toast("Sheet Excel kosong.", "warning");
      return;
    }

    const headerIdx = this.detectHeaderRow(aoa);
    const headers = (aoa[headerIdx] || []).map((h, idx) => String(h || "").trim() || `Kolom ${idx + 1}`);
    const rawRows = aoa.slice(headerIdx + 1).filter((r) => r.some((cell) => String(cell || "").trim() !== ""));

    this.state.headers = headers;
    this.state.rawRows = rawRows;

    // Auto-mapping setiap field ke index kolom terbaik
    const mapping = {};
    const fields = this.SCHEMAS[this.state.type].fields;
    fields.forEach((f) => {
      let matchedCol = -1;
      for (const alias of f.aliases) {
        const exact = headers.findIndex((h) => this.norm(h) === alias);
        if (exact >= 0) { matchedCol = exact; break; }
      }
      if (matchedCol === -1) {
        for (const alias of f.aliases) {
          const partial = headers.findIndex((h) => alias.length >= 3 && this.norm(h).includes(alias));
          if (partial >= 0) { matchedCol = partial; break; }
        }
      }
      mapping[f.k] = matchedCol;
    });
    this.state.mapping = mapping;

    this.renderMappingAndPreview();
  },

  renderMappingAndPreview() {
    const mapArea = document.getElementById("importMappingArea");
    const prevArea = document.getElementById("importPreviewArea");
    const btn = document.getElementById("btnConfirmImport");
    const fields = this.SCHEMAS[this.state.type].fields;
    const headers = this.state.headers;

    mapArea.style.display = "block";
    prevArea.style.display = "block";
    btn.disabled = this.state.rawRows.length === 0;

    mapArea.innerHTML = `
      <div class="form-section-title mt-12">Pencocokan Kolom Otomatis (Bisa Disesuaikan)</div>
      <div class="mapping-grid">
        ${fields.map((f) => `
          <div class="map-item">
            <label>${f.label}${f.required ? " *" : ""}</label>
            <select onchange="window.ImportBulk.setMap('${f.k}', this.value)">
              <option value="-1">-- Abaikan --</option>
              ${headers.map((h, idx) => `<option value="${idx}" ${this.state.mapping[f.k] === idx ? "selected" : ""}>${window.Utils.esc(h)}</option>`).join("")}
            </select>
          </div>
        `).join("")}
      </div>
      <div class="form-group mt-12">
        <label>Mode Import Data</label>
        <select id="importModeSelect">
          <option value="upsert">Perbarui jika NIP/NISN valid atau Nama sama, tambahkan jika baru (Aman untuk NIP "-")</option>
          <option value="append">Selalu tambahkan sebagai data baru</option>
        </select>
      </div>
    `;

    this.updatePreviewTable();
    if (window.lucide) window.lucide.createIcons();
  },

  setMap(fieldKey, colIdx) {
    this.state.mapping[fieldKey] = Number(colIdx);
    this.updatePreviewTable();
  },

  rowToRecord(row) {
    const m = this.state.mapping;
    const val = (k) => (m[k] >= 0 ? String(row[m[k]] ?? "").trim() : "");
    const rawVal = (k) => (m[k] >= 0 ? row[m[k]] : "");
    const type = this.state.type;

    if (type === "teachers") {
      return {
        id: window.Utils.genId("guru"),
        nama: val("nama"),
        nip: val("nip"),
        nuptk: val("nuptk"),
        jk: this.normalizeGender(val("jk")),
        tempatLahir: val("tempatLahir"),
        tglLahir: this.normalizeDate(rawVal("tglLahir")),
        agama: window.CONSTANTS.RELIGIONS.find((r) => this.norm(r) === this.norm(val("agama"))) || "Islam",
        pangkat: val("pangkat"),
        golongan: window.CONSTANTS.GOLONGAN.find((g) => this.norm(g) === this.norm(val("golongan"))) || "Tanpa Golongan",
        status: this.normalizeStatus(val("status")),
        pendidikan: window.CONSTANTS.EDU_GTK.find((e) => this.norm(e) === this.norm(val("pendidikan"))) || "S1",
        tahunLulus: val("tahunLulus"),
        sekolahTerakhir: val("sekolahTerakhir"),
        mapel: val("mapel"),
        jabatan: this.norm(val("jabatan")).includes("kepala") ? "Kepala Sekolah" : "Guru Mapel",
        sertifikasi: this.norm(val("sertifikasi")).includes("sudah") ? "Sudah" : "Belum"
      };
    }

    if (type === "staff") {
      return {
        id: window.Utils.genId("tendik"),
        nama: val("nama"),
        nip: val("nip"),
        nuptk: val("nuptk"),
        jk: this.normalizeGender(val("jk")),
        tempatLahir: val("tempatLahir"),
        tglLahir: this.normalizeDate(rawVal("tglLahir")),
        agama: window.CONSTANTS.RELIGIONS.find((r) => this.norm(r) === this.norm(val("agama"))) || "Islam",
        pangkat: val("pangkat"),
        golongan: window.CONSTANTS.GOLONGAN.find((g) => this.norm(g) === this.norm(val("golongan"))) || "Tanpa Golongan",
        status: this.normalizeStatus(val("status")),
        pendidikan: window.CONSTANTS.EDU_GTK.find((e) => this.norm(e) === this.norm(val("pendidikan"))) || "SMA",
        tahunLulus: val("tahunLulus"),
        sekolahTerakhir: val("sekolahTerakhir"),
        jabatan: window.CONSTANTS.JABATAN_TENDIK.find((j) => this.norm(val("jabatan")).includes(this.norm(j).split(" ")[0])) || "Petugas TU"
      };
    }

    return {
      id: window.Utils.genId("siswa"),
      nama: val("nama"),
      nis: val("nis"),
      nisn: val("nisn"),
      kelas: this.normalizeClass(val("kelas")),
      jk: this.normalizeGender(val("jk")),
      tempatLahir: val("tempatLahir"),
      tglLahir: this.normalizeDate(rawVal("tglLahir")),
      agama: window.CONSTANTS.RELIGIONS.find((r) => this.norm(r) === this.norm(val("agama"))) || "Islam",
      sekolahAsal: val("sekolahAsal"),
      mutasiKeterangan: "",
      ayah: {
        nama: val("ayah_nama"),
        tahunLahir: val("ayah_tahunLahir"),
        pendidikan: val("ayah_pendidikan"),
        pekerjaan: val("ayah_pekerjaan"),
        penghasilan: val("ayah_penghasilan")
      },
      ibu: {
        nama: val("ibu_nama"),
        tahunLahir: val("ibu_tahunLahir"),
        pendidikan: val("ibu_pendidikan"),
        pekerjaan: val("ibu_pekerjaan"),
        penghasilan: val("ibu_penghasilan")
      }
    };
  },

  updatePreviewTable() {
    const prevArea = document.getElementById("importPreviewArea");
    const allValid = this.state.rawRows.map((r) => this.rowToRecord(r)).filter((x) => x.nama);
    const totalValid = allValid.length;
    const sampleRows = allValid.slice(0, 50);

    prevArea.innerHTML = `
      <div class="form-section-title mt-12">Pratinjau Data (${totalValid} baris siap diimport — seluruh data tanpa batasan akan masuk${totalValid > 50 ? ", pratinjau menampilkan 50 pertama" : ""})</div>
      <div class="table-wrap mt-8">
        <table class="data-table compact">
          <thead>
            <tr>
              <th>Nama</th>
              <th>${this.state.type === "students" ? "NISN / Kelas" : "NIP / Status"}</th>
              <th>L/P</th>
              <th>Tgl Lahir</th>
              <th>Agama</th>
            </tr>
          </thead>
          <tbody>
            ${sampleRows.length ? sampleRows.map((r) => `
              <tr>
                <td><strong>${window.Utils.esc(r.nama)}</strong></td>
                <td>${this.state.type === "students" ? `${window.Utils.esc(r.nisn || "-")} / ${r.kelas}` : `${window.Utils.esc(r.nip || "-")} / ${r.status}`}</td>
                <td class="text-center">${r.jk}</td>
                <td>${r.tglLahir || "-"}</td>
                <td>${r.agama}</td>
              </tr>
            `).join("") : `<tr><td colspan="5" class="empty-cell">Pastikan kolom <strong>Nama</strong> sudah terpetakan dengan benar.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  },

  async commitImport() {
    const records = this.state.rawRows.map((r) => this.rowToRecord(r)).filter((x) => x.nama);
    if (!records.length) {
      window.UI.toast("Tidak ada data valid untuk diimport. Periksa pemetaan kolom Nama.", "warning");
      return;
    }
    const mode = document.getElementById("importModeSelect")?.value || "upsert";
    const type = this.state.type;
    let added = 0, updated = 0;

    await window.DataStore.updateCurrentAndForward((s) => {
      s[type] = s[type] || [];
      records.forEach((rec) => {
        if (mode === "upsert") {
          const idx = s[type].findIndex((ex) => {
            if (type === "students") {
              if (this.isRealId(rec.nisn) && this.isRealId(ex.nisn) && this.cleanId(ex.nisn) === this.cleanId(rec.nisn)) return true;
            } else {
              if (this.isRealId(rec.nip) && this.isRealId(ex.nip) && this.cleanId(ex.nip) === this.cleanId(rec.nip)) return true;
            }
            return this.norm(ex.nama) !== "" && this.norm(ex.nama) === this.norm(rec.nama);
          });
          if (idx >= 0) {
            rec.id = s[type][idx].id;
            s[type][idx] = { ...s[type][idx], ...rec };
            updated++;
            return;
          }
        }
        s[type].push(rec);
        added++;
      });
      return s;
    });

    window.UI.closeModal();
    window.UI.toast(`Import selesai! ${added} data baru ditambahkan, ${updated} data diperbarui.`, "success");
  },

  // ========================== TAMBAH DATA MASSAL (FORM BANYAK BARIS) ==========================
  openBulkModal(type) {
    if (!window.AdminAuth.requireAdmin(`menambah data ${this.SCHEMAS[type].label} secara massal`)) return;
    this.state.type = type;
    const label = this.SCHEMAS[type].label;

    const body = `
      <div class="bulk-container">
        <p class="card-sub mb-12">Isi beberapa baris sekaligus atau klik <strong>Tambah Baris</strong>. Anda juga bisa mem-paste daftar nama dari Excel/Notepad (satu baris per orang).</p>

        <div class="btn-group mb-12">
          <button type="button" class="btn-secondary btn-sm" onclick="window.ImportBulk.addBulkRow()">
            <i data-lucide="plus"></i><span>Tambah 1 Baris</span>
          </button>
          <button type="button" class="btn-secondary btn-sm" onclick="window.ImportBulk.addBulkRow(5)">
            <i data-lucide="list-plus"></i><span>Tambah 5 Baris</span>
          </button>
        </div>

        <div class="table-wrap bulk-table-wrap">
          <table class="data-table compact" id="bulkInputTable">
            <thead>${this.bulkHeaderHtml(type)}</thead>
            <tbody id="bulkRowsBody"></tbody>
          </table>
        </div>

        <div class="form-actions mt-12">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="button" class="btn-primary" onclick="window.ImportBulk.saveBulkRows()">
            <i data-lucide="save"></i><span>Simpan Semua Data Massal</span>
          </button>
        </div>
      </div>
    `;
    window.UI.openModal(`Tambah Data ${label} Secara Massal`, body, true);
    this.addBulkRow(5);
  },

  bulkHeaderHtml(type) {
    if (type === "students") {
      return `<tr><th>#</th><th>Nama Siswa *</th><th>NIS</th><th>NISN</th><th>Kelas</th><th>L/P</th><th>Tgl Lahir</th><th>Agama</th><th></th></tr>`;
    }
    if (type === "teachers") {
      return `<tr><th>#</th><th>Nama Lengkap *</th><th>NIP</th><th>L/P</th><th>Status</th><th>Golongan</th><th>Mapel</th><th>Jabatan</th><th></th></tr>`;
    }
    return `<tr><th>#</th><th>Nama Lengkap *</th><th>NIP</th><th>L/P</th><th>Status</th><th>Golongan</th><th>Jabatan</th><th></th></tr>`;
  },

  addBulkRow(count = 1) {
    const tbody = document.getElementById("bulkRowsBody");
    if (!tbody) return;
    const type = this.state.type;
    for (let i = 0; i < count; i++) {
      const tr = document.createElement("tr");
      const num = tbody.children.length + 1;
      if (type === "students") {
        tr.innerHTML = `
          <td class="text-center row-num">${num}</td>
          <td><input class="bulk-inp" data-k="nama" placeholder="Nama siswa"></td>
          <td><input class="bulk-inp" data-k="nis" placeholder="NIS"></td>
          <td><input class="bulk-inp" data-k="nisn" placeholder="NISN"></td>
          <td><select class="bulk-inp" data-k="kelas">${window.CONSTANTS.CLASSES.map((c) => `<option>${c}</option>`).join("")}</select></td>
          <td><select class="bulk-inp" data-k="jk"><option value="L">L</option><option value="P">P</option></select></td>
          <td><input type="date" class="bulk-inp" data-k="tglLahir"></td>
          <td><select class="bulk-inp" data-k="agama">${window.CONSTANTS.RELIGIONS.map((r) => `<option>${r}</option>`).join("")}</select></td>
          <td><button type="button" class="icon-btn danger" onclick="this.closest('tr').remove()"><i data-lucide="x"></i></button></td>
        `;
      } else if (type === "teachers") {
        tr.innerHTML = `
          <td class="text-center row-num">${num}</td>
          <td><input class="bulk-inp" data-k="nama" placeholder="Nama lengkap & gelar"></td>
          <td><input class="bulk-inp" data-k="nip" placeholder="NIP"></td>
          <td><select class="bulk-inp" data-k="jk"><option value="L">L</option><option value="P">P</option></select></td>
          <td><select class="bulk-inp" data-k="status">${window.CONSTANTS.STATUS_GTK.map((s) => `<option>${s}</option>`).join("")}</select></td>
          <td><select class="bulk-inp" data-k="golongan">${window.CONSTANTS.GOLONGAN.map((g) => `<option>${g}</option>`).join("")}</select></td>
          <td><input class="bulk-inp" data-k="mapel" placeholder="Mapel"></td>
          <td><select class="bulk-inp" data-k="jabatan">${window.CONSTANTS.JABATAN_GURU.map((j) => `<option>${j}</option>`).join("")}</select></td>
          <td><button type="button" class="icon-btn danger" onclick="this.closest('tr').remove()"><i data-lucide="x"></i></button></td>
        `;
      } else {
        tr.innerHTML = `
          <td class="text-center row-num">${num}</td>
          <td><input class="bulk-inp" data-k="nama" placeholder="Nama lengkap"></td>
          <td><input class="bulk-inp" data-k="nip" placeholder="NIP"></td>
          <td><select class="bulk-inp" data-k="jk"><option value="L">L</option><option value="P">P</option></select></td>
          <td><select class="bulk-inp" data-k="status">${window.CONSTANTS.STATUS_GTK.map((s) => `<option>${s}</option>`).join("")}</select></td>
          <td><select class="bulk-inp" data-k="golongan">${window.CONSTANTS.GOLONGAN.map((g) => `<option>${g}</option>`).join("")}</select></td>
          <td><select class="bulk-inp" data-k="jabatan">${window.CONSTANTS.JABATAN_TENDIK.map((j) => `<option>${j}</option>`).join("")}</select></td>
          <td><button type="button" class="icon-btn danger" onclick="this.closest('tr').remove()"><i data-lucide="x"></i></button></td>
        `;
      }
      tbody.appendChild(tr);
    }
    if (window.lucide) window.lucide.createIcons();
  },

  async saveBulkRows() {
    const tbody = document.getElementById("bulkRowsBody");
    if (!tbody) return;
    const type = this.state.type;
    const rows = [...tbody.querySelectorAll("tr")];
    const records = [];

    rows.forEach((tr) => {
      const get = (k) => (tr.querySelector(`[data-k="${k}"]`)?.value || "").trim();
      const nama = get("nama");
      if (!nama) return;

      if (type === "students") {
        records.push({
          id: window.Utils.genId("siswa"),
          nama,
          nis: get("nis"),
          nisn: get("nisn"),
          kelas: get("kelas") || "VII.A",
          jk: get("jk") || "L",
          tempatLahir: "",
          tglLahir: get("tglLahir"),
          agama: get("agama") || "Islam",
          sekolahAsal: "",
          mutasiKeterangan: "",
          ayah: { nama: "", tahunLahir: "", pendidikan: "", pekerjaan: "", penghasilan: "" },
          ibu: { nama: "", tahunLahir: "", pendidikan: "", pekerjaan: "", penghasilan: "" }
        });
      } else if (type === "teachers") {
        records.push({
          id: window.Utils.genId("guru"),
          nama,
          nip: get("nip"),
          nuptk: "",
          jk: get("jk") || "L",
          tempatLahir: "",
          tglLahir: "",
          agama: "Islam",
          pangkat: "",
          golongan: get("golongan") || "Tanpa Golongan",
          status: get("status") || "Honor Sekolah",
          pendidikan: "S1",
          tahunLulus: "",
          sekolahTerakhir: "",
          mapel: get("mapel"),
          jabatan: get("jabatan") || "Guru Mapel",
          sertifikasi: "Belum"
        });
      } else {
        records.push({
          id: window.Utils.genId("tendik"),
          nama,
          nip: get("nip"),
          nuptk: "",
          jk: get("jk") || "L",
          tempatLahir: "",
          tglLahir: "",
          agama: "Islam",
          pangkat: "",
          golongan: get("golongan") || "Tanpa Golongan",
          status: get("status") || "Honor Sekolah",
          pendidikan: "SMA",
          tahunLulus: "",
          sekolahTerakhir: "",
          jabatan: get("jabatan") || "Petugas TU"
        });
      }
    });

    if (!records.length) {
      window.UI.toast("Isi minimal 1 baris Nama terlebih dahulu.", "warning");
      return;
    }

    await window.DataStore.updateCurrentAndForward((s) => {
      s[type] = s[type] || [];
      records.forEach((r) => s[type].push(r));
      return s;
    });

    window.UI.closeModal();
    window.UI.toast(`${records.length} data ${this.SCHEMAS[type].label} berhasil ditambahkan secara massal.`, "success");
  }
};
