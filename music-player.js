(() => {
  const base = new URL('.', document.currentScript.src);
  const rootPath = base.pathname;
  let host;
  try { host = window.parent !== window && window.parent.__seoulMusic; } catch {}
  function internal(url) {
    return url.origin === base.origin && url.pathname.startsWith(rootPath) &&
      /^(?:index\.html)?$|^(?:memory|food|kpop)\/(?:index\.html)?$/.test(url.pathname.slice(rootPath.length));
  }
  function bindNavigation(controller) {
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      const url = new URL(link.href, location.href);
      if (!internal(url) || url.href === location.href) return;
      event.preventDefault(); controller.start(); controller.navigate(url);
    });
    const unlock = event => { if (!event.target.closest?.('.seoul-music')) controller.start(); };
    document.addEventListener('pointerdown', unlock, {passive:true});
    document.addEventListener('touchend', unlock, {passive:true});
    document.addEventListener('keydown', unlock);
    document.addEventListener('click', unlock);
  }
  if (host) { bindNavigation(host); host.start(); return; }
  if (window.__seoulMusic) return;
  const audio = new Audio(new URL('assets/just-two-of-us.m4a', base).href);
  audio.loop = true; audio.autoplay = true; audio.preload = 'auto'; audio.volume = 0.65;
  audio.setAttribute('playsinline', '');
  const button = document.createElement('button');
  button.className = 'seoul-music'; button.type = 'button';
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><g class="music-waves"><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/></g><path class="music-cross" d="m16 9 6 6m0-6-6 6"/></svg>';
  document.body.append(button);
  let muted = false, blocked = false, reader;
  const initialUrl = new URL(location.href);
  try { muted = sessionStorage.getItem('seoul:music:muted') === 'true'; } catch {}
  function update() {
    audio.muted = muted;
    button.classList.toggle('is-muted', muted);
    button.classList.toggle('is-waiting', blocked && !muted);
    button.setAttribute('aria-pressed', String(muted));
    const label = blocked && !muted ? '播放背景音乐' : muted ? '取消背景音乐静音' : '静音背景音乐';
    button.setAttribute('aria-label', label); button.title = label + ' · Just the Two of Us';
  }
  function start() {
    if (!audio.paused) return;
    const promise = audio.play();
    if (promise) promise.then(() => { blocked = false; update(); }).catch(() => { blocked = true; update(); });
  }
  function navigate(url, push = true) {
    url = new URL(url, base);
    if (!internal(url)) return;
    const atInitial = url.pathname === initialUrl.pathname && url.search === initialUrl.search;
    if (push && url.href !== location.href) history.pushState({seoulView:true}, '', url);
    if (atInitial) {
      if (reader) { reader.src = 'about:blank'; reader.hidden = true; }
      document.body.classList.remove('seoul-reading');
      document.querySelector('.volume__link')?.focus({preventScroll:true});
      return;
    }
    if (!reader) {
      reader = document.createElement('iframe'); reader.className = 'seoul-reader';
      reader.title = 'SeoulmemoryofEvie 相册'; reader.allow = 'autoplay; fullscreen';
      reader.addEventListener('load', () => { if (!reader.hidden) reader.contentWindow?.focus(); });
      document.body.append(reader);
    }
    reader.hidden = false; document.body.classList.add('seoul-reading'); reader.src = url.href;
  }
  const controller = {audio, start, navigate};
  window.__seoulMusic = controller;
  bindNavigation(controller);
  button.addEventListener('click', () => {
    if (audio.paused && !muted) { start(); return; }
    muted = !muted;
    try { sessionStorage.setItem('seoul:music:muted', String(muted)); } catch {}
    update(); start();
  });
  audio.addEventListener('playing', () => { blocked = false; update(); });
  audio.addEventListener('loadedmetadata', () => {
    try {
      const time = Number(sessionStorage.getItem('seoul:just-two:time'));
      if (time > 0 && time < audio.duration) audio.currentTime = time;
    } catch {}
    start();
  }, {once:true});
  const save = () => { try { sessionStorage.setItem('seoul:just-two:time', String(audio.currentTime)); } catch {} };
  const timer = setInterval(save, 1500);
  window.addEventListener('pagehide', () => { save(); clearInterval(timer); });
  window.addEventListener('pageshow', start);
  window.addEventListener('focus', start);
  window.addEventListener('popstate', () => { navigate(new URL(location.href), false); start(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  update(); start();
})();
