# Ambrose Aruwa Portfolio Project

## Status

Live portfolio:

```text
https://ambrose-aruwa.netlify.app/
```

GitHub repository:

```text
https://github.com/ambbrose/ambrose-portfolio
```

Current state:

- Static portfolio hosted on Netlify from the GitHub `main` branch.
- Content is managed through `data/portfolio.json`.
- Terminal-inspired UI with matrix, amber, cyan, and light themes.
- Profile photo, resume, social preview metadata, favicon, and apple touch icon are included.
- Featured backend case study is live for `WhoseDev / Anoti AI Backend`.

## Local Preview

Start the local server:

```powershell
python -m http.server 5500 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:5500/
```

Stop the server from PowerShell if needed:

```powershell
Get-NetTCPConnection -LocalPort 5500 -ErrorAction SilentlyContinue |
  Select-Object -ExpandProperty OwningProcess -Unique |
  ForEach-Object { Stop-Process -Id $_ }
```

## Update Workflow

1. Edit portfolio content in `data/portfolio.json`.
2. Edit layout in `index.html`, behavior in `script.js`, and styling in `styles.css`.
3. Preview locally with the Python server.
4. Run `node scripts/validate-content.mjs` to check content and local asset paths.
5. Commit and push to GitHub.
6. Netlify checks the content and redeploys from `main` when validation passes.

## Launch Polish Checklist

- [x] Personal content loaded from JSON.
- [x] Resume attached.
- [x] Profile photo added.
- [x] Theme switcher added.
- [x] Social preview image and metadata added.
- [x] Featured backend case study added.
- [x] Add workflow previews and link the Anoti project to its backend case study.
- [x] Search crawler files added.
- [x] Custom 404 page added.
- [x] Static-site security and cache headers added.
- [x] CSS and JavaScript freshness headers added.
- [x] Structured data added.
- [x] Review public resume privacy before sharing widely.
- [ ] Decide whether to replace the public resume with a contact-light version.
- [ ] Add custom domain.
- [ ] Add live links once the demos work for visitors without signing in. See the demo audit below.
- [ ] Add stronger screenshots or media for the top projects.

## Project Link Audit

On 2026-11-29, all four public GitHub repository links returned HTTP 200. The demo URLs listed on those repositories did not load:

| Project | Demo response |
| --- | --- |
| Learning Management System | HTTP 500 |
| Discord-Style Collaboration App | HTTP 404 |
| Reddit-Style Community Platform | HTTP 500 |
| E-commerce Admin and Storefront | HTTP 404 |

Keep the repository links visible and `liveUrl` empty until a demo opens and its main flow works in a signed-out browser. Screenshots are an alternative for projects without a working public demo.

Project cards currently show text workflows because the public repositories did not contain product screenshots. To add a real screenshot, place it in `assets/` and set the project's `image` path and `imageAlt` description in `data/portfolio.json`. The screenshot takes precedence over the text preview.

## Privacy Notes

The public resume PDF currently includes direct contact and profile details:

- Email address.
- Phone number.
- Abuja, Nigeria location.
- GitHub, LinkedIn, X, and project repository links.

This is normal for a job-search resume, but for a public portfolio it is worth deciding whether to keep the phone number public or publish a contact-light version that uses email and profile links only.

## Recommended Next Improvements

- Decide whether the public resume should keep the phone number or use a contact-light version.
- Add a custom domain such as `ambrosearuwa.dev` or `ambrosearuwa.com`.
- Add live/demo links for any deployed projects.
- Add one screenshot or short visual preview for each major project.
- Keep the `WhoseDev / Anoti AI Backend` case study updated with stronger measurable outcomes as they become available.
