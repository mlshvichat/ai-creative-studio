import { methodText } from './methods.mjs';

export const shootFrames=[
 ['Ростовой в движении','Full-length walking portrait','Покажи фигуру целиком в середине шага, оставь место по направлению движения','Frame the entire figure mid-stride with room in the direction of travel'],
 ['Поясной у окна','Window portrait','Сними по пояс рядом с окном; сохрани естественные пропорции','Frame from the waist up beside a window; preserve natural proportions'],
 ['Крупный портрет','Tight portrait','Крупно покажи лицо в три четверти, резкость на ближнем глазу','Frame the face tightly in a three-quarter turn, focusing on the near eye'],
 ['Портрет сидя','Seated portrait','Герой сидит на краю табурета, обе стопы имеют естественную опору','Seat the subject on the edge of a stool with both feet naturally grounded'],
 ['Деталь рук','Hand detail','Покажи кисти и край рукава крупно, лицо за пределами кадра','Frame hands and cuff tightly, keeping the face out of frame'],
 ['Через плечо','Over the shoulder','Сними через плечо с мягким разворотом головы','Frame over the shoulder with a gentle head turn']
];

export const shootSettings={
 face:['Лицо и возраст',['Сохранить конкретную внешность и реальный возраст по identity-референсу','Preserve the specific identity and apparent age from the identity reference'],['Создать нового героя и закрепить его по утверждённому опорному кадру','Create a new character and lock the identity to the approved anchor frame']],
 outfit:['Одежда',['Сохранить точный комплект, крой, посадку и цвет по wardrobe-референсу','Preserve the exact outfit, construction, fit and colors from the wardrobe reference'],['Белая рубашка и тёмные брюки во всей серии','White shirt and dark trousers throughout'],['Графитовый жакет и брюки во всей серии','Graphite jacket and trousers throughout']],
 hair:['Волосы',['Сохранить линию роста, причёску и цвет','Preserve hairline, hairstyle and hair color'],['Собранные волосы во всей серии','Wear hair tied back throughout']],
 accessories:['Аксессуары',['Сохранить только видимые аксессуары и их расположение','Retain only visible reference accessories and their placement'],['Без украшений во всей серии','Remove jewelry throughout']],
 key:['Основной свет',['Мягкий источник слева под 45°','Soft key at 45 degrees to camera left'],['Жёсткий свет справа и немного сверху','Hard key from high camera right']],
 fill:['Заполнение теней',['Слабое заполнение белым отражателем','Gentle fill with a white reflector'],['Чёрный флаг со стороны тени','Negative fill on the shadow side']],
 background:['Свет на фоне',['Ровный свет на фоне','Even background illumination'],['Световое пятно за героем','A pool of light behind the subject']],
};

export const frameSettings={
 pose:['Положение корпуса',['По примеру кадра','Follow the frame direction'],['Плечи под углом к камере','Angle shoulders to camera'],['Корпус слегка наклонён вперёд','Lean the torso slightly forward']],
 hands:['Руки и действие',['Естественное положение рук','Relax the hands naturally'],['Поправляет манжету','Adjust a cuff'],['Пальцы касаются края одежды','Lightly touch the edge of the garment']],
 gaze:['Взгляд',['В объектив','Look into the lens'],['Мимо камеры','Look just past camera'],['Вниз','Lower the gaze']]
};

