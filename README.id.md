# Family Board

[![Platform: Web](https://img.shields.io/badge/platform-web-ff9de2)](https://developer.mozilla.org/id/docs/Web/HTML)
[![License: MIT](https://img.shields.io/badge/license-MIT-c9f45f)](LICENSE)

Papan keluarga untuk TV / dinding: jam besar, kalender, cuaca, status perangkat
rumah (IOT Hub), dan pesan keluarga - semua dalam satu halaman.

![Screenshot](docs/screenshot.png)

*English version: [README.md](README.md)*

## Fitur

- **Jam & tanggal** besar (bahasa Indonesia)
- **Kalender bulanan** dengan navigasi bulan dan penanda hari ini
- **Cuaca** ([Open-Meteo](https://open-meteo.com/), tanpa API key) + prakiraan 6 jam ke depan
- **Pesan keluarga** - tempel pesan singkat (tersimpan di perangkat)
- **Rumah** - status lampu/relay dan sensor dari [IOT Hub](https://github.com/ReffkiAndreaPratama/iot-hub),
  bisa di-toggle langsung dari board
- Setelan kota dan URL hub disimpan di perangkat

## Kebutuhan

- Browser modern (TV, tablet, HP, atau PC).
- Server HTTP lokal - halaman mengambil cuaca, jadi `file://` tidak cukup.
- Opsional: IOT Hub di jaringan yang sama.

## Menjalankan

Sajikan lewat server HTTP:

```powershell
python -m http.server 8090 --directory family-board
# atau di STB: sudo bash setup/install-dashboard.sh (lihat repo stb-hinas)
```

Lalu buka `http://localhost:8090/` di PC atau `http://IP-PC:8090/` di TV/HP.

## Pengaturan

Klik **⚙ Pengaturan**:
- **Kota** - nama kota untuk cuaca (dicari otomatis ke Open-Meteo)
- **URL IOT Hub** - mis. `http://192.168.1.36:8745` (kosongkan jika tidak dipakai)

## Data & privasi

Pesan keluarga, pengaturan, dan koordinat tersimpan hanya di localStorage browser
pada perangkat yang menampilkan board - tidak pernah diunggah ke mana pun.
Halaman hanya memanggil Open-Meteo (cuaca) dan URL IOT Hub opsional yang kamu isi.
Tidak ada data pribadi keluarga yang tersimpan di repositori ini.

## Sudah diuji

Di browser: jam & tanggal, kalender 42 sel dengan hari ini ditandai, cuaca
Jakarta termuat (26°), pesan keluarga ditambah, hub IOT tersambung (2 perangkat),
toggle perangkat berubah status. Selama tes ditemukan dua masalah browser yang
ditangani: event `close` dialog tidak selalu dikirim (ditangani lewat `submit`)
dan CORS preflight untuk POST ke hub (ditangani di sisi IOT Hub).

## Batasan

- Pesan keluarga tersimpan di perangkat (localStorage) - tidak sinkron antar perangkat.
- Tanpa internet, jam & kalender tetap jalan; cuaca tidak.

## Lisensi

MIT - lihat [LICENSE](LICENSE).
