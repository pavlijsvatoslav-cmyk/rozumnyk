import React,{useLayoutEffect,useEffect,useState} from 'react';

const courses=`Українська мова|Ukrainian|Learn how words, sentences and punctuation work in Ukrainian.
Українська література|Ukrainian literature|Explore Ukrainian stories, poetry, characters and ideas.
Зарубіжна література|World literature|Read stories from different cultures and compare their characters.
Іноземна мова (англійська)|English|Build vocabulary and practise reading, grammar and conversation.
Математика|Mathematics|Explore numbers, shapes and patterns and solve everyday problems.
Пізнаємо природу|Discovering nature|Observe the natural world and explain what you see.
Історія та громадянська освіта|History and citizenship|Read historical sources and discover how communities work.
Інформатика|Computer science|Explore algorithms, digital tools and information.
Технології|Technology|Plan projects, choose materials and create useful objects.
Мистецтво|Art|Discover how colour, sound and composition tell stories.
Здоров’я, безпека та добробут|Health, safety and wellbeing|Explore everyday choices, wellbeing and personal safety.
Етика й добросусідство|Ethics and community|Practise empathy, cooperation and respectful communication.
Фізична культура|Physical education|Learn about movement, teamwork and different sports.
Алгебра · блок математики|Algebra · maths module|Work with equations, expressions and graphs.
Геометрія · блок математики|Geometry · maths module|Investigate angles, shapes, areas and distances.
Фізика навколо нас|Physics around us|Use simple models to explain motion, forces and energy.
Хімія навколо нас|Chemistry around us|Discover the properties of everyday substances.
Географія|Geography|Explore maps, landscapes, climates and how people live.
Англійська мова|English|Practise vocabulary, grammar, reading and communication.
Алгебра|Algebra|Explore functions, expressions, equations and patterns.
Геометрія|Geometry|Investigate shapes, logical arguments and spatial relationships.
Біологія|Biology|Explore living things, from cells to ecosystems.
Фізика|Physics|Use models and calculations to understand natural phenomena.
Хімія|Chemistry|Learn how substances are structured and how they change.
Історія України|History of Ukraine|Follow events in Ukrainian history and interpret primary sources.
Всесвітня історія|World history|Compare societies, historical periods and turning points.
Громадянська освіта|Civic education|Learn about rights, responsibilities and civic participation.
Підприємництво та фінансова грамотність|Entrepreneurship and financial literacy|Explore budgeting, planning and economic decisions.
Правознавство|Law|Discover legal concepts, rights and responsibilities.
Захист України|Defence of Ukraine|Explore civic responsibility, resilience and safety.`.split('\n').map(s=>s.split('|'));
const phrases=new Map(`Зелений двір|Green courtyard
Маршрут велосипедом|Bike route
Словник омонімів|Dictionary of homonyms
Записати відповідь|Write an answer
Моя відповідь|My answer
Перенести відповіді в проєкт|Turn answers into a project
Створити проєкт за кроками|Create a project from the steps
Порожній проєкт|Blank project
Очистити записи|Clear answers
Напрям завдання дня|Daily practice topic
Обчислення|Calculations
Обчислення, мова й географія|Calculations, language and geography
Діафрагма|Iris
Розгортання згори|Unfold from above
Діагональна завіса|Diagonal wipe
По дузі|Arc
Призма у 3D|3D prism
Позначай виконані кроки. Відповіді зберігаються в цій вкладці до її закриття. Не вказуй імен, адрес або контактів.|Check off completed steps. Answers stay in this tab until it closes. Do not include names, addresses or contact information.
Три розділи з місії вже тут. Переглянь відповіді, додай псевдонім і збережи чернетку. Роботу ще не опубліковано.|Your three sections are here. Review your answers, add a pen name and save the draft. Nothing has been published.
Розібраний приклад|Worked example
Розв’язання|Solution
Ще один приклад з уроку|Another example from this lesson
Ще три досліди ↓|Three more experiments ↓
Предмет досліду|Science subject
Вибір досліду|Choose an experiment
Маятник|Pendulum
Заломлення світла|Refraction
Газ під поршнем|Gas and piston
Атом та йон|Atoms and ions
Фотосинтез|Photosynthesis
Ланцюг живлення|Food chain
Як змінити ритм маятника?|What changes a pendulum’s rhythm?
Чому олівець у воді здається зігнутим?|Why does a pencil in water look bent?
Чому стислий газ сильніше тисне на стінки?|Why does gas pressure rise during compression?
Що змінюється, коли атом стає йоном?|What changes when an atom becomes an ion?
Чи завжди більше світла означає швидший фотосинтез?|Does more light always speed up photosynthesis?
Скільки енергії дістанеться жабі?|How much energy reaches the frog?
Запам’ятати результат|Record result
Оновити зразок|Update reference
Спочатку|Reset
Що відбувається?|What’s happening?
Спробуй самостійно|Try it yourself
Перевірити умови|Check settings
Докладніше англійською ↗|Further reading ↗
✓ Вийшло! Умови виконано.|✓ You did it! Both settings are correct.
Було|Before
Стало|After
Зміна|Change
Повернути умови|Restore settings
Довжина нитки|String length
Прискорення вільного падіння|Gravitational acceleration
Земля · 9,81 м/с²|Earth · 9.81 m/s²
Місяць · 1,62 м/с²|Moon · 1.62 m/s²
Марс · 3,71 м/с²|Mars · 3.71 m/s²
Час повного коливання|Period
за цикл|per cycle
На Землі добери довжину для періоду близько 1 с.|On Earth, find the length for a period of about 1 second.
Почни з 1 м і скороти нитку вчетверо.|Start at 1 m and divide the length by four.
Невеликий кут відхилення, без тертя. У формулу підставляємо довжину в метрах.|A small swing without friction. Use metres for the length in this formula.
Кут падіння|Angle of incidence
Кут заломлення|Angle of refraction
Друге середовище|Second medium
Повітря|Air
Вода|Water
Скло|Glass
Алмаз|Diamond
Вода · 1,33|Water · 1.33
Скло · 1,50|Glass · 1.50
Алмаз · 2,42|Diamond · 2.42
Вибери скло й отримай кут заломлення 30° з точністю до 0,5°.|Choose glass and obtain a refraction angle within 0.5° of 30°.
Вибери скло та спробуй кут падіння між 47° і 50°.|Choose glass and try an angle of incidence between 47° and 50°.
Перше середовище — повітря з n ≈ 1. Кути відлічуємо від пунктирного перпендикуляра. Відбитий промінь не показано.|Light starts in air with n ≈ 1. Measure the angles from the dashed normal. The diagram omits the reflected ray.
Об’єм|Volume
Температура|Temperature
Тиск|Pressure
За температури 300 К отримай тиск близько 250 кПа.|At 300 K, reach a pressure of about 250 kPa.
Залиш температуру 300 К і зменш початковий об’єм удвічі.|Keep the temperature at 300 K and halve the initial volume.
1 моль ідеального газу. Рух умовних частинок показано схематично. Кельвін — одиниця абсолютної температури.|One mole of ideal gas. The dots illustrate particle motion. The kelvin is a unit of absolute temperature.
Хімічний елемент|Chemical element
Стан частинки|Particle type
Нейтральний атом|Neutral atom
Йон|Ion
Кількість електронів|Number of electrons
Заряд в одиницях e = Nₚ − Nₑ|Charge in units of e = Nₚ − Nₑ
Утвори від’ємний йон із 10 електронами та зарядом −1.|Make a negative ion with 10 electrons and a charge of −1.
Потрібне ядро з 9 протонами. Спробуй Флуор.|You need a nucleus with 9 protons. Try fluorine.
Кола позначають електронні оболонки. Крапки показують розподіл електронів, а не їхні справжні траєкторії.|Circles represent electron shells. The dots show how electrons are distributed. Their motion is schematic.
Доступність світла|Light availability
Доступність CO₂|CO₂ availability
Умовний темп фотосинтезу|Modelled photosynthesis rate
Модель мінімуму двох ресурсів|Two limiting resources
Встанови 90 % світла й отримай темп 60 %.|Set the light to 90% and reach a rate of 60%.
Зроби вуглекислий газ обмежувальним ресурсом.|Make carbon dioxide the limiting factor.
Навчальна аналогія за достатньої кількості води й сталої температури. Відсотки показують доступність ресурсів у моделі, а не склад повітря чи вимірювання живої рослини.|This analogy assumes enough water and a constant temperature. Percentages describe resource availability in the model. They do not represent air composition or plant measurements.
Енергія в біомасі трави|Energy in grass biomass
Передача на кожному кроці|Transfer at each step
Енергія третього рівня|Energy at level three
E₃ = E₁ × (частка передачі)²|E₃ = E₁ × (transfer fraction)²
Трава|Grass
Коник|Grasshopper
Жаба|Frog
кДж|kJ
Залиш 10 000 кДж у трави й збільш енергію жаб до 400 кДж.|Keep the grass at 10,000 kJ and increase energy at the frog level to 400 kJ.
Частка діє двічі. Збільш її з 10 % удвічі.|The fraction applies twice. Double it from 10%.
Модель трьох трофічних рівнів за той самий час на тій самій ділянці. У природі частки передачі на різних етапах відрізняються.|Three trophic levels in one area over the same period. In nature, transfer efficiency varies from step to step.
Рух, площа й розчини|Motion, area and solutions
Анімація розділу|Section animation
Анімація слайда|Slide animation
Анімація запитання|Question animation
Повторити ефект|Replay effect
Швидкість ефекту|Effect speed
Швидко · 0,45 с|Fast · 0.45 s
Звичайно · 0,8 с|Normal · 0.8 s
Повільно · 1,4 с|Slow · 1.4 s
Без ефекту|No effect
Плавна поява|Fade in
Підйом|Rise
Наближення|Zoom
Поворот у 3D|3D turn
Зліва направо|Slide in
У фокусі|Focus
Нахил у 3D|3D tilt
Розкриття|Reveal
Гортання|Page turn
З глибини|Depth
Пружний крок|Bounce
Застосувати ефект до всіх|Apply effect to all
Прибрати ефекти з усіх|Remove all effects
Пошук тем|Topic search
Очистити пошук|Clear search
Де шукати|Search scope
Усі класи (5–11)|Grades 5–11
Для пошуку тем введи щонайменше дві літери.|Type at least two letters to search topics.
Введи назву теми чи предмета. Пошук охопить усі класи.|Enter a topic or subject to search all grades.
Без інтернету пошук охоплює лише збережені предмети.|Offline search only covers saved subjects.
Не вдалося завантажити теми для класів|Could not load topics for grades
Спробувати ще раз|Retry
Знайдено тем ·|Matching topics ·
Фільтр за предметом|Filter by subject
Фільтр за класом|Filter by grade
Доступність тем|Topic availability
Усі теми|All topics
Можна почати|Ready to start
Пройдені|Completed
Закриті|Locked
Скинути фільтри|Reset filters
Усі класи|All grades
За цими фільтрами тем немає.|No topics match these filters.
Збігів не знайдено.|No matches found.
Спробуй коротший запит.|Try a shorter search.
Шукати в усіх класах →|Search all grades →
Закрито · до карти тем →|Locked · View map →
Дроби|Fractions
Складне речення|Complex sentences
Енергія|Energy
Клітина|Cells
✓ Повторити →|✓ Review →
Відкрити урок →|Open lesson →
Пройди першу тему|Complete your first topic
Дай всі правильні відповіді в одному тесті|Get every answer right on one quiz
Пройди теми з трьох предметів|Complete topics in three subjects
Пройди 10 тем|Complete 10 topics
Пройди 25 тем|Complete 25 topics
Пройди 50 тем|Complete 50 topics
Моє портфоліо|My portfolio
Моє портфоліо й сертифікати →|My portfolio and certificates →
Виставка робіт|Exhibition
Вибір спільноти|Community picks
Вибір спільноти →|Community picks →
МАЙСТЕРНЯ ЗНАНЬ|KNOWLEDGE WORKSHOP
Завантажуємо роботи…|Loading projects…
Щоб обрати свої опубліковані роботи,|To select your published work,
увійди в Майстерню →|sign in to the workshop →
Виставка потребує з’єднання. Не вдалося завантажити роботи.|An internet connection is required to load the exhibition.
Повторити|Try again
Без оцінок|No ratings
Текст|Text
Тест|Quiz
Презентація|Presentation
Проєкт|Project
Добірка опублікованих матеріалів. Відкрий назву роботи, щоб переглянути її повністю.|A selection of published work. Choose a title to see the full project.
До 12 робіт із найвищою середньою оцінкою читачів. За однакових оцінок вище буде робота з більшою кількістю голосів.|Up to 12 top-rated projects. Ties are ranked by number of votes.
Бібліотека →|Library →
Створити свою виставку →|Create an exhibition →
У цій добірці вже немає доступних робіт.|These projects are no longer available.
Тут з’являться опубліковані роботи, які отримають перші оцінки.|Published projects will appear here after their first ratings.
Деякі роботи вже недоступні.|Some projects are no longer available.
Роботи на виставці|Exhibits
Формат роботи|Project format
Усі формати|All formats
Посилання скопійовано.|Link copied.
Виділи й скопіюй посилання вручну.|Select the link and copy it manually.
Моя виставка|My exhibition
Моя виставка ↓|My exhibition ↓
Тут з’являться твої роботи після публікації в Майстерні.|Your projects will appear here after publication in the workshop.
Створити матеріал →|Create a project →
Обери до 8 опублікованих робіт з усіх класів. Збережи посилання, щоб відкрити цю добірку знову.|Select up to eight published projects across all grades. Save the link to revisit your collection.
Порядок показу ·|Exhibition order ·
За посиланням видно лише відкриті роботи та їхніх авторів. Поступ, сертифікати й нотатки залишаються приватними.|Only published projects and their authors appear in the shared exhibition. Your progress, certificates and notes stay private.
Посилання на виставку|Exhibition link
Копіювати посилання|Copy link
Переглянути ↗|Preview ↗
Перший крок|First step
Пройдено першу тему|Complete your first topic
Точно в ціль|Right on target
Усі відповіді в одному тесті правильні|Get every answer right on one quiz
Широкий кругозір|Broad horizons
Пройдено теми з трьох предметів|Complete topics in three subjects
Нові вершини|New heights
Пройдено 10 тем|Complete 10 topics
Сила практики|Practice pays off
Пройдено 25 тем|Complete 25 topics
Зірка знань|Learning star
Пройдено 50 тем|Complete 50 topics
Неповне посилання на виставку|Incomplete exhibition link
КЛАС · НА ЦЬОМУ ПРИСТРОЇ|· ON THIS DEVICE
Пройдено тем|Topics completed
Предметів|Subjects
Відзнак|Awards
Мій сертифікат|My certificate
Обрати предмет|Choose a subject
Мої відзнаки|My awards
Мій поступ →|My progress →
Відкрити сертифікат →|View certificate →
Пройди тест наприкінці першої теми, щоб отримати свій перший сертифікат.|Pass a lesson quiz to earn your first certificate.
Пам’ятна відзнака за поступ у цьому браузері. Вона не є офіційним документом.|A Ukrainian keepsake based on progress in this browser. It is not an official qualification.
Ім’я або псевдонім (необов’язково)|Name or nickname (optional)
Тільки для цієї копії|For this copy only
Завантажити PNG|Download PNG
Друк або PDF|Print or save PDF
Не вдалося завантажити зображення. Спробуй зберегти PDF через друк.|Download failed. Try saving as PDF using Print.
Теми й приклади →|Topics and examples →
Мова, мовлення і спілкування|Language, speech and communication
Художній твір і його автор|A literary work and its author
Книжка і читацька пригода|Books and reading adventures
Будова слова й словотвір|Word structure and formation
Народна пісня й календарні звичаї|Folk songs and seasonal traditions
Міфи народів світу|Myths from around the world
Повторення: частини мови й орфографія|Review of parts of speech and spelling
Фольклорні жанри й культурна пам’ять|Folklore genres and cultural memory
Літератури світу й культурний контекст|World literature and cultural context
Тема 1. Словосполучення й синтаксис: повторення — поняття й ознаки: поняття, ознаки та мовна будова|Lesson 1. Phrases and syntax — key features and structure
Тема 1. Історична пісня: подія й герой — поняття й ознаки: зміст, образи й художні деталі|Lesson 1. Historical songs — events, heroes and imagery
Тема 1. Міф і легенда в культурах світу — поняття й ознаки: жанрові ознаки й культурний контекст|Lesson 1. Myths and legends — genres across cultures
Тема 1. Складне речення: будова й засоби зв’язку — поняття й ознаки: поняття, ознаки та мовна будова|Lesson 1. Multi-clause sentences — structure and connectors
Тема 1. Література й моральний вибір людини — поняття й ознаки: зміст, образи й художні деталі|Lesson 1. Moral choices in literature — themes and imagery
Тема 1. Література доби Відродження — поняття й ознаки: жанрові ознаки й культурний контекст|Lesson 1. Renaissance literature — genres and cultural context
01.1 Словосполучення й синтаксис: повторення — Поняття й умови|01.1 Phrases and syntax — a review of key concepts
01.1 Історична пісня: подія й герой — Поняття й умови|01.1 Historical songs — events and heroes
01.1 Міф і легенда в культурах світу — Поняття й умови|01.1 Myths and legends across cultures
01.1 Складне речення: будова й засоби зв’язку — Поняття й умови|01.1 Multi-clause sentences — structure and connectors
01.1 Література й моральний вибір людини — Поняття й умови|01.1 Literature and moral choices
01.1 Література доби Відродження — Поняття й умови|01.1 Renaissance literature — key concepts
Без інтернету доступні збережені предмети. Для ШІ, синхронізації та перевірки тестів потрібне з’єднання.|You’re offline. Saved subjects are available. AI, sync and quiz marking need a connection.
Браузер не дозволив збереження.|Your browser blocked storage.
Скористайся меню браузера для встановлення.|Use your browser menu to install the app.
Не вдалося змінити копію. Перевір з’єднання та вільне місце на пристрої.|Could not update the copy. Check your connection and available storage.
На сьогодні ти відклав усі доступні рекомендації.|You skipped all available suggestions for today.
Усі доступні теми пройдено. Повтори будь-яку тему з каталогу.|You completed all available topics. Choose one from the catalogue to review.
Зміни діятимуть до оновлення сторінки.|Changes will last until you reload this page.
Пошук тем недоступний. Онови сторінку.|Topic search is unavailable. Reload the page.
Шукаю теми…|Finding topics…
ОСОБИСТИЙ КАБІНЕТ · НА ЦЬОМУ ПРИСТРОЇ|MY ACCOUNT · ON THIS DEVICE
Виконання цілі|Goal progress
🏅 Ціль дня виконано!|🏅 Daily goal achieved!
🏆 Перший урок пройдено.|🏆 First lesson completed.
🌍 Дослідник трьох предметів.|🌍 Three-subject explorer.
Браузер не зберіг зміни.|Your browser could not save these changes.
Мої закладки ·|My bookmarks ·
Натисни «Зберегти урок» на сторінці теми.|Select “Bookmark lesson” on a lesson page.
тема|topic
теми|topics
тем|topics
РОЗУМНИК|ROZUMNYK
ЗРОЗУМІЛЕ НАВЧАННЯ|LEARNING MADE CLEAR
Розумник — на головну|Rozumnyk home
Головна навігація|Main navigation
Предмети|Subjects
Майстерня|Workshop
Професії|Careers
ШІ|AI
Калькулятор|Calculator
Відкрити калькулятор|Open calculator
Відкрити ШІ-помічника|Open AI tutor
Обрати клас|Choose a grade
☰ Меню|☰ Menu
× Закрити|× Close
Мій поступ|My progress
Завдання дня|Daily practice
3D-дослідження|Explore in 3D
Змагання|Challenges
Усі розділи|All sections
Застосунок і офлайн|App & offline
Симулятори професій|Career simulations
Музей історії України|Ukrainian history museum
Глобус|Globe
Віртуальний космос|Virtual space
Екскурсії|Tours
Графіки функцій|Function graphs
Анімовані уроки|Animated lessons
Місії|Missions
Лабораторії|Labs
НМТ|NMT
ТВОЄ НАВЧАННЯ · ТВОЄ ВІДКРИТТЯ|LEARN AT YOUR OWN PACE
Зрозуміло.|Learn with clarity.
Крок за кроком.|Step by step.
Предмети, теми, приклади й тести для учнів 5–11 класів. Обирай напрям і вчися у своєму темпі.|Lessons, examples and quizzes for grades 5–11. Choose a subject and learn at your own pace.
Почати навчання|Start learning
Тренувальний НМТ ↗|Practice NMT ↗
предметів у|subjects in grade
класі|_
тем для відкриття|topics to explore
вже пройдено|completed
Пора року|Season
За календарем|Automatic
Зима|Winter
Весна|Spring
Літо|Summer
Осінь|Autumn
Ялинка Святого Миколая|Saint Nicholas’s tree
Зимова ялинка|Winter tree
Керування ялинкою|Tree controls
Повернути ялинку ліворуч|Rotate tree left
Повернути ялинку праворуч|Rotate tree right
Пауза|Pause
Продовжити анімацію|Resume animation
Чому сніг білий, якщо крижинка прозора?|Why is snow white if ice is clear?
Один кристал льоду пропускає світло. У кучугурі промінь багато разів змінює напрямок на межах льоду й повітря. До очей разом повертаються різні кольори денного світла, і сніг здається білим.|Light passes through a single ice crystal. In a snowdrift, light changes direction many times at the boundaries between ice and air. The colours reach our eyes together, so the snow looks white.
Чому після дощу з’являється веселка?|Why is there a rainbow after rain?
Чому сонячна доріжка на воді рухається за тобою?|Why does the path of sunlight on water follow you?
Чому восени листя жовтіє?|Why do leaves turn yellow in autumn?
ТВІЙ МАРШРУТ|YOUR LEARNING PATH
Що вивчати далі|What to learn next
Пріоритетний предмет|Preferred subject
Усі предмети|All subjects
Повтори після помилки|Review a mistake
Обраний предмет|Your chosen subject
Продовж навчання|Continue learning
Із твоїх закладок|From your bookmarks
Наступна тема|Next topic
Спробуй тему|Try a topic
Відкрити →|Open →
Відкласти|Skip today
Повернути відкладені теми|Restore skipped topics
КЛАС|Grade
клас|Grade
Лабораторія|Laboratory
Три короткі вправи|Three short exercises
Досліди зі зміною умов|Change variables and observe
Від задуму до проєкту|From idea to project
НЕОЧІКУВАНО, АЛЕ ПРАВДА|SURPRISING BUT TRUE
Світ цікавіший, ніж здається|Discover something surprising
Факти, після яких хочеться запитати: «А чому так?»|Facts that make you ask why.
КОСМОС|SPACE
Світло теж має час у дорозі|Light takes time to travel
Промінь від Сонця летить до Землі приблизно 8 хвилин. Ми бачимо Сонце таким, яким воно було кілька хвилин тому.|Sunlight takes about eight minutes to reach Earth. We see the Sun as it was a few minutes ago.
ОКЕАН|OCEAN
Морська сіль — величезний запас|How much salt is in the sea?
Якби сіль з океанів рівномірно розсипати по суші, утворився б шар завтовшки з десятки поверхів.|If all the salt in the oceans were spread evenly over the land, the layer would be dozens of storeys high.
ІСТОРІЯ|HISTORY
Документ Пилипа Орлика мав дві версії|Two versions of Pylyp Orlyk’s document
У 1710 році уклали документ із 16 статей. Він мав українську й латинську версії та з’явився в еміграції.|A document with 16 articles was drawn up in exile in 1710. There were Ukrainian and Latin versions.
ОБИРАЙ, ЩО ЦІКАВО|EXPLORE YOUR INTERESTS
Предмети ·|Subjects · Grade
напрямів навчання|subjects
Знайти предмет або тему…|Find a subject or topic…
Пошук предмета або теми|Search subjects and topics
тем|topics
Не знайшли предмета з такою назвою.|No matching subjects.
ПРОФОРІЄНТАЦІЯ|CAREERS
Знайди напрям, який відгукується|Explore your interests
ТВОЇ ДОСЯГНЕННЯ|YOUR ACHIEVEMENTS
Подивись, скільки вже пройдено|Check your progress
РОЗУМНИК · Навчайся у своєму темпі|ROZUMNYK · Learn at your own pace
ПІДГОТОВКА ДО НМТ|NMT PREPARATION
Три основи — впевненіший старт|Start with three core subjects
Обов’язкові предмети з поясненнями та тренувальним іспитом.|Core subjects with explanations and a practice exam.
Предмет на вибір|Elective subject
Тренувальний НМТ · 120 хв →|Practice NMT · 120 min →
обов’язковий предмет НМТ|Required
предмет на вибір НМТ|Elective
обов’язковий математичний блок НМТ|Core maths
НМТ ·|NMT ·
Карта тем|Topic map
Пройдено|Completed
До тесту|Go to quiz
Закрито|Locked
Доступно|Available
Знайти тему в курсі|Search topics
Назва теми|Topic name
Тему пройдено. Можна повернутися до пояснення.|Completed. You can review the explanation.
Тема доступна для навчання.|This topic is available.
Відкрити урок|Open lesson
Повторити|Review
← Назад|← Back
Далі →|Next →
Теми й уроки|Topics and lessons
Показати ще теми|Show more topics
Пояснення · приклад · вправа · тест|Explanation · example · exercise · quiz
Спершу пройди попередню тему|Complete the previous topic first
Теми відкриваються по черзі. Пройди контрольну, щоб відкрити наступну.|Pass each quiz to unlock the next topic.
☆ Зберегти урок|☆ Bookmark lesson
★ У закладках|★ Bookmarked
Аа · Читання|Aa · Reading
Друк конспекту|Print summary
Текст уроку офлайн ↓|Download lesson ↓
Картки для повторення ·|Flashcards ·
ПОЯСНЕННЯ|EXPLANATION
Розберімося|How it works
ЦІКАВИЙ ФАКТ|DID YOU KNOW?
ЗАПАМ’ЯТАЙ|KEY POINTS
Короткий конспект|Summary
ПРИКЛАД|EXAMPLE
Подивись, як це працює|Worked example
СПРОБУЙ САМ / САМА|TRY IT YOURSELF
Твоя вправа|Your exercise
Звірити відповідь|Check the answer
Перевір, що запам’яталося|Test yourself
Твій результат|Your score
← Усі теми|← All topics
Наступна тема →|Next topic →
Пройти тест, щоб продовжити ↑|Take the quiz to continue ↑
Запитати ШІ|Ask AI
ШІ може помилятися, перевіряйте важливу інформацію|AI can make mistakes. Check important information.
Надіслати запитання|Send question
Твоє запитання|Your question
Віртуальні лабораторії|Virtual labs
Навчальні місії|Learning missions
Навчальні змагання|Learning challenges
Віртуальні екскурсії|Virtual tours
Інтерактивний глобус|Interactive globe
Застосунок і офлайн-доступ|App & offline access
Застосунок встановлено|App installed
Розумник на головному екрані|Rozumnyk on your home screen
Встановити застосунок|Install app
Збережені предмети|Saved subjects
До предметів →|Browse subjects →
Тут з’являться предмети, які ти збережеш у цьому браузері.|Subjects you save in this browser will appear here.
Зберегти предмет офлайн ↓|Save subject offline ↓
✓ Доступно офлайн|✓ Available offline
Оновити копію|Update copy
Видалити копію|Remove copy
Зачекай…|Please wait…
Відкрити збережене →|Open saved subjects →
Готуємо сторінку|Loading page
Навчальні матеріали завантажуються.|Loading learning materials.
ТВОЯ НАВЧАЛЬНА МАНДРІВКА ·|YOUR JOURNEY ·
Мій план на сьогодні|Today’s plan
Ціль на день|Daily goal
Аватар|Avatar
Календар|Calendar
Сьогодні|Today
Мої нотатки|My notes
Добірка повторення|Review list
Зберегти|Save
Відкрити|Open
ТЕМА|TOPIC
· ТЕМА|· TOPIC
Натуральні числа й десяткова система|Natural numbers and the decimal system
Порівняння й округлення чисел|Comparing and rounding numbers
Натуральними числами лічать предмети. У десятковому записі значення цифри залежить від місця: одиниці, десятки, сотні тощо.|We use natural numbers to count objects. In decimal notation, a digit’s value depends on its position in the ones, tens, hundreds or another place.
У числі 4 582 цифра 5 означає 500.|In 4,582, the digit 5 stands for 500.
Розклади число 3 406 на розрядні доданки.|Write 3,406 as the sum of its place values.
Яке значення цифри 7 у числі 7 251?|What is the value of the digit 7 in 7,251?
Графік іноді показує закономірність швидше, ніж список чисел.|A graph can make a pattern easier to spot than a list of numbers.
На iPhone відкрий сайт у Safari, натисни «Поділитися» й додай на початковий екран. На Android відкрий меню браузера та вибери встановлення або додавання на головний екран.|On iPhone, open this site in Safari and use Share, then Add to Home Screen. On Android, look for Install app or Add to Home screen in your browser menu.
Відкрий предмет з інтернетом і збережи його. Без мережі можна читати доступні теми, робити нотатки й повторювати картки. Для перевірки тестів, ШІ та спільних матеріалів потрібне з’єднання.|Open a subject online and save it. Read unlocked lessons, write notes and use flashcards offline. Quiz marking, AI and shared materials need a connection.
Копії зберігаються на цьому пристрої. Очищення даних браузера може видалити їх. Видалення копії предмета з цього списку залишає нотатки й поступ.|Copies are stored on this device. Clearing browser data may delete them. Removing a saved subject here keeps your notes and progress.
Сонячне світло заломлюється, коли входить у краплю, відбивається всередині й знову заломлюється на виході. Різні кольори змінюють напрямок трохи по-різному. Шукати веселку краще спиною до Сонця.|Sunlight bends as it enters a drop, reflects inside it and bends again as it leaves. Different colours bend by slightly different amounts. Look for rainbows with the Sun behind you.
Кожна хвилька працює як маленьке дзеркало. Коли ти змінюєш місце, світло потрапляє у твої очі вже від інших хвильок. Тому доріжка наче мандрує разом із тобою.|Each ripple acts like a tiny mirror. As you move, different ripples reflect light into your eyes, making the bright path seem to follow you.
Коли дні коротшають, у листках багатьох дерев руйнується зелений хлорофіл. Стають помітними жовті й помаранчеві пігменти, які влітку ховалися за зеленим кольором.|As days shorten, green chlorophyll breaks down in many trees. The yellow and orange colours it hid during summer become visible.
Чому сніг білий, якщо крижинка прозора?|Why is snow white if ice is clear?
Відкласти|Skip today
Графіки функцій →|Function graphs →
Анімовані уроки →|Animated lessons →
Тест інтересів ↗|Interest quiz ↗
Інженер з енергетики|Energy engineer
Логіст|Logistics planner
UX-дизайнер|UX designer
Аналітик даних|Data analyst
Енергія|Energy
Маршрути|Routes
Дизайн|Design
Дані|Data
Сонячна бібліотека|Solar library
Перевірити рішення →|Check solution →
Шість задач до фінішу|Six problems to the finish
На рекорд|Solo
Удвох на одному пристрої|Two players on one device
Почати змагання →|Start →
Скопіювати посилання|Copy link
Інший набір|New set
Спробуй перевершити свій результат або скопіюй посилання для друга й порівняйте бали самостійно.|Beat your personal best or share a link with a friend and compare scores.
По одному балу за правильну відповідь. Час необмежений.|One point per correct answer. No time limit.
Спробувати навчальні змагання →|Try a challenge →
ТЕМА|TOPIC
Який приклад наведено до цієї теми?|Which example was used in the lesson?
Мовно-літературна галузь|Languages and literature
Математична галузь|Mathematics
Природнича галузь · інтегрований курс|Integrated science
Громадянська та історична галузь|History and citizenship
Інформатична галузь|Digital skills
Технологічна галузь|Technology
Мистецька галузь|Arts
Соціальна і здоров’язбережувальна галузь|Health and society
Вибірковий курс · моральне спрямування|Ethics elective
Фізкультурна освітня галузь|Physical education
Математика · навчальний блок|Mathematics module
Природознавство · додатковий блок|Additional science
Природнича освіта|Science
Природнича галузь|Science
Громадянська та історична галузь · курс за вибором|Civics and history elective
Міжгалузевий курс за вибором|Interdisciplinary elective
Курс морального спрямування · за вибором|Ethics elective
Громадянська безпека й добробут|Public safety and wellbeing`.split('\n').map(s=>s.split('|')));
for(const [ua,en] of courses)phrases.set(ua,en);
export function englishTitle(title){return phrases.get(title)||title}
export function useEnglish(){
 const [english,set]=useState(()=>{try{return localStorage.getItem('rz:language')==='en'}catch{return false}});
 return [english,on=>{set(on);try{localStorage.setItem('rz:language',on?'en':'uk')}catch{}}];
}
const options={sourceLanguage:'uk',targetLanguage:'en'};
const fields=['aria-label','title','placeholder','alt'];
const skip='script,style,textarea,option:not([value]),[contenteditable],[translate=no],.tutor-conversation,.personal-note-list,.lesson-notes,.cm-editor-item,.tutor-answer,.tutor-question-bubble';
const cyr=/[а-яіїєґ]/i;
function local(text,el){
 if(el.matches('.subject-description,.subject-hero p:not(.eyebrow),.lesson-heading p:not(.eyebrow)')){
  const heading=el.parentElement.querySelector('h3,h1')?.textContent;
  const descriptor=courses.find(([uk,en])=>heading===uk||heading===en);
  if(descriptor&&el.className!=='eyebrow')return descriptor[2];
 }
 if(el.matches('.grade-picker option'))return 'Grade '+el.value;
 if(el.closest('#subjects h2')&&text==='клас')return ' ';
 if(text==='класі')return ' ';
 if(text==='КЛАС'||text==='клас')return 'grade';

 const full=phrases.get(text);
 if(full)return full;
 if(/^\d+ клас$/.test(text))return 'Grade '+text.split(' ')[0];
 if(text==='✓ Пройдено · ○ Доступно · · Закрито')return '✓ Completed · ○ Available · · Locked';
 return null;
}
// Only change text and accessible labels. Leave elements, event handlers and form values intact.
function renderEnglish(engine,report){
 const originals=new WeakMap(),cache=new Map(),pending=new Set();
 let stopped=false,working=false;
 function read(node,attr){return attr?node.getAttribute(attr):node.data}
 function assign(node,attr,source,target){
  if(!target||source===target||stopped||!node.isConnected||read(node,attr)!==source)return;
  const prior=originals.get(node)||{};
  prior[attr]={source,target};originals.set(node,prior);
  if(attr)node.setAttribute(attr,target);else node.data=target;
 }
 async function process(){
  if(working)return;
  working=true;
  while(!stopped&&pending.size){
   const job=pending.values().next().value;pending.delete(job);
   const {node,attr,source,text}=job;
   if(!node.isConnected||read(node,attr)!==source)continue;
   try{
    if(!cache.has(text))cache.set(text,await engine.translate(text));
    assign(node,attr,source,source.replace(text,()=>cache.get(text)));
   }catch{if(!stopped)report('partial')}
  }
  working=false;
 }
 function visit(node,attr=''){
  const el=attr?node:node.parentElement;
  if(!el||el.closest(skip))return;
  const source=read(node,attr);
  if(!source||originals.get(node)?.[attr]?.target===source||!cyr.test(source))return;
  const text=source.trim(),found=local(text,el);
  if(found)assign(node,attr,source,source.replace(text,()=>found));
  else if(engine&&text.length<5500&&!el.closest('.cm-item,.cm-detail,.cm-editor,.rz-calendar,.personal-notes-panel')){
   pending.add({node,attr,source,text});queueMicrotask(process);
  }
 }
 function scan(root,restore=false){
  function apply(node,key=''){
   if(!restore)return visit(node,key);
   const record=originals.get(node)?.[key];
   if(record&&read(node,key)===record.target){
    if(key)node.setAttribute(key,record.source);else node.data=record.source;
   }
  }
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  do{
   const node=walker.currentNode;
   if(node.nodeType===3)apply(node);
   else if(node.nodeType===1)for(const key of fields)if(node.hasAttribute(key))apply(node,key);
  }while(walker.nextNode());
 }
 scan(document.body);
 const observer=new MutationObserver(changes=>{
  for(const change of changes){
   if(change.type==='attributes')visit(change.target,change.attributeName);
   else if(change.type==='characterData')visit(change.target);
   else for(const child of change.addedNodes)if(child.isConnected)scan(child);
  }
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:fields});
 return ()=>{stopped=true;observer.disconnect();pending.clear();scan(document.body,true)};
}
export function Language({english,change}){
 const [state,set]=useState('unavailable'),[engine,useEngine]=useState(null),[progress,setProgress]=useState(0);
 useLayoutEffect(()=>{
  document.documentElement.lang=english?'en':'uk';
  if(english)return renderEnglish(engine,set);
 },[english,engine]);
 useEffect(()=>{
  let alive=true;
  if(!english||typeof window.Translator?.availability!=='function')return;
  window.Translator.availability(options).then(s=>{if(alive){set(s);if(s==='available'&&sessionStorage.getItem('rz:translate')==='on')start()}}).catch(()=>{if(alive)set('unavailable')});
  return()=>{alive=false}
 },[english]);
 useEffect(()=>()=>engine?.destroy?.(),[engine]);
 async function start(){
  set('loading');setProgress(0);
  try{
   const instance=await window.Translator.create({...options,monitor(m){m.addEventListener('downloadprogress',e=>setProgress(Math.round(e.loaded*100)))}});
   useEngine(instance);set('ready');try{sessionStorage.setItem('rz:translate','on')}catch{}
  }catch{set('failed')}
 }
 return <div className="lang-toggle" translate="no">
 <button type="button" disabled={state==='loading'} onClick={()=>{if(english){try{sessionStorage.removeItem('rz:translate')}catch{}useEngine(null);set('unavailable')}change(!english)}} aria-label={english?'Українська':'English'}>{english?'УКР':'EN'}</button>
 {english&&<details className="lang-help"><summary>{engine?'On-device English':'English · beta'}</summary>
 <p role="status">{state==='partial'?'Some passages could not be translated.':engine?'Translation runs on this device and may contain errors. Switch to УКР for the original.':state==='loading'?'Preparing translation · '+progress+'%':'Menus and the subject catalogue are in English. Some lessons and tools remain in Ukrainian.'}</p>
 {!engine&&['available','downloadable','downloading','failed'].includes(state)&&<button onClick={start}>{state==='available'?'Translate remaining text on this device':'Load on-device translator'}</button>}
 </details>}
 </div>
}
