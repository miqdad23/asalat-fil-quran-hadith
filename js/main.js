const PDF_PATH = 'pdf/asalat-fil-quran-hadith.pdf';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// Elements
const readBtn        = document.getElementById('readBtn');
const hardCopyBtn    = document.getElementById('hardCopyBtn');
const book3d         = document.getElementById('book3d');
const modal          = document.getElementById('readerModal');
const closeBtn       = document.getElementById('closeReader');
const pageInfo       = document.getElementById('pageInfo');
const zoomOutBtn     = document.getElementById('zoomOut');
const zoomInBtn      = document.getElementById('zoomIn');
const zoomLabel      = document.getElementById('zoomLabel');
const viewer         = document.getElementById('viewer');
const pagesContainer = document.getElementById('pagesContainer');
const loading        = document.getElementById('loading');
const commentBtn     = document.getElementById('commentBtn');

// হার্ড কপির WhatsApp তথ্য
const WA_NUMBER  = '8801711584687';
const WA_MESSAGE = 'আসসালামুয়াইকুম, স্যার\nআমি আপনার লিখা\nআসসালাতু ফিল কুরআন ওয়াল হাদিস বইটির হার্ড কপি পেতে চাই';

const GAP = 12;
const PAD = 10;
const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_STEP = 0.25;

let pdfDoc = null;
let totalPages = 0;
let slots = [];
let currentPage = 1;
let readerReady = false;
let observer = null;
let lastWidth = 0;
let zoom = 1;
let buildId = 0;
let resizeTimer = null;
let scrollTicking = false;

// সংখ্যা বাংলায়
function toBn(n) {
  return String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
}

// PDF একবারই load হবে
async function loadPdf() {
  if (!pdfDoc) {
    pdfDoc = await pdfjsLib.getDocument(PDF_PATH).promise;
    totalPages = pdfDoc.numPages;
  }
  return pdfDoc;
}

// স্ক্রিনের প্রস্থ অনুযায়ী পাতার প্রস্থ, তারপর zoom অনুযায়ী
function getPageWidth() {
  const fit = Math.min(viewer.clientWidth - 16, 900);
  return Math.max(200, fit) * zoom;
}

function updateZoomUI() {
  zoomLabel.textContent = toBn(Math.round(zoom * 100)) + '%';
  zoomOutBtn.disabled = zoom <= ZOOM_MIN;
  zoomInBtn.disabled = zoom >= ZOOM_MAX;
}

/* ---------- Reader তৈরি ---------- */
async function buildReader() {
  const myId = ++buildId;
  const doc = await loadPdf();
  if (myId !== buildId) return false;

  const width = getPageWidth();
  lastWidth = width;

  if (observer) observer.disconnect();
  pagesContainer.innerHTML = '';
  slots = [];

  let y = PAD;

  for (let i = 1; i <= totalPages; i++) {
    const page = await doc.getPage(i);
    if (myId !== buildId) return false;

    const base = page.getViewport({ scale: 1 });
    const scale = width / base.width;
    const vp = page.getViewport({ scale });

    const wrap = document.createElement('div');
    wrap.className = 'page-slot';
    wrap.dataset.index = i - 1;
    wrap.style.width = vp.width + 'px';
    wrap.style.height = vp.height + 'px';

    const canvas = document.createElement('canvas');
    wrap.appendChild(canvas);
    pagesContainer.appendChild(wrap);

    slots.push({
      wrap,
      canvas,
      pageNum: i,
      vp,
      top: y,
      rendered: false,
      rendering: false,
      visible: false
    });

    y += vp.height + GAP;
  }

  observer = new IntersectionObserver(onIntersect, {
    root: viewer,
    rootMargin: '1200px 0px'
  });

  slots.forEach(s => observer.observe(s.wrap));
  return true;
}

function onIntersect(entries) {
  entries.forEach(entry => {
    const slot = slots[Number(entry.target.dataset.index)];
    if (!slot) return;

    if (entry.isIntersecting) {
      slot.visible = true;
      renderSlot(slot);
    } else {
      unrenderSlot(slot);
    }
  });
}

