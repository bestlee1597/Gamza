/* =========================================================
   감자 (Gamza) Screen 1: 상품 목록 (Product List)
   ========================================================= */

(function (global) {
  'use strict';

  global.GamzaScreens = global.GamzaScreens || {};

  var POTATO_LOGO_SVG =
    '<svg class="brand-logo__icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
      '<path d="M20.5 5C12.2 5 6.5 11.4 6.5 20.6C6.5 29.5 12.1 35 20.3 35C28.7 35 33.5 29.2 33.5 20.2C33.5 11.5 28.4 5 20.5 5Z" fill="#D9A773" stroke="#8B5E34" stroke-width="2.2"/>' +
      '<ellipse cx="14" cy="13.5" rx="1.6" ry="1.1" transform="rotate(-18 14 13.5)" fill="#BA824E"/>' +
      '<circle cx="27" cy="14" r="1.2" fill="#BA824E"/>' +
      '<circle cx="13" cy="27.5" r="1.1" fill="#BA824E"/>' +
      '<circle cx="16.2" cy="19.5" r="1.7" fill="#2B211B"/>' +
      '<circle cx="24.2" cy="19.5" r="1.7" fill="#2B211B"/>' +
      '<circle cx="13.5" cy="22.2" r="1.9" fill="#E8997E" opacity="0.7"/>' +
      '<circle cx="26.8" cy="22.2" r="1.9" fill="#E8997E" opacity="0.7"/>' +
      '<path d="M17.5 22.8C18.3 24.1 21.9 24.1 22.8 22.8" stroke="#2B211B" stroke-width="1.8" stroke-linecap="round"/>' +
    '</svg>';

  var SEARCH_ICON_SVG =
    '<svg class="header-search__icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
      '<circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.8"/>' +
      '<path d="M13.5 13.5L17.2 17.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
    '</svg>';

  var CLEAR_ICON_SVG =
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
      '<path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
    '</svg>';

  var WRITE_ICON_SVG =
    '<svg class="header-write-icon" viewBox="0 0 18 18" fill="none" aria-hidden="true">' +
      '<path d="M9 3.5V14.5M3.5 9H14.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>';

  var EMPTY_POTATO_SVG =
    '<svg class="empty-state__icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
      '<path d="M32.5 10C19.5 10 11 19.6 11 33C11 45.8 19.4 54 32.2 54C45.3 54 53 45.3 53 32.2C53 19.4 44.8 10 32.5 10Z" fill="#F3E8DC" stroke="#C68B59" stroke-width="2.4"/>' +
      '<circle cx="25.5" cy="30.5" r="2.2" fill="#68584C"/>' +
      '<circle cx="38.5" cy="30.5" r="2.2" fill="#68584C"/>' +
      '<path d="M27.5 39C29.3 36.8 34.7 36.8 36.5 39" stroke="#68584C" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="44" cy="18" r="1.8" fill="#D9A773"/>' +
      '<circle cx="21" cy="21" r="1.5" fill="#D9A773"/>' +
    '</svg>';

  function buildShell(rootEl) {
    rootEl.classList.add('screen-list');
    rootEl.innerHTML =
      '<header class="site-header" id="list-header">' +
        '<div class="gamza-container site-header__inner">' +
          '<button type="button" class="brand-logo" id="brand-logo-btn" aria-label="감자 홈으로 이동 및 필터 초기화">' +
            POTATO_LOGO_SVG +
            '<span class="brand-logo__text">감자</span>' +
          '</button>' +
          '<div class="header-search" role="search">' +
            SEARCH_ICON_SVG +
            '<input type="search" id="search-input" class="field-input header-search__input" placeholder="찾으시는 물품을 검색해보세요" aria-label="상품 검색" autocomplete="off" />' +
            '<button type="button" id="search-clear-btn" class="header-search__clear is-hidden" aria-label="검색어 지우기">' +
              CLEAR_ICON_SVG +
            '</button>' +
          '</div>' +
          '<div class="header-actions">' +
            '<button type="button" id="header-write-btn" class="btn btn-primary">' +
              WRITE_ICON_SVG +
              '<span>글쓰기</span>' +
            '</button>' +
            '<button type="button" id="header-chat-btn" class="btn btn-secondary">채팅</button>' +
            '<button type="button" id="header-login-btn" class="btn btn-secondary">로그인</button>' +
            '<button type="button" id="header-nickname-btn" class="btn btn-soft header-nickname-btn is-hidden" aria-label="내 프로필 열기">' +
              '<img id="header-nickname-avatar" class="header-nickname-avatar" src="assets/avatar-1.svg" alt="" />' +
              '<span id="header-nickname-text" class="header-nickname-text"></span>' +
            '</button>' +
            '<button type="button" id="header-logout-btn" class="btn btn-secondary is-hidden">로그아웃</button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<main class="list-main">' +
        '<section class="filter-section" aria-label="상품 필터">' +
          '<div class="gamza-container">' +
            '<div class="category-bar" id="category-bar" role="group" aria-label="카테고리 필터"></div>' +
            '<div class="list-toolbar">' +
              '<p class="list-count" id="list-count" aria-live="polite">총 <strong>0</strong>개</p>' +
              '<div class="list-toolbar-right">' +
                '<button type="button" id="favorites-toggle-btn" class="availability-toggle" aria-pressed="false">' +
                  '<span class="availability-toggle__indicator" aria-hidden="true"></span>' +
                  '<span>관심만 보기</span>' +
                '</button>' +
                '<button type="button" id="available-toggle-btn" class="availability-toggle" aria-pressed="false">' +
                  '<span class="availability-toggle__indicator" aria-hidden="true"></span>' +
                  '<span>거래 가능만 보기</span>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="gamza-container product-section" aria-label="상품 목록">' +
          '<div class="product-grid" id="product-grid"></div>' +
          '<div class="empty-state is-hidden" id="list-empty-state">' +
            EMPTY_POTATO_SVG +
            '<h2 class="empty-state__title">조건에 맞는 상품이 없어요</h2>' +
            '<p class="empty-state__desc">검색어나 카테고리 필터를 초기화해 다시 둘러보세요.</p>' +
            '<button type="button" id="empty-reset-btn" class="btn btn-soft">필터 초기화</button>' +
          '</div>' +
        '</section>' +
      '</main>';
  }

  function createProductCard(item) {
    var Gamza = global.Gamza;
    var card = document.createElement('article');
    card.className = 'product-card' + (item.status === '거래 완료' ? ' product-card--sold' : '');
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('data-product-id', item.id);

    var sellerNickname = (item.seller && item.seller.nickname) ? item.seller.nickname : '감자 이웃';
    var formattedPrice = Gamza.formatPrice(item.price);
    card.setAttribute(
      'aria-label',
      item.title + ', ' + formattedPrice + ', ' + item.status + ', ' + item.location + ', 판매자 ' + sellerNickname
    );

    // Media wrapper
    var media = document.createElement('div');
    media.className = 'product-card__media';

    var img = document.createElement('img');
    img.className = 'product-card__image';
    img.src = item.image || 'assets/item-default.svg';
    img.alt = item.title;
    img.loading = 'lazy';
    img.addEventListener('error', function handleImgError() {
      if (img.getAttribute('src') !== 'assets/item-default.svg') {
        img.src = 'assets/item-default.svg';
      }
    });

    var badge = document.createElement('span');
    badge.className = 'status-badge ' + Gamza.getStatusBadgeClass(item.status) + ' product-card__badge';
    badge.textContent = item.status;

    media.appendChild(img);
    media.appendChild(badge);

    // Body wrapper
    var body = document.createElement('div');
    body.className = 'product-card__body';

    var title = document.createElement('h3');
    title.className = 'product-card__title';
    title.textContent = item.title;

    var meta = document.createElement('div');
    meta.className = 'product-card__meta';

    var loc = document.createElement('span');
    loc.className = 'product-card__location';
    loc.textContent = item.location;

    var dot = document.createElement('span');
    dot.className = 'product-card__dot';
    dot.setAttribute('aria-hidden', 'true');
    dot.textContent = '·';

    var time = document.createElement('span');
    time.className = 'product-card__time';
    time.textContent = item.uploadedAt;

    meta.appendChild(loc);
    meta.appendChild(dot);
    meta.appendChild(time);

    var author = document.createElement('div');
    author.className = 'product-card__author';

    var authorAvatar = document.createElement('img');
    authorAvatar.className = 'product-card__author-avatar';
    authorAvatar.src = (item.seller && item.seller.avatar) ? item.seller.avatar : 'assets/avatar-1.svg';
    authorAvatar.alt = '';
    authorAvatar.addEventListener('error', function () {
      if (authorAvatar.getAttribute('src') !== 'assets/avatar-1.svg') {
        authorAvatar.src = 'assets/avatar-1.svg';
      }
    });

    var authorName = document.createElement('span');
    authorName.className = 'product-card__author-name';
    authorName.textContent = sellerNickname;

    author.appendChild(authorAvatar);
    author.appendChild(authorName);

    var footer = document.createElement('div');
    footer.className = 'product-card__footer';

    var price = document.createElement('p');
    price.className = 'product-card__price';
    price.textContent = formattedPrice;

    var cat = document.createElement('span');
    cat.className = 'product-card__category';
    cat.textContent = item.category;

    footer.appendChild(price);
    footer.appendChild(cat);

    body.appendChild(title);
    body.appendChild(meta);
    body.appendChild(author);
    body.appendChild(footer);

    card.appendChild(media);
    card.appendChild(body);

    return card;
  }

  global.GamzaScreens.initList = function (rootEl) {
    if (!rootEl) return;
    var Gamza = global.Gamza;

    buildShell(rootEl);

    var brandLogoBtn = rootEl.querySelector('#brand-logo-btn');
    var searchInput = rootEl.querySelector('#search-input');
    var searchClearBtn = rootEl.querySelector('#search-clear-btn');
    var writeBtn = rootEl.querySelector('#header-write-btn');
    var chatBtn = rootEl.querySelector('#header-chat-btn');
    var loginBtn = rootEl.querySelector('#header-login-btn');
    var nicknameBtn = rootEl.querySelector('#header-nickname-btn');
    var nicknameAvatar = rootEl.querySelector('#header-nickname-avatar');
    var nicknameText = rootEl.querySelector('#header-nickname-text');
    var logoutBtn = rootEl.querySelector('#header-logout-btn');
    var categoryBar = rootEl.querySelector('#category-bar');
    var countEl = rootEl.querySelector('#list-count');
    var favoritesToggleBtn = rootEl.querySelector('#favorites-toggle-btn');
    var availableToggleBtn = rootEl.querySelector('#available-toggle-btn');
    var productGrid = rootEl.querySelector('#product-grid');
    var emptyState = rootEl.querySelector('#list-empty-state');
    var emptyResetBtn = rootEl.querySelector('#empty-reset-btn');

    function renderCategories() {
      categoryBar.innerHTML = '';
      Gamza.CATEGORIES.forEach(function (category) {
        var btn = document.createElement('button');
        var isActive = Gamza.state.selectedCategory === category;
        btn.type = 'button';
        btn.className = 'category-chip' + (isActive ? ' is-active' : '');
        btn.textContent = category;
        btn.setAttribute('data-category', category);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        categoryBar.appendChild(btn);
      });
    }

    function syncControls() {
      searchInput.value = Gamza.state.searchQuery;
      searchClearBtn.classList.toggle('is-hidden', Gamza.state.searchQuery.length === 0);
      favoritesToggleBtn.setAttribute('aria-pressed', Gamza.state.onlyFavorites ? 'true' : 'false');
      availableToggleBtn.setAttribute('aria-pressed', Gamza.state.onlyAvailable ? 'true' : 'false');

      var loggedIn = Gamza.isLoggedIn();
      loginBtn.classList.toggle('is-hidden', loggedIn);
      nicknameBtn.classList.toggle('is-hidden', !loggedIn);
      logoutBtn.classList.toggle('is-hidden', !loggedIn);

      if (loggedIn && Gamza.state.currentProfile) {
        nicknameText.textContent = Gamza.state.currentProfile.nickname;
        nicknameAvatar.src = Gamza.state.currentProfile.avatar_url || 'assets/avatar-1.svg';
      } else {
        nicknameText.textContent = '';
      }

      var chips = categoryBar.querySelectorAll('.category-chip');
      chips.forEach(function (chip) {
        var isActive = chip.getAttribute('data-category') === Gamza.state.selectedCategory;
        chip.classList.toggle('is-active', isActive);
        chip.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }

    function renderProducts() {
      if (Gamza.state.isLoadingProducts) {
        countEl.textContent = '상품 불러오는 중...';
        emptyState.classList.add('is-hidden');
        return;
      }

      var items = Gamza.getFilteredProducts();
      countEl.innerHTML = '총 <strong>' + items.length + '</strong>개';

      productGrid.innerHTML = '';
      if (items.length === 0) {
        productGrid.classList.add('is-hidden');
        emptyState.classList.remove('is-hidden');
        return;
      }

      emptyState.classList.add('is-hidden');
      productGrid.classList.remove('is-hidden');

      var fragment = document.createDocumentFragment();
      items.forEach(function (item) {
        fragment.appendChild(createProductCard(item));
      });
      productGrid.appendChild(fragment);
    }

    function resetAllFilters() {
      Gamza.state.searchQuery = '';
      Gamza.state.selectedCategory = '전체';
      Gamza.state.onlyAvailable = false;
      Gamza.state.onlyFavorites = false;
      syncControls();
      renderProducts();
    }

    function syncScreenVisibility() {
      var isVisible = Gamza.state.activeScreen === 'list';
      rootEl.classList.toggle('is-hidden', !isVisible);
      if (isVisible && typeof global.scrollTo === 'function') {
        global.scrollTo(0, 0);
      }
    }

    // Event bindings
    brandLogoBtn.addEventListener('click', function () {
      resetAllFilters();
      if (typeof global.scrollTo === 'function') {
        global.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    searchInput.addEventListener('input', function () {
      Gamza.state.searchQuery = searchInput.value;
      searchClearBtn.classList.toggle('is-hidden', searchInput.value.length === 0);
      renderProducts();
    });

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && searchInput.value.length > 0) {
        e.preventDefault();
        Gamza.state.searchQuery = '';
        syncControls();
        renderProducts();
      }
    });

    searchClearBtn.addEventListener('click', function () {
      Gamza.state.searchQuery = '';
      syncControls();
      renderProducts();
      searchInput.focus();
    });

    writeBtn.addEventListener('click', function () {
      Gamza.navigate('write');
    });

    chatBtn.addEventListener('click', function () {
      Gamza.openChatInbox();
    });

    loginBtn.addEventListener('click', function () {
      Gamza.openAuthModal();
    });

    nicknameBtn.addEventListener('click', function () {
      Gamza.openAuthModal();
    });

    logoutBtn.addEventListener('click', async function () {
      logoutBtn.disabled = true;
      try {
        await Gamza.signOut();
        Gamza.showToast('로그아웃했어요.');
      } catch (err) {
        console.error('[Gamza] logout failed:', err);
        Gamza.showToast('로그아웃 중 문제가 발생했어요.');
      } finally {
        logoutBtn.disabled = false;
      }
    });

    categoryBar.addEventListener('click', function (e) {
      var chip = e.target.closest('.category-chip');
      if (!chip) return;
      var category = chip.getAttribute('data-category');
      if (!category || Gamza.state.selectedCategory === category) return;
      Gamza.state.selectedCategory = category;
      syncControls();
      renderProducts();
    });

    favoritesToggleBtn.addEventListener('click', function () {
      if (!Gamza.isLoggedIn()) {
        Gamza.openAuthModal('관심 상품 목록을 보려면 먼저 로그인해주세요.', function () {
          Gamza.state.onlyFavorites = true;
          syncControls();
          renderProducts();
        });
        return;
      }
      Gamza.state.onlyFavorites = !Gamza.state.onlyFavorites;
      syncControls();
      renderProducts();
    });

    availableToggleBtn.addEventListener('click', function () {
      Gamza.state.onlyAvailable = !Gamza.state.onlyAvailable;
      syncControls();
      renderProducts();
    });

    emptyResetBtn.addEventListener('click', function () {
      resetAllFilters();
      searchInput.focus();
    });

    productGrid.addEventListener('click', function (e) {
      var card = e.target.closest('.product-card');
      if (!card) return;
      var id = card.getAttribute('data-product-id');
      if (id) Gamza.openDetail(id);
    });

    productGrid.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var card = e.target.closest('.product-card');
      if (!card) return;
      e.preventDefault();
      var id = card.getAttribute('data-product-id');
      if (id) Gamza.openDetail(id);
    });

    // Subscribe to shared Gamza state events
    Gamza.subscribe(function (eventName) {
      if (eventName === 'products:changed' || eventName === 'products:loading') {
        renderProducts();
      } else if (eventName === 'auth:changed') {
        syncControls();
      } else if (eventName === 'screen:changed') {
        syncScreenVisibility();
      }
    });

    // Initial render
    renderCategories();
    syncControls();
    renderProducts();
    syncScreenVisibility();
  };
})(window);
