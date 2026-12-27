/* =========================================================
   감자 (Gamza) Shared State & Supabase-Backed Data Contract
   ========================================================= */

(function (global) {
  'use strict';

  var CATEGORIES = [
    '전체',
    '디지털기기',
    '가구/인테리어',
    '의류',
    '생활가전',
    '도서/티켓',
    '기타'
  ];

  var FORM_CATEGORIES = CATEGORIES.filter(function (cat) {
    return cat !== '전체';
  });

  var STATUS_LIST = ['판매중', '예약중', '거래 완료'];

  var STATUS_CLASS_MAP = {
    '판매중': 'status-badge--selling',
    '예약중': 'status-badge--reserved',
    '거래 완료': 'status-badge--sold'
  };

  var AVATAR_OPTIONS = [
    { label: '포슬 감자', url: 'assets/avatar-1.svg' },
    { label: '구운 감자', url: 'assets/avatar-2.svg' },
    { label: '새싹 감자', url: 'assets/avatar-3.svg' }
  ];

  var state = {
    products: [],
    isLoadingProducts: true,
    loadError: null,
    searchQuery: '',
    selectedCategory: '전체',
    onlyAvailable: false,
    onlyFavorites: false,
    activeScreen: 'list', // 'list' | 'write'
    selectedProductId: null,
    editingProductId: null,
    likedIds: new Set(),
    currentUser: null,
    currentProfile: null
  };

  var listeners = new Set();
  var pendingAuthCallback = null;
  var isAuthActionInFlight = false;

  function formatPrice(price) {
    var num = Number(price);
    if (!Number.isFinite(num) || num <= 0) {
      return '무료나눔';
    }
    return num.toLocaleString('ko-KR') + '원';
  }

  function formatRelativeTime(isoString) {
    if (!isoString) return '방금 전';
    var date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '방금 전';

    var diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSec < 60) return '방금 전';
    var diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return diffMin + '분 전';
    var diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return diffHour + '시간 전';
    var diffDay = Math.floor(diffHour / 24);
    if (diffDay === 1) return '어제';
    if (diffDay < 7) return diffDay + '일 전';

    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return y + '.' + m + '.' + d;
  }

  function normalizeStatus(status) {
    var trimmed = String(status || '').trim();
    if (trimmed === '거래완료') return '거래 완료';
    if (STATUS_LIST.indexOf(trimmed) !== -1) return trimmed;
    return '판매중';
  }

  function mapProductRow(row) {
    var seller = row && row.seller ? row.seller : null;
    return {
      id: row.id,
      sellerId: row.seller_id,
      title: row.title,
      category: row.category,
      location: row.location,
      uploadedAt: formatRelativeTime(row.created_at),
      createdAt: row.created_at,
      price: Number(row.price) || 0,
      status: normalizeStatus(row && row.status),
      image: row.image_url || 'assets/item-default.svg',
      description: row.description || '',
      seller: {
        id: seller ? seller.id : row.seller_id,
        nickname: seller && seller.nickname ? seller.nickname : '감자 이웃',
        avatar: seller && seller.avatar_url ? seller.avatar_url : 'assets/avatar-1.svg',
        region: seller && seller.region ? seller.region : row.location
      }
    };
  }

  function getStatusBadgeClass(status) {
    return STATUS_CLASS_MAP[status] || 'status-badge--selling';
  }

  function subscribe(fn) {
    listeners.add(fn);
    return function unsubscribe() {
      listeners.delete(fn);
    };
  }

  function notify(eventName, payload) {
    listeners.forEach(function (fn) {
      try {
        fn(eventName, payload, state);
      } catch (err) {
        console.error('[Gamza] listener error:', err);
      }
    });
  }

  var toastTimer = null;
  function showToast(message) {
    var el = document.getElementById('gamza-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gamza-toast';
      el.className = 'gamza-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2600);
  }

  function getFilteredProducts() {
    var q = state.searchQuery.trim().toLowerCase();
    return state.products.filter(function (item) {
      if (state.selectedCategory !== '전체' && item.category !== state.selectedCategory) {
        return false;
      }
      if (state.onlyAvailable && item.status !== '판매중') {
        return false;
      }
      if (state.onlyFavorites && !state.likedIds.has(item.id)) {
        return false;
      }
      if (q) {
        var hay = (item.title + ' ' + item.location + ' ' + item.category + ' ' + item.description).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getProductById(id) {
    return state.products.find(function (item) {
      return item.id === id;
    }) || null;
  }

  function isLoggedIn() {
    return Boolean(
      state.currentUser &&
      !state.currentUser.is_anonymous &&
      state.currentProfile
    );
  }

  function isOwnProduct(product) {
    return Boolean(
      product &&
      state.currentUser &&
      !state.currentUser.is_anonymous &&
      product.sellerId === state.currentUser.id
    );
  }

  async function loadProducts() {
    var api = global.GamzaSupabase;
    if (!api) return;
    state.isLoadingProducts = true;
    state.loadError = null;
    notify('products:loading', true);

    try {
      var rows = await api.fetchProducts();
      state.products = rows.map(mapProductRow);
    } catch (err) {
      console.error('[Gamza] fetchProducts failed:', err);
      state.loadError = err && err.message ? err.message : '상품 목록을 불러오지 못했어요.';
    } finally {
      state.isLoadingProducts = false;
      notify('products:changed', null);
    }
  }

  async function loadFavorites() {
    var api = global.GamzaSupabase;
    if (!api || !state.currentUser) {
      state.likedIds = new Set();
      notify('likes:changed', null);
      return;
    }

    try {
      var ids = await api.fetchFavorites(state.currentUser.id);
      state.likedIds = new Set(ids);
      notify('likes:changed', null);
    } catch (err) {
      console.error('[Gamza] fetchFavorites failed:', err);
    }
  }

  async function ensureProfileForUser(user, fallbackMeta) {
    var api = global.GamzaSupabase;
    if (!api || !user) return null;

    var existing = await api.fetchProfile(user.id);
    if (existing) return existing;

    var meta = Object.assign({}, user.user_metadata || {}, fallbackMeta || {});
    var baseNickname = String(meta.nickname || '').trim();
    if (!baseNickname && user.email) {
      baseNickname = user.email.split('@')[0].slice(0, 16);
    }
    if (!baseNickname || baseNickname.length < 2) {
      baseNickname = '감자_' + String(user.id).slice(0, 6);
    }

    var region = String(meta.region || '').trim() || '우리 동네';
    var avatarUrl = meta.avatar_url || 'assets/avatar-1.svg';

    try {
      return await api.upsertProfile({
        id: user.id,
        nickname: baseNickname,
        region: region,
        avatar_url: avatarUrl
      });
    } catch (err) {
      if (err && err.code === '23505') {
        var uniqueNick = baseNickname.slice(0, 13) + '_' + String(user.id).slice(0, 6);
        return await api.upsertProfile({
          id: user.id,
          nickname: uniqueNick,
          region: region,
          avatar_url: avatarUrl
        });
      }
      throw err;
    }
  }

  function runPendingAuthCallback(profile) {
    if (typeof pendingAuthCallback === 'function') {
      var cb = pendingAuthCallback;
      pendingAuthCallback = null;
      cb(profile);
    }
  }

  async function syncAuthSession(session) {
    var api = global.GamzaSupabase;
    if (!api) return;
    if (isAuthActionInFlight) return;

    var sessionUser = session && session.user ? session.user : null;
    if (sessionUser && sessionUser.is_anonymous) {
      try {
        await api.signOut();
      } catch (_err) {
        // Ignore stale anonymous cleanup errors
      }
      sessionUser = null;
    }

    state.currentUser = sessionUser;
    if (!state.currentUser) {
      state.currentProfile = null;
      state.likedIds = new Set();
      state.onlyFavorites = false;
      notify('auth:changed', null);
      notify('likes:changed', null);
      return;
    }

    try {
      state.currentProfile = await ensureProfileForUser(state.currentUser);
    } catch (err) {
      console.error('[Gamza] fetchProfile failed:', err);
      state.currentProfile = null;
    }

    await loadFavorites();
    notify('auth:changed', state.currentProfile);
  }

  async function initAppData() {
    var api = global.GamzaSupabase;
    if (!api) {
      state.isLoadingProducts = false;
      notify('products:changed', null);
      return;
    }

    try {
      var session = await api.getSession();
      await Promise.all([
        syncAuthSession(session),
        loadProducts()
      ]);

      api.onAuthStateChange(function (_event, nextSession) {
        syncAuthSession(nextSession);
      });
    } catch (err) {
      console.error('[Gamza] initAppData error:', err);
      state.isLoadingProducts = false;
      notify('products:changed', null);
    }
  }

  async function signInWithEmail(email, password) {
    var api = global.GamzaSupabase;
    if (!api) throw new Error('Supabase 클라이언트가 초기화되지 않았어요.');

    isAuthActionInFlight = true;
    try {
      var authData = await api.signInWithEmail(email, password);
      var user = authData && authData.user ? authData.user : null;
      if (!user) {
        throw new Error('로그인 세션을 확인하지 못했어요.');
      }

      state.currentUser = user;
      var profile = await ensureProfileForUser(user);
      state.currentProfile = profile;

      await loadFavorites();
      await loadProducts();
      notify('auth:changed', profile);
      runPendingAuthCallback(profile);
      return profile;
    } finally {
      isAuthActionInFlight = false;
    }
  }

  async function signUpWithEmail(email, password, nickname, region, avatarUrl) {
    var api = global.GamzaSupabase;
    if (!api) throw new Error('Supabase 클라이언트가 초기화되지 않았어요.');

    var trimmedNick = String(nickname || '').trim();
    var trimmedRegion = String(region || '').trim() || '우리 동네';
    var chosenAvatar = avatarUrl || 'assets/avatar-1.svg';

    var available = await api.isNicknameAvailable(trimmedNick);
    if (!available) {
      var dupErr = new Error('이미 사용 중인 닉네임이에요. 다른 닉네임을 입력해주세요.');
      dupErr.code = 'NICKNAME_TAKEN';
      throw dupErr;
    }

    isAuthActionInFlight = true;
    try {
      var authData = await api.signUpWithEmail(email, password, {
        nickname: trimmedNick,
        region: trimmedRegion,
        avatar_url: chosenAvatar
      });

      var user = authData && authData.user ? authData.user : null;
      var session = authData && authData.session ? authData.session : null;
      if (!user) {
        throw new Error('회원가입을 완료하지 못했어요.');
      }

      if (!session) {
        return {
          requiresEmailConfirmation: true,
          user: user,
          profile: null
        };
      }

      state.currentUser = user;
      var profile = await api.upsertProfile({
        id: user.id,
        nickname: trimmedNick,
        region: trimmedRegion,
        avatar_url: chosenAvatar
      });

      state.currentProfile = profile;
      await loadFavorites();
      await loadProducts();
      notify('auth:changed', profile);
      runPendingAuthCallback(profile);

      return {
        requiresEmailConfirmation: false,
        user: user,
        profile: profile
      };
    } finally {
      isAuthActionInFlight = false;
    }
  }

  async function updateProfile(nickname, region, avatarUrl) {
    var api = global.GamzaSupabase;
    if (!api) throw new Error('Supabase 클라이언트가 초기화되지 않았어요.');
    if (!state.currentUser) throw new Error('로그인 후 프로필을 수정할 수 있어요.');

    var profile = await api.upsertProfile({
      id: state.currentUser.id,
      nickname: nickname,
      region: region || '우리 동네',
      avatar_url: avatarUrl || 'assets/avatar-1.svg'
    });

    state.currentProfile = profile;
    await loadProducts();
    notify('auth:changed', profile);
    runPendingAuthCallback(profile);
    return profile;
  }

  async function signOut() {
    var api = global.GamzaSupabase;
    if (!api) return;
    await api.signOut();
    state.currentUser = null;
    state.currentProfile = null;
    state.likedIds = new Set();
    state.onlyFavorites = false;
    notify('auth:changed', null);
    notify('likes:changed', null);
    notify('products:changed', null);
  }

  async function addProduct(newItem) {
    var api = global.GamzaSupabase;
    if (!api) throw new Error('Supabase 클라이언트가 초기화되지 않았어요.');
    if (!isLoggedIn()) {
      throw new Error('로그인 후 상품을 등록할 수 있어요.');
    }

    var imageUrl = 'assets/item-default.svg';
    if (newItem.imageFile) {
      imageUrl = await api.uploadProductImage(state.currentUser.id, newItem.imageFile);
    } else if (newItem.image && newItem.image.indexOf('assets/') === 0) {
      imageUrl = newItem.image;
    }

    var row = await api.createProduct({
      seller_id: state.currentUser.id,
      title: newItem.title,
      category: newItem.category,
      price: Number(newItem.price) || 0,
      status: newItem.status || '판매중',
      location: newItem.location,
      image_url: imageUrl,
      description: newItem.description
    });

    var mapped = mapProductRow(row);
    state.products.unshift(mapped);
    notify('products:changed', mapped);
    return mapped;
  }

  async function updateProduct(productId, updatedItem) {
    var api = global.GamzaSupabase;
    if (!api) throw new Error('Supabase 클라이언트가 초기화되지 않았어요.');
    if (!isLoggedIn()) {
      throw new Error('로그인 후 게시글을 수정할 수 있어요.');
    }

    var existing = getProductById(productId);
    if (!existing || !isOwnProduct(existing)) {
      throw new Error('본인이 작성한 게시글만 수정할 수 있어요.');
    }

    var imageUrl = 'assets/item-default.svg';
    if (updatedItem.imageFile) {
      imageUrl = await api.uploadProductImage(state.currentUser.id, updatedItem.imageFile);
    } else if (updatedItem.image) {
      imageUrl = updatedItem.image;
    }

    var row = await api.updateProduct(productId, {
      title: updatedItem.title,
      category: updatedItem.category,
      price: Number(updatedItem.price) || 0,
      status: updatedItem.status || existing.status || '판매중',
      location: updatedItem.location,
      image_url: imageUrl,
      description: updatedItem.description
    });

    var mapped = mapProductRow(row);
    var idx = state.products.findIndex(function (item) {
      return item.id === productId;
    });
    if (idx !== -1) {
      state.products[idx] = mapped;
    } else {
      state.products.unshift(mapped);
    }
    state.editingProductId = null;
    notify('products:changed', mapped);
    return mapped;
  }

  async function updateProductStatus(productId, status) {
    var api = global.GamzaSupabase;
    if (!api) throw new Error('Supabase 클라이언트가 초기화되지 않았어요.');
    if (!isLoggedIn()) {
      throw new Error('로그인 후 상태를 변경할 수 있어요.');
    }

    var target = getProductById(productId);
    if (!target || !isOwnProduct(target)) {
      throw new Error('본인이 작성한 게시글만 상태를 변경할 수 있어요.');
    }

    var updated = await api.updateProductStatus(productId, normalizeStatus(status));
    target.status = normalizeStatus(updated.status);
    notify('products:changed', target);
    return target;
  }

  async function deleteProduct(productId) {
    var api = global.GamzaSupabase;
    if (!api) throw new Error('Supabase 클라이언트가 초기화되지 않았어요.');

    await api.deleteProduct(productId);
    state.products = state.products.filter(function (item) {
      return item.id !== productId;
    });
    state.likedIds.delete(productId);
    if (state.selectedProductId === productId) {
      state.selectedProductId = null;
      notify('detail:close', null);
    }
    notify('products:changed', null);
  }

  async function toggleLike(id) {
    var api = global.GamzaSupabase;
    if (!api) return false;

    if (!isLoggedIn()) {
      openAuthModal('관심 상품에 추가하려면 먼저 로그인해주세요.', function () {
        toggleLike(id);
      });
      return state.likedIds.has(id);
    }

    var wasLiked = state.likedIds.has(id);
    if (wasLiked) {
      state.likedIds.delete(id);
    } else {
      state.likedIds.add(id);
    }
    notify('likes:changed', id);
    if (state.onlyFavorites) {
      notify('products:changed', null);
    }

    try {
      if (wasLiked) {
        await api.removeFavorite(state.currentUser.id, id);
      } else {
        await api.addFavorite(state.currentUser.id, id);
      }
      return !wasLiked;
    } catch (err) {
      console.error('[Gamza] toggleLike failed:', err);
      if (wasLiked) {
        state.likedIds.add(id);
      } else {
        state.likedIds.delete(id);
      }
      notify('likes:changed', id);
      showToast('관심 상태 저장 중 문제가 발생했어요.');
      return wasLiked;
    }
  }

  function openAuthModal(reason, onAuthenticated) {
    pendingAuthCallback = typeof onAuthenticated === 'function' ? onAuthenticated : null;
    notify('auth:open', { reason: reason || '' });
  }

  function closeAuthModal() {
    pendingAuthCallback = null;
    notify('auth:close', null);
  }

  function openChatForProduct(product) {
    if (!product) return;
    if (!isLoggedIn()) {
      openAuthModal('판매자와 채팅하려면 먼저 로그인해주세요.', function () {
        openChatForProduct(product);
      });
      return;
    }
    notify('chat:open-product', product);
  }

  function openChatInbox() {
    if (!isLoggedIn()) {
      openAuthModal('채팅 목록을 보려면 먼저 로그인해주세요.', function () {
        openChatInbox();
      });
      return;
    }
    notify('chat:open-inbox', null);
  }

  global.Gamza = {
    CATEGORIES: CATEGORIES,
    FORM_CATEGORIES: FORM_CATEGORIES,
    STATUS_LIST: STATUS_LIST,
    AVATAR_OPTIONS: AVATAR_OPTIONS,
    state: state,
    formatPrice: formatPrice,
    formatRelativeTime: formatRelativeTime,
    getStatusBadgeClass: getStatusBadgeClass,
    getFilteredProducts: getFilteredProducts,
    getProductById: getProductById,
    isLoggedIn: isLoggedIn,
    isOwnProduct: isOwnProduct,
    initAppData: initAppData,
    loadProducts: loadProducts,
    signInWithEmail: signInWithEmail,
    signUpWithEmail: signUpWithEmail,
    updateProfile: updateProfile,
    signOut: signOut,
    addProduct: addProduct,
    updateProduct: updateProduct,
    updateProductStatus: updateProductStatus,
    deleteProduct: deleteProduct,
    toggleLike: toggleLike,
    subscribe: subscribe,
    notify: notify,
    showToast: showToast,
    openDetail: function (id) {
      state.selectedProductId = id;
      notify('detail:open', id);
    },
    closeDetail: function () {
      state.selectedProductId = null;
      notify('detail:close', null);
    },
    openEdit: function (id) {
      var item = getProductById(id);
      if (!item || !isOwnProduct(item)) {
        showToast('본인이 작성한 게시글만 수정할 수 있어요.');
        return;
      }
      state.editingProductId = id;
      state.selectedProductId = null;
      notify('detail:close', null);
      state.activeScreen = 'write';
      notify('screen:changed', 'write');
    },
    navigate: function (screen) {
      if (screen === 'write') {
        state.editingProductId = null;
        if (!isLoggedIn()) {
          openAuthModal('물건을 올리려면 먼저 로그인해주세요.', function () {
            state.editingProductId = null;
            state.activeScreen = 'write';
            notify('screen:changed', 'write');
          });
          return;
        }
      } else {
        state.editingProductId = null;
      }
      state.activeScreen = screen;
      notify('screen:changed', screen);
    },
    openAuthModal: openAuthModal,
    closeAuthModal: closeAuthModal,
    openChatForProduct: openChatForProduct,
    openChatInbox: openChatInbox
  };
})(window);
