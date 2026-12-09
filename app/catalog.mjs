const option = (id, ru, en, image, description, use, promptRu, promptEn) =>
  ({ id, ru, en, image, description, use, promptRu, promptEn });

export const creator = [
  { id:'subject', ru:'Что в кадре', en:'Subject', options:[
    option('person','Человек','Portrait','person','Один человек в центре истории.','Для портрета, обложки или личного бренда.','Портрет человека с естественной мимикой и индивидуальными чертами лица','Portrait of a person with a natural expression and distinctive facial features'),
    option('food','Еда','Food','food','Блюдо крупным планом.','Для меню, рецепта или гастрономической рекламы.','Свежеприготовленное блюдо, с акцентом на фактуру ингредиентов и подачу','Freshly prepared dish with emphasis on ingredient texture and plating'),
    option('object','Предмет','Object','object','Отдельный предмет с читаемым силуэтом.','Для упаковки, каталога или предметного постера.','Предмет с выразительным силуэтом, достоверной формой и материалом','A physical object with a distinctive silhouette, credible shape and material'),
    option('place','Интерьер','Interior','room','Комната с видимой глубиной.','Для архитектурной и интерьерной съёмки.','Интерьер с согласованной перспективой, предметами обстановки и ощущением масштаба','Interior with coherent perspective, furnishings and a clear sense of scale'),
    option('land','Пейзаж','Landscape','land','Природная сцена с несколькими планами.','Для атмосферной иллюстрации или обложки.','Природный пейзаж с пространственным разделением ближнего и дальнего планов','Natural landscape with distinct foreground and background planes'),
    option('form','Абстрактная форма','Abstract form','form','Свободная форма и игра объёмов.','Для музыкальных обложек и концептуальных плакатов.','Абстрактная объёмная форма с выразительным ритмом линий и пустот','Abstract dimensional form with a deliberate rhythm of lines and voids'),
    option('vehicle','Транспорт','Vehicle','automotive','Машина как главный объект.','Для транспортного плаката или объявления.','Транспортное средство с правдоподобной геометрией и конструкцией','Vehicle with physically credible geometry and construction')
  ]},
  { id:'idea',ru:'Концепция',en:'Creative concept',options:[
    option('hero','Главный герой','Hero shot','ruby','Всё внимание сразу получает один объект.','Для презентации, постера или рекламы.','Построй кадр вокруг одного главного героя; подчиняй вторичные элементы его силуэту','Build the frame around one hero subject and subordinate supporting elements to its silhouette'),
    option('moment','Момент из жизни','Slice of life','person','Кадр выглядит как наблюдение за происходящим.','Для естественной редакционной или лайфстайл-серии.','Передай ощущение пойманного момента через естественные следы действия в окружении','Convey a candid moment through believable traces of activity in the surroundings'),
    option('detail','История в детали','Detail study','food','Одна деталь раскрывает характер целого.','Чтобы показать фактуру, ингредиент или мастерство исполнения.','Сосредоточь внимание на одной характерной детали; оставь фрагмент окружающей формы для контекста','Focus attention on one defining detail and retain a fragment of the surrounding form for context'),
    option('surreal','Неожиданное сочетание','Surreal juxtaposition','form','Знакомый объект попадает в необычную ситуацию.','Для концептуальной рекламы и обложек.','Создай один визуальный парадокс через неожиданный масштаб или соседство элементов; сохрани внутреннюю логику освещения','Create one visual paradox through unexpected scale or juxtaposition, maintaining internally consistent lighting'),
    option('atmosphere','Атмосфера места','Sense of place','land','Окружение рассказывает историю.','Для путешествий, интерьеров и эмоциональных серий.','Расскажи историю через окружение: соедини ближний план и дальнюю среду повторяющейся формой или цветом','Tell the story through setting: connect foreground and distance with a recurring shape or color')
  ]},
  {id:'limits',ru:'Ограничения',en:'Constraints',multiple:true,options:[
    option('noType','Без надписей','No lettering','minimal','Чистое изображение без типографики.','Когда текст будет добавлен при вёрстке.','Исключи надписи, подписи и водяные знаки','Omit lettering, captions and watermarks'),
    option('noProps','Без лишнего реквизита','No extra props','object','В кадре остаются только необходимые элементы.','Для чистой предметной и графической композиции.','Исключи декоративный реквизит, не связанный с выбранной концепцией','Omit decorative props unrelated to the chosen concept'),
    option('noBrand','Без брендинга','Unbranded','form','Нейтральная подача без фирменных знаков.','Для универсальных иллюстраций.','Исключи узнаваемые логотипы и товарные знаки','Exclude recognizable logos and trademarks')
  ]},
  { id:'style', ru:'Стиль', en:'Style', options:[
    option('cinema','Кинематографичный','Cinematic','cinema','Кадр с выразительным светом и глубиной.','Для продуктовых постеров и атмосферных кампаний.','Кинематографичная подача с тональным разделением объекта и фона','Cinematic treatment with clear tonal separation between the subject and background'),
    option('editorial','Редакционный','Editorial','editorial','Естественные фактуры, сдержанные тона и журнальный ритм.','Для косметики, моды и предметов интерьера.','Редакционная эстетика с тактильными фактурами','Editorial styling with tactile surfaces'),
    option('minimal','Минимализм','Minimalism','minimal','Один визуальный акцент и чистое пространство вокруг.','Для каталога или лаконичной премиальной рекламы.','Минималистичная предметная съёмка с одним акцентом','Minimal product photography with a single focal point'),
    option('render','3D-визуализация','3D render','render','Точный контроль поверхностей и формы.','Для технологичных продуктов и невозможных материалов.','Предметный 3D-рендер с физически правдоподобными материалами','Product CGI with physically plausible materials'),
    option('organic','Природный','Organic','organic','Нерегулярные формы, естественный свет и землистые цвета.','Для природных материалов и лайфстайл-серий.','Органическая визуальная подача','Organic visual treatment'),
    option('luxe','Предметный люкс','Luxury still life','ruby','Выверенные отражения и крупный акцент на форме.','Для парфюмерии, упаковки и коллекционных товаров.','Премиальная предметная съёмка с точным контролем бликов','Luxury still life with controlled specular highlights')
  ]},
  { id:'composition', ru:'Композиция', en:'Composition', options:[
    option('center','По центру','Centered','ruby','Главный объект лежит на центральной оси.','Для упаковки, симметрии и сильного первого кадра.','Главный объект на центральной оси','Place the subject on the center axis'),
    option('thirds','Правило третей','Rule of thirds','thirds','Объект смещён, кадр остаётся сбалансированным.','Когда важен контекст рядом с продуктом.','Размести центр внимания около пересечения линий третей','Place the focal point near a rule-of-thirds intersection'),
    option('negative','Свободное поле','Negative space','space','Часть кадра оставлена пустой для воздуха и текста.','Для рекламных баннеров и заголовков.','Оставь справа чистое поле под заголовок','Leave clean negative space on the right for headline placement')
  ]},
  { id:'light', ru:'Освещение', en:'Lighting', options:[
    option('soft','Мягкий свет','Soft light','study-soft','Плавные переходы в тенях и широкие блики.','Для кожи, матовых поверхностей и спокойной эстетики.','Большой рассеянный источник сбоку, мягкие тени','Large diffused side key with soft shadows'),
    option('hard','Жёсткий свет','Hard light','study-hard','Резкая граница тени и высокое локальное разделение тонов.','Для скульптурной формы и графичной рекламы.','Небольшой направленный источник создаёт чёткие тени','Small directional light creates sharply defined shadows'),
    option('rim','Контровой свет','Rim light','study-rim','Подсвечивает силуэт сзади.','Для отделения тёмного объекта от тёмного фона.','Контровой источник очерчивает силуэт, мягкое заполнение сохраняет детали','Rim light defines the silhouette while soft fill retains detail')
  ]},
  { id:'camera', ru:'Ракурс', en:'Camera angle', options:[
    option('front','Фронтальный','Eye level','study-front','Камера на уровне центра объекта.','Для каталога и точного чтения маркировки.','Камера на уровне центра объекта, фронтальный вид','Eye-level camera facing the subject directly'),
    option('low','Нижний ракурс','Low angle','study-low','Камера смотрит вверх, передний план кажется массивнее.','Для монументальных продуктовых кадров.','Камера немного ниже объекта с лёгким наклоном вверх','Place the camera slightly below the subject and tilt upward'),
    option('top','Вид сверху','Overhead','study-top','Камера направлена перпендикулярно поверхности.','Для плоских раскладок, наборов и ассортимента.','Вид сверху строго под 90°, плоскость раскладки параллельна сенсору','True 90° overhead view with the layout plane parallel to the sensor')
  ]},
  { id:'palette',ru:'Палитра',en:'Palette',options:[
    option('warm','Тёплые нейтрали','Warm neutrals','editorial','Песочный, кремовый и тёплый серый.','Для интерьера, ухода и натуральных материалов.','Палитра тёплых нейтралей: кремовый, песочный, тёплый серый','Warm neutral palette: cream, sand and warm grey'),
    option('cool','Холодные тона','Cool tones','cinema','Синий и циан с глубокими сине-чёрными тенями.','Для стекла, техники и ночных сюжетов.','Холодная сине-циановая палитра с глубокими тенями','Cool blue-cyan palette with deep shadows'),
    option('red','Рубиновый монохром','Ruby monochrome','ruby','Одна цветовая семья с разной яркостью.','Для парфюма и ярких предметных акцентов.','Палитра от бордового до насыщенного рубинового','Palette from burgundy to saturated ruby red')
  ]},
  { id:'scene',ru:'Окружение',en:'Setting',options:[
    option('studio','Бесшовная студия','Seamless studio','minimal','Сплошной фон без горизонта.','Для чистой рекламной подачи.','Бесшовный студийный фон без видимых швов','Seamless studio background without visible joins'),
    option('interior','Интерьер','Interior','editorial','Архитектурная среда с видимой глубиной.','Когда продукт важно показать в контексте.','Минималистичный интерьер с архитектурной глубиной','Minimal interior with architectural depth'),
    option('outside','На природе','Outdoors','organic','Органические поверхности и естественная среда.','Для лайфстайл-серий и активного отдыха.','Натуральное окружение с естественным масштабом деталей','Natural outdoor setting with realistic detail scale')
  ]},
  { id:'surface',ru:'Материал',en:'Material',options:[
    option('metal','Шлифованный металл','Brushed metal','minimal','Направленная микрофактура и вытянутые блики.','Для техники, крышек и пьедесталов.','Добавь направленную микрофактуру шлифованного металла на металлических поверхностях','Show directional brushed grain on metallic surfaces'),
    option('glass','Стекло','Glass','cinema','Преломление, отражения и свет на кромках.','Для флаконов, оптики и прозрачных упаковок.','На стеклянных деталях сохрани правдоподобное преломление и блики на кромках','Render physically plausible refraction and edge highlights on glass details'),
    option('ceramic','Матовая керамика','Matte ceramic','editorial','Микропористый материал с рассеянным бликом.','Для тактильных предметов и архитектурных деталей.','На керамических поверхностях покажи матовую микрофактуру','Show subtle matte microtexture on ceramic surfaces')
  ]},
  { id:'mood',ru:'Настроение',en:'Mood',options:[
    option('calm','Спокойствие','Calm','editorial','Тихий ритм и низкая визуальная плотность.','Для ухода, интерьера и wellness.','Спокойное настроение с низкой визуальной плотностью','Quiet mood with low visual density'),
    option('dramatic','Драматизм','Dramatic','ruby','Выразительный контраст и напряжение.','Для запуска продукта и обложки кампании.','Драматичное настроение с выразительным тональным контрастом','Dramatic mood with strong tonal contrast')
  ]},
  { id:'effects',ru:'Эффект',en:'Effect',options:[
    option('mirror','Отражение','Reflection','cinema','Поверхность частично отражает контуры.','Для стекла, металла и полированного камня.','Добавь лёгкое отражение объекта на опорной поверхности','Add a subtle reflection of the subject on the supporting surface'),
    option('haze','Дымка','Haze','organic','Слегка рассеивает свет на дальнем плане.','Для глубины в пейзажах и атмосферных кадрах.','Лёгкая дымка на дальнем плане сохраняет резкость объекта','Light background haze adds depth while keeping the subject sharp')
  ]},
  { id:'format',ru:'Формат',en:'Aspect ratio',options:[
    option('square','Квадрат 1:1','Square','square','Равные стороны кадра.','Для сетки каталога и квадратных публикаций.','Соотношение сторон 1:1','Aspect ratio 1:1'),
    option('portrait','Портрет 4:5','Portrait','portrait','Вертикальный кадр средней высоты.','Для рекламной ленты и постеров.','Соотношение сторон 4:5, вертикальный кадр','Aspect ratio 4:5, vertical composition'),
    option('wide','Широкий 16:9','Landscape','wide','Горизонтальный кадр с полями по бокам.','Для сайта, заставок и презентаций.','Соотношение сторон 16:9, горизонтальный кадр','Aspect ratio 16:9, horizontal composition'),
    option('story','Вертикаль 9:16','Vertical','story','Высокий кадр на весь экран телефона.','Для Reels, Stories и Shorts.','Соотношение сторон 9:16, оставь место под элементы интерфейса','Aspect ratio 9:16, reserve room for interface overlays')
  ]}
];