async function renderSlot(slot) {
  if (slot.rendered || slot.rendering) return;
  slot.rendering = true;

  try {
    const page = await pdfDoc.getPage(slot.pageNum);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vp = slot.vp;
    const c = slot.canvas;

    c.width  = Math.floor(vp.width * dpr);
    c.height = Math.floor(vp.height * dpr);
    c.style.width  = vp.width + 'px';
    c.style.height = vp.height + 'px';

    await page.render({
      canvasContext: c.getContext('2d'),
      viewport: vp,
      transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null
    }).promise;

    slot.rendered = true;
  } catch (err) {
    console.error(err);
  } finally {
    slot.rendering = false;
    if (!slot.visible) unrenderSlot(slot);
  }
}

function unrenderSlot(slot) {
  slot.visible = false;
  if (slot.rendered && !slot.rendering) {
    slot.canvas.width = 0;
    slot.canvas.height = 0;
    slot.rendered = false;
  }
}

/* ---------- পাতা নম্বর (scroll অনুযায়ী) ---------- */
viewer.addEventListener('scroll', () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    scrollTicking = false;
    updateCurrentPage();
  });
}, { passive: true });

function updateCurrentPage() {
  if (!slots.length) return;

  const y = viewer.scrollTop + viewer.clientHeight / 3;
  let idx = 0;

  for (let i = 0; i < slots.length; i++) {
    if (slots[i].top <= y) idx = i;
    else break;
  }

  currentPage = idx + 1;
  pageInfo.textContent = `${toBn(currentPage)} / ${toBn(totalPages)}`;
}

/* ---------- Zoom ---------- */
async function rebuildKeepPage() {
  const keep = currentPage;
  const ok = await buildReader();
  if (!ok) return;
  if (slots[keep - 1]) viewer.scrollTop = slots[keep - 1].top;
  updateCurrentPage();
}

function setZoom(value) {
  const next = Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value)) * 100) / 100;
  if (next === zoom) return;
  zoom = next;
  updateZoomUI();
  if (readerReady) rebuildKeepPage();
}

zoomInBtn.addEventListener('click', () => setZoom(zoom + ZOOM_STEP));
zoomOutBtn.addEventListener('click', () => setZoom(zoom - ZOOM_STEP));

/* ---------- Read Online ---------- */
readBtn.addEventListener('click', async () => {
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  updateZoomUI();

  if (!readerReady) {
    loading.classList.remove('hidden');
    loading.textContent = 'বই লোড হচ্ছে...';

    try {
      const ok = await buildReader();
      if (ok) {
        readerReady = true;
        loading.classList.add('hidden');
        updateCurrentPage();
      }
    } catch (err) {
      console.error(err);
      loading.textContent =
        'বইটি লোড করা যাচ্ছে না। PDF ফাইলের নাম ও স্থান ঠিক আছে কিনা দেখুন।';
    }
  }
});

function closeModal() {
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

closeBtn.addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
});

// স্ক্রিন ঘোরালে বা resize হলে পাতার প্রস্থ বদলাবে
window.addEventListener('resize', () => {
  if (!readerReady || modal.classList.contains('hidden')) return;

  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (Math.abs(getPageWidth() - lastWidth) < 30) return;
    rebuildKeepPage();
  }, 400);
});

/* ---------- হার্ড কপি (WhatsApp) ---------- */
hardCopyBtn.addEventListener('click', () => {
  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_MESSAGE)}`;
  window.open(url, '_blank');
});

/* ---------- Comment (demo) ---------- */
commentBtn.addEventListener('click', () => {
  alert('মন্তব্য করার সুবিধা শীঘ্রই চালু হবে। ধন্যবাদ।');
});

/* ---------- 3D বইতে ক্লিক করলে reader খুলবে ---------- */
book3d.addEventListener('click', () => {
  readBtn.click();
});

book3d.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    readBtn.click();
  }
});

/* ---------- 3D বই: সামনে এলে ডালা একটু খুলে আবার বন্ধ হবে ---------- */
const bookObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) playBookPeek();
  });
}, { threshold: 0.6 });

function playBookPeek() {
  if (book3d.classList.contains('peek')) return;
  book3d.classList.add('peek');
  setTimeout(() => book3d.classList.remove('peek'), 2500);
}

bookObserver.observe(book3d);

updateZoomUI();