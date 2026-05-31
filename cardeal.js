/* ============================================================
   Cardeal Impermeabilizações — interactions
   Vanilla, no framework. Defer-loaded.
============================================================ */
(function(){
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toast ------------------------------------------- */
  const toastContainer = $('#toast-container');
  function toast(message, type = 'ok', timeout = 4200){
    if(!toastContainer) return;
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.setAttribute('role', type === 'err' ? 'alert' : 'status');
    t.textContent = message;
    toastContainer.appendChild(t);
    requestAnimationFrame(() => t.classList.add('is-show'));
    setTimeout(() => {
      t.classList.remove('is-show');
      setTimeout(() => t.remove(), 400);
    }, timeout);
  }

  /* ---------- Nav scroll state -------------------------------- */
  const nav = $('#nav');
  if(nav){
    const updateNav = () => nav.classList.toggle('nav-solid', window.scrollY > 40);
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
  }

  /* ---------- Mobile drawer ----------------------------------- */
  const menu = $('#mobile-menu');
  const scrim = $('#mobileScrim');
  const navToggle = $('#navToggle');
  const navClose = $('#navClose');

  function openMenu(){
    if(!menu) return;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden','false');
    scrim.classList.add('is-open');
    scrim.hidden = false;
    navToggle?.setAttribute('aria-expanded','true');
    document.body.classList.add('lock-scroll');
  }
  function closeMenu(){
    if(!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden','true');
    scrim.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded','false');
    document.body.classList.remove('lock-scroll');
    setTimeout(() => { if(!scrim.classList.contains('is-open')) scrim.hidden = true; }, 320);
  }
  navToggle?.addEventListener('click', openMenu);
  navClose?.addEventListener('click', closeMenu);
  scrim?.addEventListener('click', closeMenu);
  $$('#mobile-menu [data-menu-link]').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && menu?.classList.contains('is-open')) closeMenu(); });

  /* ---------- Services accordion ------------------------------ */
  const triggers = $$('.acc-trigger');
  function setOpen(item, open){
    item.classList.toggle('is-open', open);
    const btn = item.querySelector('.acc-trigger');
    const panel = item.querySelector('.acc-panel');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if(open){
      panel.style.maxHeight = panel.scrollHeight + 'px';
    }else{
      panel.style.maxHeight = '0px';
    }
  }
  triggers.forEach((btn, idx) => {
    const item = btn.closest('.acc-item');
    // initial: first open
    setOpen(item, item.classList.contains('is-open'));
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      // close all
      $$('.acc-item').forEach(i => { if(i !== item) setOpen(i, false); });
      setOpen(item, !isOpen);
    });
    btn.addEventListener('keydown', e => {
      const items = $$('.acc-trigger');
      const i = items.indexOf(btn);
      let next = null;
      if(e.key === 'ArrowDown') next = items[(i + 1) % items.length];
      else if(e.key === 'ArrowUp') next = items[(i - 1 + items.length) % items.length];
      else if(e.key === 'Home') next = items[0];
      else if(e.key === 'End') next = items[items.length - 1];
      if(next){ e.preventDefault(); next.focus(); }
    });
  });
  // Recompute open panel height on resize
  window.addEventListener('resize', () => {
    $$('.acc-item.is-open').forEach(item => {
      const panel = item.querySelector('.acc-panel');
      panel.style.maxHeight = panel.scrollHeight + 'px';
    });
  }, { passive: true });

  /* ---------- Stat counters ----------------------------------- */
  const counters = $$('[data-counter]');
  if(counters.length && 'IntersectionObserver' in window){
    const animateCounter = el => {
      const target = parseInt(el.dataset.counter, 10);
      if(prefersReduced || isNaN(target)){ el.textContent = target; return; }
      const duration = 1400;
      const start = performance.now();
      const startVal = 0;
      const step = now => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(startVal + (target - startVal) * eased);
        if(t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if(en.isIntersecting){
          animateCounter(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => io.observe(c));
  }

  /* ---------- Gallery filter ---------------------------------- */
  const chips = $$('.chip');
  const tiles = $$('.tile');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      chips.forEach(c => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      tiles.forEach(t => {
        const match = filter === 'todas' || t.dataset.category === filter;
        t.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ---------- Lightbox ---------------------------------------- */
  const lb = $('#lightbox');
  const lbImg = $('#lb-img');
  const lbCap = $('#lb-cap');
  const lbClose = $('.lb-close', lb);
  const lbPrev = $('.lb-prev', lb);
  const lbNext = $('.lb-next', lb);
  let lbIndex = 0;

  function visibleTiles(){ return tiles.filter(t => !t.classList.contains('is-hidden')); }
  function openLightbox(idx){
    const items = visibleTiles();
    if(!items.length) return;
    lbIndex = (idx + items.length) % items.length;
    const tile = items[lbIndex];
    const img = tile.querySelector('img');
    const cap = tile.querySelector('figcaption');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : '';
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
    document.body.classList.add('lock-scroll');
  }
  function closeLightbox(){
    lb.classList.remove('is-open');
    document.body.classList.remove('lock-scroll');
    setTimeout(() => { lb.hidden = true; lbImg.src = ''; }, 320);
  }
  function step(dir){
    const items = visibleTiles();
    openLightbox(lbIndex + dir);
  }
  tiles.forEach((tile, idx) => {
    tile.addEventListener('click', () => openLightbox(visibleTiles().indexOf(tile)));
    tile.addEventListener('keydown', e => {
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openLightbox(visibleTiles().indexOf(tile)); }
    });
  });
  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => step(-1));
  lbNext?.addEventListener('click', () => step(1));
  lb?.addEventListener('click', e => { if(e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if(lb && !lb.hidden && lb.classList.contains('is-open')){
      if(e.key === 'Escape') closeLightbox();
      else if(e.key === 'ArrowLeft') step(-1);
      else if(e.key === 'ArrowRight') step(1);
    }
  });

  /* ---------- Photo upload (forms) ---------------------------- */
  const MAX_FILE_BYTES = 10 * 1024 * 1024;
  function wireUpload(form){
    if(!form) return;
    $$('input[type="file"][data-upload-input]', form).forEach(input => {
      const zone = input.closest('[data-upload-zone]');
      const previews = zone?.querySelector('[data-upload-previews]');
      if(!previews) return;
      const dt = new DataTransfer();
      const objectUrls = [];

      function render(){
        objectUrls.splice(0).forEach(URL.revokeObjectURL);
        previews.innerHTML = '';
        Array.from(input.files).forEach((file, idx) => {
          const li = document.createElement('li');
          li.className = 'upload-preview';
          const url = URL.createObjectURL(file);
          objectUrls.push(url);
          const img = document.createElement('img');
          img.src = url; img.alt = file.name;
          li.appendChild(img);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'upload-preview-remove';
          btn.setAttribute('aria-label', 'Remover ' + file.name);
          btn.textContent = '×';
          btn.addEventListener('click', e => {
            e.preventDefault(); e.stopPropagation();
            const next = new DataTransfer();
            Array.from(input.files).forEach((f, i) => { if(i !== idx) next.items.add(f); });
            dt.items.clear();
            Array.from(next.files).forEach(f => dt.items.add(f));
            input.files = dt.files;
            render();
          });
          li.appendChild(btn);
          previews.appendChild(li);
        });
      }

      input.addEventListener('change', () => {
        const incoming = Array.from(input.files);
        let rejected = false;
        incoming.forEach(file => {
          if(!file.type.startsWith('image/')){
            rejected = true; return;
          }
          if(file.size > MAX_FILE_BYTES){
            rejected = true;
            const li = document.createElement('li');
            li.className = 'upload-preview upload-preview-error';
            const kb = (file.size / (1024*1024)).toFixed(1);
            li.textContent = file.name + ' (' + kb + ' MB)';
            previews.appendChild(li);
            setTimeout(() => li.remove(), 4000);
            return;
          }
          dt.items.add(file);
        });
        input.files = dt.files;
        render();
        if(rejected){
          toast('Apenas imagens até 10 MB são aceites.', 'err');
        }
      });
    });
  }

  /* ---------- Forms ------------------------------------------- */
  function validate(form){
    let ok = true;
    $$('input, select, textarea', form).forEach(field => {
      if(field.hasAttribute('required')){
        const val = field.type === 'checkbox' ? field.checked : String(field.value).trim();
        const isInvalid = field.type === 'checkbox' ? !val : !val;
        field.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
        if(isInvalid){
          ok = false;
          field.style.borderColor = '#FF5C5C';
          field.addEventListener('input', () => { field.style.borderColor = ''; field.setAttribute('aria-invalid','false'); }, { once: true });
        }
      }
    });
    return ok;
  }
  function handleSubmit(formId, successMsg){
    const form = $(formId);
    if(!form) return;
    wireUpload(form);
    form.addEventListener('submit', async e => {
      if(!validate(form)){
        e.preventDefault();
        toast('Preencha os campos obrigatórios.', 'err');
        return;
      }
      if(!form.action || !/^https?:/i.test(form.action)){
        e.preventDefault();
        toast(successMsg, 'ok');
        form.reset();
        return;
      }
      const hasFiles = $$('input[type="file"]', form).some(inp => inp.files && inp.files.length > 0);
      if(hasFiles){
        const nextField = form.querySelector('input[name="_next"]');
        if(nextField){
          nextField.value = window.location.origin + window.location.pathname + '?sent=1&form=' + form.id;
        }
        const submitBtn = form.querySelector('button[type="submit"]');
        if(submitBtn){ submitBtn.disabled = true; submitBtn.innerHTML = 'A enviar…'; }
        return; // let the browser perform the native multipart POST
      }
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalLabel = submitBtn?.innerHTML;
      if(submitBtn){ submitBtn.disabled = true; submitBtn.innerHTML = 'A enviar…'; }
      try{
        const res = await fetch(form.action, {
          method: form.method || 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });
        if(!res.ok) throw new Error('network');
        toast(successMsg, 'ok');
        form.reset();
        form.querySelectorAll('[data-upload-previews]').forEach(ul => ul.innerHTML = '');
      }catch(err){
        toast('Erro ao enviar. Tente novamente ou contacte-nos por telefone.', 'err');
      }finally{
        if(submitBtn){ submitBtn.disabled = false; submitBtn.innerHTML = originalLabel; }
      }
    });
  }
  handleSubmit('#quoteForm', 'Pedido enviado. Respondemos em menos de 24 horas.');
  handleSubmit('#contactForm', 'Mensagem enviada. Entraremos em contacto brevemente.');

  /* ---------- Post-redirect success toast (native-POST path) -- */
  (function(){
    const params = new URLSearchParams(location.search);
    if(params.get('sent') !== '1') return;
    const formId = params.get('form');
    const msg = formId === 'contactForm'
      ? 'Mensagem enviada. Entraremos em contacto brevemente.'
      : 'Pedido enviado. Respondemos em menos de 24 horas.';
    setTimeout(() => toast(msg, 'ok'), 200);
    history.replaceState({}, '', location.pathname);
  })();

  /* ---------- Smooth scroll for anchors ----------------------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if(id.length < 2) return;
      const target = document.querySelector(id);
      if(!target) return;
      e.preventDefault();
      const offset = (document.querySelector('.nav')?.offsetHeight || 0) + 8;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });

})();
