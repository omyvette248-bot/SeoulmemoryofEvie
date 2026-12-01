(() => {
  if (document.querySelector('.seoul-music')) return;
  const source = new URL('assets/just-two-of-us.m4a', document.currentScript.src);
  const audio = new Audio(source.href);
  audio.loop = true; audio.preload = 'auto'; audio.volume = 0.65;
  const button = document.createElement('button');
  button.className = 'seoul-music'; button.type = 'button';
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><g class="music-waves"><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/></g><path class="music-cross" d="m16 9 6 6m0-6-6 6"/></svg>';
  document.body.append(button);
  let muted = false;
  try { muted = localStorage.getItem('seoul:music:muted') === 'true'; } catch {}
  function update() {
    audio.muted = muted;
    button.classList.toggle('is-muted', muted);
    button.setAttribute('aria-pressed', String(muted));
    button.setAttribute('aria-label', muted ? '取消背景音乐静音' : '静音背景音乐');
    button.title = muted ? '取消静音 · Just the Two of Us' : '静音 · Just the Two of Us';
  }
  async function start() { try { await audio.play(); } catch { button.title = '点击播放 · Just the Two of Us'; } }
  audio.addEventListener('loadedmetadata', () => {
    try { const time = Number(sessionStorage.getItem('seoul:just-two:time')); if (time > 0 && time < audio.duration) audio.currentTime = time; } catch {}
  }, {once:true});
  button.addEventListener('click', () => {
    if (audio.paused && !muted) { start(); return; }
    muted = !muted;
    try { localStorage.setItem('seoul:music:muted', String(muted)); } catch {}
    update(); start();
  });
  const unlock = event => { if (!button.contains(event.target) && audio.paused) start(); };
  document.addEventListener('pointerdown', unlock, {passive:true});
  document.addEventListener('keydown', unlock);
  const save = () => { try { sessionStorage.setItem('seoul:just-two:time', String(audio.currentTime)); } catch {} };
  const timer = setInterval(save, 1500);
  window.addEventListener('pagehide', () => { save(); clearInterval(timer); });
  update(); start();
})();
