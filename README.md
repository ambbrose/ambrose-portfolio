# Ambrose Aruwa Portfolio

Terminal-inspired static portfolio powered by `data/portfolio.json`.

See the [project tracker](PROJECT.md) for the live URL, launch checklist, and next improvements.

## Run Locally

```powershell
python -m http.server 5500 --bind 127.0.0.1
```

Then open:

```text
http://127.0.0.1:5500
```

## Update Content

Edit:

```text
data/portfolio.json
```

Run `node scripts/validate-content.mjs` before pushing to check the JSON, link formats, and local asset paths. Netlify runs the same check before publishing. The Python preview server does not need Node.

The HTML includes a minimal contact fallback for visitors who cannot load the JSON. When changing your name, email, or public profile links, update the fallback and structured metadata in `index.html` as well.

The site is static and can be deployed on Netlify, GitHub Pages, Cloudflare Pages, or Vercel.
