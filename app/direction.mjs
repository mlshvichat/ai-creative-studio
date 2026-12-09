export const profiles = {
  portrait:{
    label:'Портрет', en:'Portrait', image:'person', match:/портрет|portrait/i,
    identity:['Передай характер через взгляд, положение головы и небольшую асимметрию мимики','Express character through gaze, head position and subtle facial asymmetry'],
    craft:['Выдели глаза тональным контрастом. Сохрани переходы тона на скулах, естественную фактуру кожи и отдельные пряди вдоль контура лица','Draw attention to the eyes through local contrast. Retain tonal transitions across the cheekbones, natural skin texture and individual strands along the face']
  },
  food:{
    label:'Еда', en:'Food', image:'food', match:/блюдо|гастроном|plated dish/i,
    identity:['Покажи главный ингредиент и характер его приготовления. Сделай различимыми фактуры на срезе и поверхности','Show the main ingredient and how it was prepared. Distinguish the texture of its surface from the texture of its cut edge'],
    craft:['Расположи гарнир так, чтобы он открывал главный ингредиент. Распредели блики по фактуре: влажные участки ловят свет, сухие сохраняют матовый рельеф','Arrange the garnish to reveal the main ingredient. Place highlights on moist surfaces and retain matte relief on dry ones']
  },
  landscape:{
    label:'Пейзаж', en:'Landscape', image:'land', match:/пейзаж|landscape/i,
    identity:['Дай зрителю ориентир масштаба в самой местности. Сохрани характерный силуэт рельефа','Establish scale with a feature of the terrain itself. Preserve the distinctive outline of the land'],
    craft:['Раздели планы перекрытиями и разницей локального контраста. Ослабь мелкие детали по мере удаления, сохрани читаемую границу горизонта','Separate depth planes through overlap and differences in local contrast. Reduce fine detail with distance and keep the horizon legible']
  },
  automotive:{
    label:'Автомобиль', en:'Automotive', image:'automotive',
    match:/автомобил|автосалон|седан|кроссовер|рено|renault|dealership|sedan|automotive|vehicle/i,
    identity:['Сохрани пропорции, оптику и конструктивные признаки выбранной модели. Выполни перечисленные в брифе изменения, остальные заводские детали оставь узнаваемыми','Retain the proportions, lamps and distinguishing construction details of the chosen model. Apply the modifications in the brief while retaining the other production details'],
    craft:['Покажи изгибы панелей по форме отражений. Согласуй перспективу дисков с плоскостью колёс и покажи контакт шин с покрытием','Use reflections to reveal panel curvature. Align rim ellipses with the wheel planes and ground the tires with contact shadows']
  },
  product:{
    label:'Предмет',en:'Still life',image:'ruby',match:/флакон|парфюм|упаковк|смартфон|iphone|perfume|bottle|packaging|smartphone/i,
    identity:['Сохрани отличительные детали модели, реальные пропорции корпуса и соединения материалов','Retain the model’s distinguishing features, real housing proportions and material junctions'],
    craft:['Раздели соседние поверхности характером блика: узкий штрих на полированной кромке, широкий переход на матовой плоскости. Оставь видимыми детали в самых светлых участках','Differentiate adjacent finishes through highlight width: narrow on polished edges, broad across matte planes. Retain detail in the brightest areas']
  },
  interior:{
    label:'Интерьер',en:'Interiors',image:'editorial',match:/интерьер|гостин|спальн|interior|living room|bedroom/i,
    identity:['Сохрани масштаб мебели относительно проёмов и толщину несущих элементов','Keep furniture to scale relative to openings and maintain credible structural thickness'],
    craft:['Свяжи свет на ближнем и дальнем планах с положением источников. Покажи переходы между материалами и контактные тени в местах примыкания','Relate foreground and background illumination to the positions of light sources. Describe material transitions and contact shadows at junctions']
  },
  abstract:{
    label:'Абстракция',en:'Abstract',image:'render',match:/абстрак|abstract|скульптур|sculptur/i,
    identity:['Выстрой иерархию формы: один силуэт задаёт композицию, вторичные элементы направляют взгляд к нему','Build a hierarchy of shapes: one silhouette anchors the composition, secondary forms lead the eye back to it'],
    craft:['Разведи перекрывающиеся контуры по тону. Проверь, что ключевая форма читается и в уменьшенной версии кадра','Separate overlapping contours through tonal contrast. Keep the key form legible at thumbnail size']
  }
};

export function directionFor(draft) {
  if(draft.direction==='manual') return null;
  if(Object.hasOwn(profiles,draft.direction)) return draft.direction;
  const subject=[draft.brief,draft.briefEn].filter(Boolean).join(' ');
  const category = draft.options?.subject?.[0];
  const categories = {person:'portrait',food:'food',object:'product',place:'interior',land:'landscape',form:'abstract',vehicle:'automotive'};
  return categories[category] || Object.keys(profiles).find(key=>profiles[key].match.test(subject)) || null;
}

export const deliverables = {
  hero:{label:'Ключевой кадр',en:'Hero visual',ruText:'Собери главный визуал кампании: при первом взгляде должен читаться объект, при втором — его отличительная деталь. Расположи вторичные элементы так, чтобы они поддерживали эту последовательность',enText:'Compose the campaign hero visual for two reads: first the subject, then its distinguishing detail. Arrange supporting elements to reinforce that sequence'},
  catalog:{label:'Карточка товара',en:'Product listing',ruText:'Подготовь изображение для карточки товара. Сохрани узнаваемость варианта и читаемость основных характеристик в размере миниатюры. Оставь запас по краям для кадрирования площадкой',enText:'Prepare a product listing image. Make the exact variant and its primary features legible at thumbnail size. Allow edge clearance for platform cropping'},
  detail:{label:'Деталь',en:'Detail study',ruText:'Построй кадр вокруг отличительной детали из брифа. Сохрани достаточно прилегающей формы, чтобы зритель понимал, где она находится и как соединяется с объектом',enText:'Build the frame around the distinguishing detail in the brief. Retain enough adjacent form to show where the detail belongs and how it joins the subject'}
};
