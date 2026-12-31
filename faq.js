/* Search the static FAQ text locally. No network or search logging. */
(function () {
  'use strict';
  const normalise = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  const tokens = value => normalise(value).split(/\s+/).filter(Boolean);
  function matches(item, query, filter) {
    const eligible = filter === 'all' || (filter === 'popular' ? item.popular : item.category === filter);
    if (!eligible) return false;
    const haystack = normalise(item.text + ' ' + (item.keywords || ''));
    return tokens(query).every(word => haystack.includes(word));
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = {normalise, matches}; return; }
  const browser = document.getElementById('faq-browser');
  if (!browser) return;
  const controls = document.getElementById('faqControls');
  const search = document.getElementById('faqSearch');
  const count = document.getElementById('faqCount');
  const empty = document.getElementById('faqEmpty');
  const expand = document.getElementById('faqExpand');
  const buttons = [...browser.querySelectorAll('[data-faq-filter]')];
  const groups = [...browser.querySelectorAll('[data-faq-group]')];
  const items = [...browser.querySelectorAll('[data-faq-item]')].map(el => ({
    el, category: el.dataset.category, popular: el.dataset.popular === 'true',
    text: el.textContent, keywords: el.dataset.keywords
  }));
  let filter = 'popular';
  function visible() { return items.filter(item => !item.el.hidden); }
  function updateExpand() {
    const current = visible();
    const allOpen = current.length > 0 && current.every(item => item.el.open);
    expand.textContent = allOpen ? 'Collapse visible answers' : 'Expand visible answers';
    expand.hidden = current.length === 0;
  }
  function render() {
    let shown = 0;
    for (const item of items) {
      item.el.hidden = !matches(item, search.value, filter);
      if (!item.el.hidden) shown++;
    }
    for (const group of groups) group.hidden = !items.some(i => i.category === group.dataset.faqGroup && !i.el.hidden);
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.faqFilter === filter));
    count.textContent = shown + (shown === 1 ? ' question' : ' questions') + ' shown, ' + items.length + ' in the library';
    empty.hidden = shown !== 0;
    updateExpand();
  }
  function reset(nextFilter) { search.value = ''; filter = nextFilter; render(); search.focus(); }
  search.addEventListener('input', () => {
    if (filter === 'popular' && tokens(search.value).length) filter = 'all';
    render();
  });
  for (const button of buttons) button.addEventListener('click', () => { filter = button.dataset.faqFilter; render(); });
  document.getElementById('faqClear').addEventListener('click', () => reset('all'));
  document.getElementById('faqReset').addEventListener('click', () => reset('all'));
  expand.addEventListener('click', () => {
    const current = visible();
    const open = !current.every(item => item.el.open);
    for (const item of current) item.el.open = open;
    updateExpand();
  });
  for (const item of items) item.el.addEventListener('toggle', updateExpand);
  function followHash() {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return false; }
    const item = items.find(i => i.el.id === id);
    if (!item) return false;
    filter = 'all'; search.value = ''; render(); item.el.open = true;
    requestAnimationFrame(() => item.el.scrollIntoView({block:'start',behavior:'instant'}));
    return true;
  }
  controls.hidden = false;
  if (!followHash()) render();
  window.addEventListener('hashchange', followHash);
})();
