# Фразы «Сечений» на семи языках

Собрано командой `node tools/phrases.js` из `src/js/04-words-shared.js`, `04-words-accounts.js`, `05-words.js`, `06-words-steps.js` и `07-words-lessons.js` — руками не править.
В фигурных скобках — подстановки; `one / few / many / other` — формы слова по числу; `[share]`, `[plus]`, `[dots]`, `[dotsv]` — значки в инструкциях.

## Условие задания

Показываются на языке заданий.

| Ключ | Русский | English (UK) | English (US) | Deutsch | Français | Español | 中文 |
|---|---|---|---|---|---|---|---|
| `of_tet` | пирамиды | the pyramid | the pyramid | der Pyramide | du tétraèdre | de la pirámide | 三棱锥 |
| `of_box` | параллелепипеда | the cuboid | the rectangular prism | des Quaders | du pavé droit | del ortoedro | 长方体 |
| `of_pri` | призмы | the prism | the prism | des Prismas | du prisme | del prisma | 三棱柱 |
| `of_pyr` | пирамиды | the pyramid | the pyramid | der Pyramide | de la pyramide | de la pirámide | 四棱锥 |
| `of_hex` | шестиугольной призмы | the hexagonal prism | the hexagonal prism | des sechsseitigen Prismas | du prisme à base hexagonale | del prisma hexagonal | 六棱柱 |
| `of_obl` | наклонного параллелепипеда | the oblique parallelepiped | the oblique parallelepiped | des Spats | du parallélépipède oblique | del paralelepípedo oblicuo | 斜平行六面体 |
| `ofs_tet` | пирамиды | the pyramid | the pyramid | der Pyramide | du tétraèdre | de la pirámide | 三棱锥 |
| `ofs_box` | параллелепипеда | the cuboid | the prism | des Quaders | du pavé | del ortoedro | 长方体 |
| `ofs_pri` | призмы | the prism | the prism | des Prismas | du prisme | del prisma | 三棱柱 |
| `ofs_pyr` | пирамиды | the pyramid | the pyramid | der Pyramide | de la pyramide | de la pirámide | 四棱锥 |
| `ofs_hex` | призмы | the prism | the prism | des Prismas | du prisme | del prisma | 六棱柱 |
| `ofs_obl` | параллелепипеда | the parallelepiped | the parallelepiped | des Spats | du parallélépipède | del paralelepípedo | 平行六面体 |
| `name_tet` | DABC | DABC | DABC | DABC | DABC | DABC | D-ABC |
| `name_box` | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCD-A₁B₁C₁D₁ |
| `name_pri` | ABCA₁B₁C₁ | ABCA₁B₁C₁ | ABCA₁B₁C₁ | ABCA₁B₁C₁ | ABCA₁B₁C₁ | ABCA₁B₁C₁ | ABC-A₁B₁C₁ |
| `name_pyr` | SABCD | SABCD | SABCD | SABCD | SABCD | SABCD | S-ABCD |
| `name_hex` | ABCDEFA₁B₁C₁D₁E₁F₁ | ABCDEFA₁B₁C₁D₁E₁F₁ | ABCDEFA₁B₁C₁D₁E₁F₁ | ABCDEFA₁B₁C₁D₁E₁F₁ | ABCDEFA₁B₁C₁D₁E₁F₁ | ABCDEFA₁B₁C₁D₁E₁F₁ | ABCDEF-A₁B₁C₁D₁E₁F₁ |
| `name_obl` | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCDA₁B₁C₁D₁ | ABCD-A₁B₁C₁D₁ |
| `tErr` | Сечение {of} плоскостью {p} построено с ошибкой. Какая сторона нарисована неверно? | The cross-section of {of} by the plane {p} has been drawn with a mistake. Which side is wrong? | The cross-section of {of} by the plane {p} has been drawn with a mistake. Which side is wrong? | Die Schnittfigur {of} mit der Ebene {p} enthält einen Fehler. Welche Seite ist falsch gezeichnet? | La section {of} par le plan ({p}) contient une erreur. Quel côté est mal tracé ? | La sección {of} por el plano {p} tiene un error. ¿Qué lado está mal dibujado? | {of}被平面{p}所截的截面画错了。哪条边画得不对？ |
| `tPlane` | Постройте сечение {of} {name} плоскостью {p}. | Construct the cross-section of {of} {name} by the plane {p}. | Construct the cross-section of {of} {name} by the plane {p}. | Konstruiere die Schnittfigur {of} {name} mit der Ebene {p}. | Construis la section {of} {name} par le plan ({p}). | Construye la sección {of} {name} por el plano {p}. | 作出{of}{name}被平面{p}所截的截面。 |
| `tCondPl` | Постройте сечение {of} {name} плоскостью, которая проходит через точку {a} параллельно плоскости {q}. | Construct the cross-section of {of} {name} by the plane through {a} parallel to the plane {q}. | Construct the cross-section of {of} {name} by the plane through {a} parallel to the plane {q}. | Konstruiere die Schnittfigur {of} {name} mit der Ebene durch {a}, die parallel zur Ebene {q} ist. | Construis la section {of} {name} par le plan passant par {a} et parallèle au plan ({q}). | Construye la sección {of} {name} por el plano que pasa por {a} y es paralelo al plano {q}. | 过点{a}作平面{q}的平行平面，作出它截{of}{name}所得的截面。 |
| `tCondLn` | Постройте сечение {of} {name} плоскостью, которая проходит через точки {a} параллельно прямой {q}. | Construct the cross-section of {of} {name} by the plane through {a} parallel to the line {q}. | Construct the cross-section of {of} {name} by the plane through {a} parallel to the line {q}. | Konstruiere die Schnittfigur {of} {name} mit der Ebene durch {a}, die parallel zur Geraden {q} ist. | Construis la section {of} {name} par le plan passant par {a} et parallèle à la droite ({q}). | Construye la sección {of} {name} por el plano que pasa por {a} y es paralelo a la recta {q}. | 过点{a}作平行于直线{q}的平面，作出它截{of}{name}所得的截面。 |
| `gAll` | {g}. | {g}. | {g}. | {g}. | {g}. | {g}. | {g}。 |
| `gE` | {p} ∈ {e} | {p} lies on {e} | {p} lies on {e} | {p} liegt auf {e} | {p} ∈ [{e}] | {p} está en {e} | {p}在棱{e}上 |
| `gF` | {p} лежит в грани {f} | {p} lies on the face {f} | {p} lies on the face {f} | {p} liegt in der Fläche {f} | {p} appartient à la face {f} | {p} está en la cara {f} | {p}在面{f}内 |
| `gX` | {p} лежит на продолжении ребра {e} за точку {v} | {p} lies on the edge {e} extended beyond {v} | {p} lies on the edge {e} extended beyond {v} | {p} liegt auf der Verlängerung der Kante {e} über {v} hinaus | {p} est sur le prolongement de l’arête [{e}] au-delà de {v} | {p} está en la prolongación de la arista {e} más allá de {v} | {p}在棱{e}向点{v}一侧的延长线上 |
| `gV` | one: {v} — вершина {of}<br>few: {v} — вершины {of}<br>many: {v} — вершины {of} | one: {v} is a vertex of {of}<br>other: {v} are vertices of {of} | one: {v} is a vertex of {of}<br>other: {v} are vertices of {of} | one: {v} ist eine Ecke {of}<br>other: {v} sind Ecken {of} | one: {v} est un sommet {of}<br>other: {v} sont des sommets {of} | one: {v} es un vértice {of}<br>other: {v} son vértices {of} | other: {v}是{of}的顶点 |

## Экраны

На языке интерфейса.

| Ключ | Русский | English (UK) | English (US) | Deutsch | Français | Español | 中文 |
|---|---|---|---|---|---|---|---|
| `taskNote` | Условие: что дано и что построить | The question: what is given and what to construct | The problem: what is given and what to construct | Die Aufgabenstellung: was gegeben ist und was du konstruieren sollst | L’énoncé : ce qui est donné et ce qu’il faut construire | El enunciado: qué se da y qué hay que construir | 题目：已知条件和作图要求 |
| `uiNote` | Кнопки, решения с объяснениями и учебник | Buttons, worked solutions and lessons | Buttons, step-by-step solutions, and lessons | Schaltflächen, Lösungen mit Erklärungen und Lektionen | Boutons, solutions expliquées et leçons | Botones, soluciones explicadas y lecciones | 按钮、解题讲解和课程 |
| `appName` | Сечения | Cross-Sections | Cross-Sections | Schnittfiguren | Sections planes | Secciones planas | 立体图形的截面 |
| `appShort` | Сечения | Sections | Sections | Schnitte | Sections | Secciones | 截面 |
| `splashSub` | Построение по трём точкам | Three points, one plane | Three points, one plane | Drei Punkte, eine Ebene | Trois points, un plan | Tres puntos, un plano | 三点确定一个平面 |
| `fig_tet` | Треугольная пирамида | Triangular-based pyramid | Triangular pyramid | Dreiseitige Pyramide | Tétraèdre | Pirámide triangular | 三棱锥 |
| `fig_box` | Прямоугольный параллелепипед | Cuboid | Rectangular prism | Quader | Pavé droit | Ortoedro | 长方体 |
| `fig_pri` | Треугольная призма | Triangular prism | Triangular prism | Dreiseitiges Prisma | Prisme à base triangulaire | Prisma triangular | 三棱柱 |
| `fig_pyr` | Правильная четырёхугольная пирамида | Right square-based pyramid | Right square pyramid | Gerade quadratische Pyramide | Pyramide régulière à base carrée | Pirámide cuadrangular regular | 正四棱锥 |
| `fig_hex` | Правильная шестиугольная призма | Regular hexagonal prism | Regular hexagonal prism | Regelmäßiges sechsseitiges Prisma | Prisme régulier à base hexagonale | Prisma hexagonal regular | 正六棱柱 |
| `fig_obl` | Наклонный параллелепипед | Oblique parallelepiped | Oblique parallelepiped | Schiefes Parallelepiped (Spat) | Parallélépipède oblique | Paralelepípedo oblicuo | 斜平行六面体 |
| `short_tet` | Пирамида | Pyramid | Pyramid | Pyramide | Tétraèdre | Pirámide | 三棱锥 |
| `short_box` | Параллелепипед | Cuboid | Rectangular prism | Quader | Pavé droit | Ortoedro | 长方体 |
| `short_pri` | Призма | Prism | Prism | Prisma | Prisme | Prisma | 三棱柱 |
| `short_pyr` | Четырёхугольная пирамида | Square-based pyramid | Square pyramid | Quadratische Pyramide | Pyramide à base carrée | Pirámide cuadrangular | 四棱锥 |
| `short_hex` | Шестиугольная призма | Hexagonal prism | Hexagonal prism | Sechsseitiges Prisma | Prisme à base hexagonale | Prisma hexagonal | 六棱柱 |
| `short_obl` | Наклонный параллелепипед | Oblique parallelepiped | Oblique parallelepiped | Spat | Parallélépipède oblique | Paralelepípedo oblicuo | 斜平行六面体 |
| `sec_oth` | Другие фигуры | Other solids | Other solids | Andere Körper | Autres solides | Otros cuerpos | 其他几何体 |
| `allFigs` | Все эти фигуры | All these solids | All these solids | Alle diese Körper | Tous ces solides | Todos estos cuerpos | 以上所有几何体 |
| `lvl1` | Уровень 1 · соединяем точки | Level 1 · joining points | Level 1 · connecting points | Stufe 1 · Punkte verbinden | Niveau 1 · relier les points | Nivel 1 · unir puntos | 第1级 · 连接各点 |
| `lvl2` | Уровень 2 · метод следов и параллельные грани | Level 2 · traces and parallel faces | Level 2 · traces and parallel faces | Stufe 2 · Spurgeraden und parallele Flächen | Niveau 2 · traces et faces parallèles | Nivel 2 · trazas y caras paralelas | 第2级 · 迹线法与平行的面 |
| `lvl3` | Уровень 3 · сложнее | Level 3 · harder | Level 3 · harder | Stufe 3 · schwieriger | Niveau 3 · plus difficile | Nivel 3 · más difícil | 第3级 · 更难 |
| `kVertex` | Треугольник у вершины | Triangle at a vertex | Triangle at a vertex | Dreieck an einer Ecke | Triangle près d’un sommet | Triángulo junto a un vértice | 顶点处的三角形 |
| `kCorner1` | Через вершину | Through a vertex | Through a vertex | Durch eine Ecke | Par un sommet | Por un vértice | 过一个顶点 |
| `kCorner` | Через вершины | Through vertices | Through vertices | Durch Ecken | Par des sommets | Por vértices | 过顶点 |
| `kCornerMore` | Через вершины: достроить | Through vertices: finish it | Through vertices: finish it | Durch Ecken: ergänzen | Par des sommets : compléter | Por vértices: completar | 过顶点：补全截面 |
| `kQuad` | Четырёхугольник | Quadrilateral | Quadrilateral | Viereck | Quadrilatère | Cuadrilátero | 四边形 |
| `kPent` | Пятиугольник | Pentagon | Pentagon | Fünfeck | Pentagone | Pentágono | 五边形 |
| `kHex` | Шестиугольник | Hexagon | Hexagon | Sechseck | Hexagone | Hexágono | 六边形 |
| `kFive` | Пять сторон и больше | Five sides or more | Five sides or more | Fünf Seiten und mehr | Cinq côtés ou plus | Cinco lados o más | 五边及以上 |
| `kFiveSix` | Пять или шесть сторон | Five or six sides | Five or six sides | Fünf oder sechs Seiten | Cinq ou six côtés | Cinco o seis lados | 五边形或六边形 |
| `kParFace` | Параллельно грани | Parallel to a face | Parallel to a face | Parallel zu einer Fläche | Parallèle à une face | Paralelo a una cara | 平行于一个面 |
| `kParPlane` | Параллельно плоскости | Parallel to a plane | Parallel to a plane | Parallel zu einer Ebene | Parallèle à un plan | Paralelo a un plano | 平行于平面 |
| `kParLine` | Параллельно прямой | Parallel to a line | Parallel to a line | Parallel zu einer Geraden | Parallèle à une droite | Paralelo a una recta | 平行于直线 |
| `kErr` | Найдите ошибку | Find the mistake | Find the mistake | Finde den Fehler | Trouve l’erreur | Encuentra el error | 找出错误 |
| `kExt` | Точка на продолжении ребра | Point on an extended edge | Point on an extended edge | Punkt auf der Verlängerung | Point sur une arête prolongée | Punto en la prolongación | 点在棱的延长线上 |
| `kFace` | Точка в грани | Point on a face | Point on a face | Punkt auf einer Fläche | Point sur une face | Punto en una cara | 点在面内 |
| `kFaces` | Точки внутри граней | Points inside faces | Points inside faces | Punkte in den Flächen | Points dans les faces | Puntos dentro de las caras | 多个点在面内 |
| `poly3` | треугольник | triangle | triangle | Dreieck | triangle | triángulo | 三角形 |
| `poly4` | четырёхугольник | quadrilateral | quadrilateral | Viereck | quadrilatère | cuadrilátero | 四边形 |
| `poly5` | пятиугольник | pentagon | pentagon | Fünfeck | pentagone | pentágono | 五边形 |
| `poly6` | шестиугольник | hexagon | hexagon | Sechseck | hexagone | hexágono | 六边形 |
| `poly7` | семиугольник | heptagon | heptagon | Siebeneck | heptagone | heptágono | 七边形 |
| `poly8` | восьмиугольник | octagon | octagon | Achteck | octogone | octógono | 八边形 |
| `leadHome` | Строим сечения шаг за шагом. Начните с учебника или сразу с пирамиды. | Construct cross-sections step by step. Start with the lessons or go straight to the pyramid. | Construct cross-sections step by step. Start with the lessons or go straight to the pyramid. | Schnittfiguren Schritt für Schritt konstruieren. Beginne mit den Lektionen oder gleich mit der Pyramide. | Construis des sections pas à pas. Commence par les leçons ou directement par le tétraèdre. | Construye secciones paso a paso. Empieza por las lecciones o directamente por la pirámide. | 一步一步作截面。可以先学课程，也可以直接从三棱锥开始。 |
| `learn` | Учебник | Lessons | Lessons | Lektionen | Leçons | Lecciones | 课程 |
| `passedN` | пройдено {a} из {b} | {a} of {b} done | {a} of {b} done | {a} von {b} fertig | {a} sur {b} faites | {a} de {b} hechas | 已学 {a}/{b} |
| `masteredN` | освоено {a} из {b} | {a} of {b} mastered | {a} of {b} mastered | {a} von {b} geschafft | {a} sur {b} maîtrisés | {a} de {b} dominados | 已掌握 {a}/{b} |
| `mixTitle` | Смешанная тренировка | Mixed practice | Mixed practice | Gemischtes Training | Entraînement mixte | Práctica mixta | 综合练习 |
| `mixShort` | Тренировка | Practice | Practice | Training | Entraînement | Práctica | 练习 |
| `mixSub` | 5–10 заданий разных типов и итог | 5–10 questions of different types and a result | 5–10 problems of different types and a result | 5–10 Aufgaben verschiedener Art und ein Ergebnis | 5 à 10 exercices de types différents et un bilan | 5–10 ejercicios de distintos tipos y un resultado | 5–10道不同类型的题，最后看结果 |
| `taskKof` | задание {a} из {b} | question {a} of {b} | problem {a} of {b} | Aufgabe {a} von {b} | exercice {a} sur {b} | ejercicio {a} de {b} | 第 {a}/{b} 题 |
| `taskKofT` | Задание {a} из {b} | Question {a} of {b} | Problem {a} of {b} | Aufgabe {a} von {b} | Exercice {a} sur {b} | Ejercicio {a} de {b} | 第 {a}/{b} 题 |
| `goNext` | Дальше | Next | Next | Als Nächstes | Ensuite | A continuación | 下一类 |
| `masteredT` | ✓ освоено | ✓ mastered | ✓ mastered | ✓ geschafft | ✓ maîtrisé | ✓ dominado | ✓ 已掌握 |
| `dotsA` | серия {a} из {b} | streak {a} of {b} | streak {a} of {b} | Serie {a} von {b} | série {a} sur {b} | racha {a} de {b} | 连对 {a}/{b} |
| `levelN` | уровень {n} | level {n} | level {n} | Stufe {n} | niveau {n} | nivel {n} | 第{n}级 |
| `solvedN` | решено {a} | {a} solved | {a} solved | {a} gelöst | résolus : {a} | resueltos: {a} | 已解 {a} |
| `secNote` | Тип освоен, когда {m} задания подряд решены верно с первой проверки — без подсказки (значок рядом с «3D»), «Одного шага» и «Решения». | A type is mastered after {m} questions in a row solved correctly at the first check, without the hint (the icon next to “3D”), “One step” or “Solution”. | A type is mastered after {m} problems in a row solved correctly on the first check, without the hint (the icon next to “3D”), “One step,” or “Solution.” | Eine Aufgabenart ist geschafft, wenn du {m} Aufgaben hintereinander beim ersten Prüfen richtig hast – ohne Hilfe (Symbol neben „3D“), „Ein Schritt“ und „Lösung“. | Un type est maîtrisé après {m} exercices de suite réussis dès la première vérification, sans l’aide (l’icône à côté de « 3D »), ni « Une étape », ni « Solution ». | Un tipo está dominado cuando resuelves bien {m} ejercicios seguidos a la primera, sin la ayuda (el icono junto a «3D»), sin «Un paso» y sin «Solución». | 连续{m}题第一次检查就正确，且没有使用提示（“3D”旁边的图标）、“走一步”和“解答”，这一类就算掌握了。 |
| `mxAllOk` | всё решено верно | all correct | all correct | alles richtig | tout est juste | todo correcto | 全部正确 |
| `mxOk` | решено верно | correct | correct | richtig gelöst | réussis | correctos | 答对 |
| `mxHint` | {t}, из них с подсказкой — {n} | {t}, with a hint: {n} | {t}, with a hint: {n} | {t}, davon mit Hilfe: {n} | {t}, dont avec l’aide : {n} | {t}, con ayuda: {n} | {t}，其中用过提示：{n} |
| `rowOk` | ✓ верно | ✓ correct | ✓ correct | ✓ richtig | ✓ juste | ✓ bien | ✓ 正确 |
| `rowHint` | ✓ с подсказкой | ✓ with a hint | ✓ with a hint | ✓ mit Hilfe | ✓ avec l’aide | ✓ con ayuda | ✓ 用过提示 |
| `rowBad` | ошибка | mistake | mistake | Fehler | erreur | error | 错误 |
| `mxRepeat` | Повторить ошибки: новые задания тех же типов | Redo mistakes: new questions of the same types | Redo mistakes: new problems of the same types | Fehler aufarbeiten: neue Aufgaben derselben Art | Reprendre les erreurs : nouveaux exercices des mêmes types | Repasar errores: ejercicios nuevos de los mismos tipos | 重练错题：同类型的新题 |
| `mxNew` | Новая тренировка | New practice | New practice | Neues Training | Nouvel entraînement | Práctica nueva | 开始新的练习 |
| `mxOpen` | Не закончена | Not finished | Not finished | Nicht beendet | Non terminé | Sin terminar | 未完成 |
| `mxLead` | Задания разных типов вперемешку, от простых к сложным. В конце — итог, ошибки можно повторить. | Questions of different types, from easy to hard. At the end you see your result and can redo your mistakes. | Problems of different types, from easy to hard. At the end you see your result and can redo your mistakes. | Aufgaben verschiedener Art, von leicht bis schwer. Am Ende siehst du dein Ergebnis und kannst an deinen Fehlern arbeiten. | Des exercices de types différents, du plus facile au plus difficile. À la fin, un bilan : tu peux reprendre tes erreurs. | Ejercicios de distintos tipos, de fácil a difícil. Al final ves el resultado y puedes repasar los errores. | 不同类型的题混合在一起，由易到难。最后显示结果，错题可以重练。 |
| `mxFigs` | Фигуры | Solids | Solids | Körper | Solides | Cuerpos | 几何体 |
| `mxL1` | 1 · соединяем | 1 · joining | 1 · connecting | 1 · verbinden | 1 · relier | 1 · unir | 1 · 连接 |
| `mxL2` | 2 · следы, параллельные | 2 · traces, parallels | 2 · traces, parallels | 2 · Spuren, Parallelen | 2 · traces, parallèles | 2 · trazas, paralelas | 2 · 迹线、平行线 |
| `mxL3` | 3 · сложнее | 3 · harder | 3 · harder | 3 · schwieriger | 3 · plus dur | 3 · más difícil | 3 · 更难 |
| `mxAgain` | Начать заново | Start again | Start over | Neu beginnen | Recommencer | Empezar de nuevo | 重新开始 |
| `mxOne` | Оставьте хотя бы одно | Keep at least one | Keep at least one | Mindestens eins muss bleiben | Garde au moins un choix | Deja al menos uno | 至少保留一项 |
| `backTo` | Назад: {t} | Back: {t} | Back: {t} | Zurück: {t} | Retour : {t} | Volver: {t} | 返回：{t} |
| `bLine` | Прямая | Line | Line | Gerade | Droite | Recta | 直线 |
| `bPar` | Параллельная | Parallel | Parallel | Parallele | Parallèle | Paralela | 平行线 |
| `bSec` | Сечение | Section | Section | Schnitt | Section | Sección | 截面 |
| `bUndo` | Отменить | Undo | Undo | Rückgängig | Annuler | Deshacer | 撤销 |
| `bClear` | Очистить | Clear | Clear | Löschen | Effacer | Borrar | 清空 |
| `bStep` | Один шаг | One step | One step | Ein Schritt | Une étape | Un paso | 走一步 |
| `bSol` | Решение | Solution | Solution | Lösung | Solution | Solución | 解答 |
| `bCheck` | Проверить | Check | Check | Prüfen | Vérifier | Comprobar | 检查 |
| `bAnswer` | Показать ответ | Show the answer | Show the answer | Antwort zeigen | Voir la réponse | Ver la respuesta | 显示答案 |
| `bResult` | Итог | Result | Result | Ergebnis | Bilan | Resultado | 结果 |
| `sPrev` | Назад | Back | Back | Zurück | Retour | Atrás | 上一步 |
| `bFollow` | Следующее | Next question | Next problem | Nächste | Suivant | Siguiente | 下一题 |
| `tools` | Инструмент | Tool | Tool | Werkzeug | Outil | Herramienta | 工具 |
| `sure` | Точно? | Sure? | Sure? | Sicher? | Sûr ? | ¿Seguro? | 确定？ |
| `picA` | Рисунок | Drawing | Drawing | Zeichnung | Figure | Figura | 图形 |
| `rotA` | Повернуть фигуру | Rotate the solid | Rotate the solid | Körper drehen | Faire tourner le solide | Girar el cuerpo | 旋转图形 |
| `zoomOut` | Уменьшить | Zoom out | Zoom out | Verkleinern | Réduire | Reducir | 缩小 |
| `zoomIn` | Увеличить | Zoom in | Zoom in | Vergrößern | Agrandir | Ampliar | 放大 |
| `hintA` | Подсказка: точки пересечения ставятся сами | Hint: intersection points appear by themselves | Hint: intersection points appear by themselves | Hilfe: Schnittpunkte erscheinen von selbst | Aide : les points d’intersection apparaissent tout seuls | Ayuda: los puntos de corte aparecen solos | 提示：自动标出交点 |
| `rotTouch` | Поворачивайте одним пальцем, увеличивайте двумя | Rotate with one finger, zoom with two | Rotate with one finger, zoom with two | Mit einem Finger drehen, mit zwei zoomen | Tourne avec un doigt, zoome avec deux | Gira con un dedo, amplía con dos | 单指旋转，双指缩放 |
| `rotMouse` | Поворачивайте мышью, увеличивайте колёсиком | Rotate with the mouse, zoom with the wheel | Rotate with the mouse, zoom with the wheel | Mit der Maus drehen, mit dem Rad zoomen | Tourne avec la souris, zoome avec la molette | Gira con el ratón, amplía con la rueda | 拖动鼠标旋转，滚轮缩放 |
| `dragTip` | Чтобы повернуть фигуру, нажмите «3D» | To rotate the solid, tap “3D” | To rotate the solid, tap “3D” | Zum Drehen auf „3D“ tippen | Pour faire tourner le solide, touche « 3D » | Para girar el cuerpo, toca «3D» | 要旋转图形，请点“3D” |
| `mErrPick` | Нажмите на сторону сечения, которая нарисована неверно. Помогает «3D». | Tap the side of the cross-section that is wrong. “3D” helps. | Tap the side of the cross-section that is wrong. “3D” helps. | Tippe auf die Seite, die falsch gezeichnet ist. „3D“ hilft. | Touche le côté de la section qui est mal tracé. « 3D » peut t’aider. | Toca el lado de la sección que está mal dibujado. «3D» ayuda. | 点一下画错的那条边。可以用“3D”帮助观察。 |
| `mErrSel` | Выбрана сторона {s}. Если уверены — «{bCheck}». | Side {s} is selected. If you are sure, tap “{bCheck}”. | Side {s} is selected. If you are sure, tap “{bCheck}.” | Seite {s} ist ausgewählt. Wenn du sicher bist: „{bCheck}“. | Côté [{s}] choisi. Si tu es sûr de toi : « {bCheck} ». | Lado {s} elegido. Si lo tienes claro, «{bCheck}». | 已选中边{s}。确定的话，点“{bCheck}”。 |
| `mOne` | Выбрана точка {a}. Отметьте вторую точку. | Point {a} is selected. Tap a second point. | Point {a} is selected. Tap a second point. | Punkt {a} ist ausgewählt. Tippe auf einen zweiten Punkt. | Point {a} choisi. Touche un deuxième point. | Punto {a} elegido. Toca un segundo punto. | 已选中点{a}。请点第二个点。 |
| `mLineAuto` | Отметьте две точки одной грани — через них пройдёт прямая. | Tap two points of one face to draw the line through them. | Tap two points of one face to draw the line through them. | Tippe auf zwei Punkte einer Fläche: Durch sie verläuft dann eine Gerade. | Touche deux points d’une même face : la droite passera par ces points. | Toca dos puntos de una misma cara: la recta pasará por ellos. | 点同一个面内的两个点，就会画出过这两点的直线。 |
| `mLineMan` | Отметьте две точки одной грани — пройдёт прямая. Пересечение прямых отмечайте нажатием на него. | Tap two points of one face to draw a line. To mark where two lines cross, tap that place. | Tap two points of one face to draw a line. To mark where two lines cross, tap that place. | Tippe auf zwei Punkte einer Fläche: Das gibt eine Gerade. Schnittpunkte markierst du durch Antippen. | Touche deux points d’une même face pour tracer une droite. Pour marquer une intersection, touche-la. | Toca dos puntos de una misma cara para trazar una recta. Para marcar un corte, tócalo. | 点同一个面内的两个点画直线。两直线的交点要自己点出来。 |
| `mPar0` | Отметьте две точки прямой-образца, потом точку, через которую провести параллельную. | Tap two points of the reference line, then the point the parallel goes through. | Tap two points of the reference line, then the point the parallel goes through. | Tippe auf zwei Punkte der Ausgangsgeraden, dann auf den Punkt, durch den die Parallele geht. | Touche deux points de la droite de référence, puis le point par lequel passe la parallèle. | Toca dos puntos de la recta de referencia y luego el punto por el que pasa la paralela. | 先点参照直线上的两个点，再点平行线要经过的点。 |
| `mPar1` | Образец: {a}… Отметьте вторую точку образца. | Reference line: {a}… Tap its second point. | Reference line: {a}… Tap its second point. | Ausgangsgerade: {a}… Tippe auf ihren zweiten Punkt. | Droite de référence : {a}… Touche son deuxième point. | Recta de referencia: {a}… Toca su segundo punto. | 参照直线：{a}… 请点第二个点。 |
| `mPar2` | Образец — {ab}. Теперь точка, через которую провести параллельную. | Reference line: {ab}. Now tap the point the parallel goes through. | Reference line: {ab}. Now tap the point the parallel goes through. | Ausgangsgerade: {ab}. Jetzt der Punkt, durch den die Parallele geht. | Droite de référence : ({ab}). Maintenant, le point par lequel passe la parallèle. | Recta de referencia: {ab}. Ahora, el punto por el que pasa la paralela. | 参照直线：{ab}。现在点平行线要经过的点。 |
| `mSec0` | Отмечайте вершины сечения по порядку обхода. | Tap the vertices of the cross-section in order around it. | Tap the vertices of the cross-section in order around it. | Tippe die Ecken der Schnittfigur der Reihe nach an. | Touche les sommets de la section dans l’ordre, en faisant le tour. | Toca los vértices de la sección en orden, siguiendo el contorno. | 沿着边界依次点截面的各个顶点。 |
| `mSecN` | Сечение {p} | Cross-section {p} | Cross-section {p} | Schnittfigur {p} | Section {p} | Sección {p} | 截面 {p} |
| `mAuto1` | Подсказка включена: точки пересечения ставятся сами. Такое решение не идёт в серию. | Hint on: intersection points appear by themselves. This does not count towards your streak. | Hint on: intersection points appear by themselves. This does not count toward your streak. | Hilfe an: Schnittpunkte erscheinen von selbst. Das zählt nicht für die Serie. | Aide activée : les points d’intersection apparaissent tout seuls. Cela ne compte pas pour la série. | Ayuda activada: los puntos de corte aparecen solos. Así no cuenta para la racha. | 提示已打开：交点会自动标出。这样解题不计入连对。 |
| `mAuto0` | Подсказка выключена: ребро продлевают прямой через две его точки, пересечение отмечают нажатием. | Hint off: extend an edge with a line through two of its points, and tap a crossing to mark it. | Hint off: extend an edge with a line through two of its points, and tap a crossing to mark it. | Hilfe aus: Eine Kante verlängerst du mit einer Geraden durch zwei ihrer Punkte, Schnittpunkte tippst du an. | Aide désactivée : pour prolonger une arête, trace la droite passant par deux de ses points ; pour marquer une intersection, touche-la. | Ayuda desactivada: prolonga una arista con la recta por dos de sus puntos y toca los cortes para marcarlos. | 提示已关闭：过棱上两点画直线来延长棱，交点要自己点出来。 |
| `mAutoOn` | Подсказка включена | Hint on | Hint on | Hilfe an | Aide activée | Ayuda activada | 提示已打开 |
| `mAutoOff` | Подсказка выключена | Hint off | Hint off | Hilfe aus | Aide désactivée | Ayuda desactivada | 提示已关闭 |
| `lThru` | через {a} параллельно {b} | the line through {a} parallel to {b} | the line through {a} parallel to {b} | die Gerade durch {a} parallel zu {b} | la droite passant par {a} et parallèle à ({b}) | la recta por {a} paralela a {b} | 过{a}且平行于{b}的直线 |
| `mCross` | Прямые {a} и {b} лежат в одной плоскости и пересекаются — отмечена точка {p}. | {a} and {b} lie in one plane and intersect: point {p} is marked. | {a} and {b} lie in one plane and intersect: point {p} is marked. | {a} und {b} liegen in einer Ebene und schneiden sich: Punkt {p} ist markiert. | {a} et {b} sont coplanaires et sécantes : le point {p} est marqué. | {a} y {b} están en un mismo plano y se cortan: punto {p} marcado. | {a}和{b}在同一平面内且相交，已标出点{p}。 |
| `mCrossF` | Прямые {a} и {b} лежат в одной плоскости {f} и пересекаются — отмечена точка {p}. | {a} and {b} lie in the plane {f} and intersect: point {p} is marked. | {a} and {b} lie in the plane {f} and intersect: point {p} is marked. | {a} und {b} liegen in der Ebene {f} und schneiden sich: Punkt {p} ist markiert. | {a} et {b} sont dans le plan ({f}) et sont sécantes : le point {p} est marqué. | {a} y {b} están en el plano {f} y se cortan: punto {p} marcado. | {a}和{b}都在平面{f}内且相交，已标出点{p}。 |
| `mSkew` | Прямые {a} и {b} скрещиваются: они не лежат в одной плоскости, и общей точки в пространстве у них нет. | {a} and {b} are skew lines: they do not lie in one plane, so in space they have no common point. | {a} and {b} are skew lines: they do not lie in one plane, so in space they have no common point. | {a} und {b} sind windschief: Sie liegen nicht in einer Ebene und haben im Raum keinen gemeinsamen Punkt. | {a} et {b} ne sont pas coplanaires : dans l’espace, elles n’ont aucun point commun. | {a} y {b} son rectas que se cruzan: no están en un mismo plano y en el espacio no tienen ningún punto común. | {a}和{b}是异面直线：它们不在同一平面内，在空间中没有公共点。 |
| `mParal` | Прямые {a} и {b} параллельны — общей точки нет. | {a} and {b} are parallel: they have no common point. | {a} and {b} are parallel: they have no common point. | {a} und {b} sind parallel: Es gibt keinen gemeinsamen Punkt. | {a} et {b} sont parallèles : elles n’ont aucun point commun. | {a} y {b} son paralelas: no tienen ningún punto común. | {a}和{b}平行，没有公共点。 |
| `mNoRef` | {a} и {b} не лежат в плоскости одной грани — такой прямой-образца нет. Начните заново. | {a} and {b} do not lie in the plane of one face, so this cannot be a reference line. Start again. | {a} and {b} do not lie in the plane of one face, so this cannot be a reference line. Start over. | {a} und {b} liegen nicht in der Ebene einer Fläche, das geht nicht als Ausgangsgerade. Beginne neu. | {a} et {b} ne sont pas dans le plan d’une même face : cette droite de référence est impossible. Recommence. | {a} y {b} no están en el plano de una misma cara: no sirve como recta de referencia. Empieza de nuevo. | {a}和{b}不在同一个面所在的平面内，不能作参照直线。请重新选。 |
| `mNoParC` | Точка {t} не лежит ни в одной грани, которой параллельна прямая {ab}, — параллельную здесь не провести. | Point {t} is not on any face parallel to the line {ab}, so the parallel cannot be drawn here. | Point {t} is not on any face parallel to the line {ab}, so the parallel cannot be drawn here. | Punkt {t} liegt in keiner Fläche, zu der die Gerade {ab} parallel ist. Hier geht keine Parallele. | Le point {t} n’est sur aucune face parallèle à la droite ({ab}) : on ne peut pas tracer la parallèle ici. | El punto {t} no está en ninguna cara paralela a la recta {ab}: aquí no se puede trazar la paralela. | 点{t}不在任何与直线{ab}平行的面内，这里不能作平行线。 |
| `mNoPar` | Параллельную проводят в грани, параллельной грани с прямой {ab}. Точка {t} в такой грани не лежит. | Draw the parallel on the face parallel to the one containing {ab}. Point {t} is not on such a face. | Draw the parallel on the face parallel to the one containing {ab}. Point {t} is not on such a face. | Die Parallele zeichnet man in der Fläche, die parallel zur Fläche mit {ab} ist. {t} liegt nicht in einer solchen Fläche. | On trace la parallèle sur la face parallèle à celle qui contient ({ab}). Le point {t} n’est pas sur une telle face. | La paralela se traza en la cara paralela a la que contiene {ab}. El punto {t} no está en esa cara. | 平行线要画在与{ab}所在的面平行的面内，而点{t}不在这样的面内。 |
| `mParEdge` | Через {t} параллельно {ab} проходит ребро {e} — оно уже на рисунке. | The edge {e} goes through {t} parallel to {ab}. It is already drawn. | The edge {e} goes through {t} parallel to {ab}. It is already drawn. | Durch {t} verläuft parallel zu {ab} die Kante {e}. Sie ist schon gezeichnet. | L’arête [{e}] passe par {t} parallèlement à ({ab}). Elle est déjà tracée. | Por {t} ya pasa la arista {e}, paralela a {ab}. Ya está dibujada. | 过{t}且平行于{ab}的就是棱{e}，图上已经有了。 |
| `mAllPicked` | Все вершины отмечены? Нажмите «{bCheck}». | Have you marked all the vertices? Tap “{bCheck}”. | Have you marked all the vertices? Tap “{bCheck}.” | Alle Ecken markiert? Tippe auf „{bCheck}“. | Tous les sommets sont marqués ? Touche « {bCheck} ». | ¿Has marcado todos los vértices? Toca «{bCheck}». | 顶点都点完了吗？请点“{bCheck}”。 |
| `mPicked` | Точка {a} уже отмечена. Чтобы убрать последнюю, нажмите на неё ещё раз. | Point {a} is already marked. To remove the last one, tap it again. | Point {a} is already marked. To remove the last one, tap it again. | Punkt {a} ist schon markiert. Den letzten entfernst du durch erneutes Antippen. | Le point {a} est déjà marqué. Pour enlever le dernier, touche-le encore une fois. | El punto {a} ya está marcado. Para quitar el último, tócalo otra vez. | 点{a}已经选过了。要取消最后一个点，再点它一次。 |
| `mExt` | Ребро {e} продлено. Теперь отметьте его пересечение с другой прямой этой плоскости. | The edge {e} is extended. Now mark where it meets another line of this plane. | The edge {e} is extended. Now mark where it meets another line of this plane. | Kante {e} ist verlängert. Markiere jetzt ihren Schnittpunkt mit einer anderen Geraden dieser Ebene. | L’arête [{e}] est prolongée. Marque maintenant son intersection avec une autre droite de ce plan. | Arista {e} prolongada. Marca ahora su corte con otra recta de ese plano. | 棱{e}已延长。现在标出它与该平面内另一条直线的交点。 |
| `mDrawn` | Проведена прямая {l}. | Line drawn: {l}. | Line drawn: {l}. | Gerade gezeichnet: {l}. | Droite tracée : {l}. | Recta trazada: {l}. | 已画出直线：{l}。 |
| `mDrawnPar` | Проведена прямая через {a} параллельно {b}. | Line drawn through {a}, parallel to {b}. | Line drawn through {a}, parallel to {b}. | Gerade durch {a} gezeichnet, parallel zu {b}. | Droite tracée par {a}, parallèle à ({b}). | Recta trazada por {a}, paralela a {b}. | 已过{a}画出{b}的平行线。 |
| `mNew` | one: Новая точка: {p}.<br>few: Новые точки: {p}.<br>many: Новые точки: {p}. | one: New point: {p}.<br>other: New points: {p}. | one: New point: {p}.<br>other: New points: {p}. | one: Neuer Punkt: {p}.<br>other: Neue Punkte: {p}. | one: Nouveau point : {p}.<br>other: Nouveaux points : {p}. | one: Punto nuevo: {p}.<br>other: Puntos nuevos: {p}. | other: 新的点：{p}。 |
| `mNoFace` | {a} и {b} не лежат в плоскости одной грани: прямая {ab} пойдёт сквозь фигуру, а не по грани. | {a} and {b} do not lie in the plane of one face: the line {ab} would go through the solid, not along a face. | {a} and {b} do not lie in the plane of one face: the line {ab} would go through the solid, not along a face. | {a} und {b} liegen nicht in der Ebene einer Fläche: Die Gerade {ab} ginge durch den Körper, nicht über eine Fläche. | {a} et {b} ne sont pas dans le plan d’une même face : la droite ({ab}) traverserait le solide au lieu de suivre une face. | {a} y {b} no están en el plano de una misma cara: la recta {ab} atravesaría el cuerpo en vez de ir por una cara. | {a}和{b}不在同一个面所在的平面内：直线{ab}会穿过几何体内部，而不在面上。 |
| `mIsEdge` | Это прямая {e} — она уже на рисунке. | This is the line {e}. It is already drawn. | This is the line {e}. It is already drawn. | Das ist die Gerade {e}. Sie ist schon gezeichnet. | C’est la droite ({e}). Elle est déjà tracée. | Es la recta {e}. Ya está dibujada. | 这就是直线{e}，图上已经有了。 |
| `mDup` | Такая прямая уже проведена. | This line is already drawn. | This line is already drawn. | Diese Gerade ist schon gezeichnet. | Cette droite est déjà tracée. | Esta recta ya está trazada. | 这条直线已经画过了。 |
| `mStuck` | Здесь помогут только «{bSol}» или «{bClear}» и новая попытка. | Only “{bSol}” will help here, or “{bClear}” and a new attempt. | Only “{bSol}” will help here, or “{bClear}” and a new attempt. | Hier hilft nur „{bSol}“ oder „{bClear}“ und ein neuer Versuch. | Ici, il reste « {bSol} », ou bien « {bClear} » et un nouvel essai. | Aquí solo queda «{bSol}», o «{bClear}» y volver a intentarlo. | 这里只能看“{bSol}”，或者“{bClear}”后重新来。 |
| `mShowSol` | Показать решение? Нажмите ещё раз. Задание не засчитается, серия начнётся сначала. | Show the solution? Tap again. This question will not count and your streak starts again. | Show the solution? Tap again. This problem will not count and your streak starts over. | Lösung zeigen? Tippe noch einmal. Die Aufgabe zählt dann nicht, die Serie beginnt neu. | Voir la solution ? Touche encore une fois. L’exercice ne comptera pas et la série repartira de zéro. | ¿Ver la solución? Toca otra vez. El ejercicio no contará y la racha empezará de cero. | 要看解答吗？请再点一次。这道题不计分，连对重新开始。 |
| `rOk` | **Верно!** | **Correct!** | **Correct!** | **Richtig!** | **Juste !** | **¡Correcto!** | **正确！** |
| `rBad` | **Неверно.** | **Not right.** | **Not right.** | **Falsch.** | **Ce n’est pas ça.** | **No es correcto.** | **不对。** |
| `rSec` | Сечение — {t} {p}. | The cross-section is the {t} {p}. | The cross-section is the {t} {p}. | Die Schnittfigur ist das {t} {p}. | La section est un {t} : {p}. | La sección es el {t} {p}. | 截面是{t}{p}。 |
| `rHint` | С подсказкой — в серию не идёт. | With a hint, so it does not count towards the streak. | With a hint, so it does not count toward the streak. | Mit Hilfe – zählt nicht für die Serie. | Avec l’aide : ne compte pas pour la série. | Con ayuda: no cuenta para la racha. | 用过提示，不计入连对。 |
| `rMast` | Тип освоен ✓ | Type mastered ✓ | Type mastered ✓ | Aufgabenart geschafft ✓ | Type maîtrisé ✓ | Tipo dominado ✓ | 这一类已掌握 ✓ |
| `rRow` | Серия: {a} из {b} | Streak: {a} of {b} | Streak: {a} of {b} | Serie: {a} von {b} | Série : {a} sur {b} | Racha: {a} de {b} | 连对：{a}/{b} |
| `rSideOk` | Сторона {s} построена правильно. | Side {s} is drawn correctly. | Side {s} is drawn correctly. | Seite {s} ist richtig gezeichnet. | Le côté [{s}] est bien tracé. | El lado {s} está bien dibujado. | 边{s}画得没有错。 |
| `rWrong` | one: Неверна сторона {s}.<br>few: Неверны стороны {s}.<br>many: Неверны стороны {s}. | one: The wrong side is {s}.<br>other: The wrong sides are {s}. | one: The wrong side is {s}.<br>other: The wrong sides are {s}. | one: Falsch ist die Seite {s}.<br>other: Falsch sind die Seiten {s}. | one: Le côté faux est {s}.<br>other: Les côtés faux sont {s}. | one: El lado incorrecto es {s}.<br>other: Los lados incorrectos son {s}. | other: 画错的边是{s}。 |
| `rHow` | Вот как строится сечение. | Here is how to construct it. | Here is how to construct it. | So wird die Schnittfigur konstruiert. | Voici comment construire la section. | Así se construye la sección. | 截面应该这样作。 |
| `yExtra` | Точка {p} — не вершина сечения. | Point {p} is not a vertex of the cross-section. | Point {p} is not a vertex of the cross-section. | Punkt {p} ist keine Ecke der Schnittfigur. | Le point {p} n’est pas un sommet de la section. | El punto {p} no es un vértice de la sección. | 点{p}不是截面的顶点。 |
| `yFew` | Не хватает вершин: у этого сечения их {k}. | Some vertices are missing: this cross-section has {k}. | Some vertices are missing: this cross-section has {k}. | Es fehlen Ecken: Diese Schnittfigur hat {k}. | Il manque des sommets : cette section en a {k}. | Faltan vértices: esta sección tiene {k}. | 顶点不够：这个截面有{k}个顶点。 |
| `yOrder` | Вершины отмечены не по порядку обхода. | The vertices are not in order around the cross-section. | The vertices are not in order around the cross-section. | Die Ecken sind nicht der Reihe nach markiert. | Les sommets ne sont pas marqués dans l’ordre. | Los vértices no están marcados en orden. | 顶点没有按边界顺序选。 |
| `yTwice` | Одна точка отмечена дважды. | One point is marked twice. | One point is marked twice. | Ein Punkt ist doppelt markiert. | Un point est marqué deux fois. | Un punto está marcado dos veces. | 有一个点选了两次。 |
| `stepK` | Шаг {a} из {b} | Step {a} of {b} | Step {a} of {b} | Schritt {a} von {b} | Étape {a} sur {b} | Paso {a} de {b} | 第 {a}/{b} 步 |
| `step0` | Условие | Given | Given | Gegeben | Énoncé | Datos | 已知 |
| `lsPassed` | ✓ пройден | ✓ done | ✓ done | ✓ fertig | ✓ faite | ✓ hecha | ✓ 已学 |
| `lsNot` | не пройден | not done yet | not done yet | noch offen | à faire | pendiente | 未学 |
| `lsKof` | Урок {a} из {b} | Lesson {a} of {b} | Lesson {a} of {b} | Lektion {a} von {b} | Leçon {a} sur {b} | Lección {a} de {b} | 第 {a}/{b} 课 |
| `lsEx` | Пример. | Example. | Example. | Beispiel. | Exemple. | Ejemplo. | 例题。 |
| `lsFlip` | Листайте шаги — рисунок меняется. | Go through the steps and watch the drawing change. | Go through the steps and watch the drawing change. | Blättere durch die Schritte: Die Zeichnung ändert sich mit. | Parcours les étapes : la figure change. | Recorre los pasos: la figura va cambiando. | 逐步翻看，图形会随之变化。 |
| `lsPractice` | Потренироваться: {t} | Practise: {t} | Practice: {t} | Üben: {t} | S’entraîner : {t} | Practicar: {t} | 练一练：{t} |
| `lsNext` | Следующий урок: {t} | Next lesson: {t} | Next lesson: {t} | Nächste Lektion: {t} | Leçon suivante : {t} | Siguiente lección: {t} | 下一课：{t} |
| `noName` | Ученик | Student | Student | Schüler/in | Élève | Estudiante | 学生 |
| `pcNone` | Это не код прогресса «Сечений». Код начинается с {code} | This is not a {app} progress code. The code starts with {code} | This is not a {app} progress code. The code starts with {code} | Das ist kein Fortschrittscode von {app}. Der Code beginnt mit {code} | Ce n’est pas un code de progression de {app}. Le code commence par {code} | No es un código de progreso de {app}. El código empieza por {code} | 这不是“{app}”的进度代码。代码以 {code} 开头 |
| `pcSum` | Код скопирован не целиком или с ошибкой. Скопируйте его ещё раз. | The code is incomplete or has a mistake. Copy it again. | The code is incomplete or has a mistake. Copy it again. | Der Code ist unvollständig oder fehlerhaft. Kopiere ihn noch einmal. | Le code est incomplet ou contient une erreur. Copie-le encore une fois. | El código está incompleto o tiene un error. Cópialo otra vez. | 代码不完整或有错误。请重新复制。 |
| `pcBad` | Код повреждён. | The code is damaged. | The code is damaged. | Der Code ist beschädigt. | Le code est abîmé. | El código está dañado. | 代码已损坏。 |

