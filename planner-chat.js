
/* 5 城手写路书；其余城市由索引真实数据生成 */
var DB = {
  '成都':{flight:'https://flights.ctrip.com/online/list/oneway-chengdu', train:'https://www.12306.cn',
    traffic:['飞机：双流/天府机场，地铁进城','高铁：成都东站，地铁2/7号线接驳','市内：地铁+打车，景点集中'],
    spots:[{n:'宽窄巷子',d:'老城巷弄喝茶闲逛',t:'免费'},{n:'大熊猫繁育基地',d:'建议上午前往看熊猫活跃',t:'¥55 · 需预约'},{n:'锦里古街',d:'傍晚看夜景吃小吃',t:'免费'}],
    foods:[{n:'串串香',d:'奎星楼街，吧台位友好',p:'¥60/人'},{n:'甜水面/凉粉',d:'文殊院旁老字号',p:'¥15/人'},{n:'盖碗茶',d:'人民公园鹤鸣茶社',p:'¥15/位'}],
    hotel:[{a:'春熙路/太古里',l:'商圈便利',p:'¥300–500/晚'},{a:'武侯祠/宽窄巷子',l:'近美食区',p:'¥260–420/晚'}],
    ctrip:'https://you.ctrip.com/sight/chengdu104.html', hotels:'https://hotels.ctrip.com/hotels/chengdu104.html'},
  '西安':{flight:'https://flights.ctrip.com/online/list/oneway-xian', train:'https://www.12306.cn',
    traffic:['飞机：咸阳机场，城际地铁进城','高铁：西安北站，地铁2号线直达钟楼','市内：地铁可达，兵马俑需赴临潼'],
    spots:[{n:'西安城墙',d:'骑行或散步看老城',t:'¥54'},{n:'陕西历史博物馆',d:'国宝研学，提前预约',t:'基本陈列免费'},{n:'秦始皇兵马俑',d:'临潼军阵，预留半天',t:'¥120 · 分时段预约'}],
    foods:[{n:'肉夹馍+凉皮',d:'老字号看本地客流',p:'¥15–25/份'},{n:'羊肉泡馍',d:'自己掰馍',p:'¥40/碗'},{n:'biangbiang面',d:'油泼辣子香',p:'¥20/碗'}],
    hotel:[{a:'钟楼/鼓楼',l:'老城中心',p:'¥280–450/晚'},{a:'大雁塔/小寨',l:'近博物馆',p:'¥260–420/晚'}],
    ctrip:'https://you.ctrip.com/sight/xian5.html', hotels:'https://hotels.ctrip.com/hotels/xian5.html'},
  '厦门':{flight:'https://flights.ctrip.com/online/list/oneway-xiamen', train:'https://www.12306.cn',
    traffic:['飞机：高崎机场，地铁进岛','高铁：厦门北站，地铁1号线进岛','市内：公交+BRT+打车，鼓浪屿需轮渡'],
    spots:[{n:'鼓浪屿',d:'轮渡上岛，步行游览',t:'船票¥35起 · 提前购票'},{n:'南普陀寺',d:'临海古刹，需预约',t:'免费'},{n:'环岛路',d:'滨海步道骑行',t:'免费'}],
    foods:[{n:'沙茶面',d:'本地早餐常见',p:'¥20/碗'},{n:'海蛎煎',d:'闽南特色趁热吃',p:'¥30/份'},{n:'土笋冻',d:'风味小吃',p:'¥15/份'}],
    hotel:[{a:'中山路/轮渡',l:'近码头老城',p:'¥280–450/晚'},{a:'曾厝垵/环岛路',l:'临海休闲',p:'¥300–500/晚'}],
    ctrip:'https://you.ctrip.com/sight/xiamen14.html', hotels:'https://hotels.ctrip.com/hotels/xiamen14.html'},
  '长沙':{flight:'https://flights.ctrip.com/online/list/oneway-changsha', train:'https://www.12306.cn',
    traffic:['飞机：黄花机场，磁浮快线进市区','高铁：长沙南站，地铁2/4号线接驳','市内：地铁覆盖商圈与景点'],
    spots:[{n:'橘子洲',d:'湘江江心洲，小火车另购',t:'免费 · 预约入园'},{n:'湖南省博物馆',d:'马王堆文物，周一闭馆',t:'免费 · 提前预约'},{n:'太平老街',d:'老城小吃街',t:'免费'}],
    foods:[{n:'小龙虾',d:'夜宵主力',p:'¥90/人'},{n:'臭豆腐',d:'街边老字号',p:'¥15/份'},{n:'糖油粑粑',d:'甜食小食趁热吃',p:'¥10/份'}],
    hotel:[{a:'五一广场/黄兴路',l:'夜生活核心',p:'¥260–420/晚'},{a:'岳麓山/溁湾镇',l:'安静近景区',p:'¥240–380/晚'}],
    ctrip:'https://you.ctrip.com/sight/changsha19.html', hotels:'https://hotels.ctrip.com/hotels/changsha19.html'},
  '重庆':{flight:'https://flights.ctrip.com/online/list/oneway-chongqing', train:'https://www.12306.cn',
    traffic:['飞机：江北机场，轨道进城','高铁：重庆西站/北站，轨道接驳','市内：轨道+打车，山城地形多爬坡'],
    spots:[{n:'洪崖洞',d:'吊脚楼夜景，入夜亮灯',t:'免费'},{n:'解放碑',d:'城市中心商圈',t:'免费'},{n:'李子坝',d:'轻轨穿楼机位',t:'免费'}],
    foods:[{n:'重庆火锅',d:'牛油锅底，不能吃辣提前说',p:'¥80/人'},{n:'小面',d:'街头早餐代表',p:'¥12/碗'},{n:'酸辣粉',d:'老城小吃',p:'¥15/份'}],
    hotel:[{a:'解放碑/洪崖洞',l:'夜景核心',p:'¥280–450/晚'},{a:'南滨路',l:'沿江观景',p:'¥300–480/晚'}],
    ctrip:'https://you.ctrip.com/sight/chongqing158.html', hotels:'https://hotels.ctrip.com/hotels/chongqing158.html'}
};

var QS = [
  {key:'city', q:'第一站，你想去哪座城市？（可输入搜索）'},
  {key:'days', q:'打算玩几天？', opts:[{v:'2',label:'2 天'},{v:'3',label:'3 天'},{v:'4',label:'4 天'},{v:'5',label:'5 天以上'}]},
  {key:'ppl', q:'几个人出行？', opts:[{v:'1',label:'1 人独行'},{v:'2',label:'2 人同行'},{v:'3',label:'3 人及以上'}]},
  {key:'budget', q:'预算偏向哪一档？', opts:[{v:'budget',label:'经济省钱'},{v:'comfort',label:'舒适适中'},{v:'luxury',label:'品质度假'}]},
  {key:'pref', q:'行程更看重什么？', opts:[{v:'food',label:'美食优先'},{v:'sight',label:'景观拍照'},{v:'culture',label:'人文研学'},{v:'relax',label:'轻松休闲'}]}
];

var ans={};
var PLAN_MODE='';
var qi=0;
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function tag(v){return v?'<span class="tag">'+v+'</span>':'';}
var LABEL={city:'城市',days:'天数',ppl:'人数',budget:'预算',pref:'偏好'};
var A = window.MYL ? MYL.indexCities() : [];

function renderSteps(){
  $('steps').innerHTML=QS.map(function(q,i){return '<span class="step'+(i<=qi?' on':'')+'">'+(i+1)+'.'+LABEL[q.key]+'</span>';}).join(' · ');
}

