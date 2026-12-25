const preview = document.querySelector('dialog');

// The gallery links still open the matching catalog entries without dialog support.
if (preview && typeof preview.showModal === 'function') {
    for (const link of document.querySelectorAll('.gallery a')) {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            preview.querySelector('img').src = link.querySelector('img').src;
            const title = link.querySelector('.gallery-title').textContent;
            preview.querySelector('h2').textContent = title;
            preview.title = title;
            preview.querySelector('p').textContent = link.dataset.detail;
            const tiles = link.dataset.stack.split(', ').map(tool => {
                const tile = document.createElement('li');
                tile.textContent = tool;
                return tile;
            });
            preview.querySelector('.catalog-tiles').replaceChildren(...tiles);
            preview.querySelector('.underline').href = link.href;
            preview.showModal();
            event.preventDefault();
        });
    }
    async function closePreview() {
        if (!preview.open || preview.classList.contains('dialog-close')) return;
        preview.classList.add('dialog-close');
        const exit = preview.getAnimations().find(animation => animation.animationName === 'preview-out');
        if (exit) await exit.finished.catch(() => {});
        preview.close();
        preview.classList.remove('dialog-close');
    }

    for (const type of ['cancel', 'submit', 'click']) {
        preview.addEventListener(type, event => {
            if (type === 'click' && event.target !== preview) return;
            event.preventDefault();
            closePreview();
        });
    }
    window.addEventListener('pagehide', () => preview.close());
}

const gallery = document.querySelector('.gallery');
const controls = document.querySelector('.gallery-controls');
const cards = gallery.children;
if (cards.length > 1) {
    const [previous, next] = controls.querySelectorAll('button');
    const output = controls.querySelector('output');
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;

    function updateControls() {
        const last = cards.length - 1;
        const index = Math.max(0, Math.min(last, Math.round(gallery.scrollLeft / step())));
        output.textContent = (index + 1) + ' / ' + cards.length;
        previous.disabled = index === 0;
        next.disabled = index === last;
    }

    previous.addEventListener('click', () => gallery.scrollBy(-step(), 0));
    next.addEventListener('click', () => gallery.scrollBy(step(), 0));
    gallery.addEventListener('scroll', updateControls);
    new ResizeObserver(updateControls).observe(gallery);
    controls.hidden = false;
}