export const qualityAxes={
 identity:['Лицо и возраст','Identity and age','Восстанови индивидуальную геометрию лица: форму глаз и расстояние между ними, нос, губы, линию челюсти, асимметрию, линию роста волос, реальный возраст и фактуру кожи. Не усредняй и не приукрашивай лицо.','Restore the individual facial geometry: eye shape and spacing, nose, lips, jawline, asymmetry, hairline, apparent age and natural skin texture. Do not average or beautify the face.'],
 outfit:['Одежда','Wardrobe','Восстанови точный крой, количество и расположение пуговиц, швы, воротник, манжеты, посадку, материал и цвет по wardrobe-референсу.','Restore the exact construction, button count and placement, seams, collar, cuffs, fit, material and color from the wardrobe reference.'],
 body:['Телосложение','Body proportions','Верни реальные пропорции тела, рост, объём и посадку одежды по body-референсу; не стройни и не меняй возраст.','Restore the real body proportions, height, volume and garment fit from the body reference; do not slim the subject or change age.'],
 hands:['Руки','Hands','Исправь только анатомию кистей и пальцев: естественное число пальцев, суставы, хват и контакт с одеждой или предметом.','Correct only hand and finger anatomy: natural finger count, joints, grip and contact with clothing or props.'],
 pose:['Поза и кадр','Pose and framing','Исправь положение корпуса, опору, направление шага и кадрирование по заданию, не меняя внешность и одежду.','Correct body position, support, stride direction and framing to match the brief without changing identity or wardrobe.'],
 light:['Свет и цвет','Light and color','Исправь только направление, мягкость и контраст света и цветовой баланс; сохрани лицо, одежду, фон и композицию.','Correct only light direction, softness, contrast and color balance; preserve identity, wardrobe, background and composition.'],
 background:['Фон и реквизит','Background and props','Исправь только фон и реквизит. Не добавляй случайные предметы, надписи или новые аксессуары.','Correct only the background and props. Do not add random objects, lettering or new accessories.']
};

export const freshShoot=()=>({
 subject:'Фотосессия по референсу',selected:[0,1,2,3,4],settings:{},frames:{},method:'',generator:'chatgpt',
 identityFile:'',wardrobeFile:'',bodyFile:'',anchorFile:'',file:'',issues:{}
});

const pick=(entry,index,en)=> (entry[Number(index??0)+1]||entry[1])[Number(en)];
const join=(heading,rows)=>rows.filter(Boolean).length?heading+'\n'+rows.filter(Boolean).map(row=>'• '+row).join('\n'):'';
const refName=(s,key)=>s[key]||(key==='identityFile'?s.file:'');
const generatorLine=(generator,en)=>({
 chatgpt:['Используй приложенные изображения как раздельные источники фактов. Не смешивай лицо одного референса с одеждой или телом другого.','Use the attached images as separate factual references. Do not blend the face from one reference with the wardrobe or body from another.'],
 nano:['Сопоставляй каждый референс только с назначенной ролью; утверждённый anchor — главный источник непрерывности серии.','Map each reference only to its assigned role; the approved anchor is the primary source of continuity for the series.'],
 universal:['Соблюдай карту референсов и приоритет неизменяемых признаков.','Follow the reference map and the priority of locked attributes.']
}[generator||'universal'][Number(en)]);

export function shootReadiness(s){
 const identity=refName(s,'identityFile');
 const outfit=refName(s,'wardrobeFile');
 const body=refName(s,'bodyFile');
 const anchor=refName(s,'anchorFile');
 const needsOutfit=Number(s.settings?.outfit||0)===0;
 const needsBody=s.selected.some(id=>[0,3].includes(id));
 return [
  {id:'identity',level:identity?'ok':'error',text:identity?'Есть отдельный identity-референс':'Добавь фото лица: анфас или лёгкие 3/4, без сильного фильтра'},
  {id:'wardrobe',level:!needsOutfit||outfit?'ok':'error',text:!needsOutfit?'Одежда создаётся по выбранному описанию':outfit?'Есть отдельный wardrobe-референс':'Для точного сохранения одежды добавь ростовое фото комплекта'},
  {id:'body',level:!needsBody||body?'ok':'warn',text:!needsBody?'Телосложение не критично для выбранных планов':body?'Есть body-референс для ростовых кадров':'Ростовой или сидячий кадр без body-референса может изменить пропорции'},
  {id:'anchor',level:anchor?'ok':'warn',text:anchor?'Есть утверждённый опорный кадр':'Сначала создай и утверди опорный кадр — он уменьшит дрейф лица и одежды в серии'}
 ];
}

