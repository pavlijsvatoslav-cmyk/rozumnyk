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
UPPER_DIAGRAMS = {
    7: {
        "algebra": {22: "linear7"},
        "geometry": {6: "triangle7", 21: "radius", 22: "tangent7"},
        "biology": {1: "plantcell7", 2: "plantcell7", 3: "plantcell7", 4: "leaf", 5: "bacterium7", 6: "division7"},
        "physics": {8: "distance7", 22: "work7"},
    },
    8: {
        "algebra": {11: "inverse8"},
        "geometry": {16: "pythagoras8", 17: "pythagoras13"},
        "physics": {2: "conduction8", 3: "convection8", 17: "series8", 18: "parallel8"},
    },
}

def illustrated_lessons(slug, grade=6):
    rows = []
    path = DATA.parent / str(grade) / f"{slug}.txt"
    if grade in (7, 8) and not path.exists():
        return []
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        title, explain, sequence = (part.strip() for part in line.split("|", 2))
        panels = [part.strip().split(" ", 1) for part in sequence.split("~")]
        if len(panels) != 3 or any(len(p) != 2 or not all(p) for p in panels):
            raise ValueError(f"Invalid illustration in {path.name}, line {number}")
        rows.append((title, explain, panels))
    expected = 20 if grade == 8 else 24
    if len(rows) != expected or len({row[0].casefold() for row in rows}) != expected:
        raise ValueError(f"Expected {expected} different topics in {path.name}")

    lessons = []
    for index, (title, explain, panels) in enumerate(rows):
        rng = Random(f"workshop{grade}/{slug}/{title}")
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
            "diagram": (DIAGRAMS if grade == 6 else UPPER_DIAGRAMS.get(grade, {})).get(slug, {}).get(index),
            "task": f"Прикрий останній підпис. Поясни своїми словами, як від «{panels[0][1]}» перейти до «{panels[-1][1]}». Яка деталь середнього малюнка допомогла?",
            "question": interpret["question"], "options": interpret["options"], "answer": interpret["answer"],
            "control_work": [interpret, complete], "collection_start": index == 0,
        })
    return lessons
