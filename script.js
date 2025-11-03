function switchSection(view) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const id = view === 'bundle' ? 'section-bundle' : 'section-consolidated';
  document.getElementById(id).classList.add('active');
}

function init() {
  // smooth anchor scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // build galleries
  buildGallery('consolidated-gallery');
  buildGallery('bundle-gallery');

  // lightbox keyboard support
  document.addEventListener('keydown', (e) => {
    if (!currentLightbox) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });
}

document.addEventListener('DOMContentLoaded', init);

// -------- Gallery & Lightbox --------
let currentLightbox = null;

function buildGallery(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const images = JSON.parse(el.getAttribute('data-images') || '[]');
  if (!images.length) {
    const empty = document.createElement('div');
    empty.className = 'thumb';
    empty.style.display = 'grid';
    empty.style.placeItems = 'center';
    empty.style.minHeight = '120px';
    empty.innerHTML = '<span style="color: var(--muted);">No preview images found</span>';
    el.appendChild(empty);
    return;
  }
  images.forEach((src, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'thumb';
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'preview image';
    img.onerror = () => { img.alt = 'image not found'; img.style.opacity = '0.6'; };
    wrap.appendChild(img);
    wrap.addEventListener('click', () => openLightbox(images, idx));
    el.appendChild(wrap);
  });
}

function openLightbox(images, index) {
  if (currentLightbox) currentLightbox.remove();
  const overlay = document.createElement('div');
  overlay.className = 'lightbox active';
  overlay.innerHTML = `
    <div class="lightbox-inner">
      <img src="${images[index]}" alt="preview" />
      <div class="lb-nav">
        <button class="lb-btn lb-prev" aria-label="Previous">◀</button>
        <button class="lb-btn lb-next" aria-label="Next">▶</button>
      </div>
      <button class="lb-btn lb-close" aria-label="Close">✕</button>
    </div>
  `;
  document.body.appendChild(overlay);

  function render(idx) {
    const img = overlay.querySelector('img');
    img.src = images[idx];
  }

  function cleanup() {
    overlay.remove();
    currentLightbox = null;
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) cleanup();
  });
  overlay.querySelector('.lb-close').addEventListener('click', cleanup);
  overlay.querySelector('.lb-prev').addEventListener('click', () => stepLightbox(-1));
  overlay.querySelector('.lb-next').addEventListener('click', () => stepLightbox(1));

  currentLightbox = {
    images,
    index,
    render,
    cleanup
  };
}

function stepLightbox(delta) {
  if (!currentLightbox) return;
  const { images } = currentLightbox;
  let idx = currentLightbox.index + delta;
  if (idx < 0) idx = images.length - 1;
  if (idx >= images.length) idx = 0;
  currentLightbox.index = idx;
  currentLightbox.render(idx);
}

function closeLightbox() {
  if (!currentLightbox) return;
  currentLightbox.cleanup();
}

