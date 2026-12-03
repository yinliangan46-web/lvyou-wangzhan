
var THEMES = window.MYTHEMES || [];

function $(id){return document.getElementById(id);}
function tag(v){return v?'<span class="tag">'+v+'</span>':'';}

function findCity(name){
  if(!window.MYL) return null;
  var hit=MYL.getCity(name);
  if(hit) return hit;
  var main=name.split(/[·—-]/)[0].trim();
  return MYL.getCity(main);
}

function cleanTheme(t){
  return (t||'').replace(/深度(游玩|游览|体验|游)/g,'当地休闲体验');
}


function fromPlan(city,daysStr,hl,name){
  var p=(window.PERSONA_PLAN||{})[city];
  if(!p||!p.s||!p.s.length) return null;
  var nums=String(daysStr||'').match(/\d+/g)||[];
  var d=nums.length?(nums.length>1?Math.max.apply(null,nums.map(Number)):parseInt(nums[0],10)):3;
  d=Math.min(8,Math.max(2,d||3));
  var spots=p.s.map(function(x){var a=x.split('|');return {n:a[0],t:a[1]||'',d:a[2]||''};});
  var hits=(hl||'').split(/[、,，·]/).map(function(x){return x.trim();}).filter(function(x){return x&&x.length>1;});
  var first=[],rest=[];
  spots.forEach(function(sp){
    var hit=hits.some(function(k){return sp.n.indexOf(k)>=0||(k.length>1&&k.indexOf(sp.n)>=0);});
    (hit?first:rest).push(sp);
  });
  var list=first.concat(rest);
  var per=[];for(var j=0;j<d;j++)per.push(1);
  var total=function(){return per.reduce(function(a,b){return a+b;},0);};
  var i=1;
  while(total()<list.length){ if(per[i%d]<2){per[i%d]++;} i++; if(i>1000)break; }
  var days=[],k=0;
  var mids=['核心主题','周边延伸','慢走细看','按心情补一天'];
  for(var dd=0;dd<d;dd++){
    var nm=(name&&name.length<=10)?name:'';
    var theme = dd===0?'抵达 · 落脚':(dd===d-1?'收尾 · 返程前再看一处':(nm&&dd===1?nm:mids[(dd-1)%mids.length]));
    var nodes=list.slice(k,k+per[dd]);k+=per[dd];
    if(!nodes.length) continue;
    days.push({day:'Day '+(dd+1),theme:theme,nodes:nodes});
  }
  var foods=(p.f||[]).map(function(x){var a=x.split('|');return {n:a[0],p:a[1]||'',d:a[2]||''};});
  var traffic=[];
  if(p.a) traffic.push('到达：'+p.a);
  if(p.t) traffic.push('市内：'+p.t);
  var c=findCity(city);
  var flight=(c&&c.airfare&&c.airfare[0])?c.airfare[0].bookingUrl:'https://flights.ctrip.com';
  var train=(c&&c.trains&&c.trains[0])?c.trains[0].bookingUrl:'https://www.12306.cn';
  var hotelsUrl=(c&&c.hotels&&c.hotels[0]&&c.hotels[0].bookingUrl)||'https://hotels.ctrip.com';
  return {days:days,foods:foods,traffic:traffic,flight:flight,train:train,hotelsUrl:hotelsUrl,night:p.n||''};
}

function routeData(route){
  var pf=fromPlan(route.city,route.days||route.d,route.hl,route.name);
  if(pf) return pf;
  var c=findCity(route.city);
  var days=[];
  if(c){
    (c.itinerary||[]).forEach(function(d){
      var nodes=(d.timeline||[]).map(function(t){
        return {
          n:cleanTheme((t.activity||'').trim()),
          d:cleanTheme(t.detail||''),
          t:[t.ticket,t.duration].filter(Boolean).join(' · ')
        };
      }).filter(function(x){return x.n;});
      if(nodes.length) days.push({day:d.day||'Day', theme:cleanTheme(d.theme||''), nodes:nodes});
    });
    if(!days.length){
      var lm=(c.landmarks||c.bLandmarks||[]).map(function(x){return {n:x,d:'当地代表性地标',t:''};});
      if(lm.length) days=[{day:'Day 1',theme:'当地概览',nodes:lm}];
    }
  }
  var foods=[],traffic=[];
  if(c){
    foods=(c.foods||[]).map(function(f){
      return typeof f==='string' ? {n:f,d:'',p:''} : {n:f.name,d:f.desc||'',p:f.price||''};
    });
    traffic=(c.transport||[]).map(function(t){return t.label+'：'+t.value;});
  }
  var flight=(c&&c.airfare&&c.airfare[0])?c.airfare[0].bookingUrl:'https://flights.ctrip.com';
  var train=(c&&c.trains&&c.trains[0])?c.trains[0].bookingUrl:'https://www.12306.cn';
  var hotelsUrl=(c&&c.hotels&&c.hotels[0]&&c.hotels[0].bookingUrl)||'https://hotels.ctrip.com';
  return {c:c,days:days,foods:foods,traffic:traffic,flight:flight,train:train,hotelsUrl:hotelsUrl};
}

