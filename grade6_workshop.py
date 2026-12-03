"""Illustrated, independently startable routes for grade six."""
from pathlib import Path
from random import Random

DATA = Path(__file__).resolve().parent / "course_materials" / "6"
GEOGRAPHY = {
    "slug": "geography", "name": "Географія", "icon": "🌍", "area": "Природнича освіта",
    "description": "Читай карти, досліджуй оболонки Землі та пояснюй явища свого краю.",
    "lessons": [],
}
DIAGRAMS = {
    "geography": {0: "equator", 1: "meridian", 2: "coordinates", 3: "scale", 5: "contours", 8: "layers", 11: "frost", 13: "river"},
    "science": {2: "root", 3: "stem", 4: "leaf", 5: "stoma", 11: "food"},
    "physics": {16: "shadow", 22: "circuit"},
    "chemistry": {2: "solid", 3: "liquid", 4: "gas", 10: "settle", 13: "filter"},
    "art": {5: "rails", 6: "sphere", 7: "cast"},
    "geometry": {16: "radius", 17: "diameter"},
}

def illustrated_lessons(slug):
    rows = []
    path = DATA / f"{slug}.txt"
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        title, explain, sequence = (part.strip() for part in line.split("|"))
        panels = [part.strip().split(" ", 1) for part in sequence.split("~")]
        if len(panels) != 3 or any(len(p) != 2 or not all(p) for p in panels):
            raise ValueError(f"Invalid illustration in {path.name}, line {number}")
        rows.append((title, explain, panels))
    if len(rows) != 24 or len({row[0].casefold() for row in rows}) != 24:
        raise ValueError(f"Expected 24 different topics in {path.name}")

    lessons = []
    for index, (title, explain, panels) in enumerate(rows):
        rng = Random(f"workshop6/{slug}/{title}")
        def quiz(prompt, choices):
            answer = choices[index]
            wrong = list(dict.fromkeys(option for option in choices if option != answer))
            options = rng.sample(wrong, 3)
            position = rng.randrange(4)
            options.insert(position, answer)
            return {"question": prompt, "options": options, "answer": position}

        observation = " → ".join(caption for _, caption in panels[:2])
        interpret = quiz(f"Розглянь приклад «{title}». Яке пояснення до нього підходить?",
                         [r[1] for r in rows])
        complete = quiz(f"Продовж приклад за двома підказками. {observation}.",
                        [r[2][-1][1] for r in rows])
        lessons.append({
            "title": title, "explain": explain, "example": panels[-1][1],
            "illustration": [{"mark": mark, "caption": caption} for mark, caption in panels],
            "diagram": DIAGRAMS.get(slug, {}).get(index),
            "task": f"Прикрий останній підпис. Поясни своїми словами, як від «{panels[0][1]}» перейти до «{panels[-1][1]}». Яка деталь середнього малюнка допомогла?",
            "question": interpret["question"], "options": interpret["options"], "answer": interpret["answer"],
            "control_work": [interpret, complete], "collection_start": index == 0,
        })
    return lessons
