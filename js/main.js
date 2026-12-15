const PDF_PATH = 'pdf/asalat-fil-quran-hadith.pdf';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// Elements
const readBtn        = document.getElementById('readBtn');
const printBtn       = document.getElementById('printBtn');
const book3d         = document.getElementById('book3d');
const modal          = document.getElementById('readerModal');
const closeBtn       = document.getElementById('closeReader');
const pageInfo       = document.getElementById('pageInfo');
const viewer         = document.getElementById('viewer');
const pagesContainer = document.getElementById('pagesContainer');
const loading        = document.getElementById('loading');
const printArea      = document.getElementById('printArea');
const printOverlay   = document.getElementById('printOverlay');
const printProgress  = document.getElementById('printProgress');

const GAP = 12;   // পাতার মাঝের ফাঁক
const PAD = 10;   // উপরের ফাঁক

let pdfDoc = null;
let totalPages = 0;
let slots = [];           // প্রতিটি পাতার তথ্য
let currentPage = 1;
let readerReady = false;
let observer = null;
let lastWidth = 0;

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

// পাতার প্রস্থ (স্ক্রিন অনুযায়ী)
function getPageWidth() {
  return Math.min(viewer.clientWidth - 20, 900);
}

/* ---------- Reader তৈরি: সব পাতার জায়গা আগে থেকে ঠিক করা ---------- */
async function buildReader() {
  const doc = await loadPdf();
  const width = getPageWidth();
  lastWidth = width;

  if (observer) observer.disconnect();
  pagesContainer.innerHTML = '';
  slots = [];

  let y = PAD;

  for (let i = 1; i <= totalPages; i++) {
    const page = await doc.getPage(i);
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

  // যে পাতা কাছাকাছি আসবে সেটি আঁকা হবে, দূরের পাতা মুছে memory খালি হবে
  observer = new IntersectionObserver(onIntersect, {
    root: viewer,
    rootMargin: '1200px 0px'
  });

  slots.forEach(s => observer.observe(s.wrap));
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
    // আঁকার সময় পাতা দূরে সরে গেলে এখন মুছে ফেলা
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

/* ---------- পাতা নম্বর আপডেট (scroll অনুযায়ী) ---------- */
let scrollTicking = false;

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

/* ---------- Read Online ---------- */
readBtn.addEventListener('click', async () => {
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  if (!readerReady) {
    loading.classList.remove('hidden');
    loading.textContent = 'বই লোড হচ্ছে...';

    try {
      await buildReader();
      readerReady = true;
      loading.classList.add('hidden');
      updateCurrentPage();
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

// স্ক্রিন ঘোরালে বা resize করলে পাতার প্রস্থ বদলাবে, তাই আবার সাজানো
let resizeTimer;
window.addEventListener('resize', () => {
  if (!readerReady || modal.classList.contains('hidden')) return;

  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(async () => {
    if (Math.abs(getPageWidth() - lastWidth) < 30) return;

    const keep = currentPage;
    await buildReader();
    if (slots[keep - 1]) viewer.scrollTop = slots[keep - 1].top;
    updateCurrentPage();
  }, 400);
});

/* ---------- Print ---------- */
printBtn.addEventListener('click', async () => {
  printOverlay.classList.remove('hidden');
  printArea.innerHTML = '';

  try {
    const doc = await loadPdf();

    for (let i = 1; i <= doc.numPages; i++) {
      printProgress.textContent = `${toBn(i)} / ${toBn(doc.numPages)}`;

      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale: 1.5 });

      const c = document.createElement('canvas');
      c.width = vp.width;
      c.height = vp.height;

      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;

      const blob = await new Promise(resolve =>
        c.toBlob(resolve, 'image/jpeg', 0.9)
      );

      const img = new Image();
      img.className = 'print-page';
      img.src = URL.createObjectURL(blob);
      await img.decode();
      printArea.appendChild(img);

      page.cleanup();
    }

    printOverlay.classList.add('hidden');
    window.print();
  } catch (err) {
    console.error(err);
    printOverlay.classList.add('hidden');
    alert('প্রিন্ট করা যাচ্ছে না। বইটি নতুন ট্যাবে খুলে সেখান থেকে প্রিন্ট করুন।');
    window.open(PDF_PATH, '_blank');
  }
});

window.addEventListener('afterprint', () => {
  printArea.querySelectorAll('img').forEach(img => URL.revokeObjectURL(img.src));
  printArea.innerHTML = '';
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