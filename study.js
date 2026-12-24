// Each illustration selector controls only the figures in its own group.
for (const group of document.querySelectorAll('[data-switcher]')) {
  const buttons = group.querySelectorAll('.modes button');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const item of buttons) {
        const selected = item === button;
        item.setAttribute('aria-pressed', String(selected));
        document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
      }
    });
  }
}

const filters = document.querySelectorAll('.filters button');
const cards = document.querySelectorAll('.projects article');
for (const button of filters) {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    for (const item of filters) item.setAttribute('aria-pressed', String(item === button));
    for (const card of cards) card.hidden = filter !== 'All' && card.dataset.type !== filter;
    onScroll();
  });
}

function openDialog(dialog) {
  dialog.showModal();
  dialog.scrollTop = 0;
}
for (const button of document.querySelectorAll('button.open-project')) {
  const dialog = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => openDialog(dialog));
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

// Keep the current section visible in the navigation, including at the end of the page.
const navigation = document.querySelector('#navigation');
const toggle = document.querySelector('.menu');
const links = [...navigation.querySelectorAll('a')];
const sections = links.map(a => document.querySelector(a.hash));
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  navigation.classList.toggle('open', open);
}
toggle.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('.header')) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
function updateActive() {
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= Math.max(window.innerHeight * .28, 110)) index = i;
  });
  if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3) index = links.length - 1;
  links.forEach((a, i) => {
    if (i === index) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
let scheduled = false;
function onScroll() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => { updateActive(); scheduled = false; });
}
window.addEventListener('scroll', onScroll, {passive: true});
window.addEventListener('resize', onScroll);
window.addEventListener('load', onScroll);
updateActive();

const copy = document.querySelector('.copy');
const citation = document.querySelector('#citation');
const copyLabel = copy.querySelector('span');
let resetTimer;
copy.hidden = false;
copy.addEventListener('click', async () => {
  clearTimeout(resetTimer);
  try {
    await navigator.clipboard.writeText(citation.textContent.trim());
    copyLabel.textContent = 'Copied';
    resetTimer = setTimeout(() => { copyLabel.textContent = 'Copy citation'; }, 2600);
  } catch {
    citation.hidden = !citation.hidden;
    copyLabel.textContent = citation.hidden ? 'Show citation' : 'Hide citation';
    if (!citation.hidden) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(citation);
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }
});

// Keep the three proposal questions beside the same section drawing.
const places = document.querySelectorAll('.places-nav button');
for (const button of places) {
  button.addEventListener('click', () => {
    for (const other of places) {
      const current = other === button;
      other.setAttribute('aria-pressed', String(current));
      document.getElementById(other.getAttribute('aria-controls')).hidden = !current;
    }
  });
}
