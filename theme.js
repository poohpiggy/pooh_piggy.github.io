(() => {
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const zh = root.lang.toLowerCase().startsWith('zh');
  const storageKey = 'theme';
  let refreshTimer;

  function storedTheme() {
    try {
      const value = localStorage.getItem(storageKey);
      return value === 'light' || value === 'dark' ? value : '';
    } catch {
      return '';
    }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    themeColor.content = theme === 'dark' ? '#171622' : '#f4f4f8';

    let label;
    if (zh) label = theme === 'dark' ? '切换到浅色主题' : '切换到深色主题';
    else label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    for (const button of document.querySelectorAll('.theme-toggle')) {
      button.title = label;
      button.setAttribute('aria-label', label);
    }
  }

  function updateTheme() {
    window.clearTimeout(refreshTimer);
    const manual = storedTheme();
    if (manual) {
      applyTheme(manual);
      return;
    }

    const now = new Date();
    const hour = now.getHours();
    const night = hour < 7 || hour >= 19;
    applyTheme(night ? 'dark' : 'light');

    const untilNextMinute = 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds());
    refreshTimer = window.setTimeout(updateTheme, untilNextMinute);
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('.theme-toggle');
    if (!button) return;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(storageKey, next); } catch {}
    updateTheme();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateTheme();
  });
  window.addEventListener('pageshow', updateTheme);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateTheme);
  updateTheme();
})();
