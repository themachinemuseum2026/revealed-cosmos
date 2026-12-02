const dialog = document.querySelector('#sampleModal');
const frame = document.querySelector('#sampleFrame');
const title = document.querySelector('#sampleTitle');
const fullPage = document.querySelector('#openSamplePage');
const pdf = document.querySelector('#mobilePdfLink');
const close = document.querySelector('#closeSample');
let opener;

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
      frame.src = link.getAttribute('href');
      fullPage.href = link.getAttribute('href');
      pdf.href = link.dataset.pdf;
      dialog.showModal();
      close.focus();
    });
  }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    frame.removeAttribute('src');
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
