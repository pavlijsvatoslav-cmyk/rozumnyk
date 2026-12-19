"""Export the authored curriculum to small, static course files for Vite.

The Python application runs only while building the site. The deployed site is
served by Cloudflare Pages and does not need a Flask server.
"""
from __future__ import annotations

import json
import re
import ast
from pathlib import Path

import curriculum
from learning_revision import revise
from grade9_books import apply_grade9_books
from grade9_more import apply_grade9_more
from nush_topics import additional_lessons
from grade6_workshop import GEOGRAPHY, illustrated_lessons


ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "web" / "public" / "data"
SUBJECTS_DIR = PUBLIC / "subjects"
FUNCTION_DATA = ROOT / "functions" / "data"
TUTOR_TOPICS = {
    "algebra": {"Знак різниці як доказ нерівності", "Вершина параболи після перенесення", "Рівноймовірні результати досліду"},
    "geometry": {"Відстань на координатній сітці", "Центр і радіус із рівняння кола", "Площа кругового сектора"},
}


def json_ready(value):
    """Convert the course's Python structures to portable JSON values."""
    if isinstance(value, dict):
        return {
            str(key): json_ready(item)
            for key, item in value.items()
            if str(key).casefold() not in {"answer", "correct_answer", "answer_index", "answer_explanations"}
        }
    if isinstance(value, (list, tuple)):
        return [json_ready(item) for item in value]
    if value is None or isinstance(value, (str, int, float, bool)):
        return value
    return str(value)


