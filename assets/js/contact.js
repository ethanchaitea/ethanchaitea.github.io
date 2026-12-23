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
