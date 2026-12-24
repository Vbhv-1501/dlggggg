import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PhotoSwipe from 'photoswipe';
import 'photoswipe/style.css';
import Swiper from 'swiper';
import { Navigation, A11y } from 'swiper/modules';
import 'swiper/css';
import VanillaTilt from 'vanilla-tilt';
import { createElement, ArrowUpRight, ArrowUp, ArrowLeft, ArrowRight, MessageCircle } from 'lucide';
import './experience.css';

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const chat = text => 'https://wa.me/919232998492?text=' + encodeURIComponent(text);
const quote = name => 'contact.html?product=' + encodeURIComponent(name) + '#enquiry';
const icon = data => {
  const svg = createElement(data);
  svg.setAttribute('aria-hidden', 'true');
  return svg;
};
function control(label, graphic, style) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = style;
  button.setAttribute('aria-label', label);
  button.append(icon(graphic));
  return button;
}
all('[data-icon="arrow-up-right"]').forEach(el => el.replaceWith(icon(ArrowUpRight)));
const topButton = control('Back to top', ArrowUp, 'return-top');
document.body.append(topButton);
const enquiry = document.createElement('a');
enquiry.className = 'quick-enquiry';
enquiry.href = one('#enquiry') ? '#enquiry' : 'contact.html#enquiry';
enquiry.append(icon(MessageCircle), 'Enquire');
one('#mobileToggle').before(enquiry);
let smooth;
topButton.onclick = () => {
  if (smooth) smooth.scrollTo(0);
  else window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
  one(innerWidth<=960?'.mobile-brand':'.split-header__brand').focus({preventScroll:true});
};
const progress = one('.reading-line');
function updatePage() {
  progress.style.transform = 'scaleX(' + Math.min(1, scrollY / Math.max(1,document.documentElement.scrollHeight - innerHeight)) + ')';
  document.body.classList.toggle('is-reading', scrollY > innerHeight * .7);
}
addEventListener('scroll',updatePage,{passive:true});
addEventListener('resize',updatePage);
updatePage();

// Native details retain their keyboard support, grouping and no-script fallback.
all('.questions details').forEach(details => {
  const summary = one('summary',details);
  summary.addEventListener('click', event => {
    if (reduced.matches) return;
    event.preventDefault();
    const opening = !details.open || details.classList.contains('closing-answer');
    const start = details.getBoundingClientRect().height;
    details.getAnimations().forEach(a => a.cancel());
    details.classList.toggle('closing-answer',!opening);
    if (opening) details.open = true;
    const end = opening ? details.offsetHeight : summary.offsetHeight + 2;
    const effect = details.animate([{height:start+'px'},{height:end+'px'}],
      {duration:260,easing:'cubic-bezier(.22,.7,.2,1)'});
    effect.onfinish = () => {
      if (!opening) details.open = false;
      details.classList.remove('closing-answer');
      ScrollTrigger.refresh();
    };
  });
});

function galleryCategory(name) {
  if (/Riddhi/.test(name)) return 'Home care';
  if (/Rawa|Sooji|Maida|Atta|Shri Niwas/.test(name)) return 'Staples';
  if (/Cashew|Hara Matar|Chana/.test(name)) return 'Nuts & pulses';
  if (/Pasta|Noodles|Rice|Chawal|Pulaav|Manchurian/.test(name)) return 'Pasta, noodles & rice';
  return 'Snacks';
}
all('.pouch-gallery').forEach(gallery => {
  const tiles = all('.gallery-tile',gallery);
  const filters = document.createElement('div');
  filters.className = 'filters';
  filters.setAttribute('role','group');
  filters.setAttribute('aria-label','Filter pouch designs');
  const categories = tiles.map(tile => galleryCategory(tile.dataset.caption));
  for (const label of new Set(['All',...categories])) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed',String(label==='All'));
    button.onclick = () => {
      all('button',filters).forEach(b => b.setAttribute('aria-pressed',String(b===button)));
      tiles.forEach((tile,i) => {
        tile.hidden = label !== 'All' && categories[i] !== label;
        if (!tile.hidden && !reduced.matches) tile.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],250);
      });
      ScrollTrigger.refresh();
      updatePage();
    };
    filters.append(button);
  }
  gallery.before(filters);
});

