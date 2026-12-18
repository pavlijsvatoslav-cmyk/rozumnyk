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
    9: {
        "algebra": {5: "interval9", 10: "parabola9", 12: "inequality9", 13: "area9", 14: "arithmetic9", 19: "median9"},
        "geometry": {0: "distance9", 2: "circle9", 5: "vector9", 10: "cosine9", 16: "sector9", 17: "mirror9", 19: "similar9"},
        "chemistry": {0: "hydrate9", 1: "water9", 4: "solubility9", 5: "fraction9", 6: "dilution9", 10: "ions9", 15: "methane9", 17: "soap9", 19: "protein9"},
    },
}

def illustrated_lessons(slug, grade=6):
    rows = []
    path = DATA.parent / str(grade) / f"{slug}.txt"
    if grade in (7, 8, 9) and not path.exists():
        return []
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        title, explain, sequence = (part.strip() for part in line.split("|", 2))
        panels = [part.strip().split(" ", 1) for part in sequence.split("~")]
        if len(panels) != 3 or any(len(p) != 2 or not all(p) for p in panels):
            raise ValueError(f"Invalid illustration in {path.name}, line {number}")
        rows.append((title, explain, panels))
    expected = 20 if grade in (8, 9) else 24
    if len(rows) != expected or len({row[0].casefold() for row in rows}) != expected:
        raise ValueError(f"Expected {expected} different topics in {path.name}")

    assessments = {}
    if grade == 9:
        for line in path.with_suffix(".quiz.txt").read_text(encoding="utf-8").splitlines():
            title, prompt, choices, explanation = line.split("|", 3)
            options = choices.split("~")
            if title in assessments or len(set(options)) != 4 or not explanation.strip():
                raise ValueError(f"Invalid assessment: {title}")
            assessments[title] = (prompt, options, explanation)
        if set(assessments) != {row[0] for row in rows}:
            raise ValueError(f"Assessment titles do not match {path.name}")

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
        review = []
        task = f"Прикрий останній підпис. Поясни своїми словами, як від «{panels[0][1]}» перейти до «{panels[-1][1]}». Яка деталь середнього малюнка допомогла?"
        if grade == 9:
            prompt, original, explanation = assessments[title]
            options = list(original)
            rng.shuffle(options)
            complete = {"question": prompt, "options": options, "answer": options.index(original[0])}
            review = [explain, explanation]
            task = prompt + " Запиши відповідь і поясни кожен крок. Перевір її у другому запитанні тесту."
        lessons.append({
            "title": title, "explain": explain, "example": panels[-1][1],
            "illustration": [{"mark": mark, "caption": caption} for mark, caption in panels],
            "diagram": (DIAGRAMS if grade == 6 else UPPER_DIAGRAMS.get(grade, {})).get(slug, {}).get(index),
            "task": task,
            "question": interpret["question"], "options": interpret["options"], "answer": interpret["answer"],
            "control_work": [interpret, complete], "collection_start": index == 0,
            "answer_explanations": review,
        })
    return lessons
