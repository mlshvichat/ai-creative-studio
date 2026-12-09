import { methodText } from './methods.mjs';
export const shootFrames=[
 ['Ростовой в движении','Full-length walking portrait','Покажи фигуру целиком в середине шага, оставь место по направлению движения','Frame the entire figure mid-stride with room in the direction of travel'],
 ['Поясной у окна','Window portrait','Сними по пояс рядом с окном; сохрани естественные пропорции','Frame from the waist up beside a window; preserve natural proportions'],
 ['Крупный портрет','Tight portrait','Крупно покажи лицо в три четверти, резкость на ближнем глазу','Frame the face tightly in a three-quarter turn, focusing on the near eye'],
 ['Портрет сидя','Seated portrait','Герой сидит на краю табурета, стопы имеют опору','Seat the subject on the edge of a stool, feet grounded'],
 ['Деталь рук','Hand detail','Покажи кисти и край рукава крупно, лицо за пределами кадра','Frame hands and cuff tightly, keeping the face out of frame'],
 ['Через плечо','Over the shoulder','Сними через плечо с мягким разворотом головы','Frame over the shoulder with a gentle head turn']
];
export const shootSettings={
 face:['Лицо и возраст',['Сохранить черты и возраст с фото','Match facial identity and apparent age to the photo'],['Новый герой по утверждённому первому кадру','Create a new character; match subsequent images to the approved first shot']],
 outfit:['Одежда',['Сохранить одежду, крой и цвет с фото','Match the reference outfit, cut and colors'],['Белая рубашка и тёмные брюки во всей серии','White shirt and dark trousers throughout'],['Графитовый жакет и брюки во всей серии','Graphite jacket and trousers throughout']],
 hair:['Волосы',['Сохранить причёску и цвет','Match hairstyle and hair color'],['Собранные волосы во всей серии','Wear hair tied back throughout']],
 accessories:['Аксессуары',['Сохранить видимые аксессуары','Retain visible reference accessories'],['Без украшений во всей серии','Remove jewelry throughout']],
 key:['Основной свет',['Мягкий источник слева под 45°','Soft key at 45 degrees to camera left'],['Жёсткий свет справа и немного сверху','Hard key from high camera right']],
 fill:['Заполнение теней',['Слабое заполнение белым отражателем','Gentle fill with a white reflector'],['Чёрный флаг со стороны тени','Negative fill on the shadow side']],
 background:['Свет на фоне',['Ровный свет на фоне','Even background illumination'],['Световое пятно за героем','A pool of light behind the subject']],
};
export const frameSettings={
 pose:['Положение корпуса',['По примеру кадра','Follow the frame direction'],['Плечи под углом к камере','Angle shoulders to camera'],['Корпус слегка наклонён вперёд','Lean the torso slightly forward']],
 hands:['Руки и действие',['Естественное положение рук','Relax the hands naturally'],['Поправляет манжету','Adjust a cuff'],['Пальцы касаются края одежды','Lightly touch the edge of the garment']],
 gaze:['Взгляд',['В объектив','Look into the lens'],['Мимо камеры','Look just past camera'],['Вниз','Lower the gaze']]
};
export const freshShoot=()=>({subject:'Фотосессия по референсу',selected:[0,1,2,3,4],settings:{},frames:{},file:''});
export function shootPrompts(s,lang='ru'){
 const en=lang==='en';
 const instruction=(entry,index)=> (entry[Number(index??0)+1]||entry[1])[Number(en)];
 const shared=Object.entries(shootSettings).map(([key,entry])=>instruction(entry,s.settings[key])).join('. ');
 return s.selected.map(id=>{
   const frame=shootFrames[id], prefs=s.frames[id]||{};
   const details=Object.entries(frameSettings).filter(([key])=>id!==4||key==='hands').map(([key,entry])=>instruction(entry,prefs[key]));
   return {id,title:frame[Number(en)],text:[en?'Create a single photograph in a consistent portrait session.':'Создай одну фотографию из единой портретной серии.',(en?'Reference: ':'Референс: ')+(s.file||(en?'attached original photo':'приложенное исходное фото')),shared+'.',methodText(s.method,'shoot',lang),frame[2+Number(en)]+'.',details.join('. ')+'.'].filter(Boolean).join('\n')};
 });
}
