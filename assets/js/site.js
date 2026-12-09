/* PhotoCMS public site: small progressive enhancements. Every page still reads fine without JS. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: divider on scroll + mobile menu */
  const header = $('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const toggle = $('.nav-toggle'), links = $('.nav-links');
  if (toggle && links) {
    const setOpen = (open) => {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Close main menu' : 'Open main menu');
    };
    toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && links.classList.contains('open')) { setOpen(false); toggle.focus(); } });
  }

  /* Scroll reveal: elements that start below the fold fade up as they enter.
     Siblings in the same group are staggered slightly so a list reads in order. */
  if (!reduceMotion) {
    const groups = ['.section-head', '.steps li', '.feature-list li', '.events li', '.privacy-points li', '.album-teaser > div',
      '.cta-box', '.usecase', '.principles li', '.maker', '.plans .plan', '.compare-wrap', '.faq-group', '.legal-body section',
      '.split .sticky > *', '.prose p', '.table-scroll', '.note'];
    const zoom = ['.mini-book', '.side-photo'];
    let pending = [];
    const prep = (el, extra) => {
      if (el.classList.contains('reveal') || el.getBoundingClientRect().top < window.innerHeight * .92) return;
      const sibs = [...el.parentElement.children].filter(c => c.matches(el.tagName));
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 80 + 'ms');
      el.classList.add('reveal'); if (extra) el.classList.add(extra);
      pending.push(el);
    };
    groups.forEach(sel => $$(sel).forEach(el => prep(el)));
    zoom.forEach(sel => $$(sel).forEach(el => prep(el, 'reveal-zoom')));
    // Reveal anything whose top has come above 90% of the viewport, including elements the
    // reader jumped past (anchor links, fast scrolling), so content can never stay hidden.
    let last = 0, timer = 0;
    const check = () => {
      last = Date.now(); timer = 0;
      const line = window.innerHeight * .9;
      pending = pending.filter(el => { if (el.getBoundingClientRect().top < line) { el.classList.add('in'); return false; } return true; });
      if (!pending.length) { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); }
    };
    // Throttled to one check every 60ms, with a trailing check so the final position is always handled
    const onScroll = () => { if (Date.now() - last > 60) check(); else if (!timer) timer = setTimeout(check, 60); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    check();
  }

  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  /* Hero: phone loop (selfie -> flash -> results). While the phone shows results, the contact sheet marks the matched frames. */
  const phone = $('.phone'), stage = $('.sheet-stage');
  if (phone) {
    const caption = stage && $('[data-sheet-caption]', stage);
    const setMatched = (on) => {
      stage.classList.toggle('matched', on);
      if (caption) caption.textContent = on ? caption.dataset.on : caption.dataset.off;
    };
    const imgs = $$('img', phone);
    Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => {
      if (reduceMotion) { if (stage) setMatched(true); return; }
      phone.classList.add('play');
      if (!stage) return;
      const results = $('.results', phone), started = performance.now();
      setInterval(() => {
        const anim = results.getAnimations ? results.getAnimations()[0] : null;
        const t = ((anim && anim.currentTime != null ? anim.currentTime : performance.now() - started) % 8000) / 8000;
        const on = t > .4 && t < .93;
        if (on !== stage.classList.contains('matched')) setMatched(on);
      }, 150);
    });
  }

  /* Pricing: monthly / yearly */
  const billing = $('.billing');
  if (billing) {
    $$('button', billing).forEach(b => b.addEventListener('click', () => {
      $$('button', billing).forEach(x => x.setAttribute('aria-pressed', x === b));
      const yearly = b.dataset.cycle === 'yearly';
      $$('[data-monthly]').forEach(el => { el.textContent = yearly ? el.dataset.yearly : el.dataset.monthly; });
      $$('[data-per]').forEach(el => { el.textContent = yearly ? '/ month, billed yearly' : '/ month'; });
    }));
  }

  /* FAQ search */
  const faqInput = $('#faq-search');
  if (faqInput) {
    const empty = $('.faq-empty');
    faqInput.addEventListener('input', () => {
      const q = faqInput.value.trim().toLowerCase();
      let shown = 0;
      $$('details.qa').forEach(d => {
        const hit = !q || d.textContent.toLowerCase().includes(q);
        d.hidden = !hit; if (hit) shown++;
        if (q && hit) d.open = true;
      });
      $$('.faq-group').forEach(g => { g.hidden = !$$('details.qa', g).some(d => !d.hidden); });
      empty.style.display = shown ? 'none' : 'block';
    });
  }

  /* E-album preview: page-turn book (the old app used react-pageflip) */
  const album = $('#album');
  if (album) {
    const photos = JSON.parse(album.dataset.photos);
    const title = album.dataset.title;
    // Sample album photos are Unsplash photo ids; real albums will come from GET /v1/e-album-preview/{token}
    const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=700&h=880&q=75`;
    const pages = [{ cover: true }, ...photos.map(s => ({ seed: s })), { end: true }];
    const totalSpreads = Math.ceil((pages.length + 1) / 2);
    const book = $('.book', album), label = $('[data-pageno]', album);
    const prevBtn = $('[data-prev]', album), nextBtn = $('[data-next]', album);
    let spread = 0, busy = false;

    const pageHtml = (p) => {
      if (!p) return '<div class="page"></div>';
      if (p.cover) return `<div class="page cover"><img src="assets/img/logo.png" alt=""><h2>${title}</h2><p>${photos.length} photos</p></div>`;
      if (p.end) return '<div class="page cover"><h2>The End</h2><p>Capturing Moments Together</p></div>';
      return `<div class="page"><img src="${img(p.seed)}" alt=""></div>`;
    };
    const pagesOf = (s) => [pages[s * 2 - 1], pages[s * 2]];
    const draw = () => {
      const [l, r] = pagesOf(spread);
      book.innerHTML = `<div class="spread">${pageHtml(l)}${pageHtml(r)}</div>`;
      prevBtn.disabled = spread === 0; nextBtn.disabled = spread >= totalSpreads - 1;
      label.textContent = spread === 0 ? 'Cover' : `Pages ${spread * 2 - 1}–${Math.min(spread * 2, pages.length - 1)} of ${pages.length - 1}`;
    };
    const face = (p) => p && p.seed ? `<img src="${img(p.seed)}" alt="">` : pageHtml(p);
    const turn = (dir) => {
      const target = spread + dir;
      if (busy || target < 0 || target >= totalSpreads) return;
      if (reduceMotion) { spread = target; return draw(); }
      busy = true;
      const [cl, cr] = pagesOf(spread), [nl, nr] = pagesOf(target);
      book.innerHTML = `<div class="spread">${dir > 0 ? pageHtml(cl) + pageHtml(nr) : pageHtml(nl) + pageHtml(cr)}</div>
        <div class="flip ${dir > 0 ? 'next' : 'prev'}"><div class="face front">${face(dir > 0 ? cr : cl)}</div><div class="face back">${face(dir > 0 ? nl : nr)}</div></div>`;
      const flip = $('.flip', book);
      requestAnimationFrame(() => requestAnimationFrame(() => { flip.style.transform = `rotateY(${dir > 0 ? -180 : 180}deg)`; }));
      // Finish on transitionend, with a timer fallback in case the event never fires (e.g. background tab).
      let done = false;
      const finish = () => { if (done) return; done = true; spread = target; busy = false; draw(); };
      flip.addEventListener('transitionend', finish, { once: true });
      setTimeout(finish, 1100);
    };
    prevBtn.addEventListener('click', () => turn(-1));
    nextBtn.addEventListener('click', () => turn(1));
    book.addEventListener('click', (e) => { const r = book.getBoundingClientRect(); turn(e.clientX - r.left > r.width / 2 ? 1 : -1); });
    document.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
    // Preload so pages don't pop in while turning
    photos.forEach(s => { const i = new Image(); i.src = img(s); });
    draw();
  }
})();