## Шаги решения, «Один шаг», «Найдите ошибку»

На языке интерфейса.

| Ключ | Русский | English (UK) | English (US) | Deutsch | Français | Español | 中文 |
|---|---|---|---|---|---|---|---|
| `wEdge` | {x} | {x} | {x} | {x} | [{x}] | {x} | {x} |
| `wLine` | {x} | {x} | {x} | {x} | ({x}) | {x} | {x} |
| `sGiven` | Дано: {g} Секущая плоскость ({p}) пересекает каждую грань не больше чем по одному отрезку — их и ищем. | Given: {g} The cutting plane ({p}) meets each face in at most one segment. These are what we look for. | Given: {g} The cutting plane ({p}) meets each face in at most one segment. These are what we look for. | Gegeben: {g} Die Schnittebene ({p}) schneidet jede Fläche in höchstens einer Strecke. Diese Strecken suchen wir. | On sait que : {g} Le plan de coupe ({p}) rencontre chaque face suivant un segment au plus. Ce sont ces segments que l’on cherche. | Datos: {g} El plano de corte ({p}) corta cada cara en un segmento como mucho. Esos segmentos son los que buscamos. | 已知：{g}截平面（{p}）与每个面最多交于一条线段，我们要找的就是这些线段。 |
| `sGivenPl` | Дано: {g} Секущая плоскость проходит через точку {a} параллельно плоскости {q}. Каждую грань она пересекает не больше чем по одному отрезку — их и ищем. | Given: {g} The cutting plane goes through {a} parallel to the plane {q}. It meets each face in at most one segment. These are what we look for. | Given: {g} The cutting plane goes through {a} parallel to the plane {q}. It meets each face in at most one segment. These are what we look for. | Gegeben: {g} Die Schnittebene geht durch {a} und ist parallel zur Ebene {q}. Sie schneidet jede Fläche in höchstens einer Strecke. Diese Strecken suchen wir. | On sait que : {g} Le plan de coupe passe par {a} et est parallèle au plan ({q}). Il rencontre chaque face suivant un segment au plus. Ce sont ces segments que l’on cherche. | Datos: {g} El plano de corte pasa por {a} y es paralelo al plano {q}. Corta cada cara en un segmento como mucho. Esos segmentos son los que buscamos. | 已知：{g}截平面过点{a}且平行于平面{q}。它与每个面最多交于一条线段，我们要找的就是这些线段。 |
| `sGivenLn` | Дано: {g} Секущая плоскость проходит через точки {a} параллельно прямой {q}. Каждую грань она пересекает не больше чем по одному отрезку — их и ищем. | Given: {g} The cutting plane goes through {a} parallel to the line {q}. It meets each face in at most one segment. These are what we look for. | Given: {g} The cutting plane goes through {a} parallel to the line {q}. It meets each face in at most one segment. These are what we look for. | Gegeben: {g} Die Schnittebene geht durch {a} und ist parallel zur Geraden {q}. Sie schneidet jede Fläche in höchstens einer Strecke. Diese Strecken suchen wir. | On sait que : {g} Le plan de coupe passe par {a} et est parallèle à la droite ({q}). Il rencontre chaque face suivant un segment au plus. Ce sont ces segments que l’on cherche. | Datos: {g} El plano de corte pasa por {a} y es paralelo a la recta {q}. Corta cada cara en un segmento como mucho. Esos segmentos son los que buscamos. | 已知：{g}截平面过点{a}且平行于直线{q}。它与每个面最多交于一条线段，我们要找的就是这些线段。 |
| `sEdge` | Вершины {a} и {b} лежат в секущей плоскости, значит, в ней лежит и всё ребро {e}: это сторона сечения. | The vertices {a} and {b} lie in the cutting plane, so the whole edge {e} lies in it too: it is a side of the cross-section. | The vertices {a} and {b} lie in the cutting plane, so the whole edge {e} lies in it too: it is a side of the cross-section. | Die Ecken {a} und {b} liegen in der Schnittebene, also liegt auch die ganze Kante {e} darin: Sie ist eine Seite der Schnittfigur. | Les sommets {a} et {b} sont dans le plan de coupe, donc toute l’arête [{e}] y est aussi : c’est un côté de la section. | Los vértices {a} y {b} están en el plano de corte, así que toda la arista {e} también está en él: es un lado de la sección. | 顶点{a}和{b}都在截平面内，所以整条棱{e}也在截平面内：它就是截面的一条边。 |
| `sExt` | Прямые {l} и {e} лежат в одной плоскости {f} — продлеваем их до пересечения в точке {x}. {x} лежит на {l}, значит, в секущей плоскости, и на прямой {e}, значит, в плоскости {g}. | The lines {l} and {e} lie in the same plane {f}, so we extend them until they meet at {x}. {x} lies on {l}, so it is in the cutting plane; it also lies on the line {e}, so it is in the plane {g}. | The lines {l} and {e} lie in the same plane {f}, so we extend them until they meet at {x}. {x} lies on {l}, so it is in the cutting plane; it also lies on the line {e}, so it is in the plane {g}. | Die Geraden {l} und {e} liegen in derselben Ebene {f}. Wir verlängern sie bis zum Schnittpunkt {x}. {x} liegt auf {l}, also in der Schnittebene, und auf der Geraden {e}, also in der Ebene {g}. | Les droites ({l}) et ({e}) sont dans le même plan ({f}) : on les prolonge jusqu’à leur intersection {x}. {x} est sur ({l}), donc dans le plan de coupe, et sur ({e}), donc dans le plan ({g}). | Las rectas {l} y {e} están en el mismo plano {f}: las prolongamos hasta que se corten en {x}. {x} está en {l}, luego está en el plano de corte, y está en la recta {e}, luego está en el plano {g}. | 直线{l}和{e}在同一平面{f}内，把它们延长，相交于点{x}。{x}在{l}上，所以在截平面内；{x}又在直线{e}上，所以也在平面{g}内。 |
| `sJoin` | {a} и {b} лежат в одной грани {f} — соединяем. Секущая плоскость и плоскость грани пересекаются по прямой {ab}, поэтому отрезок {ab} — сторона сечения. | {a} and {b} lie on the same face {f}, so we join them. The cutting plane meets the plane of this face in the line {ab}, so the segment {ab} is a side of the cross-section. | {a} and {b} lie on the same face {f}, so we connect them. The cutting plane meets the plane of this face in the line {ab}, so the segment {ab} is a side of the cross-section. | {a} und {b} liegen in derselben Fläche {f}, wir verbinden sie. Die Schnittebene und die Ebene dieser Fläche schneiden sich in der Geraden {ab}, also ist die Strecke {ab} eine Seite der Schnittfigur. | {a} et {b} sont sur la même face {f} : on les relie. Le plan de coupe et le plan de cette face se coupent suivant la droite ({ab}), donc le segment [{ab}] est un côté de la section. | {a} y {b} están en la misma cara {f}: los unimos. El plano de corte y el plano de esa cara se cortan en la recta {ab}, así que el segmento {ab} es un lado de la sección. | {a}和{b}在同一个面{f}内，连接{ab}。截平面与这个面所在平面的交线是直线{ab}，所以线段{ab}是截面的一条边。 |
| `sLine` | {a} и {b} лежат в плоскости грани {f} — проводим прямую {ab}: по ней секущая плоскость пересекает эту плоскость. {ab} {hits}: {sn} — сторона сечения. | {a} and {b} lie in the plane of the face {f}, so we draw the line {ab}: the cutting plane meets this plane in it. {ab} {hits}: {sn} is a side of the cross-section. | {a} and {b} lie in the plane of the face {f}, so we draw the line {ab}: the cutting plane meets this plane in it. {ab} {hits}: {sn} is a side of the cross-section. | {a} und {b} liegen in der Ebene der Fläche {f}. Wir zeichnen die Gerade {ab}: In ihr schneidet die Schnittebene diese Ebene. {ab} {hits}: {sn} ist eine Seite der Schnittfigur. | {a} et {b} sont dans le plan de la face {f} : on trace la droite ({ab}), intersection de ce plan avec le plan de coupe. ({ab}) {hits} : [{sn}] est un côté de la section. | {a} y {b} están en el plano de la cara {f}: trazamos la recta {ab}, en la que el plano de corte corta ese plano. {ab} {hits}: {sn} es un lado de la sección. | {a}和{b}都在面{f}所在的平面内，作直线{ab}：它就是截平面与该平面的交线。{ab}{hits}：{sn}是截面的一条边。 |
| `sTrace` | {a} и {b} лежат в плоскости {f} — проводим прямую {ab}. Это след: по ней секущая плоскость пересекает плоскость {f}. Саму грань {f} сечение не задевает — прямая нужна, чтобы найти новые точки. | {a} and {b} lie in the plane {f}, so we draw the line {ab}. This is a trace: the cutting plane meets the plane {f} in it. The cross-section does not touch the face {f} itself; we need the line to find new points. | {a} and {b} lie in the plane {f}, so we draw the line {ab}. This is a trace: the cutting plane meets the plane {f} in it. The cross-section does not touch the face {f} itself; we need the line to find new points. | {a} und {b} liegen in der Ebene {f}. Wir zeichnen die Gerade {ab}. Das ist eine Spurgerade: In ihr schneidet die Schnittebene die Ebene {f}. Die Fläche {f} selbst wird nicht geschnitten; wir brauchen die Gerade, um neue Punkte zu finden. | {a} et {b} sont dans le plan ({f}) : on trace la droite ({ab}). C’est une trace : l’intersection du plan de coupe avec le plan ({f}). La section ne touche pas la face {f} elle-même ; cette droite sert à trouver de nouveaux points. | {a} y {b} están en el plano {f}: trazamos la recta {ab}. Es una traza: en ella el plano de corte corta el plano {f}. La sección no toca la cara {f}; la recta sirve para hallar puntos nuevos. | {a}和{b}都在平面{f}内，作直线{ab}。这是一条迹线，即截平面与平面{f}的交线。截面并不经过面{f}本身，作这条直线是为了找到新的点。 |
| `hE` | one: пересекает ребро {e} в точке {p}<br>few: пересекает рёбра {e} в точках {p}<br>many: пересекает рёбра {e} в точках {p} | one: meets the edge {e} at {p}<br>other: meets the edges {e} at {p} | one: meets the edge {e} at {p}<br>other: meets the edges {e} at {p} | one: schneidet die Kante {e} in {p}<br>other: schneidet die Kanten {e} in {p} | one: coupe l’arête {e} en {p}<br>other: coupe les arêtes {e} en {p} | one: corta la arista {e} en {p}<br>other: corta las aristas {e} en {p} | other: 与棱{e}交于点{p} |
| `hV` | one: проходит через вершину {v}<br>few: проходит через вершины {v}<br>many: проходит через вершины {v} | one: passes through the vertex {v}<br>other: passes through the vertices {v} | one: passes through the vertex {v}<br>other: passes through the vertices {v} | one: verläuft durch die Ecke {v}<br>other: verläuft durch die Ecken {v} | one: passe par le sommet {v}<br>other: passe par les sommets {v} | one: pasa por el vértice {v}<br>other: pasa por los vértices {v} | other: 经过顶点{v} |
| `wPar` | Грани {g} и {f} параллельны, а секущая плоскость пересекает параллельные плоскости по параллельным прямым. | The faces {g} and {f} are parallel, and the cutting plane meets parallel planes in parallel lines. | The faces {g} and {f} are parallel, and the cutting plane meets parallel planes in parallel lines. | Die Flächen {g} und {f} sind parallel, und die Schnittebene schneidet parallele Ebenen in parallelen Geraden. | Les faces {g} et {f} sont parallèles, et le plan de coupe rencontre des plans parallèles suivant des droites parallèles. | Las caras {g} y {f} son paralelas, y el plano de corte corta planos paralelos en rectas paralelas. | 面{g}与面{f}平行，而截平面与两个平行平面的交线互相平行。 |
| `wPl` | Секущая плоскость параллельна плоскости {q}. Плоскость {f} пересекает параллельные плоскости по параллельным прямым, причём плоскость {q} — по прямой {ab}. | The cutting plane is parallel to the plane {q}. The plane {f} meets parallel planes in parallel lines, and it meets the plane {q} in the line {ab}. | The cutting plane is parallel to the plane {q}. The plane {f} meets parallel planes in parallel lines, and it meets the plane {q} in the line {ab}. | Die Schnittebene ist parallel zur Ebene {q}. Die Ebene {f} schneidet parallele Ebenen in parallelen Geraden, und zwar die Ebene {q} in der Geraden {ab}. | Le plan de coupe est parallèle au plan ({q}). Le plan ({f}) rencontre des plans parallèles suivant des droites parallèles, et il coupe le plan ({q}) suivant la droite ({ab}). | El plano de corte es paralelo al plano {q}. El plano {f} corta planos paralelos en rectas paralelas, y corta el plano {q} en la recta {ab}. | 截平面与平面{q}平行。平面{f}与两个平行平面的交线互相平行，而它与平面{q}的交线是直线{ab}。 |
| `wPlS` | Плоскость {f} пересекает {q} по прямой {ab}, а секущую (она параллельна {q}) — по прямой, параллельной {ab}. | The plane {f} meets {q} in the line {ab}, so it meets the cutting plane (which is parallel to {q}) in a line parallel to {ab}. | The plane {f} meets {q} in the line {ab}, so it meets the cutting plane (which is parallel to {q}) in a line parallel to {ab}. | Die Ebene {f} schneidet {q} in der Geraden {ab}, also die Schnittebene (parallel zu {q}) in einer Parallelen zu {ab}. | Le plan ({f}) coupe ({q}) suivant ({ab}), donc il coupe le plan de coupe, parallèle à ({q}), suivant une parallèle à ({ab}). | El plano {f} corta {q} en la recta {ab}, así que corta el plano de corte (paralelo a {q}) en una paralela a {ab}. | 平面{f}与{q}的交线是{ab}，而截平面平行于{q}，所以平面{f}与截平面的交线平行于{ab}。 |
| `wPl2` | Плоскость {q} пересекает грань {g} по прямой {ab}. Грань {f} параллельна грани {g}, а секущая плоскость параллельна плоскости {q} — значит, и её след на {f} параллелен {ab}. | The plane {q} meets the face {g} in the line {ab}. The face {f} is parallel to the face {g}, and the cutting plane is parallel to the plane {q}, so its trace on {f} is parallel to {ab} too. | The plane {q} meets the face {g} in the line {ab}. The face {f} is parallel to the face {g}, and the cutting plane is parallel to the plane {q}, so its trace on {f} is parallel to {ab} too. | Die Ebene {q} schneidet die Fläche {g} in der Geraden {ab}. Die Fläche {f} ist parallel zu {g} und die Schnittebene parallel zur Ebene {q}, also ist auch ihre Spurgerade in {f} parallel zu {ab}. | Le plan ({q}) coupe la face {g} suivant la droite ({ab}). La face {f} est parallèle à la face {g} et le plan de coupe est parallèle au plan ({q}), donc sa trace sur {f} est aussi parallèle à ({ab}). | El plano {q} corta la cara {g} en la recta {ab}. La cara {f} es paralela a la cara {g} y el plano de corte es paralelo al plano {q}, así que su traza en {f} también es paralela a {ab}. | 平面{q}与面{g}的交线是{ab}。面{f}平行于面{g}，截平面平行于平面{q}，所以截平面在面{f}上的迹线也平行于{ab}。 |
| `wPl2S` | Секущая плоскость параллельна {q}, грань {f} параллельна {g}, а там плоскость {q} проходит по {ab}. | The cutting plane is parallel to {q}, and the face {f} is parallel to {g}, where the plane {q} runs along {ab}. | The cutting plane is parallel to {q}, and the face {f} is parallel to {g}, where the plane {q} runs along {ab}. | Die Schnittebene ist parallel zu {q}, die Fläche {f} parallel zu {g}, und dort verläuft die Ebene {q} entlang {ab}. | Le plan de coupe est parallèle à ({q}), la face {f} est parallèle à {g}, que le plan ({q}) coupe suivant ({ab}). | El plano de corte es paralelo a {q}, y la cara {f} es paralela a {g}, donde el plano {q} va por {ab}. | 截平面平行于{q}，面{f}平行于面{g}，而平面{q}与面{g}交于{ab}。 |
| `wLn` | Прямая {ab} параллельна секущей плоскости и лежит в плоскости {f}. Значит, эти две плоскости пересекаются по прямой, параллельной {ab}. | The line {ab} is parallel to the cutting plane and lies in the plane {f}. So these two planes meet in a line parallel to {ab}. | The line {ab} is parallel to the cutting plane and lies in the plane {f}. So these two planes meet in a line parallel to {ab}. | Die Gerade {ab} ist parallel zur Schnittebene und liegt in der Ebene {f}. Also schneiden sich diese beiden Ebenen in einer Parallelen zu {ab}. | La droite ({ab}) est parallèle au plan de coupe et contenue dans le plan ({f}). Ces deux plans se coupent donc suivant une droite parallèle à ({ab}). | La recta {ab} es paralela al plano de corte y está en el plano {f}. Por eso los dos planos se cortan en una recta paralela a {ab}. | 直线{ab}平行于截平面，且在平面{f}内，所以这两个平面的交线平行于{ab}。 |
| `wLnS` | {ab} лежит в плоскости {f} и параллельна секущей плоскости — значит, эти плоскости пересекаются по прямой, параллельной {ab}. | {ab} lies in the plane {f} and is parallel to the cutting plane, so these planes meet in a line parallel to {ab}. | {ab} lies in the plane {f} and is parallel to the cutting plane, so these planes meet in a line parallel to {ab}. | {ab} liegt in der Ebene {f} und ist parallel zur Schnittebene. Also schneiden sich diese Ebenen in einer Parallelen zu {ab}. | ({ab}) est dans le plan ({f}) et parallèle au plan de coupe : ces plans se coupent donc suivant une parallèle à ({ab}). | {ab} está en el plano {f} y es paralela al plano de corte: los dos planos se cortan en una paralela a {ab}. | {ab}在平面{f}内且平行于截平面，所以这两个平面的交线平行于{ab}。 |
| `wLn2` | Прямая {ab} параллельна и секущей плоскости, и плоскости {f} — значит, параллельна и прямой, по которой они пересекаются. | The line {ab} is parallel to both the cutting plane and the plane {f}, so it is parallel to the line in which they meet. | The line {ab} is parallel to both the cutting plane and the plane {f}, so it is parallel to the line in which they meet. | Die Gerade {ab} ist parallel zur Schnittebene und zur Ebene {f}, also auch zu deren Schnittgeraden. | La droite ({ab}) est parallèle au plan de coupe et au plan ({f}), donc à leur droite d’intersection. | La recta {ab} es paralela al plano de corte y al plano {f}, así que también lo es a la recta en que se cortan. | 直线{ab}既平行于截平面，又平行于平面{f}，所以也平行于它们的交线。 |
| `sParEdge` | Через {t} параллельно {r} проходит ребро {e} — оно и есть сторона сечения. | The edge {e} goes through {t} parallel to {r}, so it is a side of the cross-section. | The edge {e} goes through {t} parallel to {r}, so it is a side of the cross-section. | Durch {t} verläuft parallel zu {r} die Kante {e}. Sie ist eine Seite der Schnittfigur. | L’arête [{e}] passe par {t} parallèlement à ({r}) : c’est un côté de la section. | La arista {e} pasa por {t} y es paralela a {r}: es un lado de la sección. | 过{t}且平行于{r}的正是棱{e}，它就是截面的一条边。 |
| `sPar` | Проводим через {t} прямую, параллельную {r}. | We draw the line through {t} parallel to {r}. | We draw the line through {t} parallel to {r}. | Wir zeichnen durch {t} die Parallele zu {r}. | On trace par {t} la parallèle à ({r}). | Trazamos por {t} la paralela a {r}. | 过{t}作{r}的平行线。 |
| `sParHits` | Она {hits}: {sn} — сторона сечения. | It {hits}: {sn} is a side of the cross-section. | It {hits}: {sn} is a side of the cross-section. | Sie {hits}: {sn} ist eine Seite der Schnittfigur. | Elle {hits} : [{sn}] est un côté de la section. | Esta {hits}: {sn} es un lado de la sección. | 它{hits}：{sn}是截面的一条边。 |
| `sParThru` | Она проходит через {p}: {sn} — сторона сечения. | It passes through {p}: {sn} is a side of the cross-section. | It passes through {p}: {sn} is a side of the cross-section. | Sie verläuft durch {p}: {sn} ist eine Seite der Schnittfigur. | Elle passe par {p} : [{sn}] est un côté de la section. | Esta pasa por {p}: {sn} es un lado de la sección. | 它经过{p}：{sn}是截面的一条边。 |
| `sMiss` | Саму грань {f} сечение не задевает — прямая нужна, чтобы найти новые точки. | The cross-section does not touch the face {f} itself; we need the line to find new points. | The cross-section does not touch the face {f} itself; we need the line to find new points. | Die Fläche {f} selbst wird nicht geschnitten; wir brauchen die Gerade, um neue Punkte zu finden. | La section ne touche pas la face {f} elle-même ; cette droite sert à trouver de nouveaux points. | La sección no toca la cara {f}; la recta sirve para hallar puntos nuevos. | 截面并不经过面{f}本身，作这条直线是为了找到新的点。 |
| `sEnd` | Все стороны найдены. Сечение — {t} {p}. | All the sides are found. The cross-section is the {t} {p}. | All the sides are found. The cross-section is the {t} {p}. | Alle Seiten sind gefunden. Die Schnittfigur ist das {t} {p}. | Tous les côtés sont trouvés. La section est un {t} : {p}. | Ya tenemos todos los lados. La sección es el {t} {p}. | 所有的边都找到了。截面是{t}{p}。 |
| `sEndPar` | Проверка: стороны на параллельных гранях параллельны ({l}). | Check: the sides on parallel faces are parallel ({l}). | Check: the sides on parallel faces are parallel ({l}). | Probe: Die Seiten in parallelen Flächen sind parallel ({l}). | Vérification : les côtés situés sur des faces parallèles sont parallèles ({l}). | Comprobación: los lados en caras paralelas son paralelos ({l}). | 检验：平行的面上的边互相平行（{l}）。 |
| `parItem` | {a} ∥ {b} | {a} ∥ {b} | {a} ∥ {b} | {a} ∥ {b} | ({a}) // ({b}) | {a} ∥ {b} | {a} ∥ {b} |
| `oEdge` | Ребро {e} — сторона сечения: грани {g} и {f} параллельны. | The edge {e} is a side of the cross-section: the faces {g} and {f} are parallel. | The edge {e} is a side of the cross-section: the faces {g} and {f} are parallel. | Die Kante {e} ist eine Seite der Schnittfigur: Die Flächen {g} und {f} sind parallel. | L’arête [{e}] est un côté de la section : les faces {g} et {f} sont parallèles. | La arista {e} es un lado de la sección: las caras {g} y {f} son paralelas. | 棱{e}是截面的一条边：面{g}与面{f}平行。 |
| `oAll` | Все вершины сечения найдены: {l}. Отметьте их по порядку обхода и нажмите «{bCheck}». | All the vertices are found: {l}. Tap them in order around the cross-section, then “{bCheck}”. | All the vertices are found: {l}. Tap them in order around the cross-section, then “{bCheck}.” | Alle Ecken sind gefunden: {l}. Tippe sie der Reihe nach an und dann auf „{bCheck}“. | Tous les sommets sont trouvés : {l}. Touche-les dans l’ordre, puis « {bCheck} ». | Ya están todos los vértices: {l}. Tócalos en orden y pulsa «{bCheck}». | 截面的顶点都找到了：{l}。请沿边界依次点它们，再点“{bCheck}”。 |
| `oSide` | {s} — сторона сечения. | {s} is a side of the cross-section. | {s} is a side of the cross-section. | {s} ist eine Seite der Schnittfigur. | [{s}] est un côté de la section. | {s} es un lado de la sección. | {s}是截面的一条边。 |
| `oNew` | one: Новая вершина — {p}.<br>few: Новые вершины — {p}.<br>many: Новые вершины — {p}. | one: New vertex: {p}.<br>other: New vertices: {p}. | one: New vertex: {p}.<br>other: New vertices: {p}. | one: Neue Ecke: {p}.<br>other: Neue Ecken: {p}. | one: Nouveau sommet : {p}.<br>other: Nouveaux sommets : {p}. | one: Vértice nuevo: {p}.<br>other: Vértices nuevos: {p}. | other: 新顶点：{p}。 |
| `oDrawn` | Проведённая прямая | The line you drew | The line you drew | Die gezeichnete Gerade | La droite tracée | La recta trazada | 已画的直线 |
| `oX` | {l} и {e} лежат в одной плоскости {f} — продлеваем их до пересечения. Точка {x} лежит и на {e}, и в секущей плоскости. | {l} and {e} lie in the same plane {f}, so we extend them until they meet. Point {x} lies both on {e} and in the cutting plane. | {l} and {e} lie in the same plane {f}, so we extend them until they meet. Point {x} lies both on {e} and in the cutting plane. | {l} und {e} liegen in derselben Ebene {f}. Wir verlängern sie bis zum Schnittpunkt. {x} liegt auf {e} und in der Schnittebene. | {l} et ({e}) sont dans le même plan ({f}) : on les prolonge jusqu’à leur intersection. Le point {x} est à la fois sur ({e}) et dans le plan de coupe. | {l} y {e} están en el mismo plano {f}: las prolongamos hasta que se corten. El punto {x} está en {e} y también en el plano de corte. | {l}和{e}在同一平面{f}内，延长后相交。点{x}既在{e}上，又在截平面内。 |
| `oJoin` | {a} и {b} лежат в плоскости грани {f} — соединяем. | {a} and {b} lie in the plane of the face {f}, so we join them. | {a} and {b} lie in the plane of the face {f}, so we connect them. | {a} und {b} liegen in der Ebene der Fläche {f}, wir verbinden sie. | {a} et {b} sont dans le plan de la face {f} : on les relie. | {a} y {b} están en el plano de la cara {f}: los unimos. | {a}和{b}都在面{f}所在的平面内，连接它们。 |
| `oTrace` | {a} и {b} лежат в плоскости {f}: прямая {ab} — след секущей плоскости, он даёт точки на продолжениях рёбер. | {a} and {b} lie in the plane {f}: the line {ab} is a trace of the cutting plane and gives points on the extended edges. | {a} and {b} lie in the plane {f}: the line {ab} is a trace of the cutting plane and gives points on the extended edges. | {a} und {b} liegen in der Ebene {f}: Die Gerade {ab} ist eine Spurgerade und liefert Punkte auf den verlängerten Kanten. | {a} et {b} sont dans le plan ({f}) : la droite ({ab}) est une trace du plan de coupe, elle donne des points sur les arêtes prolongées. | {a} y {b} están en el plano {f}: la recta {ab} es una traza del plano de corte y da puntos en las prolongaciones de las aristas. | {a}和{b}都在平面{f}内：直线{ab}是截平面的一条迹线，由它可得到棱的延长线上的点。 |
| `oPar` | Грани {g} и {f} параллельны — их сечения параллельны. Через {t} проводим прямую, параллельную {ab}. | The faces {g} and {f} are parallel, so the plane cuts them along parallel lines. We draw the line through {t} parallel to {ab}. | The faces {g} and {f} are parallel, so the plane cuts them along parallel lines. We draw the line through {t} parallel to {ab}. | Die Flächen {g} und {f} sind parallel, also schneidet die Schnittebene sie in parallelen Geraden. Wir zeichnen durch {t} die Parallele zu {ab}. | Les faces {g} et {f} sont parallèles : le plan les coupe suivant des droites parallèles. On trace par {t} la parallèle à ({ab}). | Las caras {g} y {f} son paralelas, así que el plano las corta en rectas paralelas. Trazamos por {t} la paralela a {ab}. | 面{g}与面{f}平行，所以截平面与这两个面相交所得的两条交线互相平行。过{t}作{ab}的平行线。 |
| `oCond` | Проводим такую прямую через {t}. | So we draw the parallel through {t}. | So we draw the parallel through {t}. | Wir zeichnen die Parallele durch {t}. | On trace donc la parallèle passant par {t}. | Trazamos entonces la paralela por {t}. | 过{t}作它的平行线。 |
| `eCut` | Точки {a} и {b} не лежат в одной грани: отрезок {ab} идёт внутри фигуры, а стороны сечения лежат на гранях. Здесь пропущена вершина на ребре {e}. | The points {a} and {b} do not lie on one face: the segment {ab} goes inside the solid, but the sides of a cross-section lie on faces. A vertex on the edge {e} is missing here. | The points {a} and {b} do not lie on one face: the segment {ab} goes inside the solid, but the sides of a cross-section lie on faces. A vertex on the edge {e} is missing here. | {a} und {b} liegen in keiner gemeinsamen Fläche: {ab} verläuft im Körperinneren, die Seiten einer Schnittfigur liegen aber auf Flächen. Es fehlt eine Ecke auf der Kante {e}. | {a} et {b} ne sont pas sur une même face : [{ab}] passe à l’intérieur du solide, alors que les côtés d’une section sont sur les faces. Il manque un sommet sur l’arête [{e}]. | {a} y {b} no están en una misma cara: {ab} va por dentro del cuerpo, y los lados de una sección están en las caras. Falta un vértice en la arista {e}. | 点{a}和{b}不在同一个面内：线段{ab}在几何体内部，而截面的边都在各个面上。这里漏掉了棱{e}上的一个顶点。 |
| `eMove` | Грани {g} и {f} параллельны, поэтому стороны {s} и {u} должны быть параллельны, а здесь это не так. Вершина {p} построена неверно. | The faces {g} and {f} are parallel, so the sides {s} and {u} must be parallel, but here they are not. The vertex {p} is wrong. | The faces {g} and {f} are parallel, so the sides {s} and {u} must be parallel, but here they are not. The vertex {p} is wrong. | Die Flächen {g} und {f} sind parallel, also müssten auch die Seiten {s} und {u} parallel sein. Hier sind sie es nicht. Die Ecke {p} ist falsch. | Les faces {g} et {f} sont parallèles, donc les côtés [{s}] et [{u}] doivent être parallèles. Ici, ils ne le sont pas. Le sommet {p} est mal placé. | Las caras {g} y {f} son paralelas, así que los lados {s} y {u} deben ser paralelos, y aquí no lo son. El vértice {p} está mal construido. | 面{g}与面{f}平行，所以边{s}与{u}应当平行，但这里不平行。顶点{p}作错了。 |
| `eTwice` | Эти стороны лежат в одной грани {f}, а две плоскости пересекаются по одной прямой: на грани — не больше одной стороны сечения. {a} и {b} надо соединить сразу. | These sides lie on the same face {f}, but two planes meet in one line, so a face has at most one side of the cross-section. {a} and {b} must be joined directly. | These sides lie on the same face {f}, but two planes meet in one line, so a face has at most one side of the cross-section. {a} and {b} must be connected directly. | Diese Seiten liegen in derselben Fläche {f}. Zwei Ebenen schneiden sich aber in nur einer Geraden: höchstens eine Seite pro Fläche. Verbinde {a} und {b} direkt. | Ces côtés sont sur la même face {f}. Or deux plans se coupent suivant une seule droite : au plus un côté par face. Il faut relier {a} et {b} directement. | Estos lados están en la misma cara {f}, pero dos planos se cortan en una sola recta: como mucho un lado por cara. Hay que unir {a} y {b} directamente. | 这两条边在同一个面{f}内，而两个平面只有一条交线：每个面上最多有截面的一条边。应当直接连接{a}和{b}。 |

