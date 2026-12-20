(function (window, document) {
  "use strict";

  var ATATURK_QUOTES = [
    "Hayatta en hakiki mürşit ilimdir, fendir.",
    "Bütün ümidim gençliktedir.",
    "Yurtta sulh, cihanda sulh.",
    "Egemenlik kayıtsız şartsız milletindir.",
    "Dinlenmemek üzere yürümeye karar verenler, asla ve asla yorulmazlar."
  ];

  var LETTERS = "A-Za-zÇĞİÖŞÜçğıöşüÂÊÎÔÛâêîôû";
  var NAME_REGEX = new RegExp("^[" + LETTERS + "]+(?:[ '’-][" + LETTERS + "]+)*$");
  var USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

  function byId(id) {
    return document.getElementById(id);
  }

  function normalizeSpaces(val) {
    return String(val || "").replace(/\s+/g, " ").trim();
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

  function isReducedMotion() {
    return Boolean(
      window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function getEventClosureState(ev) {
    var todayIso = getTodayIsoDate();
    var isClosed = Boolean(ev && (ev.isClosed === true || ev.status === "closed"));
    var isExpired = Boolean(ev && ev.eventDate && String(ev.eventDate) < todayIso);
    var isEnded = isClosed || isExpired;
    return {
      isClosed: isClosed,
      isExpired: isExpired,
      isEnded: isEnded,
      badgeLabel: isClosed ? "Etkinlik Sona Erdi" : isExpired ? "Süresi Doldu" : ""
    };
  }

  function parseTimestampToDate(raw) {
    if (!raw) return null;
    if (raw instanceof Date) return isNaN(raw.getTime()) ? null : raw;
    if (typeof raw.toDate === "function") return raw.toDate();
    if (typeof raw.toMillis === "function") return new Date(raw.toMillis());
    if (typeof raw.seconds === "number") return new Date(raw.seconds * 1000);
    if (typeof raw === "number") {
      var fromNum = new Date(raw);
      return isNaN(fromNum.getTime()) ? null : fromNum;
    }
    var ms = Date.parse(String(raw));
    return isNaN(ms) ? null : new Date(ms);
  }

  function formatMembershipDuration(createdDate) {
    if (!createdDate) return "Üyelik süresi hesaplanamadı";
    var now = new Date();
    var start = new Date(
      createdDate.getFullYear(),
      createdDate.getMonth(),
      createdDate.getDate()
    );
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    var diffDays = Math.floor((today.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    if (diffDays <= 0) return "Bugün katıldı";
    if (diffDays < 30) return diffDays + " gündür üye";

    var totalMonths =
      (today.getFullYear() - start.getFullYear()) * 12 +
      (today.getMonth() - start.getMonth());

    var anchor = new Date(start.getFullYear(), start.getMonth() + totalMonths, start.getDate());
    if (anchor.getTime() > today.getTime()) {
      totalMonths -= 1;
      anchor = new Date(start.getFullYear(), start.getMonth() + totalMonths, start.getDate());
    }

    var remDays = Math.max(
      0,
      Math.floor((today.getTime() - anchor.getTime()) / (24 * 60 * 60 * 1000))
    );

    if (totalMonths >= 12) {
      var years = Math.floor(totalMonths / 12);
      var months = totalMonths % 12;
      if (months > 0) return years + " yıl " + months + " aydır üye";
      return years + " yıldır üye";
    }

    if (totalMonths > 0) {
      if (remDays > 0) return totalMonths + " ay " + remDays + " gündür üye";
      return totalMonths + " aydır üye";
    }

    return diffDays + " gündür üye";
  }

  function formatTurkishDate(dt) {
    if (!dt) return "—";
    try {
      return dt.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    } catch (e) {
      return dt.toISOString().slice(0, 10);
    }
  }

  function formatTurkishEventDate(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(String(isoDate))) {
      return String(isoDate || "—");
    }
    var p = String(isoDate).split("-");
    return formatTurkishDate(new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])));
  }

  function initialsOf(firstName, lastName, fallback) {
    var a = String(firstName || "").trim().charAt(0);
    var b = String(lastName || "").trim().charAt(0);
    var raw = a + b || String(fallback || "Ü").trim().charAt(0) || "Ü";
    try {
      return raw.toLocaleUpperCase("tr-TR");
    } catch (e) {
      return raw.toUpperCase();
    }
  }

  function strField(fields, key) {
    return fields && fields[key] && typeof fields[key].stringValue === "string"
      ? fields[key].stringValue
      : "";
  }

  function boolField(fields, key) {
    return Boolean(fields && fields[key] && fields[key].booleanValue === true);
  }

  function tsField(fields, key) {
    if (!fields || !fields[key]) return null;
    if (fields[key].timestampValue) return fields[key].timestampValue;
    if (fields[key].stringValue) return fields[key].stringValue;
    return null;
  }

  function validatePersonName(rawVal, label) {
    var val = normalizeSpaces(rawVal);
    if (!val) return label + " alanı zorunludur.";
    if (val.length < 2 || val.length > 40) {
      return label + " 2 ile 40 karakter arasında olmalıdır.";
    }
    if (!NAME_REGEX.test(val)) {
      return label + " yalnızca harflerden oluşmalıdır.";
    }
    return "";
  }

  function validateUsername(rawVal) {
    var val = String(rawVal || "").trim().toLowerCase();
    if (!val) return "Kullanıcı adı alanı zorunludur.";
    if (val.length < 3 || val.length > 20) {
      return "Kullanıcı adı 3 ile 20 karakter arasında olmalıdır.";
    }
    if (!USERNAME_REGEX.test(val)) {
      return "Sadece küçük İngilizce harfler (a-z), rakam (0-9) ve alt çizgi (_) kullanabilirsiniz.";
    }
    return "";
  }

  function validateNewPassword(rawVal) {
    var val = String(rawVal || "");
    if (!val) return "Yeni şifre alanı zorunludur.";
    if (val.length < 8) return "Yeni şifreniz en az 8 karakter uzunluğunda olmalıdır.";
    if (!/[a-zA-ZğüşöçıİĞÜŞÖÇ]/.test(val) || !/[0-9]/.test(val)) {
      return "Yeni şifreniz en az 1 harf ve 1 rakam içermelidir.";
    }
    return "";
  }

  function initMemberTypewriter() {
    var inner = byId("memberTypewriterText");
    var cursor = byId("memberTypewriterCursor");
    if (!inner) return;

    var index = 0;
    var typed = 0;
    var reduced = isReducedMotion();

    function setBlinking(on) {
      if (!cursor) return;
      if (on) cursor.classList.add("is-blinking");
      else cursor.classList.remove("is-blinking");
    }

    function typeNext() {
      var phrase = ATATURK_QUOTES[index];
      if (typed < phrase.length) {
        setBlinking(false);
        var span = document.createElement("span");
        span.className = "tw-char";
        span.textContent = phrase.charAt(typed);
        inner.insertBefore(span, cursor);
        typed += 1;
        window.setTimeout(typeNext, 48 + Math.random() * 28);
      } else {
        setBlinking(true);
        window.setTimeout(deleteNext, 2600);
      }
    }

    function deleteNext() {
      if (typed > 0) {
        setBlinking(false);
        var last = cursor ? cursor.previousSibling : inner.lastChild;
        if (last) inner.removeChild(last);
        typed -= 1;
        window.setTimeout(deleteNext, 24);
      } else {
        setBlinking(true);
        index = (index + 1) % ATATURK_QUOTES.length;
        window.setTimeout(typeNext, 350);
      }
    }

    function showStatic() {
      while (inner.firstChild && inner.firstChild !== cursor) {
        inner.removeChild(inner.firstChild);
      }
      var span = document.createElement("span");
      span.textContent = ATATURK_QUOTES[index];
      inner.insertBefore(span, cursor);
      index = (index + 1) % ATATURK_QUOTES.length;
      window.setTimeout(showStatic, 5500);
    }

    setBlinking(true);
    window.setTimeout(reduced ? showStatic : typeNext, reduced ? 0 : 450);
  }

  function fetchMemberProfile(cfg, Auth, session) {
    var rtdbPromise = Auth.rtdbRequest(
      cfg,
      "GET",
      "users/" + encodeURIComponent(session.uid),
      session.idToken
    ).catch(function () {
      return null;
    });

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/users/" +
      encodeURIComponent(session.uid) +
      "?key=" +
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
      var u = results[0] && typeof results[0] === "object" ? results[0] : null;
      var doc = results[1] && results[1].fields ? results[1] : null;
      if (!u && !doc) return null;

      var f = doc ? doc.fields : null;
      return {
        uid: session.uid,
        firstName: (u && u.firstName) || strField(f, "firstName"),
        lastName: (u && u.lastName) || strField(f, "lastName"),
        studentNumber: (u && u.studentNumber) || strField(f, "studentNumber"),
        department: (u && u.department) || strField(f, "department"),
        username: (u && u.username) || strField(f, "username"),
        email: (u && u.email) || strField(f, "email") || session.email || "",
        pendingEmail: (u && u.pendingEmail) || strField(f, "pendingEmail"),
        role: (u && u.role) || strField(f, "role") || "member",
        status: (u && u.status) || strField(f, "status"),
        createdAt:
          (u && u.createdAt) ||
          tsField(f, "createdAt") ||
          (doc && doc.createTime) ||
          null
      };
    });
  }

  function syncVerifiedEmailIfNeeded(cfg, Auth, session, profile) {
    var authEmail = String(session && session.email ? session.email : "").trim().toLowerCase();
    var profEmail = String(profile && profile.email ? profile.email : "").trim().toLowerCase();
    if (!authEmail || !profEmail || authEmail === profEmail) {
      return Promise.resolve(profile);
    }

    var uidKey = encodeURIComponent(session.uid);
    var rtdbPatch = {
      email: authEmail,
      pendingEmail: null
    };

    var rtdbOp = Auth.rtdbRequest(
      cfg,
      "PATCH",
      "users/" + uidKey,
      session.idToken,
      rtdbPatch
    ).catch(function () {});

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/users/" +
      uidKey +
      "?updateMask.fieldPaths=email&updateMask.fieldPaths=pendingEmail&key=" +
      encodeURIComponent(cfg.apiKey);

    var fsOp = window
      .fetch(fsUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.idToken
        },
        body: JSON.stringify({
          fields: {
            email: { stringValue: authEmail },
            pendingEmail: { nullValue: null }
          }
        })
      })
      .catch(function () {});

    return Promise.all([rtdbOp, fsOp]).then(function () {
      profile.email = authEmail;
      profile.pendingEmail = "";
      return profile;
    });
  }

  function fetchAnnouncements(cfg, Auth, session) {
    var rtdbOp = Auth.rtdbRequest(cfg, "GET", "announcements", session.idToken).catch(
      function () {
        return null;
      }
    );

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/announcements?pageSize=200&key=" +
      encodeURIComponent(cfg.apiKey);

    var fsOp = window
      .fetch(fsUrl, { headers: { Authorization: "Bearer " + session.idToken } })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .catch(function () {
        return null;
      });

    return Promise.all([rtdbOp, fsOp]).then(function (results) {
      var rtdbData = results[0];
      var fsData = results[1];
      var byIdMap = {};

      var fsDocs = (fsData && fsData.documents) || [];
      for (var i = 0; i < fsDocs.length; i++) {
        var doc = fsDocs[i];
        var parts = String(doc.name || "").split("/");
        var id = parts[parts.length - 1];
        var f = doc.fields || {};
        byIdMap[id] = {
          id: id,
          title: strField(f, "title") || "Duyuru",
          content: strField(f, "content") || strField(f, "description") || "",
          creatorName: strField(f, "creatorName") || "",
          announcementDate: strField(f, "announcementDate") || "",
          createdAt: tsField(f, "createdAt") || doc.createTime || ""
        };
      }

      if (rtdbData && typeof rtdbData === "object") {
        var keys = Object.keys(rtdbData);
        for (var j = 0; j < keys.length; j++) {
          var k = keys[j];
          var a = rtdbData[k];
          if (!a || typeof a !== "object") continue;
          var prev = byIdMap[k] || {};
          byIdMap[k] = {
            id: k,
            title: a.title || prev.title || "Duyuru",
            content: a.content || a.description || prev.content || "",
            creatorName: a.creatorName || prev.creatorName || "",
            announcementDate: a.announcementDate || prev.announcementDate || "",
            createdAt: a.createdAt || prev.createdAt || ""
          };
        }
      }

      var list = [];
      var allIds = Object.keys(byIdMap);
      for (var n = 0; n < allIds.length; n++) {
        list.push(byIdMap[allIds[n]]);
      }

      list.sort(function (x, y) {
        var dx = parseTimestampToDate(x.createdAt);
        var dy = parseTimestampToDate(y.createdAt);
        return (dy ? dy.getTime() : 0) - (dx ? dx.getTime() : 0);
      });

      return list;
    });
  }

  function fetchPublishedEvents(cfg, Auth, session) {
    var rtdbOp = Auth.rtdbRequest(cfg, "GET", "events", session.idToken).catch(
      function () {
        return null;
      }
    );

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/events?pageSize=200&key=" +
      encodeURIComponent(cfg.apiKey);

    var fsOp = window
      .fetch(fsUrl, { headers: { Authorization: "Bearer " + session.idToken } })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .catch(function () {
        return null;
      });

    return Promise.all([rtdbOp, fsOp]).then(function (results) {
      var rtdbData = results[0];
      var fsData = results[1];
      var byIdMap = {};

      var fsDocs = (fsData && fsData.documents) || [];
      for (var i = 0; i < fsDocs.length; i++) {
        var doc = fsDocs[i];
        var parts = String(doc.name || "").split("/");
        var eid = parts[parts.length - 1];
        var f = doc.fields || {};
        byIdMap[eid] = {
          id: eid,
          title: strField(f, "title"),
          description: strField(f, "description"),
          creatorName: strField(f, "creatorName"),
          eventDate: strField(f, "eventDate"),
          photoUrl: strField(f, "photoUrl"),
          createdAt: tsField(f, "createdAt") || doc.createTime || "",
          isClosed: boolField(f, "isClosed") || strField(f, "status") === "closed",
          status:
            strField(f, "status") || (boolField(f, "isClosed") ? "closed" : "active"),
          responses: {}
        };
      }

      if (rtdbData && typeof rtdbData === "object") {
        var keys = Object.keys(rtdbData);
        for (var j = 0; j < keys.length; j++) {
          var k = keys[j];
          var item = rtdbData[k];
          if (!item || typeof item !== "object") continue;
          var prev = byIdMap[k] || {};
          var itemClosed =
            typeof item.isClosed === "boolean"
              ? item.isClosed || item.status === "closed"
              : item.status
              ? item.status === "closed"
              : prev.isClosed === true || prev.status === "closed";
          byIdMap[k] = {
            id: k,
            title: item.title || prev.title || "",
            description: item.description || prev.description || "",
            creatorName: item.creatorName || prev.creatorName || "",
            eventDate: item.eventDate || prev.eventDate || "",
            photoUrl: item.photoUrl || prev.photoUrl || "",
            createdAt: item.createdAt || prev.createdAt || "",
            isClosed: itemClosed,
            status: itemClosed ? "closed" : item.status || prev.status || "active",
            responses:
              item.responses && typeof item.responses === "object"
                ? item.responses
                : prev.responses || {}
          };
        }
      }

      var list = [];
      var allIds = Object.keys(byIdMap);
      for (var m = 0; m < allIds.length; m++) {
        list.push(byIdMap[allIds[m]]);
      }

      list.sort(function (a, b) {
        return (
          (Date.parse(String(b.createdAt || "")) || 0) -
          (Date.parse(String(a.createdAt || "")) || 0)
        );
      });

      return list;
    });
  }

  function verifyEventOpenRemote(cfg, Auth, session, eventId) {
    var idKey = encodeURIComponent(eventId);
    return Promise.all([
      Auth.rtdbRequest(cfg, "GET", "events/" + idKey + "/isClosed", session.idToken).catch(
        function () {
          return null;
        }
      ),
      Auth.rtdbRequest(cfg, "GET", "events/" + idKey + "/status", session.idToken).catch(
        function () {
          return null;
        }
      )
    ]).then(function (res) {
      return res[0] === true || res[1] === "closed";
    });
  }

  function saveMemberRsvp(cfg, Auth, session, profile, eventId, status) {
    var fullName =
      [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim() ||
      (profile.username ? "@" + profile.username : profile.email || "Üye");

    var payload = {
      uid: session.uid,
      fullName: fullName,
      username: profile.username || "",
      email: profile.email || session.email || "",
      status: status,
      updatedAt: new Date().toISOString()
    };

    var idKey = encodeURIComponent(eventId);
    var uidKey = encodeURIComponent(session.uid);

    var rtdbOp = Auth.rtdbRequest(
      cfg,
      "PUT",
      "events/" + idKey + "/responses/" + uidKey,
      session.idToken,
      payload
    );

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/events/" +
      idKey +
      "/responses/" +
      uidKey +
      "?key=" +
      encodeURIComponent(cfg.apiKey);

    var fsOp = window
      .fetch(fsUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.idToken
        },
        body: JSON.stringify({
          fields: {
            uid: { stringValue: payload.uid },
            fullName: { stringValue: payload.fullName },
            username: { stringValue: payload.username },
            email: { stringValue: payload.email },
            status: { stringValue: payload.status },
            updatedAt: { timestampValue: payload.updatedAt }
          }
        })
      })
      .catch(function () {});

    return Promise.all([rtdbOp, fsOp]).then(function () {
      return payload;
    });
  }

  function updateMemberNameEverywhere(cfg, Auth, session, events, firstName, lastName) {
    var uidKey = encodeURIComponent(session.uid);
    var fullName = firstName + " " + lastName;

    var rtdbMulti = {};
    rtdbMulti["users/" + session.uid + "/firstName"] = firstName;
    rtdbMulti["users/" + session.uid + "/lastName"] = lastName;

    var fsWrites = [
      {
        update: {
          name: Auth.firestoreRoot(cfg) + "/users/" + uidKey,
          fields: {
            firstName: { stringValue: firstName },
            lastName: { stringValue: lastName }
          }
        },
        updateMask: { fieldPaths: ["firstName", "lastName"] }
      }
    ];

    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (ev && ev.responses && ev.responses[session.uid]) {
        rtdbMulti["events/" + ev.id + "/responses/" + session.uid + "/fullName"] = fullName;
        ev.responses[session.uid].fullName = fullName;
      }
    }

    var rtdbOp = Auth.rtdbRequest(cfg, "PATCH", "", session.idToken, rtdbMulti);
    var fsOp = window
      .fetch("https://firestore.googleapis.com/v1/" + Auth.firestoreRoot(cfg) + ":commit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.idToken
        },
        body: JSON.stringify({ writes: fsWrites })
      })
      .catch(function () {});

    return Promise.all([rtdbOp, fsOp]);
  }

  function updateMemberUsernameEverywhere(cfg, Auth, session, events, oldUsername, newUsername) {
    var uid = session.uid;
    var unameKey = encodeURIComponent(newUsername);
    var fsRoot = Auth.firestoreRoot(cfg);

    var rtdbCheck = Auth.rtdbRequest(
      cfg,
      "GET",
      "usernames/" + unameKey,
      session.idToken
    ).catch(function () {
      return null;
    });

    var fsCheckUrl =
      "https://firestore.googleapis.com/v1/" +
      fsRoot +
      "/usernames/" +
      unameKey +
      "?key=" +
      encodeURIComponent(cfg.apiKey);

    var fsCheck = window
      .fetch(fsCheckUrl, { headers: { Authorization: "Bearer " + session.idToken } })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .catch(function () {
        return null;
      });

    return Promise.all([rtdbCheck, fsCheck]).then(function (checks) {
      var rtdbClaim = checks[0];
      var fsDoc = checks[1];
      var fsUid =
        fsDoc && fsDoc.fields && fsDoc.fields.uid && fsDoc.fields.uid.stringValue
          ? fsDoc.fields.uid.stringValue
          : "";

      if ((rtdbClaim && rtdbClaim.uid && rtdbClaim.uid !== uid) || (fsUid && fsUid !== uid)) {
        var takenErr = new Error("USERNAME_TAKEN");
        takenErr.code = "custom/username-taken";
        throw takenErr;
      }

      var rtdbMulti = {};
      rtdbMulti["users/" + uid + "/username"] = newUsername;
      rtdbMulti["usernames/" + newUsername] = { uid: uid };
      if (oldUsername && oldUsername !== newUsername) {
        rtdbMulti["usernames/" + oldUsername] = null;
      }

      for (var i = 0; i < events.length; i++) {
        var ev = events[i];
        if (ev && ev.responses && ev.responses[uid]) {
          rtdbMulti["events/" + ev.id + "/responses/" + uid + "/username"] = newUsername;
          ev.responses[uid].username = newUsername;
        }
      }

      var rtdbOp = Auth.rtdbRequest(cfg, "PATCH", "", session.idToken, rtdbMulti);

      var fsWrites = [
        {
          update: {
            name: fsRoot + "/users/" + encodeURIComponent(uid),
            fields: {
              username: { stringValue: newUsername }
            }
          },
          updateMask: { fieldPaths: ["username"] }
        },
        {
          update: {
            name: fsRoot + "/usernames/" + unameKey,
            fields: {
              uid: { stringValue: uid }
            }
          }
        }
      ];

      if (oldUsername && oldUsername !== newUsername) {
        fsWrites.push({
          delete: fsRoot + "/usernames/" + encodeURIComponent(oldUsername)
        });
      }

      var fsOp = window
        .fetch("https://firestore.googleapis.com/v1/" + fsRoot + ":commit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + session.idToken
          },
          body: JSON.stringify({ writes: fsWrites })
        })
        .catch(function () {});

      return Promise.all([rtdbOp, fsOp]);
    });
  }

  function changePasswordWithFirebase(FB, Auth, cfg, session, currentPassword, newPassword) {
    var auth = FB && FB.getAuth ? FB.getAuth() : null;
    var sdkUser = auth && !FB.isFileProtocol ? auth.currentUser : null;

    if (
      sdkUser &&
      window.firebase &&
      window.firebase.auth &&
      window.firebase.auth.EmailAuthProvider
    ) {
      var cred = window.firebase.auth.EmailAuthProvider.credential(
        sdkUser.email || session.email,
        currentPassword
      );
      return sdkUser
        .reauthenticateWithCredential(cred)
        .then(function () {
          return sdkUser.updatePassword(newPassword);
        })
        .then(function () {
          return sdkUser.getIdToken(true);
        })
        .then(function (freshToken) {
          session.idToken = freshToken;
          Auth.saveAuthSession(session);
        });
    }

    return Auth.firebaseRestAuth(
      "signInWithPassword",
      {
        email: session.email,
        password: currentPassword,
        returnSecureToken: true
      },
      cfg.apiKey
    )
      .then(function (reauthData) {
        return Auth.firebaseRestAuth(
          "update",
          {
            idToken: reauthData.idToken,
            password: newPassword,
            returnSecureToken: true
          },
          cfg.apiKey
        );
      })
      .then(function (updatedData) {
        if (updatedData && updatedData.idToken) {
          session.idToken = updatedData.idToken;
          if (updatedData.refreshToken) session.refreshToken = updatedData.refreshToken;
          Auth.saveAuthSession(session);
        }
      });
  }

  function sendVerifyBeforeUpdateEmailRest(cfg, idToken, newEmail) {
    var url =
      "https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=" +
      encodeURIComponent(cfg.apiKey);

    return window
      .fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestType: "VERIFY_AND_CHANGE_EMAIL",
          idToken: idToken,
          newEmail: newEmail
        })
      })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok || (data && data.error)) {
            var rawMsg =
              data && data.error && data.error.message
                ? data.error.message
                : "UNKNOWN_ERROR";
            var err = new Error(rawMsg);
            if (rawMsg.indexOf("EMAIL_EXISTS") === 0) err.code = "auth/email-already-in-use";
            else if (rawMsg.indexOf("INVALID_EMAIL") === 0 || rawMsg.indexOf("INVALID_NEW_EMAIL") === 0) {
              err.code = "auth/invalid-email";
            } else if (
              rawMsg.indexOf("CREDENTIAL_TOO_OLD") === 0 ||
              rawMsg.indexOf("TOKEN_EXPIRED") === 0
            ) {
              err.code = "auth/requires-recent-login";
            } else if (rawMsg.indexOf("TOO_MANY_ATTEMPTS") === 0) {
              err.code = "auth/too-many-requests";
            } else {
              err.code = "auth/unknown";
            }
            throw err;
          }
          return data;
        });
      });
  }

  function persistEmailChangeToDatabases(cfg, Auth, session, events, newEmail) {
    var normalized = newEmail.toLowerCase();
    var uid = session.uid;

    var rtdbMulti = {};
    rtdbMulti["users/" + uid + "/email"] = normalized;
    rtdbMulti["users/" + uid + "/pendingEmail"] = null;

    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (ev && ev.responses && ev.responses[uid]) {
        rtdbMulti["events/" + ev.id + "/responses/" + uid + "/email"] = normalized;
        ev.responses[uid].email = normalized;
      }
    }

    var rtdbOp = Auth.rtdbRequest(cfg, "PATCH", "", session.idToken, rtdbMulti);

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/users/" +
      encodeURIComponent(uid) +
      "?updateMask.fieldPaths=email&updateMask.fieldPaths=pendingEmail&key=" +
      encodeURIComponent(cfg.apiKey);

    var fsOp = window
      .fetch(fsUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.idToken
        },
        body: JSON.stringify({
          fields: {
            email: { stringValue: normalized },
            pendingEmail: { nullValue: null }
          }
        })
      })
      .catch(function () {});

    return Promise.all([rtdbOp, fsOp]).then(function () {
      return normalized;
    });
  }

  function savePendingEmailMarker(cfg, Auth, session, newEmail) {
    var normalized = newEmail.toLowerCase();
    var uidKey = encodeURIComponent(session.uid);
    var nowIso = new Date().toISOString();

    var rtdbOp = Auth.rtdbRequest(cfg, "PATCH", "users/" + uidKey, session.idToken, {
      pendingEmail: normalized,
      pendingEmailRequestedAt: nowIso
    });

    var fsUrl =
      "https://firestore.googleapis.com/v1/" +
      Auth.firestoreRoot(cfg) +
      "/users/" +
      uidKey +
      "?updateMask.fieldPaths=pendingEmail&updateMask.fieldPaths=pendingEmailRequestedAt&key=" +
      encodeURIComponent(cfg.apiKey);

    var fsOp = window
      .fetch(fsUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.idToken
        },
        body: JSON.stringify({
          fields: {
            pendingEmail: { stringValue: normalized },
            pendingEmailRequestedAt: { timestampValue: nowIso }
          }
        })
      })
      .catch(function () {});

    return Promise.all([rtdbOp, fsOp]).then(function () {
      return normalized;
    });
  }

  function changeEmailWithFirebase(FB, Auth, cfg, session, events, currentPassword, newEmail) {
    var normalized = String(newEmail || "").trim().toLowerCase();
    var auth = FB && FB.getAuth ? FB.getAuth() : null;
    var sdkUser = auth && !FB.isFileProtocol ? auth.currentUser : null;

    if (
      sdkUser &&
      window.firebase &&
      window.firebase.auth &&
      window.firebase.auth.EmailAuthProvider
    ) {
      var cred = window.firebase.auth.EmailAuthProvider.credential(
        sdkUser.email || session.email,
        currentPassword
      );
      return sdkUser
        .reauthenticateWithCredential(cred)
        .then(function () {
          return sdkUser
            .updateEmail(normalized)
            .then(function () {
              return sdkUser.getIdToken(true);
            })
            .then(function (freshToken) {
              session.idToken = freshToken;
              session.email = normalized;
              Auth.saveAuthSession(session);
              return persistEmailChangeToDatabases(cfg, Auth, session, events, normalized).then(
                function () {
                  return { mode: "updated", email: normalized };
                }
              );
            })
            .catch(function (updErr) {
              var code = updErr && updErr.code ? String(updErr.code) : "";
              if (
                code === "auth/operation-not-allowed" &&
                typeof sdkUser.verifyBeforeUpdateEmail === "function"
              ) {
                return sdkUser.verifyBeforeUpdateEmail(normalized).then(function () {
                  return savePendingEmailMarker(cfg, Auth, session, normalized).then(function () {
                    return { mode: "verify", email: normalized };
                  });
                });
              }
              throw updErr;
            });
        });
    }

    return Auth.firebaseRestAuth(
      "signInWithPassword",
      {
        email: session.email,
        password: currentPassword,
        returnSecureToken: true
      },
      cfg.apiKey
    ).then(function (reauthData) {
      var freshIdToken = reauthData.idToken;
      return Auth.firebaseRestAuth(
        "update",
        {
          idToken: freshIdToken,
          email: normalized,
          returnSecureToken: true
        },
        cfg.apiKey
      )
        .then(function (updatedData) {
          if (updatedData && updatedData.idToken) session.idToken = updatedData.idToken;
          else session.idToken = freshIdToken;
          if (updatedData && updatedData.refreshToken) {
            session.refreshToken = updatedData.refreshToken;
          }
          session.email = normalized;
          Auth.saveAuthSession(session);
          return persistEmailChangeToDatabases(cfg, Auth, session, events, normalized).then(
            function () {
              return { mode: "updated", email: normalized };
            }
          );
        })
        .catch(function (updErr) {
          var code = updErr && updErr.code ? String(updErr.code) : "";
          if (code === "auth/operation-not-allowed") {
            return sendVerifyBeforeUpdateEmailRest(cfg, freshIdToken, normalized).then(
              function () {
                return savePendingEmailMarker(cfg, Auth, session, normalized).then(function () {
                  return { mode: "verify", email: normalized };
                });
              }
            );
          }
          throw updErr;
        });
    });
  }

  function mapPasswordError(Auth, err) {
    var code = err && err.code ? String(err.code) : "";
    if (
      code === "auth/wrong-password" ||
      code === "auth/invalid-credential" ||
      code === "auth/invalid-login-credentials"
    ) {
      return {
        field: "current",
        message: "Girdiğiniz mevcut şifre yanlış. Lütfen kontrol edip tekrar deneyin."
      };
    }
    if (code === "auth/weak-password") {
      return {
        field: "new",
        message:
          "Seçtiğiniz yeni şifre yeterince güçlü değil. En az 8 karakter, 1 harf ve 1 rakam kullanın."
      };
    }
    if (code === "auth/requires-recent-login") {
      return {
        field: "",
        message:
          "Güvenliğiniz için oturumunuzun tazelenmesi gerekiyor. Lütfen çıkış yapıp tekrar giriş yaptıktan sonra şifrenizi değiştirin."
      };
    }
    if (code === "auth/too-many-requests") {
      return {
        field: "",
        message: "Çok fazla başarısız deneme yapıldı. Lütfen birkaç dakika bekleyip tekrar deneyin."
      };
    }
    Auth.logTechnicalError("Üye Şifre Değiştirme", err);
    return {
      field: "",
      message: "Şifre güncelleme işlemi şu anda gerçekleştirilemiyor. Lütfen daha sonra tekrar deneyin."
    };
  }

  function mapEmailChangeError(Auth, err) {
    var code = err && err.code ? String(err.code) : "";
    if (
      code === "auth/wrong-password" ||
      code === "auth/invalid-credential" ||
      code === "auth/invalid-login-credentials"
    ) {
      return {
        field: "password",
        message: "Girdiğiniz mevcut şifre yanlış. Lütfen kontrol edip tekrar deneyin."
      };
    }
    if (code === "auth/email-already-in-use") {
      return {
        field: "email",
        message: "Bu e-posta adresi başka bir hesap tarafından kullanılmaktadır."
      };
    }
    if (code === "auth/invalid-email") {
      return {
        field: "email",
        message: "Lütfen geçerli bir e-posta adresi girin."
      };
    }
    if (code === "auth/requires-recent-login") {
      return {
        field: "",
        message:
          "Güvenliğiniz için oturumunuzun tazelenmesi gerekiyor. Lütfen çıkış yapıp tekrar giriş yaptıktan sonra tekrar deneyin."
      };
    }
    if (code === "auth/too-many-requests") {
      return {
        field: "",
        message: "Çok fazla başarısız deneme yapıldı. Lütfen birkaç dakika bekleyip tekrar deneyin."
      };
    }
    Auth.logTechnicalError("Üye E-posta Değiştirme", err);
    return {
      field: "",
      message: "E-posta güncelleme işlemi şu anda gerçekleştirilemiyor. Lütfen daha sonra tekrar deneyin."
    };
  }

  function initMemberDashboard() {
    var shell = byId("memberShell");
    if (!shell) return;

    var gate = byId("memberGate");
    var viewTitleEl = byId("memberViewTitle");
    var memberNameEl = byId("memberName");
    var memberAvatarEl = byId("memberAvatar");
    var logoutBtn = byId("memberLogoutBtn");
    var toastRegion = byId("memberToastRegion");

    var panelOverview = byId("panelMemberOverview");
    var panelEvents = byId("panelMemberEvents");
    var panelSettings = byId("panelMemberSettings");
    var panelAnnouncements = byId("panelMemberAnnouncements");
    var sidebarNav = byId("memberSidebarNav");
    var navEventsCount = byId("navMemberEventsCount");
    var navAnnouncementsCount = byId("navMemberAnnouncementsCount");

    var welcomeTitleEl = byId("memberWelcomeTitle");
    var durationValueEl = byId("memberDurationValue");
    var joinedDateEl = byId("memberJoinedDate");
    var fullNameValEl = byId("memberFullNameValue");
    var usernameValEl = byId("memberUsernameValue");
    var emailValEl = byId("memberEmailValue");
    var roleValEl = byId("memberRoleValue");

    var shortcutGrid = byId("memberShortcutGrid");
    var announcementsLoading = byId("announcementsLoading");
    var announcementsList = byId("memberAnnouncementsList");
    var announcementsEmpty = byId("announcementsEmpty");
    var announcementsSummaryMeta = byId("memberAnnouncementsSummaryMeta");
    var openAllAnnouncementsBtn = byId("openAllAnnouncementsBtn");
    var announcementsTotalBadge = byId("announcementsTotalBadge");

    var announcementsTabMeta = byId("memberAnnouncementsTabMeta");
    var announcementsTabLoading = byId("memberAnnouncementsTabLoading");
    var announcementsFullList = byId("memberAnnouncementsFullList");
    var announcementsTabEmpty = byId("memberAnnouncementsTabEmpty");

    var participationLoading = byId("memberParticipationLoading");
    var participationList = byId("memberParticipationList");
    var participationEmpty = byId("memberParticipationEmpty");
    var participationMeta = byId("memberParticipationMeta");
    var openAllParticipationBtn = byId("openAllParticipationBtn");
    var participationTotalBadge = byId("participationTotalBadge");

    var participationDialog = byId("memberParticipationDialog");
    var participationDialogSub = byId("participationDialogSub");
    var participationDialogCloseBtn = byId("participationDialogCloseBtn");
    var participationFilterBar = byId("participationFilterBar");
    var pCountAll = byId("pCountAll");
    var pCountAttending = byId("pCountAttending");
    var pCountDeclined = byId("pCountDeclined");
    var allParticipationList = byId("allParticipationList");
    var allParticipationEmpty = byId("allParticipationEmpty");
    var allParticipationEmptyText = byId("allParticipationEmptyText");

    var eventsLoading = byId("memberEventsLoading");
    var eventListEl = byId("memberEventList");
    var eventsEmpty = byId("memberEventsEmpty");
    var eventsMetaEl = byId("memberEventsMeta");

    var eventDialog = byId("memberEventDialog");
    var detailImg = byId("eventDetailImg");
    var detailFallback = byId("eventDetailFallback");
    var detailDate = byId("eventDetailDate");
    var detailEndedBadge = byId("eventDetailEndedBadge");
    var detailCloseBtn = byId("eventDetailCloseBtn");
    var detailTitle = byId("eventDetailTitle");
    var detailCreator = byId("eventDetailCreator");
    var detailLockNote = byId("eventDetailLockNote");
    var detailDesc = byId("eventDetailDesc");
    var detailAttendBtn = byId("eventDetailAttendBtn");
    var detailDeclineBtn = byId("eventDetailDeclineBtn");
    var detailAttendCount = byId("eventDetailAttendCount");
    var detailDeclineCount = byId("eventDetailDeclineCount");

    var settingsProfileCard = byId("settingsProfileCard");
    var settingsUsernameCard = byId("settingsUsernameCard");
    var settingsEmailCard = byId("settingsEmailCard");
    var settingsPasswordCard = byId("settingsPasswordCard");

    var profileForm = byId("memberProfileForm");
    var firstNameInput = byId("memberFirstName");
    var firstNameError = byId("memberFirstNameError");
    var lastNameInput = byId("memberLastName");
    var lastNameError = byId("memberLastNameError");
    var profileSubmitBtn = byId("memberProfileSubmitBtn");

    var usernameForm = byId("memberUsernameForm");
    var currentUsernameEl = byId("settingsCurrentUsername");
    var newUsernameInput = byId("memberNewUsername");
    var newUsernameError = byId("memberNewUsernameError");
    var usernameSubmitBtn = byId("memberUsernameSubmitBtn");

    var emailForm = byId("memberEmailForm");
    var currentEmailEl = byId("settingsCurrentEmail");
    var emailPendingNote = byId("memberEmailPendingNote");
    var newEmailInput = byId("memberNewEmail");
    var newEmailError = byId("memberNewEmailError");
    var emailPasswordInput = byId("memberEmailPassword");
    var emailPasswordError = byId("memberEmailPasswordError");
    var emailSubmitBtn = byId("memberEmailSubmitBtn");

    var passwordForm = byId("memberPasswordForm");
    var currentPwInput = byId("memberCurrentPassword");
    var currentPwError = byId("memberCurrentPasswordError");
    var newPwInput = byId("memberNewPassword");
    var newPwError = byId("memberNewPasswordError");
    var confirmPwInput = byId("memberConfirmPassword");
    var confirmPwError = byId("memberConfirmPasswordError");
    var passwordSubmitBtn = byId("memberPasswordSubmitBtn");

    var UI = window.AtaturkUI;
    var FB = window.AtaturkFirebase;
    var Auth = window.AtaturkAuth;
    var cfg = FB && FB.config ? FB.config : window.firebaseConfig;
    var auth = FB && FB.getAuth ? FB.getAuth() : null;

    var PANELS = {
      overview: { el: panelOverview, title: "Genel Bakış" },
      events: { el: panelEvents, title: "Etkinlikler" },
      settings: { el: panelSettings, title: "Hesap Ayarları" },
      announcements: { el: panelAnnouncements, title: "Duyurular" }
    };

    var SETTINGS_TARGETS = {
      profile: { card: settingsProfileCard, focusEl: firstNameInput },
      username: { card: settingsUsernameCard, focusEl: newUsernameInput },
      email: { card: settingsEmailCard, focusEl: newEmailInput },
      password: { card: settingsPasswordCard, focusEl: currentPwInput }
    };

    var state = {
      session: null,
      profile: null,
      events: [],
      eventsById: {},
      busyEventIds: {},
      activeModalEventId: "",
      modalClosingTimer: null,
      participationFilter: "all",
      participationClosingTimer: null,
      highlightTimer: null
    };

    var PARTICIPATION_PREVIEW_LIMIT = 3;
    var ANNOUNCEMENTS_PREVIEW_LIMIT = 3;

    initMemberTypewriter();

    function showToast(text, kind) {
      if (!toastRegion) return;
      var item = document.createElement("div");
      item.className = "toast-item toast-item--" + (kind || "info");
      item.textContent = String(text || "");
      toastRegion.appendChild(item);
      window.setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 4200);
    }

    function redirectToLogin() {
      Auth.signOutQuietly(FB).then(function () {
        window.location.replace("./index.html");
      });
    }

    function switchPanel(panelKey) {
      var target = PANELS[panelKey] ? panelKey : "overview";
      if (sidebarNav) {
        var btns = sidebarNav.querySelectorAll(".nav-item[data-panel]");
        for (var i = 0; i < btns.length; i++) {
          var active = btns[i].getAttribute("data-panel") === target;
          btns[i].classList.toggle("is-active", active);
          if (active) btns[i].setAttribute("aria-current", "page");
          else btns[i].removeAttribute("aria-current");
        }
      }
      if (viewTitleEl) {
        viewTitleEl.textContent = PANELS[target].title;
      }
      var keys = Object.keys(PANELS);
      for (var j = 0; j < keys.length; j++) {
        var key = keys[j];
        var el = PANELS[key].el;
        if (!el) continue;
        if (key === target) el.removeAttribute("hidden");
        else el.setAttribute("hidden", "hidden");
      }
    }

    function navigateToSettingsSection(targetKey) {
      switchPanel("settings");
      var spec = SETTINGS_TARGETS[targetKey];
      if (!spec || !spec.card) return;

      var allCards = [
        settingsProfileCard,
        settingsUsernameCard,
        settingsEmailCard,
        settingsPasswordCard
      ];
      for (var i = 0; i < allCards.length; i++) {
        if (allCards[i]) allCards[i].classList.remove("is-highlighted");
      }

      if (state.highlightTimer) {
        window.clearTimeout(state.highlightTimer);
        state.highlightTimer = null;
      }

      spec.card.classList.add("is-highlighted");
      if (typeof spec.card.scrollIntoView === "function") {
        spec.card.scrollIntoView({
          behavior: isReducedMotion() ? "auto" : "smooth",
          block: "center"
        });
      }

      if (spec.focusEl && typeof spec.focusEl.focus === "function") {
        window.setTimeout(function () {
          try {
            spec.focusEl.focus({ preventScroll: true });
          } catch (e) {
            spec.focusEl.focus();
          }
        }, 220);
      }

      state.highlightTimer = window.setTimeout(function () {
        spec.card.classList.remove("is-highlighted");
        state.highlightTimer = null;
      }, 1600);
    }

    if (sidebarNav) {
      sidebarNav.addEventListener("click", function (e) {
        var btn = e.target && e.target.closest ? e.target.closest(".nav-item[data-panel]") : null;
        if (!btn) return;
        switchPanel(btn.getAttribute("data-panel"));
      });
    }

    if (openAllAnnouncementsBtn) {
      openAllAnnouncementsBtn.addEventListener("click", function () {
        switchPanel("announcements");
      });
    }

    if (shortcutGrid) {
      shortcutGrid.addEventListener("click", function (e) {
        var btn =
          e.target && e.target.closest ? e.target.closest("[data-settings-target]") : null;
        if (!btn) return;
        navigateToSettingsSection(btn.getAttribute("data-settings-target"));
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        UI.setButtonLoading(logoutBtn, true, "Çıkış yapılıyor...", "Çıkış Yap");
        redirectToLogin();
      });
    }

    function renderProfileUI() {
      var profile = state.profile;
      var session = state.session;
      if (!profile || !session) return;

      var fullName =
        [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim() ||
        (profile.username ? "@" + profile.username : profile.email || "Üye");

      if (memberNameEl) memberNameEl.textContent = fullName;
      if (memberAvatarEl) {
        memberAvatarEl.textContent = initialsOf(
          profile.firstName || fullName,
          profile.lastName || "",
          "Ü"
        );
      }
      if (welcomeTitleEl) {
        welcomeTitleEl.textContent = "Hoş Geldin, " + fullName;
      }
      if (fullNameValEl) fullNameValEl.textContent = fullName;
      if (usernameValEl) {
        usernameValEl.textContent = profile.username ? "@" + profile.username : "—";
      }
      if (emailValEl) emailValEl.textContent = profile.email || session.email || "—";
      if (roleValEl) roleValEl.textContent = "Üye (Onaylı)";

      var joinedDt = parseTimestampToDate(profile.createdAt);
      if (durationValueEl) {
        durationValueEl.textContent = formatMembershipDuration(joinedDt);
      }
      if (joinedDateEl) {
        joinedDateEl.textContent = "Kayıt Tarihi: " + formatTurkishDate(joinedDt);
      }

      if (firstNameInput) firstNameInput.value = profile.firstName || "";
      if (lastNameInput) lastNameInput.value = profile.lastName || "";
      if (currentUsernameEl) {
        currentUsernameEl.textContent = profile.username ? "@" + profile.username : "—";
      }
      if (currentEmailEl) {
        currentEmailEl.textContent = profile.email || session.email || "—";
      }
      if (emailPendingNote) {
        if (
          profile.pendingEmail &&
          profile.pendingEmail.toLowerCase() !== String(profile.email || "").toLowerCase()
        ) {
          emailPendingNote.textContent =
            profile.pendingEmail +
            " adresi için doğrulama bağlantısı gönderildi. Yeni adresinizdeki bağlantıyı onayladıktan sonra tekrar giriş yaptığınızda e-postanız otomatik güncellenir.";
          emailPendingNote.removeAttribute("hidden");
        } else {
          emailPendingNote.textContent = "";
          emailPendingNote.setAttribute("hidden", "hidden");
        }
      }
    }

    function formatAnnouncementDisplayDate(a) {
      if (a && a.announcementDate && /^\d{4}-\d{2}-\d{2}$/.test(String(a.announcementDate))) {
        return formatTurkishEventDate(a.announcementDate);
      }
      return formatTurkishDate(parseTimestampToDate(a && a.createdAt));
    }

    function renderAnnouncements(items) {
      var list = Array.isArray(items) ? items : [];

      if (navAnnouncementsCount) {
        if (list.length > 0) {
          navAnnouncementsCount.textContent = String(list.length);
          navAnnouncementsCount.removeAttribute("hidden");
        } else {
          navAnnouncementsCount.setAttribute("hidden", "hidden");
        }
      }

      if (announcementsTotalBadge) {
        announcementsTotalBadge.textContent = String(list.length);
      }
      if (openAllAnnouncementsBtn) {
        if (list.length > 0) openAllAnnouncementsBtn.removeAttribute("hidden");
        else openAllAnnouncementsBtn.setAttribute("hidden", "hidden");
      }

      if (announcementsSummaryMeta) {
        if (list.length === 0) {
          announcementsSummaryMeta.textContent =
            "Topluluk yönetiminden yayınlanan en güncel duyurular.";
        } else if (list.length > ANNOUNCEMENTS_PREVIEW_LIMIT) {
          announcementsSummaryMeta.textContent =
            "Toplam " +
            list.length +
            " duyurudan en güncel " +
            ANNOUNCEMENTS_PREVIEW_LIMIT +
            " tanesi gösteriliyor. Tümünü görmek için Duyurular sekmesine geçebilirsiniz.";
        } else {
          announcementsSummaryMeta.textContent =
            "Toplam " + list.length + " güncel duyuru listeleniyor.";
        }
      }

      if (announcementsLoading) announcementsLoading.setAttribute("hidden", "hidden");
      if (announcementsList) {
        announcementsList.textContent = "";
        if (list.length === 0) {
          if (announcementsEmpty) announcementsEmpty.removeAttribute("hidden");
        } else {
          if (announcementsEmpty) announcementsEmpty.setAttribute("hidden", "hidden");
          var preview = list.slice(0, ANNOUNCEMENTS_PREVIEW_LIMIT);
          var summaryFrag = document.createDocumentFragment();
          for (var i = 0; i < preview.length; i++) {
            var a = preview[i];
            var li = document.createElement("li");
            li.className = "announcement-item";

            var body = document.createElement("div");
            body.className = "announcement-content";

            var t = document.createElement("p");
            t.className = "announcement-title";
            t.textContent = a.title || "Duyuru";

            body.appendChild(t);
            if (a.content) {
              var p = document.createElement("p");
              p.className = "announcement-body";
              p.textContent = a.content;
              body.appendChild(p);
            }

            var dtEl = document.createElement("span");
            dtEl.className = "announcement-date";
            dtEl.textContent = formatAnnouncementDisplayDate(a);

            li.appendChild(body);
            li.appendChild(dtEl);
            summaryFrag.appendChild(li);
          }
          announcementsList.appendChild(summaryFrag);
        }
      }

      if (announcementsTabLoading) announcementsTabLoading.setAttribute("hidden", "hidden");
      if (announcementsTabMeta) {
        announcementsTabMeta.textContent =
          list.length > 0
            ? "Toplam " + list.length + " resmi duyuru en yeniden eskiye listeleniyor."
            : "Topluluk yönetiminden yayınlanan tüm resmi duyurular en yeniden eskiye listelenir.";
      }

      if (announcementsFullList) {
        announcementsFullList.textContent = "";
        if (list.length === 0) {
          if (announcementsTabEmpty) announcementsTabEmpty.removeAttribute("hidden");
        } else {
          if (announcementsTabEmpty) announcementsTabEmpty.setAttribute("hidden", "hidden");
          var fullFrag = document.createDocumentFragment();
          for (var j = 0; j < list.length; j++) {
            var item = list[j];
            var card = document.createElement("article");
            card.className = "member-announcement-card";

            var head = document.createElement("div");
            head.className = "member-announcement-head";

            var dateBadge = document.createElement("span");
            dateBadge.className = "announcement-card-date-badge";
            dateBadge.textContent = formatAnnouncementDisplayDate(item);
            head.appendChild(dateBadge);

            var title = document.createElement("h3");
            title.className = "event-card-title";
            title.textContent = item.title || "Duyuru";

            var desc = document.createElement("p");
            desc.className = "member-announcement-desc";
            desc.textContent = item.content || "";

            var footer = document.createElement("footer");
            footer.className = "member-announcement-footer";

            var creator = document.createElement("p");
            creator.className = "event-card-creator";
            creator.textContent =
              "Duyuruyu Oluşturan: " + (item.creatorName || "Topluluk Yönetimi");

            footer.appendChild(creator);

            card.appendChild(head);
            card.appendChild(title);
            card.appendChild(desc);
            card.appendChild(footer);
            fullFrag.appendChild(card);
          }
          announcementsFullList.appendChild(fullFrag);
        }
      }
    }

    function countEventResponses(ev) {
      var responses = ev && ev.responses && typeof ev.responses === "object" ? ev.responses : {};
      var attendCount = 0;
      var declineCount = 0;
      var keys = Object.keys(responses);
      for (var i = 0; i < keys.length; i++) {
        var r = responses[keys[i]];
        if (!r || typeof r !== "object") continue;
        if (r.status === "attending") attendCount++;
        else if (r.status === "declined") declineCount++;
      }
      var myResp =
        state.session && responses[state.session.uid]
          ? responses[state.session.uid].status
          : "";
      return {
        attendCount: attendCount,
        declineCount: declineCount,
        myResp: myResp
      };
    }

    function buildMemberEventCard(ev) {
      var closure = getEventClosureState(ev);
      var counts = countEventResponses(ev);

      var article = document.createElement("article");
      article.className =
        "event-card event-card--interactive" + (closure.isEnded ? " is-expired" : "");
      article.setAttribute("data-event-id", ev.id);

      var media = document.createElement("div");
      media.className = "event-card-media";

      if (ev.photoUrl) {
        var img = document.createElement("img");
        img.className = "event-card-img";
        img.src = ev.photoUrl;
        img.alt = ev.title ? ev.title + " etkinlik görseli" : "Etkinlik görseli";
        img.loading = "lazy";
        media.appendChild(img);
      } else {
        var fb = document.createElement("div");
        fb.className = "event-card-fallback";
        fb.setAttribute("aria-hidden", "true");
        media.appendChild(fb);
      }

      var dateBadge = document.createElement("span");
      dateBadge.className = "event-date-badge";
      dateBadge.textContent = formatTurkishEventDate(ev.eventDate);
      media.appendChild(dateBadge);

      if (closure.isEnded) {
        var expBadge = document.createElement("span");
        expBadge.className =
          "event-expired-badge" + (closure.isClosed ? " event-expired-badge--closed" : "");
        expBadge.textContent = closure.badgeLabel;
        media.appendChild(expBadge);
      }

      var detailHint = document.createElement("span");
      detailHint.className = "event-detail-hint";
      detailHint.setAttribute("aria-hidden", "true");
      detailHint.textContent = "Detayları Gör";
      media.appendChild(detailHint);

      var body = document.createElement("div");
      body.className = "event-card-body";

      var title = document.createElement("h3");
      title.className = "event-card-title";
      var titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "event-card-title-btn";
      titleBtn.setAttribute("data-open-event", ev.id);
      titleBtn.textContent = ev.title || "Etkinlik";
      title.appendChild(titleBtn);

      var desc = document.createElement("p");
      desc.className = "event-card-desc";
      desc.textContent = ev.description || "";

      var footer = document.createElement("footer");
      footer.className = "event-card-footer";

      var creator = document.createElement("p");
      creator.className = "event-card-creator";
      creator.textContent = "Etkinliği Oluşturan: " + (ev.creatorName || "Topluluk Yönetimi");

      var rsvpBar = document.createElement("div");
      rsvpBar.className = "event-rsvp-bar";
      rsvpBar.setAttribute("role", "group");
      rsvpBar.setAttribute("aria-label", (ev.title || "Etkinlik") + " katılım yanıtı");

      var lockReason = closure.isClosed
        ? "Bu etkinlik yetkili tarafından kapatılmıştır."
        : "Bu etkinliğin süresi dolmuştur.";

      var attendBtn = document.createElement("button");
      attendBtn.type = "button";
      attendBtn.className =
        "event-rsvp-btn event-rsvp-btn--attend" +
        (counts.myResp === "attending" ? " is-selected" : "");
      attendBtn.setAttribute("data-rsvp", "attending");
      attendBtn.setAttribute("data-event-id", ev.id);
      attendBtn.setAttribute("aria-pressed", counts.myResp === "attending" ? "true" : "false");
      if (closure.isEnded) {
        attendBtn.disabled = true;
        attendBtn.setAttribute("aria-disabled", "true");
        attendBtn.title = lockReason;
      }

      var aLbl = document.createElement("span");
      aLbl.textContent = "Katılıyorum";
      var aCnt = document.createElement("span");
      aCnt.className = "rsvp-count";
      aCnt.textContent = String(counts.attendCount);
      attendBtn.appendChild(aLbl);
      attendBtn.appendChild(aCnt);

      var declineBtn = document.createElement("button");
      declineBtn.type = "button";
      declineBtn.className =
        "event-rsvp-btn event-rsvp-btn--decline" +
        (counts.myResp === "declined" ? " is-selected" : "");
      declineBtn.setAttribute("data-rsvp", "declined");
      declineBtn.setAttribute("data-event-id", ev.id);
      declineBtn.setAttribute("aria-pressed", counts.myResp === "declined" ? "true" : "false");
      if (closure.isEnded) {
        declineBtn.disabled = true;
        declineBtn.setAttribute("aria-disabled", "true");
        declineBtn.title = lockReason;
      }

      var dLbl = document.createElement("span");
      dLbl.textContent = "Katılmıyorum";
      var dCnt = document.createElement("span");
      dCnt.className = "rsvp-count";
      dCnt.textContent = String(counts.declineCount);
      declineBtn.appendChild(dLbl);
      declineBtn.appendChild(dCnt);

      rsvpBar.appendChild(attendBtn);
      rsvpBar.appendChild(declineBtn);

      footer.appendChild(creator);
      footer.appendChild(rsvpBar);

      body.appendChild(title);
      body.appendChild(desc);
      body.appendChild(footer);

      article.appendChild(media);
      article.appendChild(body);
      return article;
    }

    function getRespondedEventsList() {
      if (!state.session) return [];
      var responded = [];
      for (var i = 0; i < state.events.length; i++) {
        var ev = state.events[i];
        var resp =
          ev.responses && typeof ev.responses === "object"
            ? ev.responses[state.session.uid]
            : null;
        if (!resp || (resp.status !== "attending" && resp.status !== "declined")) {
          continue;
        }
        responded.push({ event: ev, status: resp.status });
      }
      return responded;
    }

    function buildParticipationRow(item) {
      var evObj = item.event;
      var closure = getEventClosureState(evObj);
      var isAttend = item.status === "attending";

      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "participation-item-btn";
      btn.setAttribute("data-open-event", evObj.id);

      var info = document.createElement("div");
      info.className = "participation-item-info";

      var titleEl = document.createElement("span");
      titleEl.className = "participation-item-title";
      titleEl.textContent = evObj.title || "Etkinlik";

      var metaEl = document.createElement("span");
      metaEl.className = "participation-item-meta";
      metaEl.textContent =
        formatTurkishEventDate(evObj.eventDate) +
        " · " +
        (evObj.creatorName || "Topluluk Yönetimi");

      info.appendChild(titleEl);
      info.appendChild(metaEl);

      var badges = document.createElement("div");
      badges.className = "participation-badges";

      var statePill = document.createElement("span");
      statePill.className =
        "participation-state-pill " +
        (closure.isEnded
          ? "participation-state-pill--ended"
          : "participation-state-pill--active");
      statePill.textContent = closure.isEnded ? closure.badgeLabel : "Aktif";

      var choicePill = document.createElement("span");
      choicePill.className =
        "participation-choice-pill " +
        (isAttend
          ? "participation-choice-pill--attending"
          : "participation-choice-pill--declined");
      choicePill.textContent = isAttend ? "Katılıyorum" : "Katılmıyorum";

      badges.appendChild(statePill);
      badges.appendChild(choicePill);

      btn.appendChild(info);
      btn.appendChild(badges);
      li.appendChild(btn);
      return li;
    }

    function renderParticipationModal() {
      if (!allParticipationList) return;
      var allItems = getRespondedEventsList();
      var attendCount = 0;
      var declineCount = 0;
      for (var i = 0; i < allItems.length; i++) {
        if (allItems[i].status === "attending") attendCount++;
        else if (allItems[i].status === "declined") declineCount++;
      }

      if (pCountAll) pCountAll.textContent = String(allItems.length);
      if (pCountAttending) pCountAttending.textContent = String(attendCount);
      if (pCountDeclined) pCountDeclined.textContent = String(declineCount);

      if (participationDialogSub) {
        participationDialogSub.textContent =
          "Toplam " +
          allItems.length +
          " etkinlik (" +
          attendCount +
          " Katılıyorum, " +
          declineCount +
          " Katılmıyorum).";
      }

      if (participationFilterBar) {
        var fBtns = participationFilterBar.querySelectorAll("[data-p-filter]");
        for (var k = 0; k < fBtns.length; k++) {
          var active = fBtns[k].getAttribute("data-p-filter") === state.participationFilter;
          fBtns[k].classList.toggle("is-active", active);
          fBtns[k].setAttribute("aria-pressed", active ? "true" : "false");
        }
      }

      var filtered = allItems.filter(function (item) {
        if (state.participationFilter === "all") return true;
        return item.status === state.participationFilter;
      });

      allParticipationList.textContent = "";
      if (filtered.length === 0) {
        if (allParticipationEmpty && allParticipationEmptyText) {
          allParticipationEmptyText.textContent =
            state.participationFilter === "attending"
              ? "“Katılıyorum” yanıtı verdiğiniz bir etkinlik bulunmuyor."
              : state.participationFilter === "declined"
              ? "“Katılmıyorum” yanıtı verdiğiniz bir etkinlik bulunmuyor."
              : "Henüz hiçbir etkinliğe katılım yanıtı vermediniz.";
          allParticipationEmpty.removeAttribute("hidden");
        }
        return;
      }

      if (allParticipationEmpty) allParticipationEmpty.setAttribute("hidden", "hidden");
      var frag = document.createDocumentFragment();
      for (var j = 0; j < filtered.length; j++) {
        frag.appendChild(buildParticipationRow(filtered[j]));
      }
      allParticipationList.appendChild(frag);
    }

    function openParticipationModal() {
      if (!participationDialog) return;
      if (state.participationClosingTimer) {
        window.clearTimeout(state.participationClosingTimer);
        state.participationClosingTimer = null;
      }
      state.participationFilter = "all";
      renderParticipationModal();

      participationDialog.classList.remove("is-closing", "is-open");
      if (!participationDialog.open) {
        if (typeof participationDialog.showModal === "function") {
          participationDialog.showModal();
        } else {
          participationDialog.setAttribute("open", "open");
        }
      }

      if (isReducedMotion()) {
        participationDialog.classList.add("is-open");
      } else {
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            participationDialog.classList.add("is-open");
          });
        });
      }
    }

    function closeParticipationModal(onClosed) {
      if (!participationDialog || !participationDialog.open) {
        if (typeof onClosed === "function") onClosed();
        return;
      }

      if (isReducedMotion()) {
        participationDialog.classList.remove("is-open", "is-closing");
        if (typeof participationDialog.close === "function") participationDialog.close();
        else participationDialog.removeAttribute("open");
        if (typeof onClosed === "function") onClosed();
        return;
      }

      if (participationDialog.classList.contains("is-closing")) return;
      participationDialog.classList.remove("is-open");
      participationDialog.classList.add("is-closing");

      state.participationClosingTimer = window.setTimeout(function () {
        state.participationClosingTimer = null;
        participationDialog.classList.remove("is-closing");
        if (typeof participationDialog.close === "function") participationDialog.close();
        else participationDialog.removeAttribute("open");
        if (typeof onClosed === "function") onClosed();
      }, 220);
    }

    function renderParticipationSummary() {
      if (participationLoading) participationLoading.setAttribute("hidden", "hidden");
      if (!participationList || !state.session) return;
      participationList.textContent = "";

      var responded = getRespondedEventsList();

      if (participationTotalBadge) {
        participationTotalBadge.textContent = String(responded.length);
      }

      if (openAllParticipationBtn) {
        if (responded.length > 0) openAllParticipationBtn.removeAttribute("hidden");
        else openAllParticipationBtn.setAttribute("hidden", "hidden");
      }

      if (participationMeta) {
        if (responded.length === 0) {
          participationMeta.textContent =
            "Yanıt verdiğiniz etkinlikler burada özetlenir.";
        } else if (responded.length > PARTICIPATION_PREVIEW_LIMIT) {
          participationMeta.textContent =
            "Toplam " +
            responded.length +
            " etkinlikten en güncel " +
            PARTICIPATION_PREVIEW_LIMIT +
            " tanesi gösteriliyor. Hepsi için sağdaki butona tıklayın.";
        } else {
          participationMeta.textContent =
            "Toplam " +
            responded.length +
            " etkinlikte katılım yanıtınız bulunuyor.";
        }
      }

      if (responded.length === 0) {
        if (participationEmpty) participationEmpty.removeAttribute("hidden");
      } else {
        if (participationEmpty) participationEmpty.setAttribute("hidden", "hidden");
        var preview = responded.slice(0, PARTICIPATION_PREVIEW_LIMIT);
        var frag = document.createDocumentFragment();
        for (var j = 0; j < preview.length; j++) {
          frag.appendChild(buildParticipationRow(preview[j]));
        }
        participationList.appendChild(frag);
      }

      if (participationDialog && participationDialog.open) {
        renderParticipationModal();
      }
    }

    function syncEventDetailModalContent() {
      if (!eventDialog || !state.activeModalEventId) return;
      var ev = state.eventsById[state.activeModalEventId];
      if (!ev) return;

      var closure = getEventClosureState(ev);
      var counts = countEventResponses(ev);

      if (ev.photoUrl && detailImg) {
        detailImg.src = ev.photoUrl;
        detailImg.alt = ev.title ? ev.title + " etkinlik fotoğrafı" : "Etkinlik fotoğrafı";
        detailImg.removeAttribute("hidden");
        if (detailFallback) detailFallback.setAttribute("hidden", "hidden");
      } else {
        if (detailImg) {
          detailImg.removeAttribute("src");
          detailImg.setAttribute("hidden", "hidden");
        }
        if (detailFallback) detailFallback.removeAttribute("hidden");
      }

      if (detailDate) detailDate.textContent = formatTurkishEventDate(ev.eventDate);

      if (detailEndedBadge) {
        if (closure.isEnded) {
          detailEndedBadge.textContent = closure.badgeLabel;
          detailEndedBadge.className =
            "event-expired-badge event-detail-ended" +
            (closure.isClosed ? " event-expired-badge--closed" : "");
          detailEndedBadge.removeAttribute("hidden");
        } else {
          detailEndedBadge.textContent = "";
          detailEndedBadge.setAttribute("hidden", "hidden");
        }
      }

      if (detailTitle) detailTitle.textContent = ev.title || "Etkinlik";
      if (detailCreator) {
        detailCreator.textContent =
          "Etkinliği Oluşturan: " + (ev.creatorName || "Topluluk Yönetimi");
      }
      if (detailDesc) detailDesc.textContent = ev.description || "";

      if (detailLockNote) {
        if (closure.isClosed) {
          detailLockNote.textContent =
            "Bu etkinlik yetkili tarafından kapatılmıştır. Katılım yanıtları kilitlenmiştir.";
          detailLockNote.removeAttribute("hidden");
        } else if (closure.isExpired) {
          detailLockNote.textContent =
            "Bu etkinliğin tarihi geçmiştir. Süresi dolan etkinliklerde katılım yanıtı değiştirilemez.";
          detailLockNote.removeAttribute("hidden");
        } else {
          detailLockNote.textContent = "";
          detailLockNote.setAttribute("hidden", "hidden");
        }
      }

      if (detailAttendCount) detailAttendCount.textContent = String(counts.attendCount);
      if (detailDeclineCount) detailDeclineCount.textContent = String(counts.declineCount);

      if (detailAttendBtn) {
        detailAttendBtn.classList.toggle("is-selected", counts.myResp === "attending");
        detailAttendBtn.setAttribute(
          "aria-pressed",
          counts.myResp === "attending" ? "true" : "false"
        );
        detailAttendBtn.disabled = closure.isEnded;
        detailAttendBtn.setAttribute("aria-disabled", closure.isEnded ? "true" : "false");
      }

      if (detailDeclineBtn) {
        detailDeclineBtn.classList.toggle("is-selected", counts.myResp === "declined");
        detailDeclineBtn.setAttribute(
          "aria-pressed",
          counts.myResp === "declined" ? "true" : "false"
        );
        detailDeclineBtn.disabled = closure.isEnded;
        detailDeclineBtn.setAttribute("aria-disabled", closure.isEnded ? "true" : "false");
      }
    }

    function openEventDetailModal(eventId) {
      var ev = state.eventsById[eventId];
      if (!ev || !eventDialog) return;

      if (state.modalClosingTimer) {
        window.clearTimeout(state.modalClosingTimer);
        state.modalClosingTimer = null;
      }

      state.activeModalEventId = eventId;
      syncEventDetailModalContent();

      var shellEl = eventDialog.querySelector(".event-detail-shell");
      if (shellEl) shellEl.scrollTop = 0;

      eventDialog.classList.remove("is-closing", "is-open");
      if (!eventDialog.open) {
        if (typeof eventDialog.showModal === "function") {
          eventDialog.showModal();
        } else {
          eventDialog.setAttribute("open", "open");
        }
      }

      if (isReducedMotion()) {
        eventDialog.classList.add("is-open");
      } else {
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            eventDialog.classList.add("is-open");
          });
        });
      }
    }

    function closeEventDetailModal() {
      if (!eventDialog || !eventDialog.open) return;

      if (isReducedMotion()) {
        eventDialog.classList.remove("is-open", "is-closing");
        if (typeof eventDialog.close === "function") eventDialog.close();
        else eventDialog.removeAttribute("open");
        state.activeModalEventId = "";
        return;
      }

      if (eventDialog.classList.contains("is-closing")) return;
      eventDialog.classList.remove("is-open");
      eventDialog.classList.add("is-closing");

      state.modalClosingTimer = window.setTimeout(function () {
        state.modalClosingTimer = null;
        eventDialog.classList.remove("is-closing");
        if (typeof eventDialog.close === "function") eventDialog.close();
        else eventDialog.removeAttribute("open");
        state.activeModalEventId = "";
      }, 220);
    }

    if (detailCloseBtn) {
      detailCloseBtn.addEventListener("click", closeEventDetailModal);
    }

    if (eventDialog) {
      eventDialog.addEventListener("click", function (e) {
        if (e.target === eventDialog) {
          closeEventDetailModal();
        }
      });

      eventDialog.addEventListener("cancel", function (e) {
        e.preventDefault();
        closeEventDetailModal();
      });
    }

    function renderEvents() {
      if (eventsLoading) eventsLoading.setAttribute("hidden", "hidden");
      if (!eventListEl) return;
      eventListEl.textContent = "";

      if (navEventsCount) {
        if (state.events.length > 0) {
          navEventsCount.textContent = String(state.events.length);
          navEventsCount.removeAttribute("hidden");
        } else {
          navEventsCount.setAttribute("hidden", "hidden");
        }
      }

      if (eventsMetaEl) {
        eventsMetaEl.textContent =
          state.events.length > 0
            ? "Toplam " +
              state.events.length +
              " etkinlik listeleniyor. Ayrıntıları görmek için kartlara tıklayabilirsiniz."
            : "Yaklaşan etkinlikler için “Katılıyorum” veya “Katılmıyorum” yanıtınızı bildirebilirsiniz.";
      }

      if (state.events.length === 0) {
        if (eventsEmpty) eventsEmpty.removeAttribute("hidden");
      } else {
        if (eventsEmpty) eventsEmpty.setAttribute("hidden", "hidden");
        var frag = document.createDocumentFragment();
        for (var i = 0; i < state.events.length; i++) {
          frag.appendChild(buildMemberEventCard(state.events[i]));
        }
        eventListEl.appendChild(frag);
      }

      renderParticipationSummary();
      if (eventDialog && eventDialog.open && state.activeModalEventId) {
        syncEventDetailModalContent();
      }
    }

    function handleRsvpAction(eventId, nextStatus) {
      if (!state.session || !state.profile) return;
      var ev = state.eventsById[eventId];
      if (!ev || state.busyEventIds[eventId]) return;

      var localClosure = getEventClosureState(ev);
      if (localClosure.isEnded) {
        showToast(
          localClosure.isClosed
            ? "Bu etkinlik yetkili tarafından kapatıldığı için katılım yanıtı verilemez."
            : "Bu etkinliğin süresi dolduğu için katılım yanıtı değiştirilemez.",
          "error"
        );
        return;
      }

      state.busyEventIds[eventId] = true;

      verifyEventOpenRemote(cfg, Auth, state.session, eventId)
        .then(function (closedRemotely) {
          if (closedRemotely) {
            ev.isClosed = true;
            ev.status = "closed";
            delete state.busyEventIds[eventId];
            renderEvents();
            showToast(
              "Bu etkinlik yetkili tarafından kapatıldığı için katılım yanıtı verilemez.",
              "error"
            );
            return null;
          }

          return saveMemberRsvp(cfg, Auth, state.session, state.profile, eventId, nextStatus)
            .then(function (saved) {
              delete state.busyEventIds[eventId];
              if (!ev.responses || typeof ev.responses !== "object") ev.responses = {};
              ev.responses[saved.uid] = saved;
              renderEvents();
              showToast(
                nextStatus === "attending"
                  ? "Katılım yanıtınız “Katılıyorum” olarak kaydedildi."
                  : "Katılım yanıtınız “Katılmıyorum” olarak kaydedildi.",
                "success"
              );
            });
        })
        .catch(function (err) {
          delete state.busyEventIds[eventId];
          Auth.logTechnicalError("Üye RSVP", err);
          showToast("Katılım yanıtınız kaydedilemedi. Lütfen tekrar deneyin.", "error");
        });
    }

    if (eventListEl) {
      eventListEl.addEventListener("click", function (e) {
        var rsvpBtn = e.target && e.target.closest ? e.target.closest("button[data-rsvp]") : null;
        if (rsvpBtn) {
          if (!rsvpBtn.disabled) {
            handleRsvpAction(
              rsvpBtn.getAttribute("data-event-id"),
              rsvpBtn.getAttribute("data-rsvp")
            );
          }
          return;
        }

        var cardEl = e.target && e.target.closest ? e.target.closest(".event-card[data-event-id]") : null;
        if (cardEl) {
          openEventDetailModal(cardEl.getAttribute("data-event-id"));
        }
      });
    }

    if (participationList) {
      participationList.addEventListener("click", function (e) {
        var btn =
          e.target && e.target.closest ? e.target.closest("[data-open-event]") : null;
        if (!btn) return;
        openEventDetailModal(btn.getAttribute("data-open-event"));
      });
    }

    if (openAllParticipationBtn) {
      openAllParticipationBtn.addEventListener("click", openParticipationModal);
    }

    if (participationDialogCloseBtn) {
      participationDialogCloseBtn.addEventListener("click", function () {
        closeParticipationModal();
      });
    }

    if (participationDialog) {
      participationDialog.addEventListener("click", function (e) {
        if (e.target === participationDialog) {
          closeParticipationModal();
        }
      });

      participationDialog.addEventListener("cancel", function (e) {
        e.preventDefault();
        closeParticipationModal();
      });
    }

    if (participationFilterBar) {
      participationFilterBar.addEventListener("click", function (e) {
        var btn =
          e.target && e.target.closest ? e.target.closest("[data-p-filter]") : null;
        if (!btn) return;
        state.participationFilter = btn.getAttribute("data-p-filter") || "all";
        renderParticipationModal();
      });
    }

    if (allParticipationList) {
      allParticipationList.addEventListener("click", function (e) {
        var btn =
          e.target && e.target.closest ? e.target.closest("[data-open-event]") : null;
        if (!btn) return;
        var eventId = btn.getAttribute("data-open-event");
        closeParticipationModal(function () {
          openEventDetailModal(eventId);
        });
      });
    }

    if (detailAttendBtn) {
      detailAttendBtn.addEventListener("click", function () {
        if (detailAttendBtn.disabled || !state.activeModalEventId) return;
        handleRsvpAction(state.activeModalEventId, "attending");
      });
    }

    if (detailDeclineBtn) {
      detailDeclineBtn.addEventListener("click", function () {
        if (detailDeclineBtn.disabled || !state.activeModalEventId) return;
        handleRsvpAction(state.activeModalEventId, "declined");
      });
    }

    [
      [firstNameInput, firstNameError],
      [lastNameInput, lastNameError],
      [newUsernameInput, newUsernameError],
      [newEmailInput, newEmailError],
      [emailPasswordInput, emailPasswordError],
      [currentPwInput, currentPwError],
      [newPwInput, newPwError],
      [confirmPwInput, confirmPwError]
    ].forEach(function (pair) {
      if (!pair[0]) return;
      pair[0].addEventListener("input", function () {
        UI.clearFieldError(pair[0], pair[1], false);
      });
    });

    if (profileForm) {
      profileForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!state.session || !state.profile) return;

        var firstVal = normalizeSpaces(firstNameInput ? firstNameInput.value : "");
        var lastVal = normalizeSpaces(lastNameInput ? lastNameInput.value : "");

        var firstErr = validatePersonName(firstVal, "Adı");
        var lastErr = validatePersonName(lastVal, "Soyadı");

        if (firstErr) UI.setFieldError(firstNameInput, firstNameError, firstErr);
        else UI.clearFieldError(firstNameInput, firstNameError, true);

        if (lastErr) UI.setFieldError(lastNameInput, lastNameError, lastErr);
        else UI.clearFieldError(lastNameInput, lastNameError, true);

        if (firstErr || lastErr) {
          (firstErr ? firstNameInput : lastNameInput).focus();
          return;
        }

        UI.setButtonLoading(profileSubmitBtn, true, "Kaydediliyor...", "Ad Soyad Kaydet");

        updateMemberNameEverywhere(cfg, Auth, state.session, state.events, firstVal, lastVal)
          .then(function () {
            UI.setButtonLoading(profileSubmitBtn, false, "Kaydediliyor...", "Ad Soyad Kaydet");
            state.profile.firstName = firstVal;
            state.profile.lastName = lastVal;
            renderProfileUI();
            if (
              window.AtaturkMemberTickets &&
              typeof window.AtaturkMemberTickets.onProfileUpdated === "function"
            ) {
              window.AtaturkMemberTickets.onProfileUpdated(state.profile);
            }
            showToast("Ad ve soyad bilginiz başarıyla güncellendi.", "success");
          })
          .catch(function (err) {
            UI.setButtonLoading(profileSubmitBtn, false, "Kaydediliyor...", "Ad Soyad Kaydet");
            Auth.logTechnicalError("Üye Ad Soyad Güncelleme", err);
            showToast("Ad ve soyad güncellenemedi. Lütfen tekrar deneyin.", "error");
          });
      });
    }

    if (usernameForm) {
      usernameForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!state.session || !state.profile) return;

        var candidate = String(newUsernameInput ? newUsernameInput.value : "")
          .trim()
          .toLowerCase();
        if (newUsernameInput) newUsernameInput.value = candidate;

        var errMsg = validateUsername(candidate);
        if (!errMsg && candidate === String(state.profile.username || "").toLowerCase()) {
          errMsg = "Yeni kullanıcı adınız mevcut kullanıcı adınızla aynı olamaz.";
        }

        if (errMsg) {
          UI.setFieldError(newUsernameInput, newUsernameError, errMsg);
          if (newUsernameInput) newUsernameInput.focus();
          return;
        }
        UI.clearFieldError(newUsernameInput, newUsernameError, false);

        UI.setButtonLoading(
          usernameSubmitBtn,
          true,
          "Güncelleniyor...",
          "Kullanıcı Adını Güncelle"
        );

        var oldUsername = state.profile.username || "";
        updateMemberUsernameEverywhere(
          cfg,
          Auth,
          state.session,
          state.events,
          oldUsername,
          candidate
        )
          .then(function () {
            UI.setButtonLoading(
              usernameSubmitBtn,
              false,
              "Güncelleniyor...",
              "Kullanıcı Adını Güncelle"
            );
            state.profile.username = candidate;
            if (newUsernameInput) newUsernameInput.value = "";
            UI.clearFieldError(newUsernameInput, newUsernameError, false);
            renderProfileUI();
            showToast("Kullanıcı adınız @" + candidate + " olarak güncellendi.", "success");
          })
          .catch(function (err) {
            UI.setButtonLoading(
              usernameSubmitBtn,
              false,
              "Güncelleniyor...",
              "Kullanıcı Adını Güncelle"
            );
            if (err && err.code === "custom/username-taken") {
              var msg = "Bu kullanıcı adı başka bir üye tarafından kullanılmaktadır.";
              UI.setFieldError(newUsernameInput, newUsernameError, msg);
              if (newUsernameInput) newUsernameInput.focus();
              showToast(msg, "error");
              return;
            }
            Auth.logTechnicalError("Üye Kullanıcı Adı Güncelleme", err);
            showToast("Kullanıcı adı güncellenemedi. Lütfen tekrar deneyin.", "error");
          });
      });
    }

    if (emailForm) {
      emailForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!state.session || !state.profile) return;

        var newEmail = String(newEmailInput ? newEmailInput.value : "").trim().toLowerCase();
        var currentPw = emailPasswordInput ? emailPasswordInput.value : "";
        var currentEmail = String(state.profile.email || state.session.email || "").toLowerCase();

        var firstInvalid = null;

        var emailErr = Auth.validateEmail(newEmail);
        if (!emailErr && newEmail === currentEmail) {
          emailErr = "Yeni e-posta adresiniz mevcut e-posta adresinizle aynı olamaz.";
        }
        if (emailErr) {
          UI.setFieldError(newEmailInput, newEmailError, emailErr);
          if (!firstInvalid) firstInvalid = newEmailInput;
        } else {
          UI.clearFieldError(newEmailInput, newEmailError, true);
        }

        if (!currentPw) {
          UI.setFieldError(
            emailPasswordInput,
            emailPasswordError,
            "Doğrulama için mevcut şifrenizi girmelisiniz."
          );
          if (!firstInvalid) firstInvalid = emailPasswordInput;
        } else {
          UI.clearFieldError(emailPasswordInput, emailPasswordError, false);
        }

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        UI.setButtonLoading(emailSubmitBtn, true, "Güncelleniyor...", "E-postayı Güncelle");

        changeEmailWithFirebase(
          FB,
          Auth,
          cfg,
          state.session,
          state.events,
          currentPw,
          newEmail
        )
          .then(function (result) {
            UI.setButtonLoading(emailSubmitBtn, false, "Güncelleniyor...", "E-postayı Güncelle");
            emailForm.reset();
            UI.clearFieldError(newEmailInput, newEmailError, false);
            UI.clearFieldError(emailPasswordInput, emailPasswordError, false);

            if (result && result.mode === "verify") {
              state.profile.pendingEmail = result.email;
              renderProfileUI();
              showToast(
                result.email +
                  " adresine doğrulama bağlantısı gönderildi. Onayladıktan sonra tekrar giriş yaptığınızda e-postanız güncellenecektir.",
                "info"
              );
            } else {
              state.profile.email = result.email;
              state.profile.pendingEmail = "";
              renderProfileUI();
              if (
                window.AtaturkMemberTickets &&
                typeof window.AtaturkMemberTickets.onProfileUpdated === "function"
              ) {
                window.AtaturkMemberTickets.onProfileUpdated(state.profile);
              }
              showToast("E-posta adresiniz başarıyla güncellendi.", "success");
            }
          })
          .catch(function (err) {
            UI.setButtonLoading(emailSubmitBtn, false, "Güncelleniyor...", "E-postayı Güncelle");
            var info = mapEmailChangeError(Auth, err);
            if (info.field === "email" && newEmailInput) {
              UI.setFieldError(newEmailInput, newEmailError, info.message);
              newEmailInput.focus();
            } else if (info.field === "password" && emailPasswordInput) {
              UI.setFieldError(emailPasswordInput, emailPasswordError, info.message);
              emailPasswordInput.focus();
            }
            showToast(info.message, "error");
          });
      });
    }

    if (passwordForm) {
      passwordForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!state.session) return;

        var currentVal = currentPwInput ? currentPwInput.value : "";
        var newVal = newPwInput ? newPwInput.value : "";
        var confirmVal = confirmPwInput ? confirmPwInput.value : "";
        var firstInvalid = null;

        if (!currentVal) {
          UI.setFieldError(currentPwInput, currentPwError, "Mevcut şifrenizi girmelisiniz.");
          if (!firstInvalid) firstInvalid = currentPwInput;
        } else {
          UI.clearFieldError(currentPwInput, currentPwError, false);
        }

        var newErr = validateNewPassword(newVal);
        if (!newErr && currentVal && newVal === currentVal) {
          newErr = "Yeni şifreniz mevcut şifrenizle aynı olamaz.";
        }
        if (newErr) {
          UI.setFieldError(newPwInput, newPwError, newErr);
          if (!firstInvalid) firstInvalid = newPwInput;
        } else {
          UI.clearFieldError(newPwInput, newPwError, true);
        }

        if (!confirmVal) {
          UI.setFieldError(confirmPwInput, confirmPwError, "Lütfen yeni şifrenizi tekrar girin.");
          if (!firstInvalid) firstInvalid = confirmPwInput;
        } else if (newVal !== confirmVal) {
          UI.setFieldError(confirmPwInput, confirmPwError, "Yeni şifreler birbiriyle eşleşmiyor.");
          if (!firstInvalid) firstInvalid = confirmPwInput;
        } else {
          UI.clearFieldError(confirmPwInput, confirmPwError, true);
        }

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        UI.setButtonLoading(passwordSubmitBtn, true, "Şifre güncelleniyor...", "Şifreyi Güncelle");

        changePasswordWithFirebase(FB, Auth, cfg, state.session, currentVal, newVal)
          .then(function () {
            UI.setButtonLoading(passwordSubmitBtn, false, "Şifre güncelleniyor...", "Şifreyi Güncelle");
            passwordForm.reset();
            UI.clearFieldError(currentPwInput, currentPwError, false);
            UI.clearFieldError(newPwInput, newPwError, false);
            UI.clearFieldError(confirmPwInput, confirmPwError, false);
            showToast("Şifreniz başarıyla güncellendi.", "success");
          })
          .catch(function (err) {
            UI.setButtonLoading(passwordSubmitBtn, false, "Şifre güncelleniyor...", "Şifreyi Güncelle");
            var info = mapPasswordError(Auth, err);
            if (info.field === "current" && currentPwInput) {
              UI.setFieldError(currentPwInput, currentPwError, info.message);
              currentPwInput.focus();
            } else if (info.field === "new" && newPwInput) {
              UI.setFieldError(newPwInput, newPwError, info.message);
              newPwInput.focus();
            }
            showToast(info.message, "error");
          });
      });
    }

    function activateMemberDashboard(session) {
      fetchMemberProfile(cfg, Auth, session)
        .then(function (profile) {
          if (!profile || profile.status !== "approved") {
            redirectToLogin();
            return;
          }

          return syncVerifiedEmailIfNeeded(cfg, Auth, session, profile).then(function (synced) {
            state.session = session;
            state.profile = synced;
            Auth.saveAuthSession(session);

            renderProfileUI();

            if (gate) gate.setAttribute("hidden", "hidden");
            shell.removeAttribute("hidden");
            switchPanel("overview");

            if (
              window.AtaturkMemberTickets &&
              typeof window.AtaturkMemberTickets.onMemberReady === "function"
            ) {
              window.AtaturkMemberTickets.onMemberReady({
                session: state.session,
                profile: state.profile,
                showToast: showToast
              });
            }

            fetchAnnouncements(cfg, Auth, session)
              .then(renderAnnouncements)
              .catch(function () {
                renderAnnouncements([]);
              });

            fetchPublishedEvents(cfg, Auth, session)
              .then(function (list) {
                var map = {};
                for (var i = 0; i < list.length; i++) map[list[i].id] = list[i];
                state.events = list;
                state.eventsById = map;
                renderEvents();
              })
              .catch(function (err) {
                Auth.logTechnicalError("Üye Etkinlik Listesi", err);
                renderEvents();
              });
          });
        })
        .catch(function (err) {
          Auth.logTechnicalError("Üye Paneli Doğrulama", err);
          redirectToLogin();
        });
    }

    function bootstrapSession(sdkUser) {
      if (sdkUser) {
        sdkUser
          .getIdToken()
          .then(function (token) {
            activateMemberDashboard({
              uid: sdkUser.uid,
              email: sdkUser.email || "",
              displayName: sdkUser.displayName || "",
              idToken: token
            });
          })
          .catch(function () {
            redirectToLogin();
          });
        return;
      }

      var saved = Auth.loadAuthSession();
      if (saved && saved.uid && saved.idToken) {
        activateMemberDashboard(saved);
        return;
      }

      window.location.replace("./index.html");
    }

    if (auth && !FB.isFileProtocol) {
      auth.onAuthStateChanged(bootstrapSession);
    } else {
      bootstrapSession(null);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMemberDashboard);
  } else {
    initMemberDashboard();
  }
})(window, document);
