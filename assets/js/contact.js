const copy = document.querySelector('.copy-email');
const email = document.querySelector('.email');
const feedback = document.querySelector('.copy-feedback');
let feedbackTimer;

function resetFeedback() {
    copy.classList.remove('copied');
    feedback.textContent = '';
}

copy.hidden = false;
copy.addEventListener('click', async () => {
    clearTimeout(feedbackTimer);
    resetFeedback();
    try {
        await navigator.clipboard.writeText(email.textContent);
        copy.classList.add('copied');
        feedback.textContent = 'Copied to clipboard';
    } catch {
        window.getSelection().selectAllChildren(email);
        feedback.textContent = 'Copy manually.';
    }
    feedbackTimer = setTimeout(resetFeedback, 2000);
});

const form = document.querySelector('.contact-form');
form.querySelector('button').ariaDescribedByElements = [form.querySelector('.send-hint')];

function draftUrl(fields) {
    const subject = 'Portfolio inquiry from ' + fields.get('name').trim();
    const body = [fields.get('message'), '', fields.get('name'), fields.get('email')].join('\r\n');
    return form.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}
form.addEventListener('submit', event => {
    event.preventDefault();
    location.href = draftUrl(new FormData(form));
});
