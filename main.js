'use strict';
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const nav = one('#links');
const menu = one('.menu');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('header')) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const studies = [
  {"name": "Front porch", "idea": "A covered front porch with brick steps", "text": "Brick steps lead up to a porch that runs the length of the front windows. How much room would you want for seating on either side of the doors?"},
  {"name": "Living room", "idea": "A coffered ceiling and built-in shelving by the fireplace", "text": "White beams divide the ceiling into deep squares. Beside the fireplace, open shelves sit above cabinets that keep everyday clutter out of sight."},
  {"name": "Front entry", "idea": "Arched double front doors with glass panes", "text": "The arch over these wood doors softens the straight lines of the porch. Glass panes let daylight into the entry even when the doors are closed."},
  {"name": "Wood shutters", "idea": "Natural wood shutters with black hardware", "text": "The shutters bring a warm wood tone to the white siding. Black rails run above the windows on both sides of the entry."},
  {"name": "Kitchen island", "idea": "A narrow kitchen island with pendant lighting", "text": "A narrow island adds prep space across from the sink. When you plan yours, think about how two people will move between the island, sink and refrigerator."},
  {"name": "Double vanity", "idea": "A double vanity and a glass shower with dark trim", "text": "Two sinks share a long counter. The dark frame around the mirror matches the hardware on the glass shower door."}
];
const slides = all('.photos img');
const selectors = all('.slides button');
const thumbnails = all('.study img');
let selected = 0;
const wrap = (n, count) => (n + count) % count;
function changeSlide(n) {
  selected = wrap(n, slides.length);
  slides.forEach((image,i) => {
    image.classList.toggle('current', i === selected);
    selectors[i].setAttribute('aria-pressed', String(i === selected));
  });
  one('#caption').textContent = studies[selected].name;
}
all('[data-dir]').forEach(button => button.onclick = () => changeSlide(selected + Number(button.dataset.dir)));
selectors.forEach((button,i) => button.onclick = () => changeSlide(i));
function sliderKeys(region, change) {
  let start;
  region.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      change(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  region.addEventListener('touchstart', e => {start = e.touches.length === 1 ? e.touches[0] : null}, {passive:true});
  region.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) change(dx > 0 ? -1 : 1);
  }, {passive:true});
}
sliderKeys(one('.hero'),delta => changeSlide(selected + delta));
const familyPhotos = all('.album img');
const familyPicks = all('.album-picks button');
let familyIndex = 0;
function showFamilyPhoto(index) {
  familyIndex = wrap(index, familyPhotos.length);
  familyPhotos.forEach((photo, i) => {
    const active = i === familyIndex;
    photo.setAttribute('aria-hidden', String(!active));
    familyPicks[i].setAttribute('aria-pressed', String(active));
  });
}
familyPicks.forEach((pick, i) => pick.onclick = () => showFamilyPhoto(i));
all('.album-arrows button').forEach(button => {
  button.onclick = () => showFamilyPhoto(familyIndex + Number(button.dataset.step));
});
sliderKeys(one('.family'), step => showFamilyPhoto(familyIndex + step));
const viewer = one('#viewer');
const planner = one('#planner');
let detail = 0;
function showDetail(n) {
  detail = wrap(n, studies.length);
  const study = studies[detail];
  one('#detail-img').src = thumbnails[detail].src;
  one('#detail-img').alt = thumbnails[detail].alt;
  one('#detail-title').textContent = study.name;
  one('#detail-copy').textContent = study.text;
}
all('.study').forEach((button,i) => button.onclick = () => {
  showDetail(i);
  viewer.showModal();
  viewer.scrollTop = 0;
});
all('[data-shift]').forEach(button => button.onclick = () => showDetail(detail + Number(button.dataset.shift)));
sliderKeys(viewer, delta => showDetail(detail + delta));
all('[data-close]').forEach(button => button.onclick = () => button.closest('dialog').close());
all('dialog').forEach(dialog => {
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  });
});
const form = one('#brief');
const fields = form.elements;
const output = one('#output');
const result = one('#result');
const notice = one('#status');
let inspiration = null;
function switchMode(preview) {
  form.hidden = preview;
  result.hidden = !preview;
  one('#planner-title').textContent = preview ? 'Your project brief' : 'What’s on your mind?';
  notice.textContent = '';
  planner.scrollTop = 0;
  one('#planner-title').focus({preventScroll:true});
}
function openPlan(type) {
  if (type) fields.project.value = type;
  if (nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus({preventScroll:true});
  }
  planner.showModal();
  switchMode(false);
}
all('[data-plan]').forEach(button => button.onclick = () => openPlan(button.dataset.plan));
one('#use').onclick = () => {
  inspiration = studies[detail];
  one('.idea img').src = thumbnails[detail].src;
  one('.idea span').textContent = inspiration.idea;
  one('.idea').hidden = false;
  viewer.close();
  openPlan();
};
function clearIdea() {
  inspiration = null;
  one('.idea').hidden = true;
}
one('#remove').onclick = clearIdea;
form.addEventListener('submit', event => {
  event.preventDefault();
  const lines = ['Project: ' + fields.project.value, 'Location: ' + fields.place.value.trim(), 'Timing: ' + fields.timing.value];
  if (inspiration) lines.push('Design idea: ' + inspiration.idea);
  if (fields.notes.value.trim()) lines.push('Priorities: ' + fields.notes.value.trim());
  output.textContent = lines.join('\n');
  switchMode(true);
});
one('#edit').onclick = () => switchMode(false);
one('#reset').onclick = () => {
  form.reset();
  clearIdea();
  output.textContent = '';
  switchMode(false);
};
one('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(output.textContent);
    notice.textContent = 'Brief copied. Nothing was sent.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(output);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notice.textContent = 'Your browser blocked copying. Copy the selected text with your device’s Copy command.';
  }
};
