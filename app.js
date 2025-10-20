
(function () {
  'use strict';






  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const createEl = (tag, attrs = {}, children = []) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.substring(2), v);
      else el.setAttribute(k, v);
    }
    for (const child of [].concat(children)) {
      if (child == null) continue;
      if (typeof child === 'string') el.appendChild(document.createTextNode(child));
      else el.appendChild(child);
    }
    return el;
  };

function microPulse(el){
  if (!el) return;
  el.classList.remove('pulse');
  void el.offsetWidth;             
  el.classList.add('pulse');
  setTimeout(()=> el.classList.remove('pulse'), 180);
}


let audioCtx;
function beep(){
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if(audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.value = 1000;
    gain.gain.value = 0.2;
    osc.start();
    setTimeout(()=> osc.stop(), 200);
  }catch(e){}
}



  function initClock() {
    const container = $('.navbar .container') || $('.navbar');
    if (!container || $('#liveClock')) return;

    const clock = createEl('span', { id: 'liveClock', class: 'small ms-auto text-white-50 d-none d-lg-inline' }, []);
    const collapse = $('.navbar .navbar-collapse');
    if (collapse) {
      collapse.appendChild(createEl('div', { class: 'ms-lg-3 my-2 my-lg-0' }, [clock]));
    } else {
      container.appendChild(clock);
    }

    const fmt = new Intl.DateTimeFormat('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    function tick() {
      clock.textContent = fmt.format(new Date());
    }
    tick();
    setInterval(tick, 1000);
  }


  function initThemeCycler() {
    if ($('#themeCycler')) return;
    const colors = ['#ffffff', '#3e85cbff', '#c6b458ff', '#c27951ff', '#8f4ca9ff'];
    let idx = parseInt(localStorage.getItem('themeIdx') || '0', 10);
    document.body.style.backgroundColor = colors[idx];

    const btn = createEl('button', {
      id: 'themeCycler',
      class: 'btn btn-dark btn-sm',
      style: {
        position: 'fixed',
        right: '16px',
        bottom: '16px',
        zIndex: 1050
      },
      title: 'Сменить фон'
    }, ['Theme']);
    btn.addEventListener('click', () => {
      idx = (idx + 1) % colors.length;
      document.body.style.backgroundColor = colors[idx];
      localStorage.setItem('themeIdx', String(idx));
    });
    document.body.appendChild(btn);
  }


  function initPopup() {
    if ($('#popupOverlay')) return;

    const overlay = createEl('div', {
      id: 'popupOverlay',
      style: {
        position: 'fixed',
        inset: '0',
        background: 'rgba(0,0,0,0.5)',
        display: 'none',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1040
      }
    });

    const modal = createEl('div', {
      class: 'bg-white rounded shadow p-3',
      style: { width: 'min(480px, 92vw)', maxWidth: '92vw' }
    });

    const closeBtn = createEl('button', { class: 'btn-close float-end', type: 'button', title: 'Закрыть' });
    closeBtn.addEventListener('click', () => overlay.style.display = 'none');

    const title = createEl('h5', { class: 'mb-3' }, ['Подписка на новости']);
    const form = createEl('form', {}, [
      createEl('div', { class: 'mb-2' }, [
        createEl('label', { for: 'subEmail', class: 'form-label' }, ['Email']),
        createEl('input', { id: 'subEmail', type: 'email', class: 'form-control', placeholder: 'you@example.com', required: true })
      ]),
      createEl('div', { class: 'mb-2' }, [
        createEl('label', { for: 'subName', class: 'form-label' }, ['Имя']),
        createEl('input', { id: 'subName', type: 'text', class: 'form-control', placeholder: 'Ваше имя', required: true })
      ]),
      createEl('div', { class: 'd-flex gap-2 justify-content-end' }, [
        createEl('button', { type: 'button', class: 'btn btn-outline-secondary' }, ['Отмена']),
        createEl('button', { type: 'submit', class: 'btn btn-primary' }, ['Подписаться'])
      ])
    ]);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#subEmail', form).value.trim();
      const name = $('#subName', form).value.trim();
      if (!email || !name) return;
      overlay.style.display = 'none';
      const toast = createEl('div', { class: 'position-fixed top-0 start-50 translate-middle-x bg-success text-white px-3 py-2 rounded shadow', style: { zIndex: 2000, marginTop: '12px' } }, ['Спасибо! Подписка оформлена.']);
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 2000);
      form.reset();
    });

    modal.appendChild(closeBtn);
    modal.appendChild(title);
    modal.appendChild(form);
    overlay.appendChild(modal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.style.display = 'none'; });
    document.body.appendChild(overlay);

    const openBtn = createEl('button', { id: 'openPopup', class: 'btn btn-outline-light ms-lg-2 mt-2 mt-lg-0', type: 'button' }, ['Subscribe']);
    openBtn.addEventListener('click', () => overlay.style.display = 'flex');

    const collapse = $('.navbar .navbar-collapse');
    if (collapse) {
      collapse.appendChild(openBtn);
    } else {
      const floatBtn = createEl('button', {
        class: 'btn btn-primary btn-sm',
        style: { position: 'fixed', right: '16px', bottom: '60px', zIndex: 1050 }
      }, ['Subscribe']);
      floatBtn.addEventListener('click', () => overlay.style.display = 'flex');
      document.body.appendChild(floatBtn);
    }
  }

  function initFAQAccordion() {
    const isFAQ = /faq\.html$/i.test(location.pathname) || /faq/i.test(document.title);
    if (!isFAQ) return;
    const cards = $$('.row .col-md-6, .row .col-lg-3, .row [class*="col-"]');
    if (!cards.length) return;
    cards.forEach(card => {
      const title = $('h5', card);
      const answer = $('p', card);
      if (!title || !answer) return;

      answer.style.overflow = 'hidden';
      answer.style.transition = 'max-height 0.3s ease';
      answer.style.maxHeight = '0';
      answer.setAttribute('aria-hidden', 'true');

      const toggle = () => {
        const collapsed = answer.getAttribute('aria-hidden') === 'true';
        if (collapsed) {
          answer.style.maxHeight = answer.scrollHeight + 'px';
          answer.setAttribute('aria-hidden', 'false');
        } else {
          answer.style.maxHeight = '0';
          answer.setAttribute('aria-hidden', 'true');
        }
      };

      title.style.cursor = 'pointer';
      title.addEventListener('click', toggle);

      if (!title.querySelector('.acc-caret')) {
        const caret = createEl('span', { class: 'acc-caret text-primary ms-2' }, ['▸']);
        title.appendChild(caret);
        title.addEventListener('click', () => {
          caret.textContent = (answer.getAttribute('aria-hidden') === 'true') ? '▸' : '▾';
        });
      }
    });
  }


  function initContactFormValidation() {
    const form = $('main form');
    const nameInput = $('#name');
    const telInput = $('#tel');
    if (!form || !nameInput || !telInput) return; 

    const emailInput = $('#email');
    const msgInput = $('#msg');

    function setError(input, message) {
      clearError(input);
      input.classList.add('is-invalid');
      const small = createEl('div', { class: 'invalid-feedback d-block' }, [message]);
      input.insertAdjacentElement('afterend', small);
    }
    function clearError(input) {
      input.classList.remove('is-invalid');

      let el = input.nextElementSibling;
      while (el && el.classList && el.classList.contains('invalid-feedback')) {
        const rm = el;
        el = el.nextElementSibling;
        rm.remove();
      }
    }
    function validateEmail(v) {
      if (!v) return true; 
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    }
    function validatePhone(v) {
      return /^\+?\d[\d\s\-()]{7,}$/.test(v);
    }

    form.addEventListener('submit', (e) => {
      let ok = true;
      clearError(nameInput);
      clearError(telInput);
      if (emailInput) clearError(emailInput);

      const name = nameInput.value.trim();
      const tel = telInput.value.trim();
      const email = emailInput ? emailInput.value.trim() : '';

      if (name.length < 2) { setError(nameInput, 'Имя должно быть не короче 2 символов.'); ok = false; }
      if (!validatePhone(tel)) { setError(telInput, 'Введите корректный телефон.'); ok = false; }
      if (emailInput && !validateEmail(email)) { setError(emailInput, 'Введите корректный email.'); ok = false; }

      if (!ok) {
        e.preventDefault();
        return;
      }


      e.preventDefault();
      const alert = createEl('div', { class: 'alert alert-success mt-3', role: 'alert' }, ['Заявка отправлена! Мы свяжемся с вами.']);
      form.appendChild(alert);
      form.reset();
      setTimeout(() => alert.remove(), 3000);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initClock();            
    initThemeCycler();     
    initPopup();           
    initFAQAccordion();    
    initContactFormValidation(); 
  });

(function () {
  const btn = document.querySelector('#readMoreBtn');
  const text = document.querySelector('#readMoreText');
  if (!btn || !text) return;
  btn.addEventListener('click', () => {
    const isShown = text.style.display !== 'none';
    text.style.display = isShown ? 'none' : 'block';
    btn.textContent = isShown ? 'Read more' : 'Hide';
  });
})();


(function () {
  const ratingBlocks = document.querySelectorAll('.rating');
  if (!ratingBlocks.length) return;

  ratingBlocks.forEach(block => {
    const stars = block.querySelectorAll('.star');
    const msg = block.querySelector('.rating-msg');

    stars.forEach(star => {
      star.addEventListener('click', () => {
        const val = Number(star.dataset.value || 0);

        stars.forEach(s => {
          const curr = Number(s.dataset.value || 0);
          s.classList.toggle('active', curr <= val);
        });

        block.setAttribute('aria-valuenow', String(val));
        if (msg) msg.textContent = `Ваша оценка: ${val}/5`;

        microPulse(star);
        beep();

      });
    });
  });
  
})();


var themeBtn = document.getElementById('themeToggle') || document.getElementById('themeBtn');
if (themeBtn) {
  themeBtn.addEventListener('click', function () {
    document.body.classList.toggle('theme-dark'); 
    microPulse(themeBtn);
  });
  
}


var incBtn = document.getElementById('incFont') || document.getElementById('biggerBtn');
var decBtn = document.getElementById('decFont') || document.getElementById('smallerBtn');
var htmlEl = document.documentElement;

function getRootFont() {
  var s = window.getComputedStyle(htmlEl).fontSize; 
  return parseFloat(s) || 16;
}
function setRootFont(px) {
  if (px < 12) px = 12;          
  if (px > 22) px = 22;          
  htmlEl.style.fontSize = px + 'px';
}

if (incBtn) {
  incBtn.addEventListener('click', function () {
    setRootFont(getRootFont() + 1);
  });
}
if (decBtn) {
  decBtn.addEventListener('click', function () {
    setRootFont(getRootFont() - 1);
  });
}


var tiltBtn = document.getElementById('tiltHero') || document.getElementById('tiltBtn');
var heroImg = document.getElementById('heroImg');
if (tiltBtn && heroImg) {
  tiltBtn.addEventListener('click', function () {
    heroImg.classList.toggle('tilt'); 
  });
}

var navLinks = document.querySelectorAll('.nav-link');

document.addEventListener('keydown', function (e) {
  if (!navLinks.length) return;

  var focusedIndex = Array.from(navLinks).findIndex(link => link === document.activeElement);

  if (e.key === 'ArrowRight') {
    e.preventDefault();
    if (focusedIndex === -1) {
      navLinks[0].focus();
    } else {
      var nextIndex = (focusedIndex + 1) % navLinks.length;
      navLinks[nextIndex].focus();
    }
  }

  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    if (focusedIndex === -1) {
      navLinks[navLinks.length - 1].focus();
    } else {
      var prevIndex = (focusedIndex - 1 + navLinks.length) % navLinks.length;
      navLinks[prevIndex].focus();
    }
  }
});


