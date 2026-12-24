(() => {
    const canvas = document.querySelector('.dots');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const hero = document.querySelector('.hero');
    const titleElement = document.querySelector('.hero-tagline, .heading');
    const end = hero || titleElement.nextElementSibling;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, active: false };
    const spacing = 24;
    const radius = 100;
    const maxPush = 20;
    let dots = [];
    let frame = 0;
    let lastTime = 0;
    let visible = true;

    function schedule() {
        if (visible && !frame) frame = requestAnimationFrame(draw);
    }

    function layout() {
        const bounds = canvas.getBoundingClientRect();
        // Measure the actual subpage title instead of its full-width heading box.
        const target = hero ? titleElement : document.createRange();
        if (!hero) target.selectNodeContents(titleElement);
        const title = target.getBoundingClientRect();
        const width = bounds.width;
        const edge = end.getBoundingClientRect();
        const height = (hero ? edge.bottom : edge.top) - bounds.top;
        const scale = Math.min(devicePixelRatio, 2);
        canvas.style.height = height + 'px';
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        ctx.scale(scale, scale);
        ctx.fillStyle = getComputedStyle(canvas).getPropertyValue('--g-300').trim();

        // Leave a soft clearing around the copy, including wrapped mobile text.
        const left = title.left - bounds.left;
        const right = left + Math.min(title.width, 390);
        const top = title.top - bounds.top;
        const bottom = (hero ? hero.querySelector('.hero-cta').getBoundingClientRect().bottom : title.bottom) - bounds.top;
        const clearance = hero ? 105 : 36;
        dots = [];
        for (let y = 12; y < height; y += spacing) {
            for (let x = (width % spacing) / 2; x < width; x += spacing) {
                const distance = Math.hypot(Math.max(left - x, x - right, 0),
                    Math.max(top - y, y - bottom, 0));
                const opacity = 0.50 * Math.min(1, distance / clearance);
                if (opacity) dots.push({ x, y, opacity, dx: 0, dy: 0 });
            }
        }
        schedule();
    }

    function draw(time) {
        frame = 0;
        const dt = Math.min(50, time - lastTime);
        lastTime = time;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let moving = false;
        for (const dot of dots) {
            const x = dot.x - pointer.x;
            const y = dot.y - pointer.y;
            const d2 = x * x + y * y;
            const near = pointer.active && d2 < radius * radius;
            if (near || dot.dx || dot.dy) {
                // Equal distances produce equal radial displacement.
                const distance = Math.sqrt(d2);
                const push = near ? maxPush * (1 - distance / radius) ** 2 : 0;
                // At the exact center, keep the original rightward push.
                const scale = distance ? push / distance : 0;
                const targetX = distance ? x * scale : push;
                const targetY = y * scale;
                const ease = reduced.matches ? 1 : 1 - Math.exp(-dt / (near ? 50 : 150));
                dot.dx += (targetX - dot.dx) * ease;
                dot.dy += (targetY - dot.dy) * ease;
                if (Math.abs(targetX - dot.dx) + Math.abs(targetY - dot.dy) > 0.05) {
                    moving = true;
                } else {
                    dot.dx = targetX;
                    dot.dy = targetY;
                }
            }
            ctx.globalAlpha = dot.opacity;
            ctx.beginPath();
            ctx.arc(dot.x + dot.dx, dot.y + dot.dy, 1, 0, Math.PI * 2);
            ctx.fill();
        }
        if (moving) schedule();
    }

    function reset() {
        pointer.active = false;
        schedule();
    }

    window.addEventListener('pointermove', event => {
        if (!visible || reduced.matches || event.pointerType === 'touch') return;
        pointer.active = true;
        pointer.x = event.pageX;
        pointer.y = event.pageY;
        schedule();
    });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('scroll', () => { if (pointer.active) reset(); }, { passive: true });
    reduced.addEventListener('change', reset);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        reset();
    }).observe(canvas);
    const resize = new ResizeObserver(layout);
    if (hero) resize.observe(hero);
    resize.observe(document.querySelector('.header'));
    resize.observe(titleElement);
    document.fonts.ready.then(layout);
})();
