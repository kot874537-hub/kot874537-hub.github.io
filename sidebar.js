(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.querySelector('.menu-backdrop');
  const home = document.getElementById('home-content');
  const content = document.getElementById('page-content');
  const status = document.getElementById('page-status');
  const mobile = matchMedia('(max-width: 760px)');
  const pages = {coffee: 'coffee.html', food: 'food.html', munich: 'munich.html'};
  const titles = {home: 'Главная', coffee: 'Виды кофе', food: 'Еда в кофейне', munich: 'Кофе в Мюнхене'};
  let requestId = 0;
  root.classList.add('js');
  function syncMenu() {
    const open = mobile.matches ? root.classList.contains('menu-open') : !root.classList.contains('menu-collapsed');
    toggle.setAttribute('aria-expanded', String(open));
    sidebar.inert = mobile.matches && !open;
  }
  function closeMobile() { root.classList.remove('menu-open'); syncMenu(); }
  toggle.addEventListener('click', () => {
    root.classList.toggle(mobile.matches ? 'menu-open' : 'menu-collapsed');
    syncMenu();
  });
  backdrop.addEventListener('click', closeMobile);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { closeMobile(); toggle.focus(); }
  });
  mobile.addEventListener('change', () => { closeMobile(); syncMenu(); });
  function select(page) {
    sidebar.querySelectorAll('[data-page]').forEach(link => {
      const active = link.dataset.page === page;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
  }
  async function show(page) {
    if (page !== 'home' && !pages[page]) return;
    const id = ++requestId;
    select(page);
    closeMobile();
    document.title = titles[page] + ' — Зёрна и моменты';
    if (page === 'home') {
      home.hidden = false; content.hidden = true; content.replaceChildren(); status.textContent = 'Открыта главная страница'; window.scrollTo(0, 0); return;
    }
    home.hidden = true; content.hidden = false;
    content.replaceChildren();
    const message = document.createElement('p'); message.className = 'wrap'; message.textContent = 'Загружаем раздел…'; content.append(message);
    status.textContent = 'Загрузка: ' + titles[page];
    try {
      const response = await fetch(pages[page]);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const html = await response.text();
      if (id !== requestId) return;
      const pageDocument = new DOMParser().parseFromString(html, 'text/html');
      const main = pageDocument.querySelector('main');
      if (!main) throw new Error('Страница пуста');
      content.replaceChildren(main);
      status.textContent = 'Открыт раздел: ' + titles[page];
      window.scrollTo(0, 0);
    } catch (error) {
      if (id !== requestId) return;
      message.textContent = 'Не удалось загрузить раздел. ';
      const link = document.createElement('a'); link.href = pages[page]; link.target = '_self'; link.textContent = 'Открыть страницу напрямую'; message.append(link);
      status.textContent = 'Не удалось загрузить раздел';
    }
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    const name = url.pathname.split('/').pop();
    let page = Object.keys(pages).find(key => pages[key] === name);
    if (name === 'index.html') page = 'home';
    if (!page) return;
    e.preventDefault();
    const hash = '#' + page;
    if (location.hash !== hash) history.pushState(null, '', hash);
    show(page);
  });
  window.addEventListener('popstate', () => {
    const page = location.hash.slice(1);
    show(pages[page] ? page : 'home');
  });
  syncMenu();
  const initial = location.hash.slice(1);
  if (pages[initial]) show(initial);
})();
