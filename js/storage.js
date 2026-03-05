var TV_COOKIE_NAME = 'key_tv';

function getCookie(name) {
  var parts = document.cookie.split(';');
  for (var i = 0; i < parts.length; i++) {
    var kv = parts[i].split('=');
    if (kv[0] && kv[0].trim() === name) {
      return decodeURIComponent((kv[1] || '').trim());
    }
  }
  return null;
}

function getStoredKey() {
  try {
    var v = localStorage.getItem(TV_COOKIE_NAME);
    if (v && v.trim().length > 0) { return v; }
  } catch (e) {}
  return getCookie(TV_COOKIE_NAME);
}