## Аккаунты, вход, «Ученик» и «Настройки»

На языке интерфейса; файл `04-words-accounts.js` переносится в другие тренажёры без правок.

| Ключ | Русский | English (UK) | English (US) | Deutsch | Français | Español | 中文 |
|---|---|---|---|---|---|---|---|
| `acc1` | На уроке | Lessons | Lessons | Im Unterricht | Cours | En clase | 上课 |
| `acc2` | Домашка | Homework | Homework | Hausaufgaben | Devoirs | Deberes | 作业 |
| `acc3` | Самостоятельно | Self-study | Self-study | Selbstständig | En autonomie | Trabajo autónomo | 自主练习 |
| `accTitle` | Аккаунт | Account | Account | Konto | Compte | Cuenta | 账号 |
| `accLine` | Аккаунт: | Account: | Account: | Konto: | Compte : | Cuenta: | 账号： |
| `accReport` | Аккаунт: {a}. | Account: {a}. | Account: {a}. | Konto: {a}. | Compte : {a}. | Cuenta: {a}. | 账号：{a}。 |
| `accPick` | Код принят. Какой аккаунт подключить к профилю «{name}»? У каждого аккаунта свой прогресс. | Code accepted. Which account should “{name}” use? Each account has its own progress. | Code accepted. Which account should “{name}” use? Each account has its own progress. | Code angenommen. Welches Konto soll das Profil „{name}“ nutzen? Jedes Konto hat seinen eigenen Fortschritt. | Code accepté. Quel compte veux-tu utiliser pour le profil « {name} » ? Chaque compte a sa propre progression. | Código aceptado. ¿Qué cuenta quieres usar para el perfil «{name}»? Cada cuenta tiene su propio progreso. | 代码正确。“{name}”要使用哪个账号？每个账号的进度是分开的。 |
| `accPickOther` | Профиль «{name}» сейчас в аккаунте «{a}». У каждого аккаунта свой прогресс. | “{name}” is in the “{a}” account now. Each account has its own progress. | “{name}” is in the “{a}” account now. Each account has its own progress. | Das Profil „{name}“ ist gerade im Konto „{a}“. Jedes Konto hat seinen eigenen Fortschritt. | Le profil « {name} » est actuellement dans le compte « {a} ». Chaque compte a sa propre progression. | El perfil «{name}» está ahora en la cuenta «{a}». Cada cuenta tiene su propio progreso. | “{name}”现在使用“{a}”账号。每个账号的进度是分开的。 |
| `accEmpty` | Пока пусто | Nothing here yet | Nothing here yet | Noch leer | Encore vide | Todavía vacía | 还没有进度 |
| `accDone` | {n}, верно {p} | {n}, {p} correct | {n}, {p} correct | {n}, {p} richtig | {n}, {p} de bonnes réponses | {n}, {p} correcto | {n}，正确率 {p} |
| `accToday` | сегодня | today | today | heute | aujourd’hui | hoy | 今天 |
| `accTaken` | Уже на этом устройстве: профиль «{name}» | Already on this device: “{name}” | Already on this device: “{name}” | Schon auf diesem Gerät: Profil „{name}“ | Déjà sur cet appareil : profil « {name} » | Ya está en este dispositivo: perfil «{name}» | 这台设备上已经有了：“{name}” |
| `accAll` | Получить все сразу ({k}) | Get them all ({k}) | Get them all ({k}) | Alle auf einmal holen ({k}) | Tout récupérer ({k}) | Obtenerlas todas ({k}) | 全部打开（{k} 个） |
| `accAllHint` | Каждый аккаунт с прогрессом откроется отдельным профилем. | Each account with progress will open as a separate profile. | Each account with progress will open as a separate profile. | Jedes Konto mit Fortschritt wird als eigenes Profil geöffnet. | Chaque compte avec une progression s’ouvrira dans un profil à part. | Cada cuenta con progreso se abrirá en un perfil aparte. | 每个有进度的账号都会单独打开。 |
| `accSure` | Аккаунт «{a}» | The “{a}” account | The “{a}” account | Konto „{a}“ | Compte « {a} » | Cuenta «{a}» | “{a}”账号 |
| `accJoin` | В профиле «{name}» уже есть прогресс: {n}. Он добавится в аккаунт «{a}». | “{name}” already has progress: {n}. It will be added to the “{a}” account. | “{name}” already has progress: {n}. It will be added to the “{a}” account. | Im Profil „{name}“ gibt es schon Fortschritt: {n}. Er kommt zum Konto „{a}“ dazu. | Le profil « {name} » a déjà une progression : {n}. Elle s’ajoutera au compte « {a} ». | El perfil «{name}» ya tiene progreso: {n}. Se añadirá a la cuenta «{a}». | “{name}”已经有进度：{n}。这些进度会加到“{a}”账号里。 |
| `accJoinThere` | Там сейчас {n}. Дважды ничего не засчитается. | That account now has {n}. Nothing will be counted twice. | That account now has {n}. Nothing will be counted twice. | Dort steht jetzt: {n}. Nichts wird doppelt gezählt. | Ce compte contient déjà : {n}. Rien ne sera compté deux fois. | Esa cuenta ya tiene {n}. Nada se contará dos veces. | 那个账号里现在有 {n}。不会重复计算。 |
| `accMove` | Профиль «{name}» перейдёт из аккаунта «{a}» в аккаунт «{b}». | “{name}” will move from the “{a}” account to the “{b}” account. | “{name}” will move from the “{a}” account to the “{b}” account. | Das Profil „{name}“ wechselt vom Konto „{a}“ zum Konto „{b}“. | Le profil « {name} » passera du compte « {a} » au compte « {b} ». | El perfil «{name}» pasará de la cuenta «{a}» a la cuenta «{b}». | “{name}”会从“{a}”账号换到“{b}”账号。 |
| `accMoveOldCode` | Прогресс «{a}» ({n}) останется в облаке под прежним личным кодом. | The “{a}” progress ({n}) will stay in the cloud under the old personal code. | The “{a}” progress ({n}) will stay in the cloud under the old personal code. | Der Fortschritt von „{a}“ ({n}) bleibt unter dem alten persönlichen Code in der Cloud. | La progression « {a} » ({n}) restera dans le cloud sous l’ancien code personnel. | El progreso de «{a}» ({n}) se quedará en la nube con el código personal anterior. | “{a}”的进度（{n}）会留在云端，仍属于原来的个人代码。 |
| `accMoveNew` | Здесь появится прогресс нового аккаунта: {n}. | You’ll see the new account’s progress here: {n}. | You’ll see the new account’s progress here: {n}. | Hier erscheint der Fortschritt des neuen Kontos: {n}. | Tu verras ici la progression du nouveau compte : {n}. | Aquí verás el progreso de la cuenta nueva: {n}. | 这里会显示新账号的进度：{n}。 |
| `accMoveNewEmpty` | В новом аккаунте пока пусто: счёт начнётся с нуля. | The new account is empty, so you’ll start from zero. | The new account is empty, so you’ll start from zero. | Das neue Konto ist noch leer: Du fängst bei null an. | Le nouveau compte est encore vide : tu repars de zéro. | La cuenta nueva está vacía: empezarás desde cero. | 新账号还没有进度，会从零开始。 |
| `accMoveRun` | Незаконченный микс закончится. | Your unfinished mix will end. | Your unfinished mix will end. | Dein offener Mix wird beendet. | Ton mélange en cours se terminera. | Tu mezcla sin terminar se cerrará. | 没做完的混合练习会结束。 |
| `accApart` | Прогресс профиля «{name}» — из аккаунта «{a}», поэтому в «{b}» он не попадёт. Аккаунт «{b}» можно открыть отдельным профилем. | The progress of “{name}” belongs to the “{a}” account, so it won’t go into “{b}”. You can open “{b}” as a separate profile. | The progress of “{name}” belongs to the “{a}” account, so it won’t go into “{b}”. You can open “{b}” as a separate profile. | Der Fortschritt von „{name}“ gehört zum Konto „{a}“ und kommt deshalb nicht in „{b}“. Du kannst „{b}“ als eigenes Profil öffnen. | La progression du profil « {name} » appartient au compte « {a} », elle n’ira donc pas dans « {b} ». Tu peux ouvrir « {b} » dans un profil à part. | El progreso del perfil «{name}» es de la cuenta «{a}», así que no pasará a «{b}». Puedes abrir «{b}» en un perfil aparte. | “{name}”的进度属于“{a}”账号，不会进入“{b}”。你可以单独打开“{b}”账号。 |
| `accGoMove` | Перейти | Switch | Switch | Wechseln | Changer | Cambiar | 切换 |
| `accGoApart` | Открыть отдельным профилем | Open as a separate profile | Open as a separate profile | Als eigenes Profil öffnen | Ouvrir dans un profil à part | Abrir en un perfil aparte | 单独打开 |
| `accBack` | Выбрать другой | Choose another | Choose another | Anderes wählen | En choisir un autre | Elegir otra | 选择别的账号 |
| `accWait` | Подождите… | Please wait… | Please wait… | Bitte warten… | Un instant… | Espera… | 请稍等… |
| `accMore` | Подключён аккаунт «{a}». На этом коде есть ещё прогресс. Его можно открыть здесь же, отдельными профилями. | The “{a}” account is connected. There is more progress on this code. You can open it here too, as separate profiles. | The “{a}” account is connected. There is more progress on this code. You can open it here too, as separate profiles. | Das Konto „{a}“ ist verbunden. Unter diesem Code gibt es noch mehr Fortschritt. Du kannst ihn auch hier öffnen, als eigene Profile. | Le compte « {a} » est connecté. Ce code a d’autres comptes avec une progression. Tu peux aussi les ouvrir ici, dans des profils à part. | La cuenta «{a}» está conectada. Hay más progreso con este código. También puedes abrirlo aquí, en perfiles aparte. | 已连接“{a}”账号。这个代码下还有别的进度，也可以在这里单独打开。 |
| `accNoMore` | Не сейчас | Not now | Not now | Nicht jetzt | Pas maintenant | Ahora no | 暂时不用 |
| `accDoneMove` | Сейчас: {name}, «{a}» | Now: {name}, “{a}” | Now: {name}, “{a}” | Jetzt: {name}, „{a}“ | Maintenant : {name}, « {a} » | Ahora: {name}, «{a}» | 当前：{name}，“{a}” |
| `accDoneMany` | Открыто аккаунтов: {k} | Accounts opened: {k} | Accounts opened: {k} | Geöffnete Konten: {k} | Comptes ouverts : {k} | Cuentas abiertas: {k} | 已打开的账号：{k} 个 |
| `accErrTaken` | Аккаунт «{a}» этого кода уже открыт на этом устройстве: профиль «{name}». Выберите другой аккаунт. | The “{a}” account of this code is already open on this device: “{name}”. Choose another account. | The “{a}” account of this code is already open on this device: “{name}”. Choose another account. | Das Konto „{a}“ dieses Codes ist auf diesem Gerät schon geöffnet: Profil „{name}“. Wähle ein anderes Konto. | Le compte « {a} » de ce code est déjà ouvert sur cet appareil : profil « {name} ». Choisis un autre compte. | La cuenta «{a}» de este código ya está abierta en este dispositivo: perfil «{name}». Elige otra cuenta. | 这个代码的“{a}”账号已经在这台设备上打开：“{name}”。请选择别的账号。 |
| `accSameCode` | Этот код уже введён. Аккаунты переключают в окне «Ученик». | You’ve already entered this code. To switch accounts, tap the person icon at the top. | You’ve already entered this code. To switch accounts, tap the person icon at the top. | Diesen Code hast du schon eingegeben. Zum Wechseln des Kontos tippe oben auf das Personensymbol. | Tu as déjà entré ce code. Pour changer de compte, touche l’icône de profil en haut. | Ya has escrito este código. Para cambiar de cuenta, toca el icono de perfil de arriba. | 这个代码已经输入过了。要切换账号，请点击上方的人像图标。 |
| `accErrOld` | Выбор аккаунта пока недоступен. Попробуйте позже. | You can’t choose an account yet. Try again later. | You can’t choose an account yet. Try again later. | Du kannst noch kein Konto wählen. Versuch es später. | Le choix du compte n’est pas encore disponible. Essaie plus tard. | Todavía no se puede elegir la cuenta. Inténtalo más tarde. | 暂时还不能选择账号，请稍后再试。 |
| `accErrNet` | Нет связи с облаком. Ничего не изменилось — попробуйте, когда будет интернет. | No connection to the cloud. Nothing has changed. Try again when you’re online. | No connection to the cloud. Nothing has changed. Try again when you’re online. | Keine Verbindung zur Cloud. Es hat sich nichts geändert. Versuch es, wenn du Internet hast. | Pas de connexion au cloud. Rien n’a changé. Essaie quand tu auras Internet. | No hay conexión con la nube. No ha cambiado nada. Inténtalo cuando tengas internet. | 无法连接云端。没有任何改动，请在有网络时再试。 |
| `accErrUnsaved` | Прогресс «{a}» ещё не сохранён в облаке, поэтому аккаунт не сменился. Попробуйте ещё раз, когда будет интернет. | The “{a}” progress isn’t saved in the cloud yet, so the account hasn’t changed. Try again when you’re online. | The “{a}” progress isn’t saved in the cloud yet, so the account hasn’t changed. Try again when you’re online. | Der Fortschritt von „{a}“ ist noch nicht in der Cloud gespeichert, deshalb wurde das Konto nicht gewechselt. Versuch es noch einmal, wenn du Internet hast. | La progression « {a} » n’est pas encore enregistrée dans le cloud, le compte n’a donc pas changé. Essaie encore quand tu auras Internet. | El progreso de «{a}» todavía no está guardado en la nube, por eso la cuenta no ha cambiado. Inténtalo de nuevo cuando tengas internet. | “{a}”的进度还没有保存到云端，所以账号没有切换。请在有网络时再试一次。 |
| `accErrBusy` | Облако сейчас не отвечает. Ничего не изменилось — попробуйте позже. | The cloud isn’t responding right now. Nothing has changed. Try again later. | The cloud isn’t responding right now. Nothing has changed. Try again later. | Die Cloud antwortet gerade nicht. Es hat sich nichts geändert. Versuch es später. | Le cloud ne répond pas pour le moment. Rien n’a changé. Essaie plus tard. | La nube no responde ahora mismo. No ha cambiado nada. Inténtalo más tarde. | 云端现在没有响应。没有任何改动，请稍后再试。 |
| `whyMove` | перед сменой аккаунта | before switching accounts | before switching accounts | vor dem Kontowechsel | avant de changer de compte | antes de cambiar de cuenta | 切换账号之前 |
| `enCodeTitle` | Введите личный код | Enter your personal code | Enter your personal code | Gib deinen persönlichen Code ein | Entre ton code personnel | Escribe tu código personal | 请输入个人代码 |
| `enCodeHint` | Его даёт репетитор: 8 букв и цифр. | Your tutor will give it to you: 8 letters and digits. | Your tutor will give it to you: 8 letters and digits. | Du bekommst ihn von deiner Lehrkraft: 8 Buchstaben und Ziffern. | C’est ton prof qui te le donne : 8 lettres et chiffres. | Te lo da tu profe: 8 letras y cifras. | 由老师提供，共 8 个字母和数字。 |
| `enLogin` | Войти | Sign in | Sign in | Anmelden | Se connecter | Entrar | 登录 |
| `enNoCode` | У меня нет кода | I don’t have a code | I don’t have a code | Ich habe keinen Code | Je n’ai pas de code | No tengo código | 我没有代码 |
| `enEmpty` | Введите код или нажмите «У меня нет кода». | Enter the code or tap “I don’t have a code”. | Enter the code or tap “I don’t have a code”. | Gib den Code ein oder tippe auf „Ich habe keinen Code“. | Entre le code ou touche « Je n’ai pas de code ». | Escribe el código o toca «No tengo código». | 请输入代码，或点击“我没有代码”。 |
| `enNet` | Нет связи с сервером. Попробуйте ещё раз или начните без кода: его можно ввести позже. | No connection to the server. Try again or start without a code: you can enter it later. | No connection to the server. Try again or start without a code: you can enter it later. | Keine Verbindung zum Server. Versuch es noch einmal oder starte ohne Code: Du kannst ihn später eingeben. | Pas de connexion au serveur. Essaie encore ou commence sans code : tu pourras l’entrer plus tard. | No hay conexión con el servidor. Inténtalo de nuevo o empieza sin código: puedes escribirlo más tarde. | 无法连接服务器。请再试一次，或者先不用代码开始，以后再输入。 |
| `enBusy` | Сервер сейчас не отвечает. Попробуйте ещё раз или начните без кода: его можно ввести позже. | The server isn’t responding right now. Try again or start without a code: you can enter it later. | The server isn’t responding right now. Try again or start without a code: you can enter it later. | Der Server antwortet gerade nicht. Versuch es noch einmal oder starte ohne Code: Du kannst ihn später eingeben. | Le serveur ne répond pas pour le moment. Essaie encore ou commence sans code : tu pourras l’entrer plus tard. | El servidor no responde ahora mismo. Inténtalo de nuevo o empieza sin código: puedes escribirlo más tarde. | 服务器现在没有响应。请再试一次，或者先不用代码开始，以后再输入。 |
| `enAccTitle` | Выберите аккаунт | Choose an account | Choose an account | Wähle ein Konto | Choisis un compte | Elige una cuenta | 选择账号 |
| `enAccHint` | Код принят. У каждого аккаунта свой прогресс. | Code accepted. Each account has its own progress. | Code accepted. Each account has its own progress. | Code angenommen. Jedes Konto hat seinen eigenen Fortschritt. | Code accepté. Chaque compte a sa propre progression. | Código aceptado. Cada cuenta tiene su propio progreso. | 代码正确。每个账号的进度是分开的。 |
| `enNameCloud` | Имя останется на этом устройстве. | Your name stays on this device. | Your name stays on this device. | Dein Name bleibt auf diesem Gerät. | Ton prénom reste sur cet appareil. | Tu nombre se queda en este dispositivo. | 名字只保存在这台设备上。 |
| `enLocal` | Прогресс — только на этом устройстве. Личный код можно ввести позже в окне «Ученик». | Your progress is saved on this device only. You can enter a personal code later: tap the person icon at the top. | Your progress is saved on this device only. You can enter a personal code later: tap the person icon at the top. | Dein Fortschritt ist nur auf diesem Gerät gespeichert. Den persönlichen Code kannst du später eingeben: Tippe oben auf das Personensymbol. | Ta progression est enregistrée seulement sur cet appareil. Tu pourras entrer un code personnel plus tard : touche l’icône de profil en haut. | Tu progreso se guarda solo en este dispositivo. Puedes escribir el código personal más tarde: toca el icono de perfil de arriba. | 进度只保存在这台设备上。以后可以输入个人代码：点击上方的人像图标。 |
| `enAccMany` | Аккаунты: | Accounts: | Accounts: | Konten: | Comptes : | Cuentas: | 账号： |
| `enProgHint` | Занимались на другом устройстве без личного кода? Вставьте сообщение с кодом прогресса — длинным, он начинается с {code} | Did you practise on another device without a personal code? Paste the message with the progress code. It’s long and starts with {code} | Did you practice on another device without a personal code? Paste the message with the progress code. It’s long and starts with {code} | Hast du auf einem anderen Gerät ohne persönlichen Code geübt? Füge die Nachricht mit dem Fortschrittscode ein. Er ist lang und beginnt mit {code} | Tu as déjà travaillé sur un autre appareil sans code personnel ? Colle le message avec le code de progression. Il est long et commence par {code} | ¿Has practicado en otro dispositivo sin código personal? Pega el mensaje con el código de progreso. Es largo y empieza por {code} | 在别的设备上练习过，但没有个人代码？请粘贴带有进度代码的消息。进度代码很长，开头是 {code} |
| `enLoading` | Загружаю прогресс… | Loading your progress… | Loading your progress… | Dein Fortschritt wird geladen… | Chargement de ta progression… | Cargando tu progreso… | 正在载入进度… |
| `enLater` | Прогресс из облака пока не загрузился. Он появится сам, когда будет связь. | Your progress hasn’t loaded from the cloud yet. It will appear when you’re online. | Your progress hasn’t loaded from the cloud yet. It will appear when you’re online. | Dein Fortschritt ist noch nicht aus der Cloud geladen. Er erscheint, sobald du Internet hast. | Ta progression n’est pas encore chargée depuis le cloud. Elle apparaîtra quand tu auras Internet. | Tu progreso todavía no se ha cargado desde la nube. Aparecerá cuando tengas internet. | 云端的进度还没有载入。有网络时会自动显示。 |
| `enHint` | Есть личный код? | Have a personal code? | Have a personal code? | Hast du einen persönlichen Code? | Tu as un code personnel ? | ¿Tienes un código personal? | 有个人代码吗？ |
| `enHintOff` | Больше не показывать | Don’t show again | Don’t show again | Nicht mehr anzeigen | Ne plus afficher | No volver a mostrar | 不再显示 |
| `enIsProgress` | Это код прогресса, а не личный код. Его вставляют в «Настройках»: «Перенести прогресс без интернета». | This is a progress code, not a personal code. Paste it in Settings: “Move progress without internet”. | This is a progress code, not a personal code. Paste it in Settings: “Move progress without internet”. | Das ist ein Fortschrittscode, kein persönlicher Code. Füge ihn in den Einstellungen ein: „Fortschritt ohne Internet übertragen“. | C’est un code de progression, pas un code personnel. Colle-le dans les Réglages : « Transférer ma progression sans Internet ». | Esto es un código de progreso, no un código personal. Pégalo en Ajustes: «Pasar el progreso sin internet». | 这是进度代码，不是个人代码。请在“设置”里粘贴：“不用网络转移进度”。 |
| `enIsPersonal` | Это личный код, а не код прогресса. Закройте это окно и введите его там, где просят личный код. | This is a personal code, not a progress code. Close this window and enter it where the app asks for a personal code. | This is a personal code, not a progress code. Close this window and enter it where the app asks for a personal code. | Das ist ein persönlicher Code, kein Fortschrittscode. Schließ dieses Fenster und gib ihn dort ein, wo nach dem persönlichen Code gefragt wird. | C’est un code personnel, pas un code de progression. Ferme cette fenêtre et entre-le là où l’appli demande le code personnel. | Esto es un código personal, no un código de progreso. Cierra esta ventana y escríbelo donde se pide el código personal. | 这是个人代码，不是进度代码。请关闭这个窗口，在要求输入个人代码的地方输入。 |
| `meRename` | изменить | change | change | ändern | modifier | cambiar | 修改 |
| `meEmpty` | пока пусто | nothing yet | nothing yet | noch leer | encore vide | todavía vacía | 还没有进度 |
| `meUnknown` | нет связи | offline | offline | offline | hors ligne | sin conexión | 没有网络 |
| `meOpening` | Открываю… | Opening… | Opening… | Wird geöffnet… | Ouverture… | Abriendo… | 正在打开… |
| `meSaving` | Сохраняю в облаке… | Saving to the cloud… | Saving to the cloud… | Wird in der Cloud gespeichert… | Enregistrement dans le cloud… | Guardando en la nube… | 正在保存到云端… |
| `meLater` | Сохранится, когда будет интернет | Will be saved when you’re online | Will be saved when you’re online | Wird gespeichert, sobald du Internet hast | S’enregistrera quand tu auras Internet | Se guardará cuando tengas internet | 有网络时会自动保存 |
| `meCode` | Личный код | Personal code | Personal code | Persönlicher Code | Code personnel | Código personal | 个人代码 |
| `meWhy` | С ним прогресс сохраняется и виден на всех ваших устройствах. | It saves your progress and shows it on all your devices. | It saves your progress and shows it on all your devices. | Damit wird dein Fortschritt gespeichert und ist auf allen deinen Geräten zu sehen. | Il enregistre ta progression et la montre sur tous tes appareils. | Guarda tu progreso y lo muestra en todos tus dispositivos. | 有了它，进度会自动保存，在你所有的设备上都能看到。 |
| `meOthers` | Другие ученики | Other students | Other students | Andere Profile | Autres élèves | Otros estudiantes | 其他学生 |
| `setMore` | Дополнительно | More | More | Weitere Einstellungen | Autres réglages | Más opciones | 更多 |
| `setCodeNone` | Личный код не введён: прогресс хранится только на этом устройстве. | No personal code: your progress is saved on this device only. | No personal code: your progress is saved on this device only. | Kein persönlicher Code: Dein Fortschritt ist nur auf diesem Gerät gespeichert. | Pas de code personnel : ta progression est enregistrée seulement sur cet appareil. | Sin código personal: tu progreso se guarda solo en este dispositivo. | 没有输入个人代码：进度只保存在这台设备上。 |
| `setCodeWhat` | Введите этот код на другом устройстве — там появится тот же прогресс. | Enter this code on another device to see the same progress there. | Enter this code on another device to see the same progress there. | Gib diesen Code auf einem anderen Gerät ein, dann siehst du dort denselben Fortschritt. | Entre ce code sur un autre appareil pour y retrouver la même progression. | Escribe este código en otro dispositivo y allí verás el mismo progreso. | 在另一台设备上输入这个代码，就能看到同样的进度。 |
| `setOtherWhat` | Репетитор дал новый код? Введите его здесь. | Has your tutor given you a new code? Enter it here. | Has your tutor given you a new code? Enter it here. | Hast du von deiner Lehrkraft einen neuen Code bekommen? Gib ihn hier ein. | Ton prof t’a donné un nouveau code ? Entre-le ici. | ¿Tu profe te ha dado un código nuevo? Escríbelo aquí. | 老师给了新的代码？请在这里输入。 |
| `setOther` | Ввести другой код | Enter a different code | Enter a different code | Anderen Code eingeben | Entrer un autre code | Escribir otro código | 输入别的代码 |
| `setOffWhat` | Без кода прогресс всех аккаунтов останется на этом устройстве и в облаке, но новые ответы в облако уходить не будут. | Without the code, the progress of all accounts stays on this device and in the cloud, but new answers won’t go to the cloud. | Without the code, the progress of all accounts stays on this device and in the cloud, but new answers won’t go to the cloud. | Ohne Code bleibt der Fortschritt aller Konten auf diesem Gerät und in der Cloud, aber neue Antworten kommen nicht mehr in die Cloud. | Sans code, la progression de tous les comptes reste sur cet appareil et dans le cloud, mais tes nouvelles réponses n’iront plus dans le cloud. | Sin código, el progreso de todas las cuentas se queda en este dispositivo y en la nube, pero las respuestas nuevas no llegarán a la nube. | 断开代码后，所有账号的进度仍会保留在这台设备和云端，但新的答案不会再发送到云端。 |
| `setOff` | Отключить код | Disconnect the code | Disconnect the code | Code trennen | Déconnecter le code | Desconectar el código | 断开代码 |
| `setOffAgain` | Подключиться снова можно тем же кодом: **{mine}**. Запишите его, если он нигде не сохранён. | You can connect again with the same code: **{mine}**. Write it down if you haven’t saved it anywhere. | You can connect again with the same code: **{mine}**. Write it down if you haven’t saved it anywhere. | Mit demselben Code kannst du dich wieder verbinden: **{mine}**. Schreib ihn auf, wenn du ihn nirgends gespeichert hast. | Tu pourras te reconnecter avec le même code : **{mine}**. Note-le si tu ne l’as enregistré nulle part. | Puedes volver a conectarte con el mismo código: **{mine}**. Apúntalo si no lo tienes guardado. | 以后可以用同一个代码重新连接：**{mine}**。如果还没有保存，请把它记下来。 |
| `setOffNo` | Не отключать | Keep it connected | Keep it connected | Verbunden bleiben | Garder le code | No desconectar | 不断开 |
| `setOffDone` | Код отключён. Прогресс остался на устройстве. | Code disconnected. Your progress is still on this device. | Code disconnected. Your progress is still on this device. | Code getrennt. Dein Fortschritt ist noch auf dem Gerät. | Code déconnecté. Ta progression reste sur l’appareil. | Código desconectado. Tu progreso sigue en el dispositivo. | 代码已断开。进度仍在这台设备上。 |
| `setMove` | Перенести прогресс без интернета | Move progress without internet | Move progress without internet | Fortschritt ohne Internet übertragen | Transférer ma progression sans Internet | Pasar el progreso sin internet | 不用网络转移进度 |
| `setMoveOut` | Отправьте сообщение с кодом прогресса на другое устройство или репетитору. | Send the message with your progress code to another device or to your tutor. | Send the message with your progress code to another device or to your tutor. | Sende die Nachricht mit dem Fortschrittscode an ein anderes Gerät oder an deine Lehrkraft. | Envoie le message avec le code de progression vers un autre appareil ou à ton prof. | Envía el mensaje con el código de progreso a otro dispositivo o a tu profe. | 把带有进度代码的消息发送到另一台设备，或者发给老师。 |
| `setMoveSend` | Отправить код прогресса | Send progress code | Send progress code | Fortschrittscode senden | Envoyer le code de progression | Enviar el código de progreso | 发送进度代码 |
| `setMoveIn` | Прислали такое сообщение вам? Вставьте его целиком: код начинается с {code} | Has someone sent you a message like this? Paste all of it: the code starts with {code} | Has someone sent you a message like this? Paste all of it: the code starts with {code} | Hast du so eine Nachricht bekommen? Füge sie ganz ein: Der Code beginnt mit {code} | Tu as reçu un message comme celui-là ? Colle-le en entier : le code commence par {code} | ¿Te han enviado un mensaje así? Pégalo entero: el código empieza por {code} | 收到了这样的消息？请全部粘贴进来，代码的开头是 {code} |
| `setMovePaste` | Вставить код прогресса | Paste progress code | Paste progress code | Fortschrittscode einfügen | Coller un code de progression | Pegar un código de progreso | 粘贴进度代码 |
| `setCopies` | Вернуть копию | Restore a copy | Restore a copy | Kopie zurückholen | Rétablir une copie | Recuperar una copia | 恢复备份 |
| `setCopiesWhat` | Раз в день и перед важными изменениями приложение сохраняет копию всех учеников. | Once a day, and before important changes, the app saves a copy of all students. | Once a day, and before important changes, the app saves a copy of all students. | Einmal am Tag und vor wichtigen Änderungen speichert die App eine Kopie aller Profile. | Une fois par jour et avant les changements importants, l’appli enregistre une copie de tous les élèves. | Una vez al día y antes de los cambios importantes, la aplicación guarda una copia de todos los estudiantes. | 应用每天一次，以及在重要改动之前，会备份所有学生的进度。 |
| `setAdd` | Добавить другого ученика | Add another student | Add another student | Weiteres Profil hinzufügen | Ajouter un autre élève | Añadir otro estudiante | 添加另一个学生 |
| `setAddWhat` | У него будет свой прогресс. Личный код можно ввести потом в окне «Ученик». | They’ll have their own progress. A personal code can be entered later: tap the person icon at the top. | They’ll have their own progress. A personal code can be entered later: tap the person icon at the top. | Es hat seinen eigenen Fortschritt. Den persönlichen Code kann man später eingeben: oben auf das Personensymbol tippen. | Il aura sa propre progression. Le code personnel pourra être entré plus tard : touche l’icône de profil en haut. | Tendrá su propio progreso. El código personal se puede escribir más tarde: toca el icono de perfil de arriba. | 新学生有自己的进度。个人代码可以以后输入：点击上方的人像图标。 |
| `progress` | Прогресс | Progress | Progress | Fortschritt | Progression | Progreso | 进度 |
| `later` | Позже | Later | Later | Später | Plus tard | Más tarde | 以后再说 |

