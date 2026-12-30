// Apply a saved preference before the first paint. CSS handles system defaults.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'garavito-theme';
  function readTheme() {
    try {
      const saved = localStorage.getItem(key);
      if (['dark', 'light'].includes(saved)) root.dataset.theme = saved;
    } catch { /* Storage may be unavailable in a private window. */ }
  }
  readTheme();

  document.addEventListener('DOMContentLoaded', () => {
    const theme = document.querySelector('.theme');
    const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
    const updateTheme = () => theme.setAttribute('aria-pressed', String(isDark()));
    theme.hidden = false;
    updateTheme();
    theme.addEventListener('click', () => {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      updateTheme();
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
    });
    system.addEventListener('change', updateTheme);

    const menu = document.querySelector('.menu');
    const header = menu.closest('header');
    const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
    menu.hidden = false;
    menu.addEventListener('click', () => {
      menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menu.focus();
      }
    });
    for (const event of ['click', 'focusin']) {
      document.addEventListener(event, e => { if (!header.contains(e.target)) closeMenu(); });
    }
    matchMedia('(max-width: 48rem)').addEventListener('change', closeMenu);
    window.addEventListener('pageshow', () => { closeMenu(); readTheme(); updateTheme(); });

    const input = document.querySelector('#query');
    if (!input) return;
    input.closest('.search').hidden = false;
    const status = document.querySelector('.status');
    const sections = document.querySelectorAll('.pub .row');
    const normalize = text => text.toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    function filter() {
      const words = normalize(input.value).split(' ').filter(Boolean);
      let count = 0;
      sections.forEach(group => {
        const before = count;
        group.querySelectorAll('li').forEach(item => {
          const text = normalize(item.textContent);
          item.hidden = !words.every(word => text.includes(word));
          if (!item.hidden) count++;
        });
        group.hidden = before === count;
      });
      status.textContent = !words.length ? '' : count === 0 ? 'No matches. Try another name, title, or year.'
        : count + (count === 1 ? ' result' : ' results');
    }
    input.addEventListener('input', filter);
    window.addEventListener('pageshow', filter);
  });
})();
