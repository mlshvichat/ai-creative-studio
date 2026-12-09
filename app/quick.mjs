import {newDraft} from './engine.mjs';

export const subjects = {
  food:[['Лимонный тарт','Lemon tart with fresh citrus zest'],['Чашка эспрессо','A porcelain cup of espresso'],['Свежие ягоды','Fresh mixed berries']],
  person:[['Портрет музыканта','Portrait of a musician'],['Танцовщица','A dancer'],['Портрет дизайнера','Portrait of a designer']],
  object:[['Флакон парфюма','Perfume bottle'],['Наручные часы','Wristwatch'],['Керамическая ваза','Ceramic vase']],
  place:[['Гостиная','Living room'],['Мастерская','Artist studio'],['Зал кофейни','Coffee shop interior']],
  land:[['Горное озеро','Mountain lake'],['Лесная тропа','Forest path'],['Песчаные дюны','Sand dunes']],
  form:[['Стеклянная спираль','Glass spiral'],['Хромированная лента','Chrome ribbon'],['Парящие сферы','Floating spheres']],
  vehicle:[['Городской седан','City sedan'],['Мотоцикл','Motorcycle'],['Спортивное купе','Sports coupe']]
};
export const treatments = {
  natural:['Естественная','editorial','soft','thirds','50'],
  graphic:['Графичная','minimal','hard','center','50'],
  cinema:['Кинематографичная','cinema','rim','negative','85']
};
export const goals={
  ad:['Реклама','Рекламный постер: один главный акцент, объект легко считывается в ленте','Advertising poster with a single focal point and a subject legible at feed size','hero'],
  story:['Журнальная история','Журнальный кадр, передающий контекст и характер объекта','Editorial image revealing the context and character of the subject','moment'],
  cover:['Обложка','Обложка с чистой зоной для будущего заголовка','Cover image with a clean area for a future headline','atmosphere']
};
export function quickDraft(subject,index,goal,treatment,wishes={}) {
  const item=subjects[subject]?.[index],purpose=goals[goal],look=treatments[treatment];
  if (!item || !purpose || !look) return null;
  const d=newDraft();
  [d.brief,d.briefEn]=item;
  d.concept=purpose[1];d.conceptEn=purpose[2];
  d.options={subject:[subject],idea:[purpose[3]],style:[look[1]],light:[look[2]],composition:[goal==='cover'?'negative':look[3]],lens:[look[4]],format:['portrait']};
  for(const key of ['light','camera','mood','format','limits']) {
    if (wishes[key]) d.options[key]=[wishes[key]];
  }
  if (wishes.subject?.trim()) {
    d.brief=wishes.subject.trim();
    d.briefEn='';
  }
  d.clientWish=wishes.note?.trim() || '';
  return d;
}

export const scenarios = [
 ['profile','Портрет для профиля','person','Дизайнер в белой рубашке у окна, мягкая улыбка','Designer in a white cotton shirt by a window, subtle smile','soft','square','center'],
 ['cover','Обложка журнала','person','Музыкант в бордовом костюме в тёмной студии, пауза перед выходом на сцену','Musician in a burgundy suit in a dark studio, a pause before taking the stage','rim','portrait','negative'],
 ['listing','Карточка товара','object','Янтарный флакон с матовой чёрной крышкой на светлом бесшовном фоне','Amber glass bottle with matte black cap on a pale seamless backdrop','soft','square','center'],
 ['renovation','Интерьер после ремонта','place','Солнечная гостиная, дубовый пол, известковая штукатурка, льняной диван','Sunlit living room, oak floor, limewashed walls, linen sofa','soft','wide','thirds'],
 ['menu','Блюдо для меню','food','Тарт с инжиром на белом фарфоре, один ломтик отделён, видна корочка','Fig tart on white porcelain, one slice separated to reveal its crust','hard','portrait','thirds'],
 ['dealer','Реклама автомобиля','vehicle','Серебристый Renault Symbol 2006 года на золотых дисках, пустая площадка вечером','Silver 2006 Renault Symbol on gold wheels on an empty forecourt at dusk','rim','wide','thirds']
];
export function scenarioDraft(id){
  const row=scenarios.find(item=>item[0]===id);
  if(!row) return null;
  const [, ,topic,brief,briefEn,light,format,composition]=row;
  return {...newDraft(),brief,briefEn,options:{subject:[topic],style:['editorial'],light:[light],format:[format],composition:[composition],limits:['noType']}};
}