function viewThemes(){
  $('view').innerHTML='<section class="theme-grid">'+THEMES.map(function(t){
    return '<div class="theme-card" data-id="'+t.id+'">'+
      '<div class="theme-icon"><i class="fas '+t.icon+'"></i></div>'+
      '<h3>'+t.name+'</h3><div class="desc">'+t.desc+'</div>'+
      '<div class="theme-meta"><span><i class="fas fa-users"></i> '+t.who+'</span><span><i class="fas fa-wallet"></i> '+t.budget+'</span><span><i class="far fa-clock"></i> '+t.days+'</span></div>'+
    '</div>';
  }).join('')+'</section>';
  Array.prototype.forEach.call(document.querySelectorAll('.theme-card'),function(el){
    el.onclick=function(){location.hash='#/theme/'+el.dataset.id;};
  });
}

function viewTheme(id){
  var t=THEMES.find(function(x){return x.id===id;});
  if(!t){location.hash='#/themes';return;}
  $('view').innerHTML='<a class="back" href="#/themes"><i class="fas fa-arrow-left"></i> 返回主题列表</a>'+
    '<section class="route-grid">'+t.routes.map(function(r,i){
      return '<div class="route-card" data-t="'+t.id+'" data-i="'+i+'">'+
        '<div class="route-top"><span class="city-tag"><i class="fas fa-map-marker-alt"></i> '+r.city+'</span><span class="price">'+r.price+'</span></div>'+
        '<h4>'+r.name+'</h4><div class="hl">'+r.hl+'</div>'+
        '<div class="route-tags">'+r.tags.map(function(x){return '<span class="rtag">'+x+'</span>';}).join('')+'<span class="rtag">'+r.days+'</span></div>'+
        '<a class="route-link">查看线路详情 →</a>'+
      '</div>';
    }).join('')+'</section>';
  Array.prototype.forEach.call(document.querySelectorAll('.route-card'),function(el){
    el.onclick=function(){location.hash='#/route/'+el.dataset.t+'/'+el.dataset.i;};
  });
}

