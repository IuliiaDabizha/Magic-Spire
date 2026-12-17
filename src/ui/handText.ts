// Cards in hand show their whole rules text: give up picture height first, then type size.
// The type never drops below a readable size; hover or press and hold enlarges a card.
const MIN_HAND_FONT = 9;
export function fitHandText() {
  document.querySelectorAll<HTMLElement>('.hand-shelf-zone .vintage-card').forEach(card => {
    const art = card.querySelector<HTMLElement>('.vintage-art-window');
    const box = card.querySelector<HTMLElement>('.vintage-card-textbox');
    const text = card.querySelector<HTMLElement>('.vintage-card-description');
    if (!art || !box || !text || !box.clientHeight) return;
    art.style.height = '';
    text.style.fontSize = '';
    text.classList.remove('clamped');
    text.style.webkitLineClamp = '';
    const cut = () => box.scrollHeight > box.clientHeight + 1 || text.scrollHeight > text.clientHeight + 1;
    for (let height = art.offsetHeight - 4; height >= 26 && cut(); height -= 4) art.style.height = `${height}px`;
    for (let size = parseFloat(getComputedStyle(text).fontSize) - 0.5; size >= MIN_HAND_FONT && cut(); size -= 0.5) text.style.fontSize = `${size}px`;
    // Rather than lose words, give up the rest of the picture
    for (let height = art.offsetHeight - 4; height >= 0 && cut(); height -= 4) art.style.height = `${height}px`;
    // The very longest texts on the very smallest screens get one more step
    for (let size = MIN_HAND_FONT - 0.5; size >= 8 && cut(); size -= 0.5) text.style.fontSize = `${size}px`;
    if (cut()) {
      text.classList.add('clamped');
      const line = parseFloat(getComputedStyle(text).lineHeight);
      let lines = Math.max(1, Math.floor(text.clientHeight / line));
      do text.style.webkitLineClamp = String(lines); while (cut() && --lines > 0);
    }
  });
}
// Runs whenever the hand changes size (window resized, hand reopened, screen rotated)
const handObserver = new ResizeObserver(() => requestAnimationFrame(fitHandText));
document.querySelectorAll('.hand-shelf-zone').forEach(zone => handObserver.observe(zone));
document.fonts.ready.then(fitHandText);

// Touch screens have no hover: press and hold a card to read it
let peekTimer = 0;
let peeked = false;
const stopPeek = () => window.clearTimeout(peekTimer);
document.addEventListener('pointerdown', event => {
  peeked = false;
  const card = (event.target as HTMLElement).closest<HTMLElement>('.vintage-card');
  if (event.pointerType === 'mouse' || !card || card.closest('.card-peek')) return;
  peekTimer = window.setTimeout(() => {
    peeked = true;
    const overlay = document.createElement('div');
    overlay.className = 'card-peek';
    const copy = card.cloneNode(true) as HTMLElement;
    copy.querySelectorAll<HTMLElement>('[style]').forEach(el => el.removeAttribute('style'));
    overlay.appendChild(copy);
    overlay.addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);
  }, 450);
});
for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, stopPeek);
document.addEventListener('scroll', stopPeek, true);
// The press that opened the preview must not also play the card
document.addEventListener('click', event => {
  if (!peeked) return;
  peeked = false;
  event.stopPropagation();
  event.preventDefault();
}, true);
document.addEventListener('contextmenu', event => {
  if ((event.target as HTMLElement).closest('.vintage-card, .card-peek') && matchMedia('(hover: none)').matches) event.preventDefault();
});

// A mouse wheel scrolls the relic row sideways
document.addEventListener('wheel', event => {
  const row = (event.target as HTMLElement).closest<HTMLElement>('#active-passives-list');
  if (row) row.scrollLeft += event.deltaY;
}, { passive: true });

