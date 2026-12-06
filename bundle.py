"""Load the same local component for Streamlit and the offline preview."""
import base64
import json
import mimetypes
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FRONT = ROOT / "frontend"


def load_bundle():
    assets = {}
    for name, path in json.loads((ROOT / "assets.json").read_text()).items():
        file = ROOT / path if path else None
        if file and file.is_file():
            mime = mimetypes.guess_type(file)[0] or "application/octet-stream"
            assets[name] = f"data:{mime};base64," + base64.b64encode(file.read_bytes()).decode()
    data = {"assets": assets, "content": json.loads((ROOT / "content.json").read_text())}
    js = (FRONT / "games.js").read_text() + "\n" + (FRONT / "site.js").read_text()
    return (FRONT / "site.html").read_text(), (FRONT / "style.css").read_text(), js, data


if __name__ == "__main__":
    html, css, js, data = load_bundle()
    payload = json.dumps(data).replace("<", "\\u003c")
    output = ('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" '
              'content="width=device-width,initial-scale=1"><title>Aarav Shandilya | Research</title>'
              '<style>body{margin:0;background:#171d16}' + css + '</style>' + html +
              '<script type="module">' + js + '\nmount({parentElement:document,data:' + payload + '});</script></html>')
    (ROOT / "portfolio-preview.html").write_text(output)