function ask(){
  /* 跳过已回答的问题（智能输入补答后不重复提问） */
  while(qi<QS.length&&ans[QS[qi].key]){qi++;}
  if(qi>=QS.length){generate();return;}
  var q=QS[qi];
  if(q.key==='city'){
    var opts=A.map(function(c){return '<option value="'+c.name+'">';}).join('');
    $('chat').innerHTML+='<div class="bubble bot"><div class="q">'+q.q+'</div>'+
      '<div class="city-input"><input list="cityList" id="cityInput" placeholder="输入城市名，如：杭州" autocomplete="off" /><datalist id="cityList">'+opts+'</datalist>'+
      '<button class="opt" id="cityOk">确认</button></div></div>';
    $('cityOk').onclick=function(){
      var v=$('cityInput').value.trim();
      if(!MYL.getCity(v)){alert('请从列表中选择一座收录城市');return;}
      ans.city=v;
      $('chat').innerHTML+='<div class="bubble me">'+v+'</div>';
      qi++;renderSteps();ask();
    };
    return;
  }
  var opts=q.opts.map(function(o){return '<button class="opt" data-v="'+o.v+'">'+o.label+'</button>';}).join('');
  $('chat').innerHTML+='<div class="bubble bot"><div class="q">'+q.q+'</div><div class="opts">'+opts+'</div></div>';
  Array.prototype.forEach.call(document.querySelectorAll('.opt'),function(b){
    if(b.id==='cityOk')return;
    b.onclick=function(){
      ans[q.key]=b.dataset.v;
      $('chat').innerHTML+='<div class="bubble me">'+b.textContent+'</div>';
      qi++;renderSteps();ask();
    };
  });
}

function cleanTheme(t){return (t||'').replace(/深度(游玩|游览|体验|游)/g,'当地休闲体验');}

function planData(name){
  var c=MYL.getCity(name)||{};
  var d=DB[name];
  var isA=c&&c.tier==='A';
  var spots, foods, hotels, traffic, dayGroups=[];
  if(d){
    spots=d.spots; foods=d.foods; hotels=d.hotel; traffic=d.traffic;
    dayGroups=[{label:'推荐行程', nodes:d.spots}];
    return {spots:spots,foods:foods,hotels:hotels,traffic:traffic,dayGroups:dayGroups,
      flight:d.flight,train:d.train,ctrip:d.ctrip,hotelsUrl:d.hotels,isA:true};
  }
  /* 合并站内补充景点库（地标库 / 重点城市景点库 / 线路补充池），保证冷门城也有足够可排景点 */
  function extraSpotNames(){
    var L=window.CITY_LANDMARKS||{}, B=window.CITY_POI_BANK||{}, E=window.CITY_EXTRA_SPOTS||{};
    return [].concat(L[name]||[], B[name]||[], E[name]||[]);
  }
  if(isA){
    dayGroups=(c.itinerary||[]).map(function(day){
      return {label:day.day+' · '+cleanTheme(day.theme), nodes:(day.timeline||[]).map(function(t){
        return {n:t.activity||'', d:t.detail||'', t:[t.ticket,t.duration].filter(Boolean).join(' · ')};
      })};
    });
    if(!dayGroups.length && (c.landmarks||c.bLandmarks||[]).length){
      dayGroups=[{label:'当地概览', nodes:(c.landmarks||c.bLandmarks||[]).map(function(x){return {n:x,d:'当地代表性地标',t:''};})}];
    }
    spots=dayGroups.reduce(function(a,g){return a.concat(g.nodes);},[]);
    var seenA={}; spots=spots.filter(function(n){return n.n&&!seenA[n.n]&&(seenA[n.n]=1);});
    extraSpotNames().forEach(function(x){ if(x&&!seenA[x]){seenA[x]=1;spots.push({n:x,d:'当地代表性景点',t:''});} });
    foods=(c.foods||[]).map(function(f){return {n:f.name,d:f.desc||'',p:f.price||''};});
    if(!foods.length) foods=(c.bFoods||[]).map(function(f){return {n:f,d:'',p:''};});
    hotels=(c.hotels||[]).map(function(h){return {a:h.name,l:h.area||h.highlight||'',p:h.price||''};});
    traffic=(c.transport||[]).map(function(t){return t.label+'：'+t.value;});
  } else {
    var names=[].concat(c.bLandmarks||[], extraSpotNames());
    var seenB={}; spots=[];
    names.forEach(function(x){ if(x&&!seenB[x]){seenB[x]=1;spots.push({n:x,d:'当地代表性地标',t:''});} });
    foods=(c.bFoods||[]).map(function(f){return {n:f,d:'',p:''};});
    hotels=[]; traffic=[];
    dayGroups=[{label:'当地概览', nodes:spots}];
  }
  var flight=(c.airfare&&c.airfare[0])?c.airfare[0].bookingUrl:'https://flights.ctrip.com';
  var train=(c.trains&&c.trains[0])?c.trains[0].bookingUrl:'https://www.12306.cn';
  var hotelsUrl=(c.hotels&&c.hotels[0]&&c.hotels[0].bookingUrl)||'https://hotels.ctrip.com';
  return {spots:spots,foods:foods,hotels:hotels,traffic:traffic,dayGroups:dayGroups,flight:flight,train:train,ctrip:'https://you.ctrip.com',hotelsUrl:hotelsUrl,isA:isA};
}

/* ============ AI 行程助手：同一趟行程内餐食不重复 + 每日补排午晚餐 ============ */
var MEAL_RE=/午餐|晚餐|早餐|夜宵|下午茶|小吃|招牌菜|特色菜|美食|饮品/;
var MEAL_SLOT_RE=/^(午餐|晚餐|早餐|夜宵|下午茶)/;
function mealCoreName(node){
  var raw=String(node.n||'');
  return raw.replace(/^(午餐|晚餐|早餐|夜宵|下午茶|小吃|招牌菜|特色菜|美食|饮品)\s*[·:：\-]?\s*/,'')
    .replace(/一带|人均|¥[\d\-/人]*|[\d\-/人]*元?\/人/g,'').trim();
}
/* 按天节点里的午/晚/夜宵等餐食：同一道菜本行程只上一次，重复则换本城/全局库未用过的菜；
   当天缺午餐/晚餐时，从未用过的菜池里补排，跨城一日游当天不补。必须在 rebalanceDays 之后调用，
   否则餐食节点会被景点均衡重构丢掉。 */
function dedupeMealNodes(days, foods, city){
  if(!days||!days.length) return days;
  var used={};
  var pool=(foods||[]).map(function(f){return f.n;}).filter(Boolean);
  var local=(window.CITY_FOODS||{})[city]||[];
  /* 全局美食池：本城耗尽后兜底取其他城市名菜，避免连日回退重复 */
  var globalPool=[], gSeen={};
  Object.keys(window.CITY_FOODS||{}).forEach(function(c){
    (window.CITY_FOODS[c]||[]).forEach(function(n){
      if(n&&!gSeen[n]){gSeen[n]=1;globalPool.push(n);}
    });
  });
  var pi=0, li=0, gi=0;
  function nextUnused(){
    while(pi<pool.length){var n=pool[pi++]; if(n&&!used[n])return n;}
    while(li<local.length){var n2=local[li++]; if(n2&&!used[n2])return n2;}
    while(gi<globalPool.length){var n3=globalPool[gi++]; if(n3&&!used[n3])return n3;}
    return null;
  }
  function mark(n){ if(n) used[n]=1; }
  days.forEach(function(g){
    g.nodes=g.nodes||[];
    var hasLunch=false, hasDinner=false;
    /* 第一轮：识别现有餐食节点，重复的换成未用过的菜 */
    g.nodes.forEach(function(node){
      if(!node||!node.n) return;
      var slot=String(node.n).match(MEAL_SLOT_RE);
      if(!MEAL_RE.test(node.n) && !MEAL_RE.test(node.d||'')) return;
      var core=mealCoreName(node);
      if(!core) return;
      if(slot){
        if(slot[1]==='午餐'||slot[1]==='早餐'||slot[1]==='下午茶') hasLunch=true;
        if(slot[1]==='晚餐'||slot[1]==='夜宵') hasDinner=true;
      }
      if(used[core]){
        var rep=nextUnused();
        if(rep){
          mark(rep);
          node.n=(slot?slot[1]+' · ':'')+rep;
          node.d='';
        }
      } else { mark(core); }
    });
    /* 第二轮：本地天缺午餐/晚餐则补排；跨城一日游当天不补 */
    if(!/跨城/.test(g.label||'')){
      if(!hasLunch){
        var l=nextUnused();
        if(l){ mark(l); g.nodes.push({n:'午餐 · '+l, d:'当地特色午餐，就近餐厅用餐', t:''}); }
      }
      if(!hasDinner){
        var d=nextUnused();
        if(d){ mark(d); g.nodes.push({n:'晚餐 · '+d, d:'当地特色晚餐，建议尝本地风味', t:''}); }
      }
    }
  });
  return days;
}
/* 美食推荐清单按菜名去重，同一道菜不重复列出 */
function dedupeFoods(foods){
  var seen={}, out=[];
  (foods||[]).forEach(function(f){
    var n=(f&&(f.n||f.name))||'';
    if(n&&!seen[n]){seen[n]=1;out.push(f);}
  });
  return out;
}

