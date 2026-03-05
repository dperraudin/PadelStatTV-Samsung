(function () {
  function exitApp() {
    try {
      tizen.application.getCurrentApplication().exit();
    } catch (e) {}
  }

  function goHome() {
    if (location.pathname.indexOf('index.html') === -1) {
      window.location.href = 'index.html';
    } else {
      exitApp();
    }
  }

  document.addEventListener('tizenhwkey', function (e) {
    if (e.keyName === 'exit') {
      exitApp();
    }
    if (e.keyName === 'back') {
      goHome();
    }
  });
})();
