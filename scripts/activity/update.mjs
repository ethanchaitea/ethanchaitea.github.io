import { readFileSync, writeFileSync } from 'node:fs';

const output = new URL('../../assets/activity.json', import.meta.url);
const activity = JSON.parse(readFileSync(output));
const travel = JSON.parse(readFileSync(new URL('travel.json', import.meta.url)));
activity.travel = travel.destination ? [travel.destination, travel.month].filter(Boolean).join(' · ') : null;

async function latestCommit() {
    // Unauthenticated search deliberately limits results to public repositories.
    const response = await fetch('https://api.github.com/search/commits?q=author:ethanchaitea&sort=committer-date&order=desc&per_page=1',
        { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error();
    const { items: [item] } = await response.json();
    const date = new Date(item.commit.committer.date).toISOString();
    if (!/^[a-f0-9]{40}$/.test(item.sha)) throw new Error();
    return { hash: item.sha.slice(0, 7), date };
}

try {
    activity.github = await latestCommit();
} catch {
    console.warn('GitHub search unavailable. Keeping previous commit.');
}
writeFileSync(output, JSON.stringify(activity, null, 2) + '\n');
