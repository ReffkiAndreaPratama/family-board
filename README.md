# Family Board

[![Platform: Web](https://img.shields.io/badge/platform-web-ff9de2)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![License: MIT](https://img.shields.io/badge/license-MIT-c9f45f)](LICENSE)

A family board for the TV or the wall: big clock, calendar, weather, home device
status (IOT Hub), and family messages - all on one page.

![Screenshot](docs/screenshot.png)

*Versi Bahasa Indonesia: [README.id.md](README.id.md)*

## Features

- **Big clock & date** (Indonesian)
- **Monthly calendar** with month navigation and a marker for today
- **Weather** ([Open-Meteo](https://open-meteo.com/), no API key) + 6-hour forecast
- **Family messages** - leave a short note (stored on the device)
- **Home** - light/relay and sensor status from [IOT Hub](https://github.com/ReffkiAndreaPratama/iot-hub),
  toggle devices straight from the board
- City and hub URL settings are saved on the device

## Requirements

- A modern browser (TV, tablet, phone, or PC).
- A local HTTP server - the page fetches weather, so `file://` is not enough.
- Optional: IOT Hub on the same network.

## Run

Serve the folder over HTTP:

```powershell
python -m http.server 8090 --directory family-board
# or on the STB: sudo bash setup/install-dashboard.sh (see the stb-hinas repo)
```

Then open `http://localhost:8090/` on the PC or `http://PC-IP:8090/` on the TV/phone.

## Settings

Click **⚙ Pengaturan**:
- **City** - city name for the weather (looked up automatically on Open-Meteo)
- **IOT Hub URL** - e.g. `http://192.168.1.36:8745` (leave empty if unused)

## Data & privacy

Family messages, settings, and cached coordinates are kept only in the browser's
localStorage on the device showing the board - they are never uploaded anywhere.
The page talks to Open-Meteo (weather) and to the optional IOT Hub URL you enter.
No personal family data is stored in this repository.

## Tested

In a browser: clock & date, a 42-cell calendar with today marked, Jakarta weather
loaded (26°), a family message added, IOT hub connected (2 devices), and a device
toggle changing state. Two browser quirks found during testing are handled: the
dialog `close` event is not always delivered (handled through `submit`) and the
CORS preflight for POST to the hub (handled on the IOT Hub side).

## Limitations

- Family messages are stored on the device (localStorage) - not synced between devices.
- Without internet the clock & calendar still work; weather does not.

## License

MIT - see [LICENSE](LICENSE).