export const editor = [
  { id:'depth',ru:'Глубина правок',en:'Edit scope',options:[
    option('spot','Точечная','Targeted','ruby','Меняет только явно указанную область.','Для исправления блика или удаления небольшого дефекта.','Ограничь правки явно указанной областью','Limit edits to the explicitly specified area'),
    option('medium','Умеренная','Moderate','cinema','Меняет несколько деталей при сохранении основы кадра.','Для света, композиции и локальной ретуши.','Сохрани основу кадра и внеси выбранные правки','Preserve the underlying image while applying the selected changes'),
    option('deep','Глубокая','Transformative','render','Разрешает пересобрать кадр вокруг главного объекта.','Для радикальной смены среды и рекламной подачи.','Пересобери окружение и подачу вокруг главного объекта в пределах выбранных правок','Rebuild the setting and presentation around the main subject within the selected edits')
  ]},
  { id:'changes',ru:'Что изменить',en:'Edit operations',multiple:true,options:[
    option('wardrobe','Заменить одежду','Change wardrobe','person','Меняет одежду в пределах её контура.','Для примерки образа с сохранением позы.','Замени одежду согласно брифу. Ограничь правку маской одежды, согласуй складки с позой, сохрани края волос и рук','Replace clothing per the brief using a garment mask. Match folds to the pose and retain hair and hand boundaries'),
    option('geometry','Исправить геометрию','Correct geometry','ruby','Возвращает достоверные пропорции.','Когда генератор исказил корпус, грани или элементы.','Восстанови пропорции и расположение деталей по достоверному референсу','Restore proportions and component placement against the authoritative reference'),
    option('reframe','Изменить кадрирование','Reframe','space','Меняет размер и положение объекта в кадре.','Чтобы добавить место для заголовка или изменить формат.','Уменьши объект в кадре, сохрани пропорции и создай свободное поле','Scale the subject down in frame, preserve its proportions and create negative space'),
    option('relight','Скорректировать свет','Relight','minimal','Меняет световой рисунок и блики.','Когда форма читается слабо или свет выглядит плоским.','Добавь мягкие нейтральные блики и согласуй тени с направлением света','Add soft neutral highlights and align shadows to the new light direction'),
    option('realistic','Повысить фотореализм','Enhance realism','editorial','Прорабатывает фактуру, переходы и контактные тени.','Для пластиковой фактуры и неправдоподобных отражений.','Восстанови естественную микрофактуру, контактные тени и физически корректные отражения','Restore natural microtexture, contact shadows and physically plausible reflections'),
    option('background','Заменить окружение','Replace background','organic','Меняет среду, сохраняя главный объект.','Для переноса продукта из студии в новую локацию.','Замени фон согласно брифу, согласуй перспективу и контактные тени','Replace the background per the brief and align perspective and contact shadows'),
    option('grade','Цветокоррекция','Color grade','render','Корректирует баланс цвета, тонов и контраста.','Для выравнивания серии и настройки атмосферы.','Скорректируй баланс белого, насыщенность и контраст','Refine white balance, saturation and contrast'),
    option('add','Добавить объект','Add object','top','Добавляет объект с учётом перспективы и света.','Для реквизита, подставок и композиционных акцентов.','Добавь только элементы из брифа, согласовав масштаб, свет и контактные тени','Add only the elements specified in the brief, matching scale, lighting and contact shadows'),
    option('remove','Удалить объект','Remove object','thirds','Убирает объект и восстанавливает фон за ним.','Для очистки фона и удаления лишнего реквизита.','Удали только элементы из брифа и правдоподобно восстанови закрытые области','Remove only the elements specified in the brief and realistically reconstruct occluded areas')
  ]},
  { id:'protect',ru:'Что сохранить',en:'Preserve',multiple:true,options:[
    option('identity','Черты лица','Facial identity','person','Фиксирует геометрию лица и узнаваемые черты.','При замене одежды, фона или коррекции света в портрете.','Сохрани геометрию лица, линию волос и индивидуальные черты по исходнику. При смене света меняй только тон и светотень на лице; при правках вне лица защити его маской. Сравни до и после в одном масштабе','Preserve facial geometry, hairline and identifying features from the source. For relighting adjust only tone and shading on the face; for edits elsewhere protect it with a mask. Compare before and after at matching scale'),
    option('design','Дизайн товара','Product design','ruby','Фиксирует идентичность, фирменную форму и детали.','Для упаковки, техники и предметной рекламы.','Сохрани оригинальную конструкцию и детали продукта по достоверному референсу','Preserve the original product construction and details from the authoritative reference'),
    option('logo','Логотип и текст','Logo and type','minimal','Фиксирует маркировку и типографику.','Для брендированных объектов.','Сохрани существующие логотип, надписи и их расположение','Preserve the existing logo, lettering and placement'),
    option('color','Исходный цвет','Original color','cinema','Фиксирует фирменный цвет объекта.','Для точного соответствия модели или артикулу.','Сохрани исходный цвет продукта даже при смене света и окружения','Preserve the original product color under the new lighting and environment'),
    option('frame','Исходный кадр','Original framing','wide','Фиксирует положение объекта и границы кадра.','Когда из серии меняется только ретушь.','Сохрани исходное кадрирование и положение объекта','Preserve the original crop and subject placement')
  ]}
];