function viewRoute(tid,idx){
  var t=THEMES.find(function(x){return x.id===tid;});
  var r=t?t.routes[+idx]:null;
  if(!r){location.hash='#/themes';return;}
  var pd=routeData(r);
  var nodes=pd.days.map(function(g){
    return '<div class="day-group"><div class="day-t">'+g.day+(g.theme?' · '+g.theme:'')+'</div>'+
      g.nodes.map(function(s){return '<div class="node"><div class="t">'+s.n+tag(s.t)+'</div><div class="d">'+(s.d||'')+'</div></div>';}).join('')+
    '</div>';
  }).join('')
    ||'<div class="node"><div class="d">该城景点节点整理中，可参考下方入口查询。</div></div>';
  var foods=pd.foods.map(function(f){return '<div class="node"><div class="t">'+f.n+tag(f.p)+'</div><div class="d">'+(f.d||'')+'</div></div>';}).join('')
    ||'<div class="node"><div class="d">本地美食清单整理中。</div></div>';
  var traffic=pd.traffic.map(function(x){return '<div class="node"><div class="d"><i class="fas fa-arrow-right" style="color:var(--primary)"></i> '+x+'</div></div>';}).join('')
    ||'<div class="node"><div class="d">该城交通方案整理中，可点下方机票与火车票入口查询班次。</div></div>';
  $('view').innerHTML='<a class="back" href="#/theme/'+t.id+'"><i class="fas fa-arrow-left"></i> 返回「'+t.name+'」线路</a>'+
  '<div class="detail">'+
    '<div class="detail-cover"><h2>'+r.name+'</h2><div class="sub">'+r.city+' · '+r.days+' · '+r.price+' · 主题：'+t.name+'</div></div>'+
    '<div class="section"><h3><i class="fas fa-star"></i> 线路亮点</h3><div class="node"><div class="d">'+r.hl+'</div><div class="route-tags" style="margin-top:8px">'+r.tags.map(function(x){return '<span class="rtag">'+x+'</span>';}).join('')+'</div></div></div>'+
    '<div class="section"><h3><i class="fas fa-map-location-dot"></i> 景点节点</h3>'+nodes+'</div>'+
    '<div class="section"><h3><i class="fas fa-utensils"></i> 美食推荐</h3>'+foods+'</div>'+
    '<div class="section"><h3><i class="fas fa-plane-departure"></i> 交通安排</h3>'+traffic+
      '<div class="link-grid" style="margin-top:12px">'+
        '<a class="link-card" href="'+pd.flight+'" target="_blank" rel="noopener"><b>携程机票</b><span>查询往返航班</span></a>'+
        '<a class="link-card" href="'+pd.train+'" target="_blank" rel="noopener"><b>12306 火车票</b><span>查询高铁/动车</span></a>'+
      '</div></div>'+
    '<div class="section"><h3><i class="fas fa-link"></i> 预订入口</h3><div class="link-grid">'+
      '<a class="link-card" href="https://you.ctrip.com" target="_blank" rel="noopener"><b>携程景点</b><span>门票与预约查询</span></a>'+
      '<a class="link-card" href="'+pd.hotelsUrl+'" target="_blank" rel="noopener"><b>携程酒店</b><span>查询住宿价格</span></a>'+
      '<a class="link-card" href="https://www.12306.cn" target="_blank" rel="noopener"><b>12306</b><span>火车票预订</span></a>'+
    '</div></div>'+
  '</div>';
}

function viewPersonas(){
  var list=window.PERSONA_ROUTES||[];
  $('view').innerHTML='<div class="persona-note">28 种旅行人格，每种给一条能直接照着走的线路；想知道自己是哪一种，<a href="discover.html#panel-quiz">做 15 题测试 →</a></div>'+
    '<section class="persona-grid">'+list.map(function(p){
      return '<a class="persona-card" href="#/persona/'+p.k+'">'+
        '<div class="pc-icon">'+(p.icon||'🧭')+'</div>'+
        '<div class="pc-body"><div class="pc-title">'+p.title+'</div>'+
        '<div class="pc-badge">'+(p.badge||'')+'</div>'+
        '<div class="pc-dest"><i class="fas fa-map-marker-alt"></i> '+(p.dest||'线路整理中')+'</div>'+
        '<div class="pc-meta"><span>10 条线路</span><span>点开看 →</span></div></div>'+
      '</a>';
    }).join('')+'</section>';
}

function viewPersonaDetail(key){
  var lines=(window.PERSONA_LINES||{})[key]||[];
  var meta=(window.PERSONA_ROUTES||[]).filter(function(p){return p.k===key;})[0]||{};
  if(!meta.k){ location.hash='#/personas'; return; }
  var rows=lines.map(function(r,i){
    return '<a class="line-row" href="#/pline/'+key+'/'+i+'">'+
      '<div class="ll-idx">'+(i+1<10?'0':'')+(i+1)+'</div>'+
      '<div class="ll-body"><div class="ll-name">'+r.c+' · '+r.n+'</div>'+
      '<div class="ll-hl">'+r.hl+'</div></div>'+
      '<div class="ll-meta"><b>'+r.d+'</b><span>'+r.b+'</span></div>'+
    '</a>';
  }).join('') || '<div class="line-row"><div class="ll-body">线路整理中</div></div>';
  $('view').innerHTML='<a class="back" href="#/personas"><i class="fas fa-arrow-left"></i> 返回 28 型</a>'+
    '<div class="pdet-head"><div class="pdet-icon">'+(meta.icon||'🧭')+'</div>'+
    '<div><div class="pdet-title">'+meta.title+'</div><div class="pdet-badge">'+(meta.badge||'')+'</div></div></div>'+
    '<div class="pdet-note">这一型适合的 10 条线路，城市与点位取自站内景点库；想看自己是不是这一型，<a href="discover.html#panel-quiz">做 15 题测试 →</a></div>'+
    '<section class="line-list">'+rows+'</section>';
}

