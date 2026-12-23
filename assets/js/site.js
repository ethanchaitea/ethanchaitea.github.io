const preview = document.querySelector('#preview');

// The gallery links still open the matching catalog entries without dialog support.
if (preview && typeof preview.showModal === 'function') {
    for (const link of document.querySelectorAll('.catalog-gallery a')) {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            preview.querySelector('img').src = link.querySelector('img').src;
            preview.querySelector('h2').textContent = link.querySelector('.catalog-caption').textContent;
            preview.querySelector('p').textContent = link.dataset.detail;
            preview.querySelector('h3').textContent = link.dataset.stackLabel;
            const tiles = link.dataset.stack.split(', ').map(tool => {
                const tile = document.createElement('li');
                tile.textContent = tool;
                return tile;
            });
            preview.querySelector('.catalog-tiles').replaceChildren(...tiles);
            preview.querySelector('.click').href = link.href;
            preview.showModal();
            event.preventDefault();
        });
    }
    preview.addEventListener('click', event => {
        if (event.target === preview) preview.close();
    });
    window.addEventListener('pagehide', () => preview.close());
}

const gallery = document.querySelector('.catalog-gallery');
const controls = document.querySelector('.catalog-gallery-controls');
const [previous, next] = controls.querySelectorAll('button');
const cards = gallery.children;
const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
function updateControls() {
    const index = Math.max(0, Math.min(cards.length - 1, Math.round(gallery.scrollLeft / step())));
    controls.querySelector('output').textContent = (index + 1) + ' / ' + cards.length;
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
}
function move(direction) {
    gallery.scrollBy({
        left: direction * step(),
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
}
previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
gallery.addEventListener('scroll', updateControls, { passive: true });
window.addEventListener('resize', updateControls);
controls.hidden = false;
updateControls();