/* ============ 行程组装：天数严格对齐 + 跨城景点 + 兜底补齐 ============ */
var curExcursions=[];

function buildDayGroups(pd, reqDays, excursions, cityName){
  var groups=(pd.dayGroups||[]).filter(function(g){return g.nodes&&g.nodes.length&&g.nodes.some(function(n){return n.n;});});
  var out=groups.slice(0, reqDays);
  var usedNodes={};
  out.forEach(function(g){g.nodes.forEach(function(n){if(n.n)usedNodes[n.n]=1;});});
  /* 跨城一日游排在本地行程之后 */
  excursions.forEach(function(ex){
    out.push({label:'Day X · '+ex.city+'·'+ex.name+' 跨城一日', nodes:[
      {n:ex.name, d:'从'+cityName+'出发的跨城一日游：早班车出发，'+ex.city+'往返。'+ex.name+'建议预留大半天，门票/索道类提前在线预订。', t:'跨城 · 提前预约'},
      {n:'交通 · '+cityName+' ⇄ '+ex.city, d:'高铁/动车或自驾往返（单程约2-3小时，具体班次以12306为准），到达后打车或公交直达景区。', t:'当日往返'}
    ]});
  });
  /* 补齐到请求天数：轮转未用到的景点与美食 */
  var pool=[];
  groups.forEach(function(g){g.nodes.forEach(function(n){if(n.n&&!usedNodes[n.n])pool.push(n);});});
  pd.foods.forEach(function(f){pool.push({n:f.n, d:(f.d||'')+'（美食补排）', t:f.p||''});});
  var pi=0;
  while(out.length<reqDays){
    var nodes=[];
    for(var i=0;i<3&&pi<pool.length;i++,pi++)nodes.push(pool[pi]);
    if(!nodes.length)nodes=[{n:'自由活动', d:'慢节奏的一天：睡到自然醒，附近街巷随性逛逛，把前几天的遗憾补上。', t:''}];
    out.push({label:'Day X · 深度慢游', nodes:nodes});
  }
  out=out.slice(0, reqDays);
  out.forEach(function(g,i){ g.label='Day '+(i+1)+' · '+String(g.label).replace(/^Day\s*[X\d]+\s*(?:·\s*)?/,'').replace(/^·\s*/,''); });
  return out;
}

/* ============ 每日景点均衡：短天数每天≥2站，景点不足才每天1站 ============ */
function cityScenicNames(name){
  if(!name) return [];
  var L=window.CITY_LANDMARKS||{}, B=window.CITY_POI_BANK||{}, E=window.CITY_EXTRA_SPOTS||{};
  var c=(window.MYL&&window.MYL.getCity(name))||{};
  var arr=[].concat(L[name]||[], B[name]||[], E[name]||[], c.bLandmarks||[]);
  var seen={}, out=[];
  arr.forEach(function(n){ if(n&&!seen[n]){seen[n]=1;out.push(n);} });
  return out;
}
function matchScenic(nodeName, names){
  var i, canon;
  for(i=0;i<names.length;i++){ canon=names[i]; if(canon===nodeName) return canon; }
  for(i=0;i<names.length;i++){ canon=names[i]; if(nodeName.indexOf(canon)>=0) return canon; }
  for(i=0;i<names.length;i++){ canon=names[i]; if(canon.indexOf(nodeName)>=0 && canon.length<=nodeName.length+4) return canon; }
  return null;
}
function rebalanceDays(days, poolSpots, reqDays, cityName){
  if(!days||!days.length) return days;
  var localIdx=[], localGroups=[];
  days.forEach(function(g,i){ if(!/跨城/.test(g.label||'')){ localIdx.push(i); localGroups.push(g); } });
  var L=localGroups.length;
  if(!L) return days;
  /* 流程/用餐/交通/休整类短语，不占用每天景点名额 */
  var NONSPOT=/抵达|入住|退房|前往机场|前往车站|接机|接站|送站|返程|出发|登机|值机|安检|返回酒店|起床|整理行李|行李|自由活动|自由闲逛|闲逛|下午茶|早餐|午餐|晚餐|夜宵|小吃|招牌菜|饮品|美食|特色菜|逛吃|休整|休息|漫步|游览|深度|接送|车站|机场|时间|下午|上午/;
  /* 弱景点：休闲街区/公园/湖泊/乐园/温泉等，不占核心景点名额，核心排完再兜底 */
  var WEAK=/街$|巷$|步行街|公园|湿地|乐园|温泉|广场|商圈|街区|夜市|市集|欢乐谷/;
  var names=cityScenicNames(cityName);
  (poolSpots||[]).forEach(function(s){ var nm=s.n||s.name||''; if(nm && !NONSPOT.test(nm) && names.indexOf(nm)<0) names.push(nm); });
  function classify(n){
    if(!n||!n.n) return null;
    var hit=names.length?matchScenic(n.n,names):null;
    if(hit){ n.n=hit; return WEAK.test(hit)?'weak':'spot'; }
    if(NONSPOT.test(n.n)) return 'other';
    return names.length?'other':'spot';
  }
  var used={}, scenic=[], weakArr=[];
  localGroups.forEach(function(g){
    (g.nodes||[]).forEach(function(n){
      if(!n||!n.n) return;
      var k=classify(n);
      if(k==='spot' && !used[n.n]){ used[n.n]=1; scenic.push(n); }
      else if(k==='weak' && !used[n.n]){ used[n.n]=1; weakArr.push(n); }
    });
  });
  (poolSpots||[]).forEach(function(s){
    var node={n:s.n||s.name||'', d:s.d||s.desc||'', t:s.t||s.p||''};
    if(!node.n) return;
    var k=classify(node);
    if(k==='spot' && !used[node.n]){ used[node.n]=1; scenic.push(node); }
    else if(k==='weak' && !used[node.n]){ used[node.n]=1; weakArr.push(node); }
  });
  /* 白名单中尚未用到的景点一并纳入候选，避免手写/行程节点偏少导致每天只剩 1 站 */
  names.forEach(function(canon){
    if(!canon || used[canon]) return;
    used[canon]=1;
    var node={n:canon, d:'当地代表性景点', t:''};
    if(WEAK.test(canon)) weakArr.push(node); else scenic.push(node);
  });
  /* 核心景点足够排满 2 站/天才每天 2 个；天数长、核心景点不够时退化为每天 1 个 */
  var min = scenic.length >= L*2 ? 2 : 1;
  var buckets=localGroups.map(function(g){ return {label:g.label, nodes:[]}; });
  var idx=0, k, bi;
  for(k=0;k<min;k++){
    buckets.forEach(function(b){ if(idx<scenic.length) b.nodes.push(scenic[idx++]); });
  }
  while(idx<scenic.length){
    var b=buckets[idx%L];
    if(b.nodes.length<3) b.nodes.push(scenic[idx]);
    idx++;
  }
  /* 弱景点只补到还空着的天，不往已排核心景点的天里硬塞 */
  var wi=0;
  buckets.forEach(function(b){
    if(!b.nodes.length && wi<weakArr.length) b.nodes.push(weakArr[wi++]);
  });
  buckets.forEach(function(b){
    if(!b.nodes.length) b.nodes.push({n:'自由活动', d:'慢节奏的一天：睡到自然醒，附近街巷随性逛逛，把前几天的遗憾补上。', t:''});
  });
  bi=0;
  return days.map(function(g){ return /跨城/.test(g.label||'') ? g : buckets[bi++]; });
}

function ruleData(pd, name, reqDays){
  var raw=buildDayGroups(pd, reqDays, curExcursions, name);
  var days=rebalanceDays(raw, pd.spots, reqDays, name);
  days=dedupeMealNodes(days, pd.foods, name);
  return {days:days, foods:dedupeFoods(pd.foods), hotels:pd.hotels, traffic:pd.traffic};
}

