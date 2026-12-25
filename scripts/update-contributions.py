"""Refresh the portfolio charts and captions in place with Python 3.9+."""
import argparse
from calendar import monthrange
from collections import Counter
import json
from datetime import date, timedelta
from pathlib import Path
import re
import subprocess
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
CHARTS = ROOT / "assets/charts"
SNAPSHOT = ROOT / "scripts/internship-hub.json"


def window_start(end):
    # Include today and exclude the same date last year, clamping Feb 29 to Feb 28.
    year = end.year - 1
    day = min(end.day, monthrange(year, end.month)[1])
    return date(year, end.month, day) + timedelta(days=1)


END = date.today()
START = window_start(END)


def github_days(html, year):
    counts = dict(re.findall(r'for="(contribution-day-component-[^"]+)"[^>]*>(No|[\d,]+) contributions? on', html))
    cells = re.findall(r'data-date="([\d-]+)" id="(contribution-day-component-[^"]+)"', html)
    days = {date.fromisoformat(day): int(counts[key].replace(',', '')) if counts[key] != 'No' else 0
            for day, key in cells if day.startswith(str(year))}
    expected = min(END, date(year, 12, 31)) - date(year, 1, 1)
    if len(days) < expected.days + 1:
        raise ValueError(f'Incomplete GitHub history for {year}')
    return days


def commits(repo):
    dates = subprocess.check_output(['git', '-C', str(repo), 'log', '--format=%as'], text=True)
    return [(date.fromisoformat(day), 1) for day in dates.splitlines()]


def heatmap(days):
    colors = ['#eee', '#CCC', '#888', '#555', '#111']
    height = 180
    total = sum(n for d,n in days.items() if START <= d <= END)
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 {height}" width="840" height="{height}" font-family="Inter,sans-serif" font-size="11" fill="#555">',
             f'<title>{total} GitHub contributions since {START:%B %d, %Y}</title>',
             '<style>@import url("https://rsms.me/inter/inter.css");</style>',
             f'<text x="0" y="13" fill="#111">{total} contributions · {START:%b %d, %Y} – {END:%b %d, %Y}</text>',
             '<text x="697" y="13">Less</text><text x="809" y="13">More</text>']
    for i,color in enumerate(colors):
        parts.append(f'<rect x="{727+i*15}" y="3" width="12" height="12" rx="2" fill="{color}"/>')
    offset = (START.weekday()+1)%7
    weeks = ((END-START).days+offset)//7+1
    pitch = 840 / weeks
    size = round(pitch - 3, 2)
    next_month = (START.replace(day=28) + timedelta(days=4)).replace(day=1)
    first_span = ((next_month - START).days + offset) // 7 * pitch
    for j in range((END-START).days+1):
        day = START + timedelta(days=j)
        week,row = divmod(j+offset,7)
        x, y = week * pitch, 47 + row * pitch
        if day == START or day.day == 1:
            if (day == START and (day.month != 12 or first_span >= 30)) or (day.month == 1 and day.day == 1):
                parts.append(f'<text x="{min(x, 810):.2f}" y="38" fill="#111">{day.year}</text>')

            if x <= 818 and (day != START or first_span >= 24):
                parts.append(f'<text x="{x:.2f}" y="172" font-size="10">{day:%b}</text>')
        n = days[day]
        color = colors[sum(n>=level for level in (1,3,6,10))]
        parts.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{size}" height="{size}" rx="2" fill="{color}"><title>{day} · {n}</title></rect>')
    parts.append('</svg>')
    (CHARTS/'contributions.svg').write_text('\n'.join(parts),encoding='utf-8')


