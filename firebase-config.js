// Konfigurasi Firebase Real-Time Database (Cloud Firestore) & Auth
// Menggunakan kredensial proyek Firebase: laporan-bulanan-f0668
const firebaseConfig = {
  apiKey: "AIzaSyDn_CKDvujs7j87pJfeQuaLkNSonEpwD08",
  authDomain: "laporan-bulanan-f0668.firebaseapp.com",
  projectId: "laporan-bulanan-f0668",
  storageBucket: "laporan-bulanan-f0668.firebasestorage.app",
  messagingSenderId: "788750271060",
  appId: "1:788750271060:web:cf7993dc9446bb1e3263c1",
  measurementId: "G-TBY0CTZY69"
};

window.FB = {
  app: null,
  auth: null,
  db: null,
  analytics: null,
  ready: false,
  online: false
};

(function initFirebase() {
  try {
    if (typeof firebase !== "undefined") {
      if (!firebase.apps.length) {
        window.FB.app = firebase.initializeApp(firebaseConfig);
      } else {
        window.FB.app = firebase.app();
      }
      window.FB.auth = firebase.auth();
      window.FB.db = firebase.firestore();
      try {
        window.FB.analytics = firebase.analytics();
      } catch (e) {
        // Analytics opsional
      }
      window.FB.ready = true;
      window.FB.online = true;
      // Aktifkan persistensi offline agar data tetap terbaca saat koneksi lambat
      window.FB.db.enablePersistence({ synchronizeTabs: true }).catch(() => {
        // Abaikan jika browser/tab tidak mendukung
      });
    }
  } catch (err) {
    console.warn("Firebase gagal diinisialisasi, beralih ke mode lokal:", err);
    window.FB.ready = false;
    window.FB.online = false;
  }
})();
