var API_LAMBDA_URL =
  'https://zyc2xjpbhtmjin7bdqk77ryojq0rwonh.lambda-url.eu-west-3.on.aws/?id=';

var routerTimer = null;

function fetchTvState(key, callback) {

  if (!key) {
    callback(null);
    return;
  }

  var url = API_LAMBDA_URL + encodeURIComponent(key) + '.json';

  httpGetJson(url, 8000, function (err, data) {

    if (err || !data || !data.tv) {
      callback(null);
      return;
    }

    callback(data.tv);
  });
}

function routeFromTvState(tv, currentPage) {

  // Mise à jour du titre
  var title = document.getElementById('title');
  if (title && tv && tv.name) {
    title.innerHTML = tv.name;
  }

  if (!tv) {
    if (currentPage !== 'index') {
      window.location.href = 'index.html';
    }
    return;
  }

  var idmatch = (tv.idmatch || '').trim();
  var url = (tv.url || '').trim();
  var staticurl = (tv.staticurl || '').trim();

  if (idmatch !== '') {
    if (currentPage !== 'match') {
      window.location.href =
        'match.html';
    }
    return;
  }

  if (url !== '') {
    if (currentPage !== 'view') {
      window.location.href =
        'view.html';
    }
    return;
  }

  if (staticurl !== '') {
    if (currentPage !== 'slideshow') {
      window.location.href =
        'slideshow.html';
    }
    return;
  }

  if (currentPage !== 'index') {
    window.location.href = 'index.html';
  }
}

function detectCurrentPage() {
  var path = window.location.pathname.toLowerCase();

  if (path.indexOf('match') !== -1) { return 'match'; }
  if (path.indexOf('view') !== -1) { return 'view'; }
  if (path.indexOf('slideshow') !== -1) { return 'slideshow'; }
  return 'index';
}

function startRouter() {

  function poll() {
    var key = getStoredKey();
    if (!key) { 
      console.log('[ROUTER] No stored key yet');
      return; 
    }

    fetchTvState(key, function (tv) {
      console.log('[ROUTER] TV:', tv);
      routeFromTvState(tv, detectCurrentPage());
    });
  }

  poll();
  routerTimer = setInterval(poll, 5000);
}

startRouter();