function showGallery(start) {
  const collection = all('[data-lightbox]',start.closest('section')).filter(el=>!el.hidden);
  const dataSource = collection.map(el => ({
    src:el.dataset.lightbox,width:Number(el.dataset.width),height:Number(el.dataset.height),
    alt:el.dataset.caption, element:el
  }));
  const product = !!start.closest('.pouch-gallery,#product-formats');
  const viewer = new PhotoSwipe({
    dataSource,index:collection.indexOf(start),bgOpacity:.97,showHideAnimationType:'fade',
    padding:{top:64,bottom:product?112:65,left:18,right:18},
    secondaryZoomLevel:zoom => Math.max(zoom.fit*2,1),
    maxZoomLevel:zoom => Math.max(zoom.fit*3,2)
  });
  viewer.on('uiRegister',()=>viewer.ui.registerElement({
    name:'info',order:10,isButton:false,appendTo:'root',
    onInit:el=>{
      const caption = document.createElement('strong');
      el.append(caption);
      const link = document.createElement('a');
      link.textContent = 'Enquire about this design ↗';
      const whatsapp = document.createElement('a');
      whatsapp.textContent = 'WhatsApp ↗';
      whatsapp.target = '_blank';
      whatsapp.rel = 'noopener';
      if (product) {
        const actions = document.createElement('div');
        link.textContent = 'Request a quote ↗';
        actions.append(link,whatsapp);
        el.append(actions);
      }
      viewer.on('change',()=>{
        const name = dataSource[viewer.currIndex].alt;
        caption.textContent = name;
        link.href = quote(name);
        whatsapp.href = chat('Hello DLG, I would like a quote for '+name+'.');
      });
    }
  }));
  viewer.on('beforeOpen',()=>{smooth?.stop();document.body.classList.add('viewing')});
  viewer.on('destroy',()=>{smooth?.start();document.body.classList.remove('viewing');start.focus({preventScroll:true})});
  viewer.init();
}
all('[data-lightbox]').forEach(item=>{
  if (item.tagName !== 'BUTTON') {
    item.tabIndex = 0;
    item.setAttribute('role','button');
    item.setAttribute('aria-label','Preview '+item.dataset.caption);
    item.onkeydown = event=>{
      if (event.key==='Enter'||event.key===' ') {event.preventDefault();item.click()}
    };
  }
  item.onclick = ()=>showGallery(item);
});

const form = one('.js-dlg-enquiry');
if (form) {
  const product = new URLSearchParams(location.search).get('product')?.trim().slice(0,100);
  const fields = all('.form-control',form);
  const status = one('.form-status',form);
  const message = form.elements.message;
  if (product) message.value = 'I would like a quote for '+product+'.\n';
  function updateChat() {
    const href = chat('Hello DLG, '+(message.value.trim() || 'I would like to discuss flexible packaging.'));
    one('#contact-chat').href = href;
    one('.whatsapp-float').href = href;
  }
  updateChat();
  function validate(input) {
    const value = input.value.trim();
    let error = '';
    if (!value) error = 'Please fill in this field.';
    else if (input.name==='email' && !input.validity.valid) error = 'Enter a valid email address.';
    else if (input.name==='phone' && (!/^\+?[\d ().-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g,'')))) error = 'Enter a phone number with 7 to 15 digits.';
    input.setAttribute('aria-invalid',String(!!error));
    input.nextElementSibling.textContent = error;
    return !error;
  }
  fields.forEach(input=>{
    const warning = document.createElement('small');
    warning.className = 'field-warning';
    warning.id = 'error-'+input.name;
    warning.setAttribute('aria-live','polite');
    input.after(warning);
    input.onblur = ()=>validate(input);
    input.oninput = ()=>{
      status.classList.remove('is-visible');
      if (input.getAttribute('aria-invalid')==='true') validate(input);
      if (input===message) updateChat();
    };
  });
  form.onsubmit = e=>{
    e.preventDefault();
    const invalid = fields.filter(field=>!validate(field));
    if (invalid.length) {invalid[0].focus();return}
    const {name,email,phone,message} = Object.fromEntries(new FormData(form));
    const link = document.createElement('a');
    const body = ['Name: '+name,'Email: '+email,'Phone: '+phone,'',message].join('\n');
    link.href = 'mailto:dlginckatni@gmail.com?cc=productiondlginckatni@gmail.com&subject='+
      encodeURIComponent('DLG enquiry — '+(product||name))+'&body='+encodeURIComponent(body);
    link.textContent = 'Open your email app to review and send ↗';
    status.replaceChildren(link);
    status.classList.add('is-visible');
    link.focus();
  };
}

