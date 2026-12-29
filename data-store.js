// ============================================================================
// DATA STORE & SINKRONISASI REAL-TIME FIREBASE
// Mengelola seluruh data bulanan/tahunan, aturan carry-forward, mutasi,
// kenaikan kelas, kelulusan, dan cache lokal.
// ============================================================================

window.CONSTANTS = {
  MONTHS: [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ],
  CLASSES: ["VII.A", "VII.B", "VIII.A", "VIII.B", "IX.A", "IX.B"],
  CLASS_GRADES: ["VII", "VIII", "IX"],
  RELIGIONS: ["Islam", "Protestan", "Katolik", "Hindu", "Budha", "Konghuchu"],
  STATUS_GTK: ["PNS", "PPPK", "Honor Sekolah"],
  EDU_GTK: ["Putus Sekolah", "SD/Sederajat", "SMP/Sederajat", "SMA/Sederajat", "D2", "D3", "S1", "S2", "S3", "Lainnya"],
  EDU_PARENT: ["Putus Sekolah", "SD/Sederajat", "SMP/Sederajat", "SMA/Sederajat", "D2", "D3", "S1", "S2", "S3", "Lainnya"],
  JOB_PARENT: ["Tidak Bekerja", "Petani/Pekebun", "Nelayan", "PNS", "PPPK", "Honorer", "TNI/Polri", "Wiraswasta", "Wirausaha", "Pedagang", "Karyawan Swasta", "Buruh", "Sudah Meninggal", "Lainnya"],
  INCOME_PARENT: [
    "Tidak Berpenghasilan",
    "< Rp 500.000",
    "Rp 500.000 - Rp 1.000.000",
    "Rp 1.000.001 - Rp 2.000.000",
    "Rp 2.000.001 - Rp 5.000.000",
    "> Rp 5.000.000"
  ],
  GOLONGAN: [
    "Tanpa Golongan",
    "II.a", "II.b", "II.c", "II.d",
    "III.a", "III.b", "III.c", "III.d",
    "IV.a", "IV.b", "IV.c", "IV.d", "IV.e",
    "IX", "X"
  ],
  JABATAN_GURU: ["Guru Mapel", "Kepala Sekolah"],
  JABATAN_TENDIK: ["Penjaga Sekolah", "Petugas Perpustakaan", "Petugas TU"],
  SERTIFIKASI: ["Sudah", "Belum"],
  SARPRAS_LIST: [
    { key: "ruang_kelas", label: "Ruang Kelas" },
    { key: "ruang_kantor", label: "Ruang Kantor" },
    { key: "ruang_tu", label: "Ruang Tata Usaha" },
    { key: "ruang_perpustakaan", label: "Ruang Perpustakaan" },
    { key: "ruang_laboratorium", label: "Ruang Laboratorium" },
    { key: "ruang_uks", label: "Ruang UKS" },
    { key: "ruang_aula", label: "Ruang Aula" },
    { key: "ruang_osis", label: "Ruang OSIS" },
    { key: "wc_guru", label: "Ruang WC Guru" },
    { key: "wc_siswa", label: "Ruang WC Siswa" },
    { key: "ruang_informatika", label: "Ruang Informatika" },
    { key: "rumah_kepsek", label: "Rumah Dinas Kepala Sekolah" },
    { key: "rumah_gtk", label: "Rumah Dinas GTK" },
    { key: "rumah_penjaga", label: "Rumah Dinas Penjaga Sekolah" }
  ],
  BOOKS_LIST: [
    { key: "pai", label: "Pendidikan Agama Islam", hasClasses: true },
    { key: "ppkn", label: "Pendidikan Pancasila dan Kewarganegaraan", hasClasses: true },
    { key: "bindo", label: "Bahasa Indonesia", hasClasses: true },
    { key: "mtk", label: "Matematika", hasClasses: true },
    { key: "ipa", label: "IPA", hasClasses: true },
    { key: "ips", label: "IPS", hasClasses: true },
    { key: "prakarya", label: "Prakarya", hasClasses: true },
    { key: "pjok", label: "Pendidikan Jasmani Olahraga dan Kesehatan", hasClasses: true },
    { key: "tik", label: "Informatika / TIK", hasClasses: true },
    { key: "bing", label: "Bahasa Inggris", hasClasses: true },
    { key: "senbud", label: "Seni Budaya", hasClasses: true },
    { key: "bacaan_lain", label: "Buku Bacaan Lain", hasClasses: false }
  ],
  COVER: {
    line1: "PEMERINTAH KABUPATEN BURU SELATAN",
    line2: "DINAS PENDIDIKAN",
    line3: "SMP NEGERI 07 WAESAMA",
    line4: "Alamat : Jalan Pattimura – Lena"
  }
};

