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
4. Commit the change.
5. Push to GitHub.
6. Netlify redeploys automatically from `main`.

## Launch Polish Checklist

- [x] Personal content loaded from JSON.
- [x] Resume attached.
- [x] Profile photo added.
- [x] Theme switcher added.
- [x] Social preview image and metadata added.
- [x] Featured backend case study added.
- [x] Search crawler files added.
- [x] Custom 404 page added.
- [x] Static-site security and cache headers added.
- [x] CSS and JavaScript freshness headers added.
- [x] Structured data added.
- [ ] Add custom domain.
- [ ] Add live links for projects that are deployed.
- [ ] Add stronger screenshots or media for the top projects.
- [ ] Review public resume privacy before sharing widely.

## Recommended Next Improvements

- Add a custom domain such as `ambrosearuwa.dev` or `ambrosearuwa.com`.
- Add live/demo links for any deployed projects.
- Add one screenshot or short visual preview for each major project.
- Keep the `WhoseDev / Anoti AI Backend` case study updated with stronger measurable outcomes as they become available.