function referenceMap(s,en){
 const rows=[];
 const identity=refName(s,'identityFile');
 const outfit=refName(s,'wardrobeFile');
 const body=refName(s,'bodyFile');
 const anchor=refName(s,'anchorFile');
 if(identity)rows.push((en?'IDENTITY · ':'ЛИЦО · ')+identity+(en?' — facial geometry, age, hairline and skin detail only':' — только геометрия лица, возраст, линия волос и фактура кожи'));
 if(outfit)rows.push((en?'WARDROBE · ':'ОДЕЖДА · ')+outfit+(en?' — garment construction, fit, material and color only':' — только крой, посадка, материал и цвет одежды'));
 if(body)rows.push((en?'BODY · ':'ТЕЛОСЛОЖЕНИЕ · ')+body+(en?' — height, build and body proportions only':' — только рост, комплекция и пропорции тела'));
 if(anchor)rows.push((en?'APPROVED ANCHOR · ':'УТВЕРЖДЁННЫЙ ANCHOR · ')+anchor+(en?' — primary continuity reference for identity, wardrobe and finished look':' — главный источник непрерывности лица, одежды и готового визуального решения'));
 if(!rows.length)rows.push(en?'Attach the original reference images before generation':'Перед генерацией приложи исходные референсы');
 return rows;
}

function locks(s,en){
 const strict=en?'Keep facial landmarks, asymmetry, apparent age and body proportions stable. Do not beautify, average, slim, rejuvenate or redesign the subject.':'Зафиксируй черты, естественную асимметрию, реальный возраст и пропорции тела. Не приукрашивай, не усредняй, не стройни, не омолаживай и не передизайнивай героя.';
 const unknown=en?'If an assigned reference does not show a required detail, do not invent it. Request the missing reference before generation.':'Если назначенный референс не показывает нужную деталь, не додумывай её. Сначала запроси недостающий референс.';
 return [pick(shootSettings.face,s.settings?.face,en),pick(shootSettings.outfit,s.settings?.outfit,en),pick(shootSettings.hair,s.settings?.hair,en),pick(shootSettings.accessories,s.settings?.accessories,en),strict,unknown];
}

export function anchorPrompt(s,lang='ru'){
 const en=lang==='en';
 const light=[pick(shootSettings.key,s.settings?.key,en),pick(shootSettings.fill,s.settings?.fill,en),pick(shootSettings.background,s.settings?.background,en)];
 return [
  en?'Create the identity anchor for a consistent portrait series.':'Создай опорный кадр личности для единой портретной серии.',
  join(en?'REFERENCE MAP:':'КАРТА РЕФЕРЕНСОВ:',referenceMap(s,en)),
  join(en?'LOCKED ATTRIBUTES:':'НЕИЗМЕНЯЕМО:',locks(s,en)),
  join(en?'ANCHOR FRAME:':'ОПОРНЫЙ КАДР:',[
   en?'Waist-up portrait, calm neutral posture, shoulders slightly angled, direct gaze, both hands outside the crop':'Поясной портрет, спокойная нейтральная поза, плечи слегка под углом, взгляд в объектив, обе руки за пределами кадра',
   en?'Eye-level camera, 85 mm full-frame equivalent, natural perspective, face large enough for comparison':'Камера на уровне глаз, 85 мм в полнокадровом эквиваленте, естественная перспектива, лицо достаточно крупное для сравнения',
   ...light,
   en?'No expressive action, motion blur, props, text, logo or beauty retouching':'Без активного действия, смаза, реквизита, текста, логотипов и бьюти-ретуши'
  ]),
  generatorLine(s.generator,en),
  join(en?'ACCEPTANCE TEST:':'ПРИЁМКА:',[
   en?'The face must be recognizably the same person at first glance and side-by-side comparison':'Лицо должно узнаваться как тот же человек с первого взгляда и при сравнении рядом',
   en?'Age, hairstyle, outfit construction and body proportions match their assigned references':'Возраст, причёска, конструкция одежды и пропорции совпадают с назначенными референсами',
   en?'If identity is not reliable, do not proceed to the remaining series':'Если сходство не подтверждено, не переходи к остальным кадрам серии'
  ])
 ].filter(Boolean).join('\n\n');
}