## Общие для тренажёров

На языке интерфейса; файл `04-words-shared.js` переносится в другие тренажёры без правок.

| Ключ | Русский | English (UK) | English (US) | Deutsch | Français | Español | 中文 |
|---|---|---|---|---|---|---|---|
| `tabProg` | Программа | Topics | Topics | Themen | Programme | Temas | 学习内容 |
| `tabMix` | Микс | Mix | Mix | Mix | Mélange | Mezcla | 混合练习 |
| `navLabel` | Разделы | Sections | Sections | Bereiche | Sections | Secciones | 栏目 |
| `meBtn` | Ученик и прогресс | Student and progress | Student and progress | Profil und Fortschritt | Élève et progression | Estudiante y progreso | 学生和进度 |
| `closeX` | Закрыть | Close | Close | Schließen | Fermer | Cerrar | 关闭 |
| `splashLoading` | {app} — загрузка | {app} — loading | {app} — loading | {app} wird geladen | {app} : chargement | {app}: cargando | {app} 正在加载 |
| `tasksN` | one: {n} задание<br>few: {n} задания<br>many: {n} заданий | one: {n} question<br>other: {n} questions | one: {n} question<br>other: {n} questions | one: {n} Aufgabe<br>other: {n} Aufgaben | one: {n} exercice<br>other: {n} exercices | one: {n} ejercicio<br>other: {n} ejercicios | other: {n} 道题 |
| `tasksW` | one: задание<br>few: задания<br>many: заданий | one: question<br>other: questions | one: question<br>other: questions | one: Aufgabe<br>other: Aufgaben | one: exercice<br>other: exercices | one: ejercicio<br>other: ejercicios | other: 道题 |
| `ofN` | {a} из {b} | {a} of {b} | {a} of {b} | {a} von {b} | {a} sur {b} | {a} de {b} | {a}/{b} |
| `pct` | {n}% | {n}% | {n}% | {n} % | {n} % | {n} % | {n}% |
| `levelLine` | Уровень {n} · {t} | Level {n} · {t} | Level {n} · {t} | Level {n} · {t} | Niveau {n} · {t} | Nivel {n} · {t} | 第 {n} 级 · {t} |
| `whoName` | Как вас зовут? | What’s your name? | What’s your name? | Wie heißt du? | Comment t’appelles-tu ? | ¿Cómo te llamas? | 你叫什么名字？ |
| `whoNote` | Имя увидит репетитор, когда вы отправите ему прогресс. | Your tutor will see your name when you send your progress. | Your tutor will see your name when you send your progress. | Deine Lehrkraft sieht den Namen, wenn du ihr deinen Fortschritt schickst. | Ton prof verra ton prénom quand tu lui enverras ta progression. | Tu profe verá tu nombre cuando le envíes tu progreso. | 你把进度发给老师时，老师会看到这个名字。 |
| `name` | Имя | Name | Name | Name | Prénom | Nombre | 名字 |
| `start` | Начать | Start | Start | Starten | Commencer | Empezar | 开始 |
| `haveCode` | У меня есть код прогресса | I have a progress code | I have a progress code | Ich habe einen Fortschrittscode | J’ai un code de progression | Tengo un código de progreso | 我有进度代码 |
| `typeName` | Напишите имя | Type your name | Type your name | Gib deinen Namen ein | Écris ton prénom | Escribe tu nombre | 请写上名字 |
| `today` | Сегодня | Today | Today | Heute | Aujourd’hui | Hoy | 今天 |
| `statRight` | верно | correct | correct | richtig | juste | correcto | 正确率 |
| `statMin` | мин | min | min | min | min | min | 分钟 |
| `masteredToday` | Освоено сегодня | Mastered today | Mastered today | Heute geschafft | Maîtrisé aujourd’hui | Dominado hoy | 今天掌握 |
| `shareBtn` | Отправить прогресс репетитору | Send progress to your tutor | Send progress to your tutor | Fortschritt an die Lehrkraft senden | Envoyer ma progression à mon prof | Enviar el progreso a mi profe | 把进度发给老师 |
| `mastered` | освоено | mastered | mastered | geschafft | maîtrisé | dominado | 已掌握 |
| `masterRule` | Тема освоена после {m} верных ответов подряд. | A topic is mastered after {m} correct answers in a row. | A topic is mastered after {m} correct answers in a row. | Ein Thema ist geschafft, wenn du {m} Antworten hintereinander richtig hast. | Un thème est maîtrisé après {m} bonnes réponses de suite. | Un tema está dominado después de {m} respuestas correctas seguidas. | 连续答对 {m} 道题，就掌握了这个知识点。 |
| `dotsAria` | {n} из {m} подряд | {n} of {m} in a row | {n} of {m} in a row | {n} von {m} hintereinander | {n} sur {m} de suite | {n} de {m} seguidas | 连续答对 {n}/{m} |
| `taskOf` | Задание {i} из {n} | Question {i} of {n} | Question {i} of {n} | Aufgabe {i} von {n} | Exercice {i} sur {n} | Ejercicio {i} de {n} | 第 {i} 题，共 {n} 题 |
| `masteredRow` | освоено · подряд {n} | mastered · {n} in a row | mastered · {n} in a row | geschafft · {n} hintereinander | maîtrisé · {n} de suite | dominado · {n} seguidas | 已掌握 · 连续答对 {n} 题 |
| `fbStar` | **Тема освоена!** {m} верных ответов подряд. | **Topic mastered!** {m} correct answers in a row. | **Topic mastered!** {m} correct answers in a row. | **Thema geschafft!** {m} richtige Antworten hintereinander. | **Thème maîtrisé !** {m} bonnes réponses de suite. | **¡Tema dominado!** {m} respuestas correctas seguidas. | **掌握了！**连续答对 {m} 道题。 |
| `fbOk` | Верно! | Correct! | Correct! | Richtig! | Juste ! | ¡Correcto! | 正确！ |
| `fbRow` | Подряд: {n} из {m}. | In a row: {n} of {m}. | In a row: {n} of {m}. | Hintereinander: {n} von {m}. | De suite : {n} sur {m}. | Seguidas: {n} de {m}. | 连续答对：{n}/{m}。 |
| `fbNo` | **Неверно.** Правильный ответ отмечен зелёным. | **Not right.** The correct answer is marked in green. | **Not right.** The correct answer is marked in green. | **Nicht richtig.** Die richtige Antwort ist grün markiert. | **Ce n’est pas ça.** La bonne réponse est en vert. | **No es correcto.** La respuesta correcta está en verde. | **不对。**正确答案已用绿色标出。 |
| `fbAgain` | Серия начинается заново. | Your streak starts again. | Your streak starts again. | Die Serie beginnt von vorn. | La série repart de zéro. | La serie empieza de nuevo. | 连续答对的次数重新计算。 |
| `result` | Итог | Results | Results | Ergebnis | Résultat | Resultado | 查看结果 |
| `next` | Дальше | Next | Next | Weiter | Suivant | Siguiente | 下一题 |
| `nextTopic` | Следующая тема: {t} | Next topic: {t} | Next topic: {t} | Nächstes Thema: {t} | Thème suivant : {t} | Siguiente tema: {t} | 下一个知识点：{t} |
| `more` | Ещё задание | Another question | Another question | Noch eine Aufgabe | Encore un exercice | Otro ejercicio | 再来一题 |
| `toProg` | К программе | Back to topics | Back to topics | Zu den Themen | Retour au programme | Volver a los temas | 返回学习内容 |
| `runTitle` | Незаконченный микс | Unfinished mix | Unfinished mix | Nicht beendeter Mix | Mélange non terminé | Mezcla sin terminar | 未完成的混合练习 |
| `runText` | Решено {a} из {b}, верно {c}. | {a} of {b} answered, {c} correct. | {a} of {b} answered, {c} correct. | {a} von {b} gelöst, {c} richtig. | {a} sur {b} faits, bonnes réponses : {c}. | {a} de {b} hechos, respuestas correctas: {c}. | 已做 {a}/{b} 题，答对 {c} 题。 |
| `cont` | Продолжить | Continue | Continue | Fortsetzen | Continuer | Continuar | 继续 |
| `mixDrop` | Закончить и посмотреть итог | Finish and see the results | Finish and see the results | Beenden und Ergebnis ansehen | Terminer et voir le résultat | Terminar y ver el resultado | 结束并查看结果 |
| `levels` | Уровни | Levels | Levels | Level | Niveaux | Niveles | 级别 |
| `howMany` | Сколько заданий | Number of questions | Number of questions | Anzahl der Aufgaben | Nombre d’exercices | Número de ejercicios | 题目数量 |
| `less` | Меньше | Fewer | Fewer | Weniger | Moins | Menos | 减少 |
| `moreN` | Больше | More | More | Mehr | Plus | Más | 增加 |
| `pickLevel` | Выберите хотя бы один уровень. | Choose at least one level. | Choose at least one level. | Wähle mindestens ein Level. | Choisis au moins un niveau. | Elige al menos un nivel. | 请至少选择一个级别。 |
| `mixTopics` | one: В миксе {n} тема — задания вперемешку.<br>few: В миксе {n} темы — задания вперемешку.<br>many: В миксе {n} тем — задания вперемешку. | one: {n} topic in the mix. The questions are shuffled.<br>other: {n} topics in the mix. The questions are shuffled. | one: {n} topic in the mix. The questions are shuffled.<br>other: {n} topics in the mix. The questions are shuffled. | one: {n} Thema im Mix, die Aufgaben sind gemischt.<br>other: {n} Themen im Mix, die Aufgaben sind gemischt. | one: {n} thème, exercices mélangés.<br>other: {n} thèmes, exercices mélangés. | one: {n} tema, con los ejercicios mezclados.<br>other: {n} temas, con los ejercicios mezclados. | other: 共 {n} 个知识点，题目顺序打乱。 |
| `mixNew` | Начать новый микс | Start a new mix | Start a new mix | Neuen Mix starten | Commencer un nouveau mélange | Empezar una mezcla nueva | 开始新的混合练习 |
| `past` | Прошлые миксы | Past mixes | Past mixes | Frühere Mixe | Mélanges précédents | Mezclas anteriores | 以前的混合练习 |
| `mixResTitle` | Итог микса | Mix results | Mix results | Ergebnis des Mixes | Résultat du mélange | Resultado de la mezcla | 混合练习结果 |
| `pctRight` | {p} верно | {p} correct | {p} correct | {p} richtig | {p} de bonnes réponses | {p} de respuestas correctas | 正确率 {p} |
| `noAnswers` | Нет ответов | No answers | No answers | Keine Antworten | Aucune réponse | No hay respuestas | 没有作答 |
| `solvedOf` | решено {a} из {b} | {a} of {b} answered | {a} of {b} answered | {a} von {b} gelöst | {a} sur {b} faits | {a} de {b} hechos | 已做 {a}/{b} 题 |
| `mistakes` | Ошибки | Mistakes | Mistakes | Fehler | Erreurs | Errores | 错题 |
| `yourAns` | Ваш ответ | Your answer | Your answer | Deine Antwort | Ta réponse | Tu respuesta | 你的答案 |
| `rightAns` | Верно | Correct | Correct | Richtig | Bonne réponse | Correcta | 正确答案 |
| `clean` | Без ошибок! | No mistakes! | No mistakes! | Keine Fehler! | Aucune erreur ! | ¡Sin errores! | 全部正确！ |
| `mixMore` | Ещё микс | Another mix | Another mix | Noch ein Mix | Encore un mélange | Otra mezcla | 再来一组 |
| `mixSet` | К настройкам микса | Back to mix settings | Back to mix settings | Zu den Mix-Einstellungen | Réglages du mélange | Ajustes de la mezcla | 返回练习设置 |
| `total` | всего заданий | questions in total | questions in total | Aufgaben insgesamt | exercices en tout | ejercicios en total | 道题（总数） |
| `topicsDone` | из {n} тем освоено | of {n} topics mastered | of {n} topics mastered | von {n} Themen geschafft | sur {n} thèmes maîtrisés | de {n} temas dominados | 个知识点已掌握（共 {n} 个） |
| `codeSpare` | Запасной код | Backup code | Backup code | Ersatzcode | Code de secours | Código de reserva | 备用代码 |
| `share` | Отправить прогресс | Send progress | Send progress | Fortschritt senden | Envoyer ma progression | Enviar el progreso | 发送进度 |
| `paste` | Вставить код | Paste a code | Paste a code | Code einfügen | Coller un code | Pegar un código | 粘贴代码 |
| `codeNoteCloud` | Прогресс хранится на этом устройстве и в облаке. Отчёт и код для репетитора работают как раньше. | Your progress is saved on this device and in the cloud. The report and the code for your tutor still work as before. | Your progress is saved on this device and in the cloud. The report and the code for your tutor still work as before. | Dein Fortschritt ist auf diesem Gerät und in der Cloud gespeichert. Bericht und Code für die Lehrkraft funktionieren wie bisher. | Ta progression est enregistrée sur cet appareil et dans le cloud. Le bilan et le code pour ton prof marchent comme avant. | Tu progreso está guardado en este dispositivo y en la nube. El informe y el código para tu profe funcionan como antes. | 进度保存在这台设备和云端。给老师的报告和代码仍然可以使用。 |
| `codeNote` | Прогресс хранится только на этом устройстве. Отправляйте его репетитору — код можно вставить на другом устройстве и продолжить. | Your progress is saved on this device only. Send it to your tutor. You can also paste the code on another device and carry on there. | Your progress is saved on this device only. Send it to your tutor. You can also paste the code on another device and carry on there. | Dein Fortschritt ist nur auf diesem Gerät gespeichert. Schick ihn deiner Lehrkraft. Du kannst den Code auch auf einem anderen Gerät einfügen und dort weitermachen. | Ta progression est enregistrée seulement sur cet appareil. Envoie-la à ton prof. Tu peux aussi coller le code sur un autre appareil et continuer. | Tu progreso está guardado solo en este dispositivo. Envíaselo a tu profe. También puedes pegar el código en otro dispositivo y continuar. | 进度只保存在这台设备上。请把它发给老师。也可以在另一台设备上粘贴代码，继续学习。 |
| `students` | Ученики на этом устройстве | Students on this device | Students on this device | Profile auf diesem Gerät | Élèves sur cet appareil | Estudiantes en este dispositivo | 这台设备上的学生 |
| `now` | сейчас | now | now | aktiv | actif | ahora | 当前 |
| `studentName` | Имя ученика | Student’s name | Student’s name | Name | Prénom de l’élève | Nombre | 学生名字 |
| `add` | Добавить | Add | Add | Hinzufügen | Ajouter | Añadir | 添加 |
| `save` | Сохранить | Save | Save | Speichern | Enregistrer | Guardar | 保存 |
| `addStudent` | + Добавить ученика | + Add a student | + Add a student | + Profil hinzufügen | + Ajouter un élève | + Añadir estudiante | + 添加学生 |
| `rename` | Изменить имя | Change name | Change name | Namen ändern | Changer le prénom | Cambiar el nombre | 修改名字 |
| `theme` | Тема оформления | Appearance | Appearance | Darstellung | Apparence | Apariencia | 外观 |
| `themeAuto` | Как в системе | Same as device | Same as device | Wie im System | Automatique | Automática | 跟随系统 |
| `themeLight` | Светлая | Light | Light | Hell | Clair | Clara | 浅色 |
| `themeDark` | Тёмная | Dark | Dark | Dunkel | Sombre | Oscura | 深色 |
| `copies` | Копии на устройстве | Copies on this device | Copies on this device | Kopien auf dem Gerät | Copies sur l’appareil | Copias en el dispositivo | 设备上的备份 |
| `copiesNote` | Приложение раз в день и перед загрузкой кода сохраняет копию всех учеников. | Once a day, and before loading a code, the app saves a copy of all students. | Once a day, and before loading a code, the app saves a copy of all students. | Einmal am Tag und vor dem Laden eines Codes speichert die App eine Kopie aller Profile. | Une fois par jour et avant de charger un code, l’appli enregistre une copie de tous les élèves. | Una vez al día y antes de cargar un código, la aplicación guarda una copia de todos los estudiantes. | 应用每天一次，以及在载入代码之前，会备份所有学生的进度。 |
| `noCopies` | Копий пока нет. | No copies yet. | No copies yet. | Noch keine Kopien. | Pas encore de copie. | Todavía no hay copias. | 还没有备份。 |
| `whyDay` | копия за день | daily copy | daily copy | Tageskopie | copie du jour | copia del día | 每日备份 |
| `whyCode` | перед загрузкой кода | before loading a code | before loading a code | vor dem Laden eines Codes | avant de charger un code | antes de cargar un código | 载入代码之前 |
| `whyCloud` | перед подключением облака | before connecting to the cloud | before connecting to the cloud | vor dem Verbinden mit der Cloud | avant la connexion au cloud | antes de conectar la nube | 连接云端之前 |
| `whyBack` | перед возвратом копии | before restoring a copy | before restoring a copy | vor dem Zurückholen einer Kopie | avant de rétablir une copie | antes de recuperar una copia | 恢复备份之前 |
| `checkUpd` | проверить обновление | check for updates | check for updates | nach Updates suchen | chercher une mise à jour | buscar actualizaciones | 检查更新 |
| `updSite` | Проверка работает только на сайте | This check only works on the website | This check only works on the website | Die Suche funktioniert nur auf der Website | La recherche ne marche que sur le site | Esto solo funciona en el sitio web | 只有在网站上才能检查更新 |
| `updFail` | Не получилось проверить. Есть ли интернет? | Couldn’t check. Are you online? | Couldn’t check. Are you online? | Suche fehlgeschlagen. Hast du Internet? | Impossible de vérifier. As-tu Internet ? | No se ha podido comprobar. ¿Tienes internet? | 无法检查更新。有网络吗？ |
| `updNew` | Есть новая версия — включится, когда свернёте приложение | There is a new version. It will turn on when you leave the app | There is a new version. It will turn on when you leave the app | Es gibt eine neue Version. Sie startet, wenn du die App verlässt | Une nouvelle version est prête. Elle s’activera quand tu quitteras l’appli | Hay una versión nueva. Se activará cuando salgas de la aplicación | 有新版本，离开应用后会自动启用 |
| `updLast` | Это последняя версия | You have the latest version | You have the latest version | Du hast die neueste Version | Tu as la dernière version | Tienes la última versión | 已经是最新版本 |
| `pasteNote` | Вставьте сообщение с кодом прогресса целиком — приложение само найдёт код (он начинается с {code}). | Paste the whole message with the progress code. The app will find the code itself (it starts with {code}). | Paste the whole message with the progress code. The app will find the code itself (it starts with {code}). | Füge die ganze Nachricht mit dem Fortschrittscode ein. Die App findet den Code selbst (er beginnt mit {code}). | Colle tout le message avec le code de progression. L’appli trouvera le code toute seule (il commence par {code}). | Pega el mensaje completo con el código de progreso. La aplicación encontrará el código (empieza por {code}). | 把带有进度代码的消息全部粘贴进来，应用会自己找到代码（以 {code} 开头）。 |
| `readCode` | Прочитать код | Read the code | Read the code | Code lesen | Lire le code | Leer el código | 读取代码 |
| `inCode` | В коде: {name} | In the code: {name} | In the code: {name} | Im Code: {name} | Dans le code : {name} | En el código: {name} | 代码中的学生：{name} |
| `onDevice` | Сейчас на устройстве: {name} | On this device now: {name} | On this device now: {name} | Jetzt auf dem Gerät: {name} | Sur cet appareil : {name} | Ahora en el dispositivo: {name} | 设备上的学生：{name} |
| `codeStat` | {tasks}, верно {ok}, освоено тем: {n}. | {tasks}, {ok} correct, topics mastered: {n}. | {tasks}, {ok} correct, topics mastered: {n}. | {tasks}, {ok} richtig, geschaffte Themen: {n}. | {tasks}, bonnes réponses : {ok}, thèmes maîtrisés : {n}. | {tasks}, respuestas correctas: {ok}, temas dominados: {n}. | {tasks}，答对 {ok} 题，已掌握知识点：{n}。 |
| `codeLast` | Последнее занятие — {d}. | Last practice: {d}. | Last practice: {d}. | Zuletzt geübt: {d}. | Dernière séance : {d}. | Última sesión: {d}. | 最近一次练习：{d}。 |
| `mergeNote` | Прогресс объединится: по каждой теме останется более новое состояние, ничего не пропадёт. Перед этим приложение сохранит копию. | The progress will be merged: for each topic the newer result is kept and nothing is lost. The app will save a copy first. | The progress will be merged: for each topic the newer result is kept and nothing is lost. The app will save a copy first. | Der Fortschritt wird zusammengeführt: Bei jedem Thema bleibt der neuere Stand, nichts geht verloren. Vorher speichert die App eine Kopie. | Les progressions seront réunies : pour chaque thème, on garde l’état le plus récent et rien n’est perdu. L’appli enregistre d’abord une copie. | El progreso se unirá: en cada tema queda el estado más reciente y no se pierde nada. Antes, la aplicación guardará una copia. | 两份进度会合并：每个知识点保留较新的状态，不会丢失内容。合并之前应用会先备份。 |
| `mergeWith` | Объединить с «{name}» | Merge with “{name}” | Merge with “{name}” | Mit „{name}“ zusammenführen | Réunir avec « {name} » | Unir con «{name}» | 与“{name}”合并 |
| `addFrom` | Добавить ученика «{name}» | Add student “{name}” | Add student “{name}” | Profil „{name}“ hinzufügen | Ajouter l’élève « {name} » | Añadir a «{name}» | 添加学生“{name}” |
| `mergeCur` | Объединить с текущим — «{name}» | Merge with the current student, “{name}” | Merge with the current student, “{name}” | Mit dem aktuellen Profil „{name}“ zusammenführen | Réunir avec l’élève actuel, « {name} » | Unir con el estudiante actual, «{name}» | 与当前学生“{name}”合并 |
| `copyNote` | Скопируйте текст и отправьте репетитору (Telegram, WhatsApp). | Copy the text and send it to your tutor (Telegram, WhatsApp). | Copy the text and send it to your tutor (Telegram, WhatsApp). | Kopiere den Text und schick ihn deiner Lehrkraft (Telegram, WhatsApp). | Copie le texte et envoie-le à ton prof (Telegram, WhatsApp). | Copia el texto y envíaselo a tu profe (Telegram, WhatsApp). | 复制这段文字，发给老师（Telegram、WhatsApp）。 |
| `copy` | Скопировать | Copy | Copy | Kopieren | Copier | Copiar | 复制 |
| `copied` | Скопировано — вставьте в сообщение | Copied. Now paste it into a message | Copied. Now paste it into a message | Kopiert. Füge den Text jetzt in eine Nachricht ein | Copié. Colle-le maintenant dans un message | Copiado. Ahora pégalo en un mensaje | 已复制，请粘贴到消息里 |
| `copyFail` | Выделите текст и скопируйте вручную | Select the text and copy it yourself | Select the text and copy it yourself | Markiere den Text und kopiere ihn selbst | Sélectionne le texte et copie-le toi-même | Selecciona el texto y cópialo tú | 请选中文字，手动复制 |
| `added` | Добавлен ученик {name} | Student added: {name} | Student added: {name} | Profil hinzugefügt: {name} | Élève ajouté : {name} | Añadido: {name} | 已添加学生：{name} |
| `merged` | Прогресс объединён | Progress merged | Progress merged | Fortschritt zusammengeführt | Progressions réunies | Progreso unido | 进度已合并 |
| `nowIs` | Сейчас: {name} | Now: {name} | Now: {name} | Jetzt: {name} | Maintenant : {name} | Ahora: {name} | 当前学生：{name} |
| `restored` | Копия возвращена | Copy restored | Copy restored | Kopie zurückgeholt | Copie rétablie | Copia recuperada | 备份已恢复 |
| `confirmRestore` | Вернуть копию от {d}? Текущее состояние сохранится отдельной копией. | Restore the copy from {d}? The current state will be saved as a separate copy. | Restore the copy from {d}? The current state will be saved as a separate copy. | Kopie vom {d} zurückholen? Der jetzige Stand wird als eigene Kopie gespeichert. | Rétablir la copie du {d} ? L’état actuel sera enregistré dans une copie à part. | ¿Recuperar la copia del {d}? El estado actual se guardará en una copia aparte. | 要恢复 {d} 的备份吗？现在的进度会另外备份。 |
| `confirmRestoreCloud` | То, что уже сохранено в облаке, добавится снова. | Anything already saved in the cloud will be added again. | Anything already saved in the cloud will be added again. | Was schon in der Cloud gespeichert ist, kommt wieder dazu. | Ce qui est déjà dans le cloud sera ajouté de nouveau. | Lo que ya está guardado en la nube se añadirá de nuevo. | 已经保存到云端的内容会重新加回来。 |
| `codeCut` | код оборван | The code is cut off | The code is cut off | Der Code ist abgeschnitten | Le code est coupé | El código está cortado | 代码不完整 |
| `codeBad` | код испорчен | The code is damaged | The code is damaged | Der Code ist beschädigt | Le code est abîmé | El código está dañado | 代码已损坏 |
| `codeExtra` | в коде лишние знаки | The code has extra characters | The code has extra characters | Der Code enthält überzählige Zeichen | Le code contient des caractères en trop | Al código le sobran caracteres | 代码中有多余的字符 |
| `codeNone` | Код не найден: он начинается с {code} | No code found. It starts with {code} | No code found. It starts with {code} | Kein Code gefunden. Er beginnt mit {code} | Aucun code trouvé. Il commence par {code} | No se ha encontrado ningún código. Empieza por {code} | 没有找到代码。代码的开头是 {code} |
| `codeShort` | Код слишком короткий — скопирован не целиком? | The code is too short. Did you copy all of it? | The code is too short. Did you copy all of it? | Der Code ist zu kurz. Hast du ihn ganz kopiert? | Le code est trop court. L’as-tu copié en entier ? | El código es demasiado corto. ¿Lo has copiado entero? | 代码太短，是不是没有复制完整？ |
| `codeSum` | Код испорчен или скопирован не целиком | The code is damaged or wasn’t copied in full | The code is damaged or wasn’t copied in full | Der Code ist beschädigt oder nicht ganz kopiert | Le code est abîmé ou n’a pas été copié en entier | El código está dañado o no se ha copiado entero | 代码已损坏，或没有复制完整 |
| `codeNew` | Код от более новой версии приложения — обновите приложение | This code is from a newer version of the app. Please update the app | This code is from a newer version of the app. Please update the app | Der Code stammt aus einer neueren Version der App. Bitte aktualisiere die App | Ce code vient d’une version plus récente de l’appli. Mets l’appli à jour | Este código es de una versión más nueva. Actualiza la aplicación | 这个代码来自更新的版本，请先更新应用 |
| `cloud` | Облако | Cloud | Cloud | Cloud | Cloud | Nube | 云端 |
| `cloudBad` | не сохранено | not saved | not saved | nicht gespeichert | non enregistré | sin guardar | 未保存 |
| `cloudOn` | подключено | connected | connected | verbunden | connecté | conectada | 已连接 |
| `cloudAsk` | Введите личный код — его даёт репетитор. У каждого ученика свой код. | Enter your personal code. Your tutor will give it to you. Each student has their own code. | Enter your personal code. Your tutor will give it to you. Each student has their own code. | Gib deinen persönlichen Code ein. Du bekommst ihn von deiner Lehrkraft. Jedes Profil hat einen eigenen Code. | Entre ton code personnel. C’est ton prof qui te le donne. Chaque élève a son propre code. | Escribe tu código personal. Te lo da tu profe. Cada estudiante tiene su propio código. | 请输入个人代码，由老师提供。每个学生的代码都不同。 |
| `checking` | Проверяю… | Checking… | Checking… | Prüfe… | Vérification… | Comprobando… | 正在检查… |
| `connect` | Подключить | Connect | Connect | Verbinden | Connecter | Conectar | 连接 |
| `savedAt` | Сохранено {d}. | Saved {d}. | Saved {d}. | Gespeichert: {d}. | Enregistré le {d}. | Guardado: {d}. | 保存时间：{d}。 |
| `notSaved` | Ещё не сохранено. | Not saved yet. | Not saved yet. | Noch nicht gespeichert. | Pas encore enregistré. | Todavía no se ha guardado. | 还没有保存。 |
| `autoSend` | Новые ответы отправятся сами. | New answers will be sent automatically. | New answers will be sent automatically. | Neue Antworten werden automatisch gesendet. | Les nouvelles réponses partiront toutes seules. | Las respuestas nuevas se enviarán solas. | 新的答案会自动发送。 |
| `sameCode` | Чтобы продолжить на другом устройстве, введите там тот же код. | To carry on with another device, enter the same code there. | To carry on with another device, enter the same code there. | Um auf einem anderen Gerät weiterzumachen, gib dort denselben Code ein. | Pour continuer sur un autre appareil, entres-y le même code. | Para continuar en otro dispositivo, escribe allí el mismo código. | 想在另一台设备上继续，请在那里输入同一个代码。 |
| `myCode` | Личный код: | Personal code: | Personal code: | Persönlicher Code: | Code personnel : | Código personal: | 个人代码： |
| `saveNow` | Сохранить сейчас | Save now | Save now | Jetzt speichern | Enregistrer maintenant | Guardar ahora | 立即保存 |
| `showCode` | Показать код | Show code | Show code | Code anzeigen | Voir le code | Ver el código | 显示代码 |
| `otherCode` | Другой код | Different code | Different code | Anderer Code | Autre code | Otro código | 更换代码 |
| `disconnect` | Отключить | Disconnect | Disconnect | Trennen | Déconnecter | Desconectar | 断开连接 |
| `cloudWhy` | По желанию. С личным кодом от репетитора прогресс сохраняется сам и складывается со всех ваших устройств. Имя в облако не отправляется. | Optional. With a personal code from your tutor, your progress is saved automatically and added up from all your devices. Your name is not sent to the cloud. | Optional. With a personal code from your tutor, your progress is saved automatically and added up from all your devices. Your name is not sent to the cloud. | Freiwillig. Mit einem persönlichen Code von deiner Lehrkraft wird dein Fortschritt automatisch gespeichert und von allen deinen Geräten zusammengezählt. Dein Name wird nicht an die Cloud gesendet. | Facultatif. Avec un code personnel donné par ton prof, ta progression s’enregistre toute seule et s’additionne sur tous tes appareils. Ton prénom n’est pas envoyé dans le cloud. | Opcional. Con un código personal de tu profe, el progreso se guarda solo y se suma el de todos tus dispositivos. Tu nombre no se envía a la nube. | 可选。使用老师提供的个人代码，进度会自动保存，并把你所有设备上的进度加在一起。名字不会发送到云端。 |
| `enterCode` | Ввести личный код | Enter personal code | Enter personal code | Persönlichen Code eingeben | Entrer un code personnel | Escribir un código personal | 输入个人代码 |
| `cloudDone` | Подключено: прогресс сохраняется в облаке | Connected: your progress is saved in the cloud | Connected: your progress is saved in the cloud | Verbunden: Dein Fortschritt wird in der Cloud gespeichert | Connecté : ta progression s’enregistre dans le cloud | Conectado: tu progreso se guarda en la nube | 已连接，进度会保存到云端 |
| `sending` | Отправляю… | Sending… | Sending… | Wird gesendet… | Envoi… | Enviando… | 正在发送… |
| `savedCloud` | Сохранено в облаке | Saved in the cloud | Saved in the cloud | In der Cloud gespeichert | Enregistré dans le cloud | Guardado en la nube | 已保存到云端 |
| `confirmOff` | Отключить облако для «{name}»? Прогресс останется и на устройстве, и в облаке. Подключиться снова можно тем же кодом. | Disconnect the cloud for “{name}”? Your progress stays both on the device and in the cloud. You can connect again with the same code. | Disconnect the cloud for “{name}”? Your progress stays both on the device and in the cloud. You can connect again with the same code. | Cloud für „{name}“ trennen? Der Fortschritt bleibt auf dem Gerät und in der Cloud. Mit demselben Code kannst du dich wieder verbinden. | Déconnecter le cloud pour « {name} » ? La progression reste sur l’appareil et dans le cloud. Tu pourras te reconnecter avec le même code. | ¿Desconectar la nube de «{name}»? El progreso se queda en el dispositivo y en la nube. Puedes volver a conectarte con el mismo código. | 要断开“{name}”的云端连接吗？进度仍会保留在设备和云端。以后可以用同一个代码重新连接。 |
| `ceNet` | Нет связи с облаком. Прогресс сохранён на устройстве и отправится сам. | No connection to the cloud. Your progress is saved on the device and will be sent automatically. | No connection to the cloud. Your progress is saved on the device and will be sent automatically. | Keine Verbindung zur Cloud. Der Fortschritt ist auf dem Gerät gespeichert und wird automatisch gesendet. | Pas de connexion au cloud. Ta progression est enregistrée sur l’appareil et partira toute seule. | No hay conexión con la nube. El progreso está guardado en el dispositivo y se enviará solo. | 无法连接云端。进度已保存在设备上，会自动发送。 |
| `ceCode` | Такого личного кода нет. Проверьте код или спросите новый у репетитора. | There is no such personal code. Check the code or ask your tutor for a new one. | There is no such personal code. Check the code or ask your tutor for a new one. | Diesen persönlichen Code gibt es nicht. Prüfe den Code oder frag deine Lehrkraft nach einem neuen. | Ce code personnel n’existe pas. Vérifie-le ou demande un nouveau code à ton prof. | Ese código personal no existe. Revísalo o pide otro a tu profe. | 没有这个个人代码。请检查一下，或者向老师要新的代码。 |
| `ceOff` | Этот личный код отключён. Спросите у репетитора. | This personal code is switched off. Ask your tutor. | This personal code is switched off. Ask your tutor. | Dieser persönliche Code ist abgeschaltet. Frag deine Lehrkraft. | Ce code personnel est désactivé. Demande à ton prof. | Este código personal está desactivado. Pregunta a tu profe. | 这个个人代码已停用，请问问老师。 |
| `ceDevices` | К этому коду подключено слишком много устройств. Напишите репетитору. | Too many devices are connected to this code. Message your tutor. | Too many devices are connected to this code. Message your tutor. | Mit diesem Code sind zu viele Geräte verbunden. Schreib deiner Lehrkraft. | Trop d’appareils sont connectés à ce code. Écris à ton prof. | Hay demasiados dispositivos conectados a este código. Escribe a tu profe. | 连接这个代码的设备太多了，请告诉老师。 |
| `ceOften` | Слишком много попыток подряд. Подождите минуту. | Too many tries in a row. Wait a minute. | Too many tries in a row. Wait a minute. | Zu viele Versuche hintereinander. Warte eine Minute. | Trop d’essais de suite. Attends une minute. | Demasiados intentos seguidos. Espera un minuto. | 连续尝试的次数太多，请等一分钟。 |
| `ceBusy` | Облако сейчас не отвечает. Прогресс сохранён на устройстве и отправится сам. | The cloud isn’t responding right now. Your progress is saved on the device and will be sent automatically. | The cloud isn’t responding right now. Your progress is saved on the device and will be sent automatically. | Die Cloud antwortet gerade nicht. Der Fortschritt ist auf dem Gerät gespeichert und wird automatisch gesendet. | Le cloud ne répond pas pour le moment. Ta progression est enregistrée sur l’appareil et partira toute seule. | La nube no responde ahora mismo. El progreso está guardado en el dispositivo y se enviará solo. | 云端现在没有响应。进度已保存在设备上，会自动发送。 |
| `clBad` | В личном коде 8 букв и цифр, например ABCD-2345. Букв O, I, L и цифр 0, 1 в нём не бывает. | A personal code has 8 letters and digits, for example ABCD-2345. It never contains the letters O, I, L or the digits 0, 1. | A personal code has 8 letters and digits, for example ABCD-2345. It never contains the letters O, I, L or the digits 0, 1. | Ein persönlicher Code hat 8 Buchstaben und Ziffern, zum Beispiel ABCD-2345. Die Buchstaben O, I, L und die Ziffern 0, 1 kommen nie vor. | Un code personnel a 8 lettres et chiffres, par exemple ABCD-2345. Il ne contient jamais les lettres O, I, L ni les chiffres 0, 1. | Un código personal tiene 8 letras y cifras, por ejemplo ABCD-2345. Nunca lleva las letras O, I, L ni las cifras 0, 1. | 个人代码由 8 个字母和数字组成，例如 ABCD-2345，不会出现字母 O、I、L 和数字 0、1。 |
| `clTwin` | Этот код уже у ученика «{name}» на этом устройстве. У каждого ученика свой код. | The student “{name}” on this device already has this code. Each student has their own code. | The student “{name}” on this device already has this code. Each student has their own code. | Diesen Code hat schon das Profil „{name}“ auf diesem Gerät. Jedes Profil hat einen eigenen Code. | L’élève « {name} » a déjà ce code sur cet appareil. Chaque élève a son propre code. | «{name}» ya tiene este código en este dispositivo. Cada estudiante tiene su propio código. | 这台设备上的学生“{name}”已经在使用这个代码。每个学生的代码都不同。 |
| `clFail` | Не получилось подключить. Попробуйте ещё раз. | Couldn’t connect. Try again. | Couldn’t connect. Try again. | Verbinden hat nicht geklappt. Versuch es noch einmal. | La connexion a échoué. Essaie encore. | No se ha podido conectar. Inténtalo de nuevo. | 连接失败，请再试一次。 |
| `clNet` | Нет связи с облаком. Код не сохранён — попробуйте, когда будет интернет. | No connection to the cloud. The code wasn’t saved. Try again when you’re online. | No connection to the cloud. The code wasn’t saved. Try again when you’re online. | Keine Verbindung zur Cloud. Der Code wurde nicht gespeichert. Versuch es, wenn du Internet hast. | Pas de connexion au cloud. Le code n’est pas enregistré. Essaie quand tu auras Internet. | No hay conexión con la nube. El código no se ha guardado. Inténtalo cuando tengas internet. | 无法连接云端。代码没有保存，请在有网络时再试。 |
| `clBusy` | Облако сейчас не отвечает. Попробуйте позже. | The cloud isn’t responding right now. Try again later. | The cloud isn’t responding right now. Try again later. | Die Cloud antwortet gerade nicht. Versuch es später. | Le cloud ne répond pas pour le moment. Essaie plus tard. | La nube no responde ahora mismo. Inténtalo más tarde. | 云端现在没有响应，请稍后再试。 |
| `saveFail` | Не получается сохранять прогресс: возможно, включён частный режим браузера | Your progress can’t be saved. Your browser may be in private mode | Your progress can’t be saved. Your browser may be in private mode | Der Fortschritt kann nicht gespeichert werden. Vielleicht ist der private Modus des Browsers an | Impossible d’enregistrer la progression. Le navigateur est peut-être en mode privé | No se puede guardar el progreso. Puede que el navegador esté en modo privado | 无法保存进度，浏览器可能处于无痕模式 |
| `settings` | Настройки | Settings | Settings | Einstellungen | Réglages | Ajustes | 设置 |
| `pickLang` | Выберите языки | Choose your languages | Choose your languages | Wähle deine Sprachen | Choisis tes langues | Elige tus idiomas | 选择语言 |
| `taskLang` | Язык заданий | Question language | Question language | Sprache der Aufgaben | Langue des exercices | Idioma de los ejercicios | 题目语言 |
| `uiLang` | Язык интерфейса | App language | App language | Sprache der App | Langue de l’appli | Idioma de la aplicación | 界面语言 |
| `close` | Готово | Done | Done | Fertig | OK | Listo | 完成 |
| `back` | Назад | Back | Back | Zurück | Retour | Atrás | 返回 |
| `goOn` | Дальше | Next | Next | Weiter | Suivant | Siguiente | 下一步 |
| `install` | Установить | Install | Install | Installieren | Installer | Instalar | 安装 |
| `installRow` | Установить на экран | Add to your screen | Add to your screen | Als App hinzufügen | Ajouter à l’écran | Añadir a la pantalla | 添加到屏幕 |
| `installed` | Уже установлено | Already installed | Already installed | Schon installiert | Déjà installée | Ya está instalada | 已安装 |
| `instTitle` | Добавьте {app} на экран | Add {app} to your screen | Add {app} to your screen | {app} als App hinzufügen | Ajoute {app} à ton écran | Añade {app} a tu pantalla | 把 {app} 添加到屏幕 |
| `instWhy` | Приложение будет открываться одним касанием, даже без интернета. | It will open with one tap, even without the internet. | It will open with one tap, even without the internet. | Dann öffnest du die App mit einem Tippen, auch ohne Internet. | L’appli s’ouvrira d’un seul geste, même sans Internet. | Se abrirá con un toque, incluso sin internet. | 以后点一下就能打开，没有网络也能用。 |
| `instInApp` | Страница открыта внутри другого приложения, отсюда установить нельзя. | This page is open inside another app, so you can’t install it from here. | This page is open inside another app, so you can’t install it from here. | Diese Seite ist in einer anderen App geöffnet. Von hier aus kannst du sie nicht installieren. | Cette page est ouverte dans une autre application. On ne peut pas l’installer d’ici. | Esta página está abierta dentro de otra aplicación y desde aquí no se puede instalar. | 这个页面是在另一个应用里打开的，在这里无法安装。 |
| `inApp1` | Откройте меню [dots] и выберите пункт «Открыть в браузере» или «Открыть в Safari». Название зависит от приложения. | Open the [dots] menu and choose “Open in browser” or “Open in Safari”. The wording depends on the app. | Open the [dots] menu and choose “Open in browser” or “Open in Safari”. The wording depends on the app. | Öffne das Menü [dots] und wähle „Im Browser öffnen“ oder „In Safari öffnen“. Der Name hängt von der App ab. | Ouvre le menu [dots] et choisis « Ouvrir dans le navigateur » ou « Ouvrir dans Safari ». Le nom dépend de l’application. | Abre el menú [dots] y elige «Abrir en el navegador» o «Abrir en Safari». El nombre depende de la aplicación. | 打开 [dots] 菜单，选择“在浏览器中打开”或“在 Safari 中打开”。不同应用的名称可能不一样。 |
| `inApp2` | Или скопируйте ссылку и вставьте её в браузер. | Or copy the link and paste it into your browser. | Or copy the link and paste it into your browser. | Oder kopiere den Link und füge ihn im Browser ein. | Ou copie le lien et colle-le dans ton navigateur. | O copia el enlace y pégalo en el navegador. | 也可以复制链接，粘贴到浏览器里打开。 |
| `copyLink` | Скопировать ссылку | Copy link | Copy link | Link kopieren | Copier le lien | Copiar enlace | 复制链接 |
| `linkCopied` | Скопировано | Copied | Copied | Kopiert | Copié | Copiado | 已复制 |
| `inApp3` | Дальше приложение подскажет, что делать. | The app will then show you what to do. | The app will then show you what to do. | Danach zeigt dir die App, wie es weitergeht. | L’appli te dira ensuite quoi faire. | Después, la aplicación te dirá qué hacer. | 接下来按照应用的提示操作就可以了。 |
| `openSafari` | Откройте эту страницу в Safari. | Open this page in Safari. | Open this page in Safari. | Öffne diese Seite in Safari. | Ouvre cette page dans Safari. | Abre esta página en Safari. | 请用 Safari 浏览器打开这个页面。 |
| `openChrome` | Откройте эту страницу в Chrome. | Open this page in Chrome. | Open this page in Chrome. | Öffne diese Seite in Chrome. | Ouvre cette page dans Chrome. | Abre esta página en Chrome. | 请用 Chrome 打开这个页面。 |
| `openChromeEdge` | Откройте эту страницу в Chrome или Edge. | Open this page in Chrome or Edge. | Open this page in Chrome or Edge. | Öffne diese Seite in Chrome oder Edge. | Ouvre cette page dans Chrome ou Edge. | Abre esta página en Chrome o Edge. | 请用 Chrome 或 Edge 打开这个页面。 |
| `ios1` | Нажмите [dots], затем **Поделиться** [share]. Если [share] видно сразу, нажмите его. | Tap [dots], then tap **Share** [share]. If you can already see [share], tap it. | Tap [dots], then tap **Share** [share]. If you can already see [share], tap it. | Tippe auf [dots] und dann auf **Teilen** [share]. Wenn du [share] schon siehst, tippe direkt darauf. | Touche [dots], puis **Partager** [share]. Si tu vois déjà [share], touche-le. | Toca [dots] y luego **Compartir** [share]. Si ya ves [share], tócalo. | 轻点 [dots]，然后轻点**共享** [share]。如果已经看到 [share]，直接轻点它。 |
| `ios2` | Прокрутите список вниз и выберите **На экран «Домой»** [plus]. | Scroll down the list and tap **Add to Home Screen** [plus]. | Scroll down the list and tap **Add to Home Screen** [plus]. | Scrolle in der Liste nach unten und tippe auf **Zu Home-Bildschirm hinzufügen** [plus]. | Fais défiler la liste et touche **Sur l’écran d’accueil** [plus]. | Baja por la lista y toca **Añadir a pantalla de inicio** [plus]. | 向下滚动列表，轻点**添加到主屏幕** [plus]。 |
| `ios3` | Включите **Открыть как веб-приложение** и нажмите **Добавить**. | Turn on **Open as Web App** and tap **Add**. | Turn on **Open as Web App** and tap **Add**. | Aktiviere **Als Web-App öffnen** und tippe auf **Hinzufügen**. | Active **Ouvrir comme app web** et touche **Ajouter**. | Activa **Abrir como app web** y toca **Añadir**. | 打开**作为网页 App 打开**，然后轻点**添加**。 |
| `ipad1` | Нажмите [share] вверху экрана, затем **Показать больше**. | Tap [share] at the top of the screen, then tap **View More**. | Tap [share] at the top of the screen, then tap **View More**. | Tippe oben auf [share] und dann auf **Mehr anzeigen**. | Touche [share] en haut de l’écran, puis **En voir plus**. | Toca [share] en la parte superior y luego **Ver más**. | 轻点屏幕顶部的 [share]，然后轻点**查看更多**。 |
| `ipad2` | Выберите **На экран «Домой»** [plus]. | Tap **Add to Home Screen** [plus]. | Tap **Add to Home Screen** [plus]. | Tippe auf **Zum Home-Bildschirm** [plus]. | Touche **Sur l’écran d’accueil** [plus]. | Toca **Añadir a pantalla de inicio** [plus]. | 轻点**添加到主屏幕** [plus]。 |
| `and1` | Нажмите [dotsv] справа от адресной строки. | Tap [dotsv] to the right of the address bar. | Tap [dotsv] to the right of the address bar. | Tippe rechts neben der Adressleiste auf [dotsv]. | Touche [dotsv] à droite de la barre d’adresse. | Toca [dotsv] a la derecha de la barra de direcciones. | 点按地址栏右侧的 [dotsv]。 |
| `and2` | Выберите **Установить и создать ярлык**, затем **Установить**. | Tap **Install and create shortcut**, then **Install**. | Tap **Install and create shortcut**, then **Install**. | Tippe auf **Installieren und Verknüpfung erstellen** und dann auf **Installieren**. | Touche **Installer et créer un raccourci**, puis **Installer**. | Toca **Instalar y crear acceso directo** y luego **Instalar**. | 点按**安装并创建快捷方式**，然后点按**安装**。 |
| `and3` | Следуйте инструкциям на экране. | Follow the on-screen instructions. | Follow the on-screen instructions. | Folge der Anleitung auf dem Bildschirm. | Suis les instructions à l’écran. | Sigue las instrucciones de la pantalla. | 按照屏幕上的说明操作。 |
| `chr1` | Нажмите [dotsv] в правом верхнем углу. | Click [dotsv] at the top right. | Click [dotsv] at the top right. | Klicke rechts oben auf [dotsv]. | Clique sur [dotsv] en haut à droite. | Haz clic en [dotsv] arriba a la derecha. | 点击右上角的 [dotsv]。 |
| `chr2` | Выберите **Транслировать, сохранить, поделиться**, затем **Установить страницу как приложение**. | Choose **Cast, save and share**, then **Install page as app…** | Choose **Cast, save, and share**, then **Install page as app…** | Wähle **Streamen, speichern und teilen** und dann **Seite als App installieren…** | Choisis **Caster, enregistrer et partager**, puis **Installer la page en tant qu’appli**. | Elige **Enviar, guardar y compartir** y luego **Instalar página como aplicación…** | 选择**投放、保存和分享**，然后选择**将网页安装为应用…** |
| `edg1` | Нажмите [dots] **Параметры и многое другое** в верхнем углу. | Click [dots] **Settings and more** in the top corner. | Click [dots] **Settings and more** in the top corner. | Klicke oben in der Ecke auf [dots] **Einstellungen und mehr**. | Clique sur [dots] **Paramètres et plus encore** dans le coin supérieur. | Haz clic en [dots] **Configuración y más** en la esquina superior. | 点击顶部角落的 [dots] **设置和更多**。 |
| `edg2` | Выберите **Другие инструменты**, затем **Приложения**, затем **Установите этот сайт как приложение**. | Choose **More tools**, then **Apps**, then **Install this site as an app**. | Choose **More tools**, then **Apps**, then **Install this site as an app**. | Wähle **Weitere Tools**, dann **Apps** und dann **Installieren Sie diese Website als App**. | Choisis **Autres outils**, puis **Apps**, puis **Installez ce site en tant qu’application**. | Elige **Más herramientas**, luego **Aplicaciones** y luego **Instala este sitio como una aplicación**. | 依次选择**更多工具**、**应用程序**、**将此站点安装为应用**。 |
| `mac1` | В строке меню выберите **Файл**, затем **Добавить в Dock**. | In the menu bar, choose **File**, then **Add to Dock**. | In the menu bar, choose **File**, then **Add to Dock**. | Wähle in der Menüleiste **Ablage** und dann **Zum Dock hinzufügen**. | Dans la barre des menus, choisis **Fichier**, puis **Ajouter au Dock**. | En la barra de menús, elige **Archivo** y luego **Añadir al Dock**. | 在菜单栏中选取**文件**，然后选取**添加到程序坞**。 |
| `mac2` | Нажмите **Добавить**. | Click **Add**. | Click **Add**. | Klicke auf **Hinzufügen**. | Clique sur **Ajouter**. | Haz clic en **Añadir**. | 点按**添加**。 |
| `macNote` | Нужна macOS Sonoma 14 или новее. | You need macOS Sonoma 14 or later. | You need macOS Sonoma 14 or later. | Dafür brauchst du macOS Sonoma 14 oder neuer. | Il faut macOS Sonoma 14 ou une version plus récente. | Necesitas macOS Sonoma 14 o posterior. | 需要 macOS Sonoma 14 或更高版本。 |
| `splashTap` | Коснитесь, чтобы начать | Tap to start | Tap to start | Zum Starten tippen | Touche l’écran pour commencer | Toca para empezar | 轻触屏幕开始 |
| `version` | Версия {n} | Version {n} | Version {n} | Version {n} | Version {n} | Versión {n} | 版本 {n} |

