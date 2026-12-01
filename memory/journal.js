// Use exact rectangular regions of the supplied sheets as individual CSS sprites.
// The source sheets, photographs, and video remain unchanged.
window.makeJournalAsset = (item) => {
  const visual = document.createElement('span');
  visual.className = 'journal-sprite';
  visual.setAttribute('aria-hidden', 'true');
  if (!item?.sprite) return visual;
  const r = item.sprite;
  visual.style.backgroundImage = `url("${item.src.split('#')[0]}")`;
  visual.style.backgroundSize = `${r.sheetWidth / r.width * 100}% ${r.sheetHeight / r.height * 100}%`;
  visual.style.backgroundPosition = `${r.x / (r.sheetWidth - r.width) * 100}% ${r.y / (r.sheetHeight - r.height) * 100}%`;
  visual.style.aspectRatio = `${r.width} / ${r.height}`;
  return visual;
};

// Each numbered page is composed individually, with no repeating decoration recipe.
window.journalPageDesigns = [null,
  {accent:'striped-tape', accentSubtle:true, attachment:'clip', side:'right', frame:[12,10,76,1.3], mat:'white', paperAngle:-1.8, note:['blank-clipped-note',9,81,-1.1,6]},
  {accent:'silver-stars', attachment:'tape', side:'left', frame:[10,11,78,-1.1], mat:'fine', paperAngle:1.4, note:['pinned-paper',12,77,.7,6]},
  {accent:'heart-paper', attachment:'pin', side:'left', frame:[14,10,73,-.7], mat:'double', paperAngle:-.9, note:['ruled-paper',8,84,-.8,6]},
  {accent:'line-bow', attachment:'corners', side:'right', frame:[11,9,76,1.7], mat:'wide', paperAngle:1.8, note:['dot-paper',13,76,-1.4,7]},
  {accent:null, attachment:'ribbon', side:'left', frame:[15,10,71,-1.5], mat:'gray', paperAngle:-1.1, note:['outlined-label',11,79,.6,7]},
  {accent:'mind-tag', attachment:'none', side:'right', frame:[9,11,81,.6], mat:'fine', paperAngle:2, fragment:'striped-tape', fragmentLeft:20, fragmentWidth:34, fragmentAngle:-5},
  {accent:null, attachment:'twin-clips', side:'right', frame:[10,9,79,-1.4], mat:'gray', paperAngle:-2, note:['clipboard',12,79,1.2,6]},
  {accent:'dot-paper', accentQuietPaper:true, attachment:'staples', side:'left', frame:[13,10,74,1], mat:'wide', paperAngle:.8, note:['blank-frame',9,83,-.4,6]},
  {accent:null, attachment:'tape-edge', side:'right', frame:[12,9,77,-.4], mat:'double', paperAngle:-1.6, fragment:null, fragmentLeft:35, fragmentWidth:46, fragmentAngle:3, note:['plain-torn-paper',10,80,-.5,6]},
  {accent:null, attachment:'none', side:'left', frame:[10,10,78,1.8], mat:'white', paperAngle:1.2, fragment:null, fragmentLeft:16, fragmentWidth:57, fragmentAngle:-2, note:['ledger-paper',12,78,.6,6]},
  {accent:'heart-tag', attachment:'black-corners', side:'right', frame:[14,11,73,-1.8], mat:'fine', paperAngle:-.7, fragment:'take-it-easy', fragmentLeft:23, fragmentWidth:56, fragmentAngle:1.5},
  {accent:null, attachment:'pin-pair', side:'left', frame:[11,9,78,.8], mat:'gray', paperAngle:1.7, fragment:null, fragmentLeft:13, fragmentWidth:51, fragmentAngle:-4},
  {accent:'white-envelope', attachment:'small-clip', side:'right', frame:[9,10,81,-1], mat:'wide', paperAngle:-1.3, note:['botanical-note',12,77,-.6,6]},
  {accent:null, attachment:'border-tape', side:'left', frame:[14,9,73,1.2], mat:'double', paperAngle:1, note:['heart-note',9,82,1.4,7]},
  {accent:'ticket', attachment:'label-tab', side:'right', frame:[10,11,78,-1.6], mat:'white', paperAngle:-1.8, note:['floral-notes',14,74,-1.1,6], noteAccessory:'clip'},
];