export function shootPrompts(s,lang='ru'){
 const en=lang==='en';
 const sharedLight=[pick(shootSettings.key,s.settings?.key,en),pick(shootSettings.fill,s.settings?.fill,en),pick(shootSettings.background,s.settings?.background,en)];
 return s.selected.map(id=>{
   const frame=shootFrames[id], prefs=s.frames?.[id]||{};
   const details=Object.entries(frameSettings).filter(([key])=>id!==4||key==='hands').map(([key,entry])=>pick(entry,prefs[key],en));
   const allowed=[frame[2+Number(en)],...details,en?'Only pose, framing and gaze may differ from the approved anchor':'От утверждённого anchor могут отличаться только поза, кадрирование и взгляд'];
   const checks=[
    en?'Same recognizable person, apparent age, hairline and facial asymmetry as the identity reference and approved anchor':'Тот же узнаваемый человек, возраст, линия волос и асимметрия лица, что на identity-референсе и утверждённом anchor',
    en?'Same garment construction, button count, seams, fit, material, colors and accessories across the series':'Одинаковые крой, число пуговиц, швы, посадка, материал, цвета и аксессуары во всей серии',
    id===0||id===3?(en?'Natural body proportions, grounded feet and physically plausible balance':'Естественные пропорции, опора стоп и физически правдоподобный баланс'):(en?'Natural anatomy and perspective for the selected framing':'Естественная анатомия и перспектива для выбранного плана'),
    en?'No extra fingers, duplicated accessories, random props, lettering, logos or watermarks':'Без лишних пальцев, дублирующихся аксессуаров, случайного реквизита, надписей, логотипов и водяных знаков'
   ];
   const text=[
    en?'Create one frame from an already defined portrait series.':'Создай один кадр из уже определённой портретной серии.',
    join(en?'REFERENCE MAP:':'КАРТА РЕФЕРЕНСОВ:',referenceMap(s,en)),
    join(en?'LOCKED ATTRIBUTES — HIGHER PRIORITY THAN STYLE:':'НЕИЗМЕНЯЕМО — ВЫШЕ ПО ПРИОРИТЕТУ, ЧЕМ СТИЛЬ:',locks(s,en)),
    join(en?'ALLOWED CHANGES FOR THIS FRAME:':'РАЗРЕШЕНО ИЗМЕНИТЬ В ЭТОМ КАДРЕ:',allowed),
    join(en?'LIGHTING CONTINUITY:':'ЕДИНЫЙ СВЕТ СЕРИИ:',sharedLight),
    methodText(s.method,'shoot',lang),
    generatorLine(s.generator,en),
    join(en?'ACCEPTANCE TEST BEFORE DELIVERY:':'ПРОВЕРКА ПЕРЕД ВЫДАЧЕЙ:',checks)
   ].filter(Boolean).join('\n\n');
   return {id,title:frame[Number(en)],text};
 });
}

export function repairPrompt(s,id,lang='ru'){
 const en=lang==='en';
 const failed=s.issues?.[id]||[];
 if(!failed.length)return '';
 const accepted=Object.keys(qualityAxes).filter(key=>!failed.includes(key));
 const badTitle=shootFrames[id]?.[Number(en)]||'';
 const attach=[en?'the latest generated result to repair':'последний сгенерированный результат для исправления',...referenceMap(s,en)];
 return [
  en?'Locally correct the latest generated image. Do not recreate the whole scene and do not propose a new interpretation.':'Локально исправь последний сгенерированный кадр. Не пересоздавай сцену целиком и не предлагай новую интерпретацию.',
  (en?'FRAME: ':'КАДР: ')+badTitle,
  join(en?'ATTACH:':'ПРИЛОЖИ:',attach),
  join(en?'CORRECT ONLY:':'ИСПРАВЬ ТОЛЬКО:',failed.map(key=>qualityAxes[key]?.[2+Number(en)])),
  join(en?'LOCK EVERYTHING ALREADY ACCEPTED:':'ЗАФИКСИРУЙ ВСЁ УЖЕ ПРИНЯТОЕ:',accepted.map(key=>qualityAxes[key]?.[Number(en)])),
  en?'Preserve the existing crop, camera position, background geometry, color grade and all pixels outside the necessary correction area as closely as possible.':'Максимально сохрани существующие кадрирование, положение камеры, геометрию фона, цветокоррекцию и все пиксели вне необходимой области исправления.',
  en?'Return one corrected image only. No text, explanations, logos or watermarks.':'Верни только один исправленный кадр. Без текста, пояснений, логотипов и водяных знаков.'
 ].filter(Boolean).join('\n\n');
}
