/* =========================================================
   감자 (Gamza) Screen 3: 글쓰기 / 내 물건 팔기
   ========================================================= */

(function (global) {
  'use strict';

  var DEFAULT_IMAGE = 'assets/item-default.svg';
  var MAX_DESCRIPTION_LENGTH = 500;

  var STATUS_MODIFIER_MAP = {
    '판매중': 'selling',
    '예약중': 'reserved',
    '거래 완료': 'sold'
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildTemplate(Gamza) {
    var categoryOptions = Gamza.FORM_CATEGORIES.map(function (cat) {
      return '<option value="' + escapeHtml(cat) + '">' + escapeHtml(cat) + '</option>';
    }).join('');

    var statusPills = Gamza.STATUS_LIST.map(function (status, index) {
      var mod = STATUS_MODIFIER_MAP[status] || 'selling';
      var id = 'write-status-' + index;
      var checked = status === '판매중' ? ' checked' : '';
      return (
        '<label class="write-status-option" for="' + id + '">' +
          '<input class="write-status-input" type="radio" id="' + id + '" name="status" value="' + escapeHtml(status) + '"' + checked + '>' +
          '<span class="write-status-pill write-status-pill--' + mod + '">' + escapeHtml(status) + '</span>' +
        '</label>'
      );
    }).join('');

    return (
      '<header class="write-header">' +
        '<div class="gamza-container write-header__inner">' +
          '<div class="write-header__left">' +
            '<button type="button" id="write-back-btn" class="btn btn-ghost write-back-btn" aria-label="상품 목록으로 돌아가기">' +
              '<svg class="write-back-btn__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M19 12H5"></path>' +
                '<path d="M12 19l-7-7 7-7"></path>' +
              '</svg>' +
              '<span>돌아가기</span>' +
            '</button>' +
          '</div>' +
          '<div class="write-header__center">' +
            '<h1 class="write-header__title">내 물건 팔기</h1>' +
          '</div>' +
          '<div class="write-header__right" aria-hidden="true"></div>' +
        '</div>' +
      '</header>' +

      '<main class="gamza-container write-main">' +
        '<div class="write-card">' +
          '<div class="write-card__intro">' +
            '<h2 class="write-card__heading">우리 동네에 물건 올리기</h2>' +
            '<p class="write-card__desc">따뜻한 이웃과 나눌 상품 정보를 정성껏 입력해 주세요.</p>' +
          '</div>' +

          '<form id="write-form" class="write-form" novalidate>' +
            '<div class="write-field">' +
              '<label class="write-label" for="write-image-input">' +
                '<span>상품 이미지</span>' +
                '<span class="write-optional">(선택)</span>' +
              '</label>' +
              '<input type="file" id="write-image-input" class="write-file-input" accept="image/*">' +
              '<div id="write-dropzone" class="write-dropzone" role="button" tabindex="0" aria-controls="write-image-input" aria-label="상품 이미지 업로드. 클릭하거나 파일을 끌어다 놓으세요.">' +
                '<span class="write-dropzone__icon" aria-hidden="true">' +
                  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                    '<rect x="3" y="5" width="18" height="14" rx="2"></rect>' +
                    '<circle cx="8.5" cy="10.5" r="1.5"></circle>' +
                    '<path d="M21 15l-5-5L5 21"></path>' +
                  '</svg>' +
                '</span>' +
                '<span class="write-dropzone__title">클릭하거나 이미지를 끌어다 놓으세요</span>' +
                '<span class="write-dropzone__hint">사진을 올리지 않아도 기본 감자 이미지로 등록돼요</span>' +
              '</div>' +
              '<div id="write-preview" class="write-preview is-hidden">' +
                '<div class="write-preview__frame">' +
                  '<img id="write-preview-img" class="write-preview__img" alt="선택한 상품 이미지 미리보기">' +
                '</div>' +
                '<div class="write-preview__bar">' +
                  '<span id="write-preview-name" class="write-preview__name"></span>' +
                  '<button type="button" id="write-preview-remove" class="btn btn-secondary write-preview__remove">이미지 지우기</button>' +
                '</div>' +
              '</div>' +
              '<p id="write-image-error" class="write-error" role="alert" aria-live="polite"></p>' +
            '</div>' +

            '<div class="write-field">' +
              '<label class="write-label" for="write-title">' +
                '<span>상품명</span>' +
                '<span class="write-required" aria-hidden="true">*</span>' +
              '</label>' +
              '<input type="text" id="write-title" name="title" class="field-input" placeholder="상품명을 입력해주세요" maxlength="80" required aria-describedby="write-title-error">' +
              '<p id="write-title-error" class="write-error" role="alert" aria-live="polite"></p>' +
            '</div>' +

            '<div class="write-row">' +
              '<div class="write-field">' +
                '<label class="write-label" for="write-category">' +
                  '<span>카테고리</span>' +
                  '<span class="write-required" aria-hidden="true">*</span>' +
                '</label>' +
                '<select id="write-category" name="category" class="field-select" required aria-describedby="write-category-error">' +
                  '<option value="">카테고리를 선택해주세요</option>' +
                  categoryOptions +
                '</select>' +
                '<p id="write-category-error" class="write-error" role="alert" aria-live="polite"></p>' +
              '</div>' +

              '<div class="write-field">' +
                '<label class="write-label" for="write-price">' +
                  '<span>가격</span>' +
                  '<span class="write-required" aria-hidden="true">*</span>' +
                '</label>' +
                '<div class="write-price-wrap">' +
                  '<input type="number" id="write-price" name="price" class="field-input" min="0" step="100" inputmode="numeric" placeholder="예: 15000" required aria-describedby="write-price-helper write-price-error">' +
                  '<span class="write-price-suffix" aria-hidden="true">원</span>' +
                '</div>' +
                '<p id="write-price-helper" class="write-helper">0원을 입력하면 \'무료나눔\'으로 표시돼요</p>' +
                '<p id="write-price-error" class="write-error" role="alert" aria-live="polite"></p>' +
              '</div>' +
            '</div>' +

            '<div class="write-field">' +
              '<label class="write-label" for="write-description">' +
                '<span>자세한 설명</span>' +
                '<span class="write-required" aria-hidden="true">*</span>' +
              '</label>' +
              '<textarea id="write-description" name="description" class="field-textarea" rows="5" maxlength="' + MAX_DESCRIPTION_LENGTH + '" placeholder="상품 상태, 구매 시기, 희망 거래 장소 등을 자세히 적어주세요. (최대 ' + MAX_DESCRIPTION_LENGTH + '자)" required aria-describedby="write-description-count write-description-error"></textarea>' +
              '<div class="write-description-meta">' +
                '<p id="write-description-error" class="write-error" role="alert" aria-live="polite"></p>' +
                '<span id="write-description-count" class="write-char-count">0 / ' + MAX_DESCRIPTION_LENGTH + '자</span>' +
              '</div>' +
            '</div>' +

            '<div class="write-field">' +
              '<label class="write-label" for="write-location">' +
                '<span>거래 동네</span>' +
                '<span class="write-required" aria-hidden="true">*</span>' +
              '</label>' +
              '<input type="text" id="write-location" name="location" class="field-input" placeholder="예: 서울 마포구 연남동" maxlength="60" required aria-describedby="write-location-error">' +
              '<p id="write-location-error" class="write-error" role="alert" aria-live="polite"></p>' +
            '</div>' +

            '<div class="write-field">' +
              '<span id="write-status-label" class="write-label">판매 상태</span>' +
              '<div id="write-status-group" class="write-status-group" role="radiogroup" aria-labelledby="write-status-label">' +
                statusPills +
              '</div>' +
            '</div>' +

            '<div class="write-actions">' +
              '<button type="submit" id="write-submit-btn" class="btn btn-primary btn-lg write-submit-btn">작성 완료</button>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</main>'
    );
  }

  global.GamzaScreens = global.GamzaScreens || {};

  global.GamzaScreens.initWrite = function (rootEl) {
    if (!rootEl || !global.Gamza) return;

    var Gamza = global.Gamza;
    rootEl.innerHTML = buildTemplate(Gamza);

    var backBtn = rootEl.querySelector('#write-back-btn');
    var headerTitleEl = rootEl.querySelector('.write-header__title');
    var cardHeadingEl = rootEl.querySelector('.write-card__heading');
    var cardDescEl = rootEl.querySelector('.write-card__desc');
    var form = rootEl.querySelector('#write-form');

    var fileInput = rootEl.querySelector('#write-image-input');
    var dropzone = rootEl.querySelector('#write-dropzone');
    var previewBox = rootEl.querySelector('#write-preview');
    var previewImg = rootEl.querySelector('#write-preview-img');
    var previewName = rootEl.querySelector('#write-preview-name');
    var previewRemoveBtn = rootEl.querySelector('#write-preview-remove');
    var imageErrorEl = rootEl.querySelector('#write-image-error');

    var titleInput = rootEl.querySelector('#write-title');
    var categorySelect = rootEl.querySelector('#write-category');
    var priceInput = rootEl.querySelector('#write-price');
    var descriptionInput = rootEl.querySelector('#write-description');
    var descriptionCountEl = rootEl.querySelector('#write-description-count');
    var locationInput = rootEl.querySelector('#write-location');

    var errorMap = {
      title: rootEl.querySelector('#write-title-error'),
      category: rootEl.querySelector('#write-category-error'),
      price: rootEl.querySelector('#write-price-error'),
      description: rootEl.querySelector('#write-description-error'),
      location: rootEl.querySelector('#write-location-error')
    };

    var inputMap = {
      title: titleInput,
      category: categorySelect,
      price: priceInput,
      description: descriptionInput,
      location: locationInput
    };

    var submitBtn = rootEl.querySelector('#write-submit-btn');
    var uploadedImageDataUrl = '';
    var uploadedImageFile = null;
    var existingImageUrl = '';
    var isEditMode = false;
    var isDescriptionComposing = false;

    function updateDescriptionCount() {
      if (!descriptionCountEl || !descriptionInput) return;
      var len = descriptionInput.value.length;
      descriptionCountEl.textContent = len + ' / ' + MAX_DESCRIPTION_LENGTH + '자';
      descriptionCountEl.classList.toggle('is-limit', len >= MAX_DESCRIPTION_LENGTH);
    }

    function enforceDescriptionMaxLength() {
      if (!descriptionInput) return;
      if (descriptionInput.value.length > MAX_DESCRIPTION_LENGTH) {
        descriptionInput.value = descriptionInput.value.slice(0, MAX_DESCRIPTION_LENGTH);
      }
      updateDescriptionCount();
    }

    function setFieldError(key, message) {
      var input = inputMap[key];
      var errEl = errorMap[key];
      if (!errEl) return;

      if (message) {
        errEl.textContent = message;
        errEl.classList.add('is-visible');
        if (input) {
          input.classList.add('is-invalid');
          input.setAttribute('aria-invalid', 'true');
        }
      } else {
        errEl.textContent = '';
        errEl.classList.remove('is-visible');
        if (input) {
          input.classList.remove('is-invalid');
          input.removeAttribute('aria-invalid');
        }
      }
    }

    function clearAllErrors() {
      Object.keys(errorMap).forEach(function (key) {
        setFieldError(key, '');
      });
      setImageError('');
    }

    function setImageError(message) {
      if (message) {
        imageErrorEl.textContent = message;
        imageErrorEl.classList.add('is-visible');
      } else {
        imageErrorEl.textContent = '';
        imageErrorEl.classList.remove('is-visible');
      }
    }

    function clearImagePreview() {
      uploadedImageDataUrl = '';
      uploadedImageFile = null;
      existingImageUrl = '';
      fileInput.value = '';
      previewImg.removeAttribute('src');
      previewName.textContent = '';
      previewBox.classList.add('is-hidden');
      dropzone.classList.remove('is-hidden');
      setImageError('');
    }

    function handleImageFile(file) {
      if (!file) return;
      if (!file.type || file.type.indexOf('image/') !== 0) {
        setImageError('이미지 파일(JPG, PNG, WEBP 등)만 업로드할 수 있어요.');
        fileInput.value = '';
        return;
      }

      uploadedImageFile = file;
      setImageError('');
      var reader = new FileReader();
      reader.onload = function (event) {
        var result = event && event.target ? event.target.result : '';
        if (!result) return;
        uploadedImageDataUrl = String(result);
        previewImg.src = uploadedImageDataUrl;
        previewName.textContent = file.name || '선택한 이미지';
        dropzone.classList.add('is-hidden');
        previewBox.classList.remove('is-hidden');
      };
      reader.onerror = function () {
        setImageError('이미지를 불러오는 중 문제가 발생했어요. 다시 시도해 주세요.');
      };
      reader.readAsDataURL(file);
    }

    function applyModeLabels(editing) {
      if (headerTitleEl) {
        headerTitleEl.textContent = editing ? '게시글 수정' : '내 물건 팔기';
      }
      if (cardHeadingEl) {
        cardHeadingEl.textContent = editing ? '등록한 게시글 수정하기' : '우리 동네에 물건 올리기';
      }
      if (cardDescEl) {
        cardDescEl.textContent = editing
          ? '수정할 내용을 반영한 뒤 아래 수정 완료 버튼을 눌러주세요.'
          : '따뜻한 이웃과 나눌 상품 정보를 정성껏 입력해 주세요.';
      }
      if (submitBtn) {
        submitBtn.textContent = editing ? '수정 완료' : '작성 완료';
      }
    }

    function resetWriteForm() {
      form.reset();
      clearImagePreview();
      clearAllErrors();
      updateDescriptionCount();
      var defaultStatus = form.querySelector('input[name="status"][value="판매중"]');
      if (defaultStatus) {
        defaultStatus.checked = true;
      }
    }

    function populateFormForEdit(product) {
      resetWriteForm();
      if (!product) return;

      titleInput.value = product.title || '';
      categorySelect.value = product.category || '';
      priceInput.value = String(Number.isFinite(Number(product.price)) ? Number(product.price) : 0);
      descriptionInput.value = product.description || '';
      locationInput.value = product.location || '';
      updateDescriptionCount();

      var statusInput = form.querySelector('input[name="status"][value="' + product.status + '"]');
      if (statusInput) {
        statusInput.checked = true;
      }

      if (product.image && product.image !== DEFAULT_IMAGE) {
        existingImageUrl = product.image;
        previewImg.src = product.image;
        previewName.textContent = '현재 등록된 이미지';
        dropzone.classList.add('is-hidden');
        previewBox.classList.remove('is-hidden');
      }
    }

    function validateForm() {
      var firstInvalidInput = null;
      var isValid = true;

      var title = titleInput.value.trim();
      var category = categorySelect.value.trim();
      var priceRaw = priceInput.value.trim();
      var description = descriptionInput.value.trim();
      var location = locationInput.value.trim();

      if (!title) {
        setFieldError('title', '상품명을 입력해주세요.');
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = titleInput;
      } else {
        setFieldError('title', '');
      }

      if (!category) {
        setFieldError('category', '카테고리를 선택해주세요.');
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = categorySelect;
      } else {
        setFieldError('category', '');
      }

      if (priceRaw === '') {
        setFieldError('price', '가격을 입력해주세요. (무료나눔은 0원)');
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = priceInput;
      } else {
        var parsedPrice = Number(priceRaw);
        if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
          setFieldError('price', '가격은 0원 이상의 숫자로 입력해주세요.');
          isValid = false;
          if (!firstInvalidInput) firstInvalidInput = priceInput;
        } else {
          setFieldError('price', '');
        }
      }

      if (!description) {
        setFieldError('description', '자세한 설명을 입력해주세요.');
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = descriptionInput;
      } else if (descriptionInput.value.length > MAX_DESCRIPTION_LENGTH) {
        setFieldError('description', '자세한 설명은 최대 ' + MAX_DESCRIPTION_LENGTH + '자까지 입력할 수 있어요.');
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = descriptionInput;
      } else {
        setFieldError('description', '');
      }

      if (!location) {
        setFieldError('location', '거래 동네를 입력해주세요.');
        isValid = false;
        if (!firstInvalidInput) firstInvalidInput = locationInput;
      } else {
        setFieldError('location', '');
      }

      if (firstInvalidInput) {
        firstInvalidInput.focus();
      }

      return isValid;
    }

    function syncScreenVisibility(activeScreen) {
      var isWrite = activeScreen === 'write';
      rootEl.classList.toggle('is-hidden', !isWrite);
      if (isWrite) {
        var editId = Gamza.state.editingProductId;
        if (editId) {
          var editItem = Gamza.getProductById(editId);
          if (editItem) {
            isEditMode = true;
            populateFormForEdit(editItem);
            applyModeLabels(true);
          } else {
            Gamza.state.editingProductId = null;
            isEditMode = false;
            resetWriteForm();
            applyModeLabels(false);
          }
        } else {
          if (isEditMode) {
            resetWriteForm();
          }
          isEditMode = false;
          applyModeLabels(false);
          if (
            !locationInput.value.trim() &&
            Gamza.state.currentProfile &&
            Gamza.state.currentProfile.region &&
            Gamza.state.currentProfile.region !== '우리 동네'
          ) {
            locationInput.value = Gamza.state.currentProfile.region;
          }
        }
        global.scrollTo({ top: 0, behavior: 'auto' });
        global.requestAnimationFrame(function () {
          if (titleInput && !rootEl.classList.contains('is-hidden')) {
            titleInput.focus();
          }
        });
      }
    }

    // Back button
    backBtn.addEventListener('click', function () {
      if (Gamza.state.editingProductId) {
        resetWriteForm();
        isEditMode = false;
        applyModeLabels(false);
      }
      Gamza.navigate('list');
    });

    // Image upload: click, keyboard, drag & drop
    dropzone.addEventListener('click', function () {
      fileInput.click();
    });

    dropzone.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        fileInput.click();
      }
    });

    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files[0]) {
        handleImageFile(fileInput.files[0]);
      }
    });

    ['dragenter', 'dragover'].forEach(function (evtName) {
      dropzone.addEventListener(evtName, function (event) {
        event.preventDefault();
        event.stopPropagation();
        dropzone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach(function (evtName) {
      dropzone.addEventListener(evtName, function (event) {
        event.preventDefault();
        event.stopPropagation();
        dropzone.classList.remove('is-dragover');
      });
    });

    dropzone.addEventListener('drop', function (event) {
      var files = event.dataTransfer ? event.dataTransfer.files : null;
      if (files && files[0]) {
        handleImageFile(files[0]);
      }
    });

    previewRemoveBtn.addEventListener('click', function () {
      clearImagePreview();
      dropzone.focus();
    });

    // Clear inline field errors on input/change
    titleInput.addEventListener('input', function () {
      if (titleInput.value.trim()) setFieldError('title', '');
    });
    categorySelect.addEventListener('change', function () {
      if (categorySelect.value.trim()) setFieldError('category', '');
    });
    priceInput.addEventListener('input', function () {
      var val = priceInput.value.trim();
      if (val !== '' && Number.isFinite(Number(val)) && Number(val) >= 0) {
        setFieldError('price', '');
      }
    });
    descriptionInput.addEventListener('compositionstart', function () {
      isDescriptionComposing = true;
    });
    descriptionInput.addEventListener('compositionend', function () {
      isDescriptionComposing = false;
      enforceDescriptionMaxLength();
      if (descriptionInput.value.trim() && descriptionInput.value.length <= MAX_DESCRIPTION_LENGTH) {
        setFieldError('description', '');
      }
    });
    descriptionInput.addEventListener('input', function () {
      if (!isDescriptionComposing) {
        enforceDescriptionMaxLength();
      } else {
        updateDescriptionCount();
      }
      if (descriptionInput.value.trim() && descriptionInput.value.length <= MAX_DESCRIPTION_LENGTH) {
        setFieldError('description', '');
      }
    });
    locationInput.addEventListener('input', function () {
      if (locationInput.value.trim()) setFieldError('location', '');
    });

    // Form submission
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!validateForm()) return;

      var checkedStatus = form.querySelector('input[name="status"]:checked');
      var statusValue = checkedStatus ? checkedStatus.value : '판매중';
      var editId = Gamza.state.editingProductId;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = editId ? '수정 중...' : '등록 중...';
      }

      try {
        if (editId) {
          await Gamza.updateProduct(editId, {
            title: titleInput.value.trim(),
            category: categorySelect.value.trim(),
            price: Number(priceInput.value.trim()),
            description: descriptionInput.value.trim(),
            location: locationInput.value.trim(),
            status: statusValue,
            imageFile: uploadedImageFile,
            image: uploadedImageFile ? '' : (existingImageUrl || DEFAULT_IMAGE)
          });

          resetWriteForm();
          isEditMode = false;
          applyModeLabels(false);
          Gamza.navigate('list');
          Gamza.showToast('게시글이 수정되었어요!');
        } else {
          await Gamza.addProduct({
            title: titleInput.value.trim(),
            category: categorySelect.value.trim(),
            price: Number(priceInput.value.trim()),
            description: descriptionInput.value.trim(),
            location: locationInput.value.trim(),
            status: statusValue,
            imageFile: uploadedImageFile,
            image: uploadedImageDataUrl || DEFAULT_IMAGE
          });

          resetWriteForm();
          Gamza.navigate('list');
          Gamza.showToast('새 상품이 등록되었어요!');
        }
      } catch (err) {
        console.error('[Gamza] product submit failed:', err);
        Gamza.showToast(
          err && err.message
            ? err.message
            : (editId ? '게시글 수정 중 문제가 발생했어요.' : '상품 등록 중 문제가 발생했어요.')
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = Gamza.state.editingProductId ? '수정 완료' : '작성 완료';
        }
      }
    });

    // Subscribe to screen changes
    Gamza.subscribe(function (eventName, payload, state) {
      if (eventName === 'screen:changed') {
        syncScreenVisibility(state.activeScreen);
      }
    });

    // Initial visibility sync & counter
    updateDescriptionCount();
    syncScreenVisibility(Gamza.state.activeScreen);
  };
})(window);
