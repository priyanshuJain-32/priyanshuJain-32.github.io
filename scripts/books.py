"""Build src/books.json from a Goodreads export.

    python3 scripts/books.py ~/Downloads/goodreads_library_export.csv

Only 'read' and 'currently-reading' books are kept. Private notes are never copied.
Edit THEMES / FEATURED / SERIES below to change grouping.
"""
import csv, json, re, sys, os

THEMES = [
    ("AI, technology & science", ["Infinity Machine", "Breakneck", "Brief History of Time", "Nikola Tesla", "Everything Is Tuberculosis"]),
    ("Shipping, economics & finance", ["The Box", "Investment Valuation", "Financial Intelligence", "Managerial Economics", "Macroeconomics", "SuperFreakonomics", "Crashed", "Principle of Population", "Shock Doctrine"]),
    ("Climate & society", ["Uninhabitable Earth", "Madhouse Effect", "Falter", "Environmental Security"]),
    ("Focus & how to work", ["Deep Work", "Stolen Focus", "Managing Oneself", "How to Win Friends", "Who Moved My Cheese", "12 Rules", "The Secret"]),
    ("Science fiction", ["Space Odyssey", "Odyssey Two", "Last Question", "Foundation", "Three-Body", "Silo", "Ready Player One", "Hitchhiker", "Time Machine", "Fahrenheit", "1984", "Animal Farm", "Frankenstein", "The Humans", "Midnight Library"]),
    ("Classics & literature", ["Crime and Punishment", "Notes from Underground", "Grand Inquisitor", "Tolstoy", "Living Corpse", "Power Of Darkness", "Cause Of It All", "Significance of Science", "Metamorphosis", "Great Gatsby", "Old Man and the Sea", "Kite Runner", "Ghachar", "Alchemist", "Rebecca", "Dracula", "Jekyll", "Harry Potter"]),
    ("Mystery & thrillers", ["Sherlock", "Scandal in Bohemia", "Hollow Man", "Shutter Island", "Woman in the Window", "Deception Point", "Contagion"]),
    ("History", ["First World War", "Stalin", "Greek Mythology"]),
]
FEATURED = ["The Box", "Infinity Machine", "Breakneck", "Deep Work", "Foundation (Foundation", "2001: A Space Odyssey", "Three-Body", "Investment Valuation"]
SERIES = [("Harry Potter", "Harry Potter series", "J.K. Rowling"),
          ("Sherlock Holmes", "Sherlock Holmes stories", "Arthur Conan Doyle"),
          ("Scandal in Bohemia", "Sherlock Holmes stories", "Arthur Conan Doyle"),
          ("(Silo", "Silo trilogy", "Hugh Howey")]


def clean_title(t):
    t = re.sub(r"\s*\([^)]*#\d+\)", "", t)          # drop "(Series, #1)"
    t = re.sub(r"\s*\((The Midnight World|Jack Stapleton[^)]*|Harvard Business Review Classics|World War 2 Biographies)[^)]*\)", "", t)
    t = t.replace("The Living Corpse by Leo Tolstoy.", "The Living Corpse")
    return t.split(":")[0].strip() if len(t) > 48 and ":" in t else t.strip()


MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()


def read_label(d):
    """'2026/12/25' -> 'Dec 2026'; '2019/01/01' (Goodreads default) -> '2019'; blank -> ''."""
    if not d:
        return ""
    y, m, day = (d.split("/") + ["", ""])[:3]
    return y if (m, day) == ("01", "01") else f"{MONTHS[int(m) - 1]} {y}"


def theme_of(title):
    for name, keys in THEMES:
        if any(k.lower() in title.lower() for k in keys):
            return name
    return "Other"


rows = list(csv.DictReader(open(os.path.expanduser(sys.argv[1]), encoding="utf-8")))
books, series = [], {}
for r in rows:
    shelf = r["Exclusive Shelf"]
    if shelf not in ("read", "currently-reading"):
        continue
    raw = r["Title"]
    author = re.sub(r"\s+", " ", r["Author"]).strip()
    s = next((s for s in SERIES if s[0] in raw), None)
    if s and shelf == "read":
        key = s[1]
        series.setdefault(key, {"title": key, "author": s[2], "count": 0, "theme": theme_of(raw), "shelf": "read",
                                "featured": False, "review": "", "year": "", "read": "", "dates": []})
        series[key]["count"] += 1
        if r["Date Read"]:
            series[key]["dates"].append(r["Date Read"])
        continue
    review = re.sub(r"<br\s*/?>", " ", r["My Review"] or "").strip()
    books.append({"title": clean_title(raw), "author": author, "theme": theme_of(raw), "shelf": shelf,
                  "featured": any(f in raw for f in FEATURED), "review": review,
                  "year": (r["Date Read"] or "")[:4], "read": read_label(r["Date Read"]), "count": 1})
for sv in series.values():
    if sv["dates"]:
        ys = sorted(d[:4] for d in sv.pop("dates"))
        sv["read"] = ys[0] if ys[0] == ys[-1] else f"{ys[0]}–{ys[-1]}"
        sv["year"] = ys[-1]
    else:
        sv.pop("dates")
books += list(series.values())
order = {name: i for i, (name, _) in enumerate(THEMES)}
books.sort(key=lambda b: (order.get(b["theme"], 99), b["year"] == "", -int(b["year"] or 0), b["title"]))
out = os.path.join(os.path.dirname(__file__), "..", "src", "books.json")
json.dump({"themes": [t for t, _ in THEMES], "books": books,
           "totalRead": sum(b["count"] for b in books if b["shelf"] == "read")}, open(out, "w"), indent=1, ensure_ascii=False)
print("read:", sum(b["count"] for b in books if b["shelf"] == "read"), "entries:", len(books),
      "other:", [b["title"] for b in books if b["theme"] == "Other"],
      "featured:", [b["title"] for b in books if b["featured"]])
