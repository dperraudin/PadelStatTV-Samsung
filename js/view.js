/* global getStoredKey, httpGetJson */

var API_LAMBDA_URL =
  'https://zyc2xjpbhtmjin7bdqk77ryojq0rwonh.lambda-url.eu-west-3.on.aws/?id=';

var iframe = null;
var currentUrl = '';
var pollTimer = null;
var REFRESH_MS = 5000;

/* ---------------- Helpers ---------------- */

function goBackToIndex() {
  if (pollTimer) { clearInterval(pollTimer); }
  window.location.href = 'index.html';
}

function goToMatch() {
  if (pollTimer) { clearInterval(pollTimer); }
  window.location.href = 'match.html';
}

function isAllowedUrl(u) {
  try {
    var a = document.createElement('a');
    a.href = u;
    var host = (a.hostname || '').toLowerCase();

    // 🔐 Whitelist stricte
    return (
      host === 'ws.padeldev.com' ||
      host === 'padeldev.s3.eu-west-3.amazonaws.com'
    );
  } catch (e) {
    return false;
  }
}

/* ---------------- Core ---------------- */

function updateView() {

  var key = getStoredKey(); // vient de storage.js
  if (!key) {
    goBackToIndex();
    return;
  }

  httpGetJson(API_LAMBDA_URL + encodeURIComponent(key) + '.json', 8000,
    function (err, data) {

      if (err || !data || !data.tv) {
        goBackToIndex();
        return;
      }

      var tv = data.tv;
      var idmatch = (tv.idmatch || '').trim();
      var url = (tv.url || '').trim();

      // PRIORITÉ 1 : MATCH
      if (idmatch !== '') {
        goToMatch();
        return;
      }

      // PRIORITÉ 2 : URL vide
      if (url === '') {
        goBackToIndex();
        return;
      }

      // Sécurité iframe
      if (!isAllowedUrl(url)) {
        goBackToIndex();
        return;
      }

      if (url !== currentUrl) {
        currentUrl = url;
        iframe.src = url;
      }

    }
  );
}

/* ---------------- Init ---------------- */

function startView() {

  iframe = document.getElementById('viewer');
  if (!iframe) { return; }

  updateView();
  pollTimer = setInterval(updateView, REFRESH_MS);
}

startView();
