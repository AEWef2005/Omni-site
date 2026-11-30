# omnicranediesel.com (Omni Crane & Diesel)

Source for the Omni Crane & Diesel website, [omnicranediesel.com](https://omnicranediesel.com/). Static Firebase Hosting site for crane repair and diesel / semi-truck repair in the Denver metro and Colorado.

This repo was imported from the box folder `/workspace/omni/marketing/site-v5/` on November 30, 2026. That folder is the current live source (`index.html` and other pages match the live site). Earlier local trees (`site/`, `site-v2` through `site-v4`, and `site.bak*`) are backups, not this repo.

## How it deploys

Firebase project and Hosting site: `omni-crane-diesel`. `firebase.json` sets `"public": "."`, so this repo root is what gets deployed.

```bash
# Deploy hosting only, after Eric's explicit yes
firebase deploy --only hosting --project omni-crane-diesel
```

`PLACEHOLDERS.md` is leftover staging notes and is already in the Firebase ignore list, so it is not published. Do not deploy, publish, or change DNS or hosting from a routine import or an unapproved agent run.

## How changes get made

Site edits go through a Cursor Cloud Agent pull request. The agent should work on a new branch, open a pull request, and return the PR link. Do not merge. Eric reviews and merges. Nothing goes live until Eric says so.
