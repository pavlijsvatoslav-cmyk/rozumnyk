"""Additional, independently startable practice routes for the fifth grade."""
from pathlib import Path
from random import Random

MATERIALS = Path(__file__).resolve().parent / "course_materials" / "5"
PRACTICE = {
    "math": "Склади подібну задачу з іншими числами. Запиши розв’язання та перевір результат.",
    "ukr-mova": "Добери власний мовний приклад. Підкресли частину, яка показує вивчене правило.",
    "ukr-lit": "Знайди схожий прийом у прочитаному українському творі. Запиши короткий уривок і поясни свій вибір.",
    "world-lit": "Добери епізод із прочитаного твору або склади власну сцену. Поясни зв’язок із темою.",
    "english": "Склади власну коротку репліку англійською за зразком. Поясни, у якій ситуації її можна вжити.",
    "science": "Зобрази явище схемою. Підпиши дві важливі деталі й поясни їх за прикладом.",
    "history": "Поясни приклад однокласнику. Назви одну деталь, яку варто перевірити, і джерело, у якому її шукатимеш.",
    "pe": "Поясни партнерові умови вправи чи гри. Назви ознаку, за якою можна помітити вдалу дію.",
    "ethics": "Придумай іншу шкільну ситуацію. Запиши, що міг би сказати її учасник і як це вплинуло б на інших.",
    "health": "Склади власний приклад зі шкільного дня. Назви перший корисний крок і поясни вибір.",
    "technology": "Намалюй зразок або схему роботи. Познач деталь, від якої залежить результат, і поясни її роль.",
    "art": "Задумай власну роботу, у якій можна використати вивчене. Покажи задум коротким ескізом, ритмом або описом.",
    "informatics": "Склади інший приклад із цифрового життя. Запиши, що потрібно на початку та яким має бути результат.",
}


def additional_lessons(slug):
    path = MATERIALS / f"{slug}.txt"
    rows = [tuple(part.strip() for part in line.split("|"))
            for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    if len(rows) != 32 or any(len(row) != 3 or not all(row) for row in rows):
        raise ValueError(f"Check the 32 title, explanation and example entries in {path.name}")
    if len({row[0].casefold() for row in rows}) != len(rows):
        raise ValueError(f"Repeated topic title in {path.name}")

    lessons = []
    for index, (title, explanation, example) in enumerate(rows):
        rng = Random(f"grade5/{slug}/{title}")

        def question(prompt, column):
            alternatives = [row[column] for j, row in enumerate(rows) if j != index]
            options = rng.sample(alternatives, 3)
            answer = rng.randrange(4)
            options.insert(answer, rows[index][column])
            return {"question": prompt, "options": options, "answer": answer}

        concept = question(f"Яке пояснення найточніше стосується теми «{title}»?", 1)
        application = question(f"До якої теми найточніше підходить цей приклад? {example}", 0)
        lessons.append({
            "title": title, "explain": explanation, "example": example,
            "task": PRACTICE[slug], "question": concept["question"],
            "options": concept["options"], "answer": concept["answer"],
            "control_work": [concept, application], "collection_start": index == 0,
        })
    return lessons