function createEmptyGeneralData() {
  return {
    identitasSekolah: {
      namaSekolah: "", nss: "", npsn: "", alamatJalan: "",
      desa: "", kecamatan: "", kabupaten: "", provinsi: "",
      statusSekolah: "", tahunBerdiri: ""
    },
    akreditasi: { tahun: "", sk: "", tanggal: "" },
    skPendirian: { nomor: "", tanggal: "" },
    kepemilikanTanah: { luas: "", status: "" },
    kepalaSekolah: { nama: "", nip: "", noHp: "", nomorSk: "", tanggalSk: "" },
    bendahara: { nama: "", nip: "" },
    komite: { nama: "" },
    rekening: { namaBank: "", nomorRekening: "" }
  };
}

function createEmptySarpras() {
  const obj = {};
  window.CONSTANTS.SARPRAS_LIST.forEach((s) => {
    obj[s.key] = { jumlah: 0, rusakBerat: 0, rusakRingan: 0 };
  });
  return obj;
}

function createEmptyBooks() {
  const obj = {};
  window.CONSTANTS.BOOKS_LIST.forEach((b) => {
    if (b.hasClasses) {
      obj[b.key] = {
        VII: { jumlah: 0, rusak: 0, baik: 0 },
        VIII: { jumlah: 0, rusak: 0, baik: 0 },
        IX: { jumlah: 0, rusak: 0, baik: 0 }
      };
    } else {
      obj[b.key] = { jumlah: 0, rusak: 0, baik: 0 };
    }
  });
  return obj;
}

