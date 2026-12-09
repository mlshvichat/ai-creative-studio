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