/* ============ 行程动态报价表：按本行程节点 + 城市三档基准累加 ============ */
function parseYuan(s){
  if(!s) return null;
  var str=String(s);
  if(/免费|¥0|0元|无门票|免票/.test(str)) return 0;
  var m=str.match(/¥\s*(\d+(?:\.\d+)?)/);
  if(m) return Math.round(+m[1]);
  m=str.match(/(\d+)\s*元/);
  return m ? +m[1] : null;
}
function parseFoodPrice(p){
  if(!p) return null;
  var m=String(p).match(/¥\s*(\d+(?:\.\d+)?)/);
  if(m) return Math.round(+m[1]);
  return null;
}
var BUDGET_DEF={transport:[300,1200],hotel:{budget:180,comfort:300,luxury:500},food:{budget:60,comfort:95,luxury:150},ticket:{budget:30,comfort:60,luxury:100},local:{budget:22,comfort:38,luxury:70}};

function renderBudget(name, c, data, reqDays, ppl){
  ppl=Number(ppl)||1;
  var bud=(window.MYL_BUDGET&&window.MYL_BUDGET.baseOf(name,c&&c.country))||BUDGET_DEF;
  var nights=Math.max(0,reqDays-1);
  var rooms=ppl===1?1:ppl===2?1:2;
  /* 解析本行程节点门票 */
  var ticketFixed=0, ticketNodes=[];
  (data.days||[]).forEach(function(g){
    (g.nodes||[]).forEach(function(n){
      var v=parseYuan(n.t);
      if(v!==null){ ticketFixed+=v; ticketNodes.push({n:n.n||'', p:v}); }
    });
  });
  var foodNodes=(data.foods||[]).map(function(f){return {n:f.n||'', p:parseFoodPrice(f.p)};}).filter(function(f){return f.n;});

  var tiers=[['budget','经济'],['comfort','舒适'],['luxury','品质']];
  function calc(t){
    var lo=bud.transport[0], hi=bud.transport[1], mid=Math.round((lo+hi)/2);
    var flightPer=t==='budget'?lo:(t==='luxury'?hi:mid);
    var flight=flightPer*ppl;
    var hotel=bud.hotel[t]*nights*rooms;
    var food=bud.food[t]*reqDays*ppl;
    var ticket=ticketFixed>0 ? ticketFixed*ppl : bud.ticket[t]*reqDays*ppl;
    var local=bud.local[t]*reqDays*ppl;
    var total=flight+hotel+food+ticket+local;
    return {flight:flight,hotel:hotel,food:food,ticket:ticket,local:local,total:total,per:Math.round(total/ppl),flightPer:flightPer};
  }
  var rows=[
    {label:'往返大交通', unit:'人均往返', note:'机票/高铁往返', key:'flight', per:'flightPer'},
    {label:'住宿', unit:'每晚每间', note:nights+' 晚 × '+rooms+' 间', key:'hotel'},
    {label:'餐饮', unit:'每人每天', note:reqDays+' 天 × '+ppl+' 人', key:'food'},
    {label:'景点门票', unit:'每人', note:ticketFixed>0?'按行程节点累加':'未标票价按每日门票基准', key:'ticket'},
    {label:'当地交通', unit:'每人每天', note:'地铁/打车/接驳', key:'local'}
  ];
  var cmap={budget:calc('budget'),comfort:calc('comfort'),luxury:calc('luxury')};
  var head='<tr><th>项目</th><th>口径</th>'+tiers.map(function(t){return '<th>'+t[1]+'</th>';}).join('')+'</tr>';
  var body=rows.map(function(r){
    var tds=tiers.map(function(t){
      var v=cmap[t[0]][r.key];
      var per=r.per?'<div class="dt-unit">人均 ¥'+cmap[t[0]][r.per]+'</div>':'';
      return '<td><div class="dt-sub">¥'+v.toLocaleString()+'</div>'+per+'</td>';
    }).join('');
    return '<tr><td class="dt-label">'+r.label+'<div class="dt-note">'+r.note+'</div></td>'+tds+'</tr>';
  }).join('');
  var totalRow='<tr class="dt-total"><td>合计总价</td><td>按本行程测算</td>'+tiers.map(function(t){
    return '<td><div class="dt-sub">¥'+cmap[t[0]].total.toLocaleString()+'</div><div class="dt-unit">人均 ¥'+cmap[t[0]].per.toLocaleString()+'</div></td>';
  }).join('')+'</tr>';

  var spotDetail=ticketNodes.length
    ? '<div class="budget-sub"><b>本行程门票明细</b>'+ticketNodes.map(function(s){
        return '<div class="li">'+esc(s.n)+'<span class="lp">'+(s.p===0?'免费':'¥'+s.p+'/人')+'</span></div>';
      }).join('')+'</div>' : '';
  var foodDetail=foodNodes.length
    ? '<div class="budget-sub"><b>美食人均参考</b>'+foodNodes.map(function(s){
        return '<div class="li">'+esc(s.n)+'<span class="lp">'+(s.p==null?'以门店为准':'¥'+s.p+'/人')+'</span></div>';
      }).join('')+'</div>' : '';

  return '<div class="section budget-section"><h3><i class="fas fa-receipt"></i> 行程报价表（'+reqDays+' 天 · '+ppl+' 人）</h3>'+
    '<div class="dt-wrap"><table class="dt">'+head+body+totalRow+'</table></div>'+
    '<div class="note">大交通为往返人均区间估算；住宿按晚数与房间数，餐饮/门票/当地交通按天数人数累加。价格为公开参考价，实际以景区、酒店与平台实时报价为准。</div>'+
    '<div class="budget-detail-col">'+spotDetail+foodDetail+'</div>'+
  '</div>';
}


