/* ============================================================
   slider.js — generic auto-playing hero slider
   ============================================================ */
function initHeroSlider(rootSelector) {
  const root = document.querySelector(rootSelector);
  if (!root) return;
  const slides = Array.from(root.querySelectorAll('.hero-slide'));
  const dotsWrap = root.querySelector('.hero-dots');
  const prevBtn = root.querySelector('.hero-prev');
  const nextBtn = root.querySelector('.hero-next');
  let index = 0;
  let timer = null;
  const DURATION = 5500;

  slides.forEach((s, i) => {
    const dot = document.createElement('button');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => go(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function show(i) {
    slides[index].classList.remove('active');
    dots[index].classList.remove('active');
    index = (i + slides.length) % slides.length;
    slides[index].classList.add('active');
    dots[index].classList.add('active');
  }
  function go(i) { show(i); restart(); }
  function next() { show(index + 1); }
  function prev() { show(index - 1); }
  function restart() { stop(); timer = setInterval(next, DURATION); }
  function stop() { if (timer) clearInterval(timer); }

  prevBtn.addEventListener('click', () => go(index - 1));
  nextBtn.addEventListener('click', () => go(index + 1));
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', restart);

  // touch swipe
  let touchX = null;
  root.addEventListener('touchstart', e => touchX = e.touches[0].clientX, { passive: true });
  root.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) dx > 0 ? go(index - 1) : go(index + 1);
    touchX = null;
  });

  restart();
}
