(() => {
  const stage = document.querySelector('.stage');
  const notes = ['left', 'right'].map(side => {
    const note = document.createElement('div');
    const text = document.createElement('span'); text.className = 'note-text'; note.append(text);
    const layer = document.createElement('div'); layer.className = 'note-sticker-layer'; note.append(layer);
    note.className = `margin-caption margin-caption--${side}`;
    note.hidden = true;
    stage.append(note);
    return note;
  });
  const launcher = document.createElement('button');
  launcher.className = 'sticker-launcher';
  launcher.textContent = '贴纸';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'sticker-panel');
  const panel = document.createElement('section');
  panel.id = 'sticker-panel';
  panel.className = 'sticker-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', '贴纸素材库');
  panel.innerHTML = `<button class="sticker-panel__close" aria-label="关闭贴纸面板">×</button>
    <header class="sticker-heading"><small>STICKER LIBRARY</small><h2>贴纸</h2><p>把喜欢的瞬间，贴在这一页。</p></header>
    <label>装饰哪一页的便签<select id="sticker-destination" aria-label="贴纸目标页"></select></label>
    <p class="sticker-help">点选素材装饰文字便签；拖动调整位置。</p>
    <div class="sticker-editor" hidden><label>大小<input aria-label="贴纸大小" type="range" min="10" max="60" /></label>
      <label>旋转<input aria-label="贴纸旋转" type="range" min="-180" max="180" /></label><button class="sticker-delete">删除选中贴纸</button></div>
    <input type="search" aria-label="搜索贴纸" placeholder="搜索贴纸…" />
    <div class="sticker-filters"><button data-category="all" aria-pressed="true">全部</button><button data-category="paper" aria-pressed="false">纸张</button><button data-category="decoration" aria-pressed="false">装饰</button></div>
    <p class="sticker-help sticker-count" aria-live="polite"></p><div class="sticker-grid"></div>`;
  document.body.append(launcher, panel);
  const destination = panel.querySelector('select');
  const grid = panel.querySelector('.sticker-grid');
  const editor = panel.querySelector('.sticker-editor');
  const sizeInput = editor.querySelector('[aria-label="贴纸大小"]');
  const rotationInput = editor.querySelector('[aria-label="贴纸旋转"]');
  const storageKey = 'memory:placed-stickers:v1';
  let catalog = [], placed = [], selected = null, category = 'all';
  let lastSpread = '', layoutFrame;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const visiblePages = () => pageFlip.getOrientation() === 'portrait' || currentPage === 0
    ? [currentPage] : [currentPage, currentPage + 1];
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(placed)); }
    catch { panel.querySelector('.sticker-count').textContent = '当前浏览器无法保存，贴纸仅保留到本次页面关闭。'; }
  }
  function openPanel(open) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    if (!open) selectSticker(null);
  }
  launcher.addEventListener('click', () => openPanel(panel.hidden));
  panel.querySelector('.sticker-panel__close').addEventListener('click', () => { openPanel(false); launcher.focus(); });
  function selectSticker(id) {
    selected = id;
    document.querySelectorAll('.placed-sticker').forEach(el => el.classList.toggle('is-selected', el.dataset.id === id));
    const item = placed.find(x => x.id === id);
    editor.hidden = !item;
    if (item) { sizeInput.value = item.width * 100; rotationInput.value = item.rotation; }
  }
  function styleSticker(el, item) {
    el.style.left = `${item.x * 100}%`;
    el.style.top = `${item.y * 100}%`;
    el.style.width = `${item.width * 100}%`;
    el.style.setProperty('--sticker-rotation', `${item.rotation}deg`);
  }
  function renderPlaced() {
    document.querySelectorAll('.placed-sticker').forEach(el => el.remove());
    for (const item of placed) {
      const surface = notes.find(note => Number(note.dataset.page) === item.page);
      if (!surface) continue;
      const el = document.createElement('button');
      el.className = 'placed-sticker';
      el.dataset.id = item.id;
      el.setAttribute('aria-label', `贴纸 ${catalog.find(x => x.src === item.src)?.name || ''}，可拖动`);
      const asset = catalog.find(x => x.src === item.src);
      const img = asset?.sprite ? makeJournalAsset(asset) : document.createElement('img');
      if (!asset?.sprite) { img.src = item.src; img.alt = ''; img.draggable = false; }
      el.append(img); styleSticker(el, item); surface.querySelector('.note-sticker-layer').append(el);
      // Stop all page-turn gestures at the sticker, while preserving its own drag.
      for (const type of ['mousedown', 'mousemove', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click']) {
        el.addEventListener(type, event => event.stopPropagation());
      }
      el.addEventListener('pointerdown', event => {
        event.stopPropagation(); event.preventDefault();
        if (event.button !== 0) return;
        selectSticker(item.id);
        const bounds = surface.getBoundingClientRect();
        const start = { x: event.clientX, y: event.clientY, ix: item.x, iy: item.y };
        el.setPointerCapture(event.pointerId);
        const move = event => {
          event.stopPropagation();
          item.x = clamp(start.ix + (event.clientX - start.x) / bounds.width, .08, .92);
          item.y = clamp(start.iy + (event.clientY - start.y) / bounds.height, .08, .92);
          styleSticker(el, item);
        };
        const finish = event => {
          event.stopPropagation(); el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerup', finish); el.removeEventListener('pointercancel', finish);
          if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
          save();
        };
        el.addEventListener('pointermove', move); el.addEventListener('pointerup', finish); el.addEventListener('pointercancel', finish);
      });
      el.addEventListener('click', () => { selectSticker(item.id); openPanel(true); });
      el.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Delete', 'Backspace'].includes(event.key)) return;
        event.stopPropagation(); event.preventDefault(); selectSticker(item.id);
        if (event.key === 'Delete' || event.key === 'Backspace') { removeSelected(); return; }
        item.x = clamp(item.x + (event.key === 'ArrowRight' ? .02 : event.key === 'ArrowLeft' ? -.02 : 0), .08, .92);
        item.y = clamp(item.y + (event.key === 'ArrowDown' ? .02 : event.key === 'ArrowUp' ? -.02 : 0), .08, .92);
        styleSticker(el, item); save();
      });
    }
    selectSticker(selected);
  }
  function removeSelected() { placed = placed.filter(x => x.id !== selected); selected = null; renderPlaced(); save(); }
  editor.querySelector('button').addEventListener('click', removeSelected);
  for (const input of [sizeInput, rotationInput]) input.addEventListener('input', () => {
    const item = placed.find(x => x.id === selected); if (!item) return;
    item.width = Number(sizeInput.value) / 100; item.rotation = Number(rotationInput.value);
    const el = [...document.querySelectorAll('.placed-sticker')].find(x => x.dataset.id === selected);
    if (el) styleSticker(el, item); save();
  });
  function renderCatalog() {
    const query = panel.querySelector('input[type=search]').value.trim().toLowerCase();
    const filtered = catalog.filter(x => (category === 'all' || x.category === category) && x.name.toLowerCase().includes(query));
    grid.replaceChildren();
    panel.querySelector('.sticker-count').textContent = `${filtered.length} 张贴纸 · 自动保存到当前浏览器`;
    for (const item of filtered) {
      const button = document.createElement('button'); button.title = item.name; button.setAttribute('aria-label', `添加 ${item.name}`);
      button.disabled = !destination.options.length;
      const img = item.sprite ? makeJournalAsset(item) : document.createElement('img');
      if (!item.sprite) { img.src = item.src; img.alt = ''; img.loading = 'lazy'; }
      button.append(img); grid.append(button);
      button.addEventListener('click', () => {
        if (!destination.options.length) return;
        const sticker = { id: crypto.randomUUID(), page: Number(destination.value), src: item.src, x: .7, y: .2, width: .25, rotation: -5 };
        placed.push(sticker); selected = sticker.id; updateMargins(); renderPlaced(); save();
      });
    }
  }
  panel.querySelector('input[type=search]').addEventListener('input', renderCatalog);
  panel.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
    category = button.dataset.category;
    panel.querySelectorAll('[data-category]').forEach(x => x.setAttribute('aria-pressed', String(x === button)));
    renderCatalog();
  }));
  function updateMargins(animate = false) {
    const visible = visiblePages();
    const signature = visible.join(',');
    const narrow = matchMedia('(max-width: 760px)').matches;
    notes.forEach((note, side) => {
      const page = pages[visible[side]];
      const text = page?.querySelector('.memory-caption')?.textContent || '';
      if (page) page.append(note);
      note.dataset.page = visible[side] ?? -1;
      const decorated = placed.some(item => item.page === visible[side]);
      note.hidden = !text && !decorated; note.querySelector('.note-text').textContent = text;
      note.style.minHeight = decorated && !text ? '130px' : '';
      note.dataset.paper = text.length < 30 ? 'short' : text.length < 70 ? 'blue' : 'cream';
      if (!text && !decorated) return;
      let paper = note.querySelector('.journal-note-surface');
      if (paper) paper.remove();
      const design = journalPageDesigns[visible[side]];
      const [paperName, left, width, rotation, bottom] = design?.note || ['dot-paper',10,80,0,6];
      Object.assign(note.style,{left:`${left}%`,width:`${width}%`,transform:`rotate(${rotation}deg)`,bottom:`${bottom}%`});
      note.dataset.design = design?.id || String(visible[side]);
      paper = makeJournalAsset(journalAssets.find(asset => asset.src.endsWith(`#${paperName}`)));
      paper.classList.add('journal-note-surface');
      if (design?.noteAccessory === 'clip') {
        paper.style.backgroundImage = 'none';
        paper.classList.add('journal-note-clip');
      }
      note.prepend(paper);
      note.style.padding = '27px 22px 19px';
      const maxHeight = page.clientHeight * .28;
      let font = Math.min(21, page.clientWidth * (text.length > 28 ? .036 : .045));
      note.style.fontSize = `${font}px`;
      while (note.scrollHeight > maxHeight && font > 8) note.style.fontSize = `${font -= .5}px`;
      if (animate || signature !== lastSpread) fadeBookText(note);
    });
    if (signature !== lastSpread) {
      const oldValue = destination.value;
      destination.replaceChildren();
      visible.filter(index => pages[index]?.matches('.memory-photo')).forEach(index => {
        const option = document.createElement('option'); option.value = index; option.textContent = `第 ${String(index).padStart(2, '0')} 页`; destination.append(option);
      });
      if ([...destination.options].some(x => x.value === oldValue)) destination.value = oldValue;
      selectSticker(null); renderPlaced(); renderCatalog();
    }
    lastSpread = signature;
  }
  const scheduleMargins = () => { cancelAnimationFrame(layoutFrame); layoutFrame = requestAnimationFrame(() => updateMargins()); };
  window.addEventListener('memory:pagechange', () => updateMargins(true));
  window.addEventListener('resize', scheduleMargins);
  new ResizeObserver(scheduleMargins).observe(stage);
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) { openPanel(false); launcher.focus(); } });
  document.fonts.ready.then(scheduleMargins);
  fetch('stickers.json').then(r => { if (!r.ok) throw new Error('素材库加载失败'); return r.json(); }).then(items => {
    catalog = items;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      const insertionKey = storageKey + ':hybe-insert-10';
      if (localStorage.getItem(insertionKey) !== 'done') {
        if (Array.isArray(saved)) {
          saved.forEach(item => { if (item && Number.isInteger(item.page) && item.page >= 10) item.page += 1; });
          localStorage.setItem(storageKey, JSON.stringify(saved));
        }
        localStorage.setItem(insertionKey, 'done');
      }
      const namsanInsertionKey = storageKey + ':namsan-insert-7-8';
      if (localStorage.getItem(namsanInsertionKey) !== 'done') {
        if (Array.isArray(saved)) {
          saved.forEach(item => { if (item && Number.isInteger(item.page) && item.page >= 7) item.page += 2; });
          localStorage.setItem(storageKey, JSON.stringify(saved));
        }
        localStorage.setItem(namsanInsertionKey, 'done');
      }
      if (Array.isArray(saved)) placed = saved.filter(x => x && typeof x.id === 'string' && Number.isInteger(x.page) && pages[x.page]?.matches('.memory-photo') && catalog.some(c => c.src === x.src) && [x.x, x.y, x.width, x.rotation].every(Number.isFinite)).map(x => ({ ...x, x: clamp(x.x,.08,.92), y: clamp(x.y,.08,.92), width: clamp(x.width,.1,.6), rotation: clamp(x.rotation,-180,180) }));
    } catch {}
    renderPlaced(); updateMargins(); renderCatalog();
  }).catch(() => { panel.querySelector('.sticker-count').textContent = '素材库暂时未能加载，请刷新重试。'; });
  updateMargins();
})();
