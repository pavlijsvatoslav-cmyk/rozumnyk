"""Review question choices before emitting the public lessons and private answer keys."""
import unicodedata
import json
import re
from pathlib import Path
from random import Random

UNITS = json.loads((Path(__file__).parent / "course_materials" / "interactive.json").read_text(encoding="utf-8"))
INDEX = {(v["subject"], v["title"]): key for key, v in UNITS.items()}


def teach(grade, slug, lesson, phase):
    topic = re.sub(r"^(?:Тема \d+\.|\d+\.\d+)\s*", "", lesson["title"]).split(" — ")[0]
    key = INDEX.get((slug, topic))
    if not key or grade < 8 or phase >= 4:
        return
    unit = UNITS[key]
    focus, example, task, solution = unit["cases"][phase]
    lesson.update(interactive=key, topic_heading=topic, focus=focus)
    # Keep the four previously authored grammar lessons, including their diagrams.
    if not lesson.get("diagram"):
        lesson.update(explain=unit["intro"], example=example, task=task, solution=solution,
                      rule=unit["intro"], study_guide=[], curiosity="")
    questions, feedback = [], []
    bank = unit["questions"]
    rng = Random(f"{grade}-{key}-{phase}")
    for offset in range(6):
        question, right, other, last, note = bank[(offset + phase*2) % len(bank)]
        options = [right, other, last]
        rng.shuffle(options)
        questions.append(dict(question=question, options=options, answer=options.index(right)))
        feedback.append(note)
    lesson.update(control_work=questions, answer_explanations=feedback)


def canonical(value):
    return " ".join(unicodedata.normalize("NFC", str(value)).split())

def clean_questions(lesson):
    questions, reasons, seen = [], [], set()
    notes = lesson.get("answer_explanations") or []
    for index, q in enumerate(lesson["control_work"]):
        original = [canonical(x) for x in q["options"]]
        right = original[q["answer"]]
        choices = list(dict.fromkeys(x for x in original if x))
        title = canonical(q["question"])
        if not right or not title or len(choices) < 2 or title in seen:
            continue
        seen.add(title)
        questions.append({**q, "question": title, "options": choices, "answer": choices.index(right)})
        reasons.append(notes[index] if index < len(notes) else None)
    assert len(questions) >= 2, lesson["title"]
    lesson["control_work"] = questions
    lesson["answer_explanations"] = reasons if any(reasons) else []

EXAMPLES = [
    ("Зійшло сонце, і парк прокинувся.", "сонце зійшло", "парк прокинувся", "Дві граматичні основи утворюють дві частини складного речення. Сполучник «і» поєднує рівноправні повідомлення.", "Знайди дві основи в реченні «Ріка шумить, і очерет хитається».", "Ріка шумить і очерет хитається. Між частинами перед «і» поставлено кому."),
    ("Коли почався дощ, ми повернулися.", "дощ почався", "ми повернулися", "Почни з головної частини «ми повернулися». Постав питання «коли?». Перша частина відповідає на нього й залежить від головної.", "Перестав частини речення так, щоб «ми» було першим словом.", "Ми повернулися, коли почався дощ. Залежна частина залишилася відповіддю на питання «коли?»."),
    ("Небо потемніло, вітер посилився.", "небо потемніло", "вітер посилився", "Сполучника немає. Дві події перелічено з паузою, на письмі між частинами ставимо кому.", "З’єднай ці частини за допомогою сполучника «і».", "Небо потемніло, і вітер посилився. Обидві основи збереглися."),
    ("Оля читає, а Тарас малює.", "Оля читає", "Тарас малює", "Порівняй з «Оля читає і малює». Там обидві дії виконує одна людина, тому це просте речення з однорідними присудками. У прикладі кожна частина має свою основу.", "Визнач, чи складне речення «Кіт потягнувся і заснув».", "Просте. Обидва присудки «потягнувся» та «заснув» мають спільний підмет «кіт».")
]
QUIZ = [
    ("У якому реченні дві граматичні основи?", ["Листя пожовкло й опало.", "Листя опало, і стежка спорожніла.", "На стежці жовте листя."], 1, "Листя опало, стежка спорожніла. Кожна пара утворює окрему основу."),
    ("Вибери речення без сполучника між частинами.", ["Зима минула, потепліло.", "Сніг тане, бо тепло.", "Дме вітер, і гілки гнуться."], 0, "У першому реченні частини поєднуються інтонацією."),
    ("Де потрібна кома перед «і»?", ["Птах злетів і зник.", "Ми читали і писали.", "Сонце сіло і засвітилися зорі."], 2, "Сонце сіло, і засвітилися зорі. Є дві окремі основи."),
    ("Що пояснює частина «бо надворі холодно» в реченні «Я вдягнув куртку, бо надворі холодно»?", ["Місце", "Причину", "Час"], 1, "Запитай «чому я вдягнув куртку?». У відповіді названо причину."),
    ("Знайди просте речення з однорідними присудками.", ["Діти сміялися й танцювали.", "Море шумить, чайки кружляють.", "Я пишу, а ти читаєш."], 0, "До одного підмета «діти» належать два присудки.")
]

