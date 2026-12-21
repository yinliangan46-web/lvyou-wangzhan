/* 拾迹集册 · 账号云端同步（Supabase）
 * 渐进式降级：未登录 / 离线 / 表或桶不可用 → 纯本机，行为与旧版一致，不打断界面；
 * 登录后：启动拉取云端记录合并到本机（含照片补缺），新增 / 重拍 / 删除 / 改日期异步上云。
 *
 * 元数据表：stamps(user_id, key, city, spot, date, updated_at)
 * 照片桶：  stamps/<uid>/<base64url(key)>.jpg（私有，仅本人目录；文件名纯 ASCII，规避 Storage 非 ASCII / % 校验）
 * 依赖：lib/supabase.umd.min.js + auth-config.js；本机记录键 myl-stamps；照片仓 window.MYLPhoto。
 */
(function () {
  'use strict';

  var LSKEY = 'myl-stamps';
  var BUCKET = 'stamps';

  var uid = null;
  var client = null;
  var ready = Promise.resolve(false);

  function getClient() {
    var cfg = window.AUTH_CONFIG || {};
    if (!window.supabase || !cfg.url || !cfg.key) return null;
    try { return window.supabase.createClient(cfg.url, cfg.key); } catch (e) { return null; }
  }

  function ls() {
    try { var v = JSON.parse(localStorage.getItem(LSKEY) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function lsWrite(a) {
    try { localStorage.setItem(LSKEY, JSON.stringify(a)); return true; } catch (e) { return false; }
  }

  function init() {
    client = getClient();
    if (!client) return;
    ready = client.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      if (s && s.user) { uid = s.user.id; return true; }
      return false;
    }).catch(function () { return false; });
  }

  /* base64url：把中文等非 ASCII 的 key 转成纯 ASCII 文件名（字符集 A-Z a-z 0-9 - _，均为 S3 安全字符）。 */
  function b64url(s) {
    var bytes = new TextEncoder().encode(String(s));
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function objPath(key) { return uid + '/' + b64url(key) + '.jpg'; }

  /* 拉取云端记录合并进本机；本机存量补传云端（含照片）。返回 { added, needReload }。 */
  function pull() {
    if (!client || !uid) return Promise.resolve({ added: 0, needReload: false });
    return client.from('stamps')
      .select('key,city,spot,date')
      .eq('user_id', uid)
      .then(function (res) {
        if (res.error || !Array.isArray(res.data)) return { added: 0, needReload: false };
        var local = ls(), cloudKeys = {}, have = {};
        res.data.forEach(function (c) { if (c && c.key) cloudKeys[c.key] = 1; });
        local.forEach(function (x) { have[x.key] = 1; });

        /* 云端 → 本机：云端有、本机缺的补进本机 */
        var added = 0;
        res.data.forEach(function (c) {
          if (c && c.key && !have[c.key]) {
            local.push({ key: c.key, city: c.city || '', spot: c.spot || '', date: c.date || '' });
            have[c.key] = 1; added++;
          }
        });

        /* 本机 → 云端：本机有、云端缺的存量记录补传（含本机已有照片） */
        local.forEach(function (x) {
          if (x && x.key && !cloudKeys[x.key]) {
            upsert(x);
            if (window.MYLPhoto && MYLPhoto.get(x.key)) uploadPhoto(x.key, MYLPhoto.get(x.key));
          }
        });

        if (added > 0) lsWrite(local);

        /* 照片补缺：云端记录里本机缺图的，后台下载补进照片仓 */
        res.data.forEach(function (c) { if (c && c.key) ensurePhoto(c.key); });
        return { added: added, needReload: added > 0 };
      })
      .catch(function () { return { added: 0, needReload: false }; });
  }

  /* 本机缺图但云端有图时，下载补进照片仓；已有图直接跳过。 */
  function ensurePhoto(key) {
    if (!client || !uid || !window.MYLPhoto) return;
    if (MYLPhoto.get(key)) return;
    downloadPhoto(key).then(function (dataURL) {
      if (dataURL) MYLPhoto.put(key, dataURL);
    }).catch(function () { });
  }

  function upsert(rec) {
    if (!client || !uid || !rec || !rec.key) return;
    client.from('stamps').upsert({
      user_id: uid,
      key: rec.key,
      city: rec.city || '',
      spot: rec.spot || '',
      date: rec.date || '',
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,key' })
      .then(function (res) { if (res.error) console.warn('[stamp-sync] upsert:', res.error.message); })
      .catch(function () { });
  }

  function remove(key) {
    if (!client || !uid || !key) return;
    client.from('stamps').delete().eq('user_id', uid).eq('key', key)
      .then(function (res) { if (res.error) console.warn('[stamp-sync] delete:', res.error.message); })
      .catch(function () { });
    deletePhoto(key);
  }

  function uploadPhoto(key, dataURL) {
    if (!client || !uid || !key || !dataURL) return Promise.resolve({ ok: false, msg: '未登录或数据为空' });
    try {
      var b64 = String(dataURL).split(',')[1] || '';
      var bin = atob(b64);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return client.storage.from(BUCKET).upload(objPath(key), arr, { contentType: 'image/jpeg', upsert: true })
        .then(function (res) {
          if (res.error) { console.warn('[stamp-sync] uploadPhoto:', res.error.message); return { ok: false, msg: res.error.message }; }
          return { ok: true, msg: '' };
        })
        .catch(function (e) { console.warn('[stamp-sync] uploadPhoto catch:', e && e.message); return { ok: false, msg: (e && e.message) || 'network' }; });
    } catch (e) { return Promise.resolve({ ok: false, msg: (e && e.message) || 'encode' }); }
  }

  function downloadPhoto(key) {
    if (!client || !uid || !key) return Promise.resolve('');
    return client.storage.from(BUCKET).download(objPath(key))
      .then(function (res) {
        if (res.error || !res.data) return '';
        return new Promise(function (resolve) {
          var fr = new FileReader();
          fr.onload = function () { resolve(fr.result || ''); };
          fr.onerror = function () { resolve(''); };
          fr.readAsDataURL(res.data);
        });
      })
      .catch(function () { return ''; });
  }

  function deletePhoto(key) {
    if (!client || !uid || !key) return;
    client.storage.from(BUCKET).remove([objPath(key)]).catch(function () { });
  }

  /* 强制全量补缺：遍历本机印记，缺图的逐个从云端下载补进照片仓。
     返回 { restored:[key], missing:[key], failed:[key] }。 */
  function restorePhotos() {
    if (!client || !uid || !window.MYLPhoto) return Promise.resolve({ restored: [], missing: [], failed: [] });
    var local = ls();
    var jobs = local.map(function (r) {
      var key = r && r.key;
      if (!key) return Promise.resolve(null);
      if (MYLPhoto.get(key)) return Promise.resolve('has');
      return downloadPhoto(key).then(function (dataURL) {
        if (dataURL) { MYLPhoto.put(key, dataURL); return 'restored'; }
        return 'missing';
      }).catch(function () { return 'failed'; });
    });
    return Promise.all(jobs).then(function (res) {
      var out = { restored: [], missing: [], failed: [] };
      res.forEach(function (stat, i) {
        var key = local[i] && local[i].key;
        if (!key) return;
        if (stat === 'restored') out.restored.push(key);
        else if (stat === 'missing') out.missing.push(key);
        else if (stat === 'failed') out.failed.push(key);
      });
      return out;
    });
  }

  init();

  window.MYLStampSync = {
    ready: function () { return ready; },
    pull: pull,
    upsert: upsert,
    remove: remove,
    uploadPhoto: uploadPhoto,
    downloadPhoto: downloadPhoto,
    restorePhotos: restorePhotos,
    isLoggedIn: function () { return !!uid; }
  };
})();
