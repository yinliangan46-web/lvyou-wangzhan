/* 顶栏头像：未登录是空心人像 → 登录后显示头像或邮箱首字母 */
(function(){
  function run(){
    var el = document.getElementById('userAvatar');
    if(!el) return;
    var C = window.AUTH_CONFIG || {};
    if(!C.url || !C.key || !window.supabase) return;
    var sb = supabase.createClient(C.url, C.key);
    sb.auth.getSession().then(function(r){
      var s = r.data && r.data.session;
      if(!s) return;
      var u = s.user || {}, md = u.user_metadata || {};
      el.classList.add('on');
      if(md.avatar_url){
        el.innerHTML = '<img src="' + md.avatar_url + '" alt="头像">';
      } else {
        var ch = (md.nickname || u.email || 'M').charAt(0).toUpperCase();
        el.innerHTML = '<span>' + ch + '</span>';
      }
      el.setAttribute('aria-label', '我的账号');
    });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