CHECKS = [
    [("Чим поєднані частини прикладу про парк?", ["Сполучником «і»", "Прийменником", "Лише паузою"],0,"Між двома основами бачимо кому та сполучник «і»."),
     ("Яка основа другої частини?", ["Сонце зійшло","Парк прокинувся","Прокинувся і зійшло"],1,"Підмет «парк» і присудок «прокинувся» разом утворюють основу.")],
    [("Яке питання ставимо до «коли почався дощ»?", ["Коли?","Чому?","Де?"],0,"Залежна частина називає час повернення."),
     ("Яка частина головна у прикладі про дощ?", ["Коли почався дощ","Коли почався","Ми повернулися"],2,"Від «ми повернулися» ставимо питання до іншої частини.")],
    [("Який зв’язок у прикладі про небо й вітер?", ["Підрядний","Безсполучниковий","Сурядний сполучниковий"],1,"У прикладі між двома повідомленнями немає сполучника."),
     ("Що змінилося після додавання «і» перед словом «вітер»?", ["Зник підмет","Зникла друга основа","З’явився сполучник"],2,"Обидві граматичні основи залишилися на місці.")],
    [("Скільки підметів у реченні «Оля читає і малює»?", ["Один","Два","Жодного"],0,"Оля виконує обидві дії."),
     ("Де є протиставлення між двома частинами?", ["Оля співає й танцює.","Оля співає, а Тарас мовчить.","Оля співає в хорі."],1,"Сполучник «а» зіставляє дії різних осіб.")]
]

def revise(grade, slug, lessons):
    revised = []
    for i, original in enumerate(lessons):
        lesson = dict(original)
        if grade == 11 and slug == "ukr-mova" and i < 4 and "Складне речення" in lesson["title"]:
            example, first, second, explain, task, solution = EXAMPLES[i]
            questions = CHECKS[i] + (QUIZ[i:]+QUIZ[:i])[:3]
            lesson.update(example=example, explain=explain, task=task, solution=solution,
                          diagram=[first,second], study_guide=["Знайди, про кого або про що сказано в кожній частині.", "Виділи граматичні основи.", "Перевір зв’язок між частинами та розділові знаки."],
                          control_work=[dict(question=q,options=o,answer=a) for q,o,a,_ in questions],
                          answer_explanations=[why for *_,why in questions],curiosity="")
        if grade == 5 and slug=="ukr-mova" and i==0:
            lesson.update(diagram=["Марта просить","Данило відповідає"],example="Марта каже «Даниле, позич мені, будь ласка, олівець». Данило відповідає «Тримай!». Мета першої репліки — попросити про допомогу.",solution="«Олено, підкажи, будь ласка, номер вправи». Є адресат, ввічливе прохання і зрозуміла мета.")
        teach(grade, slug, lesson, i)
        clean_questions(lesson)
        revised.append(lesson)
    return revised