export const optics = [
  { id:'lens',ru:'Объектив',en:'Lens',options:[
    option('24','24 мм','Wide-angle lens','wide','Широкое поле зрения. При съёмке вблизи расстояния выглядят больше.','Для архитектуры и кадров с окружением.','Объектив 24 мм в полнокадровом эквиваленте','24 mm full-frame equivalent lens'),
    option('50','50 мм','Normal lens','editorial','Умеренное поле зрения. Перспектива зависит от дистанции до объекта.','Для универсальной предметной съёмки.','Объектив 50 мм в полнокадровом эквиваленте','50 mm full-frame equivalent lens'),
    option('85','85 мм','Short telephoto','portrait','Узкое поле зрения. Для похожего кадрирования нужна большая дистанция.','Для портретов и рекламных крупных планов.','Объектив 85 мм в полнокадровом эквиваленте','85 mm full-frame equivalent lens'),
    option('macro','Макро 100 мм','Macro lens','square','Позволяет сфокусироваться с близкого расстояния.','Для деталей упаковки и фактур.','Макрообъектив 100 мм, крупный план фактуры','100 mm macro lens, tight framing on surface detail')
  ]},
  {id:'aperture',ru:'Диафрагма',en:'Aperture',options:[
    option('open','f/1.8','Wide aperture','blur','При равных условиях даёт меньшую глубину резкости.','Для изоляции детали на мягком фоне.','Диафрагма f/1.8, малая глубина резкости, фокус на главной детали','f/1.8 aperture, shallow depth of field, focus on the primary detail'),
    option('closed','f/8','Stopped down','editorial','При равных условиях даёт большую глубину резкости.','Для сохранения резкости композиции и группы предметов.','Диафрагма f/8 для большей глубины резкости','f/8 aperture for greater depth of field')
  ]}
];
export const allGroups = [...creator,...editor,...optics];
export const paletteOptions = {
  warm:['#f1e8d5','#d7bb8d','#92765e','#40342d'],
  cool:['#b4f4ff','#43bfef','#174372','#0d172e'],
  red:['#ffd8dc','#ef4a55','#96223c','#370d1d']
};

