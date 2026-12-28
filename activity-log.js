// ============================================================================
// TAHAP 6: PENCATATAN AKTIVITAS & PERANGKAT (TANPA IP ASLI)
// Mencatat login Admin, masuk sebagai Pelihat, dan percobaan login gagal
// ke koleksi Firestore `logAktivitas` untuk ditampilkan di Panel Admin (Tahap 7).
// ============================================================================

window.ActivityLog = {
  getDeviceInfo() {
    const ua = navigator.userAgent || "";
    const width = window.screen ? window.screen.width : window.innerWidth;
    const height = window.screen ? window.screen.height : window.innerHeight;

    // Jenis perangkat
    let perangkat = "Laptop/Komputer";
    if (/tablet|ipad/i.test(ua)) perangkat = "Tablet";
    else if (/mobi|android|iphone|ipod/i.test(ua)) perangkat = "HP";

    // Sistem operasi
    let sistemOperasi = "Tidak Diketahui";
    if (/android/i.test(ua)) sistemOperasi = "Android";
    else if (/iphone|ipad|ipod/i.test(ua)) sistemOperasi = "iOS";
    else if (/windows nt 10/i.test(ua)) sistemOperasi = "Windows 10/11";
    else if (/windows/i.test(ua)) sistemOperasi = "Windows";
    else if (/mac os x/i.test(ua)) sistemOperasi = "macOS";
    else if (/linux/i.test(ua)) sistemOperasi = "Linux";
    else if (/cros/i.test(ua)) sistemOperasi = "ChromeOS";

    // Browser
    let browser = "Tidak Diketahui";
    if (/edg\//i.test(ua)) browser = "Microsoft Edge";
    else if (/opr\/|opera/i.test(ua)) browser = "Opera";
    else if (/chrome\//i.test(ua)) browser = "Google Chrome";
    else if (/firefox\//i.test(ua)) browser = "Mozilla Firefox";
    else if (/safari\//i.test(ua) && !/chrome\//i.test(ua)) browser = "Safari";

    return {
      perangkat,
      sistemOperasi,
      browser,
      ukuranLayar: `${width}x${height}`
    };
  },

  nowReadable() {
    const d = new Date();
    const tgl = d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
    const jam = d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    return `${tgl}, ${jam}`;
  },

  async record({ uid = "", username = "", jenisPengguna = "Pelihat", aktivitas = "Login Berhasil" }) {
    const info = this.getDeviceInfo();
    const entry = {
      uid: uid || "-",
      username: username || jenisPengguna,
      jenisPengguna,
      aktivitas,
      perangkat: info.perangkat,
      sistemOperasi: info.sistemOperasi,
      browser: info.browser,
      ukuranLayar: info.ukuranLayar,
      waktu: new Date().toISOString(),
      waktuTeks: this.nowReadable()
    };

    // Simpan ke Firestore logAktivitas
    if (window.FB && window.FB.db) {
      try {
        await window.FB.db.collection("logAktivitas").add(entry);
      } catch (err) {
        console.warn("Gagal menyimpan logAktivitas ke Firestore:", err.message);
      }
    }
    return entry;
  },

  async recordFailedLogin(attemptedUsername = "") {
    const clean = String(attemptedUsername || "").trim().slice(0, 60) || "(kosong)";
    return this.record({
      uid: "failed_login",
      username: clean,
      jenisPengguna: "Tidak Dikenal",
      aktivitas: "Login Gagal"
    });
  }
};
