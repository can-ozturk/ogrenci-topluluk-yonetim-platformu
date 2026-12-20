(function (window, document) {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function toTurkishLower(val) {
    var s = String(val || "");
    try {
      return s.toLocaleLowerCase("tr-TR");
    } catch (e) {
      return s.toLowerCase();
    }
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

  function initAdminTickets() {
    var openBtn = byId("openAdminTicketsBtn");
    if (!openBtn) return;

    var barOpenEl = byId("adminTicketBarOpen");
    var barResolvedEl = byId("adminTicketBarResolved");
    var barTotalBadge = byId("adminTicketTotalBadge");

    var listDialog = byId("adminTicketListDialog");
    var listCloseBtn = byId("adminTicketListCloseBtn");
    var searchInput = byId("adminTicketSearch");
    var refreshBtn = byId("adminTicketRefreshBtn");
    var filterBar = byId("adminTicketFilterBar");
    var countAllEl = byId("aTicketCountAll");
    var countOpenEl = byId("aTicketCountOpen");
    var countResolvedEl = byId("aTicketCountResolved");
    var listLoadingEl = byId("adminTicketListLoading");
    var listEl = byId("adminTicketList");
    var listEmptyEl = byId("adminTicketListEmpty");
    var listEmptyTextEl = byId("adminTicketListEmptyText");

    var detailDialog = byId("adminTicketDetailDialog");
    var detailCloseBtn = byId("adminTicketDetailCloseBtn");
    var detailStatusBadge = byId("adminTicketDetailStatus");
    var detailTitleEl = byId("adminTicketDetailTitle");
    var detailDateEl = byId("adminTicketDetailDate");
    var detailStudentNoEl = byId("adminTicketDetailStudentNo");
    var detailEmailEl = byId("adminTicketDetailEmail");
    var detailTopicEl = byId("adminTicketDetailTopic");
    var detailStudentNameEl = byId("adminTicketDetailStudentName");
    var detailDescEl = byId("adminTicketDetailDesc");
    var detailAttachmentWrap = byId("adminTicketDetailAttachmentWrap");
    var detailImgEl = byId("adminTicketDetailImg");
    var detailAttachmentNameEl = byId("adminTicketDetailAttachmentName");
    var detailResolutionWrap = byId("adminTicketDetailResolutionWrap");
    var detailResolvedAtEl = byId("adminTicketDetailResolvedAt");
    var detailResolutionMsgEl = byId("adminTicketDetailResolutionMsg");
    var detailResolvedByEl = byId("adminTicketDetailResolvedBy");

    var resolveForm = byId("adminTicketResolveForm");
    var resolutionInput = byId("adminTicketResolutionInput");
    var resolutionError = byId("adminTicketResolutionError");
    var resolutionCounter = byId("adminTicketResolveCounter");
    var resolveBackBtn = byId("adminTicketResolveBackBtn");
    var resolveSubmitBtn = byId("adminTicketResolveSubmitBtn");
    var detailFooter = byId("adminTicketDetailFooter");
    var detailBackBtn = byId("adminTicketDetailBackBtn");

    var UI = window.AtaturkUI;
    var FB = window.AtaturkFirebase;
    var Auth = window.AtaturkAuth;
    var Core = window.AtaturkTicketsCore;
    var cfg = FB && FB.config ? FB.config : window.firebaseConfig;

    var state = {
      admin: null,
      tickets: [],
      byId: {},
      filter: "all",
      query: "",
      loading: false,
      resolving: false,
      activeDetailId: ""
    };

    function hasMembershipPermission() {
      return Boolean(
        state.admin &&
          state.admin.session &&
          String(state.admin.authority || "").trim() === "uyelik-yonetimi"
      );
    }

    function updateCounters() {
      var openCount = 0;
      var resolvedCount = 0;
      for (var i = 0; i < state.tickets.length; i++) {
        if (Core.isOpenStatus(state.tickets[i].status)) openCount += 1;
        else resolvedCount += 1;
      }

      if (barOpenEl) barOpenEl.textContent = "Açık: " + openCount;
      if (barResolvedEl) barResolvedEl.textContent = "Sonuçlandı: " + resolvedCount;
      if (barTotalBadge) barTotalBadge.textContent = String(state.tickets.length);

      if (countAllEl) countAllEl.textContent = String(state.tickets.length);
      if (countOpenEl) countOpenEl.textContent = String(openCount);
      if (countResolvedEl) countResolvedEl.textContent = String(resolvedCount);
    }

    function matchesQuery(ticket, q) {
      if (!q) return true;
      var haystack = toTurkishLower(
        [
          ticket.title,
          ticket.topic,
          ticket.studentNumber,
          ticket.email,
          ticket.studentName,
          ticket.description
        ]
          .filter(Boolean)
          .join(" ")
      );
      return haystack.indexOf(q) !== -1;
    }

    function buildAdminTicketItem(ticket) {
      var li = document.createElement("li");
      li.className = "ticket-item";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ticket-item-btn";
      btn.setAttribute("data-admin-ticket-id", ticket.id);

      var main = document.createElement("div");
      main.className = "ticket-item-main";

      var topRow = document.createElement("div");
      topRow.className = "ticket-item-top";

      var title = document.createElement("span");
      title.className = "ticket-item-title";
      title.textContent = ticket.title || "Destek Talebi";

      var isOpen = Core.isOpenStatus(ticket.status);
      var statusBadge = document.createElement("span");
      statusBadge.className =
        "ticket-status-badge " +
        (isOpen ? "ticket-status-badge--open" : "ticket-status-badge--resolved");
      statusBadge.textContent = Core.normalizeStatus(ticket.status);

      topRow.appendChild(title);
      topRow.appendChild(statusBadge);

      var studentLine = document.createElement("p");
      studentLine.className = "ticket-item-student";
      var studentParts = [];
      if (ticket.studentName) studentParts.push(ticket.studentName);
      if (ticket.studentNumber) studentParts.push("No: " + ticket.studentNumber);
      if (ticket.email) studentParts.push(ticket.email);
      studentLine.textContent = studentParts.join(" · ") || "Üye bilgisi yok";

      var meta = document.createElement("div");
      meta.className = "ticket-item-meta";

      var topicChip = document.createElement("span");
      topicChip.className = "ticket-topic-chip";
      topicChip.textContent = ticket.topic || "Genel";
      meta.appendChild(topicChip);

      var dateSpan = document.createElement("span");
      dateSpan.textContent = Core.formatDateTime(ticket.createdAt);
      meta.appendChild(dateSpan);

      if (ticket.attachmentUrl) {
        var attachFlag = document.createElement("span");
        attachFlag.className = "ticket-attach-flag";
        attachFlag.textContent = "Görsel ekli";
        meta.appendChild(attachFlag);
      }

      main.appendChild(topRow);
      main.appendChild(studentLine);
      main.appendChild(meta);
      btn.appendChild(main);
      li.appendChild(btn);
      return li;
    }

    function renderTicketList() {
      updateCounters();

      if (filterBar) {
        var pills = filterBar.querySelectorAll("[data-at-filter]");
        for (var i = 0; i < pills.length; i++) {
          var active = pills[i].getAttribute("data-at-filter") === state.filter;
          pills[i].classList.toggle("is-active", active);
          pills[i].setAttribute("aria-pressed", active ? "true" : "false");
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

      var q = toTurkishLower(state.query.trim());
      var filtered = state.tickets.filter(function (t) {
        if (state.filter !== "all" && Core.normalizeStatus(t.status) !== state.filter) {
          return false;
        }
        return matchesQuery(t, q);
      });

      if (filtered.length === 0) {
        if (listEmptyTextEl) {
          listEmptyTextEl.textContent =
            state.tickets.length === 0
              ? "Henüz sistemde kayıtlı bir destek talebi bulunmuyor."
              : "Arama veya filtre ölçütlerine uyan destek talebi bulunamadı.";
        }
        if (listEmptyEl) listEmptyEl.removeAttribute("hidden");
        return;
      }

      if (listEmptyEl) listEmptyEl.setAttribute("hidden", "hidden");
      var frag = document.createDocumentFragment();
      for (var j = 0; j < filtered.length; j++) {
        frag.appendChild(buildAdminTicketItem(filtered[j]));
      }
      listEl.appendChild(frag);
    }

    function populateDetailModal(ticket) {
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

      if (detailStudentNoEl) detailStudentNoEl.textContent = ticket.studentNumber || "—";
      if (detailEmailEl) detailEmailEl.textContent = ticket.email || "—";
      if (detailTopicEl) detailTopicEl.textContent = ticket.topic || "—";
      if (detailStudentNameEl) detailStudentNameEl.textContent = ticket.studentName || "—";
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

      if (isOpen) {
        if (detailResolutionWrap) detailResolutionWrap.setAttribute("hidden", "hidden");
        if (resolveForm) {
          resolveForm.removeAttribute("hidden");
          if (resolutionInput) resolutionInput.value = "";
          if (resolutionCounter) resolutionCounter.textContent = "0 / 1500";
          UI.clearFieldError(resolutionInput, resolutionError, false);
          UI.setButtonLoading(resolveSubmitBtn, false, "Sonuçlandırılıyor...", "Sonuçlandır");
        }
        if (detailFooter) detailFooter.setAttribute("hidden", "hidden");
      } else {
        if (resolveForm) resolveForm.setAttribute("hidden", "hidden");
        if (detailResolutionWrap) {
          if (detailResolutionMsgEl) {
            detailResolutionMsgEl.textContent =
              ticket.resolutionMessage || "Talep yetkili tarafından sonuçlandırıldı.";
          }
          if (detailResolvedAtEl) {
            detailResolvedAtEl.textContent = ticket.resolvedAt
              ? Core.formatDateTime(ticket.resolvedAt)
              : "";
          }
          if (detailResolvedByEl) {
            detailResolvedByEl.textContent = ticket.resolvedByName
              ? "Sonuçlandıran Yetkili: " + ticket.resolvedByName
              : "";
          }
          detailResolutionWrap.removeAttribute("hidden");
        }
        if (detailFooter) detailFooter.removeAttribute("hidden");
      }
    }

    function openDetailModal(ticketId) {
      var ticket = state.byId[ticketId];
      if (!ticket) return;
      populateDetailModal(ticket);
      closeDialog(listDialog);
      openDialog(detailDialog);
    }

    function refreshTickets(showSpinner) {
      if (!hasMembershipPermission()) return Promise.resolve([]);
      if (showSpinner) {
        state.loading = true;
        renderTicketList();
      }

      return Core.fetchAllTickets(cfg, Auth, state.admin.session)
        .then(function (list) {
          var map = {};
          for (var i = 0; i < list.length; i++) {
            map[list[i].id] = list[i];
          }
          state.tickets = list;
          state.byId = map;
          state.loading = false;
          renderTicketList();
          if (detailDialog && detailDialog.open && state.activeDetailId) {
            if (state.byId[state.activeDetailId]) {
              if (!Core.isOpenStatus(state.byId[state.activeDetailId].status)) {
                populateDetailModal(state.byId[state.activeDetailId]);
              }
            } else {
              closeDialog(detailDialog);
              state.activeDetailId = "";
            }
          }
          return list;
        })
        .catch(function (err) {
          state.loading = false;
          Auth.logTechnicalError("Yetkili Ticket Listesi", err);
          renderTicketList();
          return state.tickets;
        });
    }

    openBtn.addEventListener("click", function () {
      if (!hasMembershipPermission()) {
        if (state.admin && typeof state.admin.showToast === "function") {
          state.admin.showToast("Bu işlem için 'uyelik-yonetimi' yetkisi gereklidir.", "error");
        }
        return;
      }
      openDialog(listDialog);
      refreshTickets(state.tickets.length === 0);
    });

    if (listCloseBtn) {
      listCloseBtn.addEventListener("click", function () {
        closeDialog(listDialog);
      });
    }
    bindBackdropClose(listDialog);

    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        refreshTickets(true);
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.query = searchInput.value || "";
        renderTicketList();
      });
    }

    if (filterBar) {
      filterBar.addEventListener("click", function (e) {
        var btn = e.target && e.target.closest ? e.target.closest("[data-at-filter]") : null;
        if (!btn) return;
        state.filter = btn.getAttribute("data-at-filter") || "all";
        renderTicketList();
      });
    }

    if (listEl) {
      listEl.addEventListener("click", function (e) {
        var btn =
          e.target && e.target.closest ? e.target.closest("button[data-admin-ticket-id]") : null;
        if (!btn) return;
        openDetailModal(btn.getAttribute("data-admin-ticket-id"));
      });
    }

    function returnToList() {
      state.activeDetailId = "";
      closeDialog(detailDialog);
      openDialog(listDialog);
    }

    if (detailCloseBtn) {
      detailCloseBtn.addEventListener("click", function () {
        state.activeDetailId = "";
        closeDialog(detailDialog);
      });
    }
    if (resolveBackBtn) {
      resolveBackBtn.addEventListener("click", returnToList);
    }
    if (detailBackBtn) {
      detailBackBtn.addEventListener("click", returnToList);
    }
    bindBackdropClose(detailDialog, function () {
      state.activeDetailId = "";
    });
    if (detailDialog) {
      detailDialog.addEventListener("close", function () {
        state.activeDetailId = "";
      });
    }

    if (resolutionInput) {
      resolutionInput.addEventListener("input", function () {
        UI.clearFieldError(resolutionInput, resolutionError, false);
        if (resolutionCounter) {
          resolutionCounter.textContent = String(resolutionInput.value.length) + " / 1500";
        }
      });
    }

    if (resolveForm) {
      resolveForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!hasMembershipPermission() || !state.activeDetailId || state.resolving) return;

        var ticket = state.byId[state.activeDetailId];
        if (!ticket || !Core.isOpenStatus(ticket.status)) {
          state.admin.showToast("Bu ticket zaten sonuçlandırılmış.", "error");
          return;
        }

        var msgVal = String(resolutionInput ? resolutionInput.value : "").trim();
        if (!msgVal) {
          UI.setFieldError(
            resolutionInput,
            resolutionError,
            "Kullanıcıya iletilecek sonuçlandırma mesajını yazmalısınız."
          );
          if (resolutionInput) resolutionInput.focus();
          return;
        }
        if (msgVal.length < 5) {
          UI.setFieldError(
            resolutionInput,
            resolutionError,
            "Sonuçlandırma mesajı en az 5 karakter olmalıdır."
          );
          if (resolutionInput) resolutionInput.focus();
          return;
        }
        UI.clearFieldError(resolutionInput, resolutionError, true);

        state.resolving = true;
        UI.setButtonLoading(resolveSubmitBtn, true, "Sonuçlandırılıyor...", "Sonuçlandır");

        Core.resolveTicketEverywhere(cfg, Auth, state.admin.session, ticket.id, {
          resolutionMessage: msgVal,
          resolvedByUid: state.admin.adminUid,
          resolvedByName: state.admin.displayName || state.admin.email || "Yetkili"
        })
          .then(function (patch) {
            state.resolving = false;
            UI.setButtonLoading(resolveSubmitBtn, false, "Sonuçlandırılıyor...", "Sonuçlandır");

            ticket.status = Core.STATUS_RESOLVED;
            ticket.resolutionMessage = patch.resolutionMessage;
            ticket.resolvedAt = patch.resolvedAt;
            ticket.resolvedByUid = patch.resolvedByUid;
            ticket.resolvedByName = patch.resolvedByName;

            renderTicketList();
            populateDetailModal(ticket);
            state.admin.showToast(
              "Ticket sonuçlandırıldı ve kapanış mesajı kullanıcıya kaydedildi.",
              "success"
            );
          })
          .catch(function (err) {
            state.resolving = false;
            UI.setButtonLoading(resolveSubmitBtn, false, "Sonuçlandırılıyor...", "Sonuçlandır");
            if (err && err.code === "custom/ticket-already-resolved") {
              refreshTickets(false);
              state.admin.showToast("Bu ticket başka bir işlemle zaten sonuçlandırılmış.", "error");
              return;
            }
            if (err && err.code === "custom/ticket-not-found") {
              refreshTickets(false);
              closeDialog(detailDialog);
              state.admin.showToast("Ticket kullanıcı tarafından iptal edilmiş olabilir.", "error");
              return;
            }
            if (err && err.code === "custom/permission-denied") {
              Auth.logTechnicalError("Ticket Sonuçlandırma Yetki", err);
              state.admin.showToast(
                "Bu işlem şu anda gerçekleştirilemiyor. Lütfen tekrar giriş yapın veya sistem yöneticisine başvurun.",
                "error"
              );
              return;
            }
            Auth.logTechnicalError("Ticket Sonuçlandırma", err);
            state.admin.showToast("Ticket sonuçlandırılamadı. Lütfen tekrar deneyin.", "error");
          });
      });
    }

    window.AtaturkTicketsAdmin = {
      onAdminReady: function (adminCtx) {
        state.admin = adminCtx;
        if (hasMembershipPermission()) {
          refreshTickets(false);
        }
      },
      refresh: function () {
        return refreshTickets(false);
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAdminTickets);
  } else {
    initAdminTickets();
  }
})(window, document);
