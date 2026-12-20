(function (window, document) {
  "use strict";

  var STATUS_OPEN = "Açık";
  var STATUS_RESOLVED = "Sonuçlandı";
  var MAX_ACTIVE_TICKETS = 3;
  var CUSTOM_TOPIC_VALUE = "__custom__";

  var MAX_RAW_IMAGE_BYTES = 5 * 1024 * 1024;
  var MAX_IMAGE_WIDTH = 1200;
  var JPEG_QUALITY = 0.8;
  var MAX_ENCODED_IMAGE_CHARS = 700000;

  var ALLOWED_IMAGE_MIME = {
    "image/jpeg": true,
    "image/png": true,
    "image/webp": true,
    "image/gif": true
  };

  var ALLOWED_IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif)$/i;
  var SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

  var PRESET_TOPICS = [
    "Hesap Kapatma",
    "Üyelik ve Profil Bilgisi Güncelleme",
    "Giriş ve Hesap Erişim Sorunu",
    "Etkinlik ve Katılım Sorunu",
    "Duyuru ve Bilgilendirme Talebi",
    "Teknik Hata Bildirimi"
  ];

  function normalizeStatus(rawStatus) {
    return String(rawStatus || "").trim() === STATUS_RESOLVED
      ? STATUS_RESOLVED
      : STATUS_OPEN;
  }

  function isOpenStatus(rawStatus) {
    return normalizeStatus(rawStatus) === STATUS_OPEN;
  }

  function isSafeImageUrl(url) {
    var val = String(url || "").trim();
    if (!val) return false;
    if (SAFE_DATA_IMAGE_RE.test(val)) return true;
    return /^https:\/\/[^\s"'<>]+$/i.test(val);
  }

  function generateTicketId() {
    return (
      "tkt_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 7)
    );
  }

  function formatDateTime(isoTs) {
    if (!isoTs) return "—";
    var ms = Date.parse(String(isoTs));
    if (isNaN(ms)) return "—";
    try {
      return new Date(ms).toLocaleDateString("tr-TR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (e) {
      return String(isoTs).slice(0, 16).replace("T", " ");
    }
  }

  function strField(fields, key) {
    return fields && fields[key] && typeof fields[key].stringValue === "string"
      ? fields[key].stringValue
      : "";
  }

  function tsField(fields, key) {
    if (!fields || !fields[key]) return "";
    if (fields[key].timestampValue) return String(fields[key].timestampValue);
    if (fields[key].stringValue) return String(fields[key].stringValue);
    return "";
  }

  function sanitizeFileName(name) {
    return String(name || "")
      .replace(/[^\w.\-ÇĞİÖŞÜçğıöşü ]+/g, "_")
      .trim()
      .slice(0, 80);
  }

  function validateImageFileBasic(file) {
    if (!file) return "";
    var mime = String(file.type || "").toLowerCase();
    var name = String(file.name || "");

    if (!ALLOWED_IMAGE_MIME[mime] || !ALLOWED_IMAGE_EXT_RE.test(name)) {
      return "Yalnızca görsel dosyaları (JPG, PNG, WebP veya GIF) yükleyebilirsiniz.";
    }
    if (file.size > MAX_RAW_IMAGE_BYTES) {
      return "Görsel boyutu en fazla 5 MB olabilir.";
    }
    if (file.size === 0) {
      return "Seçilen görsel dosyası boş görünüyor.";
    }
    return "";
  }

  function validateAndCompressImageFile(file) {
    var basicErr = validateImageFileBasic(file);
    if (basicErr) {
      return Promise.reject(new Error(basicErr));
    }

    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () {
        reject(new Error("Görsel dosyası okunamadı. Lütfen başka bir görsel seçin."));
      };
      reader.onload = function () {
        var rawDataUrl = String(reader.result || "");
        if (!SAFE_DATA_IMAGE_RE.test(rawDataUrl)) {
          reject(new Error("Geçersiz görsel formatı. Yalnızca JPG, PNG, WebP veya GIF kabul edilir."));
          return;
        }

        var img = new Image();
        img.onerror = function () {
          reject(new Error("Seçilen dosya geçerli bir görsel olarak açılamadı."));
        };
        img.onload = function () {
          try {
            var w = img.naturalWidth || img.width;
            var h = img.naturalHeight || img.height;
            if (!w || !h) {
              reject(new Error("Seçilen dosya geçerli bir görsel değil."));
              return;
            }

            if (w > MAX_IMAGE_WIDTH) {
              h = Math.max(1, Math.round((h * MAX_IMAGE_WIDTH) / w));
              w = MAX_IMAGE_WIDTH;
            }

            var canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            var ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, w, h);

            var dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
            if (dataUrl.length > MAX_ENCODED_IMAGE_CHARS) {
              var scale = Math.sqrt(MAX_ENCODED_IMAGE_CHARS / dataUrl.length) * 0.92;
              canvas.width = Math.max(1, Math.round(w * scale));
              canvas.height = Math.max(1, Math.round(h * scale));
              ctx = canvas.getContext("2d");
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              dataUrl = canvas.toDataURL("image/jpeg", 0.72);
            }

            if (!SAFE_DATA_IMAGE_RE.test(dataUrl) || dataUrl.length > 900000) {
              reject(new Error("Görsel sıkıştırıldıktan sonra bile çok büyük. Daha küçük bir görsel seçin."));
              return;
            }

            resolve({
              dataUrl: dataUrl,
              fileName: sanitizeFileName(file.name)
            });
          } catch (err) {
            reject(new Error("Görsel işlenemedi. Lütfen JPG veya PNG formatında tekrar deneyin."));
          }
        };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function normalizeTicketRecord(id, raw, fallback) {
    var src = raw && typeof raw === "object" ? raw : {};
    var prev = fallback && typeof fallback === "object" ? fallback : {};
    var srcResolved = normalizeStatus(src.status) === STATUS_RESOLVED && Boolean(src.status);
    var prevResolved = normalizeStatus(prev.status) === STATUS_RESOLVED && Boolean(prev.status);
    var statusVal = srcResolved || prevResolved ? STATUS_RESOLVED : STATUS_OPEN;
    var resolvedHolder = srcResolved ? src : prevResolved ? prev : src;
    var attachmentRaw = src.attachmentUrl || prev.attachmentUrl || "";

    return {
      id: String(src.id || prev.id || id || ""),
      uid: String(src.uid || prev.uid || ""),
      studentName: String(src.studentName || prev.studentName || ""),
      studentNumber: String(src.studentNumber || prev.studentNumber || ""),
      email: String(src.email || prev.email || ""),
      title: String(src.title || prev.title || ""),
      topic: String(src.topic || prev.topic || ""),
      topicType: String(src.topicType || prev.topicType || "preset"),
      description: String(src.description || prev.description || ""),
      attachmentUrl: isSafeImageUrl(attachmentRaw) ? attachmentRaw : "",
      attachmentName: String(src.attachmentName || prev.attachmentName || ""),
      status: statusVal,
      createdAt: String(src.createdAt || prev.createdAt || ""),
      resolvedAt:
        statusVal === STATUS_RESOLVED
          ? String(resolvedHolder.resolvedAt || src.resolvedAt || prev.resolvedAt || "")
          : "",
      resolutionMessage:
        statusVal === STATUS_RESOLVED
          ? String(
              resolvedHolder.resolutionMessage ||
                src.resolutionMessage ||
                prev.resolutionMessage ||
                ""
            )
          : "",
      resolvedByUid:
        statusVal === STATUS_RESOLVED
          ? String(resolvedHolder.resolvedByUid || src.resolvedByUid || prev.resolvedByUid || "")
          : "",
      resolvedByName:
        statusVal === STATUS_RESOLVED
          ? String(resolvedHolder.resolvedByName || src.resolvedByName || prev.resolvedByName || "")
          : ""
    };
  }

  function parseFirestoreTicketDoc(doc) {
    if (!doc || !doc.fields) return null;
    var parts = String(doc.name || "").split("/");
    var id = parts[parts.length - 1];
    var f = doc.fields;
    return normalizeTicketRecord(id, {
      id: strField(f, "id") || id,
      uid: strField(f, "uid"),
      studentName: strField(f, "studentName"),
      studentNumber: strField(f, "studentNumber"),
      email: strField(f, "email"),
      title: strField(f, "title"),
      topic: strField(f, "topic"),
      topicType: strField(f, "topicType"),
      description: strField(f, "description"),
      attachmentUrl: strField(f, "attachmentUrl"),
      attachmentName: strField(f, "attachmentName"),
      status: strField(f, "status") || STATUS_OPEN,
      createdAt: tsField(f, "createdAt") || doc.createTime || "",
      resolvedAt: tsField(f, "resolvedAt"),
      resolutionMessage: strField(f, "resolutionMessage"),
      resolvedByUid: strField(f, "resolvedByUid"),
      resolvedByName: strField(f, "resolvedByName")
    });
  }

  function mergeAndSortTickets(rtdbMap, fsList, filterUid) {
    var byId = {};

    if (Array.isArray(fsList)) {
      for (var i = 0; i < fsList.length; i++) {
        var docItem = fsList[i];
        if (!docItem || !docItem.id) continue;
        if (filterUid && docItem.uid !== filterUid) continue;
        byId[docItem.id] = docItem;
      }
    }

    if (rtdbMap && typeof rtdbMap === "object") {
      var keys = Object.keys(rtdbMap);
      for (var j = 0; j < keys.length; j++) {
        var k = keys[j];
        var item = rtdbMap[k];
        if (!item || typeof item !== "object") continue;
        var merged = normalizeTicketRecord(k, item, byId[k]);
        if (filterUid && merged.uid !== filterUid) continue;
        byId[k] = merged;
      }
    }

    var list = [];
    var allKeys = Object.keys(byId);
    for (var n = 0; n < allKeys.length; n++) {
      list.push(byId[allKeys[n]]);
    }

    list.sort(function (a, b) {
      var ta = Date.parse(String(a.createdAt || "")) || 0;
      var tb = Date.parse(String(b.createdAt || "")) || 0;
      return tb - ta;
    });

    return list;
  }

  function fetchFirestoreAllTickets(cfg, Auth, session) {
    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/tickets?pageSize=300&key=" +
      encodeURIComponent(cfg.apiKey);

    return window
      .fetch(fsUrl, { headers: { Authorization: "Bearer " + session.idToken } })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        var docs = (data && data.documents) || [];
        var out = [];
        for (var i = 0; i < docs.length; i++) {
          var parsed = parseFirestoreTicketDoc(docs[i]);
          if (parsed) out.push(parsed);
        }
        return out;
      })
      .catch(function () {
        return [];
      });
  }

  function fetchFirestoreUserTickets(cfg, Auth, session, uid) {
    var queryUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      ":runQuery?key=" +
      encodeURIComponent(cfg.apiKey);

    var body = {
      structuredQuery: {
        from: [{ collectionId: "tickets" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "uid" },
            op: "EQUAL",
            value: { stringValue: uid }
          }
        }
      }
    };

    return window
      .fetch(queryUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.idToken
        },
        body: JSON.stringify(body)
      })
      .then(function (res) {
        if (!res.ok) return null;
        return res.json();
      })
      .then(function (rows) {
        if (!Array.isArray(rows)) {
          return fetchFirestoreAllTickets(cfg, Auth, session);
        }
        var out = [];
        for (var i = 0; i < rows.length; i++) {
          if (rows[i] && rows[i].document) {
            var parsed = parseFirestoreTicketDoc(rows[i].document);
            if (parsed && parsed.uid === uid) out.push(parsed);
          }
        }
        return out;
      })
      .catch(function () {
        return fetchFirestoreAllTickets(cfg, Auth, session);
      });
  }

  function ensureFreshSession(Auth, session) {
    var FB = window.AtaturkFirebase;
    var auth = FB && typeof FB.getAuth === "function" ? FB.getAuth() : null;
    var sdkUser = auth && !FB.isFileProtocol ? auth.currentUser : null;
    if (!sdkUser || typeof sdkUser.getIdToken !== "function") {
      return Promise.resolve(session);
    }
    return sdkUser
      .getIdToken()
      .then(function (token) {
        if (token && session) {
          session.idToken = token;
          if (Auth && typeof Auth.saveAuthSession === "function") {
            Auth.saveAuthSession(session);
          }
        }
        return session;
      })
      .catch(function () {
        return session;
      });
  }

  function wrapRtdbWrite(promise) {
    return promise
      .then(function (data) {
        return { ok: true, status: 200, data: data };
      })
      .catch(function (err) {
        return {
          ok: false,
          status: (err && err.status) || 0,
          err: err
        };
      });
  }

  function wrapFirestoreWrite(fetchPromise) {
    return fetchPromise
      .then(function (res) {
        if (res.ok) return { ok: true, status: res.status };
        return res
          .json()
          .catch(function () {
            return null;
          })
          .then(function (body) {
            var msg =
              body && body.error && body.error.message ? String(body.error.message) : "";
            return {
              ok: false,
              status: res.status,
              err: new Error("FIRESTORE_HTTP_" + res.status + (msg ? ":" + msg : ""))
            };
          });
      })
      .catch(function (err) {
        return { ok: false, status: 0, err: err };
      });
  }

  function buildDualWriteError(rtdbRes, fsRes) {
    var rStatus = rtdbRes ? rtdbRes.status : 0;
    var fStatus = fsRes ? fsRes.status : 0;
    var detail = "rtdb=" + rStatus + ", firestore=" + fStatus;

    if (rStatus === 401 || rStatus === 403 || fStatus === 401 || fStatus === 403) {
      var permErr = new Error("TICKET_PERMISSION_DENIED (" + detail + ")");
      permErr.code = "custom/permission-denied";
      return permErr;
    }
    if (rStatus === 413 || fStatus === 413) {
      var sizeErr = new Error("TICKET_PAYLOAD_TOO_LARGE (" + detail + ")");
      sizeErr.code = "custom/payload-too-large";
      return sizeErr;
    }
    var netErr = new Error("TICKET_WRITE_FAILED (" + detail + ")");
    netErr.code = "custom/network-error";
    return netErr;
  }

  function fetchRtdbUserTickets(cfg, Auth, session, uid) {
    if (!cfg || !cfg.databaseURL) return Promise.resolve(null);
    var base = cfg.databaseURL.replace(/\/+$/, "");
    var queryUrl =
      base +
      "/tickets.json?orderBy=" +
      encodeURIComponent('"uid"') +
      "&equalTo=" +
      encodeURIComponent(JSON.stringify(uid)) +
      (session.idToken ? "&auth=" + encodeURIComponent(session.idToken) : "");

    return window
      .fetch(queryUrl)
      .then(function (res) {
        if (res.ok) return res.json();
        return Auth.rtdbRequest(cfg, "GET", "tickets", session.idToken).catch(function () {
          return null;
        });
      })
      .catch(function () {
        return null;
      });
  }

  function fetchAllTickets(cfg, Auth, session) {
    return ensureFreshSession(Auth, session).then(function (freshSession) {
      var rtdbOp = Auth.rtdbRequest(cfg, "GET", "tickets", freshSession.idToken).catch(function () {
        return null;
      });
      var fsOp = fetchFirestoreAllTickets(cfg, Auth, freshSession);

      return Promise.all([rtdbOp, fsOp]).then(function (results) {
        return mergeAndSortTickets(results[0], results[1], "");
      });
    });
  }

  function fetchUserTickets(cfg, Auth, session, uid) {
    var targetUid = String(uid || (session && session.uid) || "");
    if (!targetUid) return Promise.resolve([]);

    return ensureFreshSession(Auth, session).then(function (freshSession) {
      var rtdbOp = fetchRtdbUserTickets(cfg, Auth, freshSession, targetUid);
      var fsOp = fetchFirestoreUserTickets(cfg, Auth, freshSession, targetUid);

      return Promise.all([rtdbOp, fsOp]).then(function (results) {
        return mergeAndSortTickets(results[0], results[1], targetUid);
      });
    });
  }

  function fetchSingleTicket(cfg, Auth, session, ticketId) {
    var idKey = encodeURIComponent(ticketId);
    var rtdbOp = Auth.rtdbRequest(cfg, "GET", "tickets/" + idKey, session.idToken).catch(
      function () {
        return null;
      }
    );

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/tickets/" +
      idKey +
      "?key=" +
      encodeURIComponent(cfg.apiKey);

    var fsOp = window
      .fetch(fsUrl, { headers: { Authorization: "Bearer " + session.idToken } })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(parseFirestoreTicketDoc)
      .catch(function () {
        return null;
      });

    return Promise.all([rtdbOp, fsOp]).then(function (res) {
      if (!res[0] && !res[1]) return null;
      return normalizeTicketRecord(ticketId, res[0], res[1]);
    });
  }

  function buildFirestoreTicketFields(t) {
    var fields = {
      id: { stringValue: t.id },
      uid: { stringValue: t.uid },
      studentName: { stringValue: t.studentName || "" },
      studentNumber: { stringValue: t.studentNumber || "" },
      email: { stringValue: t.email || "" },
      title: { stringValue: t.title },
      topic: { stringValue: t.topic },
      topicType: { stringValue: t.topicType || "preset" },
      description: { stringValue: t.description },
      attachmentUrl: { stringValue: t.attachmentUrl || "" },
      attachmentName: { stringValue: t.attachmentName || "" },
      status: { stringValue: normalizeStatus(t.status) },
      createdAt: { timestampValue: t.createdAt },
      resolutionMessage: { stringValue: t.resolutionMessage || "" },
      resolvedByUid: { stringValue: t.resolvedByUid || "" },
      resolvedByName: { stringValue: t.resolvedByName || "" }
    };
    if (t.resolvedAt) {
      fields.resolvedAt = { timestampValue: t.resolvedAt };
    }
    return fields;
  }

  function createTicketEverywhere(cfg, Auth, session, ticketInput) {
    return ensureFreshSession(Auth, session).then(function (freshSession) {
      return fetchUserTickets(cfg, Auth, freshSession, freshSession.uid).then(function (existing) {
        var activeCount = 0;
        for (var i = 0; i < existing.length; i++) {
          if (isOpenStatus(existing[i].status)) activeCount += 1;
        }

        if (activeCount >= MAX_ACTIVE_TICKETS) {
          var limitErr = new Error("TICKET_LIMIT_REACHED");
          limitErr.code = "custom/ticket-limit-reached";
          throw limitErr;
        }

        var nowIso = new Date().toISOString();
        var ticketId = generateTicketId();
        var record = {
          id: ticketId,
          uid: freshSession.uid,
          studentName: String(ticketInput.studentName || ""),
          studentNumber: String(ticketInput.studentNumber || ""),
          email: String(ticketInput.email || freshSession.email || ""),
          title: String(ticketInput.title || "").trim(),
          topic: String(ticketInput.topic || "").trim(),
          topicType: ticketInput.topicType === "custom" ? "custom" : "preset",
          description: String(ticketInput.description || "").trim(),
          attachmentUrl: isSafeImageUrl(ticketInput.attachmentUrl) ? ticketInput.attachmentUrl : "",
          attachmentName: String(ticketInput.attachmentName || ""),
          status: STATUS_OPEN,
          createdAt: nowIso,
          resolvedAt: "",
          resolutionMessage: "",
          resolvedByUid: "",
          resolvedByName: ""
        };

        var idKey = encodeURIComponent(ticketId);
        var rtdbOp = wrapRtdbWrite(
          Auth.rtdbRequest(cfg, "PUT", "tickets/" + idKey, freshSession.idToken, record)
        );

        var fsUrl =
          "https://firestore.googleapis.com/v1/" +
          Auth.firestoreRoot(cfg) +
          "/tickets?documentId=" +
          idKey +
          "&key=" +
          encodeURIComponent(cfg.apiKey);

        var fsOp = wrapFirestoreWrite(
          window.fetch(fsUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + freshSession.idToken
            },
            body: JSON.stringify({ fields: buildFirestoreTicketFields(record) })
          })
        );

        return Promise.all([rtdbOp, fsOp]).then(function (results) {
          if (!results[0].ok && !results[1].ok) {
            throw buildDualWriteError(results[0], results[1]);
          }
          return record;
        });
      });
    });
  }

  function cancelOpenTicketEverywhere(cfg, Auth, session, ticketId) {
    return ensureFreshSession(Auth, session).then(function (freshSession) {
      return fetchSingleTicket(cfg, Auth, freshSession, ticketId).then(function (remote) {
        if (!remote) {
          var notFoundErr = new Error("TICKET_NOT_FOUND");
          notFoundErr.code = "custom/ticket-not-found";
          throw notFoundErr;
        }
        if (remote.uid !== freshSession.uid) {
          var forbiddenErr = new Error("TICKET_FORBIDDEN");
          forbiddenErr.code = "custom/ticket-forbidden";
          throw forbiddenErr;
        }
        if (!isOpenStatus(remote.status)) {
          var resolvedErr = new Error("TICKET_ALREADY_RESOLVED");
          resolvedErr.code = "custom/ticket-already-resolved";
          throw resolvedErr;
        }

        var idKey = encodeURIComponent(ticketId);
        var rtdbOp = wrapRtdbWrite(
          Auth.rtdbRequest(cfg, "DELETE", "tickets/" + idKey, freshSession.idToken)
        );

        var fsUrl =
          "https://firestore.googleapis.com/v1/" +
          Auth.firestoreRoot(cfg) +
          "/tickets/" +
          idKey +
          "?key=" +
          encodeURIComponent(cfg.apiKey);

        var fsOp = wrapFirestoreWrite(
          window.fetch(fsUrl, {
            method: "DELETE",
            headers: { Authorization: "Bearer " + freshSession.idToken }
          })
        );

        return Promise.all([rtdbOp, fsOp]).then(function (results) {
          if (!results[0].ok && !results[1].ok) {
            throw buildDualWriteError(results[0], results[1]);
          }
          return true;
        });
      });
    });
  }

  function resolveTicketEverywhere(cfg, Auth, session, ticketId, resolutionInfo) {
    var cleanMsg = String((resolutionInfo && resolutionInfo.resolutionMessage) || "").trim();
    if (!cleanMsg) {
      var msgErr = new Error("RESOLUTION_MESSAGE_REQUIRED");
      msgErr.code = "custom/resolution-message-required";
      return Promise.reject(msgErr);
    }

    return ensureFreshSession(Auth, session).then(function (freshSession) {
      return fetchSingleTicket(cfg, Auth, freshSession, ticketId).then(function (remote) {
        if (!remote) {
          var notFoundErr = new Error("TICKET_NOT_FOUND");
          notFoundErr.code = "custom/ticket-not-found";
          throw notFoundErr;
        }
        if (!isOpenStatus(remote.status)) {
          var alreadyErr = new Error("TICKET_ALREADY_RESOLVED");
          alreadyErr.code = "custom/ticket-already-resolved";
          throw alreadyErr;
        }

        var resolvedAt = new Date().toISOString();
        var patchObj = {
          status: STATUS_RESOLVED,
          resolutionMessage: cleanMsg,
          resolvedAt: resolvedAt,
          resolvedByUid: String((resolutionInfo && resolutionInfo.resolvedByUid) || freshSession.uid || ""),
          resolvedByName: String((resolutionInfo && resolutionInfo.resolvedByName) || "Yetkili")
        };

        var idKey = encodeURIComponent(ticketId);
        var rtdbOp = wrapRtdbWrite(
          Auth.rtdbRequest(cfg, "PATCH", "tickets/" + idKey, freshSession.idToken, patchObj)
        );

        var fsUrl =
          "https://firestore.googleapis.com/v1/" +
          Auth.firestoreRoot(cfg) +
          "/tickets/" +
          idKey +
          "?updateMask.fieldPaths=status&updateMask.fieldPaths=resolutionMessage&updateMask.fieldPaths=resolvedAt&updateMask.fieldPaths=resolvedByUid&updateMask.fieldPaths=resolvedByName&key=" +
          encodeURIComponent(cfg.apiKey);

        var fsOp = wrapFirestoreWrite(
          window.fetch(fsUrl, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + freshSession.idToken
            },
            body: JSON.stringify({
              fields: {
                status: { stringValue: STATUS_RESOLVED },
                resolutionMessage: { stringValue: patchObj.resolutionMessage },
                resolvedAt: { timestampValue: patchObj.resolvedAt },
                resolvedByUid: { stringValue: patchObj.resolvedByUid },
                resolvedByName: { stringValue: patchObj.resolvedByName }
              }
            })
          })
        );

        return Promise.all([rtdbOp, fsOp]).then(function (results) {
          if (!results[0].ok && !results[1].ok) {
            throw buildDualWriteError(results[0], results[1]);
          }
          return patchObj;
        });
      });
    });
  }

  function countActiveTickets(list) {
    if (!Array.isArray(list)) return 0;
    var count = 0;
    for (var i = 0; i < list.length; i++) {
      if (isOpenStatus(list[i].status)) count += 1;
    }
    return count;
  }

  window.AtaturkTicketsCore = {
    STATUS_OPEN: STATUS_OPEN,
    STATUS_RESOLVED: STATUS_RESOLVED,
    MAX_ACTIVE_TICKETS: MAX_ACTIVE_TICKETS,
    CUSTOM_TOPIC_VALUE: CUSTOM_TOPIC_VALUE,
    PRESET_TOPICS: PRESET_TOPICS,
    normalizeStatus: normalizeStatus,
    isOpenStatus: isOpenStatus,
    isSafeImageUrl: isSafeImageUrl,
    formatDateTime: formatDateTime,
    validateImageFileBasic: validateImageFileBasic,
    validateAndCompressImageFile: validateAndCompressImageFile,
    fetchAllTickets: fetchAllTickets,
    fetchUserTickets: fetchUserTickets,
    createTicketEverywhere: createTicketEverywhere,
    cancelOpenTicketEverywhere: cancelOpenTicketEverywhere,
    resolveTicketEverywhere: resolveTicketEverywhere,
    countActiveTickets: countActiveTickets
  };
})(window, document);
