/* =========================================================
   감자 (Gamza) Application Bootstrap & Screen Integration
   ========================================================= */

(function (global) {
  'use strict';

  function initApp() {
    var Gamza = global.Gamza;
    var Screens = global.GamzaScreens || {};

    if (!Gamza) {
      console.error('[Gamza] data.js must be loaded before app.js');
      return;
    }

    var listRoot = document.getElementById('screen-list');
    var detailRoot = document.getElementById('screen-detail');
    var writeRoot = document.getElementById('screen-write');
    var authRoot = document.getElementById('screen-auth');
    var chatRoot = document.getElementById('screen-chat');

    if (typeof Screens.initList === 'function' && listRoot) {
      Screens.initList(listRoot);
    }

    if (typeof Screens.initDetail === 'function' && detailRoot) {
      Screens.initDetail(detailRoot);
    }

    if (typeof Screens.initWrite === 'function' && writeRoot) {
      Screens.initWrite(writeRoot);
    }

    if (typeof Screens.initAuthModal === 'function' && authRoot) {
      Screens.initAuthModal(authRoot);
    }

    if (typeof Screens.initChatModal === 'function' && chatRoot) {
      Screens.initChatModal(chatRoot);
    }

    // Ensure initial screen state matches and load Supabase data
    Gamza.navigate('list');
    if (typeof Gamza.initAppData === 'function') {
      Gamza.initAppData();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(window);
