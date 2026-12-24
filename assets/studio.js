(() => {
  const $ = s => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.brand-wall').forEach(wall => {
    const track = document.createElement('div');
    track.className = 'brand-track';
    const cards = Array.from(wall.children);
    track.append(...cards);
    for (const card of cards) {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.append(copy);
    }
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'brand-toggle';
    control.setAttribute('aria-label', 'Pause logo carousel');
    control.addEventListener('click', () => {
      const paused = track.classList.toggle('paused');
      control.setAttribute('aria-label', paused ? 'Resume logo carousel' : 'Pause logo carousel');
    });
    wall.append(track, control);
    wall.classList.add('carousel-ready');
  });
  const menu = $('#navMenu');
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      $('#mobileToggle').click();
      $('#mobileToggle').focus();
    }
  });
  const mobile = matchMedia("(max-width: 900px), (pointer: coarse)");
  const stage = $('.stage');
  const banner = $('.page-banner__bg');
  const about = $('#about .about-media-img');
  const laminate = $('.laminate');
  let pending = false;
  function render() {
    pending = false;
    const y = reduced.matches ? 0 : scrollY;
    if (banner) banner.style.transform = 'translateY(' + Math.min(banner.offsetHeight*.08,y*.16) + 'px)';
    if (!stage) return;
    const rect = laminate.getBoundingClientRect();
    if (rect.top < innerHeight && rect.bottom > 0) {
      const panel = laminate.firstElementChild;
      const travel = rect.height - panel.getBoundingClientRect().height;
      const ratio = travel > 1
        ? (parseFloat(getComputedStyle(panel).top)-rect.top)/travel
        : (innerHeight - $('.assembly').getBoundingClientRect().top)/(innerHeight*.55);
      const split = reduced.matches ? 1 : Math.max(0,Math.min(1,ratio*1.3));
      laminate.style.setProperty('--split',split);
    }
    const h = stage.offsetHeight;
    document.body.classList.toggle('past-stage',scrollY > h*.75);
    if (!mobile.matches && scrollY < h + 100) {
      stage.style.setProperty('--drift', y*.19+'px');

    }
    const t = about.getBoundingClientRect().top / innerHeight;
    if (t < 1.2 && t > -1) {
      const p = reduced.matches ? 0 : Math.max(0,Math.min(1,(t-.1)*1.2));
      about.style.transform = 'perspective(1100px) rotateY('+p*24+'deg) scale('+(1-p*.12)+')';
      about.firstElementChild.style.transform = 'scale(1.16) translateY('+(p-.5)*12+'%)';
    }
  }
  function schedule() {
    if (!pending) requestAnimationFrame(render);
    pending = true;
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
  schedule();
  if (stage) {
    const video = stage.querySelector('video');
    const play = () => video.play().catch(() => {});
    video.muted = true;
    play();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
    document.addEventListener('pointerdown', play, {once:true});
    const updateHeader = () => document.body.classList.toggle('scrolled', scrollY > 32);
    updateHeader();
    addEventListener('scroll', updateHeader, {passive:true});
  }
})();
