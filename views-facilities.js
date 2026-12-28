// ============================================================================
// KATEGORI: SARANA DAN PRASARANA (14 Jenis Ruang) & PERPUSTAKAAN (12 Kategori)
// Kondisi awal 0, dapat diedit/dilihat/dihapus + Cetak PDF A4 Landscape.
// ============================================================================

window.ViewsFacilities = {
  renderSarpras(container) {
    const snap = window.DataStore.getCurrent();
    const sp = snap.sarpras || {};
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let tJ = 0, tB = 0, tR = 0, tK = 0;

    const rows = window.CONSTANTS.SARPRAS_LIST.map((item, i) => {
      const d = sp[item.key] || { jumlah: 0, rusakBerat: 0, rusakRingan: 0 };
      const j = Number(d.jumlah) || 0;
      const b = Number(d.rusakBerat) || 0;
      const r = Number(d.rusakRingan) || 0;
      const baik = Math.max(0, j - b - r);
      tJ += j; tB += b; tR += r; tK += baik;
      return `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td><strong>${item.label}</strong></td>
          <td class="text-center">${j}</td>
          <td class="text-center text-red">${b}</td>
          <td class="text-center text-amber">${r}</td>
          <td class="text-center text-green"><strong>${baik}</strong></td>
          <td class="actions-cell admin-only">
            <button class="icon-btn" title="Edit" onclick="window.ViewsFacilities.editSarpras('${item.key}')"><i data-lucide="pencil"></i></button>
            <button class="icon-btn danger" title="Reset ke 0" onclick="window.ViewsFacilities.resetSarpras('${item.key}')"><i data-lucide="trash-2"></i></button>
          </td>
        </tr>
      `;
    }).join("");

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Sarana dan Prasarana Sekolah</h2>
          <p class="card-sub">Periode ${period} • Kondisi awal 0 • Perubahan diteruskan ke bulan berikutnya</p>
        </div>
        <button class="btn-pdf" onclick="window.ViewsFacilities.printSarprasPDF()">
          <i data-lucide="printer"></i><span>Cetak PDF Sarpras</span>
        </button>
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
  },

  editSarpras(key) {
    if (!window.AdminAuth.requireAdmin("mengedit Sarana dan Prasarana")) return;
    const item = window.CONSTANTS.SARPRAS_LIST.find((s) => s.key === key);
    const d = window.DataStore.getCurrent().sarpras?.[key] || { jumlah: 0, rusakBerat: 0, rusakRingan: 0 };

    window.UI.openModal(
      `Edit ${item.label}`,
      `<form id="sarprasForm" class="form-grid">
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
        s.sarpras = s.sarpras || {};
        s.sarpras[key] = val;
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`${item.label} berhasil diperbarui.`, "success");
    });
  },

  async resetSarpras(key) {
    if (!window.AdminAuth.requireAdmin("menghapus data Sarpras")) return;
    const item = window.CONSTANTS.SARPRAS_LIST.find((s) => s.key === key);
    if (!confirm(`Reset nilai ${item.label} menjadi 0 mulai bulan ini ke depan?`)) return;
    await window.DataStore.updateCurrentAndForward((s) => {
      s.sarpras[key] = { jumlah: 0, rusakBerat: 0, rusakRingan: 0 };
      return s;
    });
    window.UI.toast(`${item.label} direset ke 0.`, "info");
  },

  printSarprasPDF() {
    const snap = window.DataStore.getCurrent();
    const sp = snap.sarpras || {};
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    let tJ = 0, tB = 0, tR = 0, tK = 0;
    const rows = window.CONSTANTS.SARPRAS_LIST.map((item, i) => {
      const d = sp[item.key] || {};
      const j = Number(d.jumlah) || 0, b = Number(d.rusakBerat) || 0, r = Number(d.rusakRingan) || 0;
      const k = Math.max(0, j - b - r);
      tJ += j; tB += b; tR += r; tK += k;
      return `<tr><td class="text-center">${i + 1}</td><td>${item.label}</td><td class="text-center">${j}</td><td class="text-center">${b}</td><td class="text-center">${r}</td><td class="text-center">${k}</td></tr>`;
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
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;

    const rows = window.CONSTANTS.BOOKS_LIST.map((b, i) => {
      const d = books[b.key];
      if (b.hasClasses) {
        const c7 = d?.VII || { jumlah: 0, rusak: 0, baik: 0 };
        const c8 = d?.VIII || { jumlah: 0, rusak: 0, baik: 0 };
        const c9 = d?.IX || { jumlah: 0, rusak: 0, baik: 0 };
        return `
          <tr>
            <td class="text-center">${i + 1}</td>
            <td><strong>${b.label}</strong></td>
            <td class="text-center">${c7.jumlah} / <span class="text-red">${c7.rusak}</span> / <span class="text-green">${c7.baik}</span></td>
            <td class="text-center">${c8.jumlah} / <span class="text-red">${c8.rusak}</span> / <span class="text-green">${c8.baik}</span></td>
            <td class="text-center">${c9.jumlah} / <span class="text-red">${c9.rusak}</span> / <span class="text-green">${c9.baik}</span></td>
            <td class="actions-cell admin-only">
              <button class="icon-btn" title="Edit" onclick="window.ViewsFacilities.editBook('${b.key}')"><i data-lucide="pencil"></i></button>
              <button class="icon-btn danger" title="Reset ke 0" onclick="window.ViewsFacilities.resetBook('${b.key}')"><i data-lucide="trash-2"></i></button>
            </td>
          </tr>
        `;
      } else {
        const cl = d || { jumlah: 0, rusak: 0, baik: 0 };
        return `
          <tr>
            <td class="text-center">${i + 1}</td>
            <td><strong>${b.label}</strong><div class="sub-cell">Tidak berdasarkan kelas</div></td>
            <td colspan="3" class="text-center">Jumlah: <strong>${cl.jumlah}</strong> &nbsp;|&nbsp; Rusak: <span class="text-red"><strong>${cl.rusak}</strong></span> &nbsp;|&nbsp; Baik: <span class="text-green"><strong>${cl.baik}</strong></span></td>
            <td class="actions-cell admin-only">
              <button class="icon-btn" title="Edit" onclick="window.ViewsFacilities.editBook('${b.key}')"><i data-lucide="pencil"></i></button>
              <button class="icon-btn danger" title="Reset ke 0" onclick="window.ViewsFacilities.resetBook('${b.key}')"><i data-lucide="trash-2"></i></button>
            </td>
          </tr>
        `;
      }
    }).join("");

    container.innerHTML = `
      <div class="section-top-bar">
        <div>
          <h2>Inventaris Buku Perpustakaan</h2>
          <p class="card-sub">Periode ${period} • Format kolom: Jumlah / Rusak / Baik</p>
        </div>
        <button class="btn-pdf" onclick="window.ViewsFacilities.printBooksPDF()">
          <i data-lucide="printer"></i><span>Cetak PDF Perpustakaan</span>
        </button>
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
  },

  editBook(key) {
    if (!window.AdminAuth.requireAdmin("mengedit Buku Perpustakaan")) return;
    const b = window.CONSTANTS.BOOKS_LIST.find((x) => x.key === key);
    const d = window.DataStore.getCurrent().books?.[key];

    let fields = "";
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
      fields = `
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
        s.books = s.books || {};
        s.books[key] = newVal;
        return s;
      });
      window.UI.closeModal();
      window.UI.toast(`Data Buku "${b.label}" berhasil diperbarui.`, "success");
    });
  },

  async resetBook(key) {
    if (!window.AdminAuth.requireAdmin("menghapus data Buku Perpustakaan")) return;
    const b = window.CONSTANTS.BOOKS_LIST.find((x) => x.key === key);
    if (!confirm(`Reset jumlah buku "${b.label}" ke 0?`)) return;
    await window.DataStore.updateCurrentAndForward((s) => {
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
  },

  printBooksPDF() {
    const snap = window.DataStore.getCurrent();
    const books = snap.books || {};
    const period = `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
    const rows = window.CONSTANTS.BOOKS_LIST.map((b, i) => {
      const d = books[b.key];
      if (b.hasClasses) {
        const c7 = d?.VII || {}, c8 = d?.VIII || {}, c9 = d?.IX || {};
        return `<tr>
          <td class="text-center">${i + 1}</td><td>${b.label}</td>
          <td class="text-center">${c7.jumlah || 0}</td><td class="text-center">${c7.rusak || 0}</td><td class="text-center">${c7.baik || 0}</td>
          <td class="text-center">${c8.jumlah || 0}</td><td class="text-center">${c8.rusak || 0}</td><td class="text-center">${c8.baik || 0}</td>
          <td class="text-center">${c9.jumlah || 0}</td><td class="text-center">${c9.rusak || 0}</td><td class="text-center">${c9.baik || 0}</td>
        </tr>`;
      } else {
        const cl = d || {};
        return `<tr>
          <td class="text-center">${i + 1}</td><td>${b.label} (Umum)</td>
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
