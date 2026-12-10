/* بيحدد الوضع (فاتح/داكن) قبل أول رسم عشان مفيش وميض */
(function () {
  document.documentElement.className += ' js';
  try {
    var saved = localStorage.getItem('ma-theme');
    var theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
