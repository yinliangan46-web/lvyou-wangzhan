/* MYL 账号 · 邮箱验证码登录配置
   去 https://supabase.com 建一个免费项目（New project），然后：
   设置 → API → 复制 Project URL 和 anon public key，填到下面两行。
   填完保存，account.html 就能真发验证码了。 */
window.AUTH_CONFIG = {
    url: '',   // 形如 https://xxxxxxxx.supabase.co
    key: ''    // 形如 eyJhbGciOi...（anon public，可公开在前端使用）
};
