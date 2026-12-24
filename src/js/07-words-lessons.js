// ===================== Учебник на семи языках =====================
// l_… — название урока, h_… — текст (html). Показывается на языке интерфейса: урок — это объяснение, как и шаги решения.
// Для каждого урока: ru, en (английский США — тот же текст с заменами usOf), de, fr, es, zh. Русский — как в версии 10, буква в букву.
// Названия кнопок и типов — подстановками ({bPar}, {kErr}…), чтобы не разошлись с самими кнопками.
const usOf = (s) => s.replace('in a cuboid or a prism', 'in any prism, including a rectangular one').replace(/cuboid/g, 'rectangular prism').replace(/Square-based/g, 'Square').replace(/”([.,])/g, '$1”').replace(/questions/g, 'problems').replace(/question/g, 'problem')
  .replace(/neighbouring/g, 'neighboring').replace(/practise/g, 'practice');
const lessonWords = (id, o) => {
  const L = window.L10N, put = (lang, [t, h]) => L.add(lang, { ['l_' + id]: t, ['h_' + id]: h });
  put('ru', o.ru); put('en-GB', o.en); put('en-US', o.en.map(usOf)); put('de', o.de); put('fr', o.fr); put('es', o.es); put('zh', o.zh);
};
lessonWords('how', {
  ru: ['Как работать в тренажёре', `<p>В задании даны фигура и условие: через какие точки проходит плоскость или чему она параллельна. Нужно построить <b>сечение</b> — многоугольник, по которому плоскость режет фигуру.</p>
<p><b>Прямая.</b> Нажмите на две точки — через них пройдёт прямая. Точки должны лежать в плоскости одной грани, иначе приложение объяснит, почему соединять нельзя.</p>
<p><b>Параллельная.</b> Две точки прямой-образца, потом точка, через которую провести прямую, параллельную образцу.</p>
<p><b>Сечение.</b> Когда вершины найдены, отметьте их по порядку обхода и нажмите «Проверить».</p>
<p><b>Подсказка</b> — кнопка рядом с «3D». Пока она включена, точки пересечения ставятся сами, но только настоящие: если на рисунке прямые перекрещиваются, а точки не появилось, значит, прямые скрещиваются. Когда подсказка выключена, ребро продлевают прямой через две его точки, а пересечение отмечают нажатием на него.</p>
<p><b>Один шаг.</b> Застряли — приложение сделает следующий шаг на вашем рисунке и объяснит его. Дальше можно строить самим.</p>
<p><b>3D.</b> Фигуру можно поворачивать и в повёрнутом виде продолжать строить. Сразу видно, какие прямые скрещиваются. Нажмите «3D» ещё раз — вернётся вид из учебника.</p>
<p>Тип задания освоен, когда три задания подряд решены верно с первой проверки — без подсказки, «Одного шага» и «Решения».</p>`],
  en: ['How the trainer works', `<p>Each question gives you a solid and a condition: which points the plane goes through or what it is parallel to. You construct the <b>cross-section</b>: the polygon along which the plane cuts the solid.</p>
<p><b>{bLine}.</b> Tap two points to draw the line through them. The points must lie in the plane of one face; otherwise the app explains why you cannot join them.</p>
<p><b>{bPar}.</b> Tap two points of the reference line, then the point through which the parallel line should go.</p>
<p><b>{bSec}.</b> When you have found the vertices, tap them in order around the cross-section and press “{bCheck}”.</p>
<p><b>The hint</b> is the button next to “3D”. While it is on, intersection points appear by themselves, but only real ones: if two lines cross in the drawing and no point appears, the lines are skew. When the hint is off, you extend an edge by drawing the line through two of its points, and you mark an intersection by tapping it.</p>
<p><b>{bStep}.</b> If you are stuck, the app makes the next step on your drawing and explains it. Then you can go on by yourself.</p>
<p><b>3D.</b> You can rotate the solid and keep constructing in the rotated view. You see at once which lines are skew. Tap “3D” again to return to the textbook view.</p>
<p>A type is mastered when you solve three questions in a row correctly at the first check, without the hint, “{bStep}” or “{bSol}”.</p>`],
  de: ['So arbeitest du im Trainer', `<p>Jede Aufgabe gibt einen Körper und eine Bedingung vor: durch welche Punkte die Ebene geht oder wozu sie parallel ist. Du konstruierst die <b>Schnittfigur</b>, also das Vieleck, in dem die Ebene den Körper schneidet.</p>
<p><b>{bLine}.</b> Tippe auf zwei Punkte, dann verläuft die Gerade durch sie. Die Punkte müssen in der Ebene einer Fläche liegen, sonst erklärt dir die App, warum man sie nicht verbinden darf.</p>
<p><b>{bPar}.</b> Tippe auf zwei Punkte der Ausgangsgeraden und dann auf den Punkt, durch den die Parallele gehen soll.</p>
<p><b>{bSec}.</b> Hast du die Ecken gefunden, tippe sie der Reihe nach an und dann auf „{bCheck}“.</p>
<p><b>Die Hilfe</b> ist die Schaltfläche neben „3D“. Ist sie an, erscheinen Schnittpunkte von selbst, aber nur echte: Kreuzen sich zwei Geraden in der Zeichnung und es erscheint kein Punkt, dann sind sie windschief. Ist die Hilfe aus, verlängerst du eine Kante mit einer Geraden durch zwei ihrer Punkte und markierst einen Schnittpunkt durch Antippen.</p>
<p><b>{bStep}.</b> Kommst du nicht weiter, macht die App den nächsten Schritt in deiner Zeichnung und erklärt ihn. Danach konstruierst du selbst weiter.</p>
<p><b>3D.</b> Du kannst den Körper drehen und in der gedrehten Ansicht weiterkonstruieren. So siehst du sofort, welche Geraden windschief sind. Tippe noch einmal auf „3D“, dann kommt das gewohnte Schrägbild zurück.</p>
<p>Eine Aufgabenart ist geschafft, wenn du drei Aufgaben hintereinander beim ersten Prüfen richtig hast – ohne Hilfe, „{bStep}“ und „{bSol}“.</p>`],
  fr: ['Comment utiliser l’appli', `<p>Chaque exercice donne un solide et une condition : par quels points passe le plan ou à quoi il est parallèle. Il faut construire la <b>section</b>, c’est-à-dire le polygone suivant lequel le plan coupe le solide.</p>
<p><b>{bLine}.</b> Touche deux points : la droite passe par ces points. Ils doivent être dans le plan d’une même face, sinon l’appli t’explique pourquoi on ne peut pas les relier.</p>
<p><b>{bPar}.</b> Touche deux points de la droite de référence, puis le point par lequel doit passer la parallèle.</p>
<p><b>{bSec}.</b> Quand tu as trouvé les sommets, touche-les dans l’ordre en faisant le tour, puis touche « {bCheck} ».</p>
<p><b>L’aide</b> est le bouton à côté de « 3D ». Quand elle est activée, les points d’intersection apparaissent tout seuls, mais seulement les vrais : si deux droites se croisent sur la figure et qu’aucun point n’apparaît, elles ne sont pas coplanaires. Quand l’aide est désactivée, on prolonge une arête en traçant la droite passant par deux de ses points et on marque une intersection en la touchant.</p>
<p><b>{bStep}.</b> Tu es bloqué ? L’appli fait l’étape suivante sur ta figure et l’explique. Ensuite, tu peux continuer sans aide.</p>
<p><b>3D.</b> Tu peux faire tourner le solide et continuer à construire dans cette position. On voit tout de suite quelles droites ne sont pas coplanaires. Touche encore « 3D » pour revenir à la vue en perspective habituelle.</p>
<p>Un type d’exercice est maîtrisé après trois exercices de suite réussis dès la première vérification, sans l’aide, ni « {bStep} », ni « {bSol} ».</p>`],
  es: ['Cómo se usa la aplicación', `<p>Cada ejercicio da un cuerpo y una condición: por qué puntos pasa el plano o a qué es paralelo. Hay que construir la <b>sección</b>: el polígono en que el plano corta el cuerpo.</p>
<p><b>{bLine}.</b> Toca dos puntos y se trazará la recta que pasa por ellos. Los puntos deben estar en el plano de una misma cara; si no, la aplicación te explica por qué no se pueden unir.</p>
<p><b>{bPar}.</b> Toca dos puntos de la recta de referencia y luego el punto por el que debe pasar la paralela.</p>
<p><b>{bSec}.</b> Cuando tengas los vértices, tócalos en orden siguiendo el contorno y pulsa «{bCheck}».</p>
<p><b>La ayuda</b> es el botón junto a «3D». Si está activada, los puntos de corte aparecen solos, pero solo los verdaderos: si dos rectas parecen cortarse en la figura y no aparece ningún punto, es que se cruzan sin cortarse: no están en un mismo plano. Con la ayuda desactivada, una arista se prolonga con la recta que pasa por dos de sus puntos, y un corte se marca tocándolo.</p>
<p><b>{bStep}.</b> Si te atascas, la aplicación da el siguiente paso en tu figura y lo explica. Después puedes seguir por tu cuenta.</p>
<p><b>3D.</b> Puedes girar el cuerpo y seguir construyendo en esa posición. Se ve enseguida qué rectas se cruzan sin cortarse. Toca «3D» otra vez para volver a la vista habitual.</p>
<p>Un tipo de ejercicio está dominado cuando resuelves bien tres seguidos a la primera, sin la ayuda, sin «{bStep}» y sin «{bSol}».</p>`],
  zh: ['怎样使用这个练习工具', `<p>每道题给出一个几何体和一个条件：平面经过哪些点，或者与什么平行。你要作出<b>截面</b>，也就是平面截几何体所得的多边形。</p>
<p><b>{bLine}。</b>点两个点，就会画出过这两点的直线。这两个点必须在同一个面所在的平面内，否则程序会说明为什么不能连接。</p>
<p><b>{bPar}。</b>先点参照直线上的两个点，再点平行线要经过的点。</p>
<p><b>{bSec}。</b>找到顶点后，沿着边界依次点它们，再点“{bCheck}”。</p>
<p><b>提示</b>是“3D”旁边的按钮。打开时，交点会自动标出，但只标真正的交点：如果图上两条直线看起来相交，却没有出现点，说明它们是异面直线。关闭时，过棱上两点画直线来延长棱，交点要自己点出来。</p>
<p><b>{bStep}。</b>做不下去时，程序会在你的图上完成下一步并说明理由，之后你可以自己接着作。</p>
<p><b>3D。</b>可以旋转几何体，并在旋转后的图上继续作图，哪些直线异面一眼就能看出来。再点一次“3D”，就回到课本上的直观图。</p>
<p>连续三题第一次检查就正确，且没有使用提示、“{bStep}”和“{bSol}”，这一类题就算掌握了。</p>`],
});
lessonWords('sec', {
  ru: ['Что такое сечение', `<p><b>Секущая плоскость</b> — плоскость, которая пересекает многогранник. Часть плоскости внутри многогранника — <b>сечение</b>. Это многоугольник: его стороны лежат на гранях, вершины — на рёбрах.</p>
<p><b>Главное правило.</b> Если две точки секущей плоскости лежат в одной грани, соединяем их — это сторона сечения. Почему: по аксиоме, если две точки прямой лежат в плоскости, то и вся прямая лежит в ней. Значит, прямая через эти точки лежит и в секущей плоскости, и в плоскости грани. Две разные плоскости пересекаются по одной прямой — это она.</p>
<p><b>Точки разных граней не соединяют.</b> Например, если K на ребре DA, а M на ребре BC, отрезок KM идёт сквозь пирамиду, а не по её поверхности, — сторон сечения так не найти.</p>
<p>На одной грани — не больше одной стороны сечения: плоскости пересекаются только по одной прямой.</p>`],
  en: ['What is a cross-section?', `<p>A <b>cutting plane</b> is a plane that cuts through a polyhedron. The part of the plane inside the polyhedron is the <b>cross-section</b>. It is a polygon: its sides lie on the faces and its vertices lie on the edges.</p>
<p><b>The main rule.</b> If two points of the cutting plane lie on the same face, join them: this is a side of the cross-section. Why: if two points of a line lie in a plane, the whole line lies in that plane. So the line through these points lies both in the cutting plane and in the plane of the face. Two planes that intersect meet in exactly one line, and this is it.</p>
<p><b>Do not join points of different faces.</b> For example, if K is on the edge DA and M is on the edge BC, the segment KM goes through the pyramid, not along its surface. You cannot find the sides of the cross-section this way.</p>
<p>A face has at most one side of the cross-section, because two planes meet in only one line.</p>`],
  de: ['Was ist eine Schnittfigur?', `<p>Eine <b>Schnittebene</b> ist eine Ebene, die ein Polyeder (einen Vielflächner) schneidet. Der Teil der Ebene im Inneren des Polyeders ist die <b>Schnittfigur</b>. Sie ist ein Vieleck: Ihre Seiten liegen auf den Flächen, ihre Ecken auf den Kanten.</p>
<p><b>Die wichtigste Regel.</b> Liegen zwei Punkte der Schnittebene in derselben Fläche, verbinden wir sie: Das ist eine Seite der Schnittfigur. Warum? Liegen zwei Punkte einer Geraden in einer Ebene, dann liegt die ganze Gerade in dieser Ebene. Die Gerade durch die beiden Punkte liegt also in der Schnittebene und in der Ebene der Fläche. Schneiden sich zwei Ebenen, dann in genau einer Geraden, und das ist sie.</p>
<p><b>Punkte verschiedener Flächen verbindet man nicht.</b> Liegt zum Beispiel K auf der Kante DA und M auf der Kante BC, dann verläuft die Strecke KM durch die Pyramide und nicht über ihre Oberfläche. So findet man keine Seiten der Schnittfigur.</p>
<p>In jeder Fläche liegt höchstens eine Seite der Schnittfigur, denn zwei Ebenen schneiden sich nur in einer Geraden.</p>`],
  fr: ['Qu’est-ce qu’une section ?', `<p>Un <b>plan de coupe</b> est un plan qui coupe un polyèdre. La partie du plan située à l’intérieur du polyèdre est la <b>section</b>. C’est un polygone : ses côtés sont sur les faces et ses sommets sur les arêtes.</p>
<p><b>La règle principale.</b> Si deux points du plan de coupe sont sur une même face, on les relie : c’est un côté de la section. Pourquoi ? Si deux points d’une droite appartiennent à un plan, toute la droite est contenue dans ce plan. La droite passant par ces points est donc à la fois dans le plan de coupe et dans le plan de la face. Or deux plans sécants se coupent suivant une seule droite : c’est elle.</p>
<p><b>On ne relie pas des points de faces différentes.</b> Par exemple, si K est sur l’arête [DA] et M sur l’arête [BC], le segment [KM] traverse le tétraèdre au lieu de suivre sa surface : on ne trouve pas ainsi les côtés de la section.</p>
<p>Une face porte au plus un côté de la section, car deux plans sécants n’ont qu’une seule droite commune.</p>`],
  es: ['¿Qué es una sección?', `<p>Un <b>plano de corte</b> es un plano que corta un poliedro. La parte del plano que queda dentro del poliedro es la <b>sección</b>. Es un polígono: sus lados están en las caras y sus vértices, en las aristas.</p>
<p><b>La regla principal.</b> Si dos puntos del plano de corte están en una misma cara, los unimos: es un lado de la sección. ¿Por qué? Si dos puntos de una recta están en un plano, toda la recta está en él. Por eso la recta que pasa por esos puntos está en el plano de corte y también en el plano de la cara. Dos planos distintos que se cortan lo hacen en una sola recta: es esta.</p>
<p><b>No se unen puntos de caras distintas.</b> Por ejemplo, si K está en la arista DA y M en la arista BC, el segmento KM atraviesa la pirámide en vez de ir por su superficie: así no se encuentran los lados de la sección.</p>
<p>En cada cara hay como mucho un lado de la sección, porque dos planos se cortan en una sola recta.</p>`],
  zh: ['什么是截面', `<p><b>截平面</b>是与多面体相交的平面。截平面在多面体内部的部分就是<b>截面</b>。截面是多边形：它的边在多面体的面上，顶点在棱上。</p>
<p><b>最重要的规则。</b>如果截平面上的两个点在同一个面内，就连接它们，得到截面的一条边。为什么？如果一条直线上的两个点在一个平面内，那么这条直线在这个平面内。所以过这两点的直线既在截平面内，又在这个面所在的平面内。两个不重合的平面相交，只有一条交线，就是这条直线。</p>
<p><b>不同面内的点不能连接。</b>例如，K在棱DA上，M在棱BC上，线段KM穿过三棱锥的内部，而不在它的表面上，这样找不到截面的边。</p>
<p>每个面上最多有截面的一条边，因为两个平面只有一条交线。</p>`],
});
lessonWords('corner', {
  ru: ['Сечение через вершину', `<p>Плоскость может проходить через вершину фигуры. Это удобная точка: вершина лежит сразу <b>во всех гранях</b>, которые в ней сходятся, поэтому её можно соединять с точками любой из них.</p>
<p><b>Две вершины одного ребра.</b> Если обе лежат в секущей плоскости, то в ней лежит и всё ребро. Оно и есть сторона сечения — проводить ничего не нужно.</p>
<p><b>Диагональное сечение</b> параллелепипеда проходит через рёбра BB₁ и DD₁. Они параллельны, поэтому лежат в одной плоскости. Две другие стороны сечения — диагонали граней BD и B₁D₁.</p>
<p>Противоположные грани и здесь дают параллельные стороны: если на одной грани сторона уже есть, на другой проводим параллельную через известную точку.</p>`],
  en: ['Cross-section through a vertex', `<p>The plane may pass through a vertex of the solid. This is a handy point: a vertex lies on <b>all the faces</b> that meet there, so you can join it to points on any of them.</p>
<p><b>Two vertices of one edge.</b> If both lie in the cutting plane, the whole edge lies in it. The edge itself is a side of the cross-section, so there is nothing to draw.</p>
<p><b>A diagonal cross-section</b> of a cuboid goes through the edges BB₁ and DD₁. They are parallel, so they lie in one plane. The other two sides of the cross-section are the face diagonals BD and B₁D₁.</p>
<p>Opposite faces give parallel sides here too: if you already have a side on one face, draw the parallel through a known point on the opposite face.</p>`],
  de: ['Schnitt durch eine Ecke', `<p>Die Ebene kann durch eine Ecke des Körpers gehen. Das ist ein praktischer Punkt: Eine Ecke liegt in <b>allen Flächen</b>, die dort zusammenstoßen. Man kann sie also mit Punkten jeder dieser Flächen verbinden.</p>
<p><b>Zwei Ecken einer Kante.</b> Liegen beide in der Schnittebene, dann liegt die ganze Kante darin. Sie ist selbst eine Seite der Schnittfigur, man muss nichts zeichnen.</p>
<p><b>Der Diagonalschnitt</b> eines Quaders geht durch die Kanten BB₁ und DD₁. Sie sind parallel, liegen also in einer Ebene. Die beiden anderen Seiten der Schnittfigur sind die Flächendiagonalen BD und B₁D₁.</p>
<p>Gegenüberliegende Flächen liefern auch hier parallele Seiten: Gibt es in einer Fläche schon eine Seite, zeichnen wir in der gegenüberliegenden die Parallele durch einen bekannten Punkt.</p>`],
  fr: ['Section passant par un sommet', `<p>Le plan peut passer par un sommet du solide. C’est un point pratique : un sommet appartient à <b>toutes les faces</b> qui s’y rejoignent, on peut donc le relier à des points de chacune d’elles.</p>
<p><b>Deux sommets d’une même arête.</b> S’ils sont tous les deux dans le plan de coupe, toute l’arête y est aussi. Cette arête est un côté de la section : il n’y a rien à tracer.</p>
<p><b>La section diagonale</b> d’un pavé droit passe par les arêtes [BB₁] et [DD₁]. Elles sont parallèles, donc coplanaires. Les deux autres côtés de la section sont les diagonales de faces [BD] et [B₁D₁].</p>
<p>Ici aussi, les faces opposées donnent des côtés parallèles : si une face porte déjà un côté, on trace sur la face opposée la parallèle passant par un point connu.</p>`],
  es: ['Sección por un vértice', `<p>El plano puede pasar por un vértice del cuerpo. Es un punto cómodo: un vértice está en <b>todas las caras</b> que se juntan en él, así que se puede unir con puntos de cualquiera de ellas.</p>
<p><b>Dos vértices de una misma arista.</b> Si los dos están en el plano de corte, toda la arista está en él. La propia arista es un lado de la sección: no hay que trazar nada.</p>
<p><b>La sección diagonal</b> de un ortoedro pasa por las aristas BB₁ y DD₁. Son paralelas, así que están en un mismo plano. Los otros dos lados de la sección son las diagonales de las caras, BD y B₁D₁.</p>
<p>También aquí las caras opuestas dan lados paralelos: si en una cara ya hay un lado, en la opuesta trazamos la paralela por un punto conocido.</p>`],
  zh: ['过顶点的截面', `<p>平面可以经过几何体的顶点。这样的点很好用：一个顶点同时在交于它的<b>所有面</b>内，所以它可以与其中任何一个面内的点连接。</p>
<p><b>同一条棱的两个顶点。</b>如果两个顶点都在截平面内，那么整条棱都在截平面内。这条棱就是截面的一条边，不用再画。</p>
<p>长方体的<b>对角面</b>经过棱BB₁和DD₁。它们互相平行，所以在同一平面内。截面的另外两条边是面对角线BD和B₁D₁。</p>
<p>相对的面在这里同样给出平行的边：如果一个面上已经有一条边，就在对面过已知点作它的平行线。</p>`],
});
lessonWords('par', {
  ru: ['Параллельные грани', `<p><b>Теорема.</b> Если две параллельные плоскости пересечены третьей, то линии их пересечения параллельны. (Эти линии лежат в одной плоскости и не имеют общих точек, потому что не имеют общих точек сами параллельные плоскости.)</p>
<p>У параллелепипеда противоположные грани параллельны. Значит, стороны сечения на противоположных гранях параллельны.</p>
<p><b>Как строить.</b> Если на одной грани сторона сечения уже есть, а на противоположной грани известна только одна точка, — проводим через эту точку прямую, параллельную найденной стороне. В тренажёре это инструмент «Параллельная».</p>
<p>У треугольной призмы параллельны только основания — там работает то же правило.</p>`],
  en: ['Parallel faces', `<p><b>Theorem.</b> If two parallel planes are cut by a third plane, the lines of intersection are parallel. (These lines lie in one plane and have no common points, because the parallel planes themselves have no common points.)</p>
<p>Opposite faces of a cuboid are parallel. So the sides of the cross-section on opposite faces are parallel.</p>
<p><b>How to construct.</b> If one face already has a side of the cross-section and you know only one point on the opposite face, draw the line through this point parallel to that side. In the trainer, use the tool “{bPar}”.</p>
<p>In a triangular prism only the two bases are parallel, and the same rule works there.</p>`],
  de: ['Parallele Flächen', `<p><b>Satz.</b> Werden zwei parallele Ebenen von einer dritten Ebene geschnitten, dann sind die Schnittgeraden parallel. (Diese Geraden liegen in einer Ebene und haben keinen gemeinsamen Punkt, weil schon die parallelen Ebenen keinen gemeinsamen Punkt haben.)</p>
<p>Beim Quader sind gegenüberliegende Flächen parallel. Also sind die Seiten der Schnittfigur in gegenüberliegenden Flächen parallel.</p>
<p><b>So konstruierst du.</b> Gibt es in einer Fläche schon eine Seite der Schnittfigur und kennst du in der gegenüberliegenden Fläche nur einen Punkt, dann zeichne durch diesen Punkt die Parallele zu dieser Seite. Im Trainer ist das das Werkzeug „{bPar}“.</p>
<p>Beim dreiseitigen Prisma sind nur Grund- und Deckfläche parallel. Dort gilt dieselbe Regel.</p>`],
  fr: ['Faces parallèles', `<p><b>Propriété.</b> Si deux plans sont parallèles, tout plan qui coupe l’un coupe l’autre, et les droites d’intersection sont parallèles. (Ces droites sont dans un même plan et n’ont aucun point commun, puisque les plans parallèles n’en ont pas.)</p>
<p>Les faces opposées d’un pavé droit sont parallèles. Les côtés de la section situés sur des faces opposées sont donc parallèles.</p>
<p><b>Comment construire.</b> Si une face porte déjà un côté de la section et que l’on ne connaît qu’un seul point sur la face opposée, on trace par ce point la parallèle à ce côté. Dans l’appli, c’est l’outil « {bPar} ».</p>
<p>Dans un prisme à base triangulaire, seules les deux bases sont parallèles : la même règle s’y applique.</p>`],
  es: ['Caras paralelas', `<p><b>Teorema.</b> Si un plano corta dos planos paralelos, las rectas de intersección son paralelas. (Esas rectas están en un mismo plano y no tienen puntos comunes, porque los planos paralelos tampoco los tienen.)</p>
<p>Las caras opuestas de un ortoedro son paralelas. Por eso los lados de la sección en caras opuestas son paralelos.</p>
<p><b>Cómo se construye.</b> Si en una cara ya hay un lado de la sección y en la cara opuesta solo se conoce un punto, trazamos por ese punto la paralela a ese lado. En la aplicación es la herramienta «{bPar}».</p>
<p>En un prisma triangular solo son paralelas las dos bases: allí vale la misma regla.</p>`],
  zh: ['平行的面', `<p><b>面面平行的性质定理。</b>两个平面平行，如果另一个平面与这两个平面相交，那么两条交线平行。（这两条交线在同一平面内，而两个平行平面没有公共点，所以交线也没有公共点。）</p>
<p>长方体相对的面互相平行，所以截面在相对的面上的边互相平行。</p>
<p><b>作图方法。</b>如果一个面上已经有截面的一条边，而对面只知道一个点，就过这个点作这条边的平行线。在这里用的工具是“{bPar}”。</p>
<p>三棱柱只有两个底面互相平行，同样的规则对它们也成立。</p>`],
});
lessonWords('trace', {
  ru: ['Метод следов', `<p>Бывает, что в грани известна только одна точка сечения, а параллельных граней нет. Тогда вторую точку ищем на <b>продолжении ребра</b>.</p>
<p><b>След</b> — прямая, по которой секущая плоскость пересекает плоскость грани. Отрезок KL — часть следа на плоскости грани ABD.</p>
<p><b>Почему это работает.</b> Прямая KL и ребро DA лежат в одной плоскости ABD — значит, их можно продлить до пересечения в точке X. X лежит на KL — значит, в секущей плоскости. X лежит на прямой DA — значит, и в плоскости грани ACD. Теперь в плоскости ACD две точки секущей плоскости: X и M. Проводим XM — это след на ACD, он и даёт новую вершину.</p>
<p><b>Важно:</b> продлевать до пересечения можно только прямые из одной плоскости. Прямые из разных граней обычно скрещиваются: на рисунке они «пересекаются», а в пространстве — нет.</p>`],
  en: ['The method of traces', `<p>Sometimes you know only one point of the cross-section on a face, and there are no parallel faces. Then look for a second point on an <b>extended edge</b>.</p>
<p>A <b>trace</b> is the line in which the cutting plane meets the plane of a face. The segment KL is part of the trace on the plane of the face ABD.</p>
<p><b>Why it works.</b> The line KL and the edge DA lie in the same plane ABD, so they can be extended until they meet at a point X. X lies on KL, so it is in the cutting plane. X lies on the line DA, so it is also in the plane of the face ACD. Now the plane ACD contains two points of the cutting plane: X and M. Draw XM: this is the trace on ACD, and it gives a new vertex.</p>
<p><b>Important:</b> you can extend lines to an intersection only if they lie in the same plane. Lines from different faces are usually skew: they “cross” in the drawing but not in space.</p>`],
  de: ['Das Spurgeraden-Verfahren', `<p>Manchmal kennt man in einer Fläche nur einen Punkt der Schnittfigur, und parallele Flächen gibt es nicht. Dann suchen wir den zweiten Punkt auf der <b>Verlängerung einer Kante</b>.</p>
<p>Eine <b>Spurgerade</b> ist die Gerade, in der die Schnittebene die Ebene einer Fläche schneidet. Die Strecke KL ist ein Teil der Spurgeraden in der Ebene der Fläche ABD.</p>
<p><b>Warum das funktioniert.</b> Die Gerade KL und die Kante DA liegen in derselben Ebene ABD, also kann man sie bis zu einem Schnittpunkt X verlängern. X liegt auf KL, also in der Schnittebene. X liegt auf der Geraden DA, also auch in der Ebene der Fläche ACD. Jetzt gibt es in der Ebene ACD zwei Punkte der Schnittebene: X und M. Wir zeichnen XM: Das ist die Spurgerade in ACD, und sie liefert eine neue Ecke.</p>
<p><b>Wichtig:</b> Bis zu einem Schnittpunkt verlängern darf man nur Geraden derselben Ebene. Geraden aus verschiedenen Flächen sind meist windschief: In der Zeichnung „schneiden“ sie sich, im Raum nicht.</p>`],
  fr: ['La méthode des traces', `<p>Parfois, on ne connaît qu’un seul point de la section sur une face, et il n’y a pas de faces parallèles. On cherche alors un deuxième point sur le <b>prolongement d’une arête</b>.</p>
<p>Une <b>trace</b> est la droite d’intersection du plan de coupe avec le plan d’une face. Le segment [KL] fait partie de la trace sur le plan de la face ABD.</p>
<p><b>Pourquoi ça marche.</b> La droite (KL) et l’arête [DA] sont dans le même plan (ABD) : on peut donc les prolonger jusqu’à leur intersection X. X est sur (KL), donc dans le plan de coupe. X est sur (DA), donc aussi dans le plan de la face ACD. Le plan (ACD) contient maintenant deux points du plan de coupe : X et M. On trace (XM) : c’est la trace sur ACD, et elle donne un nouveau sommet.</p>
<p><b>Important :</b> on ne peut prolonger jusqu’à une intersection que des droites d’un même plan. Des droites prises sur des faces différentes sont le plus souvent non coplanaires : elles se « croisent » sur la figure, mais pas dans l’espace.</p>`],
  es: ['El método de las trazas', `<p>A veces en una cara solo se conoce un punto de la sección y no hay caras paralelas. Entonces buscamos el segundo punto en la <b>prolongación de una arista</b>.</p>
<p>Una <b>traza</b> es la recta en que el plano de corte corta el plano de una cara. El segmento KL es parte de la traza en el plano de la cara ABD.</p>
<p><b>Por qué funciona.</b> La recta KL y la arista DA están en el mismo plano ABD, así que se pueden prolongar hasta que se corten en un punto X. X está en KL, luego está en el plano de corte. X está en la recta DA, luego también está en el plano de la cara ACD. Ahora en el plano ACD hay dos puntos del plano de corte: X y M. Trazamos XM: es la traza en ACD, y nos da un vértice nuevo.</p>
<p><b>Importante:</b> solo se pueden prolongar hasta cortarse rectas de un mismo plano. Las rectas de caras distintas normalmente se cruzan: en la figura parece que se cortan, pero en el espacio no.</p>`],
  zh: ['迹线法', `<p>有时一个面内只知道截面的一个点，又没有平行的面可用。这时到<b>棱的延长线</b>上去找第二个点。</p>
<p><b>迹线</b>是截平面与某个面所在平面的交线。线段KL就是截平面在面ABD所在平面上的迹线的一部分。</p>
<p><b>为什么可行。</b>直线KL和棱DA都在平面ABD内，所以可以延长到相交，设交点为X。X在KL上，所以在截平面内；X又在直线DA上，所以也在面ACD所在的平面内。这样平面ACD内就有了截平面的两个点：X和M。作直线XM，它就是平面ACD上的迹线，由它得到新的顶点。</p>
<p><b>注意：</b>只有同一平面内的直线才能延长到相交。不同面内的直线往往是异面直线：图上看起来“相交”，在空间中并不相交。</p>`],
});
lessonWords('ext', {
  ru: ['Точка на продолжении ребра', `<p>Точка условия может лежать вне фигуры — на продолжении ребра. Её всё равно можно использовать.</p>
<p><b>Почему.</b> Ребро лежит в двух гранях. Прямая этого ребра лежит в плоскостях обеих граней, значит, и любая её точка — тоже. Поэтому точку на продолжении ребра соединяем с точками этих двух граней: получаем следы секущей плоскости.</p>
<p>Сама такая точка — не вершина сечения: вершины сечения лежат на рёбрах, а не на их продолжениях.</p>`],
  en: ['A point on an extended edge', `<p>A given point may lie outside the solid, on an extended edge. You can still use it.</p>
<p><b>Why.</b> An edge belongs to two faces. The line of this edge lies in the planes of both faces, so any of its points does too. So you can join a point on an extended edge to points of these two faces, and you get traces of the cutting plane.</p>
<p>Such a point is not a vertex of the cross-section: the vertices lie on the edges, not on their extensions.</p>`],
  de: ['Punkt auf der Verlängerung einer Kante', `<p>Ein gegebener Punkt kann außerhalb des Körpers liegen, auf der Verlängerung einer Kante. Benutzen kann man ihn trotzdem.</p>
<p><b>Warum?</b> Eine Kante gehört zu zwei Flächen. Die Gerade durch diese Kante liegt in den Ebenen beider Flächen, also auch jeder ihrer Punkte. Deshalb verbinden wir einen Punkt auf der Verlängerung einer Kante mit Punkten dieser beiden Flächen und erhalten Spurgeraden der Schnittebene.</p>
<p>Ein solcher Punkt ist selbst keine Ecke der Schnittfigur: Die Ecken liegen auf den Kanten, nicht auf ihren Verlängerungen.</p>`],
  fr: ['Point sur le prolongement d’une arête', `<p>Un point donné peut être à l’extérieur du solide, sur le prolongement d’une arête. On peut quand même s’en servir.</p>
<p><b>Pourquoi ?</b> Une arête appartient à deux faces. La droite qui la porte est dans les plans de ces deux faces, donc chacun de ses points aussi. On relie donc un point du prolongement d’une arête à des points de ces deux faces : on obtient des traces du plan de coupe.</p>
<p>Un tel point n’est pas un sommet de la section : les sommets sont sur les arêtes, pas sur leurs prolongements.</p>`],
  es: ['Punto en la prolongación de una arista', `<p>Un punto dado puede estar fuera del cuerpo, en la prolongación de una arista. Aun así, se puede usar.</p>
<p><b>¿Por qué?</b> Una arista pertenece a dos caras. La recta de esa arista está en los planos de las dos caras, así que cualquiera de sus puntos también. Por eso unimos un punto de la prolongación de una arista con puntos de esas dos caras y obtenemos trazas del plano de corte.</p>
<p>Un punto así no es un vértice de la sección: los vértices están en las aristas, no en sus prolongaciones.</p>`],
  zh: ['棱的延长线上的点', `<p>已知点可以在几何体外面，即在某条棱的延长线上。它照样可以用。</p>
<p><b>为什么？</b>一条棱属于两个面。这条棱所在的直线在这两个面所在的平面内，所以直线上的每个点也在这两个平面内。因此可以把棱的延长线上的点与这两个面内的点连接，得到截平面的迹线。</p>
<p>这样的点本身不是截面的顶点：截面的顶点在棱上，不在棱的延长线上。</p>`],
});
lessonWords('face', {
  ru: ['Точка в грани', `<p>Точка может лежать внутри грани. Тогда она лежит в плоскости только этой грани, и соединять её можно только с точками этой грани или её плоскости — например, с точкой на продолжении ребра.</p>
<p>Прямая через такую точку пересекает края грани в двух местах — это вершины сечения. Сама точка лежит на стороне сечения, но вершиной не является: при проверке её отмечать не нужно.</p>`],
  en: ['A point on a face', `<p>A point may lie inside a face. Then it lies in the plane of this face only, and you can join it only to points of this face or of its plane, for example to a point on an extended edge.</p>
<p>The line through such a point meets the boundary of the face in two places: these are vertices of the cross-section. The point itself lies on a side of the cross-section but is not a vertex, so do not tap it when you check your answer.</p>`],
  de: ['Punkt in einer Fläche', `<p>Ein Punkt kann im Inneren einer Fläche liegen. Dann liegt er nur in der Ebene dieser Fläche. Verbinden kann man ihn nur mit Punkten dieser Fläche oder ihrer Ebene, zum Beispiel mit einem Punkt auf der Verlängerung einer Kante.</p>
<p>Die Gerade durch einen solchen Punkt schneidet den Rand der Fläche an zwei Stellen: Das sind Ecken der Schnittfigur. Der Punkt selbst liegt auf einer Seite der Schnittfigur, ist aber keine Ecke. Beim Prüfen markierst du ihn nicht.</p>`],
  fr: ['Point sur une face', `<p>Un point peut être à l’intérieur d’une face. Il n’est alors que dans le plan de cette face, et on ne peut le relier qu’à des points de cette face ou de son plan, par exemple à un point du prolongement d’une arête.</p>
<p>La droite passant par un tel point coupe le bord de la face en deux endroits : ce sont des sommets de la section. Le point lui-même est sur un côté de la section, mais ce n’est pas un sommet : ne le marque pas au moment de vérifier.</p>`],
  es: ['Punto en una cara', `<p>Un punto puede estar dentro de una cara. Entonces solo está en el plano de esa cara, y solo se puede unir con puntos de esa cara o de su plano, por ejemplo con un punto de la prolongación de una arista.</p>
<p>La recta que pasa por ese punto corta el borde de la cara en dos sitios: son vértices de la sección. El propio punto está en un lado de la sección, pero no es un vértice: al comprobar no hay que marcarlo.</p>`],
  zh: ['面内的点', `<p>点可以在一个面的内部。这时它只在这一个面所在的平面内，只能与这个面内或这个平面内的点连接，例如与棱的延长线上的点连接。</p>
<p>过这样的点的直线与面的边界有两个交点，它们是截面的顶点。这个点本身在截面的边上，但不是顶点，检查时不用选它。</p>`],
});
lessonWords('faces', {
  ru: ['Точки внутри граней', `<p>Когда внутри граней лежат сразу две или три точки, главное — найти, с чего начать.</p>
<p><b>1. Ищем две точки в плоскости одной грани.</b> Через них проводим прямую. Там, где она пересекает рёбра этой грани, — вершины сечения.</p>
<p><b>2. Переходим в соседнюю грань.</b> Новая точка лежит на ребре, а ребро принадлежит двум граням. Значит, она уже есть и в соседней грани — соединяем её с точкой, которая лежит там.</p>
<p><b>3. Если новая точка оказалась на продолжении ребра</b>, это тоже хорошо: продолжение ребра лежит в плоскостях обеих его граней.</p>
<p>Сами точки внутри граней лежат на сторонах сечения, но его вершинами не бывают.</p>`],
  en: ['Points inside faces', `<p>When two or three given points lie inside faces, the main thing is to find where to start.</p>
<p><b>1. Look for two points in the plane of one face.</b> Draw the line through them. Where it meets the edges of this face, you get vertices of the cross-section.</p>
<p><b>2. Go to the neighbouring face.</b> The new point lies on an edge, and an edge belongs to two faces. So the point is already on the neighbouring face too: join it to a point that lies there.</p>
<p><b>3. If the new point is on an extended edge</b>, that is fine too: the extension of an edge lies in the planes of both its faces.</p>
<p>The points inside faces lie on the sides of the cross-section but are never its vertices.</p>`],
  de: ['Punkte im Inneren von Flächen', `<p>Liegen gleich zwei oder drei Punkte im Inneren von Flächen, ist die Hauptfrage, womit man anfängt.</p>
<p><b>1. Suche zwei Punkte in der Ebene einer Fläche.</b> Zeichne die Gerade durch sie. Dort, wo sie die Kanten dieser Fläche schneidet, liegen Ecken der Schnittfigur.</p>
<p><b>2. Gehe zur Nachbarfläche.</b> Der neue Punkt liegt auf einer Kante, und eine Kante gehört zu zwei Flächen. Also liegt er auch schon in der Nachbarfläche: Verbinde ihn mit einem Punkt, der dort liegt.</p>
<p><b>3. Liegt der neue Punkt auf der Verlängerung einer Kante</b>, ist das auch gut: Die Verlängerung einer Kante liegt in den Ebenen ihrer beiden Flächen.</p>
<p>Die Punkte im Inneren der Flächen liegen auf den Seiten der Schnittfigur, sind aber nie ihre Ecken.</p>`],
  fr: ['Points à l’intérieur des faces', `<p>Quand deux ou trois points sont à l’intérieur de faces, l’essentiel est de trouver par où commencer.</p>
<p><b>1. Cherche deux points dans le plan d’une même face.</b> Trace la droite qui passe par ces points. Là où elle coupe les arêtes de cette face, on obtient des sommets de la section.</p>
<p><b>2. Passe à la face voisine.</b> Le nouveau point est sur une arête, et une arête appartient à deux faces. Il est donc déjà sur la face voisine : relie-le à un point qui s’y trouve.</p>
<p><b>3. Si le nouveau point est sur le prolongement d’une arête</b>, c’est bien aussi : ce prolongement est dans les plans des deux faces de l’arête.</p>
<p>Les points situés à l’intérieur des faces sont sur les côtés de la section, mais n’en sont jamais des sommets.</p>`],
  es: ['Puntos dentro de las caras', `<p>Cuando hay dos o tres puntos dentro de caras, lo principal es encontrar por dónde empezar.</p>
<p><b>1. Busca dos puntos en el plano de una misma cara.</b> Traza la recta que pasa por ellos. Donde corta las aristas de esa cara hay vértices de la sección.</p>
<p><b>2. Pasa a la cara vecina.</b> El punto nuevo está en una arista, y una arista pertenece a dos caras. Así que ya está también en la cara vecina: únelo con un punto que esté en ella.</p>
<p><b>3. Si el punto nuevo cae en la prolongación de una arista</b>, también sirve: la prolongación de una arista está en los planos de sus dos caras.</p>
<p>Los puntos de dentro de las caras están en los lados de la sección, pero nunca son sus vértices.</p>`],
  zh: ['面内有多个点', `<p>当两个或三个已知点都在面的内部时，关键是找到从哪里开始。</p>
<p><b>1. 找同一个面所在平面内的两个点。</b>过它们作直线。这条直线与该面的棱的交点就是截面的顶点。</p>
<p><b>2. 转到相邻的面。</b>新的点在棱上，而一条棱属于两个面，所以这个点也在相邻的面内。把它与那个面内的点连接。</p>
<p><b>3. 如果新的点在棱的延长线上</b>，也同样有用：棱的延长线在它所属的两个面所在的平面内。</p>
<p>面内部的点在截面的边上，但永远不是截面的顶点。</p>`],
});
lessonWords('many', {
  ru: ['Пятиугольник и шестиугольник', `<p>Сколько сторон может быть у сечения? На каждой грани — не больше одной стороны, поэтому сторон не больше, чем граней.</p>
<p>Сечение тетраэдра — только треугольник или четырёхугольник: плоскость отделяет либо одну вершину от трёх (и пересекает 3 ребра), либо две вершины от двух (и пересекает 4 ребра). У параллелепипеда 6 граней — сечение бывает от треугольника до шестиугольника.</p>
<p><b>Порядок работы:</b> 1) соединить точки, которые лежат в одной грани; 2) где можно — провести параллельные в противоположных гранях; 3) остальное — методом следов. После каждого шага смотрите, в какой грани появилось две точки.</p>`],
  en: ['Pentagon and hexagon', `<p>How many sides can a cross-section have? There is at most one side on each face, so there are no more sides than faces.</p>
<p>A cross-section of a tetrahedron is always a triangle or a quadrilateral: the plane separates either one vertex from three (and meets 3 edges) or two vertices from two (and meets 4 edges). A cuboid has 6 faces, so its cross-section can have from three to six sides.</p>
<p><b>What to do:</b> 1) join the points that lie on the same face; 2) where possible, draw parallels on opposite faces; 3) do the rest with traces. After each step, look for a face that now has two points.</p>`],
  de: ['Fünfeck und Sechseck', `<p>Wie viele Seiten kann eine Schnittfigur haben? In jeder Fläche liegt höchstens eine Seite, also gibt es nicht mehr Seiten als Flächen.</p>
<p>Beim Tetraeder ist die Schnittfigur immer ein Dreieck oder ein Viereck: Die Ebene trennt entweder eine Ecke von den drei anderen (und schneidet 3 Kanten) oder zwei Ecken von den zwei anderen (und schneidet 4 Kanten). Ein Quader hat 6 Flächen: Die Schnittfigur kann drei bis sechs Seiten haben.</p>
<p><b>So gehst du vor:</b> 1) Punkte verbinden, die in derselben Fläche liegen; 2) wo es geht, Parallelen in gegenüberliegenden Flächen zeichnen; 3) den Rest mit Spurgeraden. Schau nach jedem Schritt, in welcher Fläche es jetzt zwei Punkte gibt.</p>`],
  fr: ['Pentagone et hexagone', `<p>Combien de côtés une section peut-elle avoir ? Chaque face porte au plus un côté, donc il n’y a pas plus de côtés que de faces.</p>
<p>La section d’un tétraèdre est toujours un triangle ou un quadrilatère : le plan sépare soit un sommet des trois autres (et coupe 3 arêtes), soit deux sommets des deux autres (et coupe 4 arêtes). Un pavé droit a 6 faces : sa section peut avoir de trois à six côtés.</p>
<p><b>Comment faire :</b> 1) relier les points situés sur une même face ; 2) quand c’est possible, tracer des parallèles sur les faces opposées ; 3) finir avec les traces. Après chaque étape, regarde sur quelle face il y a maintenant deux points.</p>`],
  es: ['Pentágono y hexágono', `<p>¿Cuántos lados puede tener una sección? En cada cara hay como mucho un lado, así que no hay más lados que caras.</p>
<p>La sección de un tetraedro siempre es un triángulo o un cuadrilátero: el plano separa un vértice de los otros tres (y corta 3 aristas) o dos vértices de los otros dos (y corta 4 aristas). Un ortoedro tiene 6 caras: su sección puede tener de tres a seis lados.</p>
<p><b>Cómo proceder:</b> 1) unir los puntos que están en una misma cara; 2) donde se pueda, trazar paralelas en las caras opuestas; 3) el resto, con trazas. Después de cada paso, mira en qué cara hay ya dos puntos.</p>`],
  zh: ['五边形和六边形', `<p>截面最多有几条边？每个面上最多有一条边，所以边数不超过面数。</p>
<p>四面体的截面只能是三角形或四边形：平面要么把一个顶点与另外三个分开（与3条棱相交），要么把两个顶点与另外两个分开（与4条棱相交）。长方体有6个面，截面可以是三角形到六边形。</p>
<p><b>作图顺序：</b>1）连接同一个面内的点；2）能用平行的地方，在相对的面内作平行线；3）其余的用迹线法。每作一步，都看看哪个面内已经有了两个点。</p>`],
});
lessonWords('parpl', {
  ru: ['Плоскость параллельна грани', `<p>Плоскость можно задать и одной точкой, если известно, какой плоскости она параллельна: через точку вне плоскости проходит ровно одна плоскость, параллельная данной.</p>
<p><b>Как строить.</b> Плоскость грани пересекает две параллельные плоскости — данную и секущую — по параллельным прямым. Одну из них мы знаем: это ребро или диагональ грани. Значит, через точку сечения в этой грани проводим прямую, параллельную ей.</p>
<p>Получились новые вершины на рёбрах — повторяем то же самое в соседних гранях.</p>
<p>На рисунке данная плоскость закрашена <b>фиолетовым</b>. Инструмент — «Параллельная».</p>
<p>Проверка: в треугольной пирамиде сечение, параллельное грани, — треугольник, подобный этой грани.</p>`],
  en: ['A plane parallel to a face', `<p>A plane can also be given by one point if you know which plane it is parallel to: through a point outside a plane there is exactly one plane parallel to it.</p>
<p><b>How to construct.</b> The plane of a face meets the two parallel planes, the given one and the cutting one, in parallel lines. We know one of these lines: it is an edge or a diagonal of the face. So, through the point of the cross-section on this face, draw the line parallel to it.</p>
<p>This gives new vertices on the edges. Repeat the same on the neighbouring faces.</p>
<p>In the drawing, the given plane is shaded <b>purple</b>. The tool is “{bPar}”.</p>
<p>Check: in a triangular pyramid, a cross-section parallel to a face is a triangle similar to this face.</p>`],
  de: ['Ebene parallel zu einer Fläche', `<p>Eine Ebene kann auch durch einen einzigen Punkt gegeben sein, wenn man weiß, zu welcher Ebene sie parallel ist: Durch einen Punkt außerhalb einer Ebene geht genau eine dazu parallele Ebene.</p>
<p><b>So konstruierst du.</b> Die Ebene einer Fläche schneidet die beiden parallelen Ebenen, die gegebene und die Schnittebene, in parallelen Geraden. Eine davon kennen wir: Es ist eine Kante oder eine Flächendiagonale. Also zeichnen wir durch den Punkt der Schnittfigur in dieser Fläche die Parallele dazu.</p>
<p>So entstehen neue Ecken auf den Kanten. In den Nachbarflächen wiederholen wir dasselbe.</p>
<p>In der Zeichnung ist die gegebene Ebene <b>violett</b> gefärbt. Das Werkzeug heißt „{bPar}“.</p>
<p>Probe: Bei der dreiseitigen Pyramide ist ein Schnitt parallel zu einer Fläche ein Dreieck, das zu dieser Fläche ähnlich ist.</p>`],
  fr: ['Plan parallèle à une face', `<p>Un plan peut aussi être donné par un seul point si l’on sait à quel plan il est parallèle : par un point extérieur à un plan, il passe un et un seul plan parallèle à ce plan.</p>
<p><b>Comment construire.</b> Le plan d’une face coupe les deux plans parallèles, le plan donné et le plan de coupe, suivant des droites parallèles. On connaît l’une d’elles : c’est une arête ou une diagonale de la face. On trace donc sa parallèle par le point de la section situé sur cette face.</p>
<p>On obtient de nouveaux sommets sur les arêtes. On recommence sur les faces voisines.</p>
<p>Sur la figure, le plan donné est colorié en <b>violet</b>. L’outil est « {bPar} ».</p>
<p>Vérification : dans un tétraèdre, la section parallèle à une face est un triangle semblable à cette face.</p>`],
  es: ['Plano paralelo a una cara', `<p>Un plano también se puede dar con un solo punto si se sabe a qué plano es paralelo: por un punto exterior a un plano pasa un único plano paralelo a él.</p>
<p><b>Cómo se construye.</b> El plano de una cara corta los dos planos paralelos, el dado y el de corte, en rectas paralelas. Conocemos una de ellas: es una arista o una diagonal de la cara. Así que, por el punto de la sección que está en esa cara, trazamos la paralela a ella.</p>
<p>Aparecen vértices nuevos en las aristas: repetimos lo mismo en las caras vecinas.</p>
<p>En la figura, el plano dado está coloreado en <b>morado</b>. La herramienta es «{bPar}».</p>
<p>Comprobación: en una pirámide triangular, la sección paralela a una cara es un triángulo semejante a esa cara.</p>`],
  zh: ['平行于一个面的平面', `<p>如果知道平面与哪个平面平行，那么只给一个点也能确定它：过平面外一点，有且只有一个平面与已知平面平行。</p>
<p><b>作图方法。</b>某个面所在的平面与两个平行平面（已知平面和截平面）相交，两条交线平行。其中一条我们已经知道：它是棱或面对角线。所以在这个面内，过截面上的点作它的平行线。</p>
<p>这样在棱上得到新的顶点，再在相邻的面内重复同样的步骤。</p>
<p>图中已知平面涂成<b>紫色</b>。使用的工具是“{bPar}”。</p>
<p>检验：三棱锥中，平行于一个面的截面是与这个面相似的三角形。</p>`],
});
lessonWords('parln', {
  ru: ['Плоскость параллельна прямой', `<p>Даны две точки K и L и прямая, которой параллельна секущая плоскость.</p>
<p><b>Правило.</b> Если плоскость грани проходит через данную прямую и пересекает секущую плоскость, то линия пересечения параллельна этой прямой.</p>
<p><b>Почему.</b> Обе прямые лежат в плоскости грани. Если бы они пересеклись, общая точка принадлежала бы и данной прямой, и секущей плоскости. Но они параллельны, общих точек у них нет.</p>
<p><b>Как строить.</b> Ищем грань, в которой лежит данная прямая и уже есть точка сечения. Проводим через эту точку прямую, параллельную данной. Дальше — как обычно.</p>
<p>То же верно и для грани, которая сама параллельна данной прямой: линия пересечения двух плоскостей, параллельных одной прямой, параллельна этой прямой.</p>`],
  en: ['A plane parallel to a line', `<p>You are given two points K and L and a line parallel to the cutting plane.</p>
<p><b>Rule.</b> If the plane of a face contains the given line and meets the cutting plane, the line of intersection is parallel to the given line.</p>
<p><b>Why.</b> Both lines lie in the plane of the face. If they met, the common point would belong both to the given line and to the cutting plane. But these are parallel, so they have no common points.</p>
<p><b>How to construct.</b> Look for a face that contains the given line and already has a point of the cross-section. Through this point, draw the line parallel to the given one. Then go on as usual.</p>
<p>The same is true for a face that is itself parallel to the given line: if two planes are both parallel to a line, their line of intersection is parallel to it too.</p>`],
  de: ['Ebene parallel zu einer Geraden', `<p>Gegeben sind zwei Punkte K und L und eine Gerade, zu der die Schnittebene parallel ist.</p>
<p><b>Regel.</b> Enthält die Ebene einer Fläche die gegebene Gerade und schneidet sie die Schnittebene, dann ist die Schnittgerade parallel zur gegebenen Geraden.</p>
<p><b>Warum?</b> Beide Geraden liegen in der Ebene der Fläche. Würden sie sich schneiden, läge der gemeinsame Punkt auf der gegebenen Geraden und in der Schnittebene. Diese sind aber parallel und haben keinen gemeinsamen Punkt.</p>
<p><b>So konstruierst du.</b> Suche eine Fläche, in der die gegebene Gerade liegt und in der es schon einen Punkt der Schnittfigur gibt. Zeichne durch diesen Punkt die Parallele zur gegebenen Geraden. Weiter geht es wie gewohnt.</p>
<p>Dasselbe gilt für eine Fläche, die selbst parallel zur gegebenen Geraden ist: Sind zwei Ebenen zu einer Geraden parallel, dann ist auch ihre Schnittgerade zu ihr parallel.</p>`],
  fr: ['Plan parallèle à une droite', `<p>On donne deux points K et L et une droite à laquelle le plan de coupe est parallèle.</p>
<p><b>Règle.</b> Si le plan d’une face contient la droite donnée et coupe le plan de coupe, alors la droite d’intersection est parallèle à la droite donnée.</p>
<p><b>Pourquoi ?</b> Les deux droites sont dans le plan de la face. Si elles se coupaient, leur point commun appartiendrait à la fois à la droite donnée et au plan de coupe. Or ceux-ci sont parallèles : ils n’ont aucun point commun.</p>
<p><b>Comment construire.</b> Cherche une face qui contient la droite donnée et où l’on connaît déjà un point de la section. Trace par ce point la parallèle à la droite donnée. Ensuite, continue comme d’habitude.</p>
<p>C’est vrai aussi pour une face elle-même parallèle à la droite donnée : si deux plans sécants sont parallèles à une même droite, leur droite d’intersection est parallèle à cette droite.</p>`],
  es: ['Plano paralelo a una recta', `<p>Se dan dos puntos K y L y una recta a la que es paralelo el plano de corte.</p>
<p><b>Regla.</b> Si el plano de una cara contiene la recta dada y corta el plano de corte, la recta de intersección es paralela a la recta dada.</p>
<p><b>¿Por qué?</b> Las dos rectas están en el plano de la cara. Si se cortaran, el punto común estaría en la recta dada y también en el plano de corte. Pero son paralelos: no tienen puntos comunes.</p>
<p><b>Cómo se construye.</b> Busca una cara que contenga la recta dada y en la que ya haya un punto de la sección. Traza por ese punto la paralela a la recta dada. Después, sigue como siempre.</p>
<p>Lo mismo vale para una cara que sea paralela a la recta dada: si dos planos que se cortan son paralelos a una recta, su intersección también es paralela a esa recta.</p>`],
  zh: ['平行于一条直线的平面', `<p>已知两个点K、L和一条直线，截平面平行于这条直线。</p>
<p><b>线面平行的性质定理。</b>一条直线与一个平面平行，如果过这条直线的平面与此平面相交，那么这条直线与交线平行。</p>
<p><b>为什么？</b>两条直线都在这个面所在的平面内。假如它们相交，公共点就既在已知直线上，又在截平面内。但已知直线与截平面平行，没有公共点。</p>
<p><b>作图方法。</b>找一个面：已知直线在这个面内，并且面内已经有截面的一个点。过这个点作已知直线的平行线，然后照常继续。</p>
<p>如果一个面本身平行于已知直线，结论同样成立：两个相交平面都平行于同一条直线，那么它们的交线也平行于这条直线。</p>`],
});
lessonWords('figs', {
  ru: ['Другие фигуры', `<p>Способы те же самые, но сначала посмотрите, какие грани параллельны.</p>
<p><b>Правильная шестиугольная призма.</b> Параллельны основания и противоположные боковые грани: ABB₁A₁ и DEE₁D₁, BCC₁B₁ и EFF₁E₁, CDD₁C₁ и AFF₁A₁. Граней восемь, поэтому сечение может иметь до восьми сторон.</p>
<p><b>Наклонный параллелепипед.</b> Все грани — параллелограммы, противоположные грани параллельны. Строим так же, как в прямоугольном.</p>
<p><b>Треугольная призма.</b> Параллельны только основания.</p>
<p><b>Четырёхугольная пирамида SABCD.</b> Параллельных граней нет — работаем методом следов. Удобно продлевать рёбра основания: все они лежат в одной плоскости.</p>`],
  en: ['Other solids', `<p>The methods are the same, but first look at which faces are parallel.</p>
<p><b>Regular hexagonal prism.</b> The bases are parallel, and so are the opposite lateral faces: ABB₁A₁ and DEE₁D₁, BCC₁B₁ and EFF₁E₁, CDD₁C₁ and AFF₁A₁. There are eight faces, so a cross-section can have up to eight sides.</p>
<p><b>Oblique parallelepiped.</b> All the faces are parallelograms, and opposite faces are parallel. Construct just as in a cuboid.</p>
<p><b>Triangular prism.</b> Only the bases are parallel.</p>
<p><b>Square-based pyramid SABCD.</b> There are no parallel faces, so use traces. It is handy to extend the edges of the base: they all lie in one plane.</p>`],
  de: ['Andere Körper', `<p>Die Verfahren sind dieselben, aber schau zuerst, welche Flächen parallel sind.</p>
<p><b>Regelmäßiges sechsseitiges Prisma.</b> Parallel sind Grund- und Deckfläche und die gegenüberliegenden Seitenflächen: ABB₁A₁ und DEE₁D₁, BCC₁B₁ und EFF₁E₁, CDD₁C₁ und AFF₁A₁. Es gibt acht Flächen, also kann die Schnittfigur bis zu acht Seiten haben.</p>
<p><b>Schiefes Parallelepiped (Spat).</b> Alle Flächen sind Parallelogramme, gegenüberliegende Flächen sind parallel. Man konstruiert genauso wie beim Quader.</p>
<p><b>Dreiseitiges Prisma.</b> Nur Grund- und Deckfläche sind parallel.</p>
<p><b>Quadratische Pyramide SABCD.</b> Es gibt keine parallelen Flächen, also arbeiten wir mit Spurgeraden. Praktisch ist es, die Kanten der Grundfläche zu verlängern: Sie liegen alle in einer Ebene.</p>`],
  fr: ['Autres solides', `<p>Les méthodes sont les mêmes, mais regarde d’abord quelles faces sont parallèles.</p>
<p><b>Prisme régulier à base hexagonale.</b> Les bases sont parallèles, et les faces latérales opposées aussi : ABB₁A₁ et DEE₁D₁, BCC₁B₁ et EFF₁E₁, CDD₁C₁ et AFF₁A₁. Il y a huit faces, donc la section peut avoir jusqu’à huit côtés.</p>
<p><b>Parallélépipède oblique.</b> Toutes les faces sont des parallélogrammes et les faces opposées sont parallèles. On construit comme dans un pavé droit.</p>
<p><b>Prisme à base triangulaire.</b> Seules les bases sont parallèles.</p>
<p><b>Pyramide à base carrée SABCD.</b> Il n’y a pas de faces parallèles : on utilise les traces. Il est pratique de prolonger les arêtes de la base, car elles sont toutes dans un même plan.</p>`],
  es: ['Otros cuerpos', `<p>Los métodos son los mismos, pero mira primero qué caras son paralelas.</p>
<p><b>Prisma hexagonal regular.</b> Son paralelas las bases y también las caras laterales opuestas: ABB₁A₁ y DEE₁D₁, BCC₁B₁ y EFF₁E₁, CDD₁C₁ y AFF₁A₁. Hay ocho caras, así que la sección puede tener hasta ocho lados.</p>
<p><b>Paralelepípedo oblicuo.</b> Todas las caras son paralelogramos y las opuestas son paralelas. Se construye igual que en el ortoedro.</p>
<p><b>Prisma triangular.</b> Solo son paralelas las bases.</p>
<p><b>Pirámide cuadrangular SABCD.</b> No hay caras paralelas: usamos trazas. Es cómodo prolongar las aristas de la base, porque todas están en un mismo plano.</p>`],
  zh: ['其他几何体', `<p>方法都一样，但要先看清哪些面互相平行。</p>
<p><b>正六棱柱。</b>两个底面平行，相对的侧面也平行：ABB₁A₁与DEE₁D₁，BCC₁B₁与EFF₁E₁，CDD₁C₁与AFF₁A₁。一共有八个面，所以截面最多有八条边。</p>
<p><b>斜平行六面体。</b>所有的面都是平行四边形，相对的面互相平行。作法与长方体相同。</p>
<p><b>三棱柱。</b>只有两个底面互相平行。</p>
<p><b>四棱锥S-ABCD。</b>没有平行的面，用迹线法。延长底面的棱比较方便：它们都在同一平面内。</p>`],
});
lessonWords('check', {
  ru: ['Как проверить себя', `<p>Перед тем как нажать «Проверить», пройдитесь по списку:</p>
<p>1. <b>Каждая сторона лежит на грани</b>, и на одной грани — не больше одной стороны.</p>
<p>2. <b>Вершины сечения — на рёбрах.</b> Точки на продолжениях рёбер и точки внутри граней вершинами не бывают.</p>
<p>3. <b>Сечение выпуклое</b> — это часть плоскости внутри выпуклого многогранника.</p>
<p>4. <b>Стороны на параллельных гранях параллельны</b> (в параллелепипеде и призме). Если на рисунке они явно не параллельны — где-то ошибка.</p>
<p>5. <b>Вершины по порядку:</b> соседние вершины лежат в одной грани.</p>
<p>Потренироваться можно в задании «Найдите ошибку»: сечение уже построено, но с ошибкой.</p>`],
  en: ['How to check your work', `<p>Before you press “{bCheck}”, go through this list:</p>
<p>1. <b>Every side lies on a face</b>, and no face has more than one side.</p>
<p>2. <b>The vertices of the cross-section are on edges.</b> Points on extended edges and points inside faces are never vertices.</p>
<p>3. <b>The cross-section is convex</b>: it is the part of a plane inside a convex polyhedron.</p>
<p>4. <b>Sides on parallel faces are parallel</b> (in a cuboid or a prism). If they are clearly not parallel in the drawing, there is a mistake somewhere.</p>
<p>5. <b>Vertices in order:</b> neighbouring vertices lie on the same face.</p>
<p>You can practise with “{kErr}”: the cross-section is already drawn, but with a mistake.</p>`],
  de: ['So überprüfst du deine Lösung', `<p>Geh diese Liste durch, bevor du auf „{bCheck}“ tippst:</p>
<p>1. <b>Jede Seite liegt auf einer Fläche</b>, und in jeder Fläche liegt höchstens eine Seite.</p>
<p>2. <b>Die Ecken der Schnittfigur liegen auf Kanten.</b> Punkte auf Verlängerungen von Kanten und Punkte im Inneren von Flächen sind nie Ecken.</p>
<p>3. <b>Die Schnittfigur ist konvex</b>: Sie ist der Teil einer Ebene im Inneren eines konvexen Körpers.</p>
<p>4. <b>Seiten in parallelen Flächen sind parallel</b> (beim Quader und beim Prisma). Sind sie in der Zeichnung deutlich nicht parallel, steckt irgendwo ein Fehler.</p>
<p>5. <b>Ecken der Reihe nach:</b> Benachbarte Ecken liegen in derselben Fläche.</p>
<p>Üben kannst du das mit „{kErr}“: Die Schnittfigur ist schon gezeichnet, enthält aber einen Fehler.</p>`],
  fr: ['Comment vérifier son travail', `<p>Avant de toucher « {bCheck} », parcours cette liste :</p>
<p>1. <b>Chaque côté est sur une face</b>, et une face porte au plus un côté.</p>
<p>2. <b>Les sommets de la section sont sur les arêtes.</b> Les points situés sur les prolongements des arêtes ou à l’intérieur des faces ne sont jamais des sommets.</p>
<p>3. <b>La section est convexe</b> : c’est la partie d’un plan située à l’intérieur d’un polyèdre convexe.</p>
<p>4. <b>Les côtés situés sur des faces parallèles sont parallèles</b> (dans un pavé droit ou un prisme). S’ils ne le sont clairement pas sur la figure, il y a une erreur quelque part.</p>
<p>5. <b>Les sommets dans l’ordre :</b> deux sommets voisins sont sur une même face.</p>
<p>Tu peux t’entraîner avec « {kErr} » : la section est déjà tracée, mais elle contient une erreur.</p>`],
  es: ['Cómo comprobar tu trabajo', `<p>Antes de tocar «{bCheck}», repasa esta lista:</p>
<p>1. <b>Cada lado está en una cara</b>, y en cada cara hay como mucho un lado.</p>
<p>2. <b>Los vértices de la sección están en las aristas.</b> Los puntos de las prolongaciones de las aristas y los de dentro de las caras nunca son vértices.</p>
<p>3. <b>La sección es convexa</b>: es la parte de un plano que queda dentro de un poliedro convexo.</p>
<p>4. <b>Los lados en caras paralelas son paralelos</b> (en el ortoedro y en el prisma). Si en la figura claramente no lo son, hay un error en alguna parte.</p>
<p>5. <b>Los vértices, en orden:</b> dos vértices consecutivos están en una misma cara.</p>
<p>Puedes practicar con «{kErr}»: la sección ya está dibujada, pero tiene un error.</p>`],
  zh: ['怎样自己检查', `<p>点“{bCheck}”之前，按下面的清单看一遍：</p>
<p>1. <b>每条边都在一个面上</b>，并且每个面上最多有一条边。</p>
<p>2. <b>截面的顶点在棱上。</b>棱的延长线上的点和面内部的点都不是顶点。</p>
<p>3. <b>截面是凸多边形</b>：它是平面在凸多面体内部的部分。</p>
<p>4. <b>平行的面上的边互相平行</b>（长方体和棱柱）。如果图上明显不平行，说明某处有错。</p>
<p>5. <b>顶点按顺序：</b>相邻的顶点在同一个面内。</p>
<p>可以做“{kErr}”来练习：截面已经画好，但有一处错误。</p>`],
});