(function () {
  var btn = document.getElementById('showTimeBtn');
  var out = document.getElementById('timeBox'); 
  if (!btn) return;
  btn.addEventListener('click', function () {
    var now = new Date().toLocaleTimeString();
    if (out) out.textContent = now; else alert(now);
  });
})();


(function () {
  const container = document.getElementById('reviews');
  if (!container) return;

  const reviews = [
    { name: 'Айгерим', text: 'Машина чистая и удобная.' },
    { name: 'Максат', text: 'Все быстро, без лишней волокиты.' },
    { name: 'Данияр', text: 'Комфортно и недорого.' }
  ];

  const ReviewUtils = {
    makeCard: function (r) {
      return `
        <article class="p-3 border rounded">
          <strong>${r.name}</strong>
          <p class="mb-0">${r.text}</p>
        </article>`;
    },
    filterBy: function (arr, keyword) {
      if (!keyword) return arr;
      keyword = keyword.toLowerCase();
      return arr.filter(r => 
        r.name.toLowerCase().includes(keyword) ||
        r.text.toLowerCase().includes(keyword)
      );
    }
  };

  function render(list) {
    container.innerHTML = list.map(ReviewUtils.makeCard).join('');
  }

  render(reviews);

  const addBtn = document.getElementById('addReviewDemo');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      reviews.push({ name: 'Гость', text: 'Спасибо, всё отлично!' });
      render(reviews);
    });
  }

  const search = document.getElementById('reviewSearch');
  if (search) {
    search.addEventListener('input', () => {
      const filtered = ReviewUtils.filterBy(reviews, search.value);
      render(filtered);
    });
  }
})();

  document.addEventListener('DOMContentLoaded', () => {
    initClock();
    initThemeCycler();
    initFAQAccordion();
    initStarAnimation();
    initContactFormValidation();
  });


})();
