// ============================================================================
// KATEGORI: IDENTITAS (Terpisah: Guru, Tenaga Kependidikan, Siswa)
// Menggunakan tombol navigasi pill untuk Jabatan, Sertifikasi, Pendidikan,
// Pekerjaan, dan Penghasilan Orang Tua.
// ============================================================================

window.ViewsIdentity = {
  subTab: "guru", // "guru" | "tendik" | "siswa"
  filterKelas: "ALL",
  searchQuery: "",

  selectedIds: new Set(),

  toggleSelect(id, checked) {
    if (checked) this.selectedIds.add(id);
    else this.selectedIds.delete(id);
    this.updateBulkBar();
  },

  toggleSelectAll(checked) {
    const boxes = document.querySelectorAll(".row-select-cb");
    boxes.forEach((b) => {
      b.checked = checked;
      const id = b.getAttribute("data-id");
      if (checked) this.selectedIds.add(id);
      else this.selectedIds.delete(id);
    });
    this.updateBulkBar();
  },

  clearSelection() {
    this.selectedIds.clear();
    const content = document.getElementById("mainView");
    if (content) this.render(content);
  },

  updateBulkBar() {
    const bar = document.getElementById("bulkDeleteBar");
    const cnt = document.getElementById("bulkSelectedCount");
    if (!bar || !cnt) return;
    const n = this.selectedIds.size;
    cnt.textContent = n;
    bar.style.display = n > 0 ? "flex" : "none";
  },

  async deleteSelected() {
    if (!window.AdminAuth.requireAdmin("menghapus data terpilih")) return;
    const ids = Array.from(this.selectedIds);
    if (!ids.length) return;
    const typeMap = { guru: "teachers", tendik: "staff", siswa: "students" };
    const labelMap = { guru: "Guru", tendik: "Tenaga Kependidikan", siswa: "Siswa" };
    const type = typeMap[this.subTab];
    if (!confirm(`Hapus ${ids.length} data ${labelMap[this.subTab]} yang dipilih mulai bulan ini ke depan?`)) return;

    await window.DataStore.updateCurrentAndForward((s) => {
      s[type] = (s[type] || []).filter((x) => !ids.includes(x.id));
      return s;
    });
    this.selectedIds.clear();
    window.UI.toast(`${ids.length} data ${labelMap[this.subTab]} berhasil dihapus bersamaan.`, "success");
  },

  renderEduField(currentVal) {
    const list = window.CONSTANTS.EDU_GTK;
    const raw = (currentVal || "").trim();
    const isCustom = raw && !list.includes(raw) && raw !== "SMA";
    const selected = raw === "SMA" ? "SMA/Sederajat" : (isCustom ? "Lainnya" : raw);
    const showManual = selected === "Lainnya";

    return `
      <select name="pendidikan" onchange="window.ViewsIdentity.onEduChange(this)">
        ${list.map((e) => `<option value="${window.Utils.esc(e)}" ${selected === e ? "selected" : ""}>${window.Utils.esc(e)}</option>`).join("")}
      </select>
      <input type="text" name="pendidikan_manual" id="eduManualInput"
        placeholder="Tulis pendidikan terakhir secara manual..."
        value="${isCustom ? window.Utils.esc(raw) : ""}"
        style="margin-top:6px; display:${showManual ? "block" : "none"};">
    `;
  },

  onEduChange(sel) {
    const inp = document.getElementById("eduManualInput");
    if (!inp) return;
    if (sel.value === "Lainnya") {
      inp.style.display = "block";
      inp.focus();
    } else {
      inp.style.display = "none";
      inp.value = "";
    }
  },

  readEduValue(fd) {
    const sel = (fd.get("pendidikan") || "").trim();
    if (sel === "Lainnya") {
      const manual = (fd.get("pendidikan_manual") || "").trim();
      return manual || "Lainnya";
    }
    return sel;
  },

  setSearch(q) {
    this.searchQuery = String(q || "").trim();
    const content = document.getElementById("mainView");
    if (content) this.render(content);
    const inp = document.getElementById("identitySearchInput");
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    }
  },

  matchQuery(fields) {
    if (!this.searchQuery) return true;
    const q = this.searchQuery.toLowerCase();
    return fields.some((v) => String(v || "").toLowerCase().includes(q));
  },

  setSubTab(tab) {
    this.subTab = tab;
    this.searchQuery = "";
    this.selectedIds.clear();
    const content = document.getElementById("mainView");
    if (content) this.render(content);
  },

  setFilterKelas(cls) {
    this.filterKelas = cls;
    const content = document.getElementById("mainView");
    if (content) this.render(content);
  },

  renderPillSelector(name, options, selectedValue, allowManual = false) {
    const raw = (selectedValue || "").trim();
    const isCustom = allowManual && raw && !options.includes(raw);
    const activeVal = isCustom ? "Lainnya" : raw;
    const buttons = options.map((opt) => `
      <button type="button" class="pill-choice ${opt === activeVal ? "active" : ""}" data-target="${name}" data-val="${window.Utils.esc(opt)}" data-manual="${allowManual ? "1" : "0"}"
        onclick="window.ViewsIdentity.pickPill(this)">${window.Utils.esc(opt)}</button>
    `).join("");
    const manualHtml = allowManual ? `
      <input type="text" name="${name}_manual" id="manual_${name}"
        placeholder="Tulis manual di sini..."
        value="${isCustom ? window.Utils.esc(raw) : ""}"
        style="margin-top:8px; display:${activeVal === "Lainnya" ? "block" : "none"};">
    ` : "";
    return `
      <input type="hidden" name="${name}" id="field_${name}" value="${window.Utils.esc(activeVal)}">
      <div class="pill-choice-group">${buttons}</div>
      ${manualHtml}
    `;
  },

  pickPill(btn) {
    const target = btn.getAttribute("data-target");
    const val = btn.getAttribute("data-val");
    const allowManual = btn.getAttribute("data-manual") === "1";
    const group = btn.parentElement;
    group.querySelectorAll(".pill-choice").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const hidden = document.getElementById(`field_${target}`);
    if (hidden) hidden.value = val;
    if (allowManual) {
      const mInp = document.getElementById(`manual_${target}`);
      if (mInp) {
        if (val === "Lainnya") {
          mInp.style.display = "block";
          mInp.focus();
        } else {
          mInp.style.display = "none";
          mInp.value = "";
        }
      }
    }
  },

  readPillValue(fd, name) {
    const val = (fd.get(name) || "").trim();
    if (val === "Lainnya") {
      const man = (fd.get(`${name}_manual`) || "").trim();
      return man || "Lainnya";
    }
    return val;
  },

  render(container) {
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    const snap = window.DataStore.getCurrent();

    let bodyHtml = "";
    if (this.subTab === "guru") bodyHtml = this.renderGuru(snap, period);
    else if (this.subTab === "tendik") bodyHtml = this.renderTendik(snap, period);
    else bodyHtml = this.renderSiswa(snap, period);

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Identitas Sekolah</h2>
          <p class="card-sub">Periode ${period} • Data Guru, Tenaga Kependidikan, dan Siswa terpisah</p>
        </div>
        <div class="subtab-bar">
          <button class="subtab-btn ${this.subTab === "guru" ? "active" : ""}" onclick="window.ViewsIdentity.setSubTab('guru')">
            <i data-lucide="user-check"></i><span>Identitas Guru</span>
          </button>
          <button class="subtab-btn ${this.subTab === "tendik" ? "active" : ""}" onclick="window.ViewsIdentity.setSubTab('tendik')">
            <i data-lucide="briefcase"></i><span>Tenaga Kependidikan</span>
          </button>
          <button class="subtab-btn ${this.subTab === "siswa" ? "active" : ""}" onclick="window.ViewsIdentity.setSubTab('siswa')">
            <i data-lucide="graduation-cap"></i><span>Identitas Siswa</span>
          </button>
        </div>
      </div>
      ${bodyHtml}
    `;
    if (window.lucide) window.lucide.createIcons();
  },

  // ========================== GURU ==========================
  renderGuru(snap) {
    const allGuru = window.Utils.sortTeachers(snap.teachers || []);
    const list = allGuru.filter((t) => this.matchQuery([t.nama, t.nip, t.nuptk, t.mapel, t.status, t.jabatan]));
    const rows = list.length ? list.map((t, i) => `
      <tr>
        <td class="text-center admin-only"><input type="checkbox" class="row-select-cb" data-id="${t.id}" ${this.selectedIds.has(t.id) ? "checked" : ""} onchange="window.ViewsIdentity.toggleSelect('${t.id}', this.checked)"></td>
        <td class="text-center">${i + 1}</td>
        <td><strong>${window.Utils.esc(t.nama)}</strong><div class="sub-cell">${window.Utils.esc(t.mapel || "-")}</div></td>
        <td>${window.Utils.esc(t.nip || "-")}<div class="sub-cell">NUPTK: ${window.Utils.esc(t.nuptk || "-")}</div></td>
        <td class="text-center">${window.Utils.esc(t.jk)}</td>
        <td>${window.Utils.esc(t.tempatLahir || "-")}<div class="sub-cell">${window.Utils.esc(t.tglLahir || "-")}</div></td>
        <td><span class="badge">${window.Utils.esc(t.status)}</span><div class="sub-cell">${window.Utils.esc(t.pangkat || "-")} / ${window.Utils.esc(t.golongan || "-")}</div></td>
        <td>${window.Utils.esc(t.jabatan || "-")}<div class="sub-cell">Sertifikasi: <strong>${window.Utils.esc(t.sertifikasi || "-")}</strong></div></td>
        <td>${window.Utils.esc(t.pendidikan || "-")} (${window.Utils.esc(t.tahunLulus || "-")})<div class="sub-cell">${window.Utils.esc(t.sekolahTerakhir || "-")}</div></td>
        <td class="actions-cell admin-only">
          <button class="icon-btn" title="Edit" onclick="window.ViewsIdentity.openGuruModal('${t.id}')"><i data-lucide="pencil"></i></button>
          <button class="icon-btn warn" title="Mutasi Keluar" onclick="window.ViewsIdentity.confirmMutasi('teachers','${t.id}','${window.Utils.esc(t.nama)}')"><i data-lucide="log-out"></i></button>
          <button class="icon-btn danger" title="Hapus" onclick="window.ViewsIdentity.deleteItem('teachers','${t.id}','${window.Utils.esc(t.nama)}')"><i data-lucide="trash-2"></i></button>
        </td>
      </tr>
    `).join("") : `<tr><td colspan="10" class="empty-cell">Belum ada data Guru pada bulan ini. Klik "Tambah Guru" untuk mengisi.</td></tr>`;

    return `
      <div class="glass-card">
        <div class="card-header">
          <div>
            <h3>Daftar Identitas Guru</h3>
            <p class="card-sub">Urutan otomatis: Kepala Sekolah → PNS → PPPK → Honor Sekolah • Menampilkan <strong>${list.length}</strong> dari <strong>${allGuru.length}</strong> Guru (Tanpa Batasan)</p>
          </div>
          <div class="btn-group">
            <button class="admin-only btn-primary" onclick="window.ViewsIdentity.openGuruModal()">
              <i data-lucide="plus"></i><span>Tambah Guru</span>
            </button>
            <button class="admin-only btn-secondary" onclick="window.ImportBulk.openBulkModal('teachers')">
              <i data-lucide="list-plus"></i><span>Tambah Massal</span>
            </button>
            <button class="admin-only btn-success" onclick="window.ImportBulk.openImportModal('teachers')">
              <i data-lucide="file-spreadsheet"></i><span>Import Excel</span>
            </button>
            <button class="btn-pdf" onclick="window.ViewsIdentity.printGuruPDF()">
              <i data-lucide="printer"></i><span>Cetak PDF</span>
            </button>
          </div>
        </div>
        <div class="search-row">
          <i data-lucide="search"></i>
          <input id="identitySearchInput" type="text" value="${window.Utils.esc(this.searchQuery)}" placeholder="Cari nama, NIP, NUPTK, mata pelajaran, status..." oninput="window.ViewsIdentity.setSearch(this.value)">
          ${this.searchQuery ? `<button class="btn-sm btn-secondary" onclick="window.ViewsIdentity.setSearch('')">Reset</button>` : ""}
        </div>
        <div id="bulkDeleteBar" class="bulk-delete-bar admin-only" style="display:none;">
          <span><strong id="bulkSelectedCount">0</strong> data dipilih</span>
          <div class="btn-group">
            <button type="button" class="btn-secondary btn-sm" onclick="window.ViewsIdentity.clearSelection()">Batal Pilih</button>
            <button type="button" class="btn-danger btn-sm" onclick="window.ViewsIdentity.deleteSelected()"><i data-lucide="trash-2"></i><span>Hapus Terpilih</span></button>
          </div>
        </div>
        <div class="table-wrap identity-table-wrap">
          <table class="data-table identity-table">
            <thead>
              <tr>
                <th class="col-cb admin-only"><input type="checkbox" title="Pilih Semua" onclick="window.ViewsIdentity.toggleSelectAll(this.checked)"></th><th class="col-no">No</th><th>Nama Lengkap / Mapel</th><th>NIP / NUPTK</th><th>L/P</th>
                <th>TTL</th><th>Status / Pangkat / Gol</th><th>Jabatan / Sertifikasi</th>
                <th>Pendidikan Terakhir</th><th class="admin-only">Aksi</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  openGuruModal(id = null) {
    if (!window.AdminAuth.requireAdmin("menambah/mengedit Identitas Guru")) return;
    const snap = window.DataStore.getCurrent();
    const d = id ? (snap.teachers || []).find((x) => x.id === id) || {} : {};

    const body = `
      <form id="guruForm" class="form-grid">
        <div class="form-group full-span"><label>Nama Lengkap</label><input required name="nama" value="${window.Utils.esc(d.nama || "")}" placeholder="Nama lengkap beserta gelar"></div>
        <div class="form-group"><label>NIP</label><input name="nip" value="${window.Utils.esc(d.nip || "")}" placeholder="NIP"></div>
        <div class="form-group"><label>NUPTK</label><input name="nuptk" value="${window.Utils.esc(d.nuptk || "")}" placeholder="NUPTK"></div>
        <div class="form-group"><label>Jenis Kelamin</label>
          <select name="jk">
            <option value="L" ${d.jk === "L" ? "selected" : ""}>Laki-laki (L)</option>
            <option value="P" ${d.jk === "P" ? "selected" : ""}>Perempuan (P)</option>
          </select>
        </div>
        <div class="form-group"><label>Agama</label>
          <select name="agama">${window.CONSTANTS.RELIGIONS.map((r) => `<option ${d.agama === r ? "selected" : ""}>${r}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Tempat Lahir</label><input name="tempatLahir" value="${window.Utils.esc(d.tempatLahir || "")}"></div>
        <div class="form-group"><label>Tanggal Lahir</label><input type="date" name="tglLahir" value="${window.Utils.esc(d.tglLahir || "")}"></div>
        <div class="form-group"><label>Status</label>
          <select name="status">${window.CONSTANTS.STATUS_GTK.map((s) => `<option ${d.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Pangkat</label><input name="pangkat" value="${window.Utils.esc(d.pangkat || "")}" placeholder="Contoh: Penata Muda Tk.I"></div>
        <div class="form-group"><label>Golongan Ruang</label>
          <select name="golongan">${window.CONSTANTS.GOLONGAN.map((g) => `<option ${d.golongan === g ? "selected" : ""}>${g}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Pendidikan Terakhir</label>
          ${this.renderEduField(d.pendidikan)}
        </div>
        <div class="form-group"><label>Tahun Lulus</label><input type="number" name="tahunLulus" value="${window.Utils.esc(d.tahunLulus || "")}"></div>
        <div class="form-group"><label>Nama Sekolah Terakhir</label><input name="sekolahTerakhir" value="${window.Utils.esc(d.sekolahTerakhir || "")}"></div>
        <div class="form-group full-span"><label>Mata Pelajaran Yang Diajarkan</label><input name="mapel" value="${window.Utils.esc(d.mapel || "")}" placeholder="Contoh: Matematika"></div>
        <div class="form-group full-span"><label>Jabatan (Tombol Navigasi)</label>${this.renderPillSelector("jabatan", window.CONSTANTS.JABATAN_GURU, d.jabatan || "Guru Mapel")}</div>
        <div class="form-group full-span"><label>Sertifikasi (Tombol Navigasi)</label>${this.renderPillSelector("sertifikasi", window.CONSTANTS.SERTIFIKASI, d.sertifikasi || "Belum")}</div>
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="save"></i> Simpan Guru</button>
        </div>
      </form>
    `;
    window.UI.openModal(id ? "Edit Identitas Guru" : "Tambah Identitas Guru", body);

    document.getElementById("guruForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const record = {
        id: id || window.Utils.genId("guru"),
        nama: fd.get("nama").trim(),
        nip: fd.get("nip").trim(),
        nuptk: fd.get("nuptk").trim(),
        jk: fd.get("jk"),
        agama: fd.get("agama"),
        tempatLahir: fd.get("tempatLahir").trim(),
        tglLahir: fd.get("tglLahir"),
        status: fd.get("status"),
        pangkat: fd.get("pangkat").trim(),
        golongan: fd.get("golongan"),
        pendidikan: this.readEduValue(fd),
        tahunLulus: fd.get("tahunLulus").trim(),
        sekolahTerakhir: fd.get("sekolahTerakhir").trim(),
        mapel: fd.get("mapel").trim(),
        jabatan: fd.get("jabatan") || "Guru Mapel",
        sertifikasi: fd.get("sertifikasi") || "Belum"
      };
      await window.DataStore.updateCurrentAndForward((s) => {
        s.teachers = s.teachers || [];
        const idx = s.teachers.findIndex((x) => x.id === record.id);
        if (idx >= 0) s.teachers[idx] = record;
        else s.teachers.push(record);
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`Identitas Guru "${record.nama}" berhasil disimpan.`, "success");
    });
  },

  printGuruPDF() {
    const list = window.Utils.sortTeachers(window.DataStore.getCurrent().teachers || []);
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    const rows = list.map((t, i) => `
      <tr>
        <td class="text-center">${i + 1}</td>
        <td>${window.Utils.esc(t.nama)}</td>
        <td>${window.Utils.esc(t.nip || "-")}</td>
        <td>${window.Utils.esc(t.nuptk || "-")}</td>
        <td class="text-center">${t.jk}</td>
        <td>${window.Utils.esc(t.tempatLahir || "-")}, ${window.Utils.esc(t.tglLahir || "-")}</td>
        <td>${window.Utils.esc(t.agama || "-")}</td>
        <td>${window.Utils.esc(t.pangkat || "-")}</td>
        <td class="text-center">${window.Utils.esc(t.golongan || "-")}</td>
        <td class="text-center">${window.Utils.esc(t.status || "-")}</td>
        <td>${window.Utils.esc(t.pendidikan || "-")} (${window.Utils.esc(t.tahunLulus || "-")})</td>
        <td>${window.Utils.esc(t.sekolahTerakhir || "-")}</td>
        <td>${window.Utils.esc(t.mapel || "-")}</td>
        <td>${window.Utils.esc(t.jabatan || "-")}</td>
        <td class="text-center">${window.Utils.esc(t.sertifikasi || "-")}</td>
      </tr>
    `).join("");
    const html = `<table>
      <thead><tr>
        <th>No</th><th>Nama Lengkap</th><th>NIP</th><th>NUPTK</th><th>L/P</th><th>TTL</th>
        <th>Agama</th><th>Pangkat</th><th>Gol</th><th>Status</th><th>Pend./Thn</th>
        <th>Sekolah Terakhir</th><th>Mapel</th><th>Jabatan</th><th>Sertifikasi</th>
      </tr></thead>
      <tbody>${rows || '<tr><td colspan="15" class="text-center">Data kosong</td></tr>'}</tbody>
    </table>`;
    window.PdfPrint.openPrintWindow("DAFTAR IDENTITAS GURU", `Periode: ${period}`, html);
  },

  // ========================== TENAGA KEPENDIDIKAN ==========================
  renderTendik(snap) {
    const allTendik = window.Utils.sortStaff(snap.staff || []);
    const list = allTendik.filter((s) => this.matchQuery([s.nama, s.nip, s.nuptk, s.status, s.jabatan]));
    const rows = list.length ? list.map((s, i) => `
      <tr>
        <td class="text-center admin-only"><input type="checkbox" class="row-select-cb" data-id="${s.id}" ${this.selectedIds.has(s.id) ? "checked" : ""} onchange="window.ViewsIdentity.toggleSelect('${s.id}', this.checked)"></td>
        <td class="text-center">${i + 1}</td>
        <td><strong>${window.Utils.esc(s.nama)}</strong></td>
        <td>${window.Utils.esc(s.nip || "-")}<div class="sub-cell">NUPTK: ${window.Utils.esc(s.nuptk || "-")}</div></td>
        <td class="text-center">${window.Utils.esc(s.jk)}</td>
        <td>${window.Utils.esc(s.tempatLahir || "-")}<div class="sub-cell">${window.Utils.esc(s.tglLahir || "-")}</div></td>
        <td><span class="badge">${window.Utils.esc(s.status)}</span><div class="sub-cell">${window.Utils.esc(s.pangkat || "-")} / ${window.Utils.esc(s.golongan || "-")}</div></td>
        <td>${window.Utils.esc(s.jabatan || "-")}</td>
        <td>${window.Utils.esc(s.pendidikan || "-")} (${window.Utils.esc(s.tahunLulus || "-")})<div class="sub-cell">${window.Utils.esc(s.sekolahTerakhir || "-")}</div></td>
        <td class="actions-cell admin-only">
          <button class="icon-btn" title="Edit" onclick="window.ViewsIdentity.openTendikModal('${s.id}')"><i data-lucide="pencil"></i></button>
          <button class="icon-btn warn" title="Mutasi Keluar" onclick="window.ViewsIdentity.confirmMutasi('staff','${s.id}','${window.Utils.esc(s.nama)}')"><i data-lucide="log-out"></i></button>
          <button class="icon-btn danger" title="Hapus" onclick="window.ViewsIdentity.deleteItem('staff','${s.id}','${window.Utils.esc(s.nama)}')"><i data-lucide="trash-2"></i></button>
        </td>
      </tr>
    `).join("") : `<tr><td colspan="10" class="empty-cell">Belum ada data Tenaga Kependidikan pada bulan ini.</td></tr>`;

    return `
      <div class="glass-card">
        <div class="card-header">
          <div>
            <h3>Daftar Identitas Tenaga Kependidikan</h3>
            <p class="card-sub">Urutan otomatis: PNS → PPPK → Honor Sekolah • Menampilkan <strong>${list.length}</strong> dari <strong>${allTendik.length}</strong> Tendik (Tanpa Batasan)</p>
          </div>
          <div class="btn-group">
            <button class="admin-only btn-primary" onclick="window.ViewsIdentity.openTendikModal()">
              <i data-lucide="plus"></i><span>Tambah Tendik</span>
            </button>
            <button class="admin-only btn-secondary" onclick="window.ImportBulk.openBulkModal('staff')">
              <i data-lucide="list-plus"></i><span>Tambah Massal</span>
            </button>
            <button class="admin-only btn-success" onclick="window.ImportBulk.openImportModal('staff')">
              <i data-lucide="file-spreadsheet"></i><span>Import Excel</span>
            </button>
            <button class="btn-pdf" onclick="window.ViewsIdentity.printTendikPDF()">
              <i data-lucide="printer"></i><span>Cetak PDF</span>
            </button>
          </div>
        </div>
        <div class="search-row">
          <i data-lucide="search"></i>
          <input id="identitySearchInput" type="text" value="${window.Utils.esc(this.searchQuery)}" placeholder="Cari nama, NIP, NUPTK, jabatan, status..." oninput="window.ViewsIdentity.setSearch(this.value)">
          ${this.searchQuery ? `<button class="btn-sm btn-secondary" onclick="window.ViewsIdentity.setSearch('')">Reset</button>` : ""}
        </div>
        <div id="bulkDeleteBar" class="bulk-delete-bar admin-only" style="display:none;">
          <span><strong id="bulkSelectedCount">0</strong> data dipilih</span>
          <div class="btn-group">
            <button type="button" class="btn-secondary btn-sm" onclick="window.ViewsIdentity.clearSelection()">Batal Pilih</button>
            <button type="button" class="btn-danger btn-sm" onclick="window.ViewsIdentity.deleteSelected()"><i data-lucide="trash-2"></i><span>Hapus Terpilih</span></button>
          </div>
        </div>
        <div class="table-wrap identity-table-wrap">
          <table class="data-table identity-table">
            <thead>
              <tr>
                <th class="col-cb admin-only"><input type="checkbox" title="Pilih Semua" onclick="window.ViewsIdentity.toggleSelectAll(this.checked)"></th><th class="col-no">No</th><th>Nama Lengkap</th><th>NIP / NUPTK</th><th>L/P</th>
                <th>TTL</th><th>Status / Pangkat / Gol</th><th>Jabatan</th>
                <th>Pendidikan Terakhir</th><th class="admin-only">Aksi</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  openTendikModal(id = null) {
    if (!window.AdminAuth.requireAdmin("menambah/mengedit Tenaga Kependidikan")) return;
    const snap = window.DataStore.getCurrent();
    const d = id ? (snap.staff || []).find((x) => x.id === id) || {} : {};

    const body = `
      <form id="tendikForm" class="form-grid">
        <div class="form-group full-span"><label>Nama Lengkap</label><input required name="nama" value="${window.Utils.esc(d.nama || "")}"></div>
        <div class="form-group"><label>NIP</label><input name="nip" value="${window.Utils.esc(d.nip || "")}"></div>
        <div class="form-group"><label>NUPTK</label><input name="nuptk" value="${window.Utils.esc(d.nuptk || "")}"></div>
        <div class="form-group"><label>Jenis Kelamin</label>
          <select name="jk">
            <option value="L" ${d.jk === "L" ? "selected" : ""}>Laki-laki (L)</option>
            <option value="P" ${d.jk === "P" ? "selected" : ""}>Perempuan (P)</option>
          </select>
        </div>
        <div class="form-group"><label>Agama</label>
          <select name="agama">${window.CONSTANTS.RELIGIONS.map((r) => `<option ${d.agama === r ? "selected" : ""}>${r}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Tempat Lahir</label><input name="tempatLahir" value="${window.Utils.esc(d.tempatLahir || "")}"></div>
        <div class="form-group"><label>Tanggal Lahir</label><input type="date" name="tglLahir" value="${window.Utils.esc(d.tglLahir || "")}"></div>
        <div class="form-group"><label>Status</label>
          <select name="status">${window.CONSTANTS.STATUS_GTK.map((s) => `<option ${d.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Pangkat</label><input name="pangkat" value="${window.Utils.esc(d.pangkat || "")}"></div>
        <div class="form-group"><label>Golongan Ruang</label>
          <select name="golongan">${window.CONSTANTS.GOLONGAN.map((g) => `<option ${d.golongan === g ? "selected" : ""}>${g}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Pendidikan Terakhir</label>
          ${this.renderEduField(d.pendidikan)}
        </div>
        <div class="form-group"><label>Tahun Lulus</label><input type="number" name="tahunLulus" value="${window.Utils.esc(d.tahunLulus || "")}"></div>
        <div class="form-group"><label>Nama Sekolah Terakhir</label><input name="sekolahTerakhir" value="${window.Utils.esc(d.sekolahTerakhir || "")}"></div>
        <div class="form-group full-span"><label>Jabatan (Tombol Navigasi)</label>${this.renderPillSelector("jabatan", window.CONSTANTS.JABATAN_TENDIK, d.jabatan || "Petugas TU")}</div>
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="save"></i> Simpan Tendik</button>
        </div>
      </form>
    `;
    window.UI.openModal(id ? "Edit Tenaga Kependidikan" : "Tambah Tenaga Kependidikan", body);

    document.getElementById("tendikForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const record = {
        id: id || window.Utils.genId("tendik"),
        nama: fd.get("nama").trim(),
        nip: fd.get("nip").trim(),
        nuptk: fd.get("nuptk").trim(),
        jk: fd.get("jk"),
        agama: fd.get("agama"),
        tempatLahir: fd.get("tempatLahir").trim(),
        tglLahir: fd.get("tglLahir"),
        status: fd.get("status"),
        pangkat: fd.get("pangkat").trim(),
        golongan: fd.get("golongan"),
        pendidikan: this.readEduValue(fd),
        tahunLulus: fd.get("tahunLulus").trim(),
        sekolahTerakhir: fd.get("sekolahTerakhir").trim(),
        jabatan: fd.get("jabatan") || "Petugas TU"
      };
      await window.DataStore.updateCurrentAndForward((s) => {
        s.staff = s.staff || [];
        const idx = s.staff.findIndex((x) => x.id === record.id);
        if (idx >= 0) s.staff[idx] = record;
        else s.staff.push(record);
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`Data Tenaga Kependidikan "${record.nama}" tersimpan.`, "success");
    });
  },

  printTendikPDF() {
    const list = window.Utils.sortStaff(window.DataStore.getCurrent().staff || []);
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    const rows = list.map((s, i) => `
      <tr>
        <td class="text-center">${i + 1}</td>
        <td>${window.Utils.esc(s.nama)}</td>
        <td>${window.Utils.esc(s.nip || "-")}</td>
        <td>${window.Utils.esc(s.nuptk || "-")}</td>
        <td class="text-center">${s.jk}</td>
        <td>${window.Utils.esc(s.tempatLahir || "-")}, ${window.Utils.esc(s.tglLahir || "-")}</td>
        <td>${window.Utils.esc(s.agama || "-")}</td>
        <td>${window.Utils.esc(s.pangkat || "-")}</td>
        <td class="text-center">${window.Utils.esc(s.golongan || "-")}</td>
        <td class="text-center">${window.Utils.esc(s.status || "-")}</td>
        <td>${window.Utils.esc(s.pendidikan || "-")} (${window.Utils.esc(s.tahunLulus || "-")})</td>
        <td>${window.Utils.esc(s.sekolahTerakhir || "-")}</td>
        <td>${window.Utils.esc(s.jabatan || "-")}</td>
      </tr>
    `).join("");
    const html = `<table>
      <thead><tr>
        <th>No</th><th>Nama Lengkap</th><th>NIP</th><th>NUPTK</th><th>L/P</th><th>TTL</th>
        <th>Agama</th><th>Pangkat</th><th>Gol</th><th>Status</th><th>Pend./Thn</th>
        <th>Sekolah Terakhir</th><th>Jabatan</th>
      </tr></thead>
      <tbody>${rows || '<tr><td colspan="13" class="text-center">Data kosong</td></tr>'}</tbody>
    </table>`;
    window.PdfPrint.openPrintWindow("DAFTAR IDENTITAS TENAGA KEPENDIDIKAN", `Periode: ${period}`, html);
  },

  // ========================== SISWA ==========================
  renderSiswa(snap) {
    const allSiswa = window.Utils.sortStudents(snap.students || []);
    let list = allSiswa;
    if (this.filterKelas !== "ALL") list = list.filter((s) => s.kelas === this.filterKelas);
    list = list.filter((s) => this.matchQuery([s.nama, s.nis, s.nisn, s.kelas, s.sekolahAsal, s.ayah?.nama, s.ibu?.nama]));

    const filterBtns = ["ALL", ...window.CONSTANTS.CLASSES].map((c) => `
      <button class="pill-choice ${this.filterKelas === c ? "active" : ""}" onclick="window.ViewsIdentity.setFilterKelas('${c}')">${c === "ALL" ? "Semua Kelas" : c}</button>
    `).join("");

    const rows = list.length ? list.map((s, i) => {
      const usia = window.Utils.calcAge(s.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth);
      return `
        <tr>
          <td class="text-center admin-only"><input type="checkbox" class="row-select-cb" data-id="${s.id}" ${this.selectedIds.has(s.id) ? "checked" : ""} onchange="window.ViewsIdentity.toggleSelect('${s.id}', this.checked)"></td>
          <td class="text-center">${i + 1}</td>
          <td><strong>${window.Utils.esc(s.nama)}</strong><div class="sub-cell">Asal: ${window.Utils.esc(s.sekolahAsal || "-")}</div></td>
          <td>${window.Utils.esc(s.nis || "-")}<div class="sub-cell">NISN: ${window.Utils.esc(s.nisn || "-")}</div></td>
          <td class="text-center"><span class="badge">${window.Utils.esc(s.kelas)}</span></td>
          <td class="text-center">${window.Utils.esc(s.jk)}</td>
          <td>${window.Utils.esc(s.tempatLahir || "-")}<div class="sub-cell">${window.Utils.esc(s.tglLahir || "-")} • <strong>${usia !== "" ? usia + " thn" : "-"}</strong></div></td>
          <td>${window.Utils.esc(s.agama || "-")}</td>
          <td>Ayah: ${window.Utils.esc(s.ayah?.nama || "-")}<div class="sub-cell">${window.Utils.esc(s.ayah?.pekerjaan || "-")} • ${window.Utils.esc(s.ayah?.penghasilan || "-")}</div></td>
          <td>Ibu: ${window.Utils.esc(s.ibu?.nama || "-")}<div class="sub-cell">${window.Utils.esc(s.ibu?.pekerjaan || "-")}</div></td>
          <td class="actions-cell admin-only">
            <button class="icon-btn" title="Edit" onclick="window.ViewsIdentity.openSiswaModal('${s.id}')"><i data-lucide="pencil"></i></button>
            <button class="icon-btn warn" title="Mutasi Keluar" onclick="window.ViewsIdentity.confirmMutasi('students','${s.id}','${window.Utils.esc(s.nama)}')"><i data-lucide="log-out"></i></button>
            <button class="icon-btn danger" title="Hapus" onclick="window.ViewsIdentity.deleteItem('students','${s.id}','${window.Utils.esc(s.nama)}')"><i data-lucide="trash-2"></i></button>
          </td>
        </tr>
      `;
    }).join("") : `<tr><td colspan="11" class="empty-cell">Belum ada data Siswa pada filter ini.</td></tr>`;

    return `
      <div class="glass-card">
        <div class="card-header">
          <div>
            <h3>Daftar Identitas Siswa</h3>
            <p class="card-sub">Urutan otomatis berdasarkan Abjad • Usia otomatis • Menampilkan <strong>${list.length}</strong> dari <strong>${allSiswa.length}</strong> Siswa (Tanpa Batasan)</p>
          </div>
          <div class="btn-group">
            <button class="admin-only btn-primary" onclick="window.ViewsIdentity.openSiswaModal()">
              <i data-lucide="plus"></i><span>Tambah Siswa</span>
            </button>
            <button class="admin-only btn-secondary" onclick="window.ImportBulk.openBulkModal('students')">
              <i data-lucide="list-plus"></i><span>Tambah Massal</span>
            </button>
            <button class="admin-only btn-success" onclick="window.ImportBulk.openImportModal('students')">
              <i data-lucide="file-spreadsheet"></i><span>Import Excel</span>
            </button>
            <button class="btn-pdf" onclick="window.ViewsIdentity.printSiswaPDF()">
              <i data-lucide="printer"></i><span>Cetak PDF</span>
            </button>
          </div>
        </div>
        <div class="search-row">
          <i data-lucide="search"></i>
          <input id="identitySearchInput" type="text" value="${window.Utils.esc(this.searchQuery)}" placeholder="Cari nama siswa, NIS, NISN, kelas, nama orang tua..." oninput="window.ViewsIdentity.setSearch(this.value)">
          ${this.searchQuery ? `<button class="btn-sm btn-secondary" onclick="window.ViewsIdentity.setSearch('')">Reset</button>` : ""}
        </div>
        <div class="pill-choice-group filter-bar">${filterBtns}</div>
        <div id="bulkDeleteBar" class="bulk-delete-bar admin-only" style="display:none;">
          <span><strong id="bulkSelectedCount">0</strong> data dipilih</span>
          <div class="btn-group">
            <button type="button" class="btn-secondary btn-sm" onclick="window.ViewsIdentity.clearSelection()">Batal Pilih</button>
            <button type="button" class="btn-danger btn-sm" onclick="window.ViewsIdentity.deleteSelected()"><i data-lucide="trash-2"></i><span>Hapus Terpilih</span></button>
          </div>
        </div>
        <div class="table-wrap identity-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th class="col-cb admin-only"><input type="checkbox" title="Pilih Semua" onclick="window.ViewsIdentity.toggleSelectAll(this.checked)"></th><th class="col-no">No</th><th>Nama Siswa</th><th>NIS / NISN</th><th>Kelas</th><th>L/P</th>
                <th>TTL & Usia</th><th>Agama</th><th>Identitas Ayah</th><th>Identitas Ibu</th><th class="admin-only">Aksi</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  openSiswaModal(id = null) {
    if (!window.AdminAuth.requireAdmin("menambah/mengedit Identitas Siswa")) return;
    const snap = window.DataStore.getCurrent();
    const d = id ? (snap.students || []).find((x) => x.id === id) || {} : {};
    const ayah = d.ayah || {};
    const ibu = d.ibu || {};
    const autoAge = window.Utils.calcAge(d.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth);

    const body = `
      <form id="siswaForm" class="form-grid">
        <div class="form-section-title full-span">A. Data Siswa</div>
        <div class="form-group full-span"><label>Nama Siswa</label><input required name="nama" value="${window.Utils.esc(d.nama || "")}"></div>
        <div class="form-group"><label>NIS</label><input name="nis" value="${window.Utils.esc(d.nis || "")}"></div>
        <div class="form-group"><label>NISN</label><input name="nisn" value="${window.Utils.esc(d.nisn || "")}"></div>
        <div class="form-group"><label>Kelas</label>
          <select name="kelas">${window.CONSTANTS.CLASSES.map((c) => `<option ${d.kelas === c ? "selected" : ""}>${c}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Jenis Kelamin</label>
          <select name="jk">
            <option value="L" ${d.jk === "L" ? "selected" : ""}>Laki-laki (L)</option>
            <option value="P" ${d.jk === "P" ? "selected" : ""}>Perempuan (P)</option>
          </select>
        </div>
        <div class="form-group"><label>Tempat Lahir</label><input name="tempatLahir" value="${window.Utils.esc(d.tempatLahir || "")}"></div>
        <div class="form-group"><label>Tanggal Lahir</label><input type="date" id="inputTglLahirSiswa" name="tglLahir" value="${window.Utils.esc(d.tglLahir || "")}" oninput="window.ViewsIdentity.updateAgePreview(this.value)"></div>
        <div class="form-group"><label>Usia (Otomatis, Terkunci)</label><input id="previewUsiaSiswa" readonly value="${autoAge !== "" ? autoAge + " Tahun" : "-"}" class="readonly-field"></div>
        <div class="form-group"><label>Agama</label>
          <select name="agama">${window.CONSTANTS.RELIGIONS.map((r) => `<option ${d.agama === r ? "selected" : ""}>${r}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Sekolah Asal</label><input name="sekolahAsal" value="${window.Utils.esc(d.sekolahAsal || "")}"></div>
        <div class="form-group"><label>Keterangan Mutasi Masuk/Keluar</label><input name="mutasiKeterangan" value="${window.Utils.esc(d.mutasiKeterangan || "")}" placeholder="Opsional"></div>

        <div class="form-section-title full-span">B. Identitas Ayah</div>
        <div class="form-group"><label>Nama Ayah</label><input name="ayah_nama" value="${window.Utils.esc(ayah.nama || "")}"></div>
        <div class="form-group"><label>Tahun Lahir Ayah</label><input type="number" name="ayah_tahunLahir" value="${window.Utils.esc(ayah.tahunLahir || "")}"></div>
        <div class="form-group full-span"><label>Pendidikan Terakhir Ayah</label>${this.renderPillSelector("ayah_pendidikan", window.CONSTANTS.EDU_PARENT, ayah.pendidikan || "", true)}</div>
        <div class="form-group full-span"><label>Pekerjaan Ayah</label>${this.renderPillSelector("ayah_pekerjaan", window.CONSTANTS.JOB_PARENT, ayah.pekerjaan || "", true)}</div>
        <div class="form-group full-span"><label>Penghasilan Ayah</label>${this.renderPillSelector("ayah_penghasilan", window.CONSTANTS.INCOME_PARENT, ayah.penghasilan || "")}</div>

        <div class="form-section-title full-span">C. Identitas Ibu</div>
        <div class="form-group"><label>Nama Ibu</label><input name="ibu_nama" value="${window.Utils.esc(ibu.nama || "")}"></div>
        <div class="form-group"><label>Tahun Lahir Ibu</label><input type="number" name="ibu_tahunLahir" value="${window.Utils.esc(ibu.tahunLahir || "")}"></div>
        <div class="form-group full-span"><label>Pendidikan Terakhir Ibu</label>${this.renderPillSelector("ibu_pendidikan", window.CONSTANTS.EDU_PARENT, ibu.pendidikan || "", true)}</div>
        <div class="form-group full-span"><label>Pekerjaan Ibu</label>${this.renderPillSelector("ibu_pekerjaan", window.CONSTANTS.JOB_PARENT, ibu.pekerjaan || "", true)}</div>
        <div class="form-group full-span"><label>Penghasilan Ibu</label>${this.renderPillSelector("ibu_penghasilan", window.CONSTANTS.INCOME_PARENT, ibu.penghasilan || "")}</div>

        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="save"></i> Simpan Siswa</button>
        </div>
      </form>
    `;
    window.UI.openModal(id ? "Edit Identitas Siswa" : "Tambah Identitas Siswa", body, true);

    document.getElementById("siswaForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const record = {
        id: id || window.Utils.genId("siswa"),
        nama: fd.get("nama").trim(),
        nis: fd.get("nis").trim(),
        nisn: fd.get("nisn").trim(),
        kelas: fd.get("kelas"),
        jk: fd.get("jk"),
        tempatLahir: fd.get("tempatLahir").trim(),
        tglLahir: fd.get("tglLahir"),
        agama: fd.get("agama"),
        sekolahAsal: fd.get("sekolahAsal").trim(),
        mutasiKeterangan: fd.get("mutasiKeterangan").trim(),
        ayah: {
          nama: fd.get("ayah_nama").trim(),
          tahunLahir: fd.get("ayah_tahunLahir").trim(),
          pendidikan: this.readPillValue(fd, "ayah_pendidikan"),
          pekerjaan: this.readPillValue(fd, "ayah_pekerjaan"),
          penghasilan: fd.get("ayah_penghasilan")
        },
        ibu: {
          nama: fd.get("ibu_nama").trim(),
          tahunLahir: fd.get("ibu_tahunLahir").trim(),
          pendidikan: this.readPillValue(fd, "ibu_pendidikan"),
          pekerjaan: this.readPillValue(fd, "ibu_pekerjaan"),
          penghasilan: fd.get("ibu_penghasilan")
        }
      };
      await window.DataStore.updateCurrentAndForward((s) => {
        s.students = s.students || [];
        const idx = s.students.findIndex((x) => x.id === record.id);
        if (idx >= 0) s.students[idx] = record;
        else s.students.push(record);
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`Data Siswa "${record.nama}" berhasil disimpan.`, "success");
    });
  },

  updateAgePreview(dob) {
    const el = document.getElementById("previewUsiaSiswa");
    if (!el) return;
    const age = window.Utils.calcAge(dob, window.DataStore.currentYear, window.DataStore.currentMonth);
    el.value = age !== "" ? `${age} Tahun` : "-";
  },

  printSiswaPDF() {
    let list = window.Utils.sortStudents(window.DataStore.getCurrent().students || []);
    if (this.filterKelas !== "ALL") list = list.filter((s) => s.kelas === this.filterKelas);
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    const rows = list.map((s, i) => `
      <tr>
        <td class="text-center">${i + 1}</td>
        <td>${window.Utils.esc(s.nama)}</td>
        <td>${window.Utils.esc(s.nis || "-")}</td>
        <td>${window.Utils.esc(s.nisn || "-")}</td>
        <td class="text-center">${window.Utils.esc(s.kelas)}</td>
        <td class="text-center">${s.jk}</td>
        <td>${window.Utils.esc(s.tempatLahir || "-")}, ${window.Utils.esc(s.tglLahir || "-")}</td>
        <td class="text-center">${window.Utils.calcAge(s.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth)}</td>
        <td>${window.Utils.esc(s.agama || "-")}</td>
        <td>${window.Utils.esc(s.sekolahAsal || "-")}</td>
        <td>${window.Utils.esc(s.ayah?.nama || "-")} (${window.Utils.esc(s.ayah?.pekerjaan || "-")})</td>
        <td>${window.Utils.esc(s.ibu?.nama || "-")} (${window.Utils.esc(s.ibu?.pekerjaan || "-")})</td>
      </tr>
    `).join("");
    const html = `<table>
      <thead><tr>
        <th>No</th><th>Nama Siswa</th><th>NIS</th><th>NISN</th><th>Kelas</th><th>L/P</th>
        <th>TTL</th><th>Usia</th><th>Agama</th><th>Sekolah Asal</th><th>Ayah</th><th>Ibu</th>
      </tr></thead>
      <tbody>${rows || '<tr><td colspan="12" class="text-center">Data kosong</td></tr>'}</tbody>
    </table>`;
    window.PdfPrint.openPrintWindow("DAFTAR IDENTITAS SISWA", `Periode: ${period} | Filter Kelas: ${this.filterKelas}`, html);
  },

  async confirmMutasi(type, id, nama) {
    if (!window.AdminAuth.requireAdmin("melakukan Mutasi Keluar")) return;
    const reason = prompt(`Alasan mutasi keluar untuk "${nama}":`, "Mutasi Keluar");
    if (reason === null) return;
    await window.DataStore.mutateOut(type, id, reason);
  },

  async deleteItem(type, id, nama) {
    if (!window.AdminAuth.requireAdmin("menghapus data")) return;
    if (!confirm(`Hapus permanen "${nama}" mulai bulan ini ke depan?`)) return;
    await window.DataStore.updateCurrentAndForward((s) => {
      s[type] = (s[type] || []).filter((x) => x.id !== id);
      return s;
    });
    window.UI.toast(`"${nama}" berhasil dihapus.`, "info");
  }
};
