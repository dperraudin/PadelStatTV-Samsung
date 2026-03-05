/* global getStoredKey, httpGetJson */

var API_LAMBDA_URL =
  'https://zyc2xjpbhtmjin7bdqk77ryojq0rwonh.lambda-url.eu-west-3.on.aws/?id=';

var iframe = null;
var currentUrl = '';
var altTimer = 0;
var updateTimer = null;
var REFRESH_MS = 4000;

/* ---------------------------- Helpers ---------------------------- */

function goBackToIndex() {
  if (updateTimer) { clearInterval(updateTimer); }
  window.location.href = 'index.html';
}

function isAllowedUrl(u) {
  try {
    var a = document.createElement('a');
    a.href = u;
    var host = (a.hostname || '').toLowerCase();

    return host === 'ws.padeldev.com';
  } catch (e) {
    return false;
  }
}

/* ---------------------------- Core ---------------------------- */

function updateMatch() {

  var key = getStoredKey(); // vient de storage.js
  if (!key) {
    goBackToIndex();
    return;
  }

  // 1️⃣ JSON principal
  httpGetJson(API_LAMBDA_URL + encodeURIComponent(key) + '.json', 8000,
    function (err, data) {

      if (err || !data || !data.tv || !data.tv.idmatch) {
        goBackToIndex();
        return;
      }

      var tv = data.tv;
      var idmatch = tv.idmatch.toLowerCase();
      var idlive = (tv.idlive || 'default').toLowerCase();
      var lang = (tv.lang || 'en').toLowerCase();

      // 2️⃣ XML match
      var xmlUrl =
        API_LAMBDA_URL + idmatch + '.xml&nocache=' + Date.now();

      httpGetText(xmlUrl, 8000, function (err2, text) {

        if (err2 || !text) {
          goBackToIndex();
          return;
        }

        var parser = new DOMParser();
        var xml = parser.parseFromString(text, 'application/xml');
        var node = xml.querySelector('match > score > value');
        var score = node ? node.textContent : '';

        var base = 'https://ws.padeldev.com/live/' + idlive + '/';
        var newUrl = base + 'scoretv.html?res=hd&idmatch=' + idmatch;

        if (
          score.indexOf('0-0 0/0') === 0 &&
          score.indexOf('0/0 0/0 0/0') === -1
        ) {

          altTimer += REFRESH_MS / 1000;
          if (altTimer >= 30) { altTimer = 0; }

          if (altTimer < 10) {
            newUrl =
              base +
              'column-player.html?res=hd&lang=' +
              lang +
              '&idmatch=' +
              idmatch;
          } else {
            newUrl =
              base +
              'evolution.html?res=hd&lang=' +
              lang +
              '&idmatch=' +
              idmatch;
          }

        } else {
          altTimer = 0;
        }

        if (newUrl !== currentUrl && isAllowedUrl(newUrl)) {
          currentUrl = newUrl;
          iframe.src = newUrl;
        }

      });

    }
  );
}

/* ---------------------------- Init ---------------------------- */

function startMatch() {

  iframe = document.getElementById('viewer');
  if (!iframe) { return; }

  updateMatch();
  updateTimer = setInterval(updateMatch, REFRESH_MS);
}

startMatch();
