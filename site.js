'use strict';

const menu = document.getElementById('menu');
const button = document.querySelector('.menubtn');
const english = document.documentElement.lang === 'en';
const navItems = [...menu.querySelectorAll('a')];
const sections = navItems.map(a => document.querySelector(a.hash));
const language = document.querySelector('.langs a:not([aria-current])');
const targetLang = language.getAttribute('href');
function setMenu(open) {
  button.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
button.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    button.focus();
  }
});
function highlight() {
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.34) index = i;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) index = sections.length - 1;
  navItems.forEach((a, i) => {
    if (i === index) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  if (!location.hash) language.href = targetLang + (index ? navItems[index].hash : '');
}
function syncLanguage() {
  if (location.hash === '#active-directory') {
    language.href = targetLang + location.hash;
    return;
  }
  const section = navItems.find(item => item.hash === location.hash);
  language.href = targetLang + (section ? section.hash : '');
}
syncLanguage();
addEventListener('hashchange', syncLanguage);
addEventListener('scroll', highlight, {passive:true});
addEventListener('resize', highlight);
addEventListener('load', highlight);
highlight();

document.querySelectorAll('[data-show]').forEach(trigger => {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  const all = [...panel.querySelectorAll('figure')];
  let index = 0;
  const show = i => {
    index = (i + all.length) % all.length;
    all.forEach((el,k) => el.hidden = index !== k);
    if (all.length > 1) panel.querySelector('.switcher span').textContent = (index+1) + ' / ' + all.length;
  };
  trigger.addEventListener('click', () => {
    panel.querySelectorAll('figure img').forEach(image => { image.loading = 'eager'; });
    show(0);
    panel.showModal();
    panel.scrollTop = 0;
  });
  panel.querySelector('.dismiss').addEventListener('click', () => panel.close());
  panel.addEventListener('click', e => {
    const rect = panel.getBoundingClientRect();
    if (e.target === panel && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) panel.close();
  });
  if (all.length > 1) {
    panel.querySelector('.prev').addEventListener('click', () => show(index - 1));
    panel.querySelector('.next').addEventListener('click', () => show(index + 1));
    panel.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
  }
});
const copy = document.querySelector('.copy');
const note = document.querySelector('.feedback');
let clearNote;
copy.addEventListener('click', async () => {
  const address = document.querySelector('.email a');
  clearTimeout(clearNote);
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    copy.classList.add('copied');
    note.textContent = english ? 'Email copied' : 'Correo copiado';
  } catch {
    const select = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(address);
    select.removeAllRanges();
    select.addRange(range);
    note.textContent = english ? 'Address selected. Use the copy command.' : 'Correo seleccionado. Usa la opción de copiar.';
  }
  clearNote = setTimeout(() => {
    copy.classList.remove('copied');
    note.textContent = '';
  }, 3500);
});
