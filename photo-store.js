/* 照片仓 photo-store.js
   打卡照片原来以 base64 塞在 localStorage（每站点约 5MB，几张就满）。
   这里把照片搬到 IndexedDB（按 origin 的配额通常是磁盘的几成，几百 MB 起），
   localStorage 只留 key/city/spot/date 四个短字段。
   浏览器不让用 IDB（老浏览器、隐私模式）时自动退回老模式，行为不变。 */
(function () {
  'use strict';

  var DB = 'myl-photo-db', STORE = 'photos', LSKEY = 'myl-stamps';
  var cache = {};
  var mode = 'idb';
  var inited = false;
  var dbHandle = null;

  function ls() {
    try { return JSON.parse(localStorage.getItem(LSKEY) || '[]'); } catch (e) { return []; }
  }
  function lsWrite(a) {
    try { localStorage.setItem(LSKEY, JSON.stringify(a)); return true; } catch (e) { return false; }
  }

  function open() {
    if (dbHandle) return Promise.resolve(dbHandle);
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('no-indexeddb'));
      var r;
      try { r = indexedDB.open(DB, 1); } catch (e) { return rej(e); }
      r.onupgradeneeded = function () {
        var d = r.result;
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
      };
      r.onsuccess = function () { dbHandle = r.result; res(dbHandle); };
      r.onerror = function () { rej(r.error || new Error('idb-open-failed')); };
      r.onblocked = function () { rej(new Error('idb-blocked')); };
    });
  }

  function readAll(db) {
    return new Promise(function (res, rej) {
      var out = {};
      var tx = db.transaction(STORE, 'readonly');
      var cur = tx.objectStore(STORE).openCursor();
      cur.onsuccess = function () {
        var c = cur.result;
        if (c) { out[c.key] = c.value; c.continue(); } else { res(out); }
      };
      cur.onerror = function () { rej(cur.error); };
    });
  }

  function write(db, key, val) {
    return new Promise(function (res, rej) {
      var tx = db.transaction(STORE, 'readwrite');
      var st = tx.objectStore(STORE);
      if (val == null) st.delete(key); else st.put(val, key);
      tx.oncomplete = function () { res(true); };
      tx.onerror = function () { rej(tx.error || new Error('idb-write-failed')); };
      tx.onabort = function () { rej(tx.error || new Error('idb-abort')); };
    });
  }

  function init() {
    if (inited) return Promise.resolve(mode);
    inited = true;

    var arr = ls();
    /* 先把 localStorage 里还留着的图装进内存，保证即使 IDB 失败也有图能显示 */
    arr.forEach(function (r) { if (r.img) cache[r.key] = r.img; });

    return open().then(function (db) {
      return readAll(db).then(function (map) {
        Object.keys(map).forEach(function (k) { cache[k] = map[k]; });

        /* 迁移：把旧记录里的 base64 搬进 IDB，再从 localStorage 删掉 */
        var jobs = arr.filter(function (r) { return r.img && !map[r.key]; });
        var chain = Promise.resolve();
        jobs.forEach(function (r) {
          chain = chain.then(function () { return write(db, r.key, r.img).catch(function () { }); });
        });
        return chain.then(function () {
          var changed = false;
          arr.forEach(function (r) { if (r.img && cache[r.key]) { delete r.img; changed = true; } });
          if (changed) lsWrite(arr);
          return 'idb';
        });
      });
    }).catch(function () {
      mode = 'ls';
      return mode;
    });
  }

  function get(key) { return cache[key] || ''; }

  function put(key, val) {
    cache[key] = val;
    if (mode !== 'idb') {
      var a = ls();
      for (var i = 0; i < a.length; i++) { if (a[i].key === key) { a[i].img = val; break; } }
      lsWrite(a);
      return Promise.resolve(false);
    }
    return open().then(function (db) { return write(db, key, val); })
      .catch(function () { mode = 'ls'; return false; });
  }

  function del(key) {
    delete cache[key];
    if (mode !== 'idb') return Promise.resolve(true);
    return open().then(function (db) { return write(db, key, null); })
      .catch(function () { return false; });
  }

  function bytes() {
    var n = 0;
    Object.keys(cache).forEach(function (k) { n += (cache[k] || '').length; });
    return n;
  }

  window.MYLPhoto = {
    init: init,
    get: get,
    put: put,
    del: del,
    bytes: bytes,
    count: function () { return Object.keys(cache).length; },
    get mode() { return mode; }
  };
})();
