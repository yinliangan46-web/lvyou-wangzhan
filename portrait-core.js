/* 画像详情块与自动画像生成（由 portrait.js 调用） */
function autoPortrait(c){
  c.foods=c.foods||[];c.hotels=c.hotels||[];c.airfare=c.airfare||[];c.trains=c.trains||[];c.itinerary=c.itinerary||[];c.landmarks=c.landmarks||[];c.tips=c.tips||[];
  var isA=c.tier==='A';
  var tags=(c.tags&&c.tags.length)?c.tags.slice(0,6):((c.bLandmarks||[]).slice(0,4).length?c.bLandmarks.slice(0,4):['目的地','休闲出行']);
  var strong=[], weak=[];
  if(c.foods.length>=3) strong.push('本地美食选择丰富（'+c.foods.length+' 道参考）');
  else if((c.bFoods||[]).length) strong.push('本地特色美食 '+(c.bFoods||[]).length+' 道参考');
  if(c.hotels.length) strong.push('住宿档位齐全（'+c.hotels.length+' 家参考）');
  if(c.airfare.length||c.trains.length) strong.push('往返航班与高铁方案齐全');
  if(c.itinerary.length) strong.push('行程节点完整，可按天规划');
  if((c.landmarks||c.bLandmarks||[]).length) strong.push('收录地标景点 '+(c.landmarks||c.bLandmarks||[]).length+' 处');
  if(c.history||c.bHistory) strong.push('有城市历史简介可参考');
  if(!strong.length) strong.push('配套信息已收录，可参考下方贴士安排');
  var kw=/排队|提前|预约|防晒|高原|距离|炎热|闷热|雨|台风|温差|爬坡|山路/;
  (c.tips||[]).forEach(function(t){ if(kw.test(t)) weak.push(t); });
  if(weak.length<3) weak.push('旺季部分场馆与餐店建议提前预约');
  return {
    slogan:'以“'+tags[0]+'”为标签的'+(c.country||'中国')+'目的地',
    who:'适合：对'+tags.slice(0,3).join('、')+'感兴趣的游客',
    tags:tags, strong:strong, weak:weak.slice(0,4),
    match:'综合标签与配套看，这座城偏向'+tags.slice(0,3).join('、')+'；出行前可结合天数、同行人与预算，参考下方贴士和交通入口。'
  };
}

function detailBlock(c){
  c.foods=c.foods||[];c.hotels=c.hotels||[];c.airfare=c.airfare||[];c.trains=c.trains||[];c.itinerary=c.itinerary||[];c.landmarks=c.landmarks||[];c.tips=c.tips||[];
  var isA=c.tier==='A';
  var foods;
  if(isA){
    foods=(c.foods||[]).map(function(f){
      return '<div class="li">'+f.name+lpJoin(f.price,f.desc)+'</div>';
    }).join('');
  } else {
    foods=(c.bFoods||[]).map(function(f){return '<div class="li">'+f+'</div>';}).join('');
  }
  var spots = (c.landmarks||[]).map(function(x){return '<div class="li">'+x+'</div>';}).join('');
  var history = c.history ? '<div class="li">'+c.history+'</div>' : '';
  var hotels=(c.hotels||[]).map(function(h){
    return h.bookingUrl
      ? '<a class="link-card" href="'+h.bookingUrl+'" target="_blank" rel="noopener"><b>'+h.name+'</b><span>'+(h.area||'')+' · '+(h.price||'')+'</span></a>'
      : '<div class="link-card"><b>'+h.name+'</b><span>'+(h.area||'')+' · '+(h.price||'')+'</span></div>';
  }).join('');
  var air=(c.airfare||[]).map(function(a){
    return '<a class="link-card" href="'+a.bookingUrl+'" target="_blank" rel="noopener"><b>'+a.platform+'</b><span>'+a.from+' → '+a.to+' · '+a.price+'</span></a>';
  }).join('');
  var rail=(c.trains||[]).map(function(t){
    return '<a class="link-card" href="'+t.bookingUrl+'" target="_blank" rel="noopener"><b>'+t.platform+'</b><span>'+t.from+' → '+t.to+' · '+t.price+'</span></a>';
  }).join('');
  var tips=(c.tips||[]).map(function(t){return '<div class="li"><i class="fas fa-circle-info" style="color:var(--primary)"></i> '+t+'</div>';}).join('');
  var stats=[
    '<span class="badge"><i class="fas fa-route"></i> '+(c.itinerary.length)+' 节点</span>',
    '<span class="badge"><i class="fas fa-utensils"></i> '+c.foods.length+' 美食</span>',
    '<span class="badge"><i class="fas fa-hotel"></i> '+(c.hotels.length)+' 住宿</span>'
  ];
  if(c.airfare.length) stats.push('<span class="badge"><i class="fas fa-plane"></i> 航班</span>');
  if(c.trains.length) stats.push('<span class="badge"><i class="fas fa-train"></i> 高铁</span>');
  var html='';
  html+='<div class="dsec"><h4>配套概况</h4><div class="stats">'+stats.join('')+'</div></div>';
  if(spots) html+='<div class="dsec"><h4><i class="fas fa-map-location-dot"></i> 地标景点</h4>'+spots+'</div>';
  if(foods) html+='<div class="dsec"><h4><i class="fas fa-utensils"></i> 美食</h4>'+foods+'</div>';
  if(history) html+='<div class="dsec"><h4><i class="fas fa-landmark"></i> 城市简介</h4>'+history+'</div>';
  if(hotels) html+='<div class="dsec"><h4><i class="fas fa-hotel"></i> 住宿建议</h4><div class="link-grid">'+hotels+'</div></div>';
  if(air) html+='<div class="dsec"><h4><i class="fas fa-plane-departure"></i> 航班入口</h4><div class="link-grid">'+air+'</div></div>';
  if(rail) html+='<div class="dsec"><h4><i class="fas fa-train"></i> 高铁/火车入口</h4><div class="link-grid">'+rail+'</div></div>';
  if(c.generic){
    html+='<div class="dsec"><h4><i class="fas fa-link"></i> 通用预订入口</h4><div class="link-grid">'+
      '<a class="link-card" href="https://flights.ctrip.com" target="_blank" rel="noopener"><b>携程机票</b><span>查询往返航班</span></a>'+
      '<a class="link-card" href="https://www.12306.cn" target="_blank" rel="noopener"><b>12306 火车票</b><span>查询高铁/动车</span></a>'+
      '<a class="link-card" href="https://hotels.ctrip.com" target="_blank" rel="noopener"><b>携程酒店</b><span>查询住宿价格</span></a>'+
    '</div></div>';
  }
  if(tips) html+='<div class="dsec"><h4><i class="fas fa-lightbulb"></i> 出行贴士</h4>'+tips+'</div>';
  return html;
}