function viewPLine(key, idx){
  var lines=(window.PERSONA_LINES||{})[key]||[];
  var r=lines[+idx];
  var meta=(window.PERSONA_ROUTES||[]).filter(function(p){return p.k===key;})[0]||{};
  if(!r){ location.hash='#/persona/'+key; return; }
  var pd=fromPlan(r.c,r.d,r.hl,r.n)||routeData({city:r.c,name:r.n,days:r.d,hl:r.hl});
  var nodes=pd.days.map(function(g){
    return '<div class="day-group"><div class="day-t">'+g.day+(g.theme?' · '+g.theme:'')+'</div>'+
      g.nodes.map(function(s){return '<div class="node"><div class="t">'+s.n+tag(s.t)+'</div><div class="d">'+(s.d||'')+'</div></div>';}).join('')+'</div>';
  }).join('');
  var foods=pd.foods.map(function(f){return '<div class="node"><div class="t">'+f.n+tag(f.p)+'</div><div class="d">'+(f.d||'')+'</div></div>';}).join('');
  var traffic=pd.traffic.map(function(x){return '<div class="node"><div class="d"><i class="fas fa-arrow-right" style="color:var(--primary)"></i> '+x+'</div></div>';}).join('');
  $('view').innerHTML='<a class="back" href="#/persona/'+key+'"><i class="fas fa-arrow-left"></i> 返回「'+meta.title+'」的 10 条</a>'+
    '<div class="detail">'+
      '<div class="detail-cover"><h2>'+r.c+' · '+r.n+'</h2><div class="sub">'+(meta.icon||'')+' '+meta.title+' · '+r.d+' · '+r.b+'</div></div>'+
      '<div class="section"><h3><i class="fas fa-map-location-dot"></i> 每日景点节点</h3>'+nodes+'</div>'+
      '<div class="section"><h3><i class="fas fa-utensils"></i> 美食推荐</h3>'+foods+'</div>'+
      '<div class="section"><h3><i class="fas fa-plane-departure"></i> 交通安排</h3>'+traffic+
        '<div class="link-grid" style="margin-top:12px">'+
          '<a class="link-card" href="'+pd.flight+'" target="_blank" rel="noopener"><b>携程机票</b><span>查询往返航班</span></a>'+
          '<a class="link-card" href="'+pd.train+'" target="_blank" rel="noopener"><b>12306 火车票</b><span>查询高铁/动车</span></a>'+
        '</div></div>'+
      (pd.night?'<div class="section"><h3><i class="fas fa-moon"></i> 夜里怎么过</h3><div class="node"><div class="d">'+pd.night+'</div></div></div>':'')+
      '<div class="section"><h3><i class="fas fa-link"></i> 预订入口</h3><div class="link-grid">'+
        '<a class="link-card" href="https://you.ctrip.com" target="_blank" rel="noopener"><b>携程景点</b><span>门票与预约查询</span></a>'+
        '<a class="link-card" href="'+pd.hotelsUrl+'" target="_blank" rel="noopener"><b>携程酒店</b><span>查询住宿价格</span></a>'+
        '<a class="link-card" href="https://www.12306.cn" target="_blank" rel="noopener"><b>12306</b><span>火车票预订</span></a>'+
      '</div></div>'+
    '</div>';
}

function tabs(active){
  var box=$('thTabs'); if(!box) return;
  Array.prototype.forEach.call(box.querySelectorAll('a'),function(a){
    a.classList.toggle('on', a.dataset.k===active);
  });
}

function route(){
  var h=(location.hash.replace(/^#\//,'')||'themes');
  var seg=h.split('/');
  if(seg[0]==='personas'){ viewPersonas(); tabs('personas'); }
  else if(seg[0]==='persona'){ viewPersonaDetail(seg[1]); tabs('personas'); }
  else if(seg[0]==='pline'){ viewPLine(seg[1],seg[2]); tabs('personas'); }
  else if(seg[0]==='themes'){ viewThemes(); tabs('themes'); }
  else if(seg[0]==='theme'){ viewTheme(seg[1]); tabs('themes'); }
  else if(seg[0]==='route'){ viewRoute(seg[1],seg[2]); tabs('themes'); }
  else { viewThemes(); tabs('themes'); }
  window.scrollTo({top:0,behavior:'smooth'});
}
window.addEventListener('hashchange',route);
route();
