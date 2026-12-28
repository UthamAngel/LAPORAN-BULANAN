// ============================================================================
// UNDUH EXCEL (.XLSX) DENGAN SHEETJS
// Format rapi untuk kertas A4 Landscape, terkonfirmasi langsung dari data web.
// ============================================================================

window.ExcelExport = {
  checkLib() {
    if (typeof XLSX === "undefined") {
      window.UI.toast("Pustaka Excel belum termuat. Periksa koneksi internet Anda.", "error");
      return false;
    }
    return true;
  },

  applyLandscape(ws, colWidths = []) {
    ws["!pageSetup"] = { paperSize: 9, orientation: "landscape", fitToWidth: 1, fitToHeight: 0 };
    if (colWidths.length) {
      ws["!cols"] = colWidths.map((w) => ({ wch: w }));
    }
  },

  periodLabel() {
    return `${window.CONSTANTS.MONTHS[window.DataStore.currentMonth - 1]} ${window.DataStore.currentYear}`;
  },

  countByDimension(list, getValue, categories) {
    return categories.map((cat) => {
      const matched = list.filter((item) => getValue(item) === cat);
      const l = matched.filter((x) => x.jk === "L").length;
      const p = matched.filter((x) => x.jk === "P").length;
      return [cat, l, p, l + p];
    });
  },

  groupAge(list) {
    const brackets = [
      { label: "< 25 Tahun", fn: (a) => a < 25 },
      { label: "25 - 30 Tahun", fn: (a) => a >= 25 && a <= 30 },
      { label: "31 - 35 Tahun", fn: (a) => a >= 31 && a <= 35 },
      { label: "36 - 40 Tahun", fn: (a) => a >= 36 && a <= 40 },
      { label: "41 - 45 Tahun", fn: (a) => a >= 41 && a <= 45 },
      { label: "46 - 50 Tahun", fn: (a) => a >= 46 && a <= 50 },
      { label: "51 - 55 Tahun", fn: (a) => a >= 51 && a <= 55 },
      { label: "> 55 Tahun", fn: (a) => a > 55 }
    ];
    return brackets.map((b) => {
      const m = list.filter((x) => {
        const a = window.Utils.calcAge(x.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth);
        return a !== "" && b.fn(a);
      });
      const l = m.filter((x) => x.jk === "L").length;
      const p = m.filter((x) => x.jk === "P").length;
      return [b.label, l, p, l + p];
    });
  },

  exportGuru() {
    if (!this.checkLib()) return;
    const snap = window.DataStore.getCurrent();
    const teachers = window.Utils.sortTeachers(snap.teachers || []);
    const staff = window.Utils.sortStaff(snap.staff || []);
    const allGtk = [...teachers, ...staff];
    const period = this.periodLabel();

    const wb = XLSX.utils.book_new();

    // Sheet 1: Daftar Identitas Guru
    const rowsGuru = [
      [window.CONSTANTS.COVER.line1],
      [window.CONSTANTS.COVER.line2],
      [window.CONSTANTS.COVER.line3],
      [window.CONSTANTS.COVER.line4],
      [],
      [`DAFTAR IDENTITAS GURU - PERIODE ${period.toUpperCase()}`],
      [],
      ["No", "Nama Lengkap", "NIP", "NUPTK", "L/P", "Tempat Lahir", "Tgl Lahir", "Usia", "Agama", "Pangkat", "Gol/Ruang", "Status", "Pendidikan", "Thn Lulus", "Sekolah Terakhir", "Mata Pelajaran", "Jabatan", "Sertifikasi"]
    ];
    teachers.forEach((t, i) => {
      rowsGuru.push([
        i + 1, t.nama, t.nip, t.nuptk, t.jk, t.tempatLahir, t.tglLahir,
        window.Utils.calcAge(t.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth),
        t.agama, t.pangkat, t.golongan, t.status, t.pendidikan, t.tahunLulus,
        t.sekolahTerakhir, t.mapel, t.jabatan, t.sertifikasi
      ]);
    });
    const ws1 = XLSX.utils.aoa_to_sheet(rowsGuru);
    this.applyLandscape(ws1, [5, 26, 20, 18, 5, 16, 12, 6, 12, 16, 11, 14, 13, 9, 20, 20, 16, 11]);
    XLSX.utils.book_append_sheet(wb, ws1, "Data Guru");

    // Sheet 2: Keadaan Guru & Tendik (Jumlah, Pendidikan, Usia, Agama, Golongan - L & P)
    const rowsRekap = [
      [`KEADAAN GURU DAN TENAGA KEPENDIDIKAN - ${period.toUpperCase()}`],
      [],
      ["1. MENURUT STATUS / JUMLAH", "L", "P", "Jumlah"],
      ...this.countByDimension(allGtk, (x) => x.status, window.CONSTANTS.STATUS_GTK),
      [],
      ["2. MENURUT PENDIDIKAN", "L", "P", "Jumlah"],
      ...this.countByDimension(allGtk, (x) => x.pendidikan, window.CONSTANTS.EDU_GTK),
      [],
      ["3. MENURUT USIA", "L", "P", "Jumlah"],
      ...this.groupAge(allGtk),
      [],
      ["4. MENURUT AGAMA", "L", "P", "Jumlah"],
      ...this.countByDimension(allGtk, (x) => x.agama, window.CONSTANTS.RELIGIONS),
      [],
      ["5. MENURUT GOLONGAN", "L", "P", "Jumlah"],
      ...this.countByDimension(allGtk, (x) => x.golongan, window.CONSTANTS.GOLONGAN)
    ];
    const ws2 = XLSX.utils.aoa_to_sheet(rowsRekap);
    this.applyLandscape(ws2, [34, 10, 10, 12]);
    XLSX.utils.book_append_sheet(wb, ws2, "Keadaan GTK");

    XLSX.writeFile(wb, `Data_Guru_dan_Keadaan_GTK_${period.replace(/\s/g, "_")}.xlsx`);
    window.UI.toast("File Excel Data Guru & Keadaan GTK berhasil diunduh.", "success");
  },

  exportSiswa() {
    if (!this.checkLib()) return;
    const snap = window.DataStore.getCurrent();
    const students = window.Utils.sortStudents(snap.students || []);
    const period = this.periodLabel();
    const wb = XLSX.utils.book_new();

    const rows = [
      [window.CONSTANTS.COVER.line1],
      [window.CONSTANTS.COVER.line2],
      [window.CONSTANTS.COVER.line3],
      [window.CONSTANTS.COVER.line4],
      [],
      [`DATA IDENTITAS SISWA - PERIODE ${period.toUpperCase()}`],
      [],
      ["No", "Nama Siswa", "NIS", "NISN", "Kelas", "L/P", "Tempat Lahir", "Tgl Lahir", "Usia", "Agama", "Sekolah Asal", "Nama Ayah", "Pend. Ayah", "Pekerjaan Ayah", "Penghasilan Ayah", "Nama Ibu", "Pend. Ibu", "Pekerjaan Ibu", "Penghasilan Ibu"]
    ];
    students.forEach((s, i) => {
      rows.push([
        i + 1, s.nama, s.nis, s.nisn, s.kelas, s.jk, s.tempatLahir, s.tglLahir,
        window.Utils.calcAge(s.tglLahir, window.DataStore.currentYear, window.DataStore.currentMonth),
        s.agama, s.sekolahAsal,
        s.ayah?.nama || "", s.ayah?.pendidikan || "", s.ayah?.pekerjaan || "", s.ayah?.penghasilan || "",
        s.ibu?.nama || "", s.ibu?.pendidikan || "", s.ibu?.pekerjaan || "", s.ibu?.penghasilan || ""
      ]);
    });
    const ws = XLSX.utils.aoa_to_sheet(rows);
    this.applyLandscape(ws, [5, 24, 12, 14, 9, 5, 14, 12, 6, 11, 18, 20, 12, 14, 18, 20, 12, 14, 18]);
    XLSX.utils.book_append_sheet(wb, ws, "Data Siswa");
    XLSX.writeFile(wb, `Data_Siswa_${period.replace(/\s/g, "_")}.xlsx`);
    window.UI.toast("File Excel Data Siswa berhasil diunduh.", "success");
  },

  exportSarpras() {
    if (!this.checkLib()) return;
    const snap = window.DataStore.getCurrent();
    const sp = snap.sarpras || {};
    const period = this.periodLabel();
    const wb = XLSX.utils.book_new();
    const rows = [
      [window.CONSTANTS.COVER.line1],
      [window.CONSTANTS.COVER.line2],
      [window.CONSTANTS.COVER.line3],
      [window.CONSTANTS.COVER.line4],
      [],
      [`SARANA DAN PRASARANA - PERIODE ${period.toUpperCase()}`],
      [],
      ["No", "Jenis Ruang", "Jumlah Ruang", "Rusak Berat", "Rusak Ringan", "Kondisi Baik"]
    ];
    let tJ = 0, tB = 0, tR = 0, tK = 0;
    window.CONSTANTS.SARPRAS_LIST.forEach((item, i) => {
      const d = sp[item.key] || { jumlah: 0, rusakBerat: 0, rusakRingan: 0 };
      const j = Number(d.jumlah) || 0;
      const b = Number(d.rusakBerat) || 0;
      const r = Number(d.rusakRingan) || 0;
      const k = Math.max(0, j - b - r);
      tJ += j; tB += b; tR += r; tK += k;
      rows.push([i + 1, item.label, j, b, r, k]);
    });
    rows.push(["", "TOTAL", tJ, tB, tR, tK]);
    const ws = XLSX.utils.aoa_to_sheet(rows);
    this.applyLandscape(ws, [5, 34, 14, 14, 14, 14]);
    XLSX.utils.book_append_sheet(wb, ws, "Sarpras");
    XLSX.writeFile(wb, `Sarana_Prasarana_${period.replace(/\s/g, "_")}.xlsx`);
    window.UI.toast("File Excel Sarana dan Prasarana berhasil diunduh.", "success");
  },

  exportPerpustakaan() {
    if (!this.checkLib()) return;
    const snap = window.DataStore.getCurrent();
    const books = snap.books || {};
    const period = this.periodLabel();
    const wb = XLSX.utils.book_new();
    const rows = [
      [window.CONSTANTS.COVER.line1],
      [window.CONSTANTS.COVER.line2],
      [window.CONSTANTS.COVER.line3],
      [window.CONSTANTS.COVER.line4],
      [],
      [`BUKU PERPUSTAKAAN - PERIODE ${period.toUpperCase()}`],
      [],
      ["No", "Mata Pelajaran / Kategori", "Kelas VII (Jml)", "VII Rusak", "VII Baik", "Kelas VIII (Jml)", "VIII Rusak", "VIII Baik", "Kelas IX (Jml)", "IX Rusak", "IX Baik"]
    ];
    window.CONSTANTS.BOOKS_LIST.forEach((b, i) => {
      const d = books[b.key];
      if (b.hasClasses) {
        const c7 = d?.VII || { jumlah: 0, rusak: 0, baik: 0 };
        const c8 = d?.VIII || { jumlah: 0, rusak: 0, baik: 0 };
        const c9 = d?.IX || { jumlah: 0, rusak: 0, baik: 0 };
        rows.push([i + 1, b.label, c7.jumlah, c7.rusak, c7.baik, c8.jumlah, c8.rusak, c8.baik, c9.jumlah, c9.rusak, c9.baik]);
      } else {
        const cl = d || { jumlah: 0, rusak: 0, baik: 0 };
        rows.push([i + 1, b.label + " (Umum)", cl.jumlah, cl.rusak, cl.baik, "-", "-", "-", "-", "-", "-"]);
      }
    });
    const ws = XLSX.utils.aoa_to_sheet(rows);
    this.applyLandscape(ws, [5, 38, 12, 10, 10, 12, 10, 10, 12, 10, 10]);
    XLSX.utils.book_append_sheet(wb, ws, "Perpustakaan");
    XLSX.writeFile(wb, `Buku_Perpustakaan_${period.replace(/\s/g, "_")}.xlsx`);
    window.UI.toast("File Excel Buku Perpustakaan berhasil diunduh.", "success");
  },

  exportAbsenGTK() {
    if (!this.checkLib()) return;
    const snap = window.DataStore.getCurrent();
    const list = [...window.Utils.sortTeachers(snap.teachers || []), ...window.Utils.sortStaff(snap.staff || [])];
    const absen = snap.absenGuru || {};
    const period = this.periodLabel();
    const wb = XLSX.utils.book_new();
    const rows = [
      [window.CONSTANTS.COVER.line1],
      [window.CONSTANTS.COVER.line2],
      [window.CONSTANTS.COVER.line3],
      [window.CONSTANTS.COVER.line4],
      [],
      [`REKAP ABSENSI GURU DAN TENAGA KEPENDIDIKAN - ${period.toUpperCase()}`],
      [],
      ["No", "Nama Lengkap", "NIP", "Status", "Jabatan", "Hadir", "Sakit", "Izin", "Alpha", "Keterangan"]
    ];
    list.forEach((p, i) => {
      const a = absen[p.id] || { h: 0, s: 0, i: 0, a: 0, ket: "" };
      rows.push([i + 1, p.nama, p.nip, p.status, p.jabatan, a.h || 0, a.s || 0, a.i || 0, a.a || 0, a.ket || ""]);
    });
    const ws = XLSX.utils.aoa_to_sheet(rows);
    this.applyLandscape(ws, [5, 28, 20, 14, 20, 8, 8, 8, 8, 24]);
    XLSX.utils.book_append_sheet(wb, ws, "Absen GTK");
    XLSX.writeFile(wb, `Rekap_Absen_GTK_${period.replace(/\s/g, "_")}.xlsx`);
    window.UI.toast("File Excel Rekap Absen GTK berhasil diunduh.", "success");
  },

  exportAbsenSiswa() {
    if (!this.checkLib()) return;
    const snap = window.DataStore.getCurrent();
    const students = window.Utils.sortStudents(snap.students || []);
    const absen = snap.absenSiswa || {};
    const period = this.periodLabel();
    const wb = XLSX.utils.book_new();
    const rows = [
      [window.CONSTANTS.COVER.line1],
      [window.CONSTANTS.COVER.line2],
      [window.CONSTANTS.COVER.line3],
      [window.CONSTANTS.COVER.line4],
      [],
      [`REKAP ABSENSI SISWA - ${period.toUpperCase()}`],
      [],
      ["No", "Nama Siswa", "NISN", "Kelas", "L/P", "Hadir", "Sakit", "Izin", "Alpha", "Keterangan"]
    ];
    students.forEach((s, i) => {
      const a = absen[s.id] || { h: 0, s: 0, i: 0, a: 0, ket: "" };
      rows.push([i + 1, s.nama, s.nisn, s.kelas, s.jk, a.h || 0, a.s || 0, a.i || 0, a.a || 0, a.ket || ""]);
    });
    const ws = XLSX.utils.aoa_to_sheet(rows);
    this.applyLandscape(ws, [5, 26, 15, 9, 6, 8, 8, 8, 8, 24]);
    XLSX.utils.book_append_sheet(wb, ws, "Absen Siswa");
    XLSX.writeFile(wb, `Rekap_Absen_Siswa_${period.replace(/\s/g, "_")}.xlsx`);
    window.UI.toast("File Excel Rekap Absen Siswa berhasil diunduh.", "success");
  }
};