export const portraitFields = {
  source:['Кого создаём?', [['new','Нового персонажа','Create an original character'],['ref','Персонажа по фото','Base the character on the portrait reference']]],
  face:['Внешность по фото', [['keep','Сохранить черты лица и возраст','Preserve facial identity and apparent age'],['new','Создать другое лицо','Create a different facial identity']]],
  age:['Возраст героя', [['young','Около 22 лет','Around 22 years old',0],['adult','Около 38 лет','Around 38 years old',1],['middle','Около 56 лет','Around 56 years old',2],['older','Около 75 лет','Around 75 years old',3]]],
  hair:['Причёска', [['short','Короткая стрижка','Close-cropped hair',4],['bob','Каре до подбородка','Chin-length bob',5],['curl','Длинные свободные локоны','Long loose curls',6],['tied','Собранные волосы','Hair tied back',7]]],
  hairRule:['Волосы по фото', [['keep','Сохранить причёску','Match the reference hairstyle'],['change','Выбрать новую причёску','Restyle the hair']]],
  hairColor:['Цвет волос', [['keep','Как на фото','Match hair color to the reference'],['brown','Каштановый','Chestnut brown hair'],['silver','Серебристый','Silver hair']]],
  clothesRule:['Одежда по фото', [['keep','Сохранить одежду, крой и цвет','Match the reference outfit, cut and colors'],['change','Подобрать другую одежду','Change the outfit']]],
  outfit:['Гардероб', [['shirt','Белая хлопковая рубашка','White cotton shirt',8],['blazer','Тёмно-синий жакет','Tailored navy blazer',9],['knit','Светлый фактурный свитер','Textured oatmeal sweater',10],['denim','Куртка из синего денима','Indigo denim jacket',11]]],
  action:['Что происходит в эту секунду?', [['turn','Обернулся на знакомый голос','Turns toward a familiar voice, gaze just past the camera',12],['pause','Замер перед ответом','Pauses before answering, lips slightly parted',13],['smile','Улыбнулся после звонка','Lowers the phone, a small smile lingering after the call',14],['sleeve','Поправляет рукав','Looks down while adjusting a sleeve with two fingers',15]]]
};
export function portraitKeys(draft) {
  if (!draft.options.subject?.includes('person')) return [];
  const p=draft.portrait || {};
  const keys=['source'];
  if(p.source==='ref') keys.push('face','hairRule','clothesRule');
  if(p.source==='new'||p.source==='ref'&&p.face==='new') keys.push('age');
  if(p.source==='new'||p.source==='ref'&&p.hairRule==='change') keys.push('hair');
  if(p.source==='new'||p.source==='ref') keys.push('hairColor');
  if(p.source==='new'||p.source==='ref'&&p.clothesRule==='change') keys.push('outfit');
  if(draft.options.idea?.includes('moment')) keys.push('action');
  return keys;
}