def write_json(path: Path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(value, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )


def read_career_content():
    """Read the authored career constants without importing the Flask app."""
    source = (ROOT / "app.py").read_text(encoding="utf-8")
    tree = ast.parse(source)
    names = {
        "CAREER_CATEGORIES", "CAREER_3D_DIRECTIONS",
        "CAREER_QUESTION_PROMPTS", "CAREER_OPTION_BANK", "CAREER_QUESTIONS",
    }
    values = {}
    for node in tree.body:
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id in names:
                    module = ast.Module(body=[node], type_ignores=[])
                    exec(compile(module, str(ROOT / "app.py"), "exec"), {"__builtins__": {"enumerate": enumerate}, **values}, values)
                    break
    missing = names.difference(values)
    if missing:
        raise RuntimeError("Career content is missing: " + ", ".join(sorted(missing)))
    return values


def example_library():
    library = {}
    for slug in ("algebra", "geometry", "physics", "chemistry"):
        path = ROOT / "course_materials" / f"examples_{slug}.json"
        index = library[slug] = {}
        for titles, example in json.loads(path.read_text(encoding="utf-8")):
            if len(example) not in (4, 5) or not all(example):
                raise ValueError(f"Invalid example in {path}: {titles}")
            for title in titles:
                index.setdefault(title, []).append(example)
    return library


def add_examples(slug, lessons, library):
    # Match the curriculum title, never the lesson number or a loose keyword.
    used = {}
    for lesson in lessons:
        title = re.sub(r"^(?:Тема \d+\.|\d+\.\d+|Додаткова тема\.)\s*", "", lesson["title"]).split(" — ")[0]
        examples = library[slug].get(title)
        if not examples:
            continue
        # Alternate the lead example in consecutive theory/practice lessons.
        start = used.get(title, 0) % len(examples)
        used[title] = start + 1
        examples = examples[start:] + examples[:start]
        lesson["worked"] = examples
        lesson["topic_heading"] = title
        # Plain copy for the existing reading cards, printout and offline export.
        question, working, why, result = examples[0][:4]
        if not lesson.get("example", "").startswith(("Розглянь тему «", "Тема: «", "Розглянь ситуацію з теми «")):
            lesson["original_example"] = lesson.get("example")
        plain = " ".join([question, working + ".", why, result])
        lesson["example"] = re.sub(r"\[([^/\]]+)/([^\]]+)\]", r"(\1)/(\2)", plain).replace("√{", "√(").replace("}", ")")


def main_export():
    library = example_library()
    apply_grade9_books(curriculum.GRADES, curriculum.rich_lesson)
    apply_grade9_more(curriculum.GRADES, curriculum.rich_lesson)
    curriculum.add_control_works()

    catalog = {}
    search_index = {}
    answer_bank = {}
    tutor_lessons = {}

    for grade, subjects in sorted(curriculum.GRADES.items()):
        grade_key = str(grade)
        catalog[grade_key] = []
        answer_bank[grade_key] = {}

        if grade == 6 and not any(subject["slug"] == "geography" for subject in subjects):
            subjects = [*subjects, GEOGRAPHY]
        for subject in subjects:
            slug = subject["slug"]
            if grade == 5:
                subject = {**subject, "lessons": [*subject["lessons"], *additional_lessons(slug)]}
            elif grade in (6, 7, 8, 9):
                subject = {**subject, "lessons": [*subject["lessons"], *illustrated_lessons(slug, grade)]}
            subject = {**subject, "lessons": revise(grade, slug, subject["lessons"])}
            if slug in library:
                add_examples(slug, subject["lessons"], library)
            search_index.setdefault(grade_key, {})[slug] = [
                [l["title"], bool(l.get("collection_start"))] for l in subject["lessons"]
            ]
            if grade == 9:
                for index, lesson in enumerate(subject["lessons"]):
                    if lesson["title"] in TUTOR_TOPICS.get(slug, set()):
                        lesson["tutor_enabled"] = True
                        tutor_lessons[f"{grade}:{slug}:{index+1}"] = {
                            "grade": grade, "subject": subject["name"], "title": lesson["title"],
                            "explain": lesson["explain"], "example": lesson["example"],
                            "steps": [p["caption"] for p in lesson.get("illustration", [])],
                        }
            public_subject = json_ready(subject)
            public_subject["quiz_version"] = "review2"
            catalog[grade_key].append({
                "slug": slug,
                "name": subject["name"],
                "icon": subject.get("icon", "📘"),
                "area": subject.get("area", ""),
                "description": subject.get("description", ""),
                "nmt_role": subject.get("nmt_role"),
                "reference_book": subject.get("reference_book"),
                "lesson_count": len(subject.get("lessons", [])),
            })
            write_json(
                SUBJECTS_DIR / grade_key / f"{slug}.json",
                public_subject,
            )

            # Keep only numeric keys in the Worker bundle. The question text
            # and choices are public lesson content and are served separately.
            answer_bank[grade_key][slug] = [
                {
                    "mini": lesson.get("answer"),
                    "control": [
                        question.get("answer")
                        for question in lesson.get("control_work", [])
                    ],
                    **({"explanations": lesson["answer_explanations"]} if lesson.get("answer_explanations") else {}),
                }
                for lesson in subject.get("lessons", [])
            ]

    for year, data in search_index.items():
        write_json(PUBLIC / f"search-{year}.json", data)
    write_json(PUBLIC / "catalog.json", catalog)
    write_json(FUNCTION_DATA / "answers.json", answer_bank)
    if len(tutor_lessons) != 6:
        raise ValueError("Expected six reviewed pilot lessons for the tutor")
    write_json(FUNCTION_DATA / "tutor-lessons.json", tutor_lessons)
    write_json(PUBLIC / "tutor-pilot.json", [{"key": key, **lesson} for key, lesson in tutor_lessons.items()])

    career_content = read_career_content()
    career_data = {
        "categories": career_content["CAREER_CATEGORIES"],
        "directions": career_content["CAREER_3D_DIRECTIONS"],
        "questions": career_content["CAREER_QUESTIONS"],
    }
    write_json(PUBLIC / "careers.json", json_ready(career_data))

    subject_files = list(SUBJECTS_DIR.glob("*/*.json"))
    public_bytes = sum(path.stat().st_size for path in subject_files)
    answers_bytes = (FUNCTION_DATA / "answers.json").stat().st_size
    print(
        f"Exported {sum(len(items) for items in catalog.values())} subjects, "
        f"{sum(item['lesson_count'] for items in catalog.values() for item in items)} lessons; "
        f"{public_bytes:,} bytes of course content; {answers_bytes:,} bytes of private quiz keys."
    )


if __name__ == "__main__":
    main_export()