/* ============ 站点 AI 代理（后台 DeepSeek，Key 不出后端，无需访客填 Key） ============ */
var lastRaw='';
var FREE_SYS='你是 MYL 旅行网站的 AI 旅行顾问，中文、友好、简洁。可以回答：目的地推荐与对比、行程节奏建议、景点玩法、季节天气与穿搭、交通/住宿/美食/预算、签证出入境、行前准备，以及本站收录城市、景点、美食、预订入口相关问题。当用户表达出要做行程规划（提到城市、天数、人数、预算、带谁出行等），若「出发时间或季节」「几天」「几个人与同行关系」「预算」这四项里缺两项及以上，先不要给方案，用一段话把缺的问清（最多三问、一次问完），信息齐了再出按天的要点。信息只缺一项时可直接给，边给边补。门票价格、开放时间、周几闭馆、余票、班次、名额，一律不许编造：能从本站知识库取到的照写，取不到就写“以景区官方公示为准”。 用户明确指定了城市下辖区/片区时，围绕该片区内真实点位回答，不要用主城其他片区的经典景点凑数；本站未收录的目的地，你也可以基于自身旅行知识给推荐和按天要点，景点必须真实知名、不要挂名泛化凑数，并在开头注明“本站未收录该目的地，供参考，出行前请再核对”。若用户明确要一份按天排列的结构化路书，先给要点，并提示可在下方一句话生成完整路书。';
function freeChat(raw, cb){
  siteChat([{role:'system',content:FREE_SYS},{role:'user',content:String(raw||'')}], cb);
}
/* 站点 AI 代理端点：按顺序依次回退，哪个可达走哪个；Key 只在后端，前端不存 */
var SITE_APIS=[
  'https://1542537436-h68qqsb997.ap-guangzhou.tencentscf.com',
  'https://myl-ai-proxy.yinliangan46.workers.dev',
  'https://lvyou-wangzhan.vercel.app/api/chat'
];
function siteChat(messages, cb){
  var idx=0;
  function attempt(){
    if(idx>=SITE_APIS.length){ cb(new Error('AI 代理暂不可达，请稍后再试或使用内置规划引擎')); return; }
    var url=SITE_APIS[idx++];
    var ctrl=new AbortController();
    var timer=setTimeout(function(){ctrl.abort();},18000);
    fetch(url,{
      method:'POST',
      signal:ctrl.signal,
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model:'auto', messages:messages, temperature:0.7, max_tokens:3000})
    }).then(function(r){
      clearTimeout(timer);
      if(!r.ok)throw new Error('HTTP '+r.status);
      return r.json();
    }).then(function(d){
      var text=d&&d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content;
      if(!text)throw new Error('空响应');
      cb(null,text);
    }).catch(function(e){clearTimeout(timer);attempt();});
  }
  attempt();
}
/* 兼容模型换用近义字段名：把“每日行程/行程安排/活动/景点/备注”等别名归一到 days/nodes 结构，避免误判解析失败而回退内置引擎 */
function normalizeLLM(j){
  if(!j) return j;
  if(!j.days){ j.days=j['每日行程']||j['行程']||j.itinerary||[]; }
  (j.days||[]).forEach(function(g){
    if(!g.nodes){ g.nodes=g['行程安排']||g['活动列表']||g.pins||[]; }
    (g.nodes||[]).forEach(function(n){
      if(!n.n) n.n=n['景点']||n['活动']||n.name||'';
      if(!n.d) n.d=n['备注']||n['活动']||n.desc||'';
      if(!n.t) n.t=n['建议游玩时长']||n['门票']||'';
    });
  });
  return j;
}
function llmGenerate(name,c,pd,reqDays,cb,fromTune,tuneText,rawText){
  var ctx={
    城市:name, 国家:c.country||'中国', 天数:reqDays, 人数:ans.ppl||2,
    预算档:({budget:'经济',comfort:'舒适',luxury:'品质'})[ans.budget]||'舒适',
    偏好:({food:'美食',sight:'景观',culture:'人文',relax:'休闲'})[ans.pref]||'综合',
    跨城景点:curExcursions.map(function(e){return e.city+'·'+e.name;}),
    用户指定片区:ans.district||'无',
    站内是否收录:c?'是':'否',
    站内景点库:pd.spots.slice(0,20).map(function(s){return s.n+(s.d?'：'+s.d:'');}),
    站内美食库:pd.foods.slice(0,8).map(function(f){return f.n;}),
    站内酒店库:pd.hotels.slice(0,4).map(function(h){return h.a+(h.p?'（'+h.p+'）':'');})
  };
  var sys='你是一名专业旅行规划师，根据用户需求结合站内景点/美食/酒店库生成贴近真实的中文路书。严格输出纯 JSON（不要 markdown 代码块、不要任何解释文字），格式：{"days":[{"label":"Day 1 · 主题","nodes":[{"n":"节点名","d":"一句话说明","t":"门票或时长"}]}],"foods":[{"n":"","d":"","p":""}],"hotels":[{"a":"","l":"","p":""}],"traffic":["交通方式：说明"]}. 要求：1) days 数量必须正好等于指定天数；2) 只有 ctx「跨城景点」明确列出的景点才安排跨城；ctx 为空时，不得主动加入任何异地城市、航班、高铁或往返大交通，本次按本地目的地游处理；3) 内容贴近真实地理与门票常识；4) 全部中文；5) 忠实用户原话：天数、人数、同行关系、明确提到的景点（含其他城市的跨城景点）不得遗漏、不得擅自改成默认值；6) 用户提到的景点若不在站内库，仍按原话列入，并在说明里标注其所属城市；7) 若用户说的是城市辖区/片区/街巷（如“XX区”“XX路”“XX街”），一律按本地目的地处理，不要当成跨城景点，也不要安排往返大交通或机票高铁；8) 若用户指定了城市下辖区/片区（ctx「用户指定片区」不是“无”），景点优先围绕该片区内的真实点位安排；片区内点位不足时就近延伸并在说明里注明，不要拿主城其他片区的经典大景点来填充本片区行程；9) 每日景点数量要合理均衡：城市可排景点充足时（如3天以内的热门城市），每天安排2-3个景点，不要出现整天只有1个景点的安排；只有当天数较长、站内景点不够排满时，才允许某天1个景点或自由活动；跨城一日游当天除外；10) 站内库仅作参考。若该城不在站内库，可凭常识补充真实、确有其地的知名古迹/名山/古镇/景区/街区；禁止用“城市名+博物馆/古镇/古城/公园/步行街/纪念馆”这类挂名泛化名称凑数，也不要编不存在的景点；没把握就少列，把当天写成自由活动或慢逛，不要硬凑节点。门票价格、开放时间不确定时对应字段留空或写“以景区公示为准”，不要瞎写数字，也不要写“周一闭馆”这类没把握的规定。11) 若该城不在站内库，在 days 第一条节点说明里或开头注明“本站未收录该目的地，供参考，出行前请再核对”。';
  var user='请生成行程 JSON，需求：'+JSON.stringify(ctx);
  if(rawText)user+='\n\n用户原话：“'+rawText+'”（以原话为准：天数、人数、同行人、跨城景点与 ctx 解析不符时，按原话纠正）。';
  if(fromTune)user+='\n\n用户调整要求：'+tuneText+'（在原行程基础上修改后输出完整 JSON）';
  siteChat([{role:'system',content:sys},{role:'user',content:user}],function(err,text){
    if(err)return cb(false,null,err.message||String(err));
    try{
      var t2=text.trim().replace(/^```(json)?\s*/i,'').replace(/```\s*$/,'').trim();
      var m=t2.match(/\{[\s\S]*\}/);
      var j=normalizeLLM(JSON.parse(m?m[0]:t2));
      if(!j.days||!j.days.length)throw new Error('days 为空');
      j.days=j.days.slice(0,reqDays);
      while(j.days.length<reqDays)j.days.push({label:'Day X · 自由深度', nodes:[{n:'自由活动', d:'慢节奏补充一天，逛吃为主。', t:''}]});
      j.days=rebalanceDays(j.days, pd.spots, reqDays, name);
      j.days=dedupeMealNodes(j.days, pd.foods, name);
      j.days.forEach(function(g,i){g.label='Day '+(i+1)+' · '+String(g.label||'行程').replace(/^Day\s*\d+\s*(?:·\s*)?/,'').replace(/^·\s*/,'');});
      j.foods=dedupeFoods((j.foods&&j.foods.length?j.foods:pd.foods).map(function(f){return {n:f.n||f.name||'', d:f.d||f.desc||'', p:f.p||f.price||''};}));
      j.hotels=(j.hotels&&j.hotels.length?j.hotels:pd.hotels).map(function(h){return {a:h.a||h.name||'', l:h.l||h.area||'', p:h.p||h.price||''};});
      j.traffic=(j.traffic&&j.traffic.length)?j.traffic.map(String):pd.traffic;
      cb(true,j);
    }catch(e){cb(false,null,'AI 返回解析失败：'+e.message);}
  });
}

/* ============ 生成入口：配置了大模型走 AI，否则规则引擎 ============ */
function generate(fromTune, tuneText){
  var name=ans.city;
  var c=MYL.getCity(name);
  var pd=planData(name);
  var reqDays=Math.max(1,Math.min(15,parseInt(ans.days,10)||7));
  /* 硬保险：原话没有明确跨城意图时，不携带任何异地景点，避免同名地标（如鼓楼→大同）被误判成跨城 */
  if(!/去|到|顺路|顺便|加上|加一天|跨城|专程|打卡|周边游|一日往返/.test(lastRaw||'')){
    curExcursions=[];
  }
  curExcursions=(curExcursions||[]).filter(function(e){return e.city!==name;});
  $('planBox').innerHTML='<div class="plan"><div class="plan-cover"><h2>🤖 '+esc(name)+' · '+reqDays+'天路书生成中…</h2><div class="sub">DeepSeek 规划中，通常 5-15 秒</div></div></div>';
  $('planBox').scrollIntoView({behavior:'smooth'});
  llmGenerate(name,c,pd,reqDays,function(ok,data,err){
    if(ok){ renderPlan(name,c,pd,data,reqDays,'llm'); return; }
    /* 片区/未收录目的地：内置规则引擎没有可用素材，禁止拿主城经典点位凑假路书；转 AI 文字建议并提示重试 */
    var needAI = !!(ans.district) || !(pd.spots&&pd.spots.length);
    if(!needAI){
      renderPlan(name,c,pd,ruleData(pd,name,reqDays),reqDays,'rule',err);
      return;
    }
    $('planBox').innerHTML='<div class="plan"><div class="plan-cover"><h2>AI 行程服务暂时没连上</h2><div class="sub">'+esc(String(err||'网络或代理超时'))+'<br>本站没有用内置景点给你凑数，稍等片刻可点「重新生成」。</div></div></div>';
    var pend=appendBotLoading();
    freeChat(lastRaw,function(e2,reply){
      if(e2||!reply){ pend.innerHTML='<div class="q">AI 暂时不可用</div><div>请稍后在输入框重新发一次你的需求。</div>'; return; }
      pend.innerHTML='<div class="q">旅行顾问 · 文字建议</div><div>'+esc(reply).replace(/&lt;br&gt;/g,'<br>').replace(/&lt;b&gt;/g,'<b>').replace(/&lt;\/b&gt;/g,'</b>')+'</div>';
    });
  },fromTune,tuneText,fromTune?tuneText:lastRaw);
}