function createEmptyMonthSnapshot() {
  return {
    general: createEmptyGeneralData(),
    teachers: [],
    staff: [],
    students: [],
    sarpras: createEmptySarpras(),
    books: createEmptyBooks(),
    absenGuru: {},
    absenSiswa: {}
  };
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

window.__lbsSeq = window.__lbsSeq || 0;
function genId(prefix = "id") {
  window.__lbsSeq += 1;
  return `${prefix}_${Date.now()}_${window.__lbsSeq}_${Math.random().toString(36).slice(2, 6)}`;
}

window.Utils = {
  deepClone,
  genId,
  esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },
  calcAge(dobStr, refYear, refMonth) {
    if (!dobStr) return "";
    const d = new Date(dobStr);
    if (isNaN(d.getTime())) return "";
    const now = refYear ? new Date(refYear, (refMonth || 1) - 1, 28) : new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age < 0 ? 0 : age;
  },
  formatDateID(dateStr) {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return `${d.getDate()} ${window.CONSTANTS.MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  },
  todayID() {
    const d = new Date();
    return `${d.getDate()} ${window.CONSTANTS.MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  },
  sortTeachers(list) {
    const rank = (t) => {
      if (t.jabatan === "Kepala Sekolah") return 0;
      if (t.status === "PNS") return 1;
      if (t.status === "PPPK") return 2;
      return 3;
    };
    return [...list].sort((a, b) => {
      const ra = rank(a), rb = rank(b);
      if (ra !== rb) return ra - rb;
      return (a.nama || "").localeCompare(b.nama || "", "id");
    });
  },
  sortStaff(list) {
    const rank = (s) => {
      if (s.status === "PNS") return 0;
      if (s.status === "PPPK") return 1;
      return 2;
    };
    return [...list].sort((a, b) => {
      const ra = rank(a), rb = rank(b);
      if (ra !== rb) return ra - rb;
      return (a.nama || "").localeCompare(b.nama || "", "id");
    });
  },
  sortStudents(list) {
    return [...list].sort((a, b) => (a.nama || "").localeCompare(b.nama || "", "id"));
  },
  nextClass(cls) {
    const map = {
      "VII.A": "VIII.A",
      "VII.B": "VIII.B",
      "VIII.A": "IX.A",
      "VIII.B": "IX.B",
      "IX.A": "LULUS",
      "IX.B": "LULUS"
    };
    return map[cls] || cls;
  }
};

const ACTIVE_CAL_YEAR = new Date().getFullYear();

window.DataStore = {
  activeSystemYear: ACTIVE_CAL_YEAR,
  currentYear: ACTIVE_CAL_YEAR,
  currentMonth: new Date().getMonth() + 1, // 1..12
  years: [ACTIVE_CAL_YEAR - 1, ACTIVE_CAL_YEAR, ACTIVE_CAL_YEAR + 1],
  // Struktur: snapshots["YYYY-MM"] = monthSnapshot
  snapshots: {},
  // Daftar mutasi keluar terpisah
  mutations: {
    teachers: [],
    staff: [],
    students: []
  },
  // Daftar siswa lulus per tahun kelulusan: { "2026": [student...] }
  graduated: {},
  listeners: [],
  unsubFirestore: [],
  loaded: false,
  syncStatus: "Memuat...",

  localKey: "laporan_bulanan_smpn07_waesama_v1",

  keyOf(year, month) {
    return `${year}-${String(month).padStart(2, "0")}`;
  },

  isYearLocked(year) {
    return Number(year) < this.activeSystemYear;
  },

  onChange(cb) {
    this.listeners.push(cb);
  },

  notify() {
    this.listeners.forEach((cb) => cb());
  },

  setSyncStatus(status) {
    this.syncStatus = status;
    const el = document.getElementById("syncStatus");
    if (el) el.textContent = status;
  },

  loadLocalCache() {
    try {
      const raw = localStorage.getItem(this.localKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.years) && parsed.years.length) {
          this.years = [...new Set([...parsed.years, ACTIVE_CAL_YEAR - 1, ACTIVE_CAL_YEAR, ACTIVE_CAL_YEAR + 1])].sort((a, b) => a - b);
        }
        if (parsed.snapshots) this.snapshots = parsed.snapshots;
        if (parsed.mutations) this.mutations = parsed.mutations;
        if (parsed.graduated) this.graduated = parsed.graduated;
      }
    } catch (e) {
      console.warn("Cache lokal gagal dibaca:", e);
    }
  },

  saveLocalCache() {
    try {
      localStorage.setItem(this.localKey, JSON.stringify({
        years: this.years,
        snapshots: this.snapshots,
        mutations: this.mutations,
        graduated: this.graduated
      }));
    } catch (e) {
      console.warn("Gagal menyimpan cache lokal:", e);
    }
  },

  async init() {
    this.loadLocalCache();
    if (window.FB && window.FB.db) {
      this.setSyncStatus("Menghubungkan Firebase...");
      try {
        // Dengarkan metadata tahun
        const metaRef = window.FB.db.collection("sekolah_meta").doc("config");
        this.unsubFirestore.push(
          metaRef.onSnapshot((doc) => {
            if (doc.exists) {
              const d = doc.data();
              if (Array.isArray(d.years)) {
                this.years = [...new Set([...this.years, ...d.years])].sort((a, b) => a - b);
              }
              if (d.mutations) this.mutations = d.mutations;
              if (d.graduated) this.graduated = d.graduated;
              this.saveLocalCache();
              this.notify();
            }
          }, (err) => {
            console.warn("Firestore meta listener warning:", err);
            this.setSyncStatus("Mode Lokal (Cache)");
          })
        );

        // Dengarkan seluruh snapshot bulanan real-time
        const snapRef = window.FB.db.collection("laporan_bulanan");
        this.unsubFirestore.push(
          snapRef.onSnapshot((qs) => {
            qs.forEach((doc) => {
              this.snapshots[doc.id] = doc.data();
            });
            this.loaded = true;
            this.saveLocalCache();
            this.setSyncStatus("Tersinkronisasi Real-Time");
            this.notify();
          }, (err) => {
            console.warn("Firestore snapshot listener warning:", err);
            this.loaded = true;
            this.setSyncStatus("Mode Lokal (Periksa Rules Firebase)");
            this.notify();
          })
        );
      } catch (e) {
        console.warn("Init Firestore gagal:", e);
        this.loaded = true;
        this.setSyncStatus("Mode Lokal");
        this.notify();
      }
    } else {
      this.loaded = true;
      this.setSyncStatus("Mode Lokal");
      this.notify();
    }
  },

  async persistMeta() {
    this.saveLocalCache();
    if (window.FB && window.FB.db) {
      try {
        await window.FB.db.collection("sekolah_meta").doc("config").set({
          years: this.years,
          mutations: this.mutations,
          graduated: this.graduated,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        this.setSyncStatus("Tersimpan ke Firebase");
      } catch (e) {
        console.warn("Gagal simpan meta ke Firebase:", e);
        this.setSyncStatus("Tersimpan Lokal");
      }
    }
  },

  async persistSnapshot(key, data) {
    this.snapshots[key] = data;
    this.saveLocalCache();
    if (window.FB && window.FB.db) {
      try {
        await window.FB.db.collection("laporan_bulanan").doc(key).set(data);
        this.setSyncStatus("Tersimpan ke Firebase");
      } catch (e) {
        console.warn("Gagal simpan snapshot ke Firebase:", key, e);
        this.setSyncStatus("Tersimpan Lokal");
      }
    }
  },

  async persistBatchSnapshots(entries) {
    entries.forEach(([k, d]) => {
      this.snapshots[k] = d;
    });
    this.saveLocalCache();
    if (window.FB && window.FB.db) {
      try {
        const batch = window.FB.db.batch();
        entries.forEach(([k, d]) => {
          batch.set(window.FB.db.collection("laporan_bulanan").doc(k), d);
        });
        await batch.commit();
        this.setSyncStatus("Tersimpan ke Firebase");
      } catch (e) {
        console.warn("Batch simpan ke Firebase gagal:", e);
        this.setSyncStatus("Tersimpan Lokal");
      }
    }
  },

  // Mendapatkan snapshot efektif untuk tahun & bulan tertentu.
  // Jika bulan tersebut belum disimpan eksplisit, cari mundur ke bulan sebelumnya (termasuk Des tahun lalu).
  getEffectiveSnapshot(year, month) {
    const k = this.keyOf(year, month);
    if (this.snapshots[k]) {
      return deepClone(this.normalizeSnapshot(this.snapshots[k]));
    }
    // Cari mundur di seluruh key yang lebih kecil
    let bestKey = null;
    Object.keys(this.snapshots).forEach((sk) => {
      if (sk < k && (!bestKey || sk > bestKey)) {
        bestKey = sk;
      }
    });
    if (bestKey) {
      return deepClone(this.normalizeSnapshot(this.snapshots[bestKey]));
    }
    return createEmptyMonthSnapshot();
  },

  normalizeSnapshot(snap) {
    const base = createEmptyMonthSnapshot();
    const s = snap || {};
    return {
      general: {
        identitasSekolah: { ...base.general.identitasSekolah, ...(s.general?.identitasSekolah || {}) },
        akreditasi: { ...base.general.akreditasi, ...(s.general?.akreditasi || {}) },
        skPendirian: { ...base.general.skPendirian, ...(s.general?.skPendirian || {}) },
        kepemilikanTanah: { ...base.general.kepemilikanTanah, ...(s.general?.kepemilikanTanah || {}) },
        kepalaSekolah: { ...base.general.kepalaSekolah, ...(s.general?.kepalaSekolah || {}) },
        bendahara: { ...base.general.bendahara, ...(s.general?.bendahara || {}) },
        komite: { ...base.general.komite, ...(s.general?.komite || {}) },
        rekening: { ...base.general.rekening, ...(s.general?.rekening || {}) }
      },
      teachers: Array.isArray(s.teachers) ? s.teachers : [],
      staff: Array.isArray(s.staff) ? s.staff : [],
      students: Array.isArray(s.students) ? s.students : [],
      sarpras: { ...base.sarpras, ...(s.sarpras || {}) },
      books: { ...base.books, ...(s.books || {}) },
      absenGuru: s.absenGuru || {},
      absenSiswa: s.absenSiswa || {}
    };
  },

  getCurrent() {
    return this.getEffectiveSnapshot(this.currentYear, this.currentMonth);
  },

  // Aturan inti:
  // 1) Mengubah data (Guru, Tendik, Siswa, dll.) pada bulan M tahun Y HANYA
  //    mempengaruhi bulan M ke depan (>= startKey). Bulan & tahun sebelumnya TIDAK pernah berubah.
  // 2) Saat data bulan Desember tahun Y diperbarui, seluruh datanya otomatis masuk ke
  //    Januari tahun Y+1 sehingga bulan berikutnya otomatis terbaca.
  async updateCurrentAndForward(mutatorFn, specificYear = this.currentYear, specificMonth = this.currentMonth) {
    const y = Number(specificYear);
    const m = Number(specificMonth);
    const base = this.getEffectiveSnapshot(y, m);
    const updated = mutatorFn(deepClone(base));
    const startKey = this.keyOf(y, m);

    const entriesMap = new Map();
    entriesMap.set(startKey, deepClone(updated));

    // Perbarui semua bulan berikutnya pada tahun berjalan (M+1..12) yang sudah tersimpan
    for (let nm = m + 1; nm <= 12; nm++) {
      const mk = this.keyOf(y, nm);
      if (this.snapshots[mk]) {
        const nextSnap = mutatorFn(deepClone(this.normalizeSnapshot(this.snapshots[mk])));
        entriesMap.set(mk, nextSnap);
      }
    }

    // Perbarui juga seluruh snapshot di tahun-tahun berikutnya (> y) yang sudah tersimpan
    const futureKeys = Object.keys(this.snapshots).filter((sk) => {
      const [sy] = sk.split("-").map(Number);
      return sy > y;
    }).sort();
    futureKeys.forEach((sk) => {
      const nextSnap = mutatorFn(deepClone(this.normalizeSnapshot(this.snapshots[sk])));
      entriesMap.set(sk, nextSnap);
    });

    // Pastikan data Desember tahun berjalan otomatis tersimpan ke Januari tahun berikutnya
    if (m === 12) {
      const nextJanKey = this.keyOf(y + 1, 1);
      if (!entriesMap.has(nextJanKey)) {
        entriesMap.set(nextJanKey, deepClone(updated));
      }
    }

    const entries = Array.from(entriesMap.entries());
    await this.persistBatchSnapshots(entries);
    this.notify();
    return updated;
  },

  async addYear(yearNum) {
    const y = Number(yearNum);
    if (!y || y < 2000 || y > 2100) throw new Error("Tahun tidak valid (2000–2100).");
    if (this.years.includes(y)) throw new Error(`Tahun ${y} sudah ada.`);
    this.years.push(y);
    this.years.sort((a, b) => a - b);

    // Tarik otomatis data Desember tahun sebelumnya (atau snapshot terakhir sebelum Y) ke Januari tahun Y
    const janKey = this.keyOf(y, 1);
    if (!this.snapshots[janKey]) {
      const prevDec = this.getEffectiveSnapshot(y - 1, 12);
      const hasPrevData = (prevDec.teachers && prevDec.teachers.length) ||
        (prevDec.staff && prevDec.staff.length) ||
        (prevDec.students && prevDec.students.length) ||
        Object.keys(this.snapshots).some((sk) => sk < janKey);
      if (hasPrevData) {
        await this.persistSnapshot(janKey, deepClone(prevDec));
      }
    }

    await this.persistMeta();
    this.notify();
  },

  async renameYear(oldYear, newYear) {
    const oy = Number(oldYear);
    const ny = Number(newYear);
    if (!ny || ny < 2000 || ny > 2100) throw new Error("Tahun baru tidak valid (2000–2100).");
    if (oy === ny) return;
    if (this.years.includes(ny)) throw new Error(`Tahun ${ny} sudah ada.`);

    const idx = this.years.indexOf(oy);
    if (idx === -1) throw new Error("Tahun lama tidak ditemukan.");
    this.years[idx] = ny;
    this.years.sort((a, b) => a - b);

    // Pindahkan snapshot bulan YYYY-MM ke tahun baru
    const prefix = `${oy}-`;
    const toMove = Object.keys(this.snapshots).filter((k) => k.startsWith(prefix));
    for (const oldKey of toMove) {
      const monthPart = oldKey.split("-")[1];
      const newKey = `${ny}-${monthPart}`;
      this.snapshots[newKey] = this.snapshots[oldKey];
      delete this.snapshots[oldKey];
      if (window.FB && window.FB.db) {
        try {
          await window.FB.db.collection("laporan_bulanan").doc(newKey).set(this.snapshots[newKey]);
          await window.FB.db.collection("laporan_bulanan").doc(oldKey).delete();
        } catch (e) {
          console.warn("Gagal memindahkan dokumen tahun:", oldKey, e);
        }
      }
    }

    if (this.currentYear === oy) this.currentYear = ny;
    await this.persistMeta();
    this.notify();
  },

  async deleteYear(yearNum) {
    const y = Number(yearNum);
    if (this.years.length <= 1) throw new Error("Minimal harus tersisa 1 tahun laporan.");
    this.years = this.years.filter((yr) => yr !== y);

    // Hapus snapshot terkait tahun tersebut
    const prefix = `${y}-`;
    const toDel = Object.keys(this.snapshots).filter((k) => k.startsWith(prefix));
    for (const k of toDel) {
      delete this.snapshots[k];
      if (window.FB && window.FB.db) {
        try {
          await window.FB.db.collection("laporan_bulanan").doc(k).delete();
        } catch (e) {
          console.warn("Gagal menghapus dokumen tahun:", k, e);
        }
      }
    }

    if (this.currentYear === y) {
      this.currentYear = this.years[this.years.length - 1];
    }
    await this.persistMeta();
    this.notify();
  },

  countSnapshotsForYear(yearNum) {
    const prefix = `${yearNum}-`;
    return Object.keys(this.snapshots).filter((k) => k.startsWith(prefix)).length;
  },

  setPeriod(year, month) {
    this.currentYear = Number(year);
    this.currentMonth = Number(month);
    if (window.AdminAuth) window.AdminAuth.updateUI();
    this.notify();
  },

  // Mutasi keluar Guru / Tendik / Siswa
  async mutateOut(type, itemId, reason = "") {
    const labelMap = { teachers: "Guru", staff: "Tenaga Kependidikan", students: "Siswa" };
    const snap = this.getCurrent();
    const list = snap[type] || [];
    const target = list.find((x) => x.id === itemId);
    if (!target) throw new Error("Data tidak ditemukan.");

    const record = {
      ...deepClone(target),
      mutasiId: window.Utils.genId("mut"),
      mutasiType: type,
      mutasiDate: new Date().toISOString().slice(0, 10),
      mutasiYear: this.currentYear,
      mutasiMonth: this.currentMonth,
      kelasAwal: target.kelas || "",
      alasan: reason || "Mutasi Keluar"
    };

    this.mutations[type] = this.mutations[type] || [];
    this.mutations[type].push(record);
    await this.persistMeta();

    await this.updateCurrentAndForward((s) => {
      s[type] = (s[type] || []).filter((x) => x.id !== itemId);
      return s;
    });
    window.UI.toast(`${labelMap[type]} "${target.nama}" dipindahkan ke daftar Mutasi Keluar.`, "success");
  },

  // Batalkan mutasi keluar: masuk kembali ke bulan saat dibatalkan (+ kelas awal untuk siswa)
  async cancelMutation(type, mutasiId) {
    const arr = this.mutations[type] || [];
    const idx = arr.findIndex((x) => x.mutasiId === mutasiId);
    if (idx === -1) throw new Error("Data mutasi tidak ditemukan.");
    const rec = arr[idx];
    this.mutations[type].splice(idx, 1);
    await this.persistMeta();

    const restored = deepClone(rec);
    delete restored.mutasiId;
    delete restored.mutasiType;
    delete restored.mutasiDate;
    delete restored.mutasiYear;
    delete restored.mutasiMonth;
    delete restored.alasan;
    if (type === "students" && rec.kelasAwal) {
      restored.kelas = rec.kelasAwal;
      restored.mutasiKeterangan = `Batal Mutasi (${window.CONSTANTS.MONTHS[this.currentMonth - 1]} ${this.currentYear})`;
    }
    delete restored.kelasAwal;

    await this.updateCurrentAndForward((s) => {
      s[type] = s[type] || [];
      if (!s[type].some((x) => x.id === restored.id)) {
        s[type].push(restored);
      }
      return s;
    });
    window.UI.toast(`Mutasi keluar "${restored.nama}" dibatalkan & dikembalikan ke ${window.CONSTANTS.MONTHS[this.currentMonth - 1]} ${this.currentYear}.`, "success");
  },

  // Proses Kenaikan Kelas / Kelulusan pada bulan Juli tahun berjalan
  async processPromotion(studentId, decision) {
    // decision: "NAIK" | "TIDAK_NAIK" | "LULUS" | "TIDAK_LULUS"
    const julyYear = this.currentYear;
    const julyMonth = 7; // Juli
    const snap = this.getEffectiveSnapshot(julyYear, julyMonth);
    const target = (snap.students || []).find((s) => s.id === studentId);
    if (!target) throw new Error("Siswa tidak ditemukan.");

    if (decision === "LULUS") {
      const gradYearKey = String(julyYear);
      this.graduated[gradYearKey] = this.graduated[gradYearKey] || [];
      if (!this.graduated[gradYearKey].some((g) => g.id === target.id)) {
        this.graduated[gradYearKey].push({
          ...deepClone(target),
          tahunLulus: julyYear,
          statusKelulusan: "Lulus",
          tanggalLulus: `${julyYear}-07-01`
        });
      }
      await this.persistMeta();
      await this.updateCurrentAndForward((s) => {
        s.students = (s.students || []).filter((x) => x.id !== studentId);
        return s;
      }, julyYear, julyMonth);
      window.UI.toast(`"${target.nama}" ditandai LULUS dan tersimpan di Daftar Siswa Lulus ${julyYear}.`, "success");
    } else if (decision === "TIDAK_LULUS") {
      await this.updateCurrentAndForward((s) => {
        s.students = (s.students || []).map((x) => x.id === studentId ? { ...x, statusKenaikan: "Tidak Lulus" } : x);
        return s;
      }, julyYear, julyMonth);
      window.UI.toast(`"${target.nama}" ditandai Tidak Lulus dan tetap di kelas ${target.kelas}.`, "info");
    } else if (decision === "NAIK") {
      const nextCls = window.Utils.nextClass(target.kelas);
      await this.updateCurrentAndForward((s) => {
        s.students = (s.students || []).map((x) => x.id === studentId ? { ...x, kelas: nextCls, statusKenaikan: "Naik" } : x);
        return s;
      }, julyYear, julyMonth);
      window.UI.toast(`"${target.nama}" NAIK ke kelas ${nextCls} mulai Juli ${julyYear}.`, "success");
    } else if (decision === "TIDAK_NAIK") {
      await this.updateCurrentAndForward((s) => {
        s.students = (s.students || []).map((x) => x.id === studentId ? { ...x, statusKenaikan: "Tidak Naik" } : x);
        return s;
      }, julyYear, julyMonth);
      window.UI.toast(`"${target.nama}" ditandai Tidak Naik dan tetap di kelas ${target.kelas}.`, "info");
    }
  },

  async bulkPromoteClass(kelas, decision) {
    const julyYear = this.currentYear;
    const snap = this.getEffectiveSnapshot(julyYear, 7);
    const studentsInClass = (snap.students || []).filter((s) => s.kelas === kelas);
    if (!studentsInClass.length) {
      window.UI.toast(`Tidak ada siswa di kelas ${kelas}.`, "warning");
      return;
    }
    for (const st of studentsInClass) {
      await this.processPromotion(st.id, decision);
    }
  }
};
