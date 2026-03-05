var TV_COOKIE_NAME ='key_tv';

var MAIN_MESSAGES = [
 'Les scores et les stats en direct<br>Scannez le QR code',
 'Live scores and stats<br>Scan the QR code',
 'Resultados y estadísticas en directo<br>Escanea el código QR',
 'Live scores en statistieken<br>Scan de QR-code'
];

var messageIndex = 0;
var messageTimer = null;

/* ---------------- STORAGE ---------------- */

function getStoredKey() {
  try {
    var v = localStorage.getItem(TV_COOKIE_NAME);
    if (v && v.trim() !=='') { return v };
  } catch (e) {}
  return'';
}

function storeKey(value) {
  try {
    localStorage.setItem(TV_COOKIE_NAME, value);
  } catch (e) {
    console.error('Storage error:', e);
  }
}

/* ---------------- MESSAGE ROTATION ---------------- */

function startMessageRotation() {

  var el = document.querySelector('.main-text');
  if (!el) { return };

  el.innerHTML = MAIN_MESSAGES[0];
  messageIndex = 0;

  if (messageTimer) { return };

  messageTimer = setInterval(function () {
    messageIndex = (messageIndex + 1) % MAIN_MESSAGES.length;
    el.innerHTML = MAIN_MESSAGES[messageIndex];
  }, 5000);
}

function stopMessageRotation() {
  if (messageTimer) {
    clearInterval(messageTimer);
    messageTimer = null;
  }
}

/* ---------------- UI UPDATE ---------------- */

function updateUI(tv) {

  var key = tv.key ||'';

  // QR
  var qr = document.getElementById('qrImage');
  if (qr && key) {
    qr.src =
     'https://ws.padeldev.com/tv/tv/' +
      encodeURIComponent(key) +
     '/qr.png';
  }

  // Key bottom right
  var keyEl = document.getElementById('tvKey');
  if (keyEl) {
    keyEl.textContent = key;
  }

  // Title
  var titleEl = document.querySelector('.title');

  if (titleEl) {
    if (tv.name && tv.name.trim() !=='') {
      titleEl.textContent = tv.name;
      stopMessageRotation();
    } else {
      titleEl.textContent ='Padel Stats TV';
      startMessageRotation();
    }
  }
}

/* ---------------- CONNECT TV ---------------- */

function connectTV() {

  var storedKey = getStoredKey();

  var screenWidth = window.innerWidth || 1920;
  var screenHeight = window.innerHeight || 1080;

  var url =
   'https://ws.padeldev.com/stat/tv/connect?key=' +
    encodeURIComponent(storedKey) +
   '&output=json' +
   '&screen=' +
    screenWidth +
   'x' +
    screenHeight;

  console.log('[CONNECT]', url);

  fetch(url)
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP' + response.status);
      return response.json();
    })
    .then(function (data) {

      console.log('[CONNECT RESPONSE]', data);

      if (!data || !data.res || data.res.status !=='Success') {
        console.warn('Invalid response');
        return;
      }

      if (!data.tv || !data.tv.key) {
        console.warn('Missing tv.key');
        return;
      }

      var newKey = data.tv.key.trim();

      storeKey(newKey);
      updateUI(data.tv);
    })
    .catch(function (error) {
      console.error('Connect error:', error);
    });
}

/* ---------------- INIT ---------------- */

document.addEventListener('DOMContentLoaded', function () {
  connectTV();
});
