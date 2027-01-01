# iMirror Studio — Windows 11 + iPhone XR

Dashboard Electron untuk mengelola dua engine mirroring eksternal: USB capture dan AirPlay wireless. Aplikasi ini tidak mengimplementasikan protokol AirPlay/USB sendiri; engine resmi pihak ketiga dipilih dari dalam dashboard.

## Fitur yang tersedia
- Dashboard lokal untuk Windows 10/11 x64.
- Launch/stop engine USB dan AirPlay.
- AirPlay: resolusi maksimum dapat diatur melalui `--mirror-res WxH`.
- USB: launch engine dan screenshot melalui opsi CLI `--capture-frame`.
- Folder screenshot dapat dipilih.
- Petunjuk recording dan fullscreen AirPlay melalui shortcut engine.
- FPS USB dipilih dari panel aplikasi USB (1/5/25/30/60). Nilai di dashboard hanya menyimpan pilihan dan menjadi pengingat; engine USB mengatur FPS dari UI-nya.

## Keterbatasan yang perlu diketahui
1. USB iPhone bukan protokol scrcpy. Dashboard menjalankan aplikasi USB terpisah.
2. AirPlay-Windows adalah engine wireless. Kabel USB hanya dapat menjadi jalur jaringan melalui Personal Hotspot pada konfigurasi yang mendukung, bukan video USB native.
3. Recording dan fullscreen AirPlay dikendalikan di jendela AirPlay-Windows: `R` untuk rekam, `F`/`F11` fullscreen, `Esc` keluar.
4. FPS AirPlay tidak dipaksa dashboard karena receiver ini tidak mendokumentasikan opsi CLI FPS.
5. iOS Screen Capture Tool USB menyebut persyaratan Developer Mode untuk iOS 16+, dan konfigurasi Apple driver/service. Periksa README engine sebelum mengaktifkan.

## Prasyarat
- Windows 11 64-bit.
- Node.js LTS dan npm.
- Engine USB: [IosScreenCaptureTool](https://github.com/BieleckiLtd/IosScreenCaptureTool) (download ZIP release, ekstrak semua file).
- Engine Wi-Fi: [AirPlay-Windows](https://github.com/moieric11/AirPlay-Windows) (download ZIP Windows x64, ekstrak semua file; jangan pisahkan DLL dari EXE).

## Menjalankan dari source
1. Ekstrak folder project.
2. Buka PowerShell pada folder `imirror-studio`.
3. Jalankan:
   ```powershell
   npm install
   npm start
   ```
4. Di dashboard, klik **Pilih USB Engine** dan pilih `IosScreenCaptureTool.exe`.
5. Klik **Pilih AirPlay Engine** dan pilih `airplay-windows.exe`.
6. Pilih resolusi maksimum, lalu **Simpan pengaturan**.

## USB (iPhone XR)
1. Pasang driver Apple yang diminta oleh dokumentasi IosScreenCaptureTool; sambungkan iPhone memakai kabel Lightning yang mendukung data.
2. Buka kunci iPhone dan tekan **Trust This Computer** bila diminta.
3. Klik **Mulai USB**. Jika engine meminta izin administrator, setujui hanya jika file berasal dari rilis resmi yang telah diperiksa.
4. Atur FPS di panel engine USB.
5. Klik **Screenshot USB** untuk menyimpan frame terakhir ke folder yang dipilih.

Catatan: dokumentasi IosScreenCaptureTool menyebut Developer Mode untuk iOS 16 atau lebih baru dan persyaratan Apple Developer Tools. Ikuti instruksi resmi engine untuk versi iOS yang terpasang; jangan menganggap semua perangkat akan langsung berfungsi.

## Wireless (AirPlay)
1. Pastikan iPhone dan PC berada pada Wi-Fi/jaringan lokal yang sama. Hindari guest Wi-Fi/client isolation.
2. Klik **Mulai AirPlay**. Izinkan aplikasi pada Windows Firewall untuk jaringan Private bila diminta.
3. Pada iPhone: Control Center → **Screen Mirroring** → pilih `AirPlay-Windows`.
4. Rekam: fokuskan jendela AirPlay-Windows lalu tekan `R`.
5. Fullscreen: tekan `F` atau `F11`; `Esc` untuk keluar.
6. Screenshot AirPlay dapat diambil dari fitur screenshot Windows (Win+Shift+S) atau alat screenshot pada receiver bila tersedia.

## Build portable
```powershell
npm install
npm run dist
```
File portable akan dibuat oleh electron-builder di folder `dist`.

## Struktur
```text
imirror-studio/
  package.json
  README.md
  src/
    main.cjs       # proses Electron, pemanggilan engine
    preload.cjs    # jembatan IPC aman
    index.html     # dashboard
    style.css      # tampilan
    renderer.js    # interaksi UI
```

## Lisensi
Kode dashboard ini disediakan untuk dipelajari dan dimodifikasi. Engine eksternal memiliki lisensi dan ketentuan masing-masing; baca lisensinya sebelum redistribusi.
