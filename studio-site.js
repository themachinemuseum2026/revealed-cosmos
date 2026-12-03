const dialog = document.querySelector('#sampleModal');
const frame = document.querySelector('#sampleFrame');
const title = document.querySelector('#sampleTitle');
const fullPage = document.querySelector('#openSamplePage');
const pdf = document.querySelector('#mobilePdfLink');
const close = document.querySelector('#closeSample');
const sampleStatus = document.querySelector('#sampleStatus');
const sampleReader = document.querySelector('#sampleReader');
let opener;
let sampleRequest;

function setSampleLoading(isLoading) {
  dialog.dataset.loading = String(isLoading);
  sampleReader.setAttribute('aria-busy', String(isLoading));
}

async function loadSample(url, request) {
  try {
    const response = await fetch(url, { mode: 'same-origin', signal: request.signal });
    if (!response.ok) throw new Error('Case unavailable');
    const html = await response.text();
    if (request.signal.aborted) return;
    const documentSource = new DOMParser().parseFromString(html, 'text/html');
    documentSource.querySelectorAll('script').forEach(script => script.remove());
    const sample = documentSource.querySelector('main.document');
    if (!sample) throw new Error('Case text missing');
    frame.srcdoc = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<link rel="stylesheet" href="studio-samples.css"></head><body>' +
      sample.outerHTML + '</body></html>';
  } catch {
    if (request.signal.aborted) return;
    setSampleLoading(false);
    sampleStatus.textContent = 'Preview unavailable. Open the full page or PDF below.';
  }
}

if (typeof dialog.showModal === 'function') {
  for (const link of document.querySelectorAll('#work [data-pdf]')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const name = link.closest('article').querySelector('h3').textContent;
      title.textContent = name;
      frame.title = name;
      fullPage.href = link.href;
      pdf.href = link.dataset.pdf;
      setSampleLoading(true);
      sampleStatus.textContent = 'Loading sample...';
      sampleStatus.hidden = false;
      dialog.showModal();
      close.focus();
      sampleRequest = new AbortController();
      loadSample(link.href, sampleRequest);
    });
  }
  frame.addEventListener('load', () => {
    if (!dialog.open || dialog.dataset.loading !== 'true' ||
        !frame.hasAttribute('srcdoc') || !frame.contentDocument?.querySelector('main.document')) return;
    setSampleLoading(false);
    sampleStatus.hidden = true;
    frame.hidden = false;
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    sampleRequest?.abort();
    setSampleLoading(false);
    frame.hidden = true;
    frame.removeAttribute('srcdoc');
    sampleStatus.hidden = true;
    pdf.removeAttribute('href');
    fullPage.removeAttribute('href');
    opener?.focus();
    opener = null;
  });
}

const copy = document.querySelector('#copyEmail');
const email = document.querySelector('#studioEmail');
const status = document.querySelector('#copyStatus');

copy.hidden = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    status.textContent = 'Email address copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Email selected. Use your device’s copy command.';
  }
});