export const galleryPrompts={
  "profile": "Create an image.\n\nBrief:\n• Portrait of a person with a natural expression and distinctive facial features.\n• Designer in a white cotton shirt by a window, subtle smile.\n\nSubject fidelity:\n• Express character through gaze, head position and subtle facial asymmetry.\n\nVisual direction:\n• Editorial styling with tactile surfaces.\n\nFraming and optics:\n• Place the subject on the center axis.\n\nLight and color:\n• Large diffused side key with soft shadows.\n\nExecution:\n• Draw attention to the eyes through local contrast. Retain tonal transitions across the cheekbones, natural skin texture and individual strands along the face.\n\nEffect and delivery:\n• Aspect ratio 1:1.\n\nConstraints:\n• Omit lettering, captions and watermarks.",
  "cover": "Create an image.\n\nBrief:\n• Portrait of a person with a natural expression and distinctive facial features.\n• Musician in a burgundy suit in a dark studio, a pause before taking the stage.\n\nSubject fidelity:\n• Express character through gaze, head position and subtle facial asymmetry.\n\nVisual direction:\n• Editorial styling with tactile surfaces.\n\nFraming and optics:\n• Frame the subject on the left and keep the right side quiet for a headline.\n\nLight and color:\n• Rim light defines the silhouette while soft fill retains detail.\n\nExecution:\n• Draw attention to the eyes through local contrast. Retain tonal transitions across the cheekbones, natural skin texture and individual strands along the face.\n\nEffect and delivery:\n• Aspect ratio 4:5, vertical composition.\n\nConstraints:\n• Omit lettering, captions and watermarks.",
  "listing": "Create an image.\n\nBrief:\n• A physical object with a distinctive silhouette, credible shape and material.\n• Amber glass bottle with matte black cap on a pale seamless backdrop.\n\nSubject fidelity:\n• Retain the model’s distinguishing features, real housing proportions and material junctions.\n\nVisual direction:\n• Editorial styling with tactile surfaces.\n\nFraming and optics:\n• Place the subject on the center axis.\n\nLight and color:\n• Large diffused side key with soft shadows.\n\nExecution:\n• Differentiate adjacent finishes through highlight width: narrow on polished edges, broad across matte planes. Retain detail in the brightest areas.\n\nEffect and delivery:\n• Aspect ratio 1:1.\n\nConstraints:\n• Omit lettering, captions and watermarks.",
  "renovation": "Create an image.\n\nBrief:\n• Interior with coherent perspective, furnishings and a clear sense of scale.\n• Sunlit living room, oak floor, limewashed walls, linen sofa.\n\nSubject fidelity:\n• Keep furniture to scale relative to openings and maintain credible structural thickness.\n\nVisual direction:\n• Editorial styling with tactile surfaces.\n\nFraming and optics:\n• Place the focal point near a rule-of-thirds intersection.\n\nLight and color:\n• Large diffused side key with soft shadows.\n\nExecution:\n• Relate foreground and background illumination to the positions of light sources. Describe material transitions and contact shadows at junctions.\n\nEffect and delivery:\n• Aspect ratio 16:9, horizontal composition.\n\nConstraints:\n• Omit lettering, captions and watermarks.",
  "menu": "Create an image.\n\nBrief:\n• Freshly prepared dish with emphasis on ingredient texture and plating.\n• Fig tart on white porcelain, one slice separated to reveal its crust.\n\nSubject fidelity:\n• Show the main ingredient and how it was prepared. Distinguish the texture of its surface from the texture of its cut edge.\n\nVisual direction:\n• Editorial styling with tactile surfaces.\n\nFraming and optics:\n• Place the focal point near a rule-of-thirds intersection.\n\nLight and color:\n• Small directional light creates sharply defined shadows.\n\nExecution:\n• Arrange the garnish to reveal the main ingredient. Place highlights on moist surfaces and retain matte relief on dry ones.\n\nEffect and delivery:\n• Aspect ratio 4:5, vertical composition.\n\nConstraints:\n• Omit lettering, captions and watermarks.",
  "dealer": "Create an image.\n\nBrief:\n• Vehicle with physically credible geometry and construction.\n• Silver 2006 Renault Symbol on gold wheels on an empty forecourt at dusk.\n\nSubject fidelity:\n• Retain the proportions, lamps and distinguishing construction details of the chosen model. Apply the modifications in the brief while retaining the other production details.\n\nVisual direction:\n• Editorial styling with tactile surfaces.\n\nFraming and optics:\n• Place the focal point near a rule-of-thirds intersection.\n\nLight and color:\n• Rim light defines the silhouette while soft fill retains detail.\n\nExecution:\n• Use reflections to reveal panel curvature. Align rim ellipses with the wheel planes and ground the tires with contact shadows.\n\nEffect and delivery:\n• Aspect ratio 16:9, horizontal composition.\n\nConstraints:\n• Omit lettering, captions and watermarks."
};
