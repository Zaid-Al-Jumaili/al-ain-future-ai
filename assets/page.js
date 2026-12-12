(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = JSON.parse($('#data').textContent), root = document.documentElement, card = $('#card'), big = $('#big'), view = $('.view');

  // language: both are in the page, this only switches which one shows
  function lang(l, keep) {
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = D.title[l];
    for (const e of $$('[data-aria]')) e.setAttribute('aria-label', D.aria[e.dataset.aria][l]);
    if (keep) try { localStorage.setItem('lang', l); } catch {}
    centre();
  }
  const centre = () => { view.scrollLeft = (view.scrollWidth - view.clientWidth) * .48; };
  $('#lang').onclick = () => { lang(root.lang === 'ar' ? 'en' : 'ar', true); if (big.open) caption(); };
  const bar = () => $('header').classList.toggle('solid', scrollY > 80);
  addEventListener('scroll', bar, { passive: true });
  bar();

  // small card for a zone on the picture from above
  function zone(id, from) {
    for (const a of $$('[data-card]')) a.hidden = a.dataset.card !== id;
    for (const b of $$('[data-zone]', $('#top'))) b.setAttribute('aria-pressed', b.dataset.zone === id);
    if (!id) return card.classList.remove('on');
    const m = from?.matches('.mark') ? from : $(`.mark[data-zone=${id}]`);
    const right = m.getBoundingClientRect().left > innerWidth / 2;                 // the card opens on the other side, so the zone stays visible
    card.classList.toggle('left', right);
    card.classList.toggle('right', !right);
    card.classList.add('on');
  }

  // large picture, with the others of the same zone
  let set = [], at = 0;
  const caption = () => { const f = set[at].closest('figure'), c = $('figcaption', f) || $('h3', f.parentElement); $('p', big).innerHTML = c.innerHTML.replace(/<b>(.)<\/b>/, '$1: '); };
  function show(i) { at = (i + set.length) % set.length; const p = $('img', set[at]); $('img', big).src = p.src; $('img', big).alt = p.alt; caption(); }

  document.addEventListener('click', e => {
    const b = e.target.closest('button, a, [data-zone]');
    if (e.target === big || (b && b.dataset.do === 'close')) return big.close();
    if (!b) { if (!e.target.closest('#card')) zone(null); return; }
    if (b.matches('.shot')) { set = $$(`.shot[data-group=${b.dataset.group}]`); show(set.indexOf(b)); big.showModal(); }
    else if (b.dataset.do) show(at + (b.dataset.do === 'next' ? 1 : -1));
    else if (b.dataset.zone && b.closest('#top')) zone(b.dataset.zone, b);
    else if (b.dataset.zone) { const id = { games: 'workshops', client_kiosks: 'kiosks', fountain: 'coffee' }[b.dataset.zone] || b.dataset.zone; document.getElementById(id)?.scrollIntoView(); }
    else if (b.closest('#card')) zone(null);
  });
  addEventListener('keydown', e => {
    if (big.open && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) show(at + (e.key === 'ArrowRight' ? 1 : -1));
    else if (e.key === 'Escape' && !big.open) zone(null);
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.plan [data-zone]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });

  lang((() => { if (location.hash === '#ar') return 'ar'; try { return localStorage.getItem('lang') || 'en'; } catch { return 'en'; } })());
  addEventListener('load', centre);
})();
