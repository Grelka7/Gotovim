"""Build the small offline table from a downloaded USDA SR Legacy CSV archive."""
import csv
import io
import json
from pathlib import Path
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
foods = {}
keys = set()
for line in (root / "tools/foods.txt").read_text(encoding="utf8").splitlines():
    key, fdc, title = line.split(" ", 2)
    if key in keys or fdc in foods or not (key.isascii() and key.isalpha() and key.islower()):
        raise ValueError(f"Duplicate or invalid ingredient: {line}")
    keys.add(key)
    name, _, aliases = title.partition("|")
    foods[fdc] = dict(id=key, name=name, fdc=int(fdc), aliases=aliases.split(), macros=[None]*4)

nutrients = ["1008", "1003", "1004", "1005"]
with zipfile.ZipFile(sys.argv[1]) as archive:
    name = next(n for n in archive.namelist() if n.endswith("/food_nutrient.csv"))
    with io.TextIOWrapper(archive.open(name), encoding="utf8") as source:
        for row in csv.DictReader(source):
            item = foods.get(row["fdc_id"])
            nutrient = row["nutrient_id"]
            if item and nutrient in nutrients:
                item["macros"][nutrients.index(nutrient)] = float(row["amount"])

lines = []
for item in foods.values():
    if None in item["macros"]:
        raise ValueError(item)
    key = item.pop("id")
    lines.append("  " + key + ": " + json.dumps(item, ensure_ascii=False))
(root / "Web/foods.js").write_text("const foods = {\n" + ",\n".join(lines) + "\n};\n", encoding="utf8")