function renderPlan(name,c,pd,data,reqDays,src,err){
  var ppl=ans.ppl;
  var prefLabel=(QS[4].opts.find(function(o){return o.v===ans.pref;})||{}).label||'综合';
  var bname=ans.budget==='budget'?'经济':ans.budget==='comfort'?'舒适':'品质';
  var dayHtml=data.days.map(function(g){
    var nodes=g.nodes.map(function(s){return '<div class="node"><div class="t">'+s.n+tag(s.t)+'</div><div class="d">'+(s.d||'')+'</div></div>';}).join('');
    return '<div class="node"><div class="t">'+g.label+'</div>'+nodes+'</div>';
  }).join('')||'<div class="node"><div class="d">该城行程节点整理中，可参考下方景点与交通安排。</div></div>';
  var foods=data.foods.map(function(f){return '<div class="node"><div class="t">'+f.n+tag(f.p)+'</div><div class="d">'+(f.d||'')+'</div></div>';}).join('')||'<div class="node"><div class="d">本地美食清单整理中。</div></div>';
  var hotels=data.hotels.map(function(h){return '<div class="node"><div class="t">'+h.a+tag(h.p)+'</div><div class="d">'+(h.l||'')+'</div></div>';}).join('')||'<div class="node"><div class="d">住宿推荐整理中，可点下方酒店入口查询。</div></div>';
  var traffic=data.traffic.map(function(t){return '<div class="node"><div class="d"><i class="fas fa-arrow-right" style="color:var(--primary)"></i> '+t+'</div></div>';}).join('');
  if(!traffic){traffic='<div class="node"><div class="d">该城交通方案整理中，可点下方机票与火车票入口查询班次。</div></div>';}
  var excNote=curExcursions.length?(' · 顺路跨城：'+curExcursions.map(function(e){return e.city+'·'+e.name;}).join('、')):'';
  var unlistedNote=(!c)?' · ⚠️ 本站未收录该目的地，供参考，出行前请再核对':'';
  var srcNote=src==='llm'
    ? ' · DeepSeek 生成'
    : (' · MYL 规划引擎'+(err?('（AI 兜底：'+esc(String(err).slice(0,50))+'）'):''));

  var shareLines=[];
  data.days.forEach(function(g,i){
    shareLines.push('第'+(i+1)+'天 '+String(g.label).replace(/^Day\s*\d+\s*·\s*/,'')+'：'+g.nodes.map(function(s){return s.n;}).filter(Boolean).slice(0,4).join(' → '));
  });
  var shareData={
    city:name, daysN:reqDays, ppl:ppl, pref:prefLabel, budget:bname, country:(c.country||'中国'),
    days:data.days.map(function(g){return {label:String(g.label||'').replace(/^Day\s*\d+\s*·\s*/,''), nodes:(g.nodes||[]).slice(0,4).map(function(s){return {n:s.n||'', d:String(s.d||'').slice(0,40), t:s.t||''};})};}),
    foods:(data.foods||[]).slice(0,3).map(function(f){return {n:f.n||'', p:f.p||''};}),
    hotels:(data.hotels||[]).slice(0,2).map(function(h){return {a:h.a||'', l:String(h.l||'').slice(0,24), p:h.p||''};}),
    traffic:(data.traffic||[]).slice(0,2)
  };
  var shareTitle = name+' '+reqDays+'天'+ppl+'人路书';
  var shareToken = Date.now().toString(36) + Math.floor(Math.random()*1e4).toString(36);
  /* 行程结构化数据存入 localStorage，避免把整段 JSON 拼进 URL 导致 URI Too Long；
     URL 只保留模式、标题与一个短令牌，海报页同源读取。 */
  try {
    localStorage.setItem('myl_share_plan', JSON.stringify({
      token: shareToken, title: shareTitle, data: shareData,
      lines: shareLines.slice(0, 12), ts: Date.now()
    }));
  } catch (e) {}
  var shareUrl='share.html?mode=plan&title='+encodeURIComponent(shareTitle)+'&t='+encodeURIComponent(shareToken);
  $('planBox').innerHTML=
  '<div class="plan">'+
    '<div class="plan-cover"><h2>'+name+' · '+reqDays+'天'+ppl+'人路书</h2><div class="sub">'+bname+'档 · 偏好：'+prefLabel+' · '+(c.country||'中国')+(ans.district?' · '+ans.district:'')+excNote+srcNote+unlistedNote+'</div></div>'+
    '<div class="section"><h3><i class="fas fa-plane-departure"></i> 交通安排</h3>'+traffic+
      '<div class="link-grid" style="margin-top:12px">'+
        '<a class="link-card" href="'+pd.flight+'" target="_blank" rel="noopener"><b>携程机票</b><span>查询往返航班</span></a>'+
        '<a class="link-card" href="'+pd.train+'" target="_blank" rel="noopener"><b>12306 火车票</b><span>查询高铁/动车</span></a>'+
      '</div></div>'+
    '<div class="section"><h3><i class="fas fa-map-location-dot"></i> 景点节点（按天分段）</h3>'+dayHtml+'</div>'+
    '<div class="section"><h3><i class="fas fa-utensils"></i> 美食推荐</h3>'+foods+'</div>'+
    '<div class="section"><h3><i class="fas fa-hotel"></i> 住宿建议</h3>'+hotels+'</div>'+
    renderBudget(name,c,data,reqDays,ppl)+
    '<div class="section"><h3><i class="fas fa-link"></i> 预订入口</h3><div class="link-grid">'+
      '<a class="link-card" href="'+pd.ctrip+'" target="_blank" rel="noopener"><b>携程景点</b><span>门票与预约查询</span></a>'+
      '<a class="link-card" href="'+pd.hotelsUrl+'" target="_blank" rel="noopener"><b>携程酒店</b><span>查询住宿价格</span></a>'+
      '<a class="link-card" href="https://www.12306.cn" target="_blank" rel="noopener"><b>12306</b><span>火车票预订</span></a>'+
    '</div></div>'+
  '</div>'+
  '<div class="plan tune-box" id="tuneBox">'+
    '<h3><i class="fas fa-wand-magic-sparkles"></i> 对话式调整 <span class="tune-new">AI 增强 · 新</span></h3>'+
    '<div class="tune-row"><input id="tuneInput" placeholder="如：改成5天 / 加一天去玉龙雪山 / 预算紧凑一点 / 换成美食优先" autocomplete="off" /><button id="tuneGo"><i class="fas fa-arrows-rotate"></i> 调整</button></div>'+
    '<div class="tune-tip">支持：改天数、改预算档、改偏好、换城市、点名跨城景点（如「加一天去玉龙雪山」）；调整后立即重新生成路书。</div>'+
  '</div>'+
  '<div style="margin-bottom:30px"><button class="btn btn-ghost" onclick="location.reload()"><i class="fas fa-rotate-left"></i> 重新生成一份</button>'+
  ' <a class="btn btn-ghost" href="'+shareUrl+'" target="_blank" rel="noopener"><i class="fas fa-share-nodes"></i> 生成分享海报</a></div>';
  bindTune();
  $('planBox').scrollIntoView({behavior:'smooth'});
}

