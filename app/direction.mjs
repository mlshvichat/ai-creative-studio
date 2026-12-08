export const profiles = {
  automotive:{
    label:'Автомобиль', en:'Automotive', image:'automotive',
    match:/автомобил|автосалон|седан|кроссовер|рено|renault|dealership|sedan|automotive|vehicle/i,
    identity:['Сохрани кузов, оптику и пропорции указанного поколения. Выполни перечисленные в брифе изменения, остальные заводские детали оставь узнаваемыми','Match the bodywork, lamps and proportions of the specified generation. Apply the modifications in the brief while retaining the other production details'],
    craft:['Проведи отражение вдоль плечевой линии кузова так, чтобы читались изгиб панели и стыки дверей. Согласуй перспективу дисков с плоскостью колёс и покажи контакт шин с покрытием','Let a reflection trace the shoulder line and reveal the panel curvature and door seams. Align rim ellipses with the wheel planes and ground the tires with contact shadows']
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
  return Object.keys(profiles).find(key=>profiles[key].match.test(subject)) || null;
}

export const deliverables = {
  hero:{label:'Ключевой кадр',en:'Hero visual',ruText:'Собери главный визуал кампании: при первом взгляде должен читаться объект, при втором — его отличительная деталь. Расположи вторичные элементы так, чтобы они поддерживали эту последовательность',enText:'Compose the campaign hero visual for two reads: first the subject, then its distinguishing detail. Arrange supporting elements to reinforce that sequence'},
  catalog:{label:'Карточка товара',en:'Product listing',ruText:'Подготовь изображение для карточки товара. Сохрани узнаваемость варианта и читаемость основных характеристик в размере миниатюры. Оставь запас по краям для кадрирования площадкой',enText:'Prepare a product listing image. Make the exact variant and its primary features legible at thumbnail size. Allow edge clearance for platform cropping'},
  detail:{label:'Деталь',en:'Detail study',ruText:'Построй кадр вокруг отличительной детали из брифа. Сохрани достаточно прилегающей формы, чтобы зритель понимал, где она находится и как соединяется с объектом',enText:'Build the frame around the distinguishing detail in the brief. Retain enough adjacent form to show where the detail belongs and how it joins the subject'}
};
