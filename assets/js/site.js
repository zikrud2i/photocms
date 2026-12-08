/* PhotoCMS public site: small progressive enhancements. Pages still read fine without JS. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Header: divider on scroll + mobile menu */
  const header = $('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const toggle = $('.nav-toggle'), links = $('.nav-links');
  if (toggle && links) toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', links.classList.toggle('open')));

  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  /* Hero phone: start the selfie -> results loop once the images are in */
  const phone = $('.phone');
  if (phone) {
    const imgs = $$('img', phone);
    Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => phone.classList.add('play'));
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
    faqInput.addEventListener('input', () => {
      const q = faqInput.value.trim().toLowerCase();
      let shown = 0;
      $$('details.qa').forEach(d => {
        const hit = !q || d.textContent.toLowerCase().includes(q);
        d.hidden = !hit; if (hit) shown++;
        if (q && hit) d.open = true;
      });
      $$('.faq-group').forEach(g => { g.hidden = !$$('details.qa', g).some(d => !d.hidden); });
      $('.faq-empty').style.display = shown ? 'none' : 'block';
    });
  }

  /* E-album preview: page-turn book (the old app used react-pageflip) */
  const album = $('#album');
  if (album) {
    const photos = JSON.parse(album.dataset.photos);
    const title = album.dataset.title;
    const img = (seed) => `https://picsum.photos/seed/${seed}/700/880`;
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
      label.textContent = spread === 0 ? 'Cover' : `Pages ${spread * 2 - 1}–${Math.min(spread * 2, pages.length - 1)}`;
    };
    const face = (p) => p && p.seed ? `<img src="${img(p.seed)}" alt="">` : pageHtml(p);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const turn = (dir) => {
      const target = spread + dir;
      if (busy || target < 0 || target >= totalSpreads) return;
      if (reduce) { spread = target; return draw(); }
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