def weekly_counts(days):
    days = [(d,n) for d,n in days if d <= END]
    start = min((d for d,n in days),default=END)
    monday = start - timedelta(days=start.weekday())
    bins = [0]*((END-monday).days//7+1)
    for day,count in days:
        bins[(day-monday).days//7] += count
    return start, bins


def render_plot(name, days):
    start, bins = weekly_counts(days)
    width, height = 360,82
    peak = max(bins)
    desc = f'{sum(bins):,} total'
    fmt = '%b %d, %Y' if start.year != END.year else '%b %d'
    date_range = f'{start:{fmt}} → {END:{fmt}}'.replace(' 0', ' ')
    label = f'commits/week · {date_range}' if peak else 'commits/week · awaiting first commit'
    dates = f'{start:%b %d, %Y} – {END:%b %d, %Y}' if peak else 'Awaiting first commit'
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}">',
             f'<title>commits · {desc} · {dates}</title>']
    base = 70
    if peak:
        for y in (14,42):
            parts.append(f'<path d="M10 {y}H350" stroke="#bbb" stroke-dasharray="1 4"/>')
    parts.append(f'<path d="M10 {base}H350" stroke="#bbb"/>')
    if peak:
        # Horizontal tangents keep the curve within each pair of weekly values.
        step = (width-20)/max(1,len(bins)-1)
        values = [base-56*n/peak for n in bins]
        line = f'M10 {values[0]:.2f}'
        for i,y in enumerate(values[1:],1):
            mid = 10+(i-.5)*step
            line += f' C{mid:.2f} {values[i-1]:.2f} {mid:.2f} {y:.2f} {10+i*step:.2f} {y:.2f}'
        if len(values) == 1:
            parts.append(f'<circle cx="180" cy="{values[0]:.2f}" r="2" fill="#888"/>')
        else:
            parts.append(f'<path d="{line} V{base} H10 Z" fill="#eee"/>')
            parts.append(f'<path d="{line}" fill="none" stroke="#888" stroke-width="1" vector-effect="non-scaling-stroke"/>')
    parts.append('</svg>')
    (CHARTS/f'{name}.svg').write_text('\n'.join(parts),encoding='utf-8')
    print(name, sum(bins), peak)
    return label, desc


def update_captions(captions):
    # HTML captions inherit the site's Inter font even when SVGs load as images.
    catalog = ROOT / 'catalog.html'
    markup = catalog.read_text(encoding='utf-8')
    for name, (label, desc) in captions.items():
        caption = f'<figcaption><div>{label}</div><div>{desc}</div></figcaption>'
        pattern = rf'<figcaption>.*?</figcaption>(?=\s*<img src="assets/charts/{re.escape(name)}\.svg")'
        markup, changed = re.subn(pattern, caption, markup)
        if changed != 1:
            raise ValueError(f'Missing or duplicate plot caption for {name}')
    catalog.write_text(markup, encoding='utf-8')


def build(offline=False, intern_repo=None):
    # GitHub runners cannot access a local-only repository. Save counts only.
    if intern_repo:
        if not (intern_repo / '.git').exists():
            raise ValueError(f'Not a Git working tree: {intern_repo}')
        counts = Counter(d.isoformat() for d, _ in commits(intern_repo))
        SNAPSHOT.write_text(json.dumps(counts, indent=4, sort_keys=True) + '\n')
    else:
        counts = json.loads(SNAPSHOT.read_text())

    projects = {
        'portfolio-activity': commits(ROOT),
        'internship-hub-activity': [(date.fromisoformat(d), n) for d, n in counts.items()],
        'launcher-activity': [],
    }
    update_captions({name: render_plot(name, days) for name, days in projects.items()})

    if not offline:
        history = {}
        for year in range(START.year, END.year + 1):
            url = f'https://github.com/users/ethanchaitea/contributions?from={year}-01-01&to={year}-12-31'
            with urlopen(url, timeout=30) as response:
                history.update(github_days(response.read().decode(), year))
        heatmap(history)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true', help='Reuse the last available GitHub heatmap')
    parser.add_argument('--intern-repo', type=Path, help='Refresh the daily counts from Intern Universe')
    args = parser.parse_args()
    build(args.offline, args.intern_repo)
