const clock = document.querySelector('#local-time');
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