// Machinery remains a grid on larger screens.
const machines = one('.machines');
if (machines) {
  const mobile = matchMedia('(max-width: 760px)');
  let slider;
  const frame = document.createElement('div');
  frame.className = 'machine-slider swiper';
  const nav = document.createElement('div');
  const prev = control('Previous machine',ArrowLeft,'machine-arrow');
  const next = control('Next machine',ArrowRight,'machine-arrow');
  nav.className = 'machine-controls';
  nav.append(prev,next);
  function layout() {
    if (mobile.matches && !slider) {
      machines.before(frame,nav);
      frame.append(machines);
      machines.classList.add('swiper-wrapper');
      for (const card of machines.children) card.classList.add('swiper-slide');
      slider = new Swiper(frame,{modules:[Navigation,A11y],slidesPerView:1.08,spaceBetween:14,
        a11y:{nextSlideMessage:'Next machine',prevSlideMessage:'Previous machine'},
        speed:reduced.matches?0:380,navigation:{prevEl:prev,nextEl:next}});
    } else if (!mobile.matches && slider) {
      slider.destroy(true,true); slider=null;
      machines.classList.remove('swiper-wrapper');
      for (const card of machines.children) card.classList.remove('swiper-slide');
      frame.replaceWith(machines);nav.remove();
    }
  }
  layout();mobile.addEventListener('change',layout);
}

gsap.registerPlugin(ScrollTrigger);
const motion = gsap.matchMedia();
motion.add('(prefers-reduced-motion: no-preference)',()=>{
  all('main h2,.page-banner__inner,.closing .explore').forEach(el=>{
    gsap.from(el,{y:24,opacity:0,duration:.72,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 96%',once:true}});
  });
  const line = one('.process-line');
  if(line) gsap.to(line,{'--fill':1,ease:'none',scrollTrigger:{trigger:line,start:'top 70%',end:'bottom 65%',scrub:.25}});
});
motion.add('(prefers-reduced-motion: no-preference) and (pointer:fine) and (min-width:961px)',()=>{
  smooth = new Lenis({autoRaf:true,lerp:.14,smoothWheel:true,prevent:node=>node.matches('.pswp,.nav-menu.is-open')});
  smooth.on('scroll',ScrollTrigger.update);
  const cards = all('.format,.gallery-tile');
  VanillaTilt.init(cards,{max:4,speed:480,perspective:1250,gyroscope:false});
  const listeners = all('.explore,.desktop-cta').map(button=>{
    function follow(e) {
      const rect=button.getBoundingClientRect();
      button.style.translate=e?((e.clientX-rect.left-rect.width/2)*.07)+'px '+((e.clientY-rect.top-rect.height/2)*.15)+'px':'';
    }
    const reset=()=>follow(null);
    button.addEventListener('pointermove',follow);
    button.addEventListener('pointerleave',reset);
    return ()=>{reset();button.removeEventListener('pointermove',follow);button.removeEventListener('pointerleave',reset)};
  });
  return ()=>{
    smooth.destroy();smooth=null;
    cards.forEach(card=>card.vanillaTilt?.destroy());
    listeners.forEach(clean=>clean());
  };
});
