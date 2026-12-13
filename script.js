
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = document.querySelector('.scroll-progress');
  const glow = document.querySelector('.cursor-glow');

  // Scroll progress indicator
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', updateScroll, {passive:true});
  updateScroll();

  // Reveal sections as they enter the viewport
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:0.14, rootMargin:'0px 0px -35px 0px'});
    revealItems.forEach(el => observer.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('visible'));
  }

  // Subtle pointer glow and parallax on devices with a fine pointer
  const finePointer = window.matchMedia('(pointer:fine)').matches;
  if (finePointer && !reduceMotion) {
    window.addEventListener('pointermove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    }, {passive:true});

    // Magnetic buttons
    document.querySelectorAll('.magnetic').forEach(button => {
      button.addEventListener('pointermove', e => {
        const r = button.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        button.style.transform = `translate(${dx * .08}px, ${dy * .12}px)`;
      });
      button.addEventListener('pointerleave', () => button.style.transform = '');
    });

    // Feature card tilt and localized light
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(800px) rotateX(${(0.5-y)*7}deg) rotateY(${(x-0.5)*8}deg) translateY(-4px)`;
        card.style.setProperty('--mx', `${x*100}%`);
        card.style.setProperty('--my', `${y*100}%`);
      });
      card.addEventListener('pointerleave', () => card.style.transform = '');
    });
  }

  // Canvas starfield: light, responsive, and disabled for reduced-motion preference.
  const canvas = document.getElementById('stars');
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, stars = [], raf = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.7);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width*dpr); canvas.height = Math.floor(height*dpr);
    canvas.style.width = width+'px'; canvas.style.height = height+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count = Math.min(115, Math.max(45, Math.floor(width*height/11500)));
    stars = Array.from({length:count}, () => ({
      x:Math.random()*width, y:Math.random()*height,
      r:Math.random()*1.25+.25, a:Math.random()*.55+.2,
      speed:Math.random()*.22+.035, phase:Math.random()*Math.PI*2
    }));
  };
  const draw = t => {
    ctx.clearRect(0,0,width,height);
    for (const s of stars) {
      const twinkle = .72 + Math.sin(t*.001*s.speed*8+s.phase)*.28;
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle = `rgba(150,211,255,${s.a*twinkle})`; ctx.fill();
      if (!reduceMotion) { s.y -= s.speed*.18; if(s.y < -2){s.y=height+2;s.x=Math.random()*width;} }
    }
    if (!reduceMotion) raf = requestAnimationFrame(draw);
  };
  resize();
  if (!reduceMotion) raf = requestAnimationFrame(draw); else draw(0);
  window.addEventListener('resize', resize, {passive:true});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && raf) cancelAnimationFrame(raf);
    else if (!document.hidden && !reduceMotion) raf = requestAnimationFrame(draw);
  });
})();

