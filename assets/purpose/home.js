(() => {
  const content = window.PORTFOLIO_CONTENT || {};
  document.querySelectorAll('[data-content]').forEach(el => {
    const value = content[el.dataset.content];
    if (typeof value === 'string') el.textContent = value;
  });
  document.querySelectorAll('[data-content-image]').forEach(el => {
    const value = content[el.dataset.contentImage];
    if (typeof value === 'string') el.src = value;
  });
  document.querySelectorAll('[data-email]').forEach(el => el.href = `mailto:${content.email || 'cherryzeqian@gmail.com'}`);
  const heading = document.querySelector('h1');
  heading.setAttribute('aria-label', [content.heroLine1,content.heroLine2,content.heroLine3].filter(Boolean).join(' '));
  const projects = document.getElementById('projects');
  (content.projects || []).forEach((project, index) => {
    const article = document.createElement('article');
    article.className = 'project reveal';
    article.id = `project-${index + 1}`;
    const link = document.createElement('a');
    link.href = project.href;
    const visual = document.createElement('div');
    visual.className = 'project-visual' + (project.cover ? ' project-cover' : '');
    visual.style.setProperty('--card', project.color);
    const originalCover = (window.PORTFOLIO_ORIGINAL_COVERS || {})[project.href];
    if (originalCover) {
      visual.classList.add('original-cover', `original-${originalCover.className}`);
      visual.innerHTML = originalCover.html;
    } else {
      const img = document.createElement('img');
      img.src = project.image; img.alt = project.alt; img.loading = 'lazy';
      visual.append(img);
    }
    const meta = document.createElement('div');meta.className = 'project-meta';
    [`0${index + 1} / ${project.name}`,project.type].forEach(text => {const span = document.createElement('span');span.textContent = text;meta.append(span);});
    const title = document.createElement('h3');title.className = 'display';title.textContent = project.title;
    const description = document.createElement('p');description.textContent = project.description;
    const copy = document.createElement('div'); copy.className = 'project-copy';
    copy.append(meta,title,description);
    link.append(visual,copy); article.append(link);projects.append(article);
  });
  document.getElementById('year').textContent = new Date().getFullYear();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) {
    document.querySelector('[data-content-image="heroImage"]').src = content.heroImage;
    return;
  }

  const smoothScroll = window.Lenis ? new Lenis({autoRaf:true,duration:1,smoothWheel:true,anchors:{offset:-70},syncTouch:false}) : null;

  // Sticky scenes hold a composition on screen while scroll drives its timeline.
  const scenes = [];
  const createScene = (title, name) => {
    const section = document.createElement('div');
    section.className = `scroll-scene ${name}-scene`;
    const stage = document.createElement('div');stage.className = 'scene-stage';
    title.before(section);section.append(stage);
    stage.append(title);
    scenes.push({section,stage,title,lines:[...title.children].filter(el=>el.tagName === 'SPAN')});
    return stage;
  };
  const manifestoTitle = document.querySelector('.manifesto>.stagger');
  const manifestoLabel = document.querySelector('.manifesto>.micro');
  const manifestoStage = createScene(manifestoTitle,'manifesto');
  manifestoStage.prepend(manifestoLabel);
  const workHeading = document.querySelector('.work-heading');
  const workStage = createScene(workHeading.querySelector('.stagger'),'work');
  workStage.prepend(workHeading.querySelector('.micro'));
  workStage.append(workHeading.querySelector('p:last-child'));
  const approachTitle = document.querySelector('.approach>.stagger');
  const approachLabel = document.querySelector('.approach>.micro');
  const approachStage = createScene(approachTitle,'approach');approachStage.prepend(approachLabel);
  const aboutHeading = document.querySelector('.about-heading');
  const aboutStage = createScene(aboutHeading.querySelector('.stagger'),'about');
  aboutStage.prepend(aboutHeading.querySelector('.micro'));
  const contact = document.querySelector('.contact-title');
  const contactScene = document.createElement('div');contactScene.className = 'scroll-scene contact-scene';
  const contactStage = document.createElement('div');contactStage.className = 'scene-stage';
  const contactLabel = document.querySelector('footer>.micro');
  contact.before(contactScene);contactScene.append(contactStage);contactStage.append(contactLabel,contact,document.querySelector('.email'));
  scenes.push({section:contactScene,stage:contactStage,title:contact.querySelector('.stagger'),lines:[...contact.querySelector('.stagger').children]});

  document.querySelectorAll('.rays').forEach(el => {
    const img = document.createElement('img');img.src = 'assets/purpose/reference-spark.gif';img.alt = '';el.replaceChildren(img);
  });
  document.querySelectorAll('.sun').forEach(el => {
    if(el.textContent === '✳') {el.classList.add('animated-spark');el.textContent = '';const img = document.createElement('img');img.src='assets/purpose/reference-spark.gif';img.alt='';el.append(img);}
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      // Re-arm on exit so returning to a section also animates.
      entry.target.classList.toggle('visible',entry.isIntersecting);
    });
  }, {threshold:.1});
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  document.body.classList.add('motion-ready','scroll-directed');
  const clamp = value => Math.max(0,Math.min(1,value));
  const mix = (a,b,t) => a+(b-a)*t;
  const hero = document.querySelector('.hero');
  const art = document.querySelector('.hero-art');
  const heroLines = [...document.querySelectorAll('.hero-title>span')];
  const cards = [...document.querySelectorAll('.project')];
  const paperCards = [...document.querySelectorAll('.paper-card')];
  const principles = [...document.querySelectorAll('.principles article')];
  let currentY = window.scrollY;
  let raf = 0;
  const render = () => {
    raf = 0;
    const target = window.scrollY;
    currentY = Math.abs(target-currentY)<.3 ? target : mix(currentY,target,.17);
    const lag = target-currentY;
    const vh = window.innerHeight;
    const mobile = window.innerWidth<=600;
    scenes.forEach(scene => {
      const rect = scene.section.getBoundingClientRect();
      const travel = scene.section.offsetHeight-vh;
      const progress = clamp((-rect.top-lag+vh*.3)/Math.max(1,travel+vh*.3));
      const entering = clamp((vh-rect.top)/(vh*.8));
      scene.section.style.setProperty('--scene-progress',progress.toFixed(4));
      scene.lines.forEach((line,index) => {
        const start = index*.19;
        const t = clamp((progress-start)/.24);
        const eased = 1-Math.pow(1-t,3);
        const direction = index%2===0 ? -1 : 1;
        const tilt = [-4,2,-2][index%3];
        // Each word travels in, rotates and settles at its own scroll interval.
        line.style.transform = `translate3d(${direction*mix(mobile?70:180,0,eased)}px,${mix(90,0,eased)}px,0) rotate(${mix(direction*19,tilt,eased)}deg) scale(${mix(.7,1,eased)})`;
        line.style.opacity = mix(0,1,t).toFixed(3);
      });
      scene.title.style.transform = `scale(${mix(.94,1,entering)})`;
    });
    const heroRect = hero.getBoundingClientRect();
    const heroProgress = clamp((-heroRect.top-lag)/hero.offsetHeight);
    art.style.transform = `translate3d(${-heroProgress*55}px,${heroProgress*110}px,0) rotate(${-heroProgress*9}deg)`;
    heroLines.forEach((line,i)=> {
      line.style.translate = `${heroProgress*(i%2 ? 100:-130)}px ${heroProgress*(-30-i*20)}px`;
      line.style.opacity = (1-heroProgress*.8).toFixed(3);
    });
    cards.forEach((card,index) => {
      const next = cards[index+1];
      const cardRect=card.getBoundingClientRect();
      const nextTop = next ? next.getBoundingClientRect().top : vh*3;
      const overlap = clamp((vh-nextTop)/(vh*.8));
      const entry = clamp((vh-cardRect.top)/(vh*.7));
      card.style.transform = `scale(${1-overlap*.055}) rotate(${mix((index%2?1:-1)*5,0,entry)}deg)`;
      card.style.filter = `brightness(${1-overlap*.18})`;
      card.style.setProperty('--stack-progress',overlap);
    });
    paperCards.forEach((card,i)=> {
      const y=card.getBoundingClientRect().top;
      const t=clamp((vh-y)/(vh*.75));
      card.style.transform=`translate3d(${(i?1:-1)*mix(90,0,t)}px,${mix(80,0,t)}px,0) rotate(${(i?1:-1)*mix(16,3,t)}deg)`;
    });
    principles.forEach((card,i)=> {
      const y=card.getBoundingClientRect().top;
      const t=clamp((vh-y)/(vh*.75));
      card.style.transform=`translateY(${mix(100+i*25,0,t)}px) rotate(${mix((i-1)*12,(i-1)*3,t)}deg)`;
    });
    if (Math.abs(target-currentY)>.3) raf=requestAnimationFrame(render);
  };
  const schedule=()=>{if(!raf) raf=requestAnimationFrame(render);};
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  document.querySelectorAll('img').forEach(img=>img.addEventListener('load',schedule,{once:true}));
  reduced.addEventListener('change',()=>window.location.reload());
  schedule();

  // A brief paper curtain introduces the same load → reveal rhythm as the reference.
  if (!location.hash || location.hash === '#top') {
    const loader=document.createElement('div');loader.className='page-loader';loader.setAttribute('aria-hidden','true');
    const number=document.createElement('span');number.textContent='0';
    const percent=document.createElement('small');percent.textContent='%';
    loader.append(number,percent);document.body.append(loader);
    document.body.classList.add('is-loading');
    const started=performance.now();
    const advance=now=>{
      const progress=clamp((now-started)/750);number.textContent=Math.round(progress*100);
      if(progress<1) requestAnimationFrame(advance);
      else {loader.classList.add('done');document.body.classList.remove('is-loading');setTimeout(()=>loader.remove(),700);}
    };
    requestAnimationFrame(advance);
  }

  // Same-origin page links receive a paper wipe; hashes keep native scrolling.
  document.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin || url.pathname===location.pathname || !/^https?:$/.test(url.protocol)) return;
    event.preventDefault();
    const wipe=document.createElement('div');wipe.className='page-wipe';document.body.append(wipe);
    requestAnimationFrame(()=>wipe.classList.add('cover'));
    setTimeout(()=>{location.href=url.href;},450);
  });
  window.addEventListener('pageshow',()=>document.querySelectorAll('.page-wipe').forEach(el=>el.remove()));
})();
