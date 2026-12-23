'use strict';

const get = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));

// The original title remains readable without scripts and by screen readers.
function startRoleAnimation() {
  const primary = get('.role-label').textContent;
  const roles = [primary, 'MERN Stack Developer', 'React.js Developer', 'Node.js Developer'];
  const display = get('.role-text');
  const toggle = get('#role-toggle');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let role = 0;
  let deleting = true;
  let paused = false;
  let timer;

  function step() {
    const title = roles[role];
    const length = display.textContent.length + (deleting ? -1 : 1);
    display.textContent = title.slice(0, length);
    let delay = deleting ? 40 : 86;
    if (length === 0) {
      role = (role + 1) % roles.length;
      deleting = false;
      delay = 185;
    } else if (length === title.length) {
      deleting = true;
      delay = 2300;
    }
    timer = setTimeout(step, delay);
  }

  function sync() {
    clearTimeout(timer);
    if (reduced.matches) role = 0;
    display.textContent = roles[role];
    deleting = true;
    const playing = !paused && !reduced.matches && !document.hidden;
    display.classList.toggle('typing', playing);
    toggle.hidden = reduced.matches;
    toggle.classList.toggle('paused', paused);
    toggle.title = paused ? 'Play title animation' : 'Pause title animation';
    toggle.setAttribute('aria-label', toggle.title);
    if (playing) timer = setTimeout(step, 2300);
  }
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
}

startRoleAnimation();

const theme = get('#theme');
function useTheme(light) {
  document.documentElement.classList.toggle('light', light);
  theme.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  get('meta[name="theme-color"]').content = light ? '#faf8ff' : '#171327';
}
try {
  useTheme(localStorage.getItem('portfolio-theme') === 'light');
} catch { useTheme(false); }
theme.addEventListener('click', () => {
  const light = !document.documentElement.classList.contains('light');
  useTheme(light);
  try { localStorage.setItem('portfolio-theme', light ? 'light' : 'dark'); }
  catch { /* Private browsing can disable storage. */ }
});

const menu = get('#menu');
const nav = get('#navigation');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.mast') && nav.classList.contains('open')) setMenu(false);
});
const header = get('.header');
const navItems = all('nav a');
const sections = navItems.map(link => get(link.hash));
function highlightSection() {
  header.classList.toggle('scrolled', window.scrollY > 12);
  const marker = header.offsetHeight + 60;
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= marker) current = index;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    current = sections.length - 1;
  }
  navItems.forEach((item, index) => {
    if (current === index) item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive:true});
window.addEventListener('resize', () => { setMenu(false); highlightSection(); });
window.addEventListener('load', highlightSection);

const filters = all('.filter button');
const projects = all('.project');
const expand = get('#expand');
function showProjects(kind, expanded) {
  const matching = projects.filter(card => kind === 'all' || kind === card.dataset.category);
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.kind === kind)));
  const visible = kind === 'all' && !expanded ? matching.slice(0, 2) : matching;
  projects.forEach(card => { card.hidden = !visible.includes(card); });
  expand.hidden = kind !== 'all' || matching.length <= 2;
  expand.setAttribute('aria-expanded', String(expanded));
  get('#expand span').textContent = expanded ? 'Show fewer projects' : 'Show ' + (projects.length - 2) + ' more projects';
  get('#project-count').textContent = visible.length + ' projects shown';
  highlightSection();
}
filters.forEach(button => button.addEventListener('click', () => showProjects(button.dataset.kind, true)));
expand.addEventListener('click', () => {
  const expanding = expand.getAttribute('aria-expanded') === 'false';
  showProjects('all', expanding);
  if (expanding) {
    const firstLink = projects[2].querySelector('a,button');
    firstLink.focus({preventScroll:true});
    projects[2].scrollIntoView({block:'start'});
  } else {
    get('#projects').scrollIntoView({block:'start'});
    get('[data-kind="all"]').focus({preventScroll:true});
  }
});
showProjects('all', false);

// Keep a small, offline sample available independently of the original project's server.
const preview = get('#preview');
const search = get('#search-stays');
const sort = get('#sort-stays');
const results = get('.results');
const stays = all('.results details');
function updateStays() {
  const term = search.value.trim().toLowerCase();
  const order = sort.value === 'low' ? 1 : sort.value === 'high' ? -1 : 0;
  const sorted = [...stays].sort((a,b) => order * (Number(a.dataset.price) - Number(b.dataset.price)));
  for (const stay of sorted) {
    stay.hidden = !stay.textContent.toLowerCase().includes(term);
    results.append(stay);
  }
  get('.empty').hidden = stays.some(stay => !stay.hidden);
}
search.addEventListener('input', updateStays);
sort.addEventListener('change', updateStays);
get('#sample')?.addEventListener('click', () => {
  search.value = '';
  sort.value = 'default';
  stays.forEach(stay => { stay.open = false; });
  updateStays();
  preview.showModal();
});
get('#close-preview').addEventListener('click', () => preview.close());
get('#clear').addEventListener('click', () => { search.value = ''; updateStays(); search.focus(); });
preview.addEventListener('click', event => {
  const box = preview.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) preview.close();
});

const emailLink = get('.email-line a');
const copyStatus = get('#copy-status');
let timer;
get('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(emailLink.textContent);
    copyStatus.textContent = 'Email address copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(emailLink);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = 'Address selected. Use Copy to save it.';
  }
  clearTimeout(timer);
  timer = setTimeout(() => { copyStatus.textContent = ''; }, 3500);
});
const form = get('#compose');
form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  const value = name => fields.get(name).trim();
  const status = get('#form-status');
  if (['name','email','subject','message'].some(field => !value(field))) {
    status.textContent = 'Please complete all four fields.';
    return;
  }
  const message = value('message') + '\r\n\r\n' + value('name') + '\r\n' + value('email');
  status.textContent = 'If your email app didn’t open, copy the address and send your message manually.';
  window.location.href = emailLink.href + '?subject=' + encodeURIComponent(value('subject')) +
    '&body=' + encodeURIComponent(message);
});
get('#year').textContent = new Date().getFullYear();
