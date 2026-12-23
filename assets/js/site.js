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