// Keep existing compositions attached to their media after inserting a new item.
journalPageDesigns.forEach((design, index) => { if (design) design.id = String(index); });
journalPageDesigns.splice(10, 0, {id:'hybe', accent:null, attachment:'none', side:'right', frame:[11,10,77,-.6], mat:'fine', paperAngle:.5, note:['plain-torn-paper',11,79,.4,6]});
journalPageDesigns.splice(7, 0, {id:'namsan-chat',accent:null,attachment:'none',side:'right',frame:[10,9,82,-.5],mat:'white',paperAngle:.5}, {id:'namsan-note'});

(() => {
  const find = name => journalAssets.find(item => item.src.endsWith(`#${name}`));
  const letterNote = document.querySelector('.journal-letter-note');
  if (letterNote) {
    const notePaper = makeJournalAsset(find('plain-torn-paper'));
    notePaper.classList.add('journal-letter-paper');
    letterNote.prepend(notePaper);
  }
  pages.forEach((page, index) => {
    if (!page.matches('.memory-photo')) return;
    const design = journalPageDesigns[index];
    page.classList.add('journal-page', `journal-design-${String(index).padStart(2, '0')}`);
    page.dataset.accent = design.accent;
    const caption = page.querySelector('.memory-caption');
    page.classList.toggle('journal-has-caption', Boolean(caption));
    page.classList.toggle('journal-short-caption', Boolean(caption) && caption.textContent.length <= 28);
    const sheet = document.createElement('div');
    sheet.className = 'journal-paper-layer';
    sheet.style.transform = `rotate(${design.paperAngle}deg)`;
    sheet.style.left = `${6 + (index % 5)}%`;
    sheet.style.background = ['#faf9f5','#f4f3ef','#fefdf9','#f0efeb','#f8f7f3'][index % 5];
    sheet.setAttribute('aria-hidden', 'true'); page.prepend(sheet);
    const header = document.createElement('div'); header.className = 'journal-running-title';
    const section = index <= 3 ? 'HONGDAE / YG' : index <= 9 ? 'NAMSAN / LITTLE FINDS' : index <= 15 ? 'SEOUL / CITY WALKS' : 'THE LAST FEW MOMENTS';
    header.textContent = `MEMORY ARCHIVE     /     ${section}`; page.append(header);
    const media = page.querySelector(':scope > img, :scope > video');
    const frame = document.createElement('div'); frame.className = `journal-photo-frame journal-mat-${design.mat}`;
    const [left,top,width,angle] = design.frame;
    Object.assign(frame.style, {left:`${left}%`,top:`${top}%`,width:`${width}%`,transform:`rotate(${angle}deg)`});
    frame.append(media); frame.dataset.layoutLeft = left; frame.dataset.layoutWidth = width; page.append(frame);
    const tab = document.createElement('span'); tab.className = 'journal-photo-label';
    tab.textContent = `SEOUL - ${String(index).padStart(2,'0')}`;
    tab.style.textAlign = ['left','right','center'][index % 3]; frame.append(tab);
    if (design.accent) {
      const corner = makeJournalAsset(find(design.accent)); corner.classList.add('journal-page-accent');
      corner.style.width = `${22 + (index % 4) * 2}%`;
      corner.style.top = `${22 + (index % 3) * 7}%`;
      Object.assign(corner.style, design.side === 'left' ? {left:'8%',right:'auto'} : {right:'8%',left:'auto'});
      corner.style.transform = `rotate(${(index % 2 ? 1 : -1) * (3 + index)}deg)`;
      if (design.accentSubtle) { corner.style.backgroundImage = 'none'; corner.style.backgroundColor = '#aaa99f'; corner.style.aspectRatio = '3.8 / 1'; corner.style.clipPath = 'polygon(3% 0, 100% 4%, 97% 100%, 0 95%)'; corner.style.width = '12%'; corner.style.top = '31%'; corner.style.opacity = '.35'; corner.style.transform = 'rotate(-7deg)'; }
      if (design.accentQuietPaper) { corner.style.width = '14%'; corner.style.top = '30%'; corner.style.opacity = '.5'; corner.style.transform = 'rotate(5deg)'; }
      page.append(corner);
    }
    // Anchor the photograph opposite its large supporting paper fragment.
    frame.dataset.layoutLeft = design.side === 'left' ? 35 : 10;
    if (design.fragment) {
      const fragment = makeJournalAsset(find(design.fragment)); fragment.classList.add('journal-page-fragment');
      Object.assign(fragment.style,{left:`${design.fragmentLeft}%`,width:`${design.fragmentWidth}%`,transform:`rotate(${design.fragmentAngle}deg)`}); page.append(fragment);
    }
    if (design.attachment !== 'none') {
      const attachment = document.createElement('span');
      attachment.className = `journal-attachment journal-attachment--${design.attachment}`;
      attachment.dataset.side = design.side; attachment.setAttribute('aria-hidden','true'); page.append(attachment);
    }
  });
  const binding = document.createElement('div'); binding.className = 'journal-binding'; binding.setAttribute('aria-hidden','true');
  for (let i=0;i<5;i++) binding.append(document.createElement('i'));
  document.querySelector('.book-rig').append(binding);
  const updateBinding = () => binding.hidden = pageFlip.getOrientation() === 'portrait' || currentPage === 0 || currentPage === pages.length-1;
  window.addEventListener('memory:pagechange',updateBinding);
  window.addEventListener('resize',()=>requestAnimationFrame(updateBinding)); updateBinding();
})();