export const subjectDecisions = {
  object:[
    ['Форма корпуса','body shape','Цилиндрический корпус','Cylindrical body','Прямоугольный корпус','Rectangular body'],
    ['Материал','material','Матовое стекло','Frosted glass','Анодированный алюминий','Anodized aluminum'],
    ['Упаковка','packaging','Картонный футляр','Cardboard sleeve','Без внешней упаковки','No outer packaging'],
    ['Маркировка','label design','Чистая поверхность','Unmarked surface','Рельефный знак без текста','Embossed symbol without text'],
    ['Цвет корпуса','body color','Янтарный корпус','Amber body','Графитовый корпус','Graphite body']],
  food:[
    ['Ингредиенты','ingredients','Свежие ягоды как акцент','Fresh berries as an accent','Свежая зелень как акцент','Fresh herbs as an accent'],
    ['Порция','portion','Одна порция','Single serving','Блюдо для компании','Sharing portion'],
    ['Посуда','tableware','Белая фарфоровая тарелка','White porcelain plate','Каменная чаша','Stoneware bowl'],
    ['Сервировка','plating','Видимый срез','Expose a cut surface','Цельное блюдо','Serve the dish intact']],
  place:[
    ['Планировка','layout','Открытое пространство','Open floor plan','Камерные отдельные зоны','Intimate separated areas'],
    ['Окна','windows','Остекление от пола','Floor-to-ceiling glazing','Узкие высокие окна','Tall narrow windows'],
    ['Мебель','furniture','Низкая мягкая мебель','Low upholstered furniture','Лёгкая деревянная мебель','Lightweight wooden furniture'],
    ['Отделка','finishes','Известковая штукатурка','Limewash finish','Открытый бетон','Exposed concrete']],
  land:[
    ['Рельеф','landforms','Долина между горами','Mountain valley','Пологий берег','Gently sloping shore'],
    ['Сезон','season','Ранняя весна','Early spring','Поздняя осень','Late autumn'],
    ['Погода','weather','Ясное небо','Clear sky','После дождя','Just after rainfall'],
    ['Время суток','time of day','Рассвет','Daybreak','Сумерки','Twilight'],
    ['Точка съёмки','viewpoint','С уровня тропы','Trail-level viewpoint','С обзорной площадки','Elevated lookout']],
  vehicle:[
    ['Модель и поколение','model and generation','Современный городской седан','Modern city sedan','Классическое двухдверное купе','Classic two-door coupe'],
    ['Кузов','bodywork','Заводской кузов','Factory bodywork','Расширенные арки','Flared wheel arches'],
    ['Цвет','paint color','Глубокий графит','Deep graphite paint','Серебристый металлик','Metallic silver paint'],
    ['Диски','wheels','Золотые многоспицевые диски','Gold multi-spoke wheels','Серебристые пятиспицевые диски','Silver five-spoke wheels'],
    ['Цвет дисков','wheel finish','Золотой цвет дисков','Gold wheel finish','Серебристый цвет дисков','Silver wheel finish']],
  form:[
    ['Силуэт','silhouette','Переплетённые кольца','Interlocking rings','Складчатая лента','Folded ribbon'],
    ['Ритм','rhythm','Равномерное повторение','Even repetition','Нарастающий шаг','Progressively increasing spacing'],
    ['Материал','material','Полированный хром','Polished chrome','Полупрозрачная смола','Translucent resin'],
    ['Палитра формы','form palette','Сине-серая гамма','Blue-gray color family','Янтарные оттенки','Amber tones']]
};
export function subjectPlan(model, en=false) {
  const subject=model.options.subject?.[0], rows=subjectDecisions[subject], picks=model.subjectPlans?.[subject];
  if (!rows || !['new','ref'].includes(picks?.source)) return [];
  const ref=picks.source==='ref';
  const lines=[ref?(en?'Use the subject reference as the starting point':'Возьми объект с исходного фото за основу'):(en?'Create an original subject from scratch':'Создай новый объект с нуля')];
  rows.forEach(([ru,english,a,b,c,d],i)=>{
    let value=picks[i] || (ref?'keep':'auto');
    if(subject==='vehicle' && i===4 && !picks[i] && ['a','b'].includes(picks[3])) value=picks[3];
    if(subject==='vehicle' && i===3){
      if(value==='keep'&&ref) lines.push(en?'Retain wheel spoke design':'Сохрани рисунок спиц');
      if(value==='a'||value==='b') lines.push(value==='a'?(en?'Multi-spoke wheels':'Многоспицевые диски'):(en?'Five-spoke wheels':'Пятиспицевые диски'));
      return;
    }
    if(ref&&value==='keep') lines.push(en?'Match the reference for '+english:'Сохрани по исходному фото: '+ru.toLowerCase());
    if(value==='a'||value==='b') lines.push(value==='a'?(en?b:a):(en?d:c));
  });
  return lines;
}
