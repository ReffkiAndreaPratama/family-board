/* Family Board - logika */
(function () {
  'use strict';

  const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const DOW = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  const SETTINGS_KEY = 'familyBoardSettings';
  const MESSAGES_KEY = 'familyBoardMessages';

  const WEATHER = {
    0: ['Cerah', '☀️'], 1: ['Cerah berawan', '🌤️'], 2: ['Berawan', '⛅'], 3: ['Mendung', '☁️'],
    45: ['Kabut', '🌫️'], 48: ['Kabut', '🌫️'],
    51: ['Gerimis', '🌦️'], 53: ['Gerimis', '🌦️'], 55: ['Gerimis lebat', '🌧️'],
    61: ['Hujan ringan', '🌦️'], 63: ['Hujan', '🌧️'], 65: ['Hujan lebat', '🌧️'],
    80: ['Hujan lokal', '🌦️'], 81: ['Hujan lokal', '🌧️'], 82: ['Hujan lebat', '⛈️'],
    95: ['Badai petir', '⛈️'], 96: ['Badai petir', '⛈️'], 99: ['Badai petir', '⛈️'],
  };
  const weatherInfo = (code) => WEATHER[code] || ['Cuaca tak dikenal', '🌡️'];

  const $ = (sel) => document.querySelector(sel);
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  let settings = loadSettings();
  let viewMonth = new Date();
  let hubTimer = null;

  // ---------------- penyimpanan ----------------
  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) return Object.assign({ city: 'Jakarta', hub: '' }, JSON.parse(raw));
    } catch (err) { /* diabaikan */ }
    return { city: 'Jakarta', hub: '' };
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (err) { /* diabaikan */ }
  }
  function loadMessages() {
    try {
      const raw = localStorage.getItem(MESSAGES_KEY);
      if (raw) return JSON.parse(raw);
    } catch (err) { /* diabaikan */ }
    return [];
  }
  function saveMessages(list) {
    try { localStorage.setItem(MESSAGES_KEY, JSON.stringify(list)); } catch (err) { /* diabaikan */ }
  }

  // ---------------- jam ----------------
  function tickClock() {
    const now = new Date();
    const time = pad(now.getHours()) + ':' + pad(now.getMinutes());
    $('#clock').textContent = time;
    $('#clockBig').textContent = time;
    $('#dateLine').textContent = DAYS[now.getDay()] + ', ' + now.getDate() + ' ' + MONTHS[now.getMonth()] + ' ' + now.getFullYear();
  }

  // ---------------- kalender ----------------
  function renderCalendar() {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    $('#monthLabel').textContent = MONTHS[month] + ' ' + year;

    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Senin = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const today = new Date();

    let html = DOW.map((d) => `<div class="cal-dow">${d}</div>`).join('');
    const cells = 42;
    for (let i = 0; i < cells; i++) {
      const dayNum = i - startOffset + 1;
      let label;
      let cls = 'cal-day';
      if (dayNum < 1) {
        label = prevDays + dayNum;
        cls += ' other';
      } else if (dayNum > daysInMonth) {
        label = dayNum - daysInMonth;
        cls += ' other';
      } else {
        label = dayNum;
        const d = new Date(year, month, dayNum);
        if (dayNum === today.getDate() && month === today.getMonth() && year === today.getFullYear()) cls += ' today';
        if (d.getDay() === 0 || d.getDay() === 6) cls += ' weekend';
      }
      html += `<div class="${cls}">${label}</div>`;
    }
    $('#calendar').innerHTML = html;
  }

  $('#prevMonth').addEventListener('click', () => {
    viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1);
    renderCalendar();
  });
  $('#nextMonth').addEventListener('click', () => {
    viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);
    renderCalendar();
  });

  // ---------------- cuaca ----------------
  async function geocode(city) {
    const url = 'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&count=1&language=id&format=json';
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const item = (data.results || [])[0];
    if (!item) throw new Error('Kota tidak ditemukan');
    return { lat: item.latitude, lon: item.longitude, label: [item.name, item.admin1].filter(Boolean).join(', ') };
  }

  async function loadWeather() {
    try {
      if (settings.lat == null || settings.lon == null) {
        const geo = await geocode(settings.city);
        settings.lat = geo.lat;
        settings.lon = geo.lon;
        settings.cityLabel = geo.label;
        saveSettings();
      }
      const params = new URLSearchParams({
        latitude: settings.lat,
        longitude: settings.lon,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
        hourly: 'temperature_2m,weather_code',
        timezone: 'auto',
        forecast_days: '1',
      });
      const res = await fetch('https://api.open-meteo.com/v1/forecast?' + params.toString(), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();

      const cur = data.current || {};
      const [desc, icon] = weatherInfo(cur.weather_code);
      $('#wIcon').textContent = icon;
      $('#wTemp').textContent = Math.round(cur.temperature_2m);
      $('#wDesc').textContent = desc;
      $('#wMeta').innerHTML = `<span>terasa ${Math.round(cur.apparent_temperature)}°</span>` +
        `<span>lembap ${cur.relative_humidity_2m}%</span>` +
        `<span>angin ${Math.round(cur.wind_speed_10m)} km/j</span>`;
      $('#cityLabel').textContent = settings.cityLabel || settings.city;

      const hourly = data.hourly || {};
      const hoursEl = $('#hours');
      hoursEl.innerHTML = '';
      if (hourly.time) {
        const now = new Date();
        const nowKey = pad(now.getHours()) + ':00';
        let start = hourly.time.findIndex((t) => t.slice(11, 16) >= nowKey);
        if (start < 0) start = 0;
        for (let i = start; i < Math.min(start + 6, hourly.time.length); i++) {
          const h = Number(hourly.time[i].slice(11, 13));
          const [, hIcon] = weatherInfo(hourly.weather_code[i]);
          hoursEl.insertAdjacentHTML('beforeend', `
            <div class="hour-cell${i === start ? ' now' : ''}">
              <div class="h-time">${i === start ? 'SEKARANG' : pad(h) + ':00'}</div>
              <div class="h-icon">${hIcon}</div>
              <div class="h-temp">${Math.round(hourly.temperature_2m[i])}°</div>
            </div>`);
        }
      }
    } catch (err) {
      $('#wDesc').textContent = 'Gagal memuat cuaca';
      $('#cityLabel').textContent = settings.city;
    }
  }

  // ---------------- pesan keluarga ----------------
  function renderMessages() {
    const list = loadMessages();
    const target = $('#messages');
    if (!list.length) {
      target.innerHTML = '<p class="empty">Belum ada pesan. Tekan ＋ untuk menulis.</p>';
      return;
    }
    target.innerHTML = list.map((m, i) => `
      <div class="msg">
        ${esc(m.text)}
        <span class="when">${esc(m.when)}</span>
        <button class="del" data-del="${i}" aria-label="Hapus pesan">✕</button>
      </div>`).join('');
    target.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const updated = loadMessages().filter((_, idx) => idx !== Number(btn.dataset.del));
        saveMessages(updated);
        renderMessages();
      });
    });
  }

  $('#addMessageBtn').addEventListener('click', () => {
    const form = $('#msgForm');
    form.hidden = !form.hidden;
    if (!form.hidden) $('#msgInput').focus();
  });

  $('#msgForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('#msgInput').value.trim();
    if (!text) return;
    const list = loadMessages();
    list.unshift({ text, when: new Date().toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) });
    saveMessages(list.slice(0, 30));
    $('#msgInput').value = '';
    $('#msgForm').hidden = true;
    renderMessages();
  });

  // ---------------- IOT hub ----------------
  function setHubStatus(text, ok) {
    $('#hubStatus').textContent = text;
    const led = $('#hubLed');
    led.className = 'led' + (ok === true ? ' on' : ok === false ? ' off' : '');
  }

  async function loadHub() {
    if (!settings.hub) {
      setHubStatus('hub belum diatur', null);
      return;
    }
    try {
      const res = await fetch(settings.hub.replace(/\/$/, '') + '/api/data', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      setHubStatus('terhubung', true);

      const devices = data.devices || [];
      const devTarget = $('#iotDevices');
      if (!devices.length) {
        devTarget.innerHTML = '<p class="empty">Tidak ada perangkat di hub.</p>';
      } else {
        devTarget.innerHTML = devices.map((d) => `
          <div class="iot-device">
            <div>
              <div class="name">${esc(d.name)}</div>
              <div class="state ${d.state === 'on' ? 'on' : ''}">${esc(d.state.toUpperCase())}</div>
            </div>
            <button class="switch ${d.state === 'on' ? 'on' : ''}" data-device="${esc(d.id)}" aria-label="Toggle ${esc(d.name)}" aria-pressed="${d.state === 'on'}"><span class="knob"></span></button>
          </div>`).join('');
        devTarget.querySelectorAll('[data-device]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            btn.classList.add('pending');
            btn.disabled = true;
            try {
              await fetch(settings.hub.replace(/\/$/, '') + '/api/devices/' + encodeURIComponent(btn.dataset.device), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ state: 'toggle' }),
              });
            } catch (err) { /* tampil di poll berikutnya */ }
            loadHub();
          });
        });
      }

      const sensors = data.sensors || [];
      $('#iotSensors').innerHTML = sensors.map((s) => {
        const key = Object.keys(s.values || {})[0];
        const val = key == null ? '-' : s.values[key];
        return `<div class="iot-sensor"><span>${esc(s.name)}</span><span class="v">${esc(val)} ${esc(s.unit || '')}</span></div>`;
      }).join('');
    } catch (err) {
      setHubStatus('hub terputus', false);
    }
  }

  function startHubPolling() {
    clearInterval(hubTimer);
    loadHub();
    hubTimer = setInterval(loadHub, 5000);
  }

  // ---------------- pengaturan ----------------
  const dialog = $('#settingsDialog');
  $('#settingsBtn').addEventListener('click', () => {
    $('#cityInput').value = settings.city || '';
    $('#hubInput').value = settings.hub || '';
    $('#settingsHint').textContent = '';
    dialog.showModal();
  });

  // Tangani submit (bukan event 'close' - tidak selalu dikirim browser)
  dialog.querySelector('form').addEventListener('submit', (e) => {
    const action = e.submitter ? e.submitter.value : 'cancel';
    if (action !== 'save') return;
    const newCity = $('#cityInput').value.trim() || 'Jakarta';
    const newHub = $('#hubInput').value.trim();
    if (newCity !== settings.city) {
      settings.city = newCity;
      settings.lat = null;
      settings.lon = null;
      settings.cityLabel = '';
    }
    settings.hub = newHub;
    saveSettings();
    loadWeather();
    startHubPolling();
  });

  // ---------------- init ----------------
  tickClock();
  setInterval(tickClock, 1000);
  renderCalendar();
  setInterval(renderCalendar, 60000);
  renderMessages();
  loadWeather();
  setInterval(loadWeather, 10 * 60 * 1000);
  startHubPolling();
})();
