# Recetas de Amama

My mom's recipes, from her handwritten notebooks, at [recetasdeamama.es](https://recetasdeamama.es). "Amama" means grandma in Basque.

She adds and edits recipes in [Pages CMS](https://pagescms.org). Each save commits to `main`, and GitHub Actions builds the site with Hugo, indexes it for search with Pagefind, and deploys it to GitHub Pages.

## Editing recipes

Open [app.pagescms.org](https://app.pagescms.org), pick this repo and edit on `main`. Others can be invited by email from Pages CMS without a GitHub account. Changes go live a minute or two after saving.

## Running locally

You need [Hugo](https://gohugo.io/installation/) 0.156.0 or later, Node.js for the search index, and Python 3 to serve it.

```bash
git clone https://github.com/ichinaski/recetas.git
cd recetas
./scripts/build.sh   # build the site into public/ and index it for search
./scripts/run.sh     # serve it at http://localhost:1313
```

To see it on a phone or tablet on the same Wi-Fi, open `http://<your computer's IP>:1313`.

While editing templates or styles, `hugo server` reloads on every change, but search doesn't work there.

## Layout

- `content/recetas/`: one file per recipe. Fields are TOML front matter, and the notes are the body.
- `.pages.yml`: the Pages CMS editor: fields, labels, options, and where photos are uploaded (`assets/images/`, so Hugo can resize them).
- `layouts/`, `assets/`, `static/`: the site's own theme. Styles are in `assets/css/main.css` and scripts in `assets/js/main.js`. The fonts (Kalam and Lora) are in `static/fonts/` with their licences.
- `hugo.toml`: site settings.
- `.github/workflows/hugo.yaml`: build and deploy.
- `scripts/migrate_from_sheet.py`: one-off import from the old Google Sheet, kept for reference.