## Учебник

На языке интерфейса. Условие примера в уроке — на языке заданий.

### Русский

#### Как работать в тренажёре

В задании даны фигура и условие: через какие точки проходит плоскость или чему она параллельна. Нужно построить **сечение** — многоугольник, по которому плоскость режет фигуру.

**Прямая.** Нажмите на две точки — через них пройдёт прямая. Точки должны лежать в плоскости одной грани, иначе приложение объяснит, почему соединять нельзя.

**Параллельная.** Две точки прямой-образца, потом точка, через которую провести прямую, параллельную образцу.

**Сечение.** Когда вершины найдены, отметьте их по порядку обхода и нажмите «Проверить».

**Подсказка** — кнопка рядом с «3D». Пока она включена, точки пересечения ставятся сами, но только настоящие: если на рисунке прямые перекрещиваются, а точки не появилось, значит, прямые скрещиваются. Когда подсказка выключена, ребро продлевают прямой через две его точки, а пересечение отмечают нажатием на него.

**Один шаг.** Застряли — приложение сделает следующий шаг на вашем рисунке и объяснит его. Дальше можно строить самим.

**3D.** Фигуру можно поворачивать и в повёрнутом виде продолжать строить. Сразу видно, какие прямые скрещиваются. Нажмите «3D» ещё раз — вернётся вид из учебника.