/* ============ AI 增强：意图解析 + 对话式调整（新增模块） ============ */
function matchCity(text){
  if(!window.MYL||!text) return null;
  var best=null;
  MYL.indexCities().forEach(function(c){
    var n=c&&c.name||'';
    if(n.length>=2 && text.indexOf(n)>=0 && (!best||n.length>best.length)) best=n;
  });
  return best;
}
/* 库内匹配不到时，从原话里兜底抽一个县/市/区/镇地名，交给 AI 用通用知识规划 */
function extractPlace(text){
  if(!text) return null;
  /* 只认带行政区划后缀的地名；无后缀的生僻县名交给 DeepSeek 在对话中识别，前端不硬拆中文 */
  var m=String(text).match(/([一-龥]{2,5}?(?:县|市|区|旗|镇|盟))/);
  if(!m) return null;
  var n=m[1];
  if(/^(市区|城市|省会|市场|市内|本市|全国|全省|地区)$/.test(n)) return null;
  return n;
}
function detectDays(t){
  var m=t.match(/(\d+)\s*[天日]/);
  if(m){var n=parseInt(m[1],10);if(n>=1)return String(Math.min(n,15));}
  /* 中文数字：十X / X十 */
  m=t.match(/十([一二三四五六七八九]?)\s*[天日]/);
  if(m){
    if(!m[1])return '10';
    return String(10+({'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9}[m[1]]||0));
  }
  m=t.match(/([一二两三四五六七八九])\s*[天日]/);
  if(m){return String({'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9}[m[1]]);}
  if(/半个月|半月/.test(t))return '15';
  if(/一周|一个星期|一星期/.test(t))return '7';
  if(/周末|两天|2天|两日/.test(t))return '2';
  if(/三天|3天|三日/.test(t))return '3';
  if(/四天|4天|四日/.test(t))return '4';
  if(/五天|5天|五日/.test(t))return '5';
  /* 旅居/长住未说天数：默认按 7 天规划 */
  if(/旅居|长住|慢生活|住上一段/.test(t))return '7';
  return null;
}
function detectPpl(t){
  if(/独行|一个人|自己去|独自|单人/.test(t))return '1';
  if(/对象|情侣|闺蜜|夫妻|爱人|女朋友|男朋友|老婆|老公|蜜月|求婚|两个人|二人|双人|2人|两人/.test(t))return '2';
  if(/爸妈|父母|家人|家庭|孩子|娃|老人|一群|朋友|团队|3人|四人|一家/.test(t))return '3';
  var m=t.match(/(\d+)\s*人/);
  if(m){var n=parseInt(m[1],10);return n<=1?'1':(n===2?'2':'3');}
  return null;
}
function detectBudget(t){
  var m=t.match(/(\d{3,6})\s*(?:块|元|预算)?/);
  if(m){
    var n=parseInt(m[1],10);
    if(n<=1500)return 'budget';
    if(n<=5000)return 'comfort';
    return 'luxury';
  }
  if(/穷游|省钱|经济|便宜|紧凑|省着/.test(t))return 'budget';
  if(/豪华|高端|品质|奢华|不差钱|预算充足|住好/.test(t))return 'luxury';
  if(/舒适|适中|标准/.test(t))return 'comfort';
  return null;
}
function detectPref(t){
  if(/美食|吃|小吃|火锅|面食|夜市|逛吃/.test(t))return 'food';
  if(/拍照|出片|打卡|风景|景观|景色|看海|雪山|日落|日出/.test(t))return 'sight';
  if(/博物馆|人文|历史|研学|文化|古建|寺庙|遗址|研学/.test(t))return 'culture';
  if(/休闲|躺|慢游|放松|度假|泡酒店|发呆|不赶/.test(t))return 'relax';
  return null;
}
function detectWhen(t){
  return /\d+\s*月|\d{1,2}\s*[月\-\/\.]\s*\d{1,2}|\d{1,2}\s*号|春节|过年|寒假|暑假|清明|五一|十一|国庆|元旦|周末|下周|下月|月底|月初|这周|本周|下周|儿童节|情人节/.test(t);
}
function detectDistrict(t){
  if(!t) return null;
  var m=String(t).match(/([一-龥]{2,4}(?:区|县))/);
  if(!m) return null;
  var d=m[1];
  if(/^(市区|城区|郊区|地区|新区|园区)$/.test(d)) return null;
  return d;
}
function parseIntent(t){
  return {
    city:matchCity(t)||extractPlace(t),
    district:detectDistrict(t),
    days:detectDays(t),
    ppl:detectPpl(t),
    budget:detectBudget(t),
    pref:detectPref(t),
    when:detectWhen(t)
  };
}
/* ---- 跨城景点识别：用户提到邻城景点（如去大理却提玉龙雪山）时自动安排跨城 ---- */
function spotCityIndex(){
  if(window._mylSpotIdx)return window._mylSpotIdx;
  var idx={};
  var C=window.CITY_SPOT_COORDS||{};
  Object.keys(C).forEach(function(k){
    var p=k.split('·');
    if(p.length===2&&p[1]&&!/机场|车站|站$/.test(p[1]))idx[p[1]]=p[0];
  });
  var D=window.CITY_DETAIL||{};
  Object.keys(D).forEach(function(k){
    var city=D[k]&&D[k].name;
    (D[k].routePins||[]).forEach(function(n){
      if(n&&!/机场|车站/.test(n)&&!idx[n])idx[n]=city;
    });
  });
  window._mylSpotIdx=idx;
  return idx;
}
function findExcursions(text){
  if(!window.MYL||!text||!ans.city)return [];
  var idx=spotCityIndex(),out=[],seen={};
  /* 跨城必须有明确出行意图词；纯本地描述里的同名地标（如“鼓楼区”）不拆成跨城景点 */
  var crossIntent=/去|到|顺路|顺便|加上|加一天|跨城|专程|打卡|周边游|一日往返/;
  var hasIntent=crossIntent.test(text);
  Object.keys(idx).forEach(function(n){
    if(n.length<2)return;
    var pos=text.indexOf(n);
    if(pos<0)return;
    var after=text.slice(pos+n.length,pos+n.length+1);
    /* 后面紧跟 区/县/市/镇/路/街/巷：是本地辖区或街巷名，不是跨城景点 */
    if(/[区县市镇路街巷]/.test(after))return;
    if(!hasIntent)return;
    if(idx[n]!==ans.city&&!seen[n]&&!MYL.getCity(n)){
      seen[n]=1;out.push({name:n,city:idx[n]});
    }
  });
  return out;
}
function appendBotLoading(){
  $('chat').style.display='block';
  var d=document.createElement('div');
  d.className='bubble bot';
  d.id='pendingBot';
  d.innerHTML='<div class="q">正在思考…</div>';
  $('chat').appendChild(d);
  return d;
}
function smartStart(raw){
  var text=(raw||'').trim();
  if(!text){alert('先输入你的旅行想法吧');return;}
  var iv=parseIntent(text);
  /* 切换到全新目的地：清掉上一座城市残留的天数/人数/预算/偏好与跨城列表，避免串城 */
  if(iv.city && iv.city!==ans.city){ ans={}; curExcursions=[]; }
  Object.keys(iv).forEach(function(k){ if(iv[k]) ans[k]=iv[k]; });
  lastRaw=text;
  /* 无明确目的地：走开放问答，由 DeepSeek 直接回答或追问，不强制出路书 */
  if(!iv.city){
    $('chat').style.display='block';
    $('chat').innerHTML+='<div class="bubble me">'+esc(text)+'</div>';
    var pend=appendBotLoading();
    freeChat(text,function(err,reply){
      if(err||!reply){pend.innerHTML='<div class="q">暂时没连上 AI，换个说法再试试，或先选一座目的地城市 👇</div>';return;}
      pend.innerHTML='<div class="q">旅行顾问</div><div>'+esc(reply).replace(/&lt;br&gt;/g,'<br>').replace(/&lt;b&gt;/g,'<b>').replace(/&lt;\/b&gt;/g,'</b>')+'</div>';
    });
    return;
  }
  /* A「快速路书」模式：不追问，缺的按默认补齐，只在顶部提示一句 */
  if(PLAN_MODE==='fast'){
    var assumed=[];
    if(!ans.days){ans.days='3';assumed.push('3 天');}
    if(!ans.ppl){ans.ppl='2';assumed.push('2 人');}
    if(assumed.length&&!ans._fastNote){
      ans._fastNote=1;
      $('chat').style.display='block';
      $('chat').innerHTML+='<div class="bubble bot"><div class="q">先按默认排：'+assumed.join(' / ')+' · 舒适预算 · 综合口味</div><div>哪条不对就直说，比如「改成 5 天」「预算紧一点」「换成美食优先」。</div></div>';
    }
  }
  /* 主动提问：目的地已明确、但关键信息缺两项以上，先问清再排路线（页面布局不动，只在对话区多一条气泡） */
  if(!ans.asked && PLAN_MODE!=='fast'){
    var miss=[];
    if(!ans.days) miss.push('打算玩几天');
    if(!ans.ppl) miss.push('几个人、和谁一起（爸妈/朋友/孩子）');
    if(!ans.budget) miss.push('大概的预算（含不含大交通都能说）');
    if(!ans.when&&!ans.date&&!ans.month) miss.push('哪个月或哪天出发');
    if(miss.length>=2){
      ans.asked=true;
      ans.city=iv.city;
      $('chat').style.display='block';
      $('chat').innerHTML+='<div class="bubble me">'+esc(text)+'</div>'
        +'<div class="bubble bot"><div class="q">先确认几件事，我好把'+esc(iv.city)+'的路线排准</div><div>'
        +'① '+esc(miss[0])+'<br>② '+esc(miss[1])+(miss[2]?'<br>③ '+esc(miss[2]):'')
        +'<br><span style="color:#8a7f6a;font-size:13px">在底部的输入框回我就行，例如「4天，两个人，预算4000，12月中旬」。</span></div></div>';
      var si=$('smartInput');
      if(si){ setTimeout(function(){ try{ si.focus(); }catch(e){} }, 300); }
      return;
    }
  }

  var got=['city','days','ppl','budget','pref'].filter(function(k){return ans[k];});
  if(!got.length){
    $('chat').style.display='block';
    $('chat').innerHTML+='<div class="bubble bot"><div class="q">这句话里的信息我还没读懂 😅</div><div>可以带上城市、天数、偏好，比如「带爸妈去西安玩4天，人文研学」；或者点击下方按钮改用分步问答。</div></div>';
    return;
  }
  $('smartBox').style.display='none';
  $('steps').style.display='block';
  $('chat').style.display='block';
  $('chat').innerHTML+='<div class="bubble me">'+text+'</div>';
  curExcursions=findExcursions(text);
  var excTag=curExcursions.length?(' 🚄 顺路：'+curExcursions.map(function(e){return e.name+'（'+e.city+'）';}).join('、')):'';
  var tags=got.map(function(k){
    if(k==='city')return '📍 '+ans.city;
    if(k==='days')return '🗓️ '+ans.days+'天';
    if(k==='ppl')return '👥 '+ans.ppl+'人';
    if(k==='budget')return '💰 '+({budget:'经济',comfort:'舒适',luxury:'品质'})[ans.budget];
    return '🎯 '+({food:'美食',sight:'景观',culture:'人文',relax:'休闲'})[ans.pref];
  }).join(' ')+excTag;
  if(curExcursions.length){
    $('chat').innerHTML+='<div class="bubble bot"><div class="q">你提到的'+curExcursions.map(function(e){return e.name;}).join('、')+'在'+curExcursions.map(function(e){return e.city;}).join('、')+'，我已经为你在路书里安排好跨城一日游 🚄</div></div>';
  }
  var missing=QS.filter(function(q){return !ans[q.key];}).map(function(q){return LABEL[q.key];});
  if(PLAN_MODE==='fast'){
    if(!ans.budget){ans.budget='comfort';}
    if(!ans.pref){ans.pref='sight';}
    $('chat').innerHTML+='<div class="bubble bot"><div class="q">已识别：'+tags+'</div>'+
      '快速模式不追问，剩下的按默认补齐，直接排路书…</div>';
    generate();
    return;
  }
  $('chat').innerHTML+='<div class="bubble bot"><div class="q">已识别你的需求：'+tags+'</div>'+
    (missing.length?('还差：'+missing.join('、')+'，我继续问你 👇'):'信息齐全，正在生成路书…')+'</div>';
  qi=QS.findIndex(function(q){return !ans[q.key];});
  if(qi<0){generate();}else{renderSteps();ask();}
}
function parseTune(t){
  lastRaw=t;
  var msgs=[], iv=parseIntent(t);
  if(iv.city && iv.city!==ans.city){ans.city=iv.city;curExcursions=[];msgs.push('目的地 → '+iv.city);}
  if(iv.days && iv.days!==ans.days){ans.days=iv.days;msgs.push('天数 → '+ans.days+'天');}
  if(iv.ppl && iv.ppl!==ans.ppl){ans.ppl=iv.ppl;msgs.push('人数 → '+ans.ppl+'人');}
  if(iv.budget && iv.budget!==ans.budget){ans.budget=iv.budget;msgs.push('预算 → '+({budget:'经济',comfort:'舒适',luxury:'品质'})[ans.budget]);}
  if(iv.pref && iv.pref!==ans.pref){ans.pref=iv.pref;msgs.push('偏好 → '+({food:'美食',sight:'景观',culture:'人文',relax:'休闲'})[ans.pref]);}
  var exc=findExcursions(t);
  if(exc.length){
    exc.forEach(function(e){
      if(!curExcursions.some(function(x){return x.name===e.name;}))curExcursions.push(e);
    });
    msgs.push('跨城安排 → '+exc.map(function(e){return e.city+'·'+e.name;}).join('、'));
  }
  /* 用户明确要求去掉跨城 */
  if(/不去|去掉|删除|取消/.test(t)){
    var removed=[];
    curExcursions=curExcursions.filter(function(e){
      if(t.indexOf(e.name)>=0){removed.push(e.name);return false;}
      return true;
    });
    if(removed.length)msgs.push('已移除 → '+removed.join('、'));
  }
  return msgs;
}
function bindTune(){
  var input=$('tuneInput'), go=$('tuneGo');
  if(!input||!go)return;
  function doTune(){
    var t=input.value.trim();
    if(!t)return;
    var msgs=parseTune(t);
    if(!msgs.length){
      $('tuneBox').querySelector('.tune-tip').textContent='没听懂这个调整，试试：改成5天 / 加一天去玉龙雪山 / 预算紧凑一点 / 换成美食优先 / 换个城市去杭州';
      return;
    }
    $('tuneBox').querySelector('.tune-tip').textContent='已按「'+msgs.join('，')+'」重新生成 ✅';
    generate(true, t);
  }
  go.onclick=doTune;
  input.addEventListener('keydown',function(e){if(e.key==='Enter')doTune();});
}
function setPlanMode(m){
  PLAN_MODE=m;
  var pick=$('pickBox'); if(pick) pick.style.display='none';
  var sm=$('smartBox'); if(sm) sm.style.display='block';
  var bar=$('modeBar'); if(bar) bar.style.display='flex';
  var mt=$('modeText');
  if(mt) mt.innerHTML = m==='fast'
    ? 'A · 快速路书<span style="font-weight:400;color:#8a93a0;font-size:12px">（按站内点位库直接排，不追问）</span>'
    : 'B · AI 定制<span style="font-weight:400;color:#8a93a0;font-size:12px">（会先问你几句，再排）</span>';
  var hint=document.querySelector('.smart-hint');
  if(hint) hint.textContent = m==='fast'
    ? '带上城市和天数就行，比如「去成都 3 天」「青岛 4 天，想看海」。'
    : '先说说目的地和大致想法，我缺什么会问你要。';
  if(m==='fast'){ var si=$('smartInput'); if(si){ try{ si.focus(); }catch(e){} } }
}
function initSmart(){
  var input=$('smartInput'), go=$('smartGo');
  if(!input||!go)return;
  var sw=$('modeSwitch');
  if(sw) sw.onclick=function(){
    var pick=$('pickBox');
    if(pick) pick.style.display='block';
    var sm=$('smartBox'); if(sm) sm.style.display='none';
    var bar=$('modeBar'); if(bar) bar.style.display='none';
    try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){}
  };
  Array.prototype.forEach.call(document.querySelectorAll('.pick-card'),function(el){
    el.onclick=function(){ setPlanMode(el.dataset.m||'fast'); };
  });
  var qm=(location.search.match(/[?&]m=(fast|ai)/)||[])[1];
  if(qm) setPlanMode(qm);
  go.onclick=function(){smartStart(input.value);};
  input.addEventListener('keydown',function(e){if(e.key==='Enter')smartStart(input.value);});
  Array.prototype.forEach.call(document.querySelectorAll('.chip'),function(c){
    c.onclick=function(){input.value=c.dataset.t;smartStart(c.dataset.t);};
  });
  $('skipSmart').onclick=function(){
    $('smartBox').style.display='none';
    $('steps').style.display='block';
    $('chat').style.display='block';
    qi=0;renderSteps();ask();
  };
}
initSmart();





