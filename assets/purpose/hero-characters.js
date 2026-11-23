(() => {
  const config = window.PORTFOLIO_CONTENT || {};
  const characters = config.heroCharacters;
  const canvas = document.getElementById('hero-character-canvas');
  if (!canvas || !Array.isArray(characters) || !characters.length) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const hero = document.querySelector('.hero');
  const fallback = document.querySelector('[data-content-image="heroImage"]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const repeats = Math.max(1, Math.floor(config.heroCharacterLoops || 1));
  const bound = (value, min, max, fallbackValue) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Number(value))) : fallbackValue;
  const normalize = value => ({
    handoff:bound(value?.handoff ?? value?.crossfade,0,600,180),
    characters:characters.map((_,index) => ({speed:bound(value?.characters?.[index]?.speed,.5,2,1), pause:bound(value?.characters?.[index]?.pause,0,2000,0)}))
  });
  const defaults = normalize(config.heroRhythm);
  const rhythm = normalize(defaults);
  let selected = 0, elapsed = 0, last = 0, raf = 0;
  let inView = true, loaded = false;
  let sheets = [];
  const useDirector = new URLSearchParams(location.search).get('motion') !== 'previous' && window.CherryMotionDirector;
  const directedPlan = useDirector ? window.CherryMotionDirector.createPlan(characters,{...config.heroRhythm,speeds:rhythm.characters.map(item=>item.speed)}) : null;
  let directedTime = 0;
  const durations = characters.map(character => character.durations.reduce((sum,value) => sum + value,0));
  const actionLength = index => durations[index] * repeats / rhythm.characters[index].speed;
  const totalLength = index => actionLength(index) + rhythm.characters[index].pause + rhythm.handoff * 2;
  const paint = (index,time,opacity=1) => {
    const character = characters[index];
    let rest = time % durations[index], position = 0;
    while(position < character.durations.length-1 && rest >= character.durations[position]) rest -= character.durations[position++];
    const frame = character.order[position];
    context.globalAlpha = opacity;
    context.drawImage(sheets[index],frame%3*512,Math.floor(frame/3)*512,512,512,0,0,512,512);
    context.globalAlpha = 1;
    return frame;
  };
  // Exact cubic-bezier(0.23, 1, 0.32, 1), sampled for the canvas opacity.
  const easeOut = progress => {
    if(progress<=0) return 0;
    if(progress>=1) return 1;
    let low=0, high=1;
    for(let i=0;i<14;i++) {
      const t=(low+high)/2, u=1-t;
      const x=3*u*u*t*.23+3*u*t*t*.32+t*t*t;
      if(x<progress) low=t; else high=t;
    }
    return 1-Math.pow(1-(low+high)/2,3);
  };
  const updateCharacter = (displayed=selected) => {
    canvas.setAttribute('aria-label',characters[displayed].alt);
    canvas.dataset.character = characters[displayed].name;

  };
  const draw = () => {
    if(!loaded) return;
    context.clearRect(0,0,512,512);
    if(directedPlan && !reduced.matches) {
      const state=window.CherryMotionDirector.sample(directedPlan,directedTime);
      selected=state.index;
      canvas.dataset.frame=paint(state.index,state.sourceTime,state.opacity);
      if(canvas.dataset.character!==characters[state.index].name)updateCharacter(state.index);
      canvas.dataset.phase=state.phase;
      canvas.dataset.motion='huashu';
      return;
    }
    const action = actionLength(selected), fadeStart = action + rhythm.characters[selected].pause;
    let phase = 'action', displayed = selected;
    // Different silhouettes never share a frame: fade through the page's paper.
    // The next action runs during its entrance and continues without resetting.
    if(!reduced.matches && rhythm.handoff>0 && elapsed>=fadeStart+rhythm.handoff) {
      phase='fade-in'; displayed=(selected+1)%characters.length;
      const age=elapsed-fadeStart-rhythm.handoff;
      canvas.dataset.frame=paint(displayed,age*rhythm.characters[displayed].speed,easeOut(Math.min(1,age/rhythm.handoff)));
    } else if(!reduced.matches && rhythm.handoff>0 && elapsed>=fadeStart) {
      phase='fade-out';
      const progress=Math.min(1,(elapsed-fadeStart)/rhythm.handoff);
      canvas.dataset.frame=paint(selected,durations[selected]-1,1-easeOut(progress));
    } else if(!reduced.matches && elapsed>=action) {
      phase='pause';canvas.dataset.frame=paint(selected,durations[selected]-1);
    } else canvas.dataset.frame=paint(selected,reduced.matches?0:elapsed*rhythm.characters[selected].speed);
    if(canvas.dataset.character!==characters[displayed].name) updateCharacter(displayed);
    canvas.dataset.phase=phase;
  };

  const canPlay = () => loaded && inView && !document.hidden && !reduced.matches;
  const tick = now => {
    raf=0;
    if(!canPlay()) {last=0;return;}
    const delta = last ? Math.min(100,now-last) : 0;last=now;
    if(!document.body.classList.contains('is-loading')) {
      if(directedPlan)directedTime=(directedTime+delta)%directedPlan.duration;
      else elapsed+=delta;
    }
    if(!directedPlan && elapsed >= totalLength(selected)) {
      elapsed=elapsed-totalLength(selected)+rhythm.handoff;selected=(selected+1)%characters.length;updateCharacter();
    }
    draw();raf=requestAnimationFrame(tick);
  };
  const syncPlayback = () => {
    if(canPlay()) {if(!raf) raf=requestAnimationFrame(tick);}
    else {cancelAnimationFrame(raf);raf=0;last=0;}
  };
  document.addEventListener('visibilitychange',syncPlayback);
  reduced.addEventListener('change',()=>{elapsed=0;last=0;updateCharacter();draw();syncPlayback();});
  if('IntersectionObserver' in window) new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;syncPlayback();},{threshold:0}).observe(hero);

  Promise.all(characters.map(character=>new Promise((resolve,reject)=>{
    const image=new Image();image.onload=()=>image.naturalWidth===1536&&image.naturalHeight===1024?resolve(image):reject(new Error('Invalid character sheet'));image.onerror=reject;image.src=character.sheet;
  }))).then(images=>{
    sheets=images;loaded=true;canvas.hidden=false;fallback.hidden=true;
    updateCharacter();draw();syncPlayback();
  }).catch(()=>{canvas.hidden=true;fallback.hidden=false;});
})();
