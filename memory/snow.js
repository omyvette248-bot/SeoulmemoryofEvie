(() => {
  const layer = document.createElement('div'); layer.className = 'journal-snow'; layer.setAttribute('aria-hidden','true');
  let seed = 2459;
  const random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  for (let i=0;i<34;i++) {
    const flake = document.createElement('i');
    for (const [name,value] of Object.entries({x:`${random()*100}%`,size:`${4+random()*5}px`,alpha:String(.55+random()*.35),duration:`${15+random()*17}s`,delay:`${-random()*32}s`,drift:`${random()*70-35}px`})) flake.style.setProperty(`--snow-${name}`,value);
    layer.append(flake);
  }
  document.body.append(layer);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const update = () => layer.hidden = motion.matches;
  motion.addEventListener('change',update); update();
})();
