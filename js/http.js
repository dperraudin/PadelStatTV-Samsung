// js/http.js (ES5)
function httpGetText(url, timeoutMs, cb) {
  try {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.timeout = timeoutMs || 8000;

    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) { return; }
      if (xhr.status >= 200 && xhr.status < 300) { cb(null, xhr.responseText); }
      else { cb(new Error('HTTP ' + xhr.status)); }
    };

    xhr.ontimeout = function () { cb(new Error('timeout')); };
    xhr.onerror = function () { cb(new Error('network')); };

    xhr.send(null);
  } catch (e) {
    cb(e);
  }
}

function httpGetJson(url, timeoutMs, cb) {
  httpGetText(url, timeoutMs, function (err, text) {
    if (err) { return cb(err); }
    try { cb(null, JSON.parse(text)); }
    catch (e) { cb(e); }
  });
}
