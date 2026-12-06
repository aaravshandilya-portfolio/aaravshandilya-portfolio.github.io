# Aarav Shandilya · Research portfolio

## Run locally

Use Python 3.12. From the directory containing app.py:

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
streamlit run app.py
```

On Windows, activate with `.venv\Scripts\activate`. Open the local URL printed by Streamlit. Add `?section=research` for a direct research link.

## Streamlit Community Cloud

Upload the contents of this folder to a GitHub repository, including .streamlit/config.toml. In Streamlit Community Cloud, choose Create app, select that repository and branch, enter app.py as the main file, select Python 3.12 in advanced settings, and deploy. When using a subdirectory, include that directory in the entry-point path. No tokens or secrets are needed.

## Edit and preview

- content.json contains the research chapters, project records, biography and contact information. The performance array is reserved for evaluation records and intentionally has no public rendering path.
- assets.json maps optional assets to local paths. An empty or missing path hides the portrait or résumé. The wordmark falls back to Georgia, then the browser serif.
- frontend/site.html is the semantic shell. frontend/site.js mounts the interface, frontend/style.css controls the layout, and frontend/games.js contains the games.
- Run `python bundle.py` to regenerate portfolio-preview.html, a standalone offline copy of the same component. Streamlit reads the source directly and needs no Node build.
- Restart Streamlit after edits to clear its resource cache. The three games run inside the component. Only the runner has a clock. It pauses when its tab becomes hidden.
- Streamlit's v2 component API accepts HTML, CSS, and a JavaScript renderer. The renderer handles interactions within its component root without sending moves to Python. See https://docs.streamlit.io/develop/api-reference/custom-components/st.components.v2.component

## Asset and content checklist

- Portrait: the original portfolio's public/images/profile/aarav-headshot.webp. Contact email comes from src/data/profile.js and src/data/socials.js.
- Wordmark: bundled Cinzel variable font from google/fonts, licensed under SIL OFL 1.1. See static/Cinzel-LICENSE.txt. The favicon renders AS with the same font.
- The existing public résumé uses role titles and dates outside the supplied brief, includes a phone number, and has an unfinished text marker. The download stays hidden until a current public PDF is added to static/ and configured in assets.json.
- The older profile includes a class year and test scores. Those details are omitted. The supplied brief governs research relationships and wording.
- The Oxford repository's default README covers Minigraph-Cactus. The portfolio describes the later PGGB experiment separately. No all-instance equivalence claim is made.
- Keep platinum metrics private until outcome definitions, cohort, split and evaluation procedure are confirmed. Keep supply chain performance figures private until the benchmark is documented.
- Optional additions: a genuine presentation photo with a caption, or a screenshot from one of the four software projects. Institution names are rendered as text. No missing gallery is displayed.
- The etched portrait frame is an ornamental drawing. Genome Runner uses original abstract game graphics.
