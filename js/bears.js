// The bears move, like in the app: each still picture (img/bear/<name>.webp) is the placeholder
// until its Lottie (img/bear/lottie/<name>.json) loads, then a canvas plays over it.
// Same player as the app (@lottiefiles/dotlottie-web, js/lottie/). Loads only when a bear comes
// near the screen; the player pauses bears that are off screen. Reduced motion keeps the stills.
import { DotLottie } from './lottie/dotlottie.js';

// Where each still was cut from its animation, as fractions of the Lottie canvas:
// [left, top, right, bottom, width / height]. The canvas is sized so the bear lands
// exactly on its still, and the animation starts on the same frame (FRAME).
const CROP = {
  hello: [0.2437, 0.1156, 0.8375, 0.8875, 1],
  reading: [0.0406, 0.0344, 0.925, 0.9656, 1],
  pumped: [0.0656, 0.1208, 0.9344, 0.8667, 1.3333],
  thumbsup: [0.0688, 0.0125, 0.9094, 0.9437, 1],
  zen: [0.1156, 0.0563, 0.8781, 0.9281, 1],
  books: [0.1719, 0.0344, 0.8219, 0.9469, 1],
  boxes: [0.0594, 0.0906, 0.925, 0.9062, 1],
  trophy: [0.0844, 0.0312, 0.9031, 0.975, 1],
  detective: [0.0531, 0.0437, 0.9344, 0.9375, 1],
  confetti: [0.025, 0.0594, 0.9313, 0.8938, 1],
};
const FRAME = 0.35;

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  DotLottie.setWasmUrl(new URL('./lottie/dotlottie-player.wasm', import.meta.url).href);

  // Lay the canvas over the still: find the rectangle the bear fills inside the <img>
  // (object-fit: contain), then grow it to the whole Lottie canvas around that crop.
  const place = (img, cv, [l, t, r, b, ratio]) => {
    const box = img.getBoundingClientRect(), par = img.offsetParent.getBoundingClientRect();
    const art = ((r - l) * ratio) / (b - t);
    let w = box.width, h = box.height;
    if (w / h > art) w = h * art; else h = w / art;
    const x = box.left - par.left + (box.width - w) / 2, y = box.top - par.top + (box.height - h) / 2;
    const cw = w / (r - l), ch = h / (b - t);
    Object.assign(cv.style, { width: `${cw}px`, height: `${ch}px`, left: `${x - l * cw}px`, top: `${y - t * ch}px` });
  };

  const start = img => {
    const name = img.src.match(/bear\/(\w+)\.webp/)?.[1], crop = CROP[name];
    if (!crop) return;
    const cv = document.createElement('canvas');
    cv.className = 'lottie';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.zIndex = getComputedStyle(img).zIndex;
    img.after(cv);
    place(img, cv, crop);
    new ResizeObserver(() => place(img, cv, crop)).observe(img.offsetParent);
    const d = new DotLottie({
      canvas: cv, src: new URL(`../img/bear/lottie/${name}.json`, import.meta.url).href,
      autoplay: false, loop: true, layout: { fit: 'fill' },
      renderConfig: { autoResize: true, freezeOnOffscreen: true },
    });
    d.addEventListener('load', () => {
      d.setFrame(Math.floor(d.totalFrames * FRAME));
      d.play();
      requestAnimationFrame(() => { cv.classList.add('on'); img.classList.add('under'); });
    });
  };

  const near = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    near.unobserve(e.target);
    if (e.target.complete) start(e.target); else e.target.addEventListener('load', () => start(e.target), { once: true });
  }), { rootMargin: '200px' });

  // main.js adds the feature bears from data.json; watch for them too.
  const watch = root => root.querySelectorAll('img[src*="img/bear/"]').forEach(i => near.observe(i));
  watch(document);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && watch(n)))).observe(document.body, { childList: true, subtree: true });
}
