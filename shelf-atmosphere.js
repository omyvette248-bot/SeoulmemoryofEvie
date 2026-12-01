const snow = document.querySelector('.shelf-snow');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let seed = 1837;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
for (let i = 0; i < 48; i++) {
  const flake = document.createElement('span');
  flake.className = 'snowflake';
  for (const [name, value] of Object.entries({
    x: `${random() * 100}%`, size: `${1 + random() * 3}px`, opacity: `${.14 + random() * .4}`,
    duration: `${13 + random() * 16}s`, delay: `${-random() * 30}s`, drift: `${random() * 90 - 45}px`,
  })) flake.style.setProperty(`--${name}`, value);
  snow.append(flake);
}
const updateMotion = () => snow.hidden = motion.matches;
motion.addEventListener('change', updateMotion); updateMotion();
const dialog = document.querySelector('.photo-strip-dialog');
const open = document.querySelector('.photo-strip-open');
open.setAttribute('aria-label', '查看人生四格');
document.querySelector('.photo-strip-open img').alt = '人生四格合照';
dialog.setAttribute('aria-label', '人生四格');
dialog.querySelector('img').alt = '人生四格合照';
const close = dialog.querySelector('button'); close.setAttribute('aria-label', '关闭人生四格');
open.addEventListener('click', () => dialog.showModal());
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
const stripCase = document.querySelector('.photo-strip-case');
const stripImage = stripCase.querySelector('img');
function fitPhotoCase() {
  if (!stripImage.naturalWidth || !open.clientHeight) return;
  const ratio = stripImage.naturalWidth / stripImage.naturalHeight;
  stripCase.style.width = `${Math.min(open.clientWidth, Math.max(30, (open.clientHeight - 12) * ratio + 12))}px`;
}
stripImage.addEventListener('load', fitPhotoCase);
new ResizeObserver(fitPhotoCase).observe(open);
fitPhotoCase();
const booksArea = document.createElement('div');
booksArea.className = 'shelf-books-area';
const albumShelf = document.querySelector('.shelf');
albumShelf.before(booksArea);
const fillerDesigns = [
  ['WINTER', '#bbb6a6', '#393a34', .73, 34], ['NOTES', '#393d3a', '#d8d5c6', .88, 42],
  ['SEOUL', '#77796d', '#e5dfcf', .79, 31], ['LETTERS', '#a1947d', '#302d28', .94, 43],
  ['01', '#333b41', '#cbc7b9', .82, 25], ['MOMENTS', '#d0cabc', '#424039', .71, 41],
  ['STILL', '#565b51', '#d9d4c3', .9, 29], ['ARCHIVE', '#806c5d', '#e8dbc5', .96, 47],
  ['DAYLIGHT', '#c2c0b5', '#343832', .78, 34], ['TRACES', '#464443', '#d9d3c6', .91, 39],
  ['02', '#8a877b', '#e9e4d5', .72, 26], ['MEMORIES', '#a7a394', '#32372f', .86, 48],
  ['SLOW', '#4c5857', '#d8d9ce', .95, 32], ['PAGES', '#b5aa96', '#38352f', .8, 42],
  ['ETC.', '#6b625a', '#e0d9c5', .74, 28], ['SMALL THINGS', '#c8c3b4', '#3c3c35', .88, 44],
];
function makeFillers(items, side) {
  const group = document.createElement('div'); group.className = `shelf-fillers shelf-fillers--${side}`;
  group.setAttribute('aria-hidden', 'true');
  items.forEach(([title, color, ink, height, width], index) => {
    const book = document.createElement('div'); book.className = 'decorative-book';
    book.style.setProperty('--decor-color', color); book.style.setProperty('--decor-ink', ink);
    book.style.setProperty('--decor-height', height); book.style.setProperty('--decor-width', `${width}px`);
    const label = document.createElement('span'); label.textContent = title; book.append(label);
    if (index % 3 === 0) book.classList.add('decorative-book--ruled');
    group.append(book);
  });
  return group;
}
booksArea.append(makeFillers(fillerDesigns.slice(0, 7), 'left'), albumShelf, makeFillers(fillerDesigns.slice(7), 'right'));
const lamp = document.querySelector('.beer-lamp');
const halo = document.createElement('span'); halo.className = 'lamp-halo'; halo.setAttribute('aria-hidden','true'); lamp.prepend(halo);
for (let i=0;i<3;i++) { const spark=document.createElement('i'); spark.className=`lamp-spark lamp-spark--${i}`; spark.setAttribute('aria-hidden','true'); lamp.append(spark); }
