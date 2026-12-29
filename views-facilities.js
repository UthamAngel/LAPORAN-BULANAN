// ============================================================================
// KATEGORI: SARANA DAN PRASARANA & PERPUSTAKAAN
// Fitur: Lihat, Edit, Hapus/Reset, Tambah, Tambah Massal, Import Excel (+ Template),
// serta Cetak PDF A4. Data custom tersimpan per bulan & mengikuti carry-forward.
// ============================================================================

window.ViewsFacilities = {
  // -------------------------- HELPER UMUM --------------------------
  getSarprasList(snap) {
    const base = window.CONSTANTS.SARPRAS_LIST.map((it) => ({ ...it, isCustom: false }));
    const custom = Array.isArray(snap?.sarprasCustom) ? snap.sarprasCustom.map((it) => ({ ...it, isCustom: true })) : [];
    return [...base, ...custom];
  },

  getBooksList(snap) {
    const base = window.CONSTANTS.BOOKS_LIST.map((it) => ({ ...it, isCustom: false }));
    const custom = Array.isArray(snap?.booksCustom) ? snap.booksCustom.map((it) => ({ ...it, isCustom: true })) : [];
    return [...base, ...custom];
  },

  normalizeName(str) {
    return String(str || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  },

  slugKey(prefix, label) {
    const base = String(label || "item").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 24) || "item";
    return `${prefix}_${base}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  },

  // ========================== SARANA & PRASARANA ==========================
  renderSarpras(container) {
    const snap = window.DataStore.getCurrent();
    const sp = snap.sarpras || {};
    const list = this.getSarprasList(snap);
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let tJ = 0, tB = 0, tR = 0, tK = 0;

    const rows = list.map((item, i) => {
      const d = item.isCustom ? item : (sp[item.key] || { jumlah: 0, rusakBerat: 0, rusakRingan: 0 });
      const j = Number(d.jumlah) || 0;
      const b = Number(d.rusakBerat) || 0;
      const r = Number(d.rusakRingan) || 0;
      const baik = Math.max(0, j - b - r);
      tJ += j; tB += b; tR += r; tK += baik;
      const delTitle = item.isCustom ? "Hapus Baris" : "Reset ke 0";
      return `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td><strong>${window.Utils.esc(item.label)}</strong>${item.isCustom ? ' <span class="sub-cell">(Tambahan)</span>' : ""}</td>
          <td class="text-center">${j}</td>
          <td class="text-center text-red">${b}</td>
          <td class="text-center text-amber">${r}</td>
          <td class="text-center text-green"><strong>${baik}</strong></td>
          <td class="actions-cell admin-only">
            <button class="icon-btn" title="Edit" onclick="window.ViewsFacilities.editSarpras('${item.key}', ${item.isCustom ? "true" : "false"})"><i data-lucide="pencil"></i></button>
            <button class="icon-btn danger" title="${delTitle}" onclick="window.ViewsFacilities.resetSarpras('${item.key}', ${item.isCustom ? "true" : "false"})"><i data-lucide="trash-2"></i></button>
          </td>
        </tr>
      `;
    }).join("");

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Sarana dan Prasarana Sekolah</h2>
          <p class="card-sub">Periode ${period} • Total ${list.length} jenis ruang/bangunan • Perubahan diteruskan ke bulan berikutnya</p>
        </div>
        <div class="btn-group">
          <button class="btn-primary admin-only" onclick="window.ViewsFacilities.openAddSarprasModal()">
            <i data-lucide="plus"></i><span>Tambah</span>
          </button>
          <button class="btn-secondary admin-only" onclick="window.ViewsFacilities.openBulkAddSarprasModal()">
            <i data-lucide="list-plus"></i><span>Tambah Massal</span>
          </button>
          <button class="btn-secondary admin-only" onclick="window.ViewsFacilities.openImportSarprasModal()">
            <i data-lucide="upload"></i><span>Import Excel</span>
          </button>
          <button class="btn-pdf" onclick="window.ViewsFacilities.printSarprasPDF()">
            <i data-lucide="printer"></i><span>Cetak PDF Sarpras</span>
          </button>
        </div>
      </div>
      <div class="glass-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>No</th><th>Jenis Ruang / Bangunan</th><th>Jumlah Ruang</th>
                <th>Rusak Berat</th><th>Rusak Ringan</th><th>Kondisi Baik</th><th class="admin-only">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
              <tr class="total-row">
                <td colspan="2">Total Keseluruhan</td>
                <td class="text-center">${tJ}</td>
                <td class="text-center">${tB}</td>
                <td class="text-center">${tR}</td>
                <td class="text-center">${tK}</td>
                <td class="admin-only"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    if (window.AdminAuth) window.AdminAuth.updateUI();
  },

  openAddSarprasModal() {
    if (!window.AdminAuth.requireAdmin("menambah Sarana dan Prasarana")) return;
    window.UI.openModal(
      "Tambah Sarana / Prasarana Baru",
      `<form id="addSarprasForm" class="form-grid">
        <div class="form-group full-span"><label>Nama Jenis Ruang / Bangunan</label><input name="label" required placeholder="Mis. Ruang BK / Mushola / Gudang"></div>
        <div class="form-group full-span"><label>Jumlah Ruang</label><input type="number" min="0" name="jumlah" value="0"></div>
        <div class="form-group"><label>Jumlah Rusak Berat</label><input type="number" min="0" name="rusakBerat" value="0"></div>
        <div class="form-group"><label>Jumlah Rusak Ringan</label><input type="number" min="0" name="rusakRingan" value="0"></div>
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="plus"></i> Tambah</button>
        </div>
      </form>`
    );
    document.getElementById("addSarprasForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const label = String(fd.get("label") || "").trim();
      if (!label) return;
      const newItem = {
        key: this.slugKey("sp", label),
        label,
        jumlah: Math.max(0, Number(fd.get("jumlah")) || 0),
        rusakBerat: Math.max(0, Number(fd.get("rusakBerat")) || 0),
        rusakRingan: Math.max(0, Number(fd.get("rusakRingan")) || 0)
      };
      await window.DataStore.updateCurrentAndForward((s) => {
        s.sarprasCustom = Array.isArray(s.sarprasCustom) ? s.sarprasCustom : [];
        s.sarprasCustom.push(newItem);
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`"${label}" berhasil ditambahkan ke Sarana & Prasarana.`, "success");
    });
  },

  openBulkAddSarprasModal() {
    if (!window.AdminAuth.requireAdmin("menambah massal Sarana dan Prasarana")) return;
    window.UI.openModal(
      "Tambah Massal Sarana & Prasarana",
      `<form id="bulkSarprasForm" class="form-grid">
        <div class="form-group full-span">
          <label>Tempel Data (1 baris per item)</label>
          <p class="card-sub" style="margin:2px 0 6px 0;">Format: <strong>Nama Ruang | Jumlah | Rusak Berat | Rusak Ringan</strong> (pisahkan dengan <code>Tab</code>, <code>;</code>, atau <code>,</code>). Jika nama sudah ada, nilainya otomatis diperbarui.</p>
          <textarea name="bulkText" rows="8" placeholder="Ruang BK&#9;1&#9;0&#9;0&#10;Mushola&#9;1&#9;0&#9;0&#10;Gudang&#9;2&#9;0&#9;1" style="width:100%;font-family:monospace;"></textarea>
        </div>
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="save"></i> Simpan Semua</button>
        </div>
      </form>`,
      true
    );
    document.getElementById("bulkSarprasForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const raw = String(new FormData(e.target).get("bulkText") || "");
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) {
        window.UI.toast("Belum ada baris data yang dimasukkan.", "warning");
        return;
      }
      const parsed = lines.map((line) => {
        const cols = line.split(/[\t;|,]+/).map((x) => x.trim());
        return {
          label: cols[0] || "",
          jumlah: Math.max(0, Number(cols[1]) || 0),
          rusakBerat: Math.max(0, Number(cols[2]) || 0),
          rusakRingan: Math.max(0, Number(cols[3]) || 0)
        };
      }).filter((x) => x.label);

      if (!parsed.length) {
        window.UI.toast("Format data tidak dikenali.", "warning");
        return;
      }
      await this.applySarprasImport(parsed);
      window.UI.closeModal();
      window.UI.toast(`${parsed.length} data Sarana & Prasarana berhasil diproses.`, "success");
    });
  },

  downloadSarprasTemplate() {
    if (typeof XLSX === "undefined") {
      window.UI.toast("Library Excel belum dimuat.", "error");
      return;
    }
    const rows = [
      ["Jenis Ruang / Bangunan", "Jumlah Ruang", "Rusak Berat", "Rusak Ringan"],
      ...window.CONSTANTS.SARPRAS_LIST.map((it) => [it.label, 0, 0, 0]),
      ["Contoh: Ruang BK", 1, 0, 0]
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{ wch: 30 }, { wch: 15 }, { wch: 14 }, { wch: 14 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sarpras");
    XLSX.writeFile(wb, "Template_Import_Sarpras.xlsx");
  },

  openImportSarprasModal() {
    if (!window.AdminAuth.requireAdmin("mengimpor Excel Sarana dan Prasarana")) return;
    window.UI.openModal(
      "Import Excel Sarana & Prasarana",
      `<div class="form-grid">
        <div class="form-group full-span">
          <p class="card-sub">Pilih file <code>.xlsx</code>, <code>.xls</code>, atau <code>.csv</code> dengan kolom: <strong>Jenis Ruang / Bangunan | Jumlah Ruang | Rusak Berat | Rusak Ringan</strong>. Data yang namanya sama akan diperbarui, nama baru otomatis ditambahkan.</p>
          <button type="button" class="btn-secondary" style="margin:6px 0 12px 0;" onclick="window.ViewsFacilities.downloadSarprasTemplate()">
            <i data-lucide="download"></i><span>Unduh Template Excel</span>
          </button>
          <input type="file" id="importSarprasFile" accept=".xlsx,.xls,.csv">
        </div>
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Tutup</button>
          <button type="button" class="btn-primary" onclick="window.ViewsFacilities.handleImportSarpras()"><i data-lucide="upload"></i> Proses Import</button>
        </div>
      </div>`
    );
    if (window.lucide) window.lucide.createIcons();
  },

  async handleImportSarpras() {
    const fileEl = document.getElementById("importSarprasFile");
    const file = fileEl && fileEl.files && fileEl.files[0];
    if (!file) { window.UI.toast("Pilih file Excel terlebih dahulu.", "warning"); return; }
    if (typeof XLSX === "undefined") { window.UI.toast("Library Excel belum tersedia.", "error"); return; }

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
      const parsed = [];
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const label = String(r[0] || "").trim();
        if (!label) continue;
        if (i === 0 && /jenis|ruang|nama|kategori/i.test(label) && /jumlah|jml|rusak/i.test(String(r[1] || "") + String(r[2] || ""))) continue;
        if (/^total/i.test(label)) continue;
        parsed.push({
          label,
          jumlah: Math.max(0, Number(r[1]) || 0),
          rusakBerat: Math.max(0, Number(r[2]) || 0),
          rusakRingan: Math.max(0, Number(r[3]) || 0)
        });
      }
      if (!parsed.length) { window.UI.toast("Tidak ada baris valid ditemukan di file Excel.", "warning"); return; }
      await this.applySarprasImport(parsed);
      window.UI.closeModal();
      window.UI.toast(`Import berhasil: ${parsed.length} data Sarana & Prasarana diproses.`, "success");
    } catch (err) {
      console.error(err);
      window.UI.toast("Gagal membaca file Excel: " + err.message, "error");
    }
  },

  async applySarprasImport(items) {
    await window.DataStore.updateCurrentAndForward((s) => {
      s.sarpras = s.sarpras || {};
      s.sarprasCustom = Array.isArray(s.sarprasCustom) ? s.sarprasCustom : [];
      items.forEach((it) => {
        const norm = this.normalizeName(it.label);
        const defMatch = window.CONSTANTS.SARPRAS_LIST.find((d) => this.normalizeName(d.label) === norm);
        if (defMatch) {
          s.sarpras[defMatch.key] = { jumlah: it.jumlah, rusakBerat: it.rusakBerat, rusakRingan: it.rusakRingan };
          return;
        }
        const custMatch = s.sarprasCustom.find((c) => this.normalizeName(c.label) === norm);
        if (custMatch) {
          custMatch.jumlah = it.jumlah;
          custMatch.rusakBerat = it.rusakBerat;
          custMatch.rusakRingan = it.rusakRingan;
        } else {
          s.sarprasCustom.push({
            key: this.slugKey("sp", it.label),
            label: it.label,
            jumlah: it.jumlah,
            rusakBerat: it.rusakBerat,
            rusakRingan: it.rusakRingan
          });
        }
      });
      return s;
    });
  },

  editSarpras(key, isCustom = false) {
    if (!window.AdminAuth.requireAdmin("mengedit Sarana dan Prasarana")) return;
    const snap = window.DataStore.getCurrent();
    const list = this.getSarprasList(snap);
    const item = list.find((s) => s.key === key);
    if (!item) return;
    const d = isCustom ? item : (snap.sarpras?.[key] || { jumlah: 0, rusakBerat: 0, rusakRingan: 0 });

    window.UI.openModal(
      `Edit ${item.label}`,
      `<form id="sarprasForm" class="form-grid">
        ${isCustom ? `<div class="form-group full-span"><label>Nama Jenis Ruang / Bangunan</label><input name="label" required value="${window.Utils.esc(item.label)}"></div>` : ""}
        <div class="form-group full-span"><label>Jumlah Ruang</label><input type="number" min="0" name="jumlah" value="${Number(d.jumlah) || 0}"></div>
        <div class="form-group"><label>Jumlah Rusak Berat</label><input type="number" min="0" name="rusakBerat" value="${Number(d.rusakBerat) || 0}"></div>
        <div class="form-group"><label>Jumlah Rusak Ringan</label><input type="number" min="0" name="rusakRingan" value="${Number(d.rusakRingan) || 0}"></div>
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="save"></i> Simpan</button>
        </div>
      </form>`
    );

    document.getElementById("sarprasForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const val = {
        jumlah: Math.max(0, Number(fd.get("jumlah")) || 0),
        rusakBerat: Math.max(0, Number(fd.get("rusakBerat")) || 0),
        rusakRingan: Math.max(0, Number(fd.get("rusakRingan")) || 0)
      };
      await window.DataStore.updateCurrentAndForward((s) => {
        if (isCustom) {
          s.sarprasCustom = Array.isArray(s.sarprasCustom) ? s.sarprasCustom : [];
          const idx = s.sarprasCustom.findIndex((x) => x.key === key);
          if (idx >= 0) {
            s.sarprasCustom[idx] = { ...s.sarprasCustom[idx], label: String(fd.get("label") || item.label).trim() || item.label, ...val };
          }
        } else {
          s.sarpras = s.sarpras || {};
          s.sarpras[key] = val;
        }
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`${item.label} berhasil diperbarui.`, "success");
    });
  },

  async resetSarpras(key, isCustom = false) {
    if (!window.AdminAuth.requireAdmin("menghapus data Sarpras")) return;
    const snap = window.DataStore.getCurrent();
    const item = this.getSarprasList(snap).find((s) => s.key === key);
    if (!item) return;
    if (isCustom) {
      if (!confirm(`Hapus baris "${item.label}" mulai bulan ini ke depan?`)) return;
      await window.DataStore.updateCurrentAndForward((s) => {
        s.sarprasCustom = (s.sarprasCustom || []).filter((x) => x.key !== key);
        return s;
      });
      window.UI.toast(`"${item.label}" dihapus.`, "info");
    } else {
      if (!confirm(`Reset nilai ${item.label} menjadi 0 mulai bulan ini ke depan?`)) return;
      await window.DataStore.updateCurrentAndForward((s) => {
        s.sarpras = s.sarpras || {};
        s.sarpras[key] = { jumlah: 0, rusakBerat: 0, rusakRingan: 0 };
        return s;
      });
      window.UI.toast(`${item.label} direset ke 0.`, "info");
    }
  },

  printSarprasPDF() {
    const snap = window.DataStore.getCurrent();
    const sp = snap.sarpras || {};
    const list = this.getSarprasList(snap);
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let tJ = 0, tB = 0, tR = 0, tK = 0;
    const rows = list.map((item, i) => {
      const d = item.isCustom ? item : (sp[item.key] || {});
      const j = Number(d.jumlah) || 0, b = Number(d.rusakBerat) || 0, r = Number(d.rusakRingan) || 0;
      const k = Math.max(0, j - b - r);
      tJ += j; tB += b; tR += r; tK += k;
      return `<tr><td class="text-center">${i + 1}</td><td>${window.Utils.esc(item.label)}</td><td class="text-center">${j}</td><td class="text-center">${b}</td><td class="text-center">${r}</td><td class="text-center">${k}</td></tr>`;
    }).join("");
    const html = `<table>
      <thead><tr><th>No</th><th>Jenis Ruang</th><th>Jumlah Ruang</th><th>Rusak Berat</th><th>Rusak Ringan</th><th>Baik</th></tr></thead>
      <tbody>${rows}<tr class="total-row"><td colspan="2">Total</td><td class="text-center">${tJ}</td><td class="text-center">${tB}</td><td class="text-center">${tR}</td><td class="text-center">${tK}</td></tr></tbody>
    </table>`;
    window.PdfPrint.openPrintWindow("DAFTAR SARANA DAN PRASARANA", `Periode: ${period}`, html);
  },

  // ========================== PERPUSTAKAAN ==========================
  renderPerpustakaan(container) {
    const snap = window.DataStore.getCurrent();
    const books = snap.books || {};
    const list = this.getBooksList(snap);
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;

    const rows = list.map((b, i) => {
      const d = b.isCustom ? b : books[b.key];
      const delTitle = b.isCustom ? "Hapus Kategori" : "Reset ke 0";
      if (b.hasClasses) {
        const c7 = d?.VII || { jumlah: 0, rusak: 0, baik: 0 };
        const c8 = d?.VIII || { jumlah: 0, rusak: 0, baik: 0 };
        const c9 = d?.IX || { jumlah: 0, rusak: 0, baik: 0 };
        return `
          <tr>
            <td class="text-center">${i + 1}</td>
            <td><strong>${window.Utils.esc(b.label)}</strong>${b.isCustom ? ' <span class="sub-cell">(Tambahan)</span>' : ""}</td>
            <td class="text-center">${c7.jumlah} / <span class="text-red">${c7.rusak}</span> / <span class="text-green">${c7.baik}</span></td>
            <td class="text-center">${c8.jumlah} / <span class="text-red">${c8.rusak}</span> / <span class="text-green">${c8.baik}</span></td>
            <td class="text-center">${c9.jumlah} / <span class="text-red">${c9.rusak}</span> / <span class="text-green">${c9.baik}</span></td>
            <td class="actions-cell admin-only">
              <button class="icon-btn" title="Edit" onclick="window.ViewsFacilities.editBook('${b.key}', ${b.isCustom ? "true" : "false"})"><i data-lucide="pencil"></i></button>
              <button class="icon-btn danger" title="${delTitle}" onclick="window.ViewsFacilities.resetBook('${b.key}', ${b.isCustom ? "true" : "false"})"><i data-lucide="trash-2"></i></button>
            </td>
          </tr>
        `;
      } else {
        const cl = d || { jumlah: 0, rusak: 0, baik: 0 };
        return `
          <tr>
            <td class="text-center">${i + 1}</td>
            <td><strong>${window.Utils.esc(b.label)}</strong><div class="sub-cell">Tidak berdasarkan kelas${b.isCustom ? " • Tambahan" : ""}</div></td>
            <td colspan="3" class="text-center">Jumlah: <strong>${cl.jumlah || 0}</strong> &nbsp;|&nbsp; Rusak: <span class="text-red"><strong>${cl.rusak || 0}</strong></span> &nbsp;|&nbsp; Baik: <span class="text-green"><strong>${cl.baik || 0}</strong></span></td>
            <td class="actions-cell admin-only">
              <button class="icon-btn" title="Edit" onclick="window.ViewsFacilities.editBook('${b.key}', ${b.isCustom ? "true" : "false"})"><i data-lucide="pencil"></i></button>
              <button class="icon-btn danger" title="${delTitle}" onclick="window.ViewsFacilities.resetBook('${b.key}', ${b.isCustom ? "true" : "false"})"><i data-lucide="trash-2"></i></button>
            </td>
          </tr>
        `;
      }
    }).join("");

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Inventaris Buku Perpustakaan</h2>
          <p class="card-sub">Periode ${period} • Total ${list.length} kategori buku • Format: Jumlah / Rusak / Baik</p>
        </div>
        <div class="btn-group">
          <button class="btn-primary admin-only" onclick="window.ViewsFacilities.openAddBookModal()">
            <i data-lucide="plus"></i><span>Tambah</span>
          </button>
          <button class="btn-secondary admin-only" onclick="window.ViewsFacilities.openBulkAddBooksModal()">
            <i data-lucide="list-plus"></i><span>Tambah Massal</span>
          </button>
          <button class="btn-secondary admin-only" onclick="window.ViewsFacilities.openImportBooksModal()">
            <i data-lucide="upload"></i><span>Import Excel</span>
          </button>
          <button class="btn-pdf" onclick="window.ViewsFacilities.printBooksPDF()">
            <i data-lucide="printer"></i><span>Cetak PDF Perpustakaan</span>
          </button>
        </div>
      </div>
      <div class="glass-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>No</th><th>Mata Pelajaran / Kategori</th>
                <th>Kelas VII (Jml / Rusak / Baik)</th>
                <th>Kelas VIII (Jml / Rusak / Baik)</th>
                <th>Kelas IX (Jml / Rusak / Baik)</th>
                <th class="admin-only">Aksi</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    if (window.AdminAuth) window.AdminAuth.updateUI();
  },

  openAddBookModal() {
    if (!window.AdminAuth.requireAdmin("menambah Buku Perpustakaan")) return;
    window.UI.openModal(
      "Tambah Kategori Buku Perpustakaan",
      `<form id="addBookForm" class="form-grid form-3col">
        <div class="form-group full-span"><label>Nama Mata Pelajaran / Kategori Buku</label><input name="label" required placeholder="Mis. Muatan Lokal / Ensiklopedia / Kamus"></div>
        <div class="form-group full-span">
          <label>Jenis Kategori</label>
          <select name="hasClasses" onchange="document.getElementById('bkClassWrap').style.display=this.value==='true'?'contents':'none';document.getElementById('bkGenWrap').style.display=this.value==='false'?'contents':'none';">
            <option value="true">Berdasarkan Kelas (VII, VIII, IX)</option>
            <option value="false">Umum (Tidak Berdasarkan Kelas)</option>
          </select>
        </div>
        <div id="bkClassWrap" style="display:contents;">
          <div class="form-section-title full-span">Kelas VII</div>
          <div class="form-group"><label>Jumlah</label><input type="number" min="0" name="VII_jumlah" value="0"></div>
          <div class="form-group"><label>Rusak</label><input type="number" min="0" name="VII_rusak" value="0"></div>
          <div class="form-group"><label>Baik</label><input type="number" min="0" name="VII_baik" value="0"></div>
          <div class="form-section-title full-span">Kelas VIII</div>
          <div class="form-group"><label>Jumlah</label><input type="number" min="0" name="VIII_jumlah" value="0"></div>
          <div class="form-group"><label>Rusak</label><input type="number" min="0" name="VIII_rusak" value="0"></div>
          <div class="form-group"><label>Baik</label><input type="number" min="0" name="VIII_baik" value="0"></div>
          <div class="form-section-title full-span">Kelas IX</div>
          <div class="form-group"><label>Jumlah</label><input type="number" min="0" name="IX_jumlah" value="0"></div>
          <div class="form-group"><label>Rusak</label><input type="number" min="0" name="IX_rusak" value="0"></div>
          <div class="form-group"><label>Baik</label><input type="number" min="0" name="IX_baik" value="0"></div>
        </div>
        <div id="bkGenWrap" style="display:none;">
          <div class="form-section-title full-span">Buku Umum</div>
          <div class="form-group"><label>Jumlah</label><input type="number" min="0" name="jumlah" value="0"></div>
          <div class="form-group"><label>Rusak</label><input type="number" min="0" name="rusak" value="0"></div>
          <div class="form-group"><label>Baik</label><input type="number" min="0" name="baik" value="0"></div>
        </div>
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="plus"></i> Tambah</button>
        </div>
      </form>`,
      true
    );
    document.getElementById("addBookForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const label = String(fd.get("label") || "").trim();
      if (!label) return;
      const hasClasses = fd.get("hasClasses") === "true";
      const item = { key: this.slugKey("bk", label), label, hasClasses };
      if (hasClasses) {
        ["VII", "VIII", "IX"].forEach((k) => {
          item[k] = {
            jumlah: Math.max(0, Number(fd.get(`${k}_jumlah`)) || 0),
            rusak: Math.max(0, Number(fd.get(`${k}_rusak`)) || 0),
            baik: Math.max(0, Number(fd.get(`${k}_baik`)) || 0)
          };
        });
      } else {
        item.jumlah = Math.max(0, Number(fd.get("jumlah")) || 0);
        item.rusak = Math.max(0, Number(fd.get("rusak")) || 0);
        item.baik = Math.max(0, Number(fd.get("baik")) || 0);
      }
      await window.DataStore.updateCurrentAndForward((s) => {
        s.booksCustom = Array.isArray(s.booksCustom) ? s.booksCustom : [];
        s.booksCustom.push(item);
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`Kategori buku "${label}" berhasil ditambahkan.`, "success");
    });
  },

  openBulkAddBooksModal() {
    if (!window.AdminAuth.requireAdmin("menambah massal Buku Perpustakaan")) return;
    window.UI.openModal(
      "Tambah Massal Buku Perpustakaan",
      `<form id="bulkBookForm" class="form-grid">
        <div class="form-group full-span">
          <label>Tempel Data (1 baris per buku)</label>
          <p class="card-sub" style="margin:2px 0 6px 0;">
            • Untuk buku <strong>per kelas (10 kolom)</strong>: <code>Nama | VII_Jml | VII_Rusak | VII_Baik | VIII_Jml | VIII_Rusak | VIII_Baik | IX_Jml | IX_Rusak | IX_Baik</code><br>
            • Untuk buku <strong>umum (4 kolom)</strong>: <code>Nama | Jml | Rusak | Baik</code> (pisahkan dengan <code>Tab</code>, <code>;</code>, atau <code>,</code>).
          </p>
          <textarea name="bulkText" rows="8" placeholder="Muatan Lokal&#9;20&#9;1&#9;19&#9;18&#9;0&#9;18&#9;15&#9;0&#9;15&#10;Kamus Bahasa Inggris&#9;10&#9;0&#9;10" style="width:100%;font-family:monospace;"></textarea>
        </div>
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="save"></i> Simpan Semua</button>
        </div>
      </form>`,
      true
    );
    document.getElementById("bulkBookForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const raw = String(new FormData(e.target).get("bulkText") || "");
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) { window.UI.toast("Belum ada baris data yang dimasukkan.", "warning"); return; }

      const parsed = lines.map((line) => {
        const cols = line.split(/[\t;|,]+/).map((x) => x.trim());
        const label = cols[0] || "";
        if (!label) return null;
        if (cols.length >= 10) {
          return {
            label, hasClasses: true,
            VII: { jumlah: Math.max(0, Number(cols[1]) || 0), rusak: Math.max(0, Number(cols[2]) || 0), baik: Math.max(0, Number(cols[3]) || 0) },
            VIII: { jumlah: Math.max(0, Number(cols[4]) || 0), rusak: Math.max(0, Number(cols[5]) || 0), baik: Math.max(0, Number(cols[6]) || 0) },
            IX: { jumlah: Math.max(0, Number(cols[7]) || 0), rusak: Math.max(0, Number(cols[8]) || 0), baik: Math.max(0, Number(cols[9]) || 0) }
          };
        }
        return {
          label, hasClasses: false,
          jumlah: Math.max(0, Number(cols[1]) || 0),
          rusak: Math.max(0, Number(cols[2]) || 0),
          baik: Math.max(0, Number(cols[3]) || 0)
        };
      }).filter(Boolean);

      if (!parsed.length) { window.UI.toast("Format data tidak dikenali.", "warning"); return; }
      await this.applyBooksImport(parsed);
      window.UI.closeModal();
      window.UI.toast(`${parsed.length} kategori buku berhasil diproses.`, "success");
    });
  },

  downloadBooksTemplate() {
    if (typeof XLSX === "undefined") { window.UI.toast("Library Excel belum dimuat.", "error"); return; }
    const rows = [
      ["Mata Pelajaran / Kategori", "VII Jml", "VII Rusak", "VII Baik", "VIII Jml", "VIII Rusak", "VIII Baik", "IX Jml", "IX Rusak", "IX Baik"],
      ...window.CONSTANTS.BOOKS_LIST.filter((b) => b.hasClasses).map((b) => [b.label, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
      ["Buku Bacaan Lain", 0, 0, 0, "", "", "", "", "", ""]
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{ wch: 36 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Perpustakaan");
    XLSX.writeFile(wb, "Template_Import_Perpustakaan.xlsx");
  },

  openImportBooksModal() {
    if (!window.AdminAuth.requireAdmin("mengimpor Excel Buku Perpustakaan")) return;
    window.UI.openModal(
      "Import Excel Inventaris Perpustakaan",
      `<div class="form-grid">
        <div class="form-group full-span">
          <p class="card-sub">Pilih file <code>.xlsx</code>, <code>.xls</code>, atau <code>.csv</code>. Gunakan template agar kolom Kelas VII / VIII / IX terbaca otomatis (data buku umum cukup isi kolom A–D).</p>
          <button type="button" class="btn-secondary" style="margin:6px 0 12px 0;" onclick="window.ViewsFacilities.downloadBooksTemplate()">
            <i data-lucide="download"></i><span>Unduh Template Excel</span>
          </button>
          <input type="file" id="importBooksFile" accept=".xlsx,.xls,.csv">
        </div>
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Tutup</button>
          <button type="button" class="btn-primary" onclick="window.ViewsFacilities.handleImportBooks()"><i data-lucide="upload"></i> Proses Import</button>
        </div>
      </div>`
    );
    if (window.lucide) window.lucide.createIcons();
  },

  async handleImportBooks() {
    const fileEl = document.getElementById("importBooksFile");
    const file = fileEl && fileEl.files && fileEl.files[0];
    if (!file) { window.UI.toast("Pilih file Excel terlebih dahulu.", "warning"); return; }
    if (typeof XLSX === "undefined") { window.UI.toast("Library Excel belum tersedia.", "error"); return; }

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
      const parsed = [];
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const label = String(r[0] || "").trim();
        if (!label) continue;
        if (i === 0 && /mata|pelajaran|kategori|buku|nama/i.test(label)) continue;
        if (/^total/i.test(label)) continue;
        const hasMoreCols = r.slice(4, 10).some((v) => String(v).trim() !== "");
        if (hasMoreCols) {
          parsed.push({
            label, hasClasses: true,
            VII: { jumlah: Math.max(0, Number(r[1]) || 0), rusak: Math.max(0, Number(r[2]) || 0), baik: Math.max(0, Number(r[3]) || 0) },
            VIII: { jumlah: Math.max(0, Number(r[4]) || 0), rusak: Math.max(0, Number(r[5]) || 0), baik: Math.max(0, Number(r[6]) || 0) },
            IX: { jumlah: Math.max(0, Number(r[7]) || 0), rusak: Math.max(0, Number(r[8]) || 0), baik: Math.max(0, Number(r[9]) || 0) }
          });
        } else {
          parsed.push({
            label, hasClasses: false,
            jumlah: Math.max(0, Number(r[1]) || 0),
            rusak: Math.max(0, Number(r[2]) || 0),
            baik: Math.max(0, Number(r[3]) || 0)
          });
        }
      }
      if (!parsed.length) { window.UI.toast("Tidak ada baris valid ditemukan di file Excel.", "warning"); return; }
      await this.applyBooksImport(parsed);
      window.UI.closeModal();
      window.UI.toast(`Import berhasil: ${parsed.length} kategori buku diproses.`, "success");
    } catch (err) {
      console.error(err);
      window.UI.toast("Gagal membaca file Excel: " + err.message, "error");
    }
  },

  async applyBooksImport(items) {
    await window.DataStore.updateCurrentAndForward((s) => {
      s.books = s.books || {};
      s.booksCustom = Array.isArray(s.booksCustom) ? s.booksCustom : [];
      items.forEach((it) => {
        const norm = this.normalizeName(it.label);
        const defMatch = window.CONSTANTS.BOOKS_LIST.find((d) => this.normalizeName(d.label) === norm);
        if (defMatch) {
          if (defMatch.hasClasses) {
            s.books[defMatch.key] = {
              VII: it.VII || { jumlah: it.jumlah || 0, rusak: it.rusak || 0, baik: it.baik || 0 },
              VIII: it.VIII || { jumlah: 0, rusak: 0, baik: 0 },
              IX: it.IX || { jumlah: 0, rusak: 0, baik: 0 }
            };
          } else {
            s.books[defMatch.key] = { jumlah: it.jumlah || 0, rusak: it.rusak || 0, baik: it.baik || 0 };
          }
          return;
        }
        const custMatch = s.booksCustom.find((c) => this.normalizeName(c.label) === norm);
        if (custMatch) {
          Object.assign(custMatch, it);
        } else {
          s.booksCustom.push({ key: this.slugKey("bk", it.label), ...it });
        }
      });
      return s;
    });
  },

  editBook(key, isCustom = false) {
    if (!window.AdminAuth.requireAdmin("mengedit Buku Perpustakaan")) return;
    const snap = window.DataStore.getCurrent();
    const b = this.getBooksList(snap).find((x) => x.key === key);
    if (!b) return;
    const d = isCustom ? b : snap.books?.[key];

    let fields = isCustom ? `<div class="form-group full-span"><label>Nama Mata Pelajaran / Kategori</label><input name="label" required value="${window.Utils.esc(b.label)}"></div>` : "";
    if (b.hasClasses) {
      ["VII", "VIII", "IX"].forEach((k) => {
        const c = d?.[k] || { jumlah: 0, rusak: 0, baik: 0 };
        fields += `
          <div class="form-section-title full-span">Kelas ${k}</div>
          <div class="form-group"><label>Jumlah Buku</label><input type="number" min="0" name="${k}_jumlah" value="${Number(c.jumlah) || 0}"></div>
          <div class="form-group"><label>Jumlah Rusak</label><input type="number" min="0" name="${k}_rusak" value="${Number(c.rusak) || 0}"></div>
          <div class="form-group"><label>Jumlah Baik</label><input type="number" min="0" name="${k}_baik" value="${Number(c.baik) || 0}"></div>
        `;
      });
    } else {
      const c = d || { jumlah: 0, rusak: 0, baik: 0 };
      fields += `
        <div class="form-group"><label>Jumlah Buku</label><input type="number" min="0" name="jumlah" value="${Number(c.jumlah) || 0}"></div>
        <div class="form-group"><label>Jumlah Rusak</label><input type="number" min="0" name="rusak" value="${Number(c.rusak) || 0}"></div>
        <div class="form-group"><label>Jumlah Baik</label><input type="number" min="0" name="baik" value="${Number(c.baik) || 0}"></div>
      `;
    }

    window.UI.openModal(
      `Edit Buku: ${b.label}`,
      `<form id="bookForm" class="form-grid form-3col">${fields}
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="save"></i> Simpan</button>
        </div>
      </form>`
    );

    document.getElementById("bookForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      let newVal;
      if (b.hasClasses) {
        newVal = {};
        ["VII", "VIII", "IX"].forEach((k) => {
          newVal[k] = {
            jumlah: Math.max(0, Number(fd.get(`${k}_jumlah`)) || 0),
            rusak: Math.max(0, Number(fd.get(`${k}_rusak`)) || 0),
            baik: Math.max(0, Number(fd.get(`${k}_baik`)) || 0)
          };
        });
      } else {
        newVal = {
          jumlah: Math.max(0, Number(fd.get("jumlah")) || 0),
          rusak: Math.max(0, Number(fd.get("rusak")) || 0),
          baik: Math.max(0, Number(fd.get("baik")) || 0)
        };
      }
      await window.DataStore.updateCurrentAndForward((s) => {
        if (isCustom) {
          s.booksCustom = Array.isArray(s.booksCustom) ? s.booksCustom : [];
          const idx = s.booksCustom.findIndex((x) => x.key === key);
          if (idx >= 0) {
            s.booksCustom[idx] = { ...s.booksCustom[idx], label: String(fd.get("label") || b.label).trim() || b.label, ...newVal };
          }
        } else {
          s.books = s.books || {};
          s.books[key] = newVal;
        }
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`Data Buku "${b.label}" berhasil diperbarui.`, "success");
    });
  },

  async resetBook(key, isCustom = false) {
    if (!window.AdminAuth.requireAdmin("menghapus data Buku Perpustakaan")) return;
    const snap = window.DataStore.getCurrent();
    const b = this.getBooksList(snap).find((x) => x.key === key);
    if (!b) return;
    if (isCustom) {
      if (!confirm(`Hapus kategori buku "${b.label}" mulai bulan ini ke depan?`)) return;
      await window.DataStore.updateCurrentAndForward((s) => {
        s.booksCustom = (s.booksCustom || []).filter((x) => x.key !== key);
        return s;
      });
      window.UI.toast(`"${b.label}" dihapus.`, "info");
    } else {
      if (!confirm(`Reset jumlah buku "${b.label}" ke 0?`)) return;
      await window.DataStore.updateCurrentAndForward((s) => {
        s.books = s.books || {};
        if (b.hasClasses) {
          s.books[key] = {
            VII: { jumlah: 0, rusak: 0, baik: 0 },
            VIII: { jumlah: 0, rusak: 0, baik: 0 },
            IX: { jumlah: 0, rusak: 0, baik: 0 }
          };
        } else {
          s.books[key] = { jumlah: 0, rusak: 0, baik: 0 };
        }
        return s;
      });
      window.UI.toast(`"${b.label}" direset ke 0.`, "info");
    }
  },

  printBooksPDF() {
    const snap = window.DataStore.getCurrent();
    const books = snap.books || {};
    const list = this.getBooksList(snap);
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    const rows = list.map((b, i) => {
      const d = b.isCustom ? b : books[b.key];
      if (b.hasClasses) {
        const c7 = d?.VII || {}, c8 = d?.VIII || {}, c9 = d?.IX || {};
        return `<tr>
          <td class="text-center">${i + 1}</td><td>${window.Utils.esc(b.label)}</td>
          <td class="text-center">${c7.jumlah || 0}</td><td class="text-center">${c7.rusak || 0}</td><td class="text-center">${c7.baik || 0}</td>
          <td class="text-center">${c8.jumlah || 0}</td><td class="text-center">${c8.rusak || 0}</td><td class="text-center">${c8.baik || 0}</td>
          <td class="text-center">${c9.jumlah || 0}</td><td class="text-center">${c9.rusak || 0}</td><td class="text-center">${c9.baik || 0}</td>
        </tr>`;
      } else {
        const cl = d || {};
        return `<tr>
          <td class="text-center">${i + 1}</td><td>${window.Utils.esc(b.label)} (Umum)</td>
          <td colspan="3" class="text-center">Jml: ${cl.jumlah || 0}</td>
          <td colspan="3" class="text-center">Rusak: ${cl.rusak || 0}</td>
          <td colspan="3" class="text-center">Baik: ${cl.baik || 0}</td>
        </tr>`;
      }
    }).join("");
    const html = `<table>
      <thead>
        <tr>
          <th rowspan="2">No</th><th rowspan="2">Mata Pelajaran / Kategori</th>
          <th colspan="3">Kelas VII</th><th colspan="3">Kelas VIII</th><th colspan="3">Kelas IX</th>
        </tr>
        <tr><th>Jml</th><th>Rusak</th><th>Baik</th><th>Jml</th><th>Rusak</th><th>Baik</th><th>Jml</th><th>Rusak</th><th>Baik</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
    window.PdfPrint.openPrintWindow("DAFTAR KEADAAN BUKU PERPUSTAKAAN", `Periode: ${period}`, html);
  }
};
