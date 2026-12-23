const ticker = document.querySelector('.mini-ticker');
const activity = ticker.querySelector('.activity');
const track = ticker.querySelector('.ticker-window');

function elapsed(date) {
    const seconds = Math.max(0, (Date.now() - Date.parse(date)) / 1000);
    for (const [size, unit] of [[86400, 'd'], [3600, 'h'], [60, 'm']]) {
        if (seconds >= size) return Math.floor(seconds / size) + unit + ' ago';
    }
    return 'just now';
}

function showActivity({ github, travel }) {
    function item(...parts) {
        const line = document.createElement('p');
        line.append(...parts);
        activity.append(line);
    }
    if (github) {
        const hash = document.createElement('code');
        hash.textContent = github.hash;
        item('Committed ', hash, ' · ', elapsed(github.date));
    }
    if (travel) item('Last visited ', travel);
    if (!activity.childElementCount) return;

    ticker.hidden = false;
    ticker.classList.add('animated');
    startTicker();
}

function startTicker() {
    const strip = track.querySelector('.ticker-strip');
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const hover = matchMedia('(hover: hover)');
    let width = 0;
    let offset = 0;
    let progress = 1;
    let target = 1;
    let previous;
    let frame;

    // All copies share one offset. Hover changes speed without seeking the strip.
    function draw(now) {
        const delta = Math.min(now - (previous ?? now), 64);
        previous = now;
        const direction = target ? 1 : -1;
        progress = Math.max(0, Math.min(1, progress + direction * delta / 300));
        const speed = 28 * progress * progress * (3 - 2 * progress);
        offset = (offset + speed * delta / 1000) % width;
        strip.style.transform = 'translateX(' + -offset + 'px)';
        if (progress || target) {
            frame = requestAnimationFrame(draw);
        } else {
            frame = previous = undefined;
        }
    }

    function updateMotion() {
        target = hover.matches && ticker.matches(':hover') ? 0 : 1;
        if (motion.matches && width && frame === undefined && (target || progress)) {
            frame = requestAnimationFrame(draw);
        }
    }

    function fillTrack() {
        if (!motion.matches) {
            cancelAnimationFrame(frame);
            frame = previous = undefined;
            strip.style.transform = '';
            strip.replaceChildren(activity);
            return;
        }
        width = activity.getBoundingClientRect().width;
        if (!width) return;
        const count = Math.ceil(track.clientWidth / width) + 1;
        while (strip.childElementCount > count) strip.lastElementChild.remove();
        while (strip.childElementCount < count) {
            const repeat = activity.cloneNode(true);
            repeat.setAttribute('aria-hidden', 'true');
            strip.append(repeat);
        }
        offset %= width;
        strip.style.transform = 'translateX(' + -offset + 'px)';
        updateMotion();
    }

    ticker.addEventListener('mouseenter', updateMotion);
    ticker.addEventListener('mouseleave', updateMotion);
    hover.addEventListener('change', updateMotion);
    motion.addEventListener('change', fillTrack);
    const observer = new ResizeObserver(fillTrack);
    observer.observe(track);
    observer.observe(activity);
}

fetch('assets/activity.json').then(response => response.json()).then(showActivity)
    .catch(() => console.warn('Activity feed unavailable.'));

const clock = ticker.querySelector('#local-time');
const pacific = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
});
function updateTime() {
    clock.textContent = pacific.format(new Date());
}
updateTime();
setInterval(updateTime, 10000);

const copy = document.querySelector('#copy-email');
const email = document.querySelector('#email');
const feedback = document.querySelector('#copy-feedback');
let reset;
copy.hidden = false;
copy.addEventListener('click', async () => {
    clearTimeout(reset);
    copy.classList.remove('copied');
    feedback.textContent = '';
    try {
        await navigator.clipboard.writeText(email.textContent);
        copy.classList.add('copied');
        feedback.textContent = 'Copied to clipboard';
    } catch {
        window.getSelection().selectAllChildren(email);
        feedback.textContent = 'Copy manually.';
    }
    reset = setTimeout(() => {
        copy.classList.remove('copied');
        feedback.textContent = '';
    }, 2000);
});

const form = document.querySelector('.contact-form');
function draftUrl(fields) {
    const subject = 'Portfolio inquiry from ' + fields.get('name').trim();
    const body = [fields.get('message'), '', fields.get('name'), fields.get('email')].join('\r\n');
    return form.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}
form.addEventListener('submit', event => {
    event.preventDefault();
    location.href = draftUrl(new FormData(form));
});
