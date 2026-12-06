# Family Board

Papan keluarga untuk TV / dinding: jam besar, kalender, cuaca, status perangkat
rumah (IOT Hub), dan pesan keluarga - semua dalam satu halaman.

## Fitur

- **Jam & tanggal** besar (bahasa Indonesia)
- **Kalender bulanan** dengan navigasi bulan dan penanda hari ini
- **Cuaca** (Open-Meteo, tanpa API key) + prakiraan 6 jam ke depan
- **Pesan keluarga** - tempel pesan singkat (tersimpan di perangkat)
- **Rumah** - status lampu/relay dan sensor dari [IOT Hub](https://github.com/ReffkiAndreaPratama/iot-hub),
  bisa di-toggle langsung dari board
- Setelan kota dan URL hub disimpan di perangkat

## Menjalankan

Buka lewat server HTTP kecil (butuh server karena fetch cuaca):

```powershell
D:\telegram-ai-bot\venv\Scripts\python.exe -m http.server 8090 --directory family-board
# atau di STB: sudo bash setup/install-dashboard.sh (lihat repo stb-hinas)
```

Lalu buka `http://localhost:8090/` di PC atau `http://IP-PC:8090/` di TV/HP.

## Pengaturan

Klik **⚙ Pengaturan**:
- **Kota** - nama kota untuk cuaca (dicari otomatis ke Open-Meteo)
- **URL IOT Hub** - mis. `http://192.168.1.36:8745` (kosongkan jika tidak dipakai)

## Sudah diuji

Di browser: jam & tanggal, kalender 42 sel dengan hari ini ditandai, cuaca
Jakarta termuat (26°), pesan keluarga ditambah, hub IOT tersambung (2 perangkat),
toggle perangkat berubah status. Selama tes ditemukan dua masalah browser yang
ditangani: event `close` dialog tidak selalu dikirim (ditangani lewat `submit`)
dan CORS preflight untuk POST ke hub (ditangani di sisi IOT Hub).

## Batasan

- Pesan keluarga tersimpan di perangkat (localStorage) - tidak sinkron antar perangkat.
- Tanpa internet, jam & kalender tetap jalan; cuaca tidak.