window.fitJournalFrames = () => {
  document.querySelectorAll('.journal-photo-frame').forEach(frame => {
    const page = frame.parentElement;
    const media = frame.querySelector('img, video');
    const width = media.naturalWidth || media.videoWidth;
    const height = media.naturalHeight || media.videoHeight;
    if (!width || !height || !page.clientWidth) return;
    const style = getComputedStyle(frame);
    const extraX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
    const extraY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    const maxHeight = page.clientHeight * (page.classList.contains('journal-short-caption') ? .62 : page.classList.contains('journal-has-caption') ? .52 : .72);
    const ratio = width / height;
    const frameWidth = Math.min(page.clientWidth * Number(frame.dataset.layoutWidth) / 100, (maxHeight - extraY) * ratio + extraX);
    const frameHeight = (frameWidth - extraX) / ratio + extraY;
    frame.style.width = `${frameWidth}px`; frame.style.height = `${frameHeight}px`;
    const left = Math.min(Number(frame.dataset.layoutLeft), 92 - frameWidth / page.clientWidth * 100);
    frame.style.left = `${left}%`;
    page.classList.toggle('journal-landscape-photo', ratio > 1);
  });
};
let journalFrameRequest;
const scheduleJournalFrames = () => { cancelAnimationFrame(journalFrameRequest); journalFrameRequest = requestAnimationFrame(fitJournalFrames); };
document.querySelectorAll('.journal-photo-frame img, .journal-photo-frame video').forEach(media => {
  media.addEventListener('load', scheduleJournalFrames); media.addEventListener('loadedmetadata', scheduleJournalFrames);
});
window.addEventListener('resize', scheduleJournalFrames);
window.addEventListener('memory:pagechange', scheduleJournalFrames);
new ResizeObserver(scheduleJournalFrames).observe(bookElement);
scheduleJournalFrames();
