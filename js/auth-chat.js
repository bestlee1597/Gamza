/* =========================================================
   감자 (Gamza) Auth / Profile & Realtime Chat Modals
   ========================================================= */

(function (global) {
  'use strict';

  global.GamzaScreens = global.GamzaScreens || {};

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === 'string') el.textContent = text;
    return el;
  }

  /* ---------------------------------------------------------
     1. Email / Password Login, Sign-up & Profile Modal
     --------------------------------------------------------- */
  function formatAuthError(err) {
    if (!err) return '로그인 처리 중 문제가 발생했어요.';
    if (err.code === 'NICKNAME_TAKEN' || err.code === '23505') {
      return '이미 사용 중인 닉네임이에요. 다른 닉네임을 입력해주세요.';
    }
    var msg = err.message ? String(err.message) : '';
    var lower = msg.toLowerCase();
    if (lower.includes('invalid login credentials')) {
      return '이메일 또는 비밀번호가 올바르지 않아요.';
    }
    if (lower.includes('user already registered')) {
      return '이미 가입된 이메일이에요. 로그인 탭에서 로그인해주세요.';
    }
    if (lower.includes('email not confirmed')) {
      return '이메일 인증이 완료되지 않았어요. 메일함을 확인해주세요.';
    }
    if (lower.includes('password should be at least') || lower.includes('weak_password')) {
      return '비밀번호는 6자 이상이어야 해요.';
    }
    if (lower.includes('unable to validate email') || lower.includes('invalid format')) {
      return '올바른 이메일 주소를 입력해주세요.';
    }
    if (lower.includes('rate limit')) {
      return '요청이 너무 많아요. 잠시 후 다시 시도해주세요.';
    }
    return msg || '인증 처리 중 문제가 발생했어요.';
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  global.GamzaScreens.initAuthModal = function (rootEl) {
    if (!rootEl || !global.Gamza) return;
    var Gamza = global.Gamza;

    rootEl.textContent = '';

    var backdrop = createEl('div', 'gamza-modal-backdrop');
    var dialog = createEl('div', 'gamza-modal-dialog auth-modal-dialog');

    var header = createEl('div', 'gamza-modal-header');
    var titleEl = createEl('h2', 'gamza-modal-title', '로그인');
    titleEl.id = 'auth-modal-title';
    var closeBtn = createEl('button', 'gamza-modal-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', '닫기');
    header.appendChild(titleEl);
    header.appendChild(closeBtn);

    var body = createEl('div', 'gamza-modal-body');

    // Mode tabs (shown when logged out)
    var tabsWrap = createEl('div', 'auth-tabs');
    tabsWrap.setAttribute('role', 'tablist');
    var loginTabBtn = createEl('button', 'auth-tab-btn is-active', '로그인');
    loginTabBtn.type = 'button';
    loginTabBtn.setAttribute('role', 'tab');
    loginTabBtn.setAttribute('aria-selected', 'true');
    var signupTabBtn = createEl('button', 'auth-tab-btn', '회원가입');
    signupTabBtn.type = 'button';
    signupTabBtn.setAttribute('role', 'tab');
    signupTabBtn.setAttribute('aria-selected', 'false');
    tabsWrap.appendChild(loginTabBtn);
    tabsWrap.appendChild(signupTabBtn);

    var noticeEl = createEl(
      'p',
      'auth-modal-notice',
      '이메일과 비밀번호로 감자에 로그인해 보세요.'
    );

    var form = createEl('form', 'auth-form');
    form.noValidate = true;

    // Logged-in account email badge
    var accountEmailBox = createEl('div', 'auth-account-badge is-hidden');
    var accountEmailLabel = createEl('span', 'auth-account-badge__label', '로그인 계정');
    var accountEmailValue = createEl('strong', 'auth-account-badge__value', '');
    accountEmailBox.appendChild(accountEmailLabel);
    accountEmailBox.appendChild(accountEmailValue);

    // Email field (login & signup)
    var emailField = createEl('div', 'auth-field');
    var emailLabel = createEl('label', 'auth-label', '이메일');
    emailLabel.setAttribute('for', 'auth-email-input');
    var emailReq = createEl('span', 'auth-required', ' *');
    emailLabel.appendChild(emailReq);
    var emailInput = document.createElement('input');
    emailInput.type = 'email';
    emailInput.id = 'auth-email-input';
    emailInput.className = 'field-input';
    emailInput.placeholder = 'example@email.com';
    emailInput.autocomplete = 'email';
    emailInput.required = true;
    emailField.appendChild(emailLabel);
    emailField.appendChild(emailInput);

    // Password field (login & signup)
    var passwordField = createEl('div', 'auth-field');
    var passwordLabel = createEl('label', 'auth-label', '비밀번호');
    passwordLabel.setAttribute('for', 'auth-password-input');
    var passwordReq = createEl('span', 'auth-required', ' *');
    passwordLabel.appendChild(passwordReq);
    var passwordInput = document.createElement('input');
    passwordInput.type = 'password';
    passwordInput.id = 'auth-password-input';
    passwordInput.className = 'field-input';
    passwordInput.placeholder = '비밀번호를 입력해주세요 (6자 이상)';
    passwordInput.minLength = 6;
    passwordInput.autocomplete = 'current-password';
    passwordInput.required = true;
    passwordField.appendChild(passwordLabel);
    passwordField.appendChild(passwordInput);

    // Profile / Signup fields container
    var profileFieldsWrap = createEl('div', 'auth-profile-fields');

    // Nickname input (required in signup & profile edit)
    var nickField = createEl('div', 'auth-field');
    var nickLabel = createEl('label', 'auth-label', '닉네임');
    nickLabel.setAttribute('for', 'auth-nickname-input');
    var nickReq = createEl('span', 'auth-required', ' *');
    nickLabel.appendChild(nickReq);
    var nickInput = document.createElement('input');
    nickInput.type = 'text';
    nickInput.id = 'auth-nickname-input';
    nickInput.className = 'field-input';
    nickInput.placeholder = '예: 포슬포슬감자 (2~20자)';
    nickInput.maxLength = 20;
    nickInput.autocomplete = 'nickname';
    nickField.appendChild(nickLabel);
    nickField.appendChild(nickInput);

    // Region input (optional in signup, editable in profile)
    var regionField = createEl('div', 'auth-field');
    var regionLabel = createEl('label', 'auth-label', '활동 동네');
    regionLabel.setAttribute('for', 'auth-region-input');
    var regionOptional = createEl('span', 'auth-optional', ' (선택)');
    regionLabel.appendChild(regionOptional);
    var regionInput = document.createElement('input');
    regionInput.type = 'text';
    regionInput.id = 'auth-region-input';
    regionInput.className = 'field-input';
    regionInput.placeholder = '예: 서울 마포구 연남동';
    regionInput.maxLength = 40;
    regionField.appendChild(regionLabel);
    regionField.appendChild(regionInput);

    // Avatar selector
    var avatarField = createEl('div', 'auth-field');
    var avatarLabel = createEl('span', 'auth-label', '프로필 캐릭터');
    var avatarList = createEl('div', 'auth-avatar-list');
    var selectedAvatar = Gamza.AVATAR_OPTIONS[0].url;

    Gamza.AVATAR_OPTIONS.forEach(function (opt, idx) {
      var btn = createEl('button', 'auth-avatar-option' + (idx === 0 ? ' is-selected' : ''));
      btn.type = 'button';
      btn.setAttribute('data-avatar', opt.url);
      btn.setAttribute('aria-label', opt.label);
      var img = document.createElement('img');
      img.src = opt.url;
      img.alt = opt.label;
      var caption = createEl('span', '', opt.label);
      btn.appendChild(img);
      btn.appendChild(caption);
      btn.addEventListener('click', function () {
        selectedAvatar = opt.url;
        syncAvatarSelection();
      });
      avatarList.appendChild(btn);
    });

    function syncAvatarSelection() {
      avatarList.querySelectorAll('.auth-avatar-option').forEach(function (btn) {
        btn.classList.toggle('is-selected', btn.getAttribute('data-avatar') === selectedAvatar);
      });
    }

    avatarField.appendChild(avatarLabel);
    avatarField.appendChild(avatarList);

    profileFieldsWrap.appendChild(nickField);
    profileFieldsWrap.appendChild(regionField);
    profileFieldsWrap.appendChild(avatarField);

    var errorEl = createEl('p', 'auth-error', '');
    errorEl.setAttribute('role', 'alert');

    var actions = createEl('div', 'auth-actions');
    var submitBtn = createEl('button', 'btn btn-primary btn-lg auth-submit-btn', '로그인');
    submitBtn.type = 'submit';
    var logoutBtn = createEl('button', 'btn btn-secondary btn-lg auth-logout-btn is-hidden', '로그아웃');
    logoutBtn.type = 'button';

    actions.appendChild(submitBtn);
    actions.appendChild(logoutBtn);

    var switchHintWrap = createEl('div', 'auth-switch-hint');
    var switchHintText = createEl('span', 'auth-switch-hint__text', '아직 감자 계정이 없으신가요?');
    var switchHintBtn = createEl('button', 'auth-switch-hint__btn', '회원가입');
    switchHintBtn.type = 'button';
    switchHintWrap.appendChild(switchHintText);
    switchHintWrap.appendChild(switchHintBtn);

    form.appendChild(accountEmailBox);
    form.appendChild(emailField);
    form.appendChild(passwordField);
    form.appendChild(profileFieldsWrap);
    form.appendChild(errorEl);
    form.appendChild(actions);

    body.appendChild(tabsWrap);
    body.appendChild(noticeEl);
    body.appendChild(form);
    body.appendChild(switchHintWrap);
    dialog.appendChild(header);
    dialog.appendChild(body);
    rootEl.appendChild(backdrop);
    rootEl.appendChild(dialog);

    var authMode = 'login'; // 'login' | 'signup' | 'profile'
    var currentReason = '';

    function syncModeUI() {
      var loggedIn = Gamza.isLoggedIn();
      errorEl.textContent = '';

      if (loggedIn) {
        authMode = 'profile';
        titleEl.textContent = '내 감자 프로필';
        tabsWrap.classList.add('is-hidden');
        switchHintWrap.classList.add('is-hidden');
        accountEmailBox.classList.remove('is-hidden');
        accountEmailValue.textContent = Gamza.state.currentUser && Gamza.state.currentUser.email
          ? Gamza.state.currentUser.email
          : '이메일 회원';
        emailField.classList.add('is-hidden');
        passwordField.classList.add('is-hidden');
        profileFieldsWrap.classList.remove('is-hidden');
        regionOptional.textContent = '';
        nickInput.required = true;
        noticeEl.textContent = currentReason || '닉네임과 활동 동네, 프로필 캐릭터를 수정할 수 있어요.';
        submitBtn.textContent = '프로필 저장';
        logoutBtn.classList.remove('is-hidden');
        return;
      }

      var isSignup = authMode === 'signup';
      tabsWrap.classList.remove('is-hidden');
      switchHintWrap.classList.remove('is-hidden');
      accountEmailBox.classList.add('is-hidden');
      emailField.classList.remove('is-hidden');
      passwordField.classList.remove('is-hidden');
      profileFieldsWrap.classList.toggle('is-hidden', !isSignup);
      logoutBtn.classList.add('is-hidden');

      loginTabBtn.classList.toggle('is-active', !isSignup);
      loginTabBtn.setAttribute('aria-selected', isSignup ? 'false' : 'true');
      signupTabBtn.classList.toggle('is-active', isSignup);
      signupTabBtn.setAttribute('aria-selected', isSignup ? 'true' : 'false');

      titleEl.textContent = isSignup ? '회원가입' : '로그인';
      passwordInput.autocomplete = isSignup ? 'new-password' : 'current-password';
      nickInput.required = isSignup;
      regionOptional.textContent = ' (선택)';

      if (currentReason) {
        noticeEl.textContent = currentReason;
      } else {
        noticeEl.textContent = isSignup
          ? '이메일, 비밀번호와 닉네임을 입력해 감자에 가입하세요.'
          : '가입한 이메일과 비밀번호로 로그인해 보세요.';
      }

      submitBtn.textContent = isSignup ? '회원가입' : '로그인';
      switchHintText.textContent = isSignup ? '이미 감자 계정이 있으신가요?' : '아직 감자 계정이 없으신가요?';
      switchHintBtn.textContent = isSignup ? '로그인' : '회원가입';
    }

    function openModal(reason) {
      currentReason = reason || '';
      errorEl.textContent = '';
      submitBtn.disabled = false;

      var loggedIn = Gamza.isLoggedIn();
      var profile = Gamza.state.currentProfile;

      if (loggedIn && profile) {
        nickInput.value = profile.nickname || '';
        regionInput.value = profile.region && profile.region !== '우리 동네' ? profile.region : '';
        selectedAvatar = profile.avatar_url || Gamza.AVATAR_OPTIONS[0].url;
      } else {
        authMode = 'login';
        emailInput.value = '';
        passwordInput.value = '';
        nickInput.value = '';
        regionInput.value = '';
        selectedAvatar = Gamza.AVATAR_OPTIONS[0].url;
      }

      syncAvatarSelection();
      syncModeUI();

      rootEl.classList.remove('is-hidden');
      global.requestAnimationFrame(function () {
        if (loggedIn) {
          nickInput.focus();
        } else {
          emailInput.focus();
        }
      });
    }

    function closeModal() {
      rootEl.classList.add('is-hidden');
    }

    loginTabBtn.addEventListener('click', function () {
      if (authMode === 'login') return;
      authMode = 'login';
      syncModeUI();
      emailInput.focus();
    });

    signupTabBtn.addEventListener('click', function () {
      if (authMode === 'signup') return;
      authMode = 'signup';
      syncModeUI();
      emailInput.focus();
    });

    switchHintBtn.addEventListener('click', function () {
      authMode = authMode === 'login' ? 'signup' : 'login';
      syncModeUI();
      emailInput.focus();
    });

    closeBtn.addEventListener('click', function () {
      Gamza.closeAuthModal();
    });
    backdrop.addEventListener('click', function () {
      Gamza.closeAuthModal();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !rootEl.classList.contains('is-hidden')) {
        event.preventDefault();
        Gamza.closeAuthModal();
      }
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      errorEl.textContent = '';

      if (authMode === 'profile' && Gamza.isLoggedIn()) {
        var nextNick = nickInput.value.trim();
        var nextRegion = regionInput.value.trim() || '우리 동네';

        if (nextNick.length < 2) {
          errorEl.textContent = '닉네임은 2글자 이상 입력해주세요.';
          nickInput.focus();
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = '저장 중...';
        try {
          await Gamza.updateProfile(nextNick, nextRegion, selectedAvatar);
          closeModal();
          Gamza.showToast('프로필이 수정되었어요.');
        } catch (err) {
          console.error('[Gamza] profile update error:', err);
          errorEl.textContent = formatAuthError(err);
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = '프로필 저장';
        }
        return;
      }

      var email = emailInput.value.trim();
      var password = passwordInput.value;

      if (!email || !isValidEmail(email)) {
        errorEl.textContent = '올바른 이메일 주소를 입력해주세요.';
        emailInput.focus();
        return;
      }

      if (!password || password.length < 6) {
        errorEl.textContent = '비밀번호는 6자 이상 입력해주세요.';
        passwordInput.focus();
        return;
      }

      if (authMode === 'signup') {
        var nickname = nickInput.value.trim();
        var region = regionInput.value.trim();

        if (!nickname) {
          errorEl.textContent = '회원가입 시 닉네임을 필수로 입력해주세요.';
          nickInput.focus();
          return;
        }
        if (nickname.length < 2) {
          errorEl.textContent = '닉네임은 2글자 이상 입력해주세요.';
          nickInput.focus();
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = '가입 중...';

        try {
          var signupResult = await Gamza.signUpWithEmail(
            email,
            password,
            nickname,
            region,
            selectedAvatar
          );
          if (signupResult && signupResult.requiresEmailConfirmation) {
            noticeEl.textContent = '인증 메일을 보냈어요. 이메일 인증 후 로그인 탭에서 로그인해주세요.';
            authMode = 'login';
            syncModeUI();
            Gamza.showToast('인증 메일을 확인해주세요.');
            return;
          }
          closeModal();
          Gamza.showToast(signupResult.profile.nickname + '님, 환영해요!');
        } catch (err) {
          console.error('[Gamza] signup error:', err);
          errorEl.textContent = formatAuthError(err);
        } finally {
          submitBtn.disabled = false;
          if (!Gamza.isLoggedIn()) {
            submitBtn.textContent = authMode === 'signup' ? '회원가입' : '로그인';
          }
        }
        return;
      }

      // Login mode
      submitBtn.disabled = true;
      submitBtn.textContent = '로그인 중...';

      try {
        var profile = await Gamza.signInWithEmail(email, password);
        closeModal();
        Gamza.showToast(profile.nickname + '님, 반가워요!');
      } catch (err) {
        console.error('[Gamza] login error:', err);
        errorEl.textContent = formatAuthError(err);
      } finally {
        submitBtn.disabled = false;
        if (!Gamza.isLoggedIn()) {
          submitBtn.textContent = '로그인';
        }
      }
    });

    logoutBtn.addEventListener('click', async function () {
      logoutBtn.disabled = true;
      try {
        await Gamza.signOut();
        closeModal();
        Gamza.showToast('로그아웃했어요.');
      } catch (err) {
        console.error('[Gamza] logout error:', err);
        errorEl.textContent = '로그아웃 중 문제가 발생했어요.';
      } finally {
        logoutBtn.disabled = false;
      }
    });

    Gamza.subscribe(function (eventName, payload) {
      if (eventName === 'auth:open') {
        openModal(payload && payload.reason ? payload.reason : '');
      } else if (eventName === 'auth:close') {
        closeModal();
      }
    });
  };

  /* ---------------------------------------------------------
     2. Realtime 1:1 Chat Modal
     --------------------------------------------------------- */
  global.GamzaScreens.initChatModal = function (rootEl) {
    if (!rootEl || !global.Gamza || !global.GamzaSupabase) return;
    var Gamza = global.Gamza;
    var api = global.GamzaSupabase;

    rootEl.textContent = '';

    var backdrop = createEl('div', 'gamza-modal-backdrop');
    var dialog = createEl('div', 'gamza-modal-dialog chat-modal-dialog');

    var header = createEl('div', 'gamza-modal-header');
    var titleWrap = createEl('div', 'chat-header-title-wrap');
    var backToListBtn = createEl('button', 'btn btn-ghost chat-back-btn is-hidden', '← 목록');
    backToListBtn.type = 'button';
    var titleEl = createEl('h2', 'gamza-modal-title', '감자 채팅');
    titleEl.id = 'chat-modal-title';
    titleWrap.appendChild(backToListBtn);
    titleWrap.appendChild(titleEl);

    var closeBtn = createEl('button', 'gamza-modal-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', '닫기');
    header.appendChild(titleWrap);
    header.appendChild(closeBtn);

    // View 1: Room List
    var roomsView = createEl('div', 'chat-rooms-view');
    var roomsEmpty = createEl('div', 'chat-empty-state is-hidden', '아직 진행 중인 채팅이 없어요. 마음에 드는 상품에서 채팅을 시작해보세요!');
    var roomsList = createEl('div', 'chat-rooms-list');
    roomsView.appendChild(roomsEmpty);
    roomsView.appendChild(roomsList);

    // View 2: Conversation Thread
    var threadView = createEl('div', 'chat-thread-view is-hidden');
    var productBanner = createEl('div', 'chat-product-banner');
    var productImg = document.createElement('img');
    productImg.className = 'chat-product-thumb';
    productImg.alt = '';
    var productMeta = createEl('div', 'chat-product-meta');
    var productTitleEl = createEl('p', 'chat-product-title', '');
    var productPriceEl = createEl('p', 'chat-product-price', '');
    productMeta.appendChild(productTitleEl);
    productMeta.appendChild(productPriceEl);
    productBanner.appendChild(productImg);
    productBanner.appendChild(productMeta);

    var messagesList = createEl('div', 'chat-messages-list');
    var chatForm = createEl('form', 'chat-input-form');
    var chatInput = document.createElement('input');
    chatInput.type = 'text';
    chatInput.className = 'field-input chat-input';
    chatInput.placeholder = '메시지를 입력하세요...';
    chatInput.maxLength = 500;
    chatInput.autocomplete = 'off';
    var sendBtn = createEl('button', 'btn btn-primary chat-send-btn', '전송');
    sendBtn.type = 'submit';
    chatForm.appendChild(chatInput);
    chatForm.appendChild(sendBtn);

    threadView.appendChild(productBanner);
    threadView.appendChild(messagesList);
    threadView.appendChild(chatForm);

    dialog.appendChild(header);
    dialog.appendChild(roomsView);
    dialog.appendChild(threadView);
    rootEl.appendChild(backdrop);
    rootEl.appendChild(dialog);

    var activeRoom = null;
    var unsubscribeRealtime = null;
    var renderedMessageIds = new Set();

    function cleanupRealtime() {
      if (typeof unsubscribeRealtime === 'function') {
        unsubscribeRealtime();
        unsubscribeRealtime = null;
      }
    }

    function closeModal() {
      cleanupRealtime();
      activeRoom = null;
      renderedMessageIds.clear();
      rootEl.classList.add('is-hidden');
    }

    function getPartner(room) {
      var myId = Gamza.state.currentUser ? Gamza.state.currentUser.id : null;
      if (room.buyer_id === myId) {
        return room.seller || { nickname: '판매자', avatar_url: 'assets/avatar-1.svg' };
      }
      return room.buyer || { nickname: '구매자', avatar_url: 'assets/avatar-2.svg' };
    }

    function appendMessageBubble(msg) {
      if (!msg || renderedMessageIds.has(msg.id)) return;
      renderedMessageIds.add(msg.id);

      var myId = Gamza.state.currentUser ? Gamza.state.currentUser.id : null;
      var isMine = msg.sender_id === myId;

      var row = createEl('div', 'chat-msg-row ' + (isMine ? 'is-mine' : 'is-theirs'));
      var bubble = createEl('div', 'chat-msg-bubble', msg.content);
      var timeEl = createEl('span', 'chat-msg-time', Gamza.formatRelativeTime(msg.created_at));
      row.appendChild(bubble);
      row.appendChild(timeEl);
      messagesList.appendChild(row);
      messagesList.scrollTop = messagesList.scrollHeight;
    }

    async function openRoomThread(room) {
      cleanupRealtime();
      activeRoom = room;
      renderedMessageIds.clear();
      messagesList.textContent = '';

      var partner = getPartner(room);
      titleEl.textContent = (partner.nickname || '이웃') + '님과의 대화';
      backToListBtn.classList.remove('is-hidden');

      var prod = room.product || {};
      productImg.src = prod.image_url || 'assets/item-default.svg';
      productTitleEl.textContent = prod.title || '상품 정보';
      productPriceEl.textContent = Gamza.formatPrice(prod.price || 0) + ' · ' + (prod.status || '판매중');

      roomsView.classList.add('is-hidden');
      threadView.classList.remove('is-hidden');
      rootEl.classList.remove('is-hidden');

      try {
        var msgs = await api.fetchChatMessages(room.id);
        if (msgs.length === 0) {
          var hint = createEl('p', 'chat-thread-hint', '따뜻한 인사로 대화를 시작해보세요!');
          messagesList.appendChild(hint);
        } else {
          msgs.forEach(appendMessageBubble);
        }

        if (Gamza.state.currentUser) {
          api.markRoomMessagesRead(room.id, Gamza.state.currentUser.id).catch(function () {});
        }

        unsubscribeRealtime = api.subscribeChatRoom(room.id, function (newMsg) {
          var hintEl = messagesList.querySelector('.chat-thread-hint');
          if (hintEl) hintEl.remove();
          appendMessageBubble(newMsg);
          if (Gamza.state.currentUser && newMsg.sender_id !== Gamza.state.currentUser.id) {
            api.markRoomMessagesRead(room.id, Gamza.state.currentUser.id).catch(function () {});
          }
        });
      } catch (err) {
        console.error('[Gamza] openRoomThread failed:', err);
        Gamza.showToast('대화 내역을 불러오지 못했어요.');
      }

      global.requestAnimationFrame(function () {
        chatInput.focus();
      });
    }

    async function openRoomsInbox() {
      cleanupRealtime();
      activeRoom = null;
      titleEl.textContent = '내 채팅 목록';
      backToListBtn.classList.add('is-hidden');
      threadView.classList.add('is-hidden');
      roomsView.classList.remove('is-hidden');
      roomsList.textContent = '';
      roomsEmpty.classList.add('is-hidden');
      rootEl.classList.remove('is-hidden');

      if (!Gamza.state.currentUser) return;

      try {
        var rooms = await api.fetchMyChatRooms(Gamza.state.currentUser.id);
        if (!rooms.length) {
          roomsEmpty.classList.remove('is-hidden');
          return;
        }

        rooms.forEach(function (room) {
          var partner = getPartner(room);
          var prod = room.product || {};

          var itemBtn = createEl('button', 'chat-room-item');
          itemBtn.type = 'button';

          var avatar = document.createElement('img');
          avatar.className = 'chat-room-avatar';
          avatar.src = partner.avatar_url || 'assets/avatar-1.svg';
          avatar.alt = '';

          var info = createEl('div', 'chat-room-info');
          var top = createEl('div', 'chat-room-top');
          var nameEl = createEl('strong', 'chat-room-partner', partner.nickname || '이웃');
          var timeEl = createEl('span', 'chat-room-time', Gamza.formatRelativeTime(room.updated_at));
          top.appendChild(nameEl);
          top.appendChild(timeEl);

          var prodEl = createEl('p', 'chat-room-product', (prod.title || '상품') + ' · ' + Gamza.formatPrice(prod.price || 0));
          info.appendChild(top);
          info.appendChild(prodEl);

          itemBtn.appendChild(avatar);
          itemBtn.appendChild(info);

          itemBtn.addEventListener('click', function () {
            openRoomThread(room);
          });
          roomsList.appendChild(itemBtn);
        });
      } catch (err) {
        console.error('[Gamza] fetchMyChatRooms failed:', err);
        Gamza.showToast('채팅 목록을 불러오지 못했어요.');
      }
    }

    async function openProductChat(product) {
      if (!Gamza.state.currentUser) return;
      if (product.sellerId === Gamza.state.currentUser.id) {
        await openRoomsInbox();
        return;
      }

      try {
        var room = await api.fetchOrCreateChatRoom(
          product.id,
          Gamza.state.currentUser.id,
          product.sellerId
        );
        await openRoomThread(room);
      } catch (err) {
        console.error('[Gamza] openProductChat failed:', err);
        Gamza.showToast('채팅방을 여는 중 문제가 발생했어요.');
      }
    }

    chatForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!activeRoom || !Gamza.state.currentUser) return;

      var text = chatInput.value.trim();
      if (!text) return;

      chatInput.value = '';
      sendBtn.disabled = true;

      try {
        var hintEl = messagesList.querySelector('.chat-thread-hint');
        if (hintEl) hintEl.remove();
        var saved = await api.sendChatMessage(activeRoom.id, Gamza.state.currentUser.id, text);
        appendMessageBubble(saved);
      } catch (err) {
        console.error('[Gamza] sendChatMessage failed:', err);
        chatInput.value = text;
        Gamza.showToast('메시지 전송에 실패했어요.');
      } finally {
        sendBtn.disabled = false;
        chatInput.focus();
      }
    });

    backToListBtn.addEventListener('click', function () {
      openRoomsInbox();
    });
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    Gamza.subscribe(function (eventName, payload) {
      if (eventName === 'chat:open-product') {
        openProductChat(payload);
      } else if (eventName === 'chat:open-inbox') {
        openRoomsInbox();
      } else if (eventName === 'auth:changed' && !payload) {
        closeModal();
      }
    });
  };
})(window);
