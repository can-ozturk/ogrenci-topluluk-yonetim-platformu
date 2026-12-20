(function (window, document) {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function openDialog(dlg) {
    if (!dlg) return;
    if (typeof dlg.showModal === "function") {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute("open", "open");
    }
  }

  function closeDialog(dlg) {
    if (!dlg) return;
    if (typeof dlg.close === "function") {
      if (dlg.open) dlg.close();
    } else {
      dlg.removeAttribute("open");
    }
  }

  function bindBackdropClose(dlg, onCloseCallback) {
    if (!dlg) return;
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) {
        closeDialog(dlg);
        if (typeof onCloseCallback === "function") onCloseCallback();
      }
    });
  }

  function initMemberTickets() {
    var openCreateBtn = byId("openCreateTicketBtn");
    var openListBtn = byId("openListTicketsBtn");
    if (!openCreateBtn || !openListBtn) return;

    var quotaBadge = byId("memberTicketQuotaBadge");
    var totalCountBadge = byId("memberTicketTotalCount");
    var limitNoteEl = byId("memberTicketLimitNote");

    var createDialog = byId("memberTicketCreateDialog");
    var createCloseBtn = byId("ticketCreateCloseBtn");
    var createCancelBtn = byId("ticketCreateCancelBtn");
    var createSubmitBtn = byId("ticketCreateSubmitBtn");
    var createAlert = byId("ticketCreateAlert");
    var createForm = byId("memberTicketForm");

    var titleInput = byId("ticketTitleInput");
    var titleError = byId("ticketTitleError");
    var studentNoInput = byId("ticketStudentNoInput");
    var emailInput = byId("ticketEmailInput");
    var topicSelect = byId("ticketTopicSelect");
    var topicError = byId("ticketTopicError");
    var customTopicWrap = byId("ticketCustomTopicWrap");
    var customTopicInput = byId("ticketCustomTopicInput");
    var customTopicError = byId("ticketCustomTopicError");
    var descInput = byId("ticketDescInput");
    var descError = byId("ticketDescError");
    var descCounter = byId("ticketDescCounter");

    var photoInput = byId("ticketPhotoInput");
    var photoDropzone = byId("ticketPhotoDropzone");
    var photoPlaceholder = byId("ticketPhotoPlaceholder");
    var photoPreviewWrap = byId("ticketPhotoPreviewWrap");
    var photoPreviewImg = byId("ticketPhotoPreview");
    var photoNameEl = byId("ticketPhotoName");
    var photoClearBtn = byId("ticketPhotoClearBtn");
    var photoError = byId("ticketPhotoError");

    var listDialog = byId("memberTicketListDialog");
    var listCloseBtn = byId("memberTicketListCloseBtn");
    var listRefreshBtn = byId("memberTicketRefreshBtn");
    var listFilterBar = byId("memberTicketFilterBar");
    var countAllEl = byId("mTicketCountAll");
    var countOpenEl = byId("mTicketCountOpen");
    var countResolvedEl = byId("mTicketCountResolved");
    var listLoadingEl = byId("memberTicketListLoading");
    var listEl = byId("memberTicketList");
    var listEmptyEl = byId("memberTicketListEmpty");
    var listEmptyTextEl = byId("memberTicketListEmptyText");

    var detailDialog = byId("memberTicketDetailDialog");
    var detailCloseBtn = byId("memberTicketDetailCloseBtn");
    var detailBackBtn = byId("memberTicketDetailBackBtn");
    var detailStatusBadge = byId("memberTicketDetailStatus");
    var detailTitleEl = byId("memberTicketDetailTitle");
    var detailDateEl = byId("memberTicketDetailDate");
    var detailTopicEl = byId("memberTicketDetailTopic");
    var detailStudentNoEl = byId("memberTicketDetailStudentNo");
    var detailEmailEl = byId("memberTicketDetailEmail");
    var detailStatusTextEl = byId("memberTicketDetailStatusText");
    var detailDescEl = byId("memberTicketDetailDesc");
    var detailAttachmentWrap = byId("memberTicketDetailAttachmentWrap");
    var detailImgEl = byId("memberTicketDetailImg");
    var detailAttachmentNameEl = byId("memberTicketDetailAttachmentName");
    var detailResolutionWrap = byId("memberTicketDetailResolutionWrap");
    var detailResolvedAtEl = byId("memberTicketDetailResolvedAt");
    var detailResolutionMsgEl = byId("memberTicketDetailResolutionMsg");
    var detailResolvedByEl = byId("memberTicketDetailResolvedBy");
    var cancelTicketBtn = byId("memberTicketCancelBtn");

    var confirmDialog = byId("memberConfirmDialog");
    var confirmTitle = byId("memberConfirmTitle");
    var confirmMessage = byId("memberConfirmMessage");
    var confirmNote = byId("memberConfirmNote");
    var confirmOkBtn = byId("memberConfirmOkBtn");

    var UI = window.AtaturkUI;
    var FB = window.AtaturkFirebase;
    var Auth = window.AtaturkAuth;
    var Core = window.AtaturkTicketsCore;
    var cfg = FB && FB.config ? FB.config : window.firebaseConfig;

    var state = {
      session: null,
      profile: null,
      showToast: function () {},
      tickets: [],
      byId: {},
      filter: "all",
      loading: false,
      submitting: false,
      canceling: false,
      processingPhoto: false,
      photoJobSeq: 0,
      activeDetailId: "",
      pendingPhotoDataUrl: "",
      pendingPhotoName: "",
      pollTimer: 0
    };

    function getAuthStudentNumber() {
      return String(state.profile && state.profile.studentNumber ? state.profile.studentNumber : "").trim();
    }

    function getAuthEmail() {
      return String(
        (state.profile && state.profile.email) || (state.session && state.session.email) || ""
      ).trim();
    }

    function getAuthStudentName() {
      if (!state.profile) return "";
      var full = [state.profile.firstName, state.profile.lastName].filter(Boolean).join(" ").trim();
      return full || (state.profile.username ? "@" + state.profile.username : getAuthEmail());
    }

    function syncReadonlyIdentityInputs() {
      var sno = getAuthStudentNumber();
      var mail = getAuthEmail();
      if (studentNoInput) {
        studentNoInput.value = sno || "Tanımlı değil";
        studentNoInput.readOnly = true;
        studentNoInput.setAttribute("readonly", "readonly");
        studentNoInput.setAttribute("aria-readonly", "true");
      }
      if (emailInput) {
        emailInput.value = mail || "Tanımlı değil";
        emailInput.readOnly = true;
        emailInput.setAttribute("readonly", "readonly");
        emailInput.setAttribute("aria-readonly", "true");
      }
    }

    function enforceReadonlyInput(inputEl, getter) {
      if (!inputEl) return;
      inputEl.addEventListener("input", function () {
        inputEl.value = getter() || "Tanımlı değil";
      });
      inputEl.addEventListener("paste", function (e) {
        e.preventDefault();
      });
      inputEl.addEventListener("keydown", function (e) {
        if (e.key !== "Tab" && e.key !== "Escape") {
          e.preventDefault();
        }
      });
    }

    enforceReadonlyInput(studentNoInput, getAuthStudentNumber);
    enforceReadonlyInput(emailInput, getAuthEmail);

    function showCreateAlert(msg) {
      if (!createAlert) return;
      if (msg) {
        createAlert.textContent = String(msg);
        createAlert.removeAttribute("hidden");
      } else {
        createAlert.textContent = "";
        createAlert.setAttribute("hidden", "hidden");
      }
    }

    function confirmDialogAction(opts) {
      if (!confirmDialog || typeof confirmDialog.showModal !== "function") {
        return Promise.resolve(window.confirm(opts.title + "\n\n" + opts.message));
      }
      confirmDialog.setAttribute("data-tone", opts.tone || "danger");
      if (confirmTitle) confirmTitle.textContent = String(opts.title || "İşlemi onaylayın");
      if (confirmMessage) confirmMessage.textContent = String(opts.message || "");
      if (confirmNote) {
        if (opts.note) {
          confirmNote.textContent = String(opts.note);
          confirmNote.removeAttribute("hidden");
        } else {
          confirmNote.textContent = "";
          confirmNote.setAttribute("hidden", "hidden");
        }
      }
      if (confirmOkBtn) {
        confirmOkBtn.textContent = String(opts.confirmLabel || "Onayla");
      }
      return new Promise(function (resolve) {
        function onClose() {
          confirmDialog.removeEventListener("close", onClose);
          resolve(confirmDialog.returnValue === "confirm");
        }
        confirmDialog.addEventListener("close", onClose);
        confirmDialog.returnValue = "cancel";
        confirmDialog.showModal();
      });
    }

    function updateQuotaUI() {
      var activeCount = Core.countActiveTickets(state.tickets);
      var totalCount = state.tickets.length;
      var limitReached = activeCount >= Core.MAX_ACTIVE_TICKETS;

      if (quotaBadge) {
        quotaBadge.textContent = "Açık Ticket: " + activeCount + " / " + Core.MAX_ACTIVE_TICKETS;
        quotaBadge.classList.toggle("is-limit-reached", limitReached);
      }
      if (totalCountBadge) {
        totalCountBadge.textContent = String(totalCount);
      }

      openCreateBtn.disabled = limitReached;
      openCreateBtn.setAttribute("aria-disabled", limitReached ? "true" : "false");
      openCreateBtn.classList.toggle("is-limit-disabled", limitReached);
      openCreateBtn.title = limitReached
        ? "En fazla 3 aktif (Açık) ticket oluşturabilirsiniz."
        : "Yeni destek talebi oluştur";

      if (limitNoteEl) {
        if (limitReached) limitNoteEl.removeAttribute("hidden");
        else limitNoteEl.setAttribute("hidden", "hidden");
      }
    }

    function clearPhotoSelection() {
      state.photoJobSeq += 1;
      state.processingPhoto = false;
      state.pendingPhotoDataUrl = "";
      state.pendingPhotoName = "";
      if (photoInput) photoInput.value = "";
      if (photoPreviewImg) photoPreviewImg.removeAttribute("src");
      if (photoNameEl) photoNameEl.textContent = "";
      if (photoPreviewWrap) photoPreviewWrap.setAttribute("hidden", "hidden");
      if (photoPlaceholder) photoPlaceholder.removeAttribute("hidden");
      if (photoDropzone) {
        photoDropzone.classList.remove("has-preview");
        photoDropzone.classList.remove("has-error");
      }
      UI.clearFieldError(photoInput, photoError, false);
      if (!state.submitting) {
        UI.setButtonLoading(createSubmitBtn, false, "Gönderiliyor...", "Ticket Gönder");
      }
    }

    function resetCreateForm() {
      if (createForm) createForm.reset();
      showCreateAlert("");
      syncReadonlyIdentityInputs();
      if (customTopicWrap) customTopicWrap.setAttribute("hidden", "hidden");
      if (descCounter) descCounter.textContent = "0 / 2000";
      UI.clearFieldError(titleInput, titleError, false);
      UI.clearFieldError(topicSelect, topicError, false);
      UI.clearFieldError(customTopicInput, customTopicError, false);
      UI.clearFieldError(descInput, descError, false);
      clearPhotoSelection();
    }

    function buildTicketListItem(ticket) {
      var li = document.createElement("li");
      li.className = "ticket-item";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ticket-item-btn";
      btn.setAttribute("data-ticket-id", ticket.id);

      var main = document.createElement("div");
      main.className = "ticket-item-main";

      var topRow = document.createElement("div");
      topRow.className = "ticket-item-top";

      var title = document.createElement("span");
      title.className = "ticket-item-title";
      title.textContent = ticket.title || "Destek Talebi";

      var statusBadge = document.createElement("span");
      var isOpen = Core.isOpenStatus(ticket.status);
      statusBadge.className =
        "ticket-status-badge " + (isOpen ? "ticket-status-badge--open" : "ticket-status-badge--resolved");
      statusBadge.textContent = Core.normalizeStatus(ticket.status);

      topRow.appendChild(title);
      topRow.appendChild(statusBadge);

      var meta = document.createElement("div");
      meta.className = "ticket-item-meta";

      var topicTag = document.createElement("span");
      topicTag.className = "ticket-topic-chip";
      topicTag.textContent = ticket.topic || "Genel";
      meta.appendChild(topicTag);

      var dateSpan = document.createElement("span");
      dateSpan.textContent = Core.formatDateTime(ticket.createdAt);
      meta.appendChild(dateSpan);

      if (ticket.attachmentUrl) {
        var imgFlag = document.createElement("span");
        imgFlag.className = "ticket-attach-flag";
        imgFlag.textContent = "Görsel ekli";
        meta.appendChild(imgFlag);
      }

      main.appendChild(topRow);
      main.appendChild(meta);
      btn.appendChild(main);
      li.appendChild(btn);
      return li;
    }

    function renderTicketList() {
      var openCount = 0;
      var resolvedCount = 0;
      for (var i = 0; i < state.tickets.length; i++) {
        if (Core.isOpenStatus(state.tickets[i].status)) openCount += 1;
        else resolvedCount += 1;
      }

      if (countAllEl) countAllEl.textContent = String(state.tickets.length);
      if (countOpenEl) countOpenEl.textContent = String(openCount);
      if (countResolvedEl) countResolvedEl.textContent = String(resolvedCount);

      if (listFilterBar) {
        var pills = listFilterBar.querySelectorAll("[data-t-filter]");
        for (var p = 0; p < pills.length; p++) {
          var active = pills[p].getAttribute("data-t-filter") === state.filter;
          pills[p].classList.toggle("is-active", active);
          pills[p].setAttribute("aria-pressed", active ? "true" : "false");
        }
      }

      if (!listEl) return;
      listEl.textContent = "";

      if (state.loading) {
        if (listLoadingEl) listLoadingEl.removeAttribute("hidden");
        if (listEmptyEl) listEmptyEl.setAttribute("hidden", "hidden");
        return;
      }
      if (listLoadingEl) listLoadingEl.setAttribute("hidden", "hidden");

      var filtered = state.tickets.filter(function (t) {
        if (state.filter === "all") return true;
        return Core.normalizeStatus(t.status) === state.filter;
      });

      if (filtered.length === 0) {
        if (listEmptyTextEl) {
          listEmptyTextEl.textContent =
            state.tickets.length === 0
              ? "Henüz oluşturduğunuz bir destek talebi bulunmuyor."
              : "Bu filtrede gösterilecek destek talebi bulunmuyor.";
        }
        if (listEmptyEl) listEmptyEl.removeAttribute("hidden");
        return;
      }

      if (listEmptyEl) listEmptyEl.setAttribute("hidden", "hidden");
      var frag = document.createDocumentFragment();
      for (var k = 0; k < filtered.length; k++) {
        frag.appendChild(buildTicketListItem(filtered[k]));
      }
      listEl.appendChild(frag);
    }

    function populateTicketDetail(ticket) {
      if (!ticket) return;
      state.activeDetailId = ticket.id;
      var isOpen = Core.isOpenStatus(ticket.status);
      var statusLabel = Core.normalizeStatus(ticket.status);

      if (detailTitleEl) detailTitleEl.textContent = ticket.title || "Destek Talebi";
      if (detailDateEl) {
        detailDateEl.textContent = "Oluşturulma: " + Core.formatDateTime(ticket.createdAt);
      }
      if (detailStatusBadge) {
        detailStatusBadge.textContent = statusLabel;
        detailStatusBadge.className =
          "ticket-status-badge " +
          (isOpen ? "ticket-status-badge--open" : "ticket-status-badge--resolved");
      }
      if (detailTopicEl) detailTopicEl.textContent = ticket.topic || "—";
      if (detailStudentNoEl) detailStudentNoEl.textContent = ticket.studentNumber || "—";
      if (detailEmailEl) detailEmailEl.textContent = ticket.email || "—";
      if (detailStatusTextEl) detailStatusTextEl.textContent = statusLabel;
      if (detailDescEl) detailDescEl.textContent = ticket.description || "";

      if (detailAttachmentWrap && detailImgEl) {
        if (ticket.attachmentUrl && Core.isSafeImageUrl(ticket.attachmentUrl)) {
          detailImgEl.src = ticket.attachmentUrl;
          detailImgEl.alt = (ticket.title || "Ticket") + " görsel eki";
          if (detailAttachmentNameEl) {
            detailAttachmentNameEl.textContent = ticket.attachmentName || "Eklenen görsel";
          }
          detailAttachmentWrap.removeAttribute("hidden");
        } else {
          detailImgEl.removeAttribute("src");
          if (detailAttachmentNameEl) detailAttachmentNameEl.textContent = "";
          detailAttachmentWrap.setAttribute("hidden", "hidden");
        }
      }

      if (detailResolutionWrap) {
        if (!isOpen && ticket.resolutionMessage) {
          if (detailResolutionMsgEl) detailResolutionMsgEl.textContent = ticket.resolutionMessage;
          if (detailResolvedAtEl) {
            detailResolvedAtEl.textContent = ticket.resolvedAt
              ? Core.formatDateTime(ticket.resolvedAt)
              : "";
          }
          if (detailResolvedByEl) {
            detailResolvedByEl.textContent = ticket.resolvedByName
              ? "Sonuçlandıran Yetkili: " + ticket.resolvedByName
              : "Yetkili tarafından sonuçlandırıldı.";
          }
          detailResolutionWrap.removeAttribute("hidden");
        } else {
          detailResolutionWrap.setAttribute("hidden", "hidden");
        }
      }

      if (cancelTicketBtn) {
        if (isOpen) {
          cancelTicketBtn.removeAttribute("hidden");
          UI.setButtonLoading(cancelTicketBtn, false, "İptal ediliyor...", "Ticketi İptal Et");
        } else {
          cancelTicketBtn.setAttribute("hidden", "hidden");
        }
      }
    }

    function openTicketDetail(ticketId) {
      var ticket = state.byId[ticketId];
      if (!ticket) return;
      populateTicketDetail(ticket);
      closeDialog(listDialog);
      openDialog(detailDialog);
    }

    function refreshUserTickets(showSpinner) {
      if (!state.session) return Promise.resolve([]);
      if (showSpinner) {
        state.loading = true;
        renderTicketList();
      }

      return Core.fetchUserTickets(cfg, Auth, state.session, state.session.uid)
        .then(function (list) {
          var map = {};
          for (var i = 0; i < list.length; i++) {
            map[list[i].id] = list[i];
          }
          state.tickets = list;
          state.byId = map;
          state.loading = false;
          updateQuotaUI();
          renderTicketList();
          if (detailDialog && detailDialog.open && state.activeDetailId) {
            if (state.byId[state.activeDetailId]) {
              populateTicketDetail(state.byId[state.activeDetailId]);
            } else {
              closeDialog(detailDialog);
            }
          }
          return list;
        })
        .catch(function (err) {
          state.loading = false;
          Auth.logTechnicalError("Üye Ticket Listesi", err);
          renderTicketList();
          return state.tickets;
        });
    }

    openCreateBtn.addEventListener("click", function () {
      if (!state.session || !state.profile) return;
      if (Core.countActiveTickets(state.tickets) >= Core.MAX_ACTIVE_TICKETS) {
        updateQuotaUI();
        state.showToast(
          "Maksimum 3 aktif (Açık) ticket limitine ulaştınız. Yeni ticket açmak için mevcut açık taleplerinizden birini iptal edin veya sonuçlanmasını bekleyin.",
          "error"
        );
        return;
      }
      resetCreateForm();
      openDialog(createDialog);
      if (titleInput) titleInput.focus();
    });

    openListBtn.addEventListener("click", function () {
      if (!state.session) return;
      openDialog(listDialog);
      refreshUserTickets(state.tickets.length === 0);
    });

    if (createCloseBtn) {
      createCloseBtn.addEventListener("click", function () {
        closeDialog(createDialog);
      });
    }
    if (createCancelBtn) {
      createCancelBtn.addEventListener("click", function () {
        closeDialog(createDialog);
      });
    }
    bindBackdropClose(createDialog);

    if (listCloseBtn) {
      listCloseBtn.addEventListener("click", function () {
        closeDialog(listDialog);
      });
    }
    bindBackdropClose(listDialog);

    if (listRefreshBtn) {
      listRefreshBtn.addEventListener("click", function () {
        refreshUserTickets(true);
      });
    }

    if (listFilterBar) {
      listFilterBar.addEventListener("click", function (e) {
        var btn = e.target && e.target.closest ? e.target.closest("[data-t-filter]") : null;
        if (!btn) return;
        state.filter = btn.getAttribute("data-t-filter") || "all";
        renderTicketList();
      });
    }

    if (listEl) {
      listEl.addEventListener("click", function (e) {
        var btn = e.target && e.target.closest ? e.target.closest("button[data-ticket-id]") : null;
        if (!btn) return;
        openTicketDetail(btn.getAttribute("data-ticket-id"));
      });
    }

    if (detailCloseBtn) {
      detailCloseBtn.addEventListener("click", function () {
        state.activeDetailId = "";
        closeDialog(detailDialog);
      });
    }
    if (detailBackBtn) {
      detailBackBtn.addEventListener("click", function () {
        state.activeDetailId = "";
        closeDialog(detailDialog);
        openDialog(listDialog);
      });
    }
    bindBackdropClose(detailDialog, function () {
      state.activeDetailId = "";
    });
    if (detailDialog) {
      detailDialog.addEventListener("close", function () {
        state.activeDetailId = "";
      });
    }

    if (topicSelect) {
      topicSelect.addEventListener("change", function () {
        UI.clearFieldError(topicSelect, topicError, false);
        showCreateAlert("");
        var isCustom = topicSelect.value === Core.CUSTOM_TOPIC_VALUE;
        if (customTopicWrap) {
          if (isCustom) {
            customTopicWrap.removeAttribute("hidden");
            if (customTopicInput) customTopicInput.focus();
          } else {
            customTopicWrap.setAttribute("hidden", "hidden");
            if (customTopicInput) customTopicInput.value = "";
            UI.clearFieldError(customTopicInput, customTopicError, false);
          }
        }
      });
    }

    if (titleInput) {
      titleInput.addEventListener("input", function () {
        UI.clearFieldError(titleInput, titleError, false);
        showCreateAlert("");
      });
    }
    if (customTopicInput) {
      customTopicInput.addEventListener("input", function () {
        UI.clearFieldError(customTopicInput, customTopicError, false);
        showCreateAlert("");
      });
    }
    if (descInput) {
      descInput.addEventListener("input", function () {
        UI.clearFieldError(descInput, descError, false);
        showCreateAlert("");
        if (descCounter) {
          descCounter.textContent = String(descInput.value.length) + " / 2000";
        }
      });
    }

    if (photoInput) {
      photoInput.addEventListener("change", function () {
        var file = photoInput.files && photoInput.files[0];
        if (!file) {
          clearPhotoSelection();
          return;
        }

        UI.clearFieldError(photoInput, photoError, false);
        if (photoDropzone) photoDropzone.classList.remove("has-error");
        state.photoJobSeq += 1;
        var jobId = state.photoJobSeq;
        state.processingPhoto = true;
        UI.setButtonLoading(createSubmitBtn, true, "Görsel hazırlanıyor...", "Ticket Gönder");

        Core.validateAndCompressImageFile(file)
          .then(function (processed) {
            if (jobId !== state.photoJobSeq) return;
            state.processingPhoto = false;
            if (!state.submitting) {
              UI.setButtonLoading(createSubmitBtn, false, "Gönderiliyor...", "Ticket Gönder");
            }
            state.pendingPhotoDataUrl = processed.dataUrl;
            state.pendingPhotoName = processed.fileName;
            if (photoPreviewImg) photoPreviewImg.src = processed.dataUrl;
            if (photoNameEl) photoNameEl.textContent = processed.fileName;
            if (photoPlaceholder) photoPlaceholder.setAttribute("hidden", "hidden");
            if (photoPreviewWrap) photoPreviewWrap.removeAttribute("hidden");
            if (photoDropzone) photoDropzone.classList.add("has-preview");
          })
          .catch(function (err) {
            if (jobId !== state.photoJobSeq) return;
            clearPhotoSelection();
            if (photoDropzone) photoDropzone.classList.add("has-error");
            UI.setFieldError(
              photoInput,
              photoError,
              (err && err.message) || "Yalnızca geçerli görsel dosyaları yüklenebilir."
            );
          });
      });
    }

    if (photoClearBtn) {
      photoClearBtn.addEventListener("click", clearPhotoSelection);
    }

    if (createForm) {
      createForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!state.session || !state.profile || state.submitting || state.processingPhoto) return;
        showCreateAlert("");
        syncReadonlyIdentityInputs();

        var titleVal = String(titleInput ? titleInput.value : "").replace(/\s+/g, " ").trim();
        var topicChoice = String(topicSelect ? topicSelect.value : "").trim();
        var isCustomTopic = topicChoice === Core.CUSTOM_TOPIC_VALUE;
        var customTopicVal = String(customTopicInput ? customTopicInput.value : "")
          .replace(/\s+/g, " ")
          .trim();
        var descVal = String(descInput ? descInput.value : "").trim();
        var firstInvalid = null;

        if (!titleVal) {
          UI.setFieldError(titleInput, titleError, "Başlık alanı zorunludur.");
          if (!firstInvalid) firstInvalid = titleInput;
        } else if (titleVal.length < 3 || titleVal.length > 120) {
          UI.setFieldError(titleInput, titleError, "Başlık 3 ile 120 karakter arasında olmalıdır.");
          if (!firstInvalid) firstInvalid = titleInput;
        } else {
          UI.clearFieldError(titleInput, titleError, true);
        }

        if (!topicChoice) {
          UI.setFieldError(topicSelect, topicError, "Lütfen bir konu seçin.");
          if (!firstInvalid) firstInvalid = topicSelect;
        } else {
          UI.clearFieldError(topicSelect, topicError, true);
        }

        if (isCustomTopic) {
          if (!customTopicVal) {
            UI.setFieldError(customTopicInput, customTopicError, "Lütfen özel konunuzu yazın.");
            if (!firstInvalid) firstInvalid = customTopicInput;
          } else if (customTopicVal.length < 3 || customTopicVal.length > 100) {
            UI.setFieldError(
              customTopicInput,
              customTopicError,
              "Konu 3 ile 100 karakter arasında olmalıdır."
            );
            if (!firstInvalid) firstInvalid = customTopicInput;
          } else {
            UI.clearFieldError(customTopicInput, customTopicError, true);
          }
        }

        if (!descVal) {
          UI.setFieldError(descInput, descError, "Açıklama alanı zorunludur.");
          if (!firstInvalid) firstInvalid = descInput;
        } else if (descVal.length < 10) {
          UI.setFieldError(descInput, descError, "Lütfen en az 10 karakterlik bir açıklama yazın.");
          if (!firstInvalid) firstInvalid = descInput;
        } else {
          UI.clearFieldError(descInput, descError, true);
        }

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        var authEmail = getAuthEmail();
        var authStudentNo = getAuthStudentNumber();
        if (!authEmail) {
          showCreateAlert("Hesap e-posta bilgisi doğrulanamadı. Lütfen tekrar giriş yapın.");
          return;
        }

        state.submitting = true;
        UI.setButtonLoading(createSubmitBtn, true, "Gönderiliyor...", "Ticket Gönder");

        Core.createTicketEverywhere(cfg, Auth, state.session, {
          studentName: getAuthStudentName(),
          studentNumber: authStudentNo,
          email: authEmail,
          title: titleVal,
          topic: isCustomTopic ? customTopicVal : topicChoice,
          topicType: isCustomTopic ? "custom" : "preset",
          description: descVal,
          attachmentUrl: state.pendingPhotoDataUrl,
          attachmentName: state.pendingPhotoName
        })
          .then(function (created) {
            state.submitting = false;
            UI.setButtonLoading(createSubmitBtn, false, "Gönderiliyor...", "Ticket Gönder");
            state.tickets.unshift(created);
            state.byId[created.id] = created;
            updateQuotaUI();
            renderTicketList();
            resetCreateForm();
            closeDialog(createDialog);
            state.showToast("Destek talebiniz (Ticket) başarıyla oluşturuldu.", "success");
          })
          .catch(function (err) {
            state.submitting = false;
            UI.setButtonLoading(createSubmitBtn, false, "Gönderiliyor...", "Ticket Gönder");
            if (err && err.code === "custom/ticket-limit-reached") {
              refreshUserTickets(false);
              showCreateAlert(
                "Maksimum 3 aktif (Açık) ticket limitine ulaştınız. Yeni ticket açmak için açık taleplerinizden birini iptal edin veya sonuçlanmasını bekleyin."
              );
              return;
            }
            if (err && err.code === "custom/permission-denied") {
              Auth.logTechnicalError("Üye Ticket Yetki", err);
              showCreateAlert(
                "Destek talebi şu anda oluşturulamıyor. Lütfen daha sonra tekrar deneyin veya yetkili ile iletişime geçin."
              );
              return;
            }
            if (err && err.code === "custom/payload-too-large") {
              showCreateAlert(
                "Seçtiğiniz görselin boyutu çok büyük. Lütfen daha küçük bir görsel seçin."
              );
              return;
            }
            Auth.logTechnicalError("Üye Ticket Oluşturma", err);
            showCreateAlert("İşlem şu anda tamamlanamadı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.");
          });
      });
    }

    if (cancelTicketBtn) {
      cancelTicketBtn.addEventListener("click", function () {
        if (!state.session || !state.activeDetailId || state.canceling) return;
        var ticket = state.byId[state.activeDetailId];
        if (!ticket || !Core.isOpenStatus(ticket.status)) {
          state.showToast("Sonuçlanmış ticketler iptal edilemez.", "error");
          return;
        }

        confirmDialogAction({
          title: "Açık Ticketi İptal Et",
          message:
            "“" +
            (ticket.title || "Destek Talebi") +
            "” başlıklı açık destek talebinizi iptal etmek istiyor musunuz?",
          note: "İptal edilen talep ve varsa eklenen görsel kaldırılır; 3 aktif ticket limitinizde hemen yer açılır.",
          confirmLabel: "Ticketi İptal Et",
          tone: "danger"
        }).then(function (confirmed) {
          if (!confirmed) return;
          state.canceling = true;
          UI.setButtonLoading(cancelTicketBtn, true, "İptal ediliyor...", "Ticketi İptal Et");

          Core.cancelOpenTicketEverywhere(cfg, Auth, state.session, ticket.id)
            .then(function () {
              state.canceling = false;
              UI.setButtonLoading(cancelTicketBtn, false, "İptal ediliyor...", "Ticketi İptal Et");
              delete state.byId[ticket.id];
              state.tickets = state.tickets.filter(function (item) {
                return item.id !== ticket.id;
              });
              state.activeDetailId = "";
              updateQuotaUI();
              renderTicketList();
              closeDialog(detailDialog);
              openDialog(listDialog);
              state.showToast("Açık destek talebiniz iptal edildi.", "success");
            })
            .catch(function (err) {
              state.canceling = false;
              UI.setButtonLoading(cancelTicketBtn, false, "İptal ediliyor...", "Ticketi İptal Et");
              if (err && err.code === "custom/ticket-already-resolved") {
                refreshUserTickets(false);
                state.showToast(
                  "Bu ticket yetkili tarafından sonuçlandırıldığı için artık iptal edilemez.",
                  "error"
                );
                return;
              }
              if (err && err.code === "custom/permission-denied") {
                Auth.logTechnicalError("Üye Ticket İptal Yetki", err);
                state.showToast(
                  "Destek talebi şu anda iptal edilemiyor. Lütfen daha sonra tekrar deneyin.",
                  "error"
                );
                return;
              }
              Auth.logTechnicalError("Üye Ticket İptal", err);
              state.showToast("Ticket iptal edilemedi. Lütfen tekrar deneyin.", "error");
            });
        });
      });
    }

    window.AtaturkMemberTickets = {
      onMemberReady: function (ctx) {
        state.session = ctx.session;
        state.profile = ctx.profile;
        state.showToast = ctx.showToast || function () {};
        syncReadonlyIdentityInputs();
        refreshUserTickets(false);

        if (!state.pollTimer) {
          state.pollTimer = window.setInterval(function () {
            if (!document.hidden && state.session) {
              refreshUserTickets(false);
            }
          }, 15000);
        }
      },
      onProfileUpdated: function (profile) {
        state.profile = profile;
        syncReadonlyIdentityInputs();
      },
      refresh: function () {
        return refreshUserTickets(false);
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMemberTickets);
  } else {
    initMemberTickets();
  }
})(window, document);
