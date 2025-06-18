# Recap

Aplikasi Recap adalah aplikasi web Progressive Web App (PWA) untuk berbagi cerita dengan fitur login, tambah cerita, penyimpanan offline, dan peta lokasi menggunakan Leaflet.

## Fitur

- **Login & Register**: Autentikasi pengguna menggunakan API.
- **Tambah Cerita**: Upload cerita dengan deskripsi, foto (bisa dari kamera), dan lokasi (lat/lon).
- **Daftar Cerita**: Lihat daftar cerita dari API, lengkap dengan gambar dan lokasi di peta.
- **Simpan Cerita**: Simpan cerita favorit ke penyimpanan lokal (IndexedDB).
- **Saved Stories**: Lihat dan hapus cerita yang sudah disimpan offline.
- **PWA**: Bisa di-install, offline support, push notification, dan service worker.
- **Peta**: Tampilkan lokasi cerita di peta (Leaflet).
- **Responsif**: Tampilan mobile dan desktop.

## Instalasi & Menjalankan

1. **Clone repo**
   ```sh
   git clone https://github.com/pancakeee6/Recap-P2.git
   cd Recap-P2
   ```

2. **Install dependencies**
   ```sh
   npm install
   ```

3. **Jalankan aplikasi (development)**
   ```sh
   npm start
   ```
   Aplikasi akan terbuka di browser pada `http://localhost:8080` (atau port lain sesuai konfigurasi).

4. **Build untuk produksi**
   ```sh
   npm run build
   ```
   Hasil build ada di folder `dist/`.

## Struktur Folder

```
├── public/
│   ├── marker-icon-2x.png
│   ├── marker-icon.png
│   ├── marker-shadow.png
├── src/
│   ├── icons/           
│       ├── icon-192.png           
│       ├── icon-512.png           
│   ├── app.js           // Entry point utama
│   ├── model.js         // API & logic data
│   ├── idb.js           // IndexedDB helper
│   ├── presenter.js     // Penghubung view-model
│   ├── routes.js        // Routing hash
│   ├── view.js          // Template & event binding
│   ├── style.css        // CSS utama
│   └── icons/, screenshots/
├── service-worker.js    // Service Worker PWA
├── manifest.json        // Web App Manifest
├── index.html           // HTML utama
├── webpack.config.js    // Konfigurasi Webpack
└── package.json
```

## Teknologi

- [Leaflet](https://leafletjs.com/) (peta)
- [idb](https://github.com/jakearchibald/idb) (IndexedDB wrapper)
- Webpack, Service Worker, PWA, Push Notification

## Credits

- API: [Dicoding Story API](https://story-api.dicoding.dev/)
- Ikon & gambar: Lihat folder `src/icons` dan `src/screenshots`

---

**Lisensi:** ISC

---

> _Aplikasi ini dibuat untuk pembelajaran PWA dan submission Dicoding._