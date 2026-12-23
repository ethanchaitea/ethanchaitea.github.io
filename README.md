# ethanchai.dev

The four HTML pages live at the root. Use Python 3.9+ and a full Git checkout.

- `assets/css/styles.css` contains font faces, shared rules, page sections and animations.
- `assets/js/` holds the gallery, background and contact scripts.
- `assets/fonts/`, `assets/icons/` and `assets/projects/` contain the original assets.
- `assets/charts/` contains the SVGs displayed by the pages.
- `scripts/update-contributions.py` refreshes the chart SVGs and Catalog captions in place.

## Preview

Run `python3 -m http.server 8080 --bind 127.0.0.1` from the repository root and open http://127.0.0.1:8080/.

## Activity updates

- **Local commits** leave the source files alone. To refresh the local charts manually, run `python3 scripts/update-contributions.py`. Add `--offline` to keep the existing Me heatmap. Review any resulting SVG and caption changes before committing.
- **Pushes to main** and **daily runs at 12:17 UTC** build from the full checkout and publish a Pages artifact. Select GitHub Actions under Settings → Pages → Build and deployment → Source. Use Actions → Refresh activity and publish portfolio → Run workflow on main for a manual build.
- **Me** uses GitHub's public contribution calendar. Each online build includes today in Pacific time on CI and drops days through the date 18 months earlier. The total covers only visible days. GitHub may take time to report new activity. If the feed is unavailable or incomplete the online build fails before deployment. Check the Actions log and rerun it.
- **Portfolio** counts Git commits by author date, grouped by Monday-starting weeks. Daily bot commits count toward the portfolio plot on the next refresh. They do not count toward your personal GitHub contributions.
- **Intern Universe** uses daily counts from a local repository. After new commits there, run `python3 scripts/update-contributions.py --intern-repo ~/Desktop/intern_universe --offline` and include the changed `scripts/internship-hub.json` in the next portfolio commit. The snapshot contains only dates and counts.
- **Windows Game Launcher** has no commit history yet. Connect a repository or daily counts when development starts.

The scheduled run commits changed chart SVGs and Catalog captions to main as github-actions[bot]. The branch must allow the workflow to push. Push and manual runs refresh the published site without creating extra commits. Pull from main before starting local work to pick up the latest charts.

Every run packages the four root HTML pages, CNAME and assets directly into the Pages archive. Scripts and repository metadata stay out of the deployment.

## Contact ticker

The Pages workflow runs `node scripts/activity/update.mjs` on pushes, daily and on manual builds. The scheduled run also saves `assets/activity.json`. Preview over HTTP so the browser can fetch the JSON. Edit `scripts/activity/travel.json` to change the trip or clear the destination to hide it.

GitHub search finds the latest indexed public commit authored by ethanchaitea, ordered by committer date. Only its short hash and timestamp are saved. Search indexing may lag behind a push.
