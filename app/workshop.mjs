export const editAreas={
  background:['Измени только фон; сохрани контур объекта, полупрозрачные края и контактную тень','Change only the background; preserve the subject outline, translucent edges and contact shadow'],
  clothing:['Ограничь правку тканью одежды. Сохрани лицо, волосы, открытые участки кожи и положение рук','Confine the edit to the garment. Preserve the face, hair, exposed skin and hand placement'],
  surface:['Обрабатывай только поверхность объекта. Сохрани его силуэт, стыки деталей и фон','Modify only the object surface. Retain its silhouette, seams and background']
};
export const sizes={
  detail:['Крупная деталь','Заполни кадр одной характерной деталью. Оставь видимой часть соседней формы для масштаба','Fill the frame with a distinguishing detail and retain adjacent form for scale'],
  medium:['Средний план','Покажи главный объект вместе с ближайшим окружением; отдели его по тону','Show the subject with its immediate surroundings and separate it through tonal contrast'],
  establishing:['Общий план','Покажи расположение объекта в среде и дай зрителю ориентир масштаба','Establish the subject within its environment and include a cue for scale']
};
export function timedBeats(text,duration){
  const scenes=String(text||'').split('\n').map(x=>x.trim()).filter(Boolean);
  const time=i=>Number((i*Number(duration)/scenes.length).toFixed(2));
  return scenes.map((scene,i)=>time(i)+'–'+time(i+1)+' s · '+scene);
}
export const exercises=[
 ['soft','Нужна плавная тень на щеке. Какой источник выбрать?',['Большой рассеянный','Маленький направленный'],0,'При прочих равных больший видимый размер источника смягчает границу тени.'],
 ['mask','Нужно изменить цвет куртки и сохранить лицо. Как задать область?',['Перестроить весь кадр','Ограничить правку тканью'],1,'Область ткани задаёт границы изменения. Отдельно закрепи лицо, руки и фон.'],
 ['focus','Главный предмет должен выделяться на размытом фоне. Какую диафрагму попробовать при той же дистанции?',['f/1.8','f/8'],0,'Открытая диафрагма уменьшает глубину резкости при прочих равных.'],
 ['motion','Есть готовое фото. Что уточнить для его анимации?',['Заново придумать героя','Движение и положение в конце'],1,'Исходник уже задаёт героя и композицию. Опиши наблюдаемое движение и финал.']
];