Тип задания освоен, когда три задания подряд решены верно с первой проверки — без подсказки, «Одного шага» и «Решения».

#### Что такое сечение

**Секущая плоскость** — плоскость, которая пересекает многогранник. Часть плоскости внутри многогранника — **сечение**. Это многоугольник: его стороны лежат на гранях, вершины — на рёбрах.

**Главное правило.** Если две точки секущей плоскости лежат в одной грани, соединяем их — это сторона сечения. Почему: по аксиоме, если две точки прямой лежат в плоскости, то и вся прямая лежит в ней. Значит, прямая через эти точки лежит и в секущей плоскости, и в плоскости грани. Две разные плоскости пересекаются по одной прямой — это она.

**Точки разных граней не соединяют.** Например, если K на ребре DA, а M на ребре BC, отрезок KM идёт сквозь пирамиду, а не по её поверхности, — сторон сечения так не найти.

На одной грани — не больше одной стороны сечения: плоскости пересекаются только по одной прямой.

#### Сечение через вершину

Плоскость может проходить через вершину фигуры. Это удобная точка: вершина лежит сразу **во всех гранях**, которые в ней сходятся, поэтому её можно соединять с точками любой из них.

**Две вершины одного ребра.** Если обе лежат в секущей плоскости, то в ней лежит и всё ребро. Оно и есть сторона сечения — проводить ничего не нужно.

**Диагональное сечение** параллелепипеда проходит через рёбра BB₁ и DD₁. Они параллельны, поэтому лежат в одной плоскости. Две другие стороны сечения — диагонали граней BD и B₁D₁.

Противоположные грани и здесь дают параллельные стороны: если на одной грани сторона уже есть, на другой проводим параллельную через известную точку.

#### Параллельные грани

**Теорема.** Если две параллельные плоскости пересечены третьей, то линии их пересечения параллельны. (Эти линии лежат в одной плоскости и не имеют общих точек, потому что не имеют общих точек сами параллельные плоскости.)

У параллелепипеда противоположные грани параллельны. Значит, стороны сечения на противоположных гранях параллельны.

**Как строить.** Если на одной грани сторона сечения уже есть, а на противоположной грани известна только одна точка, — проводим через эту точку прямую, параллельную найденной стороне. В тренажёре это инструмент «Параллельная».

У треугольной призмы параллельны только основания — там работает то же правило.

#### Метод следов

Бывает, что в грани известна только одна точка сечения, а параллельных граней нет. Тогда вторую точку ищем на **продолжении ребра**.

**След** — прямая, по которой секущая плоскость пересекает плоскость грани. Отрезок KL — часть следа на плоскости грани ABD.

**Почему это работает.** Прямая KL и ребро DA лежат в одной плоскости ABD — значит, их можно продлить до пересечения в точке X. X лежит на KL — значит, в секущей плоскости. X лежит на прямой DA — значит, и в плоскости грани ACD. Теперь в плоскости ACD две точки секущей плоскости: X и M. Проводим XM — это след на ACD, он и даёт новую вершину.

**Важно:** продлевать до пересечения можно только прямые из одной плоскости. Прямые из разных граней обычно скрещиваются: на рисунке они «пересекаются», а в пространстве — нет.

#### Точка на продолжении ребра

Точка условия может лежать вне фигуры — на продолжении ребра. Её всё равно можно использовать.

**Почему.** Ребро лежит в двух гранях. Прямая этого ребра лежит в плоскостях обеих граней, значит, и любая её точка — тоже. Поэтому точку на продолжении ребра соединяем с точками этих двух граней: получаем следы секущей плоскости.

Сама такая точка — не вершина сечения: вершины сечения лежат на рёбрах, а не на их продолжениях.

#### Точка в грани

Точка может лежать внутри грани. Тогда она лежит в плоскости только этой грани, и соединять её можно только с точками этой грани или её плоскости — например, с точкой на продолжении ребра.

Прямая через такую точку пересекает края грани в двух местах — это вершины сечения. Сама точка лежит на стороне сечения, но вершиной не является: при проверке её отмечать не нужно.

#### Точки внутри граней

Когда внутри граней лежат сразу две или три точки, главное — найти, с чего начать.

**1. Ищем две точки в плоскости одной грани.** Через них проводим прямую. Там, где она пересекает рёбра этой грани, — вершины сечения.

**2. Переходим в соседнюю грань.** Новая точка лежит на ребре, а ребро принадлежит двум граням. Значит, она уже есть и в соседней грани — соединяем её с точкой, которая лежит там.

**3. Если новая точка оказалась на продолжении ребра**, это тоже хорошо: продолжение ребра лежит в плоскостях обеих его граней.

Сами точки внутри граней лежат на сторонах сечения, но его вершинами не бывают.

#### Пятиугольник и шестиугольник

Сколько сторон может быть у сечения? На каждой грани — не больше одной стороны, поэтому сторон не больше, чем граней.

Сечение тетраэдра — только треугольник или четырёхугольник: плоскость отделяет либо одну вершину от трёх (и пересекает 3 ребра), либо две вершины от двух (и пересекает 4 ребра). У параллелепипеда 6 граней — сечение бывает от треугольника до шестиугольника.

**Порядок работы:** 1) соединить точки, которые лежат в одной грани; 2) где можно — провести параллельные в противоположных гранях; 3) остальное — методом следов. После каждого шага смотрите, в какой грани появилось две точки.

#### Плоскость параллельна грани

Плоскость можно задать и одной точкой, если известно, какой плоскости она параллельна: через точку вне плоскости проходит ровно одна плоскость, параллельная данной.

**Как строить.** Плоскость грани пересекает две параллельные плоскости — данную и секущую — по параллельным прямым. Одну из них мы знаем: это ребро или диагональ грани. Значит, через точку сечения в этой грани проводим прямую, параллельную ей.

Получились новые вершины на рёбрах — повторяем то же самое в соседних гранях.

На рисунке данная плоскость закрашена **фиолетовым**. Инструмент — «Параллельная».

Проверка: в треугольной пирамиде сечение, параллельное грани, — треугольник, подобный этой грани.

#### Плоскость параллельна прямой

Даны две точки K и L и прямая, которой параллельна секущая плоскость.

**Правило.** Если плоскость грани проходит через данную прямую и пересекает секущую плоскость, то линия пересечения параллельна этой прямой.

**Почему.** Обе прямые лежат в плоскости грани. Если бы они пересеклись, общая точка принадлежала бы и данной прямой, и секущей плоскости. Но они параллельны, общих точек у них нет.

**Как строить.** Ищем грань, в которой лежит данная прямая и уже есть точка сечения. Проводим через эту точку прямую, параллельную данной. Дальше — как обычно.

То же верно и для грани, которая сама параллельна данной прямой: линия пересечения двух плоскостей, параллельных одной прямой, параллельна этой прямой.

#### Другие фигуры

Способы те же самые, но сначала посмотрите, какие грани параллельны.

**Правильная шестиугольная призма.** Параллельны основания и противоположные боковые грани: ABB₁A₁ и DEE₁D₁, BCC₁B₁ и EFF₁E₁, CDD₁C₁ и AFF₁A₁. Граней восемь, поэтому сечение может иметь до восьми сторон.

