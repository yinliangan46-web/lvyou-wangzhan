/* 行程自动归档：登录状态下，生成完行程静默写入 Supabase 的 trips 表（不动页面） */
(function(){
  function run(){
    var C = window.AUTH_CONFIG || {};
    if(!C.url || !C.key || !window.supabase) return;
    var sb = supabase.createClient(C.url, C.key);
    var uid = null, timer = null, lastHash = '';

    sb.auth.getSession().then(function(r){
      var s = r.data && r.data.session;
      if(s && s.user) uid = s.user.id;
    });

    function pick(el){ return el ? (el.innerText || el.textContent || '').trim() : ''; }

    function save(){
      if(!uid) return;
      var plan = pick(document.getElementById('planBox'));
      var chat = pick(document.getElementById('chat'));
      if(!plan && !chat) return;
      var input = document.getElementById('smartInput');
      var prompt = (input && input.value || '').trim();
      var title = (prompt || plan.split('\n')[0] || '未命名行程').slice(0, 40);
      var body = (chat + '\n\n' + plan).slice(0, 20000);
      var hash = String(body.length) + '|' + body.slice(0, 200);
      if(hash === lastHash) return;
      lastHash = hash;
      sb.from('trips').upsert({
        user_id: uid,
        title: title,
        prompt: prompt.slice(0, 400),
        plan: body,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,title' }).then(function(res){
        if(res.error) console.warn('[trip-sync]', res.error.message);
      });
    }

    var target = document.getElementById('planBox');
    if(!target) return;
    new MutationObserver(function(){
      clearTimeout(timer);
      timer = setTimeout(save, 3000);
    }).observe(target, { childList: true, subtree: true, characterData: true });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
