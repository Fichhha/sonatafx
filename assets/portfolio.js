(() => {
  'use strict';
  const q = s => document.querySelector(s);
  const all = (s, inEl = document) => Array.from(inEl.querySelectorAll(s));
  const config = window.SONATAFX;
  const count = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'работа' : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'работы' : 'работ');
  // Контакты и стоимость не приходится искать в разметке.
  const channels = { telegram: 'https://t.me/' + config.telegram.replace(/^@/, ''), kwork: config.kwork, youtube: config.youtube };
  all('[data-channel]').forEach(a => {
    a.href = channels[a.dataset.channel].replace(/\/$/, '') + (a.hasAttribute('data-shorts') ? '/shorts' : '');
  });
  q('[data-telegram-handle]').textContent = config.telegram;
  if (config.replyTime.trim()) {
    q('#reply-time').textContent = 'Отвечаю обычно в течение ' + config.replyTime.trim();
    q('#reply-time').hidden = false;
  }
  all('[data-service]').forEach(card => {
    const service = config.services[card.dataset.service];
    card.querySelector('[data-price]').textContent = service.price;
    card.querySelector('[data-term]').textContent = service.term;
  });

  // Заказать — это текст заявки для копирования, а не имитация её отправки.
  const box = q('#request-text');
  all('[data-order]').forEach(a => a.addEventListener('click', () => {
    const line = 'Услуга: ' + a.closest('[data-service]').querySelector('h3').textContent;
    if (/^Услуга:.*$/m.test(box.value)) box.value = box.value.replace(/^Услуга:.*$/m, line);
    else {
      const breakAt = box.value.indexOf('\n');
      box.value = breakAt < 0 ? box.value + '\n' + line : box.value.slice(0, breakAt) + '\n' + line + box.value.slice(breakAt);
    }
    box.focus({ preventScroll: true });
  }));
  q('#request-form').addEventListener('submit', e => e.preventDefault());
  q('#copy').addEventListener('click', async function () {
    try { await navigator.clipboard.writeText(box.value); this.textContent = 'Заявка скопирована'; }
    catch { box.focus(); box.select(); this.textContent = 'Скопируйте выделенный текст'; }
    setTimeout(() => this.textContent = 'Скопировать заявку', 2600);
  });

  const reviewList = q('#review-list'), reviewToggle = q('#reviews-toggle');
  const el = (tag, text, cls) => { const x = document.createElement(tag); x.textContent = text; if (cls) x.className = cls; return x; };
  // Не выводим незаполненные карточки, звёзды или приписанные клиенту отзывы.
  const reviews = config.reviews.filter(r => r && r.name && r.order && r.text);
  reviews.forEach((r, i) => {
    const card = document.createElement('article'); card.className = 'review-card';
    card.append(el('h3', r.order), el('blockquote', r.text));
    const meta = el('p', [r.name, r.date || ''].filter(Boolean).join(' · '));
    card.append(meta);
    if (r.rating != null && r.rating !== '') card.append(el('span', 'Оценка: ' + r.rating, 'review-rating'));
    card.hidden = i >= 4; reviewList.append(card);
  });
  q('#reviews').hidden = !reviews.length;
  reviewList.hidden = !reviews.length; reviewToggle.hidden = reviews.length <= 4;
  reviewToggle.addEventListener('click', () => {
    const expanded = reviewToggle.getAttribute('aria-expanded') !== 'true';
    reviewToggle.setAttribute('aria-expanded', String(expanded)); reviewToggle.textContent = expanded ? 'Свернуть отзывы' : 'Все отзывы';
    all('.review-card', reviewList).forEach((card, i) => card.hidden = !expanded && i >= 4);
  });

  // Фото подменяет исходную эмблему только после успешной загрузки.
  if (config.avatar) {
    const wrap = q('.about-visual'), emblem = wrap.querySelector('img');
    const loadPhoto = () => {
      const photo = new Image();
      photo.onload = () => { photo.alt = 'Данила Васютин, автор SonataFX'; photo.decoding = 'async'; emblem.replaceWith(photo); };
      photo.src = config.avatar;
    };
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(entries => { if (entries[0].isIntersecting) { obs.disconnect(); loadPhoto(); } }, { rootMargin: '200px' });
      obs.observe(wrap);
    } else loadPhoto();
  }

  const work = q('#work'), btns = all('[data-filter]', work), archive = q('#work-archive'), toggle = q('#archive-toggle');
  let filter = 'Все', expanded = false;
  const matches = card => filter === 'Все' || card.dataset.type.split(' ').includes(filter);
  function renderGallery() {
    all('article[data-type]', work).forEach(card => { card.hidden = !!card.closest('[data-gameplay]') || !matches(card); });
    all('.folio-shelf, .folio-ai-block', work).forEach(shelf => {
      if (shelf.hasAttribute('data-gameplay')) { shelf.hidden = true; return; }
      const n = all('article[data-type]:not([hidden])', shelf).length;
      shelf.hidden = n === 0 || (shelf === archive && !expanded);
      const label = shelf.querySelector('.folio-count'); if (label) label.textContent = count(n);
      if (shelf === archive) toggle.hidden = n === 0;
    });
    toggle.setAttribute('aria-expanded', String(expanded && !toggle.hidden));
    toggle.textContent = expanded ? 'Свернуть работы' : 'Показать все работы';
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
  }
  toggle.onclick = () => { expanded = !expanded; renderGallery(); };
  btns.forEach(b => b.onclick = () => { filter = b.dataset.filter; expanded = false; renderGallery(); });
  renderGallery();

  const d = q('#sonata-player'), v = d.querySelector('video'), catalog = JSON.parse(q('#film-catalog').textContent);
  let opener = null, active = null;
  const note = el('p', '', 'film-error'); note.setAttribute('role', 'status'); note.hidden = true; q('.film-file').before(note);
  function openFilm(e) {
    const target = e.currentTarget, item = catalog[target.dataset.film];
    if (!item || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || typeof d.showModal !== 'function') return;
    e.preventDefault(); opener = target; active = item; note.hidden = true;
    v.src = item.src; if (item.poster) v.poster = item.poster; else v.removeAttribute('poster');
    q('#film-title').textContent = item.title;
    q('.film-summary').textContent = [item.format, item.duration, item.description].filter(Boolean).join(' · ');
    q('.film-details').textContent = item.details || ''; q('.film-details').hidden = !item.details;
    q('.film-file').href = item.src; q('.film-file').textContent = 'Открыть видео отдельно';
    d.showModal(); q('.close').focus({ preventScroll: true }); v.play().catch(() => {});
  }
  v.addEventListener('error', () => {
    if (!active || !v.hasAttribute('src')) return;
    note.textContent = 'Видео не загрузилось. Попробуйте открыть его отдельно.'; note.hidden = false;
    if (active.originalSrc) { q('.film-file').href = active.originalSrc; q('.film-file').textContent = 'Открыть исходное видео'; }
  });
  all('[data-film]').forEach(a => a.addEventListener('click', openFilm));
  q('.close').onclick = () => d.close();
  d.addEventListener('close', () => { active = null; v.pause(); v.removeAttribute('src'); v.removeAttribute('poster'); v.load(); opener?.focus({ preventScroll: true }); });
  d.addEventListener('click', e => {
    if (e.target !== d) return; const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
  all('.folio-im img,.feature-art img', work).forEach(img => {
    const onError = () => { img.hidden = true; img.parentElement.classList.add('poster-unavailable'); };
    img.addEventListener('error', onError, { once: true });
    if (img.complete && !img.naturalWidth && img.currentSrc) onError();
  });
  const menu = q('.burger'), nav = q('nav');
  menu.onclick = () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
  nav.onclick = () => { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); };
})();