**Наклонный параллелепипед.** Все грани — параллелограммы, противоположные грани параллельны. Строим так же, как в прямоугольном.

**Треугольная призма.** Параллельны только основания.

**Четырёхугольная пирамида SABCD.** Параллельных граней нет — работаем методом следов. Удобно продлевать рёбра основания: все они лежат в одной плоскости.

#### Как проверить себя

Перед тем как нажать «Проверить», пройдитесь по списку:

1. **Каждая сторона лежит на грани**, и на одной грани — не больше одной стороны.

2. **Вершины сечения — на рёбрах.** Точки на продолжениях рёбер и точки внутри граней вершинами не бывают.

3. **Сечение выпуклое** — это часть плоскости внутри выпуклого многогранника.

4. **Стороны на параллельных гранях параллельны** (в параллелепипеде и призме). Если на рисунке они явно не параллельны — где-то ошибка.

5. **Вершины по порядку:** соседние вершины лежат в одной грани.

Потренироваться можно в задании «Найдите ошибку»: сечение уже построено, но с ошибкой.

### English (UK)

#### How the trainer works

Each question gives you a solid and a condition: which points the plane goes through or what it is parallel to. You construct the **cross-section**: the polygon along which the plane cuts the solid.

**{bLine}.** Tap two points to draw the line through them. The points must lie in the plane of one face; otherwise the app explains why you cannot join them.

**{bPar}.** Tap two points of the reference line, then the point through which the parallel line should go.

**{bSec}.** When you have found the vertices, tap them in order around the cross-section and press “{bCheck}”.

**The hint** is the button next to “3D”. While it is on, intersection points appear by themselves, but only real ones: if two lines cross in the drawing and no point appears, the lines are skew. When the hint is off, you extend an edge by drawing the line through two of its points, and you mark an intersection by tapping it.

**{bStep}.** If you are stuck, the app makes the next step on your drawing and explains it. Then you can go on by yourself.

**3D.** You can rotate the solid and keep constructing in the rotated view. You see at once which lines are skew. Tap “3D” again to return to the textbook view.

A type is mastered when you solve three questions in a row correctly at the first check, without the hint, “{bStep}” or “{bSol}”.

#### What is a cross-section?

A **cutting plane** is a plane that cuts through a polyhedron. The part of the plane inside the polyhedron is the **cross-section**. It is a polygon: its sides lie on the faces and its vertices lie on the edges.

**The main rule.** If two points of the cutting plane lie on the same face, join them: this is a side of the cross-section. Why: if two points of a line lie in a plane, the whole line lies in that plane. So the line through these points lies both in the cutting plane and in the plane of the face. Two planes that intersect meet in exactly one line, and this is it.

**Do not join points of different faces.** For example, if K is on the edge DA and M is on the edge BC, the segment KM goes through the pyramid, not along its surface. You cannot find the sides of the cross-section this way.

A face has at most one side of the cross-section, because two planes meet in only one line.

#### Cross-section through a vertex

The plane may pass through a vertex of the solid. This is a handy point: a vertex lies on **all the faces** that meet there, so you can join it to points on any of them.

**Two vertices of one edge.** If both lie in the cutting plane, the whole edge lies in it. The edge itself is a side of the cross-section, so there is nothing to draw.

**A diagonal cross-section** of a cuboid goes through the edges BB₁ and DD₁. They are parallel, so they lie in one plane. The other two sides of the cross-section are the face diagonals BD and B₁D₁.

Opposite faces give parallel sides here too: if you already have a side on one face, draw the parallel through a known point on the opposite face.

#### Parallel faces

**Theorem.** If two parallel planes are cut by a third plane, the lines of intersection are parallel. (These lines lie in one plane and have no common points, because the parallel planes themselves have no common points.)

Opposite faces of a cuboid are parallel. So the sides of the cross-section on opposite faces are parallel.

**How to construct.** If one face already has a side of the cross-section and you know only one point on the opposite face, draw the line through this point parallel to that side. In the trainer, use the tool “{bPar}”.

In a triangular prism only the two bases are parallel, and the same rule works there.

#### The method of traces

Sometimes you know only one point of the cross-section on a face, and there are no parallel faces. Then look for a second point on an **extended edge**.

A **trace** is the line in which the cutting plane meets the plane of a face. The segment KL is part of the trace on the plane of the face ABD.

**Why it works.** The line KL and the edge DA lie in the same plane ABD, so they can be extended until they meet at a point X. X lies on KL, so it is in the cutting plane. X lies on the line DA, so it is also in the plane of the face ACD. Now the plane ACD contains two points of the cutting plane: X and M. Draw XM: this is the trace on ACD, and it gives a new vertex.

**Important:** you can extend lines to an intersection only if they lie in the same plane. Lines from different faces are usually skew: they “cross” in the drawing but not in space.

#### A point on an extended edge

A given point may lie outside the solid, on an extended edge. You can still use it.

**Why.** An edge belongs to two faces. The line of this edge lies in the planes of both faces, so any of its points does too. So you can join a point on an extended edge to points of these two faces, and you get traces of the cutting plane.

Such a point is not a vertex of the cross-section: the vertices lie on the edges, not on their extensions.

#### A point on a face

A point may lie inside a face. Then it lies in the plane of this face only, and you can join it only to points of this face or of its plane, for example to a point on an extended edge.

The line through such a point meets the boundary of the face in two places: these are vertices of the cross-section. The point itself lies on a side of the cross-section but is not a vertex, so do not tap it when you check your answer.

#### Points inside faces

When two or three given points lie inside faces, the main thing is to find where to start.

**1. Look for two points in the plane of one face.** Draw the line through them. Where it meets the edges of this face, you get vertices of the cross-section.

**2. Go to the neighbouring face.** The new point lies on an edge, and an edge belongs to two faces. So the point is already on the neighbouring face too: join it to a point that lies there.

**3. If the new point is on an extended edge**, that is fine too: the extension of an edge lies in the planes of both its faces.

The points inside faces lie on the sides of the cross-section but are never its vertices.

#### Pentagon and hexagon

How many sides can a cross-section have? There is at most one side on each face, so there are no more sides than faces.

A cross-section of a tetrahedron is always a triangle or a quadrilateral: the plane separates either one vertex from three (and meets 3 edges) or two vertices from two (and meets 4 edges). A cuboid has 6 faces, so its cross-section can have from three to six sides.

**What to do:** 1) join the points that lie on the same face; 2) where possible, draw parallels on opposite faces; 3) do the rest with traces. After each step, look for a face that now has two points.

#### A plane parallel to a face

A plane can also be given by one point if you know which plane it is parallel to: through a point outside a plane there is exactly one plane parallel to it.

**How to construct.** The plane of a face meets the two parallel planes, the given one and the cutting one, in parallel lines. We know one of these lines: it is an edge or a diagonal of the face. So, through the point of the cross-section on this face, draw the line parallel to it.

This gives new vertices on the edges. Repeat the same on the neighbouring faces.

In the drawing, the given plane is shaded **purple**. The tool is “{bPar}”.

Check: in a triangular pyramid, a cross-section parallel to a face is a triangle similar to this face.

#### A plane parallel to a line

You are given two points K and L and a line parallel to the cutting plane.

**Rule.** If the plane of a face contains the given line and meets the cutting plane, the line of intersection is parallel to the given line.

**Why.** Both lines lie in the plane of the face. If they met, the common point would belong both to the given line and to the cutting plane. But these are parallel, so they have no common points.

**How to construct.** Look for a face that contains the given line and already has a point of the cross-section. Through this point, draw the line parallel to the given one. Then go on as usual.

The same is true for a face that is itself parallel to the given line: if two planes are both parallel to a line, their line of intersection is parallel to it too.

#### Other solids

The methods are the same, but first look at which faces are parallel.

**Regular hexagonal prism.** The bases are parallel, and so are the opposite lateral faces: ABB₁A₁ and DEE₁D₁, BCC₁B₁ and EFF₁E₁, CDD₁C₁ and AFF₁A₁. There are eight faces, so a cross-section can have up to eight sides.

**Oblique parallelepiped.** All the faces are parallelograms, and opposite faces are parallel. Construct just as in a cuboid.

**Triangular prism.** Only the bases are parallel.

**Square-based pyramid SABCD.** There are no parallel faces, so use traces. It is handy to extend the edges of the base: they all lie in one plane.

#### How to check your work

Before you press “{bCheck}”, go through this list:

1. **Every side lies on a face**, and no face has more than one side.

2. **The vertices of the cross-section are on edges.** Points on extended edges and points inside faces are never vertices.

3. **The cross-section is convex**: it is the part of a plane inside a convex polyhedron.

4. **Sides on parallel faces are parallel** (in a cuboid or a prism). If they are clearly not parallel in the drawing, there is a mistake somewhere.

5. **Vertices in order:** neighbouring vertices lie on the same face.

You can practise with “{kErr}”: the cross-section is already drawn, but with a mistake.

### English (US)

#### How the trainer works

Each problem gives you a solid and a condition: which points the plane goes through or what it is parallel to. You construct the **cross-section**: the polygon along which the plane cuts the solid.

**{bLine}.** Tap two points to draw the line through them. The points must lie in the plane of one face; otherwise the app explains why you cannot join them.

**{bPar}.** Tap two points of the reference line, then the point through which the parallel line should go.

**{bSec}.** When you have found the vertices, tap them in order around the cross-section and press “{bCheck}.”

**The hint** is the button next to “3D.” While it is on, intersection points appear by themselves, but only real ones: if two lines cross in the drawing and no point appears, the lines are skew. When the hint is off, you extend an edge by drawing the line through two of its points, and you mark an intersection by tapping it.

**{bStep}.** If you are stuck, the app makes the next step on your drawing and explains it. Then you can go on by yourself.

**3D.** You can rotate the solid and keep constructing in the rotated view. You see at once which lines are skew. Tap “3D” again to return to the textbook view.

A type is mastered when you solve three problems in a row correctly at the first check, without the hint, “{bStep}” or “{bSol}.”

#### What is a cross-section?

A **cutting plane** is a plane that cuts through a polyhedron. The part of the plane inside the polyhedron is the **cross-section**. It is a polygon: its sides lie on the faces and its vertices lie on the edges.

**The main rule.** If two points of the cutting plane lie on the same face, join them: this is a side of the cross-section. Why: if two points of a line lie in a plane, the whole line lies in that plane. So the line through these points lies both in the cutting plane and in the plane of the face. Two planes that intersect meet in exactly one line, and this is it.

**Do not join points of different faces.** For example, if K is on the edge DA and M is on the edge BC, the segment KM goes through the pyramid, not along its surface. You cannot find the sides of the cross-section this way.

A face has at most one side of the cross-section, because two planes meet in only one line.

#### Cross-section through a vertex

The plane may pass through a vertex of the solid. This is a handy point: a vertex lies on **all the faces** that meet there, so you can join it to points on any of them.

**Two vertices of one edge.** If both lie in the cutting plane, the whole edge lies in it. The edge itself is a side of the cross-section, so there is nothing to draw.

**A diagonal cross-section** of a rectangular prism goes through the edges BB₁ and DD₁. They are parallel, so they lie in one plane. The other two sides of the cross-section are the face diagonals BD and B₁D₁.

Opposite faces give parallel sides here too: if you already have a side on one face, draw the parallel through a known point on the opposite face.

#### Parallel faces

**Theorem.** If two parallel planes are cut by a third plane, the lines of intersection are parallel. (These lines lie in one plane and have no common points, because the parallel planes themselves have no common points.)

Opposite faces of a rectangular prism are parallel. So the sides of the cross-section on opposite faces are parallel.

**How to construct.** If one face already has a side of the cross-section and you know only one point on the opposite face, draw the line through this point parallel to that side. In the trainer, use the tool “{bPar}.”

In a triangular prism only the two bases are parallel, and the same rule works there.

#### The method of traces

Sometimes you know only one point of the cross-section on a face, and there are no parallel faces. Then look for a second point on an **extended edge**.

A **trace** is the line in which the cutting plane meets the plane of a face. The segment KL is part of the trace on the plane of the face ABD.

**Why it works.** The line KL and the edge DA lie in the same plane ABD, so they can be extended until they meet at a point X. X lies on KL, so it is in the cutting plane. X lies on the line DA, so it is also in the plane of the face ACD. Now the plane ACD contains two points of the cutting plane: X and M. Draw XM: this is the trace on ACD, and it gives a new vertex.

**Important:** you can extend lines to an intersection only if they lie in the same plane. Lines from different faces are usually skew: they “cross” in the drawing but not in space.

#### A point on an extended edge

A given point may lie outside the solid, on an extended edge. You can still use it.

**Why.** An edge belongs to two faces. The line of this edge lies in the planes of both faces, so any of its points does too. So you can join a point on an extended edge to points of these two faces, and you get traces of the cutting plane.

Such a point is not a vertex of the cross-section: the vertices lie on the edges, not on their extensions.

#### A point on a face

A point may lie inside a face. Then it lies in the plane of this face only, and you can join it only to points of this face or of its plane, for example to a point on an extended edge.

The line through such a point meets the boundary of the face in two places: these are vertices of the cross-section. The point itself lies on a side of the cross-section but is not a vertex, so do not tap it when you check your answer.

#### Points inside faces

When two or three given points lie inside faces, the main thing is to find where to start.

**1. Look for two points in the plane of one face.** Draw the line through them. Where it meets the edges of this face, you get vertices of the cross-section.

**2. Go to the neighboring face.** The new point lies on an edge, and an edge belongs to two faces. So the point is already on the neighboring face too: join it to a point that lies there.

**3. If the new point is on an extended edge**, that is fine too: the extension of an edge lies in the planes of both its faces.

The points inside faces lie on the sides of the cross-section but are never its vertices.

#### Pentagon and hexagon

How many sides can a cross-section have? There is at most one side on each face, so there are no more sides than faces.

A cross-section of a tetrahedron is always a triangle or a quadrilateral: the plane separates either one vertex from three (and meets 3 edges) or two vertices from two (and meets 4 edges). A rectangular prism has 6 faces, so its cross-section can have from three to six sides.

**What to do:** 1) join the points that lie on the same face; 2) where possible, draw parallels on opposite faces; 3) do the rest with traces. After each step, look for a face that now has two points.

#### A plane parallel to a face

A plane can also be given by one point if you know which plane it is parallel to: through a point outside a plane there is exactly one plane parallel to it.

**How to construct.** The plane of a face meets the two parallel planes, the given one and the cutting one, in parallel lines. We know one of these lines: it is an edge or a diagonal of the face. So, through the point of the cross-section on this face, draw the line parallel to it.

This gives new vertices on the edges. Repeat the same on the neighboring faces.

In the drawing, the given plane is shaded **purple**. The tool is “{bPar}.”

Check: in a triangular pyramid, a cross-section parallel to a face is a triangle similar to this face.

#### A plane parallel to a line

You are given two points K and L and a line parallel to the cutting plane.

**Rule.** If the plane of a face contains the given line and meets the cutting plane, the line of intersection is parallel to the given line.

**Why.** Both lines lie in the plane of the face. If they met, the common point would belong both to the given line and to the cutting plane. But these are parallel, so they have no common points.

**How to construct.** Look for a face that contains the given line and already has a point of the cross-section. Through this point, draw the line parallel to the given one. Then go on as usual.

The same is true for a face that is itself parallel to the given line: if two planes are both parallel to a line, their line of intersection is parallel to it too.

#### Other solids

The methods are the same, but first look at which faces are parallel.

**Regular hexagonal prism.** The bases are parallel, and so are the opposite lateral faces: ABB₁A₁ and DEE₁D₁, BCC₁B₁ and EFF₁E₁, CDD₁C₁ and AFF₁A₁. There are eight faces, so a cross-section can have up to eight sides.

**Oblique parallelepiped.** All the faces are parallelograms, and opposite faces are parallel. Construct just as in a rectangular prism.

**Triangular prism.** Only the bases are parallel.

**Square pyramid SABCD.** There are no parallel faces, so use traces. It is handy to extend the edges of the base: they all lie in one plane.

#### How to check your work

Before you press “{bCheck},” go through this list:

1. **Every side lies on a face**, and no face has more than one side.

2. **The vertices of the cross-section are on edges.** Points on extended edges and points inside faces are never vertices.

3. **The cross-section is convex**: it is the part of a plane inside a convex polyhedron.

4. **Sides on parallel faces are parallel** (in any prism, including a rectangular one). If they are clearly not parallel in the drawing, there is a mistake somewhere.

5. **Vertices in order:** neighboring vertices lie on the same face.

You can practice with “{kErr}”: the cross-section is already drawn, but with a mistake.

### Deutsch

#### So arbeitest du im Trainer

Jede Aufgabe gibt einen Körper und eine Bedingung vor: durch welche Punkte die Ebene geht oder wozu sie parallel ist. Du konstruierst die **Schnittfigur**, also das Vieleck, in dem die Ebene den Körper schneidet.

**{bLine}.** Tippe auf zwei Punkte, dann verläuft die Gerade durch sie. Die Punkte müssen in der Ebene einer Fläche liegen, sonst erklärt dir die App, warum man sie nicht verbinden darf.

**{bPar}.** Tippe auf zwei Punkte der Ausgangsgeraden und dann auf den Punkt, durch den die Parallele gehen soll.

**{bSec}.** Hast du die Ecken gefunden, tippe sie der Reihe nach an und dann auf „{bCheck}“.

**Die Hilfe** ist die Schaltfläche neben „3D“. Ist sie an, erscheinen Schnittpunkte von selbst, aber nur echte: Kreuzen sich zwei Geraden in der Zeichnung und es erscheint kein Punkt, dann sind sie windschief. Ist die Hilfe aus, verlängerst du eine Kante mit einer Geraden durch zwei ihrer Punkte und markierst einen Schnittpunkt durch Antippen.

**{bStep}.** Kommst du nicht weiter, macht die App den nächsten Schritt in deiner Zeichnung und erklärt ihn. Danach konstruierst du selbst weiter.

**3D.** Du kannst den Körper drehen und in der gedrehten Ansicht weiterkonstruieren. So siehst du sofort, welche Geraden windschief sind. Tippe noch einmal auf „3D“, dann kommt das gewohnte Schrägbild zurück.

Eine Aufgabenart ist geschafft, wenn du drei Aufgaben hintereinander beim ersten Prüfen richtig hast – ohne Hilfe, „{bStep}“ und „{bSol}“.

#### Was ist eine Schnittfigur?

Eine **Schnittebene** ist eine Ebene, die ein Polyeder (einen Vielflächner) schneidet. Der Teil der Ebene im Inneren des Polyeders ist die **Schnittfigur**. Sie ist ein Vieleck: Ihre Seiten liegen auf den Flächen, ihre Ecken auf den Kanten.

**Die wichtigste Regel.** Liegen zwei Punkte der Schnittebene in derselben Fläche, verbinden wir sie: Das ist eine Seite der Schnittfigur. Warum? Liegen zwei Punkte einer Geraden in einer Ebene, dann liegt die ganze Gerade in dieser Ebene. Die Gerade durch die beiden Punkte liegt also in der Schnittebene und in der Ebene der Fläche. Schneiden sich zwei Ebenen, dann in genau einer Geraden, und das ist sie.

**Punkte verschiedener Flächen verbindet man nicht.** Liegt zum Beispiel K auf der Kante DA und M auf der Kante BC, dann verläuft die Strecke KM durch die Pyramide und nicht über ihre Oberfläche. So findet man keine Seiten der Schnittfigur.

In jeder Fläche liegt höchstens eine Seite der Schnittfigur, denn zwei Ebenen schneiden sich nur in einer Geraden.

#### Schnitt durch eine Ecke

Die Ebene kann durch eine Ecke des Körpers gehen. Das ist ein praktischer Punkt: Eine Ecke liegt in **allen Flächen**, die dort zusammenstoßen. Man kann sie also mit Punkten jeder dieser Flächen verbinden.

**Zwei Ecken einer Kante.** Liegen beide in der Schnittebene, dann liegt die ganze Kante darin. Sie ist selbst eine Seite der Schnittfigur, man muss nichts zeichnen.

**Der Diagonalschnitt** eines Quaders geht durch die Kanten BB₁ und DD₁. Sie sind parallel, liegen also in einer Ebene. Die beiden anderen Seiten der Schnittfigur sind die Flächendiagonalen BD und B₁D₁.

Gegenüberliegende Flächen liefern auch hier parallele Seiten: Gibt es in einer Fläche schon eine Seite, zeichnen wir in der gegenüberliegenden die Parallele durch einen bekannten Punkt.

#### Parallele Flächen

**Satz.** Werden zwei parallele Ebenen von einer dritten Ebene geschnitten, dann sind die Schnittgeraden parallel. (Diese Geraden liegen in einer Ebene und haben keinen gemeinsamen Punkt, weil schon die parallelen Ebenen keinen gemeinsamen Punkt haben.)

Beim Quader sind gegenüberliegende Flächen parallel. Also sind die Seiten der Schnittfigur in gegenüberliegenden Flächen parallel.

**So konstruierst du.** Gibt es in einer Fläche schon eine Seite der Schnittfigur und kennst du in der gegenüberliegenden Fläche nur einen Punkt, dann zeichne durch diesen Punkt die Parallele zu dieser Seite. Im Trainer ist das das Werkzeug „{bPar}“.

Beim dreiseitigen Prisma sind nur Grund- und Deckfläche parallel. Dort gilt dieselbe Regel.

#### Das Spurgeraden-Verfahren

Manchmal kennt man in einer Fläche nur einen Punkt der Schnittfigur, und parallele Flächen gibt es nicht. Dann suchen wir den zweiten Punkt auf der **Verlängerung einer Kante**.

Eine **Spurgerade** ist die Gerade, in der die Schnittebene die Ebene einer Fläche schneidet. Die Strecke KL ist ein Teil der Spurgeraden in der Ebene der Fläche ABD.

**Warum das funktioniert.** Die Gerade KL und die Kante DA liegen in derselben Ebene ABD, also kann man sie bis zu einem Schnittpunkt X verlängern. X liegt auf KL, also in der Schnittebene. X liegt auf der Geraden DA, also auch in der Ebene der Fläche ACD. Jetzt gibt es in der Ebene ACD zwei Punkte der Schnittebene: X und M. Wir zeichnen XM: Das ist die Spurgerade in ACD, und sie liefert eine neue Ecke.

**Wichtig:** Bis zu einem Schnittpunkt verlängern darf man nur Geraden derselben Ebene. Geraden aus verschiedenen Flächen sind meist windschief: In der Zeichnung „schneiden“ sie sich, im Raum nicht.

#### Punkt auf der Verlängerung einer Kante

Ein gegebener Punkt kann außerhalb des Körpers liegen, auf der Verlängerung einer Kante. Benutzen kann man ihn trotzdem.

**Warum?** Eine Kante gehört zu zwei Flächen. Die Gerade durch diese Kante liegt in den Ebenen beider Flächen, also auch jeder ihrer Punkte. Deshalb verbinden wir einen Punkt auf der Verlängerung einer Kante mit Punkten dieser beiden Flächen und erhalten Spurgeraden der Schnittebene.

Ein solcher Punkt ist selbst keine Ecke der Schnittfigur: Die Ecken liegen auf den Kanten, nicht auf ihren Verlängerungen.

#### Punkt in einer Fläche

Ein Punkt kann im Inneren einer Fläche liegen. Dann liegt er nur in der Ebene dieser Fläche. Verbinden kann man ihn nur mit Punkten dieser Fläche oder ihrer Ebene, zum Beispiel mit einem Punkt auf der Verlängerung einer Kante.

Die Gerade durch einen solchen Punkt schneidet den Rand der Fläche an zwei Stellen: Das sind Ecken der Schnittfigur. Der Punkt selbst liegt auf einer Seite der Schnittfigur, ist aber keine Ecke. Beim Prüfen markierst du ihn nicht.

#### Punkte im Inneren von Flächen

Liegen gleich zwei oder drei Punkte im Inneren von Flächen, ist die Hauptfrage, womit man anfängt.

**1. Suche zwei Punkte in der Ebene einer Fläche.** Zeichne die Gerade durch sie. Dort, wo sie die Kanten dieser Fläche schneidet, liegen Ecken der Schnittfigur.

**2. Gehe zur Nachbarfläche.** Der neue Punkt liegt auf einer Kante, und eine Kante gehört zu zwei Flächen. Also liegt er auch schon in der Nachbarfläche: Verbinde ihn mit einem Punkt, der dort liegt.

**3. Liegt der neue Punkt auf der Verlängerung einer Kante**, ist das auch gut: Die Verlängerung einer Kante liegt in den Ebenen ihrer beiden Flächen.

Die Punkte im Inneren der Flächen liegen auf den Seiten der Schnittfigur, sind aber nie ihre Ecken.

#### Fünfeck und Sechseck

Wie viele Seiten kann eine Schnittfigur haben? In jeder Fläche liegt höchstens eine Seite, also gibt es nicht mehr Seiten als Flächen.

Beim Tetraeder ist die Schnittfigur immer ein Dreieck oder ein Viereck: Die Ebene trennt entweder eine Ecke von den drei anderen (und schneidet 3 Kanten) oder zwei Ecken von den zwei anderen (und schneidet 4 Kanten). Ein Quader hat 6 Flächen: Die Schnittfigur kann drei bis sechs Seiten haben.

**So gehst du vor:** 1) Punkte verbinden, die in derselben Fläche liegen; 2) wo es geht, Parallelen in gegenüberliegenden Flächen zeichnen; 3) den Rest mit Spurgeraden. Schau nach jedem Schritt, in welcher Fläche es jetzt zwei Punkte gibt.

#### Ebene parallel zu einer Fläche

Eine Ebene kann auch durch einen einzigen Punkt gegeben sein, wenn man weiß, zu welcher Ebene sie parallel ist: Durch einen Punkt außerhalb einer Ebene geht genau eine dazu parallele Ebene.

**So konstruierst du.** Die Ebene einer Fläche schneidet die beiden parallelen Ebenen, die gegebene und die Schnittebene, in parallelen Geraden. Eine davon kennen wir: Es ist eine Kante oder eine Flächendiagonale. Also zeichnen wir durch den Punkt der Schnittfigur in dieser Fläche die Parallele dazu.

So entstehen neue Ecken auf den Kanten. In den Nachbarflächen wiederholen wir dasselbe.

In der Zeichnung ist die gegebene Ebene **violett** gefärbt. Das Werkzeug heißt „{bPar}“.

Probe: Bei der dreiseitigen Pyramide ist ein Schnitt parallel zu einer Fläche ein Dreieck, das zu dieser Fläche ähnlich ist.

#### Ebene parallel zu einer Geraden

Gegeben sind zwei Punkte K und L und eine Gerade, zu der die Schnittebene parallel ist.

**Regel.** Enthält die Ebene einer Fläche die gegebene Gerade und schneidet sie die Schnittebene, dann ist die Schnittgerade parallel zur gegebenen Geraden.

**Warum?** Beide Geraden liegen in der Ebene der Fläche. Würden sie sich schneiden, läge der gemeinsame Punkt auf der gegebenen Geraden und in der Schnittebene. Diese sind aber parallel und haben keinen gemeinsamen Punkt.

**So konstruierst du.** Suche eine Fläche, in der die gegebene Gerade liegt und in der es schon einen Punkt der Schnittfigur gibt. Zeichne durch diesen Punkt die Parallele zur gegebenen Geraden. Weiter geht es wie gewohnt.

Dasselbe gilt für eine Fläche, die selbst parallel zur gegebenen Geraden ist: Sind zwei Ebenen zu einer Geraden parallel, dann ist auch ihre Schnittgerade zu ihr parallel.

#### Andere Körper

Die Verfahren sind dieselben, aber schau zuerst, welche Flächen parallel sind.

**Regelmäßiges sechsseitiges Prisma.** Parallel sind Grund- und Deckfläche und die gegenüberliegenden Seitenflächen: ABB₁A₁ und DEE₁D₁, BCC₁B₁ und EFF₁E₁, CDD₁C₁ und AFF₁A₁. Es gibt acht Flächen, also kann die Schnittfigur bis zu acht Seiten haben.

**Schiefes Parallelepiped (Spat).** Alle Flächen sind Parallelogramme, gegenüberliegende Flächen sind parallel. Man konstruiert genauso wie beim Quader.

**Dreiseitiges Prisma.** Nur Grund- und Deckfläche sind parallel.

**Quadratische Pyramide SABCD.** Es gibt keine parallelen Flächen, also arbeiten wir mit Spurgeraden. Praktisch ist es, die Kanten der Grundfläche zu verlängern: Sie liegen alle in einer Ebene.

#### So überprüfst du deine Lösung

Geh diese Liste durch, bevor du auf „{bCheck}“ tippst:

1. **Jede Seite liegt auf einer Fläche**, und in jeder Fläche liegt höchstens eine Seite.

