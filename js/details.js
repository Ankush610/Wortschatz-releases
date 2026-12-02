// Smooth open and close for every <details>. With reduced motion (or no
// JS) they still toggle, just instantly.
document.addEventListener('click', e => {
  const sum = e.target.closest('details > summary');
  if (!sum || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  const det = sum.parentElement;
  const from = det.offsetHeight;          // mid-animation height if one is running
  const opening = !det.open || det.classList.contains('closing');
  det.getAnimations().forEach(a => a.cancel());
  det.classList.remove('closing');
  det.open = true;
  const full = det.offsetHeight;
  const shut = sum.offsetHeight + det.offsetHeight - det.clientHeight;
  if (!opening) det.classList.add('closing');
  det.style.overflow = 'hidden';
  det.animate({ height: [from + 'px', (opening ? full : shut) + 'px'] },
              { duration: 280, easing: 'cubic-bezier(.2, .8, .2, 1)' })
    .onfinish = () => {
      if (!opening) { det.open = false; det.classList.remove('closing'); }
      det.style.overflow = '';
    };
});
