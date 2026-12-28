// ============================================================================
// KATEGORI: DATA UMUM
// 8 bagian data umum dalam kondisi awal kosong, dapat diedit/dilihat/dihapus
// Mengikuti aturan carry-forward bulan M -> bulan berikutnya (tidak ubah bulan lalu).
// ============================================================================

window.ViewsGeneral = {
  sections: [
    {
      key: "identitasSekolah",
      title: "Identitas Sekolah",
      icon: "school",
      fields: [
        { k: "namaSekolah", label: "Nama Sekolah" },
        { k: "nss", label: "NSS" },
        { k: "npsn", label: "NPSN" },
        { k: "alamatJalan", label: "Alamat Jalan" },
        { k: "desa", label: "Desa" },
        { k: "kecamatan", label: "Kecamatan" },
        { k: "kabupaten", label: "Kabupaten" },
        { k: "provinsi", label: "Provinsi" },
        { k: "statusSekolah", label: "Status Sekolah" },
        { k: "tahunBerdiri", label: "Tahun Berdiri", type: "number" }
      ]
    },
    {
      key: "akreditasi",
      title: "Akreditasi Sekolah",
      icon: "award",
      fields: [
        { k: "tahun", label: "Tahun Akreditasi", type: "number" },
        { k: "sk", label: "SK Akreditasi" },
        { k: "tanggal", label: "Tanggal Akreditasi", type: "date" }
      ]
    },
    {
      key: "skPendirian",
      title: "SK Pendirian Sekolah",
      icon: "file-text",
      fields: [
        { k: "nomor", label: "Nomor SK Pendirian" },
        { k: "tanggal", label: "Tanggal SK Pendirian", type: "date" }
      ]
    },
    {
      key: "kepemilikanTanah",
      title: "SK Kepemilikan Tanah Sekolah",
      icon: "map-pin",
      fields: [
        { k: "luas", label: "Luas Tanah" },
        { k: "status", label: "Status Kepemilikan Tanah" }
      ]
    },
    {
      key: "kepalaSekolah",
      title: "Identitas Kepala Sekolah",
      icon: "user-square",
      fields: [
        { k: "nama", label: "Nama Kepala Sekolah (Beserta Gelar)" },
        { k: "nip", label: "NIP Kepala Sekolah" },
        { k: "noHp", label: "No. HP Kepala Sekolah" },
        { k: "nomorSk", label: "Nomor SK Kepala Sekolah" },
        { k: "tanggalSk", label: "Tanggal SK Kepala Sekolah", type: "date" }
      ]
    },
    {
      key: "bendahara",
      title: "Identitas Bendahara Sekolah",
      icon: "wallet",
      fields: [
        { k: "nama", label: "Nama Bendahara Sekolah" },
        { k: "nip", label: "NIP Bendahara Sekolah" }
      ]
    },
    {
      key: "komite",
      title: "Identitas Komite Sekolah",
      icon: "users",
      fields: [
        { k: "nama", label: "Nama Komite Sekolah" }
      ]
    },
    {
      key: "rekening",
      title: "Rekening Sekolah",
      icon: "landmark",
      fields: [
        { k: "namaBank", label: "Nama Bank" },
        { k: "nomorRekening", label: "Nomor Rekening Bank" }
      ]
    }
  ],

  render(container) {
    const snap = window.DataStore.getCurrent();
    const g = snap.general || {};
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    const canEdit = window.AdminAuth.canEdit();

    const cardsHtml = this.sections.map((sec) => {
      const data = g[sec.key] || {};
      const rowsHtml = sec.fields.map((f) => {
        const val = data[f.k] || "";
        return `
          <div class="kv-row">
            <span class="kv-label">${f.label}</span>
            <span class="kv-value">${val ? window.Utils.esc(val) : '<em class="muted">Belum diisi</em>'}</span>
          </div>`;
      }).join("");

      return `
        <div class="glass-card general-card">
          <div class="card-header">
            <div class="title-with-icon">
              <div class="mini-icon grad-1"><i data-lucide="${sec.icon}"></i></div>
              <h3>${sec.title}</h3>
            </div>
            <div class="btn-group admin-only">
              <button class="btn-sm btn-primary" onclick="window.ViewsGeneral.openEdit('${sec.key}')">
                <i data-lucide="pencil"></i><span>Edit</span>
              </button>
              <button class="btn-sm btn-danger" onclick="window.ViewsGeneral.clearSection('${sec.key}')">
                <i data-lucide="trash-2"></i><span>Hapus</span>
              </button>
            </div>
          </div>
          <div class="kv-list">${rowsHtml}</div>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Data Umum Sekolah</h2>
          <p class="card-sub">Periode ${period} • Perubahan hanya berlaku untuk bulan ini dan bulan berikutnya${!canEdit ? " • Mode Baca Saja" : ""}</p>
        </div>
        <button class="btn-pdf" onclick="window.ViewsGeneral.printPDF()">
          <i data-lucide="printer"></i><span>Cetak PDF Data Umum</span>
        </button>
      </div>
      <div class="general-grid">${cardsHtml}</div>
    `;
    if (window.lucide) window.lucide.createIcons();
  },

  openEdit(secKey) {
    if (!window.AdminAuth.requireAdmin("mengedit Data Umum")) return;
    const sec = this.sections.find((s) => s.key === secKey);
    if (!sec) return;
    const current = window.DataStore.getCurrent().general?.[secKey] || {};

    const fieldsHtml = sec.fields.map((f) => `
      <div class="form-group">
        <label>${f.label}</label>
        <input type="${f.type || "text"}" name="${f.k}" value="${window.Utils.esc(current[f.k] || "")}" placeholder="Masukkan ${f.label}">
      </div>
    `).join("");

    window.UI.openModal(
      `Edit ${sec.title}`,
      `<form id="generalEditForm" class="form-grid">${fieldsHtml}
        <div class="form-actions full-span">
          <button type="button" class="btn-secondary" onclick="window.UI.closeModal()">Batal</button>
          <button type="submit" class="btn-primary"><i data-lucide="save"></i> Simpan Data</button>
        </div>
      </form>`
    );

    document.getElementById("generalEditForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const updated = {};
      sec.fields.forEach((f) => { updated[f.k] = (fd.get(f.k) || "").trim(); });
      await window.DataStore.updateCurrentAndForward((s) => {
        s.general[secKey] = updated;
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`${sec.title} tersimpan (berlaku bulan ini & selanjutnya).`, "success");
    });
  },

  async clearSection(secKey) {
    if (!window.AdminAuth.requireAdmin("menghapus Data Umum")) return;
    const sec = this.sections.find((s) => s.key === secKey);
    if (!confirm(`Hapus seluruh isi ${sec.title} mulai bulan ini ke depan?`)) return;
    const empty = {};
    sec.fields.forEach((f) => { empty[f.k] = ""; });
    await window.DataStore.updateCurrentAndForward((s) => {
      s.general[secKey] = empty;
      return s;
    });
    window.UI.toast(`${sec.title} berhasil dikosongkan.`, "info");
  },

  printPDF() {
    const snap = window.DataStore.getCurrent();
    const g = snap.general || {};
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let html = "";
    this.sections.forEach((sec) => {
      const data = g[sec.key] || {};
      html += `<div class="section-bar">${sec.title}</div><table class="kv-table">`;
      sec.fields.forEach((f) => {
        const val = data[f.k] || "-";
        html += `<tr><td class="label">${f.label}</td><td>${window.Utils.esc(val)}</td></tr>`;
      });
      html += `</table>`;
    });
    window.PdfPrint.openPrintWindow("DAFTAR DATA UMUM SEKOLAH", `Periode: ${period}`, html);
  }
};
