/* =========================================================
   감자 (Gamza) Screen 2: 상세 팝업 (Detail Modal)
   ========================================================= */

(function (global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function createSvgIcon(pathD, isFilled) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', isFilled ? 'currentColor' : 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', pathD);
    svg.appendChild(path);
    return svg;
  }

  function createCloseIcon() {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.25');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    var line1 = document.createElementNS(SVG_NS, 'line');
    line1.setAttribute('x1', '18');
    line1.setAttribute('y1', '6');
    line1.setAttribute('x2', '6');
    line1.setAttribute('y2', '18');

    var line2 = document.createElementNS(SVG_NS, 'line');
    line2.setAttribute('x1', '6');
    line2.setAttribute('y1', '6');
    line2.setAttribute('x2', '18');
    line2.setAttribute('y2', '18');

    svg.appendChild(line1);
    svg.appendChild(line2);
    return svg;
  }

  function sanitizeImageUrl(url, fallback) {
    if (typeof url !== 'string') return fallback;
    var trimmed = url.trim();
    if (!trimmed) return fallback;
    if (
      trimmed.indexOf('assets/') === 0 ||
      trimmed.indexOf('https://') === 0 ||
      trimmed.indexOf('http://') === 0 ||
      trimmed.indexOf('data:image/') === 0
    ) {
      return trimmed;
    }
    return fallback;
  }

  global.GamzaScreens = global.GamzaScreens || {};

  global.GamzaScreens.initDetail = function (rootEl) {
    if (!rootEl || !global.Gamza) return;

    var Gamza = global.Gamza;
    var currentProductId = null;
    var previousFocusEl = null;

    // Build static modal DOM once (XSS-safe: all dynamic values use textContent / safe attributes)
    rootEl.textContent = '';

    var backdrop = document.createElement('div');
    backdrop.className = 'detail-modal-backdrop';

    var dialog = document.createElement('div');
    dialog.className = 'detail-modal-dialog';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'detail-modal-close';
    closeBtn.setAttribute('aria-label', '닫기');
    closeBtn.title = '닫기';
    closeBtn.appendChild(createCloseIcon());

    var scrollBody = document.createElement('div');
    scrollBody.className = 'detail-modal-body';

    // Top half: product image
    var mediaWrap = document.createElement('div');
    mediaWrap.className = 'detail-media';

    var productImg = document.createElement('img');
    productImg.className = 'detail-media-img';
    productImg.alt = '';
    productImg.addEventListener('error', function () {
      if (productImg.getAttribute('src') !== 'assets/item-default.svg') {
        productImg.setAttribute('src', 'assets/item-default.svg');
      }
    });
    mediaWrap.appendChild(productImg);

    // Content below image (strict order: status+category -> title -> location & time -> price -> description -> seller)
    var content = document.createElement('div');
    content.className = 'detail-content';

    // 1. 판매 상태 & 카테고리
    var badgesRow = document.createElement('div');
    badgesRow.className = 'detail-badges';

    var statusBadge = document.createElement('span');
    statusBadge.className = 'status-badge';

    var categoryPill = document.createElement('span');
    categoryPill.className = 'detail-category-pill';

    badgesRow.appendChild(statusBadge);
    badgesRow.appendChild(categoryPill);

    // 2. 상품명
    var titleEl = document.createElement('h2');
    titleEl.id = 'detail-title';
    titleEl.className = 'detail-title';

    // 3. 판매 위치 & 업로드 시간
    var metaEl = document.createElement('p');
    metaEl.className = 'detail-meta';

    // 4. 가격
    var priceEl = document.createElement('p');
    priceEl.className = 'detail-price';

    // 5. 상품 설명
    var descEl = document.createElement('p');
    descEl.className = 'detail-description';

    // 6. 판매자 정보
    var sellerSection = document.createElement('section');
    sellerSection.className = 'detail-seller';
    sellerSection.setAttribute('aria-label', '판매자 정보');

    var sellerAvatar = document.createElement('img');
    sellerAvatar.className = 'detail-seller-avatar';
    sellerAvatar.alt = '';
    sellerAvatar.addEventListener('error', function () {
      if (sellerAvatar.getAttribute('src') !== 'assets/avatar-1.svg') {
        sellerAvatar.setAttribute('src', 'assets/avatar-1.svg');
      }
    });

    var sellerInfo = document.createElement('div');
    sellerInfo.className = 'detail-seller-info';

    var sellerLabel = document.createElement('span');
    sellerLabel.className = 'detail-seller-label';
    sellerLabel.textContent = '판매자 정보';

    var sellerNickname = document.createElement('p');
    sellerNickname.className = 'detail-seller-nickname';

    var sellerRegion = document.createElement('p');
    sellerRegion.className = 'detail-seller-region';

    sellerInfo.appendChild(sellerLabel);
    sellerInfo.appendChild(sellerNickname);
    sellerInfo.appendChild(sellerRegion);

    sellerSection.appendChild(sellerAvatar);
    sellerSection.appendChild(sellerInfo);

    content.appendChild(badgesRow);
    content.appendChild(titleEl);
    content.appendChild(metaEl);
    content.appendChild(priceEl);
    content.appendChild(descEl);
    content.appendChild(sellerSection);

    // Owner controls (visible only to product seller)
    var ownerControls = document.createElement('div');
    ownerControls.className = 'detail-owner-controls is-hidden';

    var ownerHeader = document.createElement('div');
    ownerHeader.className = 'detail-owner-header';

    var ownerLabel = document.createElement('span');
    ownerLabel.className = 'detail-owner-label';
    ownerLabel.textContent = '내 게시글 관리';

    var ownerActions = document.createElement('div');
    ownerActions.className = 'detail-owner-actions';

    var ownerEditBtn = document.createElement('button');
    ownerEditBtn.type = 'button';
    ownerEditBtn.className = 'detail-edit-btn';
    ownerEditBtn.textContent = '수정';

    var ownerDeleteBtn = document.createElement('button');
    ownerDeleteBtn.type = 'button';
    ownerDeleteBtn.className = 'detail-delete-btn';
    ownerDeleteBtn.textContent = '삭제';

    ownerActions.appendChild(ownerEditBtn);
    ownerActions.appendChild(ownerDeleteBtn);
    ownerHeader.appendChild(ownerLabel);
    ownerHeader.appendChild(ownerActions);

    var ownerStatusRow = document.createElement('div');
    ownerStatusRow.className = 'detail-status-row';

    var ownerStatusLabel = document.createElement('span');
    ownerStatusLabel.className = 'detail-status-label';
    ownerStatusLabel.textContent = '거래 상태';

    var ownerStatusGroup = document.createElement('div');
    ownerStatusGroup.className = 'detail-status-group';
    ownerStatusGroup.setAttribute('role', 'group');
    ownerStatusGroup.setAttribute('aria-label', '판매 상태 선택');

    var STATUS_MODIFIER_MAP = {
      '판매중': 'selling',
      '예약중': 'reserved',
      '거래 완료': 'sold'
    };

    var statusButtons = Gamza.STATUS_LIST.map(function (statusText) {
      var mod = STATUS_MODIFIER_MAP[statusText] || 'selling';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'detail-status-btn detail-status-btn--' + mod;
      btn.setAttribute('data-status', statusText);
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = statusText;
      ownerStatusGroup.appendChild(btn);
      return btn;
    });

    ownerStatusRow.appendChild(ownerStatusLabel);
    ownerStatusRow.appendChild(ownerStatusGroup);

    ownerControls.appendChild(ownerHeader);
    ownerControls.appendChild(ownerStatusRow);
    content.appendChild(ownerControls);

    scrollBody.appendChild(mediaWrap);
    scrollBody.appendChild(content);

    // Sticky Bottom Action Bar
    var actionsBar = document.createElement('div');
    actionsBar.className = 'detail-actions';

    var likeBtn = document.createElement('button');
    likeBtn.type = 'button';
    likeBtn.className = 'btn btn-secondary btn-lg detail-like-btn';
    likeBtn.setAttribute('aria-pressed', 'false');

    var heartSvg = createSvgIcon(
      'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
      false
    );
    var likeBtnText = document.createElement('span');
    likeBtnText.textContent = '관심 추가';
    likeBtn.appendChild(heartSvg);
    likeBtn.appendChild(likeBtnText);

    var chatBtn = document.createElement('button');
    chatBtn.type = 'button';
    chatBtn.className = 'btn btn-primary btn-lg detail-chat-btn';
    chatBtn.textContent = '채팅 시작하기';

    actionsBar.appendChild(likeBtn);
    actionsBar.appendChild(chatBtn);

    dialog.appendChild(closeBtn);
    dialog.appendChild(scrollBody);
    dialog.appendChild(actionsBar);

    rootEl.appendChild(backdrop);
    rootEl.appendChild(dialog);

    function syncOwnerStatusButtons(activeStatus) {
      statusButtons.forEach(function (btn) {
        var isCurrent = btn.getAttribute('data-status') === activeStatus;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });
    }

    function setOwnerControlsBusy(isBusy) {
      ownerEditBtn.disabled = isBusy;
      ownerDeleteBtn.disabled = isBusy;
      statusButtons.forEach(function (btn) {
        btn.disabled = isBusy;
      });
    }

    function updateLikeButton(productId) {
      var isLiked = Boolean(productId && Gamza.state.likedIds.has(productId));
      likeBtn.setAttribute('aria-pressed', isLiked ? 'true' : 'false');
      likeBtn.classList.toggle('is-liked', isLiked);
      likeBtn.classList.toggle('btn-soft', isLiked);
      likeBtn.classList.toggle('btn-secondary', !isLiked);
      likeBtnText.textContent = isLiked ? '관심 추가됨' : '관심 추가';
    }

    function renderProduct(item) {
      currentProductId = item.id;

      productImg.setAttribute('src', sanitizeImageUrl(item.image, 'assets/item-default.svg'));
      productImg.alt = item.title + ' 상품 이미지';

      // 1. 판매 상태 & 카테고리
      statusBadge.className = 'status-badge ' + Gamza.getStatusBadgeClass(item.status);
      statusBadge.textContent = item.status;
      categoryPill.textContent = item.category;

      // 2. 상품명
      titleEl.textContent = item.title;

      // 3. 판매 위치 & 업로드 시간
      metaEl.textContent = item.location + ' · ' + item.uploadedAt;

      // 4. 가격
      priceEl.textContent = Gamza.formatPrice(item.price);

      // 5. 상품 설명 (line breaks preserved via CSS white-space: pre-line)
      descEl.textContent = item.description || '';

      // 6. 판매자 정보
      var seller = item.seller || {};
      sellerAvatar.setAttribute('src', sanitizeImageUrl(seller.avatar, 'assets/avatar-1.svg'));
      sellerAvatar.alt = (seller.nickname || '판매자') + ' 프로필 이미지';
      sellerNickname.textContent = seller.nickname || '감자 이웃';
      sellerRegion.textContent = seller.region || item.location || '';

      var isOwn = Gamza.isOwnProduct(item);
      ownerControls.classList.toggle('is-hidden', !isOwn);
      if (isOwn) {
        syncOwnerStatusButtons(item.status);
        chatBtn.textContent = '문의 채팅 보기';
      } else {
        chatBtn.textContent = '채팅 시작하기';
      }

      updateLikeButton(item.id);
    }

    function openModal(productId) {
      var item = Gamza.getProductById(productId);
      if (!item) {
        Gamza.showToast('상품 정보를 찾을 수 없어요.');
        return;
      }

      if (rootEl.classList.contains('is-hidden')) {
        previousFocusEl = document.activeElement;
      }

      renderProduct(item);
      rootEl.classList.remove('is-hidden');
      document.body.style.overflow = 'hidden';
      scrollBody.scrollTop = 0;

      requestAnimationFrame(function () {
        closeBtn.focus();
      });
    }

    function closeModal() {
      if (rootEl.classList.contains('is-hidden')) return;

      currentProductId = null;
      rootEl.classList.add('is-hidden');
      document.body.style.overflow = '';

      if (previousFocusEl && typeof previousFocusEl.focus === 'function') {
        previousFocusEl.focus();
      }
      previousFocusEl = null;
    }

    function handleKeydown(event) {
      if (rootEl.classList.contains('is-hidden')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        Gamza.closeDetail();
        return;
      }

      // Keep keyboard focus trapped inside modal dialog
      if (event.key === 'Tab') {
        var focusables = dialog.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        var firstEl = focusables[0];
        var lastEl = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === firstEl) {
          event.preventDefault();
          lastEl.focus();
        } else if (!event.shiftKey && document.activeElement === lastEl) {
          event.preventDefault();
          firstEl.focus();
        }
      }
    }

    closeBtn.addEventListener('click', function () {
      Gamza.closeDetail();
    });

    backdrop.addEventListener('click', function () {
      Gamza.closeDetail();
    });

    document.addEventListener('keydown', handleKeydown);

    ownerStatusGroup.addEventListener('click', async function (event) {
      var btn = event.target.closest('.detail-status-btn');
      if (!btn || !currentProductId) return;

      var nextStatus = btn.getAttribute('data-status');
      var currentItem = Gamza.getProductById(currentProductId);
      if (!nextStatus || !currentItem || currentItem.status === nextStatus) return;

      var prevStatus = currentItem.status;
      setOwnerControlsBusy(true);
      syncOwnerStatusButtons(nextStatus);
      try {
        var updated = await Gamza.updateProductStatus(currentProductId, nextStatus);
        if (updated) {
          statusBadge.className = 'status-badge ' + Gamza.getStatusBadgeClass(updated.status);
          statusBadge.textContent = updated.status;
          syncOwnerStatusButtons(updated.status);
        }
        Gamza.showToast('\'' + nextStatus + '\' 상태로 변경되었어요.');
      } catch (err) {
        console.error('[Gamza] status update failed:', err);
        syncOwnerStatusButtons(prevStatus);
        Gamza.showToast('상태 변경에 실패했어요.');
      } finally {
        setOwnerControlsBusy(false);
      }
    });

    ownerEditBtn.addEventListener('click', function () {
      if (!currentProductId) return;
      Gamza.openEdit(currentProductId);
    });

    ownerDeleteBtn.addEventListener('click', async function () {
      if (!currentProductId) return;
      if (!global.confirm('이 게시글을 삭제할까요?')) return;
      setOwnerControlsBusy(true);
      try {
        await Gamza.deleteProduct(currentProductId);
        Gamza.showToast('게시글이 삭제되었어요.');
      } catch (err) {
        console.error('[Gamza] delete product failed:', err);
        Gamza.showToast('게시글 삭제에 실패했어요.');
      } finally {
        setOwnerControlsBusy(false);
      }
    });

    likeBtn.addEventListener('click', async function () {
      if (!currentProductId) return;
      var wasLoggedIn = Gamza.isLoggedIn();
      var liked = await Gamza.toggleLike(currentProductId);
      if (wasLoggedIn) {
        Gamza.showToast(liked ? '관심 목록에 추가했어요.' : '관심 목록에서 해제했어요.');
      }
    });

    chatBtn.addEventListener('click', function () {
      if (!currentProductId) return;
      var item = Gamza.getProductById(currentProductId);
      if (item) {
        Gamza.openChatForProduct(item);
      }
    });

    Gamza.subscribe(function (eventName, payload) {
      if (eventName === 'detail:open') {
        openModal(payload);
      } else if (eventName === 'detail:close') {
        closeModal();
      } else if (eventName === 'likes:changed') {
        if (currentProductId && (!payload || payload === currentProductId)) {
          updateLikeButton(currentProductId);
        }
      } else if (eventName === 'auth:changed' && currentProductId) {
        var item = Gamza.getProductById(currentProductId);
        if (item) renderProduct(item);
      } else if (eventName === 'products:changed' && currentProductId) {
        var updatedItem = Gamza.getProductById(currentProductId);
        if (updatedItem) renderProduct(updatedItem);
      }
    });
  };
})(window);
