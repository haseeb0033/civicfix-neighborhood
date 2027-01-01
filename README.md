# CivicFix

## Live demo

[Open the live demo](https://haseeb0033.github.io/civicfix-neighborhood/)

Actual browser-local issue tracker. Creating, resolving and deleting a fictional report was verified. The board does not send reports to city services.

A small, privacy-conscious issue tracker for neighborhood maintenance and civic problems. Residents can record a problem, browse and search reports, and update progress as work is done.

## Interface preview

![Illustrative CivicFix desktop interface mockup](assets/civicfix-ui-mockup.svg)

This image is a mockup of the app interface, not a live service. Reports are stored in the visitor's browser and are not shared with other people.

## Why this exists

Small issues such as broken streetlights, overflowing bins, potholes, and damaged sidewalks are easy to lose in group chats. CivicFix gives a volunteer group, block association, or community meeting one simple place to organize them.

## Features

- Create reports with a title, category, location, description, and priority.
- Filter by status and category; search report details.
- Track reports through **Open**, **In progress**, and **Resolved**.
- See counts for all reports and unresolved work.
- Export a JSON backup of the current browser's reports.
- Responsive layout, keyboard-friendly controls, and screen-reader labels.
- No account, server, third-party library, or tracking.

## Run locally

No build step or dependencies are required. Install Git (or download the repository ZIP), a modern browser, and optionally Python 3 for a local static server. Clone or extract the repository and open `index.html` in a modern browser, or run from its root:

```sh
git clone https://github.com/haseeb0033/civicfix-neighborhood.git
cd civicfix-neighborhood
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. On Windows, substitute `py -3` for `python3`. Stop the server with Ctrl+C. Use a clean browser profile or a different local origin to try the sample without modifying existing reports. No account, app installation or API key is needed.

## Use it

1. Fill in the report form and submit an issue.
2. Use search and the status/category filters to find reports.
3. Change a report's status when its progress changes, or remove a duplicate/out-of-scope report.
4. Select **Export backup** periodically to save a JSON copy.

## Expected results: synthetic smoke test

Use the fictional example below; do not submit actual private locations or personal details for a demo.

| Field | Sample input |
| --- | --- |
| What needs fixing? | Streetlight out near Demo Park |
| Category | Lighting |
| Priority | Normal |
| Location | Fictional Demo Park entrance |
| Details | Lamp did not turn on during the test scenario. |

| Step | Expected on a fresh browser |
| --- | --- |
| Open the board | Total reports 0, Needs attention 0, Resolved 0. |
| Add the example report | One Open report; counts 1, 1, 0. |
| Search for `Demo Park` | Only matching reports remain; clear the search to restore the list. |
| Set the report status to Resolved | Counts 1, 0, 1; reload preserves it in the same browser. |
| Export backup | JSON download containing the report, ID, timestamp, status and entered fields; the app does not currently provide a restore/import action. |
| Remove the report | Counts return to 0, 0, 0; the previously exported file remains unchanged. |

These are source-derived expected outcomes for one fictional record, not collected field reports or a completed municipal request. The mockup illustrates layout and uses different example counts.

## Data, privacy, and limitations

Reports are saved in the browser's `localStorage` on the device where they were entered. They are **not uploaded, synced, or shared** with other residents. Clearing browser data or switching browsers/devices can remove or hide reports, so export backups if the records matter. This prototype is not an official municipal reporting channel, emergency service, or substitute for contacting the responsible agency. Do not enter sensitive personal information or precise details that could put someone at risk.

A shared community deployment would need a secure backend, authentication/authorization, moderation and retention policies, backups, and a privacy review. GitHub Pages can host the static interface, but it does not make browser data shared.

## Project structure

- `index.html` — accessible app structure.
- `styles.css` — responsive visual design.
- `app.js` — validation, rendering, local persistence, filtering, and export.
- `favicon.svg` — local browser icon.
- `.github/workflows/pages.yml` — manually triggered GitHub Pages deployment workflow.

## Deploy with GitHub Pages

The repository includes a manually triggered GitHub Pages deployment workflow. Before using it, enable **Pages** in repository settings and select **GitHub Actions** as the deployment source, then run **Deploy static site to GitHub Pages** from the Actions tab. The workflow publishes the repository root. The public demonstration is deployed directly from the main branch root; the workflow is optional. Reports entered in CivicFix stay in each visitor's browser and are not shared by the hosted site.

## Verify manually

- Add an issue with valid details and confirm it appears in the list and counts.
- Try submitting with a missing required field; the browser should prevent submission.
- Search for text in a report and filter by status/category.
- Move a report across statuses, reload, and confirm the status remains.
- Delete a report and export the remaining data.
- Narrow the browser window and navigate the form and controls using only the keyboard.

## License

MIT. See [LICENSE](LICENSE).
