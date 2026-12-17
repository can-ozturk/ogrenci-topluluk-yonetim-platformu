(function (window, document) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function byId(id) {
    return document.getElementById(id);
  }

  function getTodayIsoDate() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1);
    var d = String(now.getDate());
    if (m.length < 2) m = "0" + m;
    if (d.length < 2) d = "0" + d;
    return y + "-" + m + "-" + d;
  }

  function formatTurkishDate(isoDate) {
    if (!isoDate) return "—";
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(isoDate))) {
      var parts = String(isoDate).split("-");
      var dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      try {
        return dt.toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "long",
          year: "numeric"
        });
      } catch (e) {
        return isoDate;
      }
    }
    var ms = Date.parse(String(isoDate));
    if (!isNaN(ms)) {
      try {
        return new Date(ms).toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "long",
          year: "numeric"
        });
      } catch (e2) {
        return String(isoDate);
      }
    }
    return String(isoDate);
  }

  function generateAnnouncementId() {
    return (
      "ann_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 7)
    );
  }

  function strField(fields, key) {
    return fields && fields[key] && typeof fields[key].stringValue === "string"
      ? fields[key].stringValue
      : "";
  }

  function createActionIconSvg(kind) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    function add(tag, attrs) {
      var el = document.createElementNS(SVG_NS, tag);
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], attrs[keys[i]]);
      }
      svg.appendChild(el);
    }

    if (kind === "edit") {
      add("path", { d: "M12 20h9" });
      add("path", { d: "M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" });
    } else if (kind === "delete") {
      add("polyline", { points: "3 6 5 6 21 6" });
      add("path", { d: "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" });
      add("path", { d: "M10 11v6" });
      add("path", { d: "M14 11v6" });
      add("path", { d: "M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" });
    }

    return svg;
  }

  function saveAnnouncementEverywhere(cfg, Auth, session, itemObj) {
    var idKey = encodeURIComponent(itemObj.id);

    var rtdbOp = Auth.rtdbRequest(
      cfg,
      "PUT",
      "announcements/" + idKey,
      session.idToken,
      itemObj
    );

    var root = Auth.firestoreRoot(cfg);
    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      root +
      "/announcements?documentId=" +
      idKey +
      "&key=" +
      encodeURIComponent(cfg.apiKey);

    var fsBody = {
      fields: {
        id: { stringValue: itemObj.id },
        title: { stringValue: itemObj.title },
        description: { stringValue: itemObj.description },
        content: { stringValue: itemObj.content },
        creatorName: { stringValue: itemObj.creatorName },
        announcementDate: { stringValue: itemObj.announcementDate },
        createdByUid: { stringValue: itemObj.createdByUid || "" },
        createdAt: { timestampValue: itemObj.createdAt }
      }
    };

    var fsOp = window
      .fetch(fsUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.idToken
        },
        body: JSON.stringify(fsBody)
      })
      .catch(function () {});

    return Promise.all([rtdbOp, fsOp]);
  }

  function updateAnnouncementEverywhere(cfg, Auth, session, announcementId, patchObj) {
    var idKey = encodeURIComponent(announcementId);

    var rtdbOp = Auth.rtdbRequest(
      cfg,
      "PATCH",
      "announcements/" + idKey,
      session.idToken,
      patchObj
    );

    var root = Auth.firestoreRoot(cfg);
    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      root +
      "/announcements/" +
      idKey +
      "?updateMask.fieldPaths=title&updateMask.fieldPaths=description&updateMask.fieldPaths=content&updateMask.fieldPaths=creatorName&updateMask.fieldPaths=announcementDate&updateMask.fieldPaths=updatedAt&key=" +
      encodeURIComponent(cfg.apiKey);

    var fsBody = {
      fields: {
        title: { stringValue: patchObj.title },
        description: { stringValue: patchObj.description },
        content: { stringValue: patchObj.content },
        creatorName: { stringValue: patchObj.creatorName },
        announcementDate: { stringValue: patchObj.announcementDate },
        updatedAt: { timestampValue: patchObj.updatedAt }
      }
    };

    var fsOp = window
      .fetch(fsUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.idToken
        },
        body: JSON.stringify(fsBody)
      })
      .catch(function () {});

    return Promise.all([rtdbOp, fsOp]);
  }

  function deleteAnnouncementEverywhere(cfg, Auth, session, announcementId) {
    var idKey = encodeURIComponent(announcementId);
    var rtdbOp = Auth.rtdbRequest(
      cfg,
      "DELETE",
      "announcements/" + idKey,
      session.idToken
    );

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/announcements/" +
      idKey +
      "?key=" +
      encodeURIComponent(cfg.apiKey);

    var fsOp = window
      .fetch(fsUrl, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + session.idToken }
      })
      .catch(function () {});

    return Promise.all([rtdbOp, fsOp]);
  }

  function fetchAnnouncementsCombined(cfg, Auth, session) {
    var rtdbPromise = Auth.rtdbRequest(cfg, "GET", "announcements", session.idToken).catch(
      function () {
        return null;
      }
    );

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/announcements?pageSize=200&key=" +
      encodeURIComponent(cfg.apiKey);

    var fsPromise = window
      .fetch(fsUrl, { headers: { Authorization: "Bearer " + session.idToken } })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .catch(function () {
        return null;
      });

    return Promise.all([rtdbPromise, fsPromise]).then(function (results) {
      var rtdbData = results[0];
      var fsData = results[1];
      var byIdMap = {};

      var fsDocs = (fsData && fsData.documents) || [];
      for (var i = 0; i < fsDocs.length; i++) {
        var doc = fsDocs[i];
        var parts = String(doc.name || "").split("/");
        var aid = parts[parts.length - 1];
        var f = doc.fields || {};
        var bodyText = strField(f, "description") || strField(f, "content");
        byIdMap[aid] = {
          id: aid,
          title: strField(f, "title"),
          description: bodyText,
          content: bodyText,
          creatorName: strField(f, "creatorName"),
          announcementDate: strField(f, "announcementDate"),
          createdByUid: strField(f, "createdByUid"),
          createdAt:
            (f.createdAt && (f.createdAt.timestampValue || f.createdAt.stringValue)) ||
            doc.createTime ||
            ""
        };
      }

      if (rtdbData && typeof rtdbData === "object") {
        var keys = Object.keys(rtdbData);
        for (var j = 0; j < keys.length; j++) {
          var key = keys[j];
          var item = rtdbData[key];
          if (!item || typeof item !== "object") continue;
          var prev = byIdMap[key] || {};
          var descVal = item.description || item.content || prev.description || "";
          byIdMap[key] = {
            id: key,
            title: item.title || prev.title || "",
            description: descVal,
            content: descVal,
            creatorName: item.creatorName || prev.creatorName || "",
            announcementDate: item.announcementDate || prev.announcementDate || "",
            createdByUid: item.createdByUid || prev.createdByUid || "",
            createdAt: item.createdAt || prev.createdAt || ""
          };
        }
      }

      var list = [];
      var allIds = Object.keys(byIdMap);
      for (var k = 0; k < allIds.length; k++) {
        list.push(byIdMap[allIds[k]]);
      }

      list.sort(function (a, b) {
        var ta = Date.parse(String(a.createdAt || "")) || 0;
        var tb = Date.parse(String(b.createdAt || "")) || 0;
        return tb - ta;
      });

      return list;
    });
  }

  function buildAnnouncementCard(item) {
    var article = document.createElement("article");
    article.className = "announcement-admin-card";
    article.setAttribute("data-announcement-id", item.id);

    var head = document.createElement("div");
    head.className = "announcement-admin-card-head";

    var dateBadge = document.createElement("span");
    dateBadge.className = "announcement-card-date-badge";
    dateBadge.textContent = formatTurkishDate(item.announcementDate || item.createdAt);

    var actions = document.createElement("div");
    actions.className = "announcement-card-actions";

    var editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "event-action-icon event-edit-trigger";
    editBtn.setAttribute("data-announcement-action", "edit");
    editBtn.setAttribute("data-announcement-id", item.id);
    editBtn.setAttribute("data-tooltip", "Düzenle");
    editBtn.title = "Duyuruyu Düzenle";
    editBtn.setAttribute(
      "aria-label",
      (item.title || "Duyuru") + " duyurusunu düzenle"
    );
    editBtn.appendChild(createActionIconSvg("edit"));

    var delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "event-action-icon event-delete-trigger";
    delBtn.setAttribute("data-announcement-action", "delete");
    delBtn.setAttribute("data-announcement-id", item.id);
    delBtn.setAttribute("data-tooltip", "Sil");
    delBtn.title = "Duyuruyu Sil";
    delBtn.setAttribute(
      "aria-label",
      (item.title || "Duyuru") + " duyurusunu sil"
    );
    delBtn.appendChild(createActionIconSvg("delete"));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    head.appendChild(dateBadge);
    head.appendChild(actions);

    var title = document.createElement("h3");
    title.className = "event-card-title";
    title.textContent = item.title || "İsimsiz Duyuru";

    var desc = document.createElement("p");
    desc.className = "announcement-admin-desc";
    desc.textContent = item.description || item.content || "";

    var footer = document.createElement("footer");
    footer.className = "announcement-admin-footer";

    var creator = document.createElement("p");
    creator.className = "event-card-creator";
    creator.textContent =
      "Duyuruyu Oluşturan: " + (item.creatorName || "Topluluk Yönetimi");

    footer.appendChild(creator);

    article.appendChild(head);
    article.appendChild(title);
    article.appendChild(desc);
    article.appendChild(footer);
    return article;
  }

  function initAdminAnnouncementsModule() {
    var form = byId("announcementCreateForm");
    var feedListEl = byId("announcementFeedList");
    if (!form || !feedListEl) return;

    var titleInput = byId("announcementTitle");
    var titleError = byId("announcementTitleError");
    var creatorInput = byId("announcementCreatorName");
    var creatorError = byId("announcementCreatorNameError");
    var dateInput = byId("announcementDate");
    var dateError = byId("announcementDateError");
    var descInput = byId("announcementDescription");
    var descError = byId("announcementDescriptionError");
    var submitBtn = byId("announcementSubmitBtn");
    var cancelEditBtn = byId("announcementCancelEditBtn");
    var createHeadingEl = byId("announcementsCreateHeading");
    var createCardEl = form.closest ? form.closest(".announcement-create-card") : null;

    var loadingEl = byId("announcementLoading");
    var emptyEl = byId("announcementEmpty");
    var emptyTextEl = byId("announcementEmptyText");
    var metaEl = byId("announcementsAdminMeta");
    var navCountEl = byId("navAnnouncementsCount");

    var UI = window.AtaturkUI;
    var FB = window.AtaturkFirebase;
    var Auth = window.AtaturkAuth;
    var cfg = FB && FB.config ? FB.config : window.firebaseConfig;

    var state = {
      adminCtx: null,
      items: [],
      byId: {},
      editingId: "",
      busyIds: {}
    };

    function notify(text, kind) {
      if (state.adminCtx && typeof state.adminCtx.showToast === "function") {
        state.adminCtx.showToast(text, kind);
      }
    }

    function syncDateMin() {
      if (!dateInput) return;
      dateInput.setAttribute("min", getTodayIsoDate());
    }

    function openNativeDatePicker() {
      if (!dateInput) return;
      syncDateMin();
      if (typeof dateInput.showPicker === "function") {
        try {
          dateInput.showPicker();
        } catch (e) {}
      }
    }

    if (dateInput) {
      syncDateMin();

      dateInput.addEventListener("keydown", function (e) {
        var key = e.key || "";
        if (key === "Tab" || key === "Shift" || key === "Escape") return;
        e.preventDefault();
        if (key === "Enter" || key === " ") {
          openNativeDatePicker();
        }
      });

      dateInput.addEventListener("paste", function (e) {
        e.preventDefault();
      });

      dateInput.addEventListener("drop", function (e) {
        e.preventDefault();
      });

      dateInput.addEventListener("click", openNativeDatePicker);
      dateInput.addEventListener("focus", openNativeDatePicker);

      dateInput.addEventListener("change", function () {
        UI.clearFieldError(dateInput, dateError, false);
        var val = dateInput.value;
        if (val && val < getTodayIsoDate()) {
          dateInput.value = "";
          UI.setFieldError(
            dateInput,
            dateError,
            "Geçmiş bir tarih seçilemez. Lütfen bugünü veya ileri bir tarihi seçin."
          );
        } else if (val) {
          UI.clearFieldError(dateInput, dateError, true);
        }
      });
    }

    [
      [titleInput, titleError],
      [creatorInput, creatorError],
      [descInput, descError]
    ].forEach(function (pair) {
      if (!pair[0]) return;
      pair[0].addEventListener("input", function () {
        UI.clearFieldError(pair[0], pair[1], false);
      });
    });

    function updateNavCount() {
      if (!navCountEl) return;
      if (state.items.length > 0) {
        navCountEl.textContent = String(state.items.length);
        navCountEl.removeAttribute("hidden");
      } else {
        navCountEl.setAttribute("hidden", "hidden");
      }
    }

    function renderFeed() {
      feedListEl.textContent = "";
      var frag = document.createDocumentFragment();
      for (var i = 0; i < state.items.length; i++) {
        frag.appendChild(buildAnnouncementCard(state.items[i]));
      }
      feedListEl.appendChild(frag);
      updateNavCount();

      if (metaEl) {
        metaEl.textContent =
          state.items.length > 0
            ? "Toplam " +
              state.items.length +
              " duyuru yayınlandı. Kart üzerindeki yuvarlak butonlarla düzenleyebilir veya silebilirsiniz."
            : "Yayınlanan duyuruları kart üzerindeki yuvarlak butonlarla düzenleyebilir veya silebilirsiniz.";
      }

      if (emptyEl && emptyTextEl) {
        if (state.items.length === 0) {
          emptyTextEl.textContent = "Henüz yayınlanmış bir duyuru bulunmuyor.";
          emptyEl.removeAttribute("hidden");
        } else {
          emptyEl.setAttribute("hidden", "hidden");
        }
      }
    }

    function resetFormToCreateMode() {
      state.editingId = "";
      form.reset();
      syncDateMin();
      if (dateInput) dateInput.value = getTodayIsoDate();
      UI.clearFieldError(titleInput, titleError, false);
      UI.clearFieldError(creatorInput, creatorError, false);
      UI.clearFieldError(dateInput, dateError, false);
      UI.clearFieldError(descInput, descError, false);

      if (createHeadingEl) createHeadingEl.textContent = "Yeni Duyuru Oluştur";
      if (createCardEl) createCardEl.classList.remove("is-editing");
      if (cancelEditBtn) cancelEditBtn.setAttribute("hidden", "hidden");
      UI.setButtonLoading(submitBtn, false, "Duyuru yayınlanıyor...", "Duyuru Oluştur");

      if (
        creatorInput &&
        state.adminCtx &&
        state.adminCtx.displayName &&
        state.adminCtx.displayName.indexOf("@") === -1
      ) {
        creatorInput.value = state.adminCtx.displayName;
      }
    }

    function enterEditMode(announcementId) {
      var item = state.byId[announcementId];
      if (!item) return;

      state.editingId = item.id;
      UI.clearFieldError(titleInput, titleError, false);
      UI.clearFieldError(creatorInput, creatorError, false);
      UI.clearFieldError(dateInput, dateError, false);
      UI.clearFieldError(descInput, descError, false);

      if (titleInput) titleInput.value = item.title || "";
      if (creatorInput) creatorInput.value = item.creatorName || "";
      if (dateInput) {
        syncDateMin();
        dateInput.value = item.announcementDate || getTodayIsoDate();
      }
      if (descInput) descInput.value = item.description || item.content || "";

      if (createHeadingEl) createHeadingEl.textContent = "Duyuruyu Düzenle";
      if (createCardEl) createCardEl.classList.add("is-editing");
      if (cancelEditBtn) cancelEditBtn.removeAttribute("hidden");
      UI.setButtonLoading(
        submitBtn,
        false,
        "Değişiklikler kaydediliyor...",
        "Değişiklikleri Kaydet"
      );

      if (createCardEl && typeof createCardEl.scrollIntoView === "function") {
        createCardEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (titleInput) titleInput.focus();
    }

    if (cancelEditBtn) {
      cancelEditBtn.addEventListener("click", resetFormToCreateMode);
    }

    function handleDeleteAnnouncement(announcementId) {
      var item = state.byId[announcementId];
      if (!item || state.busyIds[announcementId] || !state.adminCtx || !state.adminCtx.session) {
        return;
      }

      var confirmFn =
        typeof state.adminCtx.confirmAction === "function"
          ? state.adminCtx.confirmAction
          : function (opts) {
              return Promise.resolve(window.confirm(opts.title + "\n\n" + opts.message));
            };

      confirmFn({
        title: "Duyuruyu Kalıcı Olarak Sil",
        message:
          "“" +
          (item.title || "Duyuru") +
          "” duyurusu kalıcı olarak silinecektir. Devam etmek istiyor musunuz?",
        confirmLabel: "Duyuruyu Sil",
        tone: "danger"
      }).then(function (ok) {
        if (!ok) return;
        state.busyIds[announcementId] = true;

        deleteAnnouncementEverywhere(cfg, Auth, state.adminCtx.session, announcementId)
          .then(function () {
            delete state.busyIds[announcementId];
            delete state.byId[announcementId];
            state.items = state.items.filter(function (x) {
              return x.id !== announcementId;
            });
            if (state.editingId === announcementId) {
              resetFormToCreateMode();
            }
            renderFeed();
            notify("“" + (item.title || "Duyuru") + "” duyurusu silindi.", "success");
          })
          .catch(function (err) {
            delete state.busyIds[announcementId];
            Auth.logTechnicalError("Duyuru Silme", err);
            notify("Duyuru silinemedi. Lütfen tekrar deneyin.", "error");
          });
      });
    }

    feedListEl.addEventListener("click", function (e) {
      var target = e.target;
      if (!target || !target.closest) return;

      var editTrigger = target.closest('[data-announcement-action="edit"]');
      if (editTrigger) {
        enterEditMode(editTrigger.getAttribute("data-announcement-id"));
        return;
      }

      var deleteTrigger = target.closest('[data-announcement-action="delete"]');
      if (deleteTrigger) {
        handleDeleteAnnouncement(deleteTrigger.getAttribute("data-announcement-id"));
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!state.adminCtx || !state.adminCtx.session) return;

      syncDateMin();
      var todayIso = getTodayIsoDate();
      var isEditing = Boolean(state.editingId && state.byId[state.editingId]);
      var existing = isEditing ? state.byId[state.editingId] : null;

      var titleVal = titleInput ? titleInput.value.replace(/\s+/g, " ").trim() : "";
      var creatorVal = creatorInput ? creatorInput.value.replace(/\s+/g, " ").trim() : "";
      var dateVal = dateInput ? dateInput.value.trim() : "";
      var descVal = descInput ? descInput.value.trim() : "";

      var firstInvalid = null;

      if (!titleVal || titleVal.length < 3) {
        UI.setFieldError(titleInput, titleError, "Duyuru başlığı en az 3 karakter olmalıdır.");
        if (!firstInvalid) firstInvalid = titleInput;
      } else {
        UI.clearFieldError(titleInput, titleError, true);
      }

      if (!creatorVal || creatorVal.length < 3) {
        UI.setFieldError(
          creatorInput,
          creatorError,
          "Duyuruyu oluşturan kişinin adı ve soyadı zorunludur."
        );
        if (!firstInvalid) firstInvalid = creatorInput;
      } else {
        UI.clearFieldError(creatorInput, creatorError, true);
      }

      var isUnchangedPastDate =
        isEditing && existing && dateVal === existing.announcementDate;
      if (!dateVal) {
        UI.setFieldError(dateInput, dateError, "Lütfen takvimden bir duyuru tarihi seçin.");
        if (!firstInvalid) firstInvalid = dateInput;
      } else if (
        !/^\d{4}-\d{2}-\d{2}$/.test(dateVal) ||
        (dateVal < todayIso && !isUnchangedPastDate)
      ) {
        UI.setFieldError(
          dateInput,
          dateError,
          "Geçmiş bir tarih seçilemez. Lütfen bugünü veya ileri bir tarihi seçin."
        );
        if (!firstInvalid) firstInvalid = dateInput;
      } else {
        UI.clearFieldError(dateInput, dateError, true);
      }

      if (!descVal || descVal.length < 10) {
        UI.setFieldError(
          descInput,
          descError,
          "Duyuru açıklaması en az 10 karakter olmalıdır."
        );
        if (!firstInvalid) firstInvalid = descInput;
      } else {
        UI.clearFieldError(descInput, descError, true);
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (isEditing && existing) {
        UI.setButtonLoading(
          submitBtn,
          true,
          "Değişiklikler kaydediliyor...",
          "Değişiklikleri Kaydet"
        );

        var patchObj = {
          title: titleVal,
          description: descVal,
          content: descVal,
          creatorName: creatorVal,
          announcementDate: dateVal,
          updatedAt: new Date().toISOString()
        };

        updateAnnouncementEverywhere(cfg, Auth, state.adminCtx.session, existing.id, patchObj)
          .then(function () {
            existing.title = patchObj.title;
            existing.description = patchObj.description;
            existing.content = patchObj.content;
            existing.creatorName = patchObj.creatorName;
            existing.announcementDate = patchObj.announcementDate;
            existing.updatedAt = patchObj.updatedAt;

            resetFormToCreateMode();
            renderFeed();
            notify("“" + existing.title + "” duyurusu güncellendi.", "success");
          })
          .catch(function (err) {
            UI.setButtonLoading(
              submitBtn,
              false,
              "Değişiklikler kaydediliyor...",
              "Değişiklikleri Kaydet"
            );
            Auth.logTechnicalError("Duyuru Güncelleme", err);
            notify("Duyuru güncellenemedi. Lütfen tekrar deneyin.", "error");
          });
        return;
      }

      UI.setButtonLoading(submitBtn, true, "Duyuru yayınlanıyor...", "Duyuru Oluştur");

      var newItem = {
        id: generateAnnouncementId(),
        title: titleVal,
        description: descVal,
        content: descVal,
        creatorName: creatorVal,
        announcementDate: dateVal,
        createdByUid: state.adminCtx.adminUid,
        createdAt: new Date().toISOString()
      };

      saveAnnouncementEverywhere(cfg, Auth, state.adminCtx.session, newItem)
        .then(function () {
          resetFormToCreateMode();
          state.items.unshift(newItem);
          state.byId[newItem.id] = newItem;
          renderFeed();
          notify("“" + newItem.title + "” duyurusu başarıyla yayınlandı.", "success");
        })
        .catch(function (err) {
          UI.setButtonLoading(submitBtn, false, "Duyuru yayınlanıyor...", "Duyuru Oluştur");
          Auth.logTechnicalError("Duyuru Oluşturma", err);
          notify("Duyuru kaydedilemedi. Lütfen tekrar deneyin.", "error");
        });
    });

    function refreshAnnouncements() {
      if (!state.adminCtx || !state.adminCtx.session) return Promise.resolve();
      if (
        typeof state.adminCtx.canAccessAnnouncementsModule === "function" &&
        !state.adminCtx.canAccessAnnouncementsModule(state.adminCtx.adminRole)
      ) {
        return Promise.resolve();
      }

      return fetchAnnouncementsCombined(cfg, Auth, state.adminCtx.session)
        .then(function (list) {
          var map = {};
          for (var i = 0; i < list.length; i++) {
            map[list[i].id] = list[i];
          }
          state.items = list;
          state.byId = map;
          if (loadingEl) loadingEl.setAttribute("hidden", "hidden");
          renderFeed();
        })
        .catch(function (err) {
          if (loadingEl) loadingEl.setAttribute("hidden", "hidden");
          Auth.logTechnicalError("Duyuru Listesi", err);
          notify("Duyuru listesi yüklenemedi.", "error");
        });
    }

    function onAdminReady(adminCtx) {
      state.adminCtx = adminCtx;
      if (dateInput && !dateInput.value) {
        dateInput.value = getTodayIsoDate();
      }
      if (
        creatorInput &&
        !creatorInput.value &&
        adminCtx &&
        adminCtx.displayName &&
        adminCtx.displayName.indexOf("@") === -1
      ) {
        creatorInput.value = adminCtx.displayName;
      }
      refreshAnnouncements();
    }

    window.AtaturkAnnouncements = {
      onAdminReady: onAdminReady,
      refresh: refreshAnnouncements
    };

    if (
      window.AtaturkAdmin &&
      typeof window.AtaturkAdmin.canAccessAnnouncementsModule === "function" &&
      window.AtaturkAdmin.canAccessAnnouncementsModule(window.AtaturkAdmin.adminRole)
    ) {
      onAdminReady(window.AtaturkAdmin);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAdminAnnouncementsModule);
  } else {
    initAdminAnnouncementsModule();
  }
})(window, document);
