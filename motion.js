/* OAK TREE — presentation only */
(()=>{
  'use strict';

  const D=document;
  const root=D.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const app=()=>D.getElementById('app');
  const ease=()=>getComputedStyle(root)
    .getPropertyValue('--ease').trim()||'ease-out';

  let active=null,rendering=false,serial=0;
  const entered=new Set();
  const balances=new Map();

  function run(fn,back=false,from=null,toSel=null){
    if(rendering||reduced.matches||!D.startViewTransition)
      return fn();

    if(active)active.skipTransition();
    // the skipped transition cleans up async: drop its names now so the
    // next morph never sees two elements called kidtree
    D.querySelectorAll('.scene,.hero-scene').forEach(e=>{e.style.viewTransitionName='';});

    const id=++serial;
    root.dataset.oakDir=back?'back':'forward';

    if(from)from.style.viewTransitionName='kidtree';

    let target,called=false;
    const update=()=>{
      if(called)return;
      called=true;
      if(from)from.style.viewTransitionName='';
      rendering=true;
      try{
        fn();
        if(toSel){
          target=D.querySelector(toSel);
          if(target&&id===serial)target.style.viewTransitionName='kidtree';
        }
      }finally{
        rendering=false;
      }
    };

    const clean=()=>{
      if(id!==serial)return; // a newer transition owns the names now
      if(from)from.style.viewTransitionName='';
      if(target)target.style.viewTransitionName='';
      {
        active=null;
        delete root.dataset.oakDir;
      }
    };

    try{
      const t=active=D.startViewTransition(update);
      t.ready.catch(()=>{});
      t.finished.then(clean,clean);
      return t;
    }catch(e){
      clean();
      if(!called)return update();
      throw e;
    }
  }

  // In-screen steps (next question, page turn): render now, fade the new
  // content in with WAAPI so taps are never swallowed by a transition overlay.
  function soft(fn,scope,back=false){
    const r=fn();
    const el=scope;
    if(el&&el.animate&&!reduced.matches){
      const y=back?-6:6;
      el.animate([{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}],
        {duration:220,easing:ease()});
    }
    return r;
  }

  function wrap(fn,back=false){
    return function(...args){
      if(!app()?.firstElementChild)return fn.apply(this,args);
      return run(()=>fn.apply(this,args),back);
    };
  }

  function rows(k){
    if(entered.has(k))return;
    entered.add(k);
    if(reduced.matches)return;

    app().querySelectorAll('.subjects>.subj').forEach((el,i)=>{
      el.style.setProperty('--row-delay',Math.min(i,6)*20+'ms');
      el.classList.add('oak-arrive');
      el.addEventListener('animationend',e=>{
        if(e.animationName==='oak-in')
          el.classList.remove('oak-arrive');
      },{once:true});
    });
  }

  function feedback(el,ok){
    if(!el||reduced.matches)return;
    const cls=ok?'oak-right':'oak-wrong';
    // classList.add on a present class still queues a mutation record,
    // which would re-fire the observer below forever.
    if(el.classList.contains(cls)){
      if(ok)return;
      // a repeat miss on the same card: restart the shake
      el.classList.remove(cls);void el.offsetWidth;
    }
    el.classList.add(cls);

    if(ok&&!el.querySelector('.oak-tick')){
      const tick=D.createElement('span');
      tick.className='oak-tick';
      tick.setAttribute('aria-hidden','true');
      el.append(tick);
    }
  }

  function close(el){
    if(!el||!el.isConnected)return;
    if(reduced.matches||!el.animate)return el.remove();

    el.inert=true;
    el.setAttribute('aria-hidden','true');
    el.classList.add('oak-leaving');

    const finish=()=>el.remove();

    el.addEventListener('animationend',e=>{
      if(e.target===el)finish();
    });

    setTimeout(finish,200);
  }

  function progress(before,scope=app()){
    if(!scope||reduced.matches)return;

    const bars=scope.querySelectorAll('.bar>i,.grow>i,.prog>i,.jar>i');

    bars.forEach((el,i)=>{
      const end=el.style.width;
      const start=before[i];

      if(!end||start==null||start===end||!el.animate)return;

      el.animate(
        [{width:start},{width:end}],
        {duration:280,easing:ease()}
      );
    });
  }

  function widths(scope=app()){
    return scope
      ?Array.from(
        scope.querySelectorAll('.bar>i,.grow>i,.prog>i,.jar>i'),
        e=>e.style.width
      )
      :[];
  }

  function counter(k,n,el){
    const old=balances.get(k);
    balances.set(k,n);

    if(!el||old==null||old===n||reduced.matches)return;

    if(active){const t=active;t.finished.then(()=>counterRun(old,n,el),()=>counterRun(old,n,el));return;}
    counterRun(old,n,el);
  }

  function counterRun(old,n,el){
    if(!el.isConnected)return;
    const final=el.textContent;
    const start=performance.now();

    // The real number keeps its final dimensions and accessible value.
    const ghost=D.createElement('span');
    ghost.setAttribute('aria-hidden','true');

    Object.assign(ghost.style,{
      position:'absolute',inset:'0',
      whiteSpace:'nowrap',textAlign:'right',
      pointerEvents:'none',
      color:getComputedStyle(el).color,
      fontVariantNumeric:'tabular-nums'
    });

    const pos=el.style.position;
    const color=el.style.color;

    el.style.position='relative';
    el.style.color='transparent';
    el.append(ghost);

    function frame(now){
      if(!el.isConnected)return;
      const t=Math.min(1,(now-start)/280);

      if(t>=1||reduced.matches){
        ghost.remove();
        el.style.position=pos;
        el.style.color=color;
        return;
      }

      const value=Math.round(old+(n-old)*(1-(1-t)**3));
      ghost.textContent=final===String(n)
        ?String(value):value.toLocaleString();

      requestAnimationFrame(frame);
    }

    frame(start);
  }

  // Answer decoration only. Never reads lesson state or awards.
  const observer=new MutationObserver(records=>{
    if(reduced.matches)return;
    for(const {target:el} of records){
      if(el.matches('.opt.ok,.chip.ok')&&!el.classList.contains('oak-right'))feedback(el,true);
    }
  });

  function observe(){
    const el=app();
    if(el)observer.observe(el,{
      subtree:true,attributes:true,attributeFilter:['class']
    });
  }

  if(D.readyState==='loading')
    D.addEventListener('DOMContentLoaded',observe);
  else observe();

  reduced.addEventListener('change',()=>{
    if(reduced.matches&&active)active.skipTransition();
  });

  // Opening: plays once, on the first screen after a page load.
  // Text only moves (never starts invisible) so it still paints at once.
  const GROW='cubic-bezier(.3,1.35,.5,1)';
  function anim(el,frames,opt){
    if(el&&el.animate)el.animate(frames,Object.assign({easing:ease(),fill:'backwards'},opt));
  }
  function growTree(svg,delay,acorns=true){
    if(!svg)return;
    const leaves=svg.querySelector('.astra-leaves');
    if(leaves){
      leaves.style.transformBox='fill-box';leaves.style.transformOrigin='50% 100%';
      anim(leaves,[{transform:'scale(.25)',opacity:0},{transform:'scale(1)',opacity:1}],
        {duration:720,delay,easing:GROW});
    }
    if(acorns)svg.querySelectorAll('.slot-ac').forEach((a,i)=>{
      a.style.transformBox='fill-box';a.style.transformOrigin='center';
      anim(a,[{transform:'scale(0)'},{transform:'scale(1)'}],
        {duration:380,delay:delay+420+i*60,easing:GROW});
    });
    svg.querySelectorAll('.astra-bird').forEach((b,i)=>{
      anim(b,[{transform:'translateY(-14px)',opacity:0},{transform:'none',opacity:1}],
        {duration:420,delay:delay+560+i*90});
    });
  }
  let opened=false;
  function intro(){
    if(opened)return;opened=true;
    const a=app();
    if(!a||reduced.matches||!a.animate)return;
    // home
    const badge=a.querySelector('.brand .badge');
    anim(badge,
      [{transform:'scale(.4) rotate(-20deg)',opacity:0},{transform:'none',opacity:1}],
      {duration:560,easing:GROW});
    // the badge's own little tree leafs out, then its acorn drops in
    if(badge){
      const circ=badge.querySelectorAll('svg > circle');
      [...circ].slice(1).forEach((c,i)=>{
        c.style.transformBox='fill-box';c.style.transformOrigin='50% 100%';
        anim(c,[{transform:'scale(0)'},{transform:'none'}],{duration:420,delay:200+i*70,easing:GROW});
      });
    }
    // OAK TREE sets letter by letter, the subtext wipes in under it
    const h1=a.querySelector('.brand h1');
    let tEnd=300;
    if(h1&&!h1.dataset.split){
      const word=h1.textContent;h1.dataset.split='1';h1.setAttribute('aria-label',word);
      h1.textContent='';
      [...word].forEach((ch,i)=>{
        const s=document.createElement('span');s.setAttribute('aria-hidden','true');
        s.textContent=ch;s.style.display='inline-block';
        if(ch===' '){s.style.width='.3em';}
        h1.appendChild(s);
        if(ch!==' ')anim(s,[{transform:'translateY(.7em) rotate(8deg)',opacity:0},{transform:'none',opacity:1}],
          {duration:460,delay:140+i*48,easing:GROW});
      });
      tEnd=140+word.length*48;
    }
    const sub=a.querySelector('.brand p');
    anim(sub,[{clipPath:'inset(0 100% 0 0)',transform:'translateX(-6px)'},{clipPath:'inset(0 0 0 0)',transform:'none'}],
      {duration:620,delay:tEnd+60});
    anim(a.querySelector('.who'),[{transform:'translateY(10px)',opacity:0},{transform:'none',opacity:1}],
      {duration:420,delay:tEnd+200});
    a.querySelectorAll('.kids>.kid').forEach((card,i)=>{
      const d=tEnd+160+i*90;
      anim(card,[{transform:'translateY(24px)'},{transform:'none'}],{duration:460,delay:d});
      growTree(card.querySelector('.scene'),d+120);
      card.querySelectorAll('.seg i.on').forEach((s,j)=>
        anim(s,[{transform:'scaleX(0)'},{transform:'none'}],{duration:300,delay:d+500+j*40}));
    });
    const bar=a.querySelector('.grove .bar>i');
    if(bar&&bar.style.width)anim(bar,[{width:'0%'},{width:bar.style.width}],{duration:700,delay:tEnd+420});
    // a child's day opened straight from a link
    const hero=a.querySelector('.hero-scene');
    if(hero){
      // the hero's acorns already pop in from ui.css
      growTree(hero,80,false);
      anim(a.querySelector('.hero-tx'),[{transform:'translateY(10px)'},{transform:'none'}],{duration:420,delay:120});
    }
  }

  window.OakMotion={
    run,soft,wrap,rows,feedback,close,progress,widths,counter,intro
  };
})();