2. **Die Ecken der Schnittfigur liegen auf Kanten.** Punkte auf Verlängerungen von Kanten und Punkte im Inneren von Flächen sind nie Ecken.

3. **Die Schnittfigur ist konvex**: Sie ist der Teil einer Ebene im Inneren eines konvexen Körpers.

4. **Seiten in parallelen Flächen sind parallel** (beim Quader und beim Prisma). Sind sie in der Zeichnung deutlich nicht parallel, steckt irgendwo ein Fehler.

5. **Ecken der Reihe nach:** Benachbarte Ecken liegen in derselben Fläche.

Üben kannst du das mit „{kErr}“: Die Schnittfigur ist schon gezeichnet, enthält aber einen Fehler.

### Français

#### Comment utiliser l’appli

Chaque exercice donne un solide et une condition : par quels points passe le plan ou à quoi il est parallèle. Il faut construire la **section**, c’est-à-dire le polygone suivant lequel le plan coupe le solide.

**{bLine}.** Touche deux points : la droite passe par ces points. Ils doivent être dans le plan d’une même face, sinon l’appli t’explique pourquoi on ne peut pas les relier.

**{bPar}.** Touche deux points de la droite de référence, puis le point par lequel doit passer la parallèle.

**{bSec}.** Quand tu as trouvé les sommets, touche-les dans l’ordre en faisant le tour, puis touche « {bCheck} ».

**L’aide** est le bouton à côté de « 3D ». Quand elle est activée, les points d’intersection apparaissent tout seuls, mais seulement les vrais : si deux droites se croisent sur la figure et qu’aucun point n’apparaît, elles ne sont pas coplanaires. Quand l’aide est désactivée, on prolonge une arête en traçant la droite passant par deux de ses points et on marque une intersection en la touchant.

**{bStep}.** Tu es bloqué ? L’appli fait l’étape suivante sur ta figure et l’explique. Ensuite, tu peux continuer sans aide.

**3D.** Tu peux faire tourner le solide et continuer à construire dans cette position. On voit tout de suite quelles droites ne sont pas coplanaires. Touche encore « 3D » pour revenir à la vue en perspective habituelle.

Un type d’exercice est maîtrisé après trois exercices de suite réussis dès la première vérification, sans l’aide, ni « {bStep} », ni « {bSol} ».

#### Qu’est-ce qu’une section ?

Un **plan de coupe** est un plan qui coupe un polyèdre. La partie du plan située à l’intérieur du polyèdre est la **section**. C’est un polygone : ses côtés sont sur les faces et ses sommets sur les arêtes.

**La règle principale.** Si deux points du plan de coupe sont sur une même face, on les relie : c’est un côté de la section. Pourquoi ? Si deux points d’une droite appartiennent à un plan, toute la droite est contenue dans ce plan. La droite passant par ces points est donc à la fois dans le plan de coupe et dans le plan de la face. Or deux plans sécants se coupent suivant une seule droite : c’est elle.

**On ne relie pas des points de faces différentes.** Par exemple, si K est sur l’arête [DA] et M sur l’arête [BC], le segment [KM] traverse le tétraèdre au lieu de suivre sa surface : on ne trouve pas ainsi les côtés de la section.

Une face porte au plus un côté de la section, car deux plans sécants n’ont qu’une seule droite commune.

#### Section passant par un sommet

Le plan peut passer par un sommet du solide. C’est un point pratique : un sommet appartient à **toutes les faces** qui s’y rejoignent, on peut donc le relier à des points de chacune d’elles.

**Deux sommets d’une même arête.** S’ils sont tous les deux dans le plan de coupe, toute l’arête y est aussi. Cette arête est un côté de la section : il n’y a rien à tracer.

**La section diagonale** d’un pavé droit passe par les arêtes [BB₁] et [DD₁]. Elles sont parallèles, donc coplanaires. Les deux autres côtés de la section sont les diagonales de faces [BD] et [B₁D₁].

Ici aussi, les faces opposées donnent des côtés parallèles : si une face porte déjà un côté, on trace sur la face opposée la parallèle passant par un point connu.

#### Faces parallèles

**Propriété.** Si deux plans sont parallèles, tout plan qui coupe l’un coupe l’autre, et les droites d’intersection sont parallèles. (Ces droites sont dans un même plan et n’ont aucun point commun, puisque les plans parallèles n’en ont pas.)

Les faces opposées d’un pavé droit sont parallèles. Les côtés de la section situés sur des faces opposées sont donc parallèles.

**Comment construire.** Si une face porte déjà un côté de la section et que l’on ne connaît qu’un seul point sur la face opposée, on trace par ce point la parallèle à ce côté. Dans l’appli, c’est l’outil « {bPar} ».

Dans un prisme à base triangulaire, seules les deux bases sont parallèles : la même règle s’y applique.

#### La méthode des traces

Parfois, on ne connaît qu’un seul point de la section sur une face, et il n’y a pas de faces parallèles. On cherche alors un deuxième point sur le **prolongement d’une arête**.

Une **trace** est la droite d’intersection du plan de coupe avec le plan d’une face. Le segment [KL] fait partie de la trace sur le plan de la face ABD.

**Pourquoi ça marche.** La droite (KL) et l’arête [DA] sont dans le même plan (ABD) : on peut donc les prolonger jusqu’à leur intersection X. X est sur (KL), donc dans le plan de coupe. X est sur (DA), donc aussi dans le plan de la face ACD. Le plan (ACD) contient maintenant deux points du plan de coupe : X et M. On trace (XM) : c’est la trace sur ACD, et elle donne un nouveau sommet.

**Important :** on ne peut prolonger jusqu’à une intersection que des droites d’un même plan. Des droites prises sur des faces différentes sont le plus souvent non coplanaires : elles se « croisent » sur la figure, mais pas dans l’espace.

#### Point sur le prolongement d’une arête

Un point donné peut être à l’extérieur du solide, sur le prolongement d’une arête. On peut quand même s’en servir.

**Pourquoi ?** Une arête appartient à deux faces. La droite qui la porte est dans les plans de ces deux faces, donc chacun de ses points aussi. On relie donc un point du prolongement d’une arête à des points de ces deux faces : on obtient des traces du plan de coupe.

Un tel point n’est pas un sommet de la section : les sommets sont sur les arêtes, pas sur leurs prolongements.

#### Point sur une face

Un point peut être à l’intérieur d’une face. Il n’est alors que dans le plan de cette face, et on ne peut le relier qu’à des points de cette face ou de son plan, par exemple à un point du prolongement d’une arête.

La droite passant par un tel point coupe le bord de la face en deux endroits : ce sont des sommets de la section. Le point lui-même est sur un côté de la section, mais ce n’est pas un sommet : ne le marque pas au moment de vérifier.

#### Points à l’intérieur des faces

Quand deux ou trois points sont à l’intérieur de faces, l’essentiel est de trouver par où commencer.

**1. Cherche deux points dans le plan d’une même face.** Trace la droite qui passe par ces points. Là où elle coupe les arêtes de cette face, on obtient des sommets de la section.

**2. Passe à la face voisine.** Le nouveau point est sur une arête, et une arête appartient à deux faces. Il est donc déjà sur la face voisine : relie-le à un point qui s’y trouve.

**3. Si le nouveau point est sur le prolongement d’une arête**, c’est bien aussi : ce prolongement est dans les plans des deux faces de l’arête.

Les points situés à l’intérieur des faces sont sur les côtés de la section, mais n’en sont jamais des sommets.

#### Pentagone et hexagone

Combien de côtés une section peut-elle avoir ? Chaque face porte au plus un côté, donc il n’y a pas plus de côtés que de faces.

La section d’un tétraèdre est toujours un triangle ou un quadrilatère : le plan sépare soit un sommet des trois autres (et coupe 3 arêtes), soit deux sommets des deux autres (et coupe 4 arêtes). Un pavé droit a 6 faces : sa section peut avoir de trois à six côtés.

**Comment faire :** 1) relier les points situés sur une même face ; 2) quand c’est possible, tracer des parallèles sur les faces opposées ; 3) finir avec les traces. Après chaque étape, regarde sur quelle face il y a maintenant deux points.

#### Plan parallèle à une face

Un plan peut aussi être donné par un seul point si l’on sait à quel plan il est parallèle : par un point extérieur à un plan, il passe un et un seul plan parallèle à ce plan.

**Comment construire.** Le plan d’une face coupe les deux plans parallèles, le plan donné et le plan de coupe, suivant des droites parallèles. On connaît l’une d’elles : c’est une arête ou une diagonale de la face. On trace donc sa parallèle par le point de la section situé sur cette face.

On obtient de nouveaux sommets sur les arêtes. On recommence sur les faces voisines.

Sur la figure, le plan donné est colorié en **violet**. L’outil est « {bPar} ».

Vérification : dans un tétraèdre, la section parallèle à une face est un triangle semblable à cette face.

#### Plan parallèle à une droite

On donne deux points K et L et une droite à laquelle le plan de coupe est parallèle.

**Règle.** Si le plan d’une face contient la droite donnée et coupe le plan de coupe, alors la droite d’intersection est parallèle à la droite donnée.

**Pourquoi ?** Les deux droites sont dans le plan de la face. Si elles se coupaient, leur point commun appartiendrait à la fois à la droite donnée et au plan de coupe. Or ceux-ci sont parallèles : ils n’ont aucun point commun.

**Comment construire.** Cherche une face qui contient la droite donnée et où l’on connaît déjà un point de la section. Trace par ce point la parallèle à la droite donnée. Ensuite, continue comme d’habitude.

C’est vrai aussi pour une face elle-même parallèle à la droite donnée : si deux plans sécants sont parallèles à une même droite, leur droite d’intersection est parallèle à cette droite.

#### Autres solides

Les méthodes sont les mêmes, mais regarde d’abord quelles faces sont parallèles.

**Prisme régulier à base hexagonale.** Les bases sont parallèles, et les faces latérales opposées aussi : ABB₁A₁ et DEE₁D₁, BCC₁B₁ et EFF₁E₁, CDD₁C₁ et AFF₁A₁. Il y a huit faces, donc la section peut avoir jusqu’à huit côtés.

**Parallélépipède oblique.** Toutes les faces sont des parallélogrammes et les faces opposées sont parallèles. On construit comme dans un pavé droit.

**Prisme à base triangulaire.** Seules les bases sont parallèles.

**Pyramide à base carrée SABCD.** Il n’y a pas de faces parallèles : on utilise les traces. Il est pratique de prolonger les arêtes de la base, car elles sont toutes dans un même plan.

#### Comment vérifier son travail

Avant de toucher « {bCheck} », parcours cette liste :

1. **Chaque côté est sur une face**, et une face porte au plus un côté.

2. **Les sommets de la section sont sur les arêtes.** Les points situés sur les prolongements des arêtes ou à l’intérieur des faces ne sont jamais des sommets.

3. **La section est convexe** : c’est la partie d’un plan située à l’intérieur d’un polyèdre convexe.

4. **Les côtés situés sur des faces parallèles sont parallèles** (dans un pavé droit ou un prisme). S’ils ne le sont clairement pas sur la figure, il y a une erreur quelque part.

5. **Les sommets dans l’ordre :** deux sommets voisins sont sur une même face.

Tu peux t’entraîner avec « {kErr} » : la section est déjà tracée, mais elle contient une erreur.

### Español

#### Cómo se usa la aplicación

Cada ejercicio da un cuerpo y una condición: por qué puntos pasa el plano o a qué es paralelo. Hay que construir la **sección**: el polígono en que el plano corta el cuerpo.

**{bLine}.** Toca dos puntos y se trazará la recta que pasa por ellos. Los puntos deben estar en el plano de una misma cara; si no, la aplicación te explica por qué no se pueden unir.

**{bPar}.** Toca dos puntos de la recta de referencia y luego el punto por el que debe pasar la paralela.

**{bSec}.** Cuando tengas los vértices, tócalos en orden siguiendo el contorno y pulsa «{bCheck}».

**La ayuda** es el botón junto a «3D». Si está activada, los puntos de corte aparecen solos, pero solo los verdaderos: si dos rectas parecen cortarse en la figura y no aparece ningún punto, es que se cruzan sin cortarse: no están en un mismo plano. Con la ayuda desactivada, una arista se prolonga con la recta que pasa por dos de sus puntos, y un corte se marca tocándolo.

**{bStep}.** Si te atascas, la aplicación da el siguiente paso en tu figura y lo explica. Después puedes seguir por tu cuenta.

**3D.** Puedes girar el cuerpo y seguir construyendo en esa posición. Se ve enseguida qué rectas se cruzan sin cortarse. Toca «3D» otra vez para volver a la vista habitual.

Un tipo de ejercicio está dominado cuando resuelves bien tres seguidos a la primera, sin la ayuda, sin «{bStep}» y sin «{bSol}».

#### ¿Qué es una sección?

Un **plano de corte** es un plano que corta un poliedro. La parte del plano que queda dentro del poliedro es la **sección**. Es un polígono: sus lados están en las caras y sus vértices, en las aristas.

**La regla principal.** Si dos puntos del plano de corte están en una misma cara, los unimos: es un lado de la sección. ¿Por qué? Si dos puntos de una recta están en un plano, toda la recta está en él. Por eso la recta que pasa por esos puntos está en el plano de corte y también en el plano de la cara. Dos planos distintos que se cortan lo hacen en una sola recta: es esta.

**No se unen puntos de caras distintas.** Por ejemplo, si K está en la arista DA y M en la arista BC, el segmento KM atraviesa la pirámide en vez de ir por su superficie: así no se encuentran los lados de la sección.

En cada cara hay como mucho un lado de la sección, porque dos planos se cortan en una sola recta.

#### Sección por un vértice

El plano puede pasar por un vértice del cuerpo. Es un punto cómodo: un vértice está en **todas las caras** que se juntan en él, así que se puede unir con puntos de cualquiera de ellas.

**Dos vértices de una misma arista.** Si los dos están en el plano de corte, toda la arista está en él. La propia arista es un lado de la sección: no hay que trazar nada.

**La sección diagonal** de un ortoedro pasa por las aristas BB₁ y DD₁. Son paralelas, así que están en un mismo plano. Los otros dos lados de la sección son las diagonales de las caras, BD y B₁D₁.

También aquí las caras opuestas dan lados paralelos: si en una cara ya hay un lado, en la opuesta trazamos la paralela por un punto conocido.

#### Caras paralelas

**Teorema.** Si un plano corta dos planos paralelos, las rectas de intersección son paralelas. (Esas rectas están en un mismo plano y no tienen puntos comunes, porque los planos paralelos tampoco los tienen.)

Las caras opuestas de un ortoedro son paralelas. Por eso los lados de la sección en caras opuestas son paralelos.

**Cómo se construye.** Si en una cara ya hay un lado de la sección y en la cara opuesta solo se conoce un punto, trazamos por ese punto la paralela a ese lado. En la aplicación es la herramienta «{bPar}».

En un prisma triangular solo son paralelas las dos bases: allí vale la misma regla.

#### El método de las trazas

A veces en una cara solo se conoce un punto de la sección y no hay caras paralelas. Entonces buscamos el segundo punto en la **prolongación de una arista**.

Una **traza** es la recta en que el plano de corte corta el plano de una cara. El segmento KL es parte de la traza en el plano de la cara ABD.

**Por qué funciona.** La recta KL y la arista DA están en el mismo plano ABD, así que se pueden prolongar hasta que se corten en un punto X. X está en KL, luego está en el plano de corte. X está en la recta DA, luego también está en el plano de la cara ACD. Ahora en el plano ACD hay dos puntos del plano de corte: X y M. Trazamos XM: es la traza en ACD, y nos da un vértice nuevo.

**Importante:** solo se pueden prolongar hasta cortarse rectas de un mismo plano. Las rectas de caras distintas normalmente se cruzan: en la figura parece que se cortan, pero en el espacio no.

#### Punto en la prolongación de una arista

Un punto dado puede estar fuera del cuerpo, en la prolongación de una arista. Aun así, se puede usar.

**¿Por qué?** Una arista pertenece a dos caras. La recta de esa arista está en los planos de las dos caras, así que cualquiera de sus puntos también. Por eso unimos un punto de la prolongación de una arista con puntos de esas dos caras y obtenemos trazas del plano de corte.

Un punto así no es un vértice de la sección: los vértices están en las aristas, no en sus prolongaciones.

#### Punto en una cara

Un punto puede estar dentro de una cara. Entonces solo está en el plano de esa cara, y solo se puede unir con puntos de esa cara o de su plano, por ejemplo con un punto de la prolongación de una arista.

La recta que pasa por ese punto corta el borde de la cara en dos sitios: son vértices de la sección. El propio punto está en un lado de la sección, pero no es un vértice: al comprobar no hay que marcarlo.

#### Puntos dentro de las caras

Cuando hay dos o tres puntos dentro de caras, lo principal es encontrar por dónde empezar.

**1. Busca dos puntos en el plano de una misma cara.** Traza la recta que pasa por ellos. Donde corta las aristas de esa cara hay vértices de la sección.

**2. Pasa a la cara vecina.** El punto nuevo está en una arista, y una arista pertenece a dos caras. Así que ya está también en la cara vecina: únelo con un punto que esté en ella.

**3. Si el punto nuevo cae en la prolongación de una arista**, también sirve: la prolongación de una arista está en los planos de sus dos caras.

Los puntos de dentro de las caras están en los lados de la sección, pero nunca son sus vértices.

#### Pentágono y hexágono

¿Cuántos lados puede tener una sección? En cada cara hay como mucho un lado, así que no hay más lados que caras.

La sección de un tetraedro siempre es un triángulo o un cuadrilátero: el plano separa un vértice de los otros tres (y corta 3 aristas) o dos vértices de los otros dos (y corta 4 aristas). Un ortoedro tiene 6 caras: su sección puede tener de tres a seis lados.

**Cómo proceder:** 1) unir los puntos que están en una misma cara; 2) donde se pueda, trazar paralelas en las caras opuestas; 3) el resto, con trazas. Después de cada paso, mira en qué cara hay ya dos puntos.

#### Plano paralelo a una cara

Un plano también se puede dar con un solo punto si se sabe a qué plano es paralelo: por un punto exterior a un plano pasa un único plano paralelo a él.

**Cómo se construye.** El plano de una cara corta los dos planos paralelos, el dado y el de corte, en rectas paralelas. Conocemos una de ellas: es una arista o una diagonal de la cara. Así que, por el punto de la sección que está en esa cara, trazamos la paralela a ella.

Aparecen vértices nuevos en las aristas: repetimos lo mismo en las caras vecinas.

En la figura, el plano dado está coloreado en **morado**. La herramienta es «{bPar}».

Comprobación: en una pirámide triangular, la sección paralela a una cara es un triángulo semejante a esa cara.

#### Plano paralelo a una recta

Se dan dos puntos K y L y una recta a la que es paralelo el plano de corte.

**Regla.** Si el plano de una cara contiene la recta dada y corta el plano de corte, la recta de intersección es paralela a la recta dada.

**¿Por qué?** Las dos rectas están en el plano de la cara. Si se cortaran, el punto común estaría en la recta dada y también en el plano de corte. Pero son paralelos: no tienen puntos comunes.

**Cómo se construye.** Busca una cara que contenga la recta dada y en la que ya haya un punto de la sección. Traza por ese punto la paralela a la recta dada. Después, sigue como siempre.

Lo mismo vale para una cara que sea paralela a la recta dada: si dos planos que se cortan son paralelos a una recta, su intersección también es paralela a esa recta.

#### Otros cuerpos

Los métodos son los mismos, pero mira primero qué caras son paralelas.

**Prisma hexagonal regular.** Son paralelas las bases y también las caras laterales opuestas: ABB₁A₁ y DEE₁D₁, BCC₁B₁ y EFF₁E₁, CDD₁C₁ y AFF₁A₁. Hay ocho caras, así que la sección puede tener hasta ocho lados.

**Paralelepípedo oblicuo.** Todas las caras son paralelogramos y las opuestas son paralelas. Se construye igual que en el ortoedro.

**Prisma triangular.** Solo son paralelas las bases.

**Pirámide cuadrangular SABCD.** No hay caras paralelas: usamos trazas. Es cómodo prolongar las aristas de la base, porque todas están en un mismo plano.

#### Cómo comprobar tu trabajo

Antes de tocar «{bCheck}», repasa esta lista:

1. **Cada lado está en una cara**, y en cada cara hay como mucho un lado.

2. **Los vértices de la sección están en las aristas.** Los puntos de las prolongaciones de las aristas y los de dentro de las caras nunca son vértices.

3. **La sección es convexa**: es la parte de un plano que queda dentro de un poliedro convexo.

4. **Los lados en caras paralelas son paralelos** (en el ortoedro y en el prisma). Si en la figura claramente no lo son, hay un error en alguna parte.

5. **Los vértices, en orden:** dos vértices consecutivos están en una misma cara.

Puedes practicar con «{kErr}»: la sección ya está dibujada, pero tiene un error.

### 中文

#### 怎样使用这个练习工具

每道题给出一个几何体和一个条件：平面经过哪些点，或者与什么平行。你要作出**截面**，也就是平面截几何体所得的多边形。

**{bLine}。**点两个点，就会画出过这两点的直线。这两个点必须在同一个面所在的平面内，否则程序会说明为什么不能连接。

**{bPar}。**先点参照直线上的两个点，再点平行线要经过的点。

**{bSec}。**找到顶点后，沿着边界依次点它们，再点“{bCheck}”。

**提示**是“3D”旁边的按钮。打开时，交点会自动标出，但只标真正的交点：如果图上两条直线看起来相交，却没有出现点，说明它们是异面直线。关闭时，过棱上两点画直线来延长棱，交点要自己点出来。

**{bStep}。**做不下去时，程序会在你的图上完成下一步并说明理由，之后你可以自己接着作。

**3D。**可以旋转几何体，并在旋转后的图上继续作图，哪些直线异面一眼就能看出来。再点一次“3D”，就回到课本上的直观图。

连续三题第一次检查就正确，且没有使用提示、“{bStep}”和“{bSol}”，这一类题就算掌握了。

#### 什么是截面

**截平面**是与多面体相交的平面。截平面在多面体内部的部分就是**截面**。截面是多边形：它的边在多面体的面上，顶点在棱上。

**最重要的规则。**如果截平面上的两个点在同一个面内，就连接它们，得到截面的一条边。为什么？如果一条直线上的两个点在一个平面内，那么这条直线在这个平面内。所以过这两点的直线既在截平面内，又在这个面所在的平面内。两个不重合的平面相交，只有一条交线，就是这条直线。

**不同面内的点不能连接。**例如，K在棱DA上，M在棱BC上，线段KM穿过三棱锥的内部，而不在它的表面上，这样找不到截面的边。

每个面上最多有截面的一条边，因为两个平面只有一条交线。

#### 过顶点的截面

平面可以经过几何体的顶点。这样的点很好用：一个顶点同时在交于它的**所有面**内，所以它可以与其中任何一个面内的点连接。

**同一条棱的两个顶点。**如果两个顶点都在截平面内，那么整条棱都在截平面内。这条棱就是截面的一条边，不用再画。

长方体的**对角面**经过棱BB₁和DD₁。它们互相平行，所以在同一平面内。截面的另外两条边是面对角线BD和B₁D₁。

相对的面在这里同样给出平行的边：如果一个面上已经有一条边，就在对面过已知点作它的平行线。

#### 平行的面

**面面平行的性质定理。**两个平面平行，如果另一个平面与这两个平面相交，那么两条交线平行。（这两条交线在同一平面内，而两个平行平面没有公共点，所以交线也没有公共点。）

长方体相对的面互相平行，所以截面在相对的面上的边互相平行。

**作图方法。**如果一个面上已经有截面的一条边，而对面只知道一个点，就过这个点作这条边的平行线。在这里用的工具是“{bPar}”。

三棱柱只有两个底面互相平行，同样的规则对它们也成立。

#### 迹线法

有时一个面内只知道截面的一个点，又没有平行的面可用。这时到**棱的延长线**上去找第二个点。

**迹线**是截平面与某个面所在平面的交线。线段KL就是截平面在面ABD所在平面上的迹线的一部分。

**为什么可行。**直线KL和棱DA都在平面ABD内，所以可以延长到相交，设交点为X。X在KL上，所以在截平面内；X又在直线DA上，所以也在面ACD所在的平面内。这样平面ACD内就有了截平面的两个点：X和M。作直线XM，它就是平面ACD上的迹线，由它得到新的顶点。

**注意：**只有同一平面内的直线才能延长到相交。不同面内的直线往往是异面直线：图上看起来“相交”，在空间中并不相交。

#### 棱的延长线上的点

已知点可以在几何体外面，即在某条棱的延长线上。它照样可以用。

**为什么？**一条棱属于两个面。这条棱所在的直线在这两个面所在的平面内，所以直线上的每个点也在这两个平面内。因此可以把棱的延长线上的点与这两个面内的点连接，得到截平面的迹线。

这样的点本身不是截面的顶点：截面的顶点在棱上，不在棱的延长线上。

#### 面内的点

点可以在一个面的内部。这时它只在这一个面所在的平面内，只能与这个面内或这个平面内的点连接，例如与棱的延长线上的点连接。

过这样的点的直线与面的边界有两个交点，它们是截面的顶点。这个点本身在截面的边上，但不是顶点，检查时不用选它。

#### 面内有多个点

当两个或三个已知点都在面的内部时，关键是找到从哪里开始。

**1. 找同一个面所在平面内的两个点。**过它们作直线。这条直线与该面的棱的交点就是截面的顶点。

**2. 转到相邻的面。**新的点在棱上，而一条棱属于两个面，所以这个点也在相邻的面内。把它与那个面内的点连接。

**3. 如果新的点在棱的延长线上**，也同样有用：棱的延长线在它所属的两个面所在的平面内。

面内部的点在截面的边上，但永远不是截面的顶点。

#### 五边形和六边形

截面最多有几条边？每个面上最多有一条边，所以边数不超过面数。

四面体的截面只能是三角形或四边形：平面要么把一个顶点与另外三个分开（与3条棱相交），要么把两个顶点与另外两个分开（与4条棱相交）。长方体有6个面，截面可以是三角形到六边形。

**作图顺序：**1）连接同一个面内的点；2）能用平行的地方，在相对的面内作平行线；3）其余的用迹线法。每作一步，都看看哪个面内已经有了两个点。

#### 平行于一个面的平面

如果知道平面与哪个平面平行，那么只给一个点也能确定它：过平面外一点，有且只有一个平面与已知平面平行。

**作图方法。**某个面所在的平面与两个平行平面（已知平面和截平面）相交，两条交线平行。其中一条我们已经知道：它是棱或面对角线。所以在这个面内，过截面上的点作它的平行线。

这样在棱上得到新的顶点，再在相邻的面内重复同样的步骤。

图中已知平面涂成**紫色**。使用的工具是“{bPar}”。

检验：三棱锥中，平行于一个面的截面是与这个面相似的三角形。

#### 平行于一条直线的平面

已知两个点K、L和一条直线，截平面平行于这条直线。

**线面平行的性质定理。**一条直线与一个平面平行，如果过这条直线的平面与此平面相交，那么这条直线与交线平行。

**为什么？**两条直线都在这个面所在的平面内。假如它们相交，公共点就既在已知直线上，又在截平面内。但已知直线与截平面平行，没有公共点。

**作图方法。**找一个面：已知直线在这个面内，并且面内已经有截面的一个点。过这个点作已知直线的平行线，然后照常继续。

如果一个面本身平行于已知直线，结论同样成立：两个相交平面都平行于同一条直线，那么它们的交线也平行于这条直线。

#### 其他几何体

方法都一样，但要先看清哪些面互相平行。

**正六棱柱。**两个底面平行，相对的侧面也平行：ABB₁A₁与DEE₁D₁，BCC₁B₁与EFF₁E₁，CDD₁C₁与AFF₁A₁。一共有八个面，所以截面最多有八条边。

**斜平行六面体。**所有的面都是平行四边形，相对的面互相平行。作法与长方体相同。

**三棱柱。**只有两个底面互相平行。

**四棱锥S-ABCD。**没有平行的面，用迹线法。延长底面的棱比较方便：它们都在同一平面内。

#### 怎样自己检查

点“{bCheck}”之前，按下面的清单看一遍：

1. **每条边都在一个面上**，并且每个面上最多有一条边。

2. **截面的顶点在棱上。**棱的延长线上的点和面内部的点都不是顶点。

3. **截面是凸多边形**：它是平面在凸多面体内部的部分。

4. **平行的面上的边互相平行**（长方体和棱柱）。如果图上明显不平行，说明某处有错。

5. **顶点按顺序：**相邻的顶点在同一个面内。

可以做“{kErr}”来练习：截面已经画好，但有一处错误。
