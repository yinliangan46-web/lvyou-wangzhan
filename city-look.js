/* 城市看点/美食统一取数：对比页、差在哪卡、详情卡共用，避免出现“地标 0 处 / 美食 0 项” */
(function () {
  'use strict';

  var GENERIC = /(招牌菜|特色小吃|必吃|必点|代表美食|当地美食|地道小吃|经典小吃|当地特色|特色美食|代表作)/;

  function nameOf(x) {
    if (!x) return '';
    if (typeof x === 'string') return x;
    return x.name || x.title || x.spot || x.poi || '';
  }

  function isGeneric(s) {
    return !s || GENERIC.test(s) || s.length >= 18 || /^(当地|本地|特色|招牌|经典)/.test(s);
  }

  function push(dst, src, cap) {
    if (!src) return;
    var arr = Array.isArray(src) ? src : Object.keys(src).map(function (k) { return k; });
    for (var i = 0; i < arr.length && dst.length < cap; i++) {
      var n = nameOf(arr[i]).trim();
      if (!n) continue;
      if (!dst.some(function (x) { return x.name === n; })) dst.push({ name: n, raw: arr[i] });
    }
  }

  /* 从 "城市·点位" 形式的坐标表里抽出该城的点位名 */
  function fromCoordTable(dst, table, city, cap) {
    if (!table || dst.length >= cap) return;
    var pre = city + '·';
    Object.keys(table).forEach(function (k) {
      if (dst.length >= cap) return;
      if (k.indexOf(pre) === 0) {
        var n = k.slice(pre.length).trim();
        if (n && !dst.some(function (x) { return x.name === n; })) dst.push({ name: n, raw: n });
      }
    });
  }

  function landmarks(city, c) {
    var cap = 60;
    var out = [];
    c = c || {};
    /* 1. 精细条目（对象数组，带 desc/price） */
    (c.landmarks || []).forEach(function (x) {
      var n = nameOf(x);
      if (n) out.push({ name: n, raw: x });
    });
    /* 2. 简版字段 */
    push(out, c.bLandmarks, cap);
    /* 3. 全站城市景点库 */
    if (out.length < 6 && window.CITY_LANDMARKS) push(out, window.CITY_LANDMARKS[city], cap);
    /* 4. 城市 POI 库（景点+文化场馆+商圈混合） */
    if (out.length < 6 && window.CITY_POI_BANK) push(out, window.CITY_POI_BANK[city], cap);
    /* 5. 手工补齐表 */
    if (out.length < 2 && window.CITY_LANDMARKS_EXTRA) push(out, window.CITY_LANDMARKS_EXTRA[city], cap);
    /* 6. 带坐标的点位表（景点层 / 夜食层） */
    fromCoordTable(out, window.CITY_SPOT_COORDS, city, cap);
    fromCoordTable(out, window.CITY_HOTSPOT_COORDS, city, cap);
    return out;
  }

  function foods(city, c) {
    var cap = 60;
    var out = [];
    c = c || {};
    /* 1. 精细条目，跳过“招牌菜/特色小吃”这类占位模板 */
    (c.foods || []).forEach(function (x) {
      var n = nameOf(x);
      if (n && !isGeneric(n)) out.push({ name: n, raw: x });
    });
    /* 2. 简版字段 */
    push(out, c.bFoods, cap);
    /* 3. 全站美食库 */
    if (out.length < 4 && window.CITY_FOODS) push(out, window.CITY_FOODS[city], cap);
    /* 4. 手工补齐表（41 座缺条目的城市） */
    if (out.length < 3 && window.CITY_FOODS_EXTRA) push(out, window.CITY_FOODS_EXTRA[city], cap);
    /* 5. 省域数据里的城市美食（不同结构兜底） */
    if (out.length < 4 && window.CITY_DETAIL) {
      var d = window.CITY_DETAIL[city];
      if (d && d.foods) push(out, d.foods, cap);
    }
    return out;
  }

  window.CITYLOOK = { landmarks: landmarks, foods: foods, nameOf: nameOf, isGeneric: isGeneric };
})();
