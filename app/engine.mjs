import { methodText } from './methods.mjs';
import { editAreas, sizes } from './workshop.mjs';
import { directionFor, profiles, deliverables } from './direction.mjs';
import { allGroups, creator, editor, portraitFields, portraitKeys, subjectPlan } from './catalog.mjs';

export const newDraft = () => ({ brief:'', briefEn:'', concept:'', conceptEn:'', exclusions:'', exclusionsEn:'', references:[], options:{} });
const findGroup = id => allGroups.find(group => group.id === id);
const values = (draft, id) => draft.options[id] || [];
const selected = (draft, id) => {
  const group = findGroup(id);
  return group.options.filter(option => values(draft,id).includes(option.id));
};
const conflictRules = [
  { first:['changes','reframe'], second:['protect','frame'], reason:'Новое кадрирование несовместимо с сохранением исходного кадра.' },
  ...['background','reframe'].map(operation => ({
    first:['changes',operation], second:['depth','spot'], reason:'Для этой правки выбери умеренное или глубокое редактирование.'
  }))
];

export function conflict(draft, group, option) {
  if (values(draft,group).includes(option)) return '';
  for (const {first,second,reason} of conflictRules) {
    if (first[0] === group && first[1] === option && values(draft,second[0]).includes(second[1])) return reason;
    if (second[0] === group && second[1] === option && values(draft,first[0]).includes(first[1])) return reason;
  }
  return '';
}

export function selectOption(draft, group, option) {
  const definition = findGroup(group);
  if (!definition?.options.some(item => item.id === option) || conflict(draft,group,option)) return false;
  if (group==='subject') delete draft.direction;
  const previous = values(draft,group);
  if (previous.includes(option)) draft.options[group] = previous.filter(item => item !== option);
  else draft.options[group] = definition.multiple ? [...previous,option] : [option];
  return true;
}

const tidy = text => String(text ?? '').trim().replace(/\s+/g,' ').replace(/[.;]+$/,'');
const unique = text => [...new Map(text.filter(Boolean).map(line => [line.toLowerCase(),line])).values()];
const titles = {
  ru:{create:'Создай изображение',edit:'Отредактируй исходное изображение',brief:'Задача',concept:'Художественная концепция',style:'Визуальное направление',camera:'Кадр и оптика',light:'Свет и цвет',scene:'Среда и материалы',finish:'Эффект и формат',change:'Правки',preserve:'Сохранить',reference:'Работа с референсом',avoid:'Ограничения'},
  en:{create:'Create an image',edit:'Edit the source image',brief:'Brief',concept:'Art direction',style:'Visual direction',camera:'Framing and optics',light:'Light and color',scene:'Setting and materials',finish:'Effect and delivery',change:'Edits',preserve:'Preserve',reference:'Reference guidance',avoid:'Constraints'}
};

export function buildPrompt(mode, draft, lang = 'ru') {
  const en = lang === 'en';
  const heading = titles[lang] || titles.ru;
  const field = key => tidy((en && draft[key+'En']) || draft[key]);
  const portrait = mode==='creator' && values(draft,'subject').includes('person');
  const portraitCues={
    'aperture/open':['Диафрагма f/1.8: ближний к камере глаз в резкости, дальний план мягко размыт','At f/1.8 keep the near eye sharp and let the background fall out of focus'],
    'light/hard':['Поставь небольшой источник слева и выше уровня глаз: чёткая тень ложится на щёку, в глазу остаётся блик','Place a small light above eye level to camera left, casting a defined shadow across the cheek while retaining a catchlight'],
    'composition/negative':['Размести героя в левой половине кадра, справа оставь спокойное поле под заголовок','Frame the subject on the left and keep the right side quiet for a headline'],
    'format/story':['Вертикаль 9:16: оставь глаза и важный жест вне верхней и нижней зон интерфейса','Frame vertically at 9:16, keeping the eyes and key gesture clear of top and bottom overlays']
  };
  const prompts = (...groups) => groups.flatMap(id => selected(draft,id).map(option=>
    (portrait && portraitCues[id+'/'+option.id]?.[Number(en)]) || option[en?'promptEn':'promptRu']));
  const result = [];
  const used = new Set();
  const add = (label, list) => {
    const lines = unique(list.map(tidy)).filter(line => {
      const key = line.toLowerCase();
      if (used.has(key)) return false;
      used.add(key);
      return true;
    });
    if (lines.length) result.push(label + ':\n' + lines.map(line => '• '+line+'.').join('\n'));
  };
  const available = mode === 'editor' ? editor : creator;
  const hasText = ['brief','concept','exclusions'].some(field);
  const hasOptions = [...available, ...allGroups.filter(group => ['lens','aperture'].includes(group.id))].some(group => values(draft,group.id).length);
  if (!(mode==='editor' && editAreas[draft.editArea]) && !(mode==='creator' && (methodText(draft.method,'creator',lang)||sizes[draft.shotSize]||draft.boardPalette?.length)) && !(mode==='editor' && draft.creatorSubject?.[lang]) && !(mode==='creator' && tidy(draft.clientWish)) && !hasText && !hasOptions && !draft.references.length && !(mode==='creator' && (profiles[draft.direction] || deliverables[draft.deliverable]))) return '';
  result.push((mode === 'editor' ? heading.edit : heading.create)+'.');
  if (mode==='creator') add(en?'Client priorities':'Пожелания автора',[draft.clientWish]);
  add(heading.brief,[...(mode==='creator'?prompts('subject'):[]),field('brief')]);
  if (mode === 'editor') {
    if(draft.creatorSubject?.[lang]) result.push(draft.creatorSubject[lang]);
    if(editAreas[draft.editArea]) add(en?'Edit boundary':'Граница правки',[editAreas[draft.editArea][Number(en)]]);
    add(heading.change,prompts('depth','changes'));
    add(heading.preserve,prompts('protect'));
    if (values(draft,'changes').length) add(en?'Retouch acceptance criteria':'Критерии готовности',[
      en?'Compare the result with the source at the same scale. Check edited boundaries for halos, repeated textures and inconsistent grain. Keep unaffected details intact unless a selected operation requires a change':'Сверь результат с исходником в одном масштабе. На границах правки проверь ореолы, повторы фактуры и неоднородность зерна. Сохрани детали вне области изменений, если выбранная операция не требует их менять'
    ]);
  } else {
    add(en?'Subject design':'Решения об объекте',subjectPlan(draft,en));
    const character=draft.portrait || {};
    const keys=portraitKeys(draft);
    const portraitLines=keys.map(key=>{
      if(key==='hairColor'&&character.source==='new'&&character[key]==='keep') return '';
      const choice=portraitFields[key][1].find(row=>row[0]===character[key]);
      return choice?.[en?2:1];
    }).filter(Boolean);
    add(en?'Character and action':'Персонаж и действие',portraitLines);
    add(heading.concept,[...(keys.includes('action')&&character.action?[]:prompts('idea')),field('concept')]);
    const delivery = deliverables[draft.deliverable];
    if (delivery) add(en?'Intended use':'Назначение кадра',[delivery[en?'enText':'ruText']]);
    const profile = profiles[directionFor(draft)];
    if (profile) add(en?'Subject fidelity':'Точность объекта',[profile.identity[Number(en)]]);
    add(heading.style,[...prompts('style','mood'),methodText(draft.method,'creator',lang)]);
    add(heading.camera,[sizes[draft.shotSize]?.[en?2:1],...prompts('composition','camera','lens','aperture')]);
    add(heading.light,[...prompts('light','palette'),draft.boardPalette?.length?(en?'Board palette ':'Палитра мудборда ')+draft.boardPalette.join(', '):'']);
    add(heading.scene,prompts('scene','surface'));
    if (profile) add(en?'Execution':'Исполнение',[profile.craft[Number(en)]]);
    add(heading.finish,prompts('effects','format'));
  }
  const references = en ? {
    base:'Use the attached source image as the base for the edit',
    product:'Match the product geometry and identifying features from the attached product reference',
    style:'Use the attached style reference to guide tone and visual language without copying its subject'
  } : {
    base:'Используй приложенное исходное изображение как основу правок',
    product:'Воспроизведи геометрию и узнаваемые детали товара по приложенному предметному референсу',
    style:'Возьми из стилевого референса тон и визуальную подачу, сохрани собственный объект'
  };
  add(heading.reference,draft.references.flatMap(reference => {
    const topic=draft.options.subject?.[0];
    const source=topic==='person'?draft.portrait?.source:draft.subjectPlans?.[topic]?.source;
    if(['light','wardrobe'].includes(reference.role)){
      if(reference.role==='wardrobe' && mode==='creator' && (topic!=='person'||draft.portrait?.clothesRule==='keep'||draft.portrait?.outfit)) return [];
      return [(en?'Use only the ':'Возьми только ')+(reference.role==='light'?(en?'lighting':'освещение'):(en?'wardrobe':'гардероб'))+(en?' from ':' из ')+reference.name];
    }
    if(reference.role==='style') return [references.style+' ('+reference.name+')'];
    if(mode==='creator' && reference.role!=='style'){
      if(reference.subject && reference.subject!==topic || source==='new') return [];
      if(source==='ref' && reference.role!=='person') return [(en?'Apply the selected reference decisions to ':'Примени выбранные правила сохранения и замены к фото ')+reference.name];
    }
    if(reference.role!=='person') return [references[reference.role] || references.style];
    if(mode==='editor') return [(en?'Preserve facial identity from ':'Сохрани внешность по фото ')+reference.name];
    if(mode!=='creator'||!portraitKeys(draft).includes('face')) return [];
    return [en?'Use the attached portrait ('+reference.name+') for the character decisions above':'Используй приложенный портрет («'+reference.name+'») для выбранных выше решений о персонаже'];
  }));
  add(heading.avoid,[...(mode==='creator'?prompts('limits'):[]),field('exclusions')]);
  return result.join('\n\n');
}

export function exampleDraft(mode) {
  const draft = newDraft();
  if (mode === 'editor') return {
    ...draft, brief:'Рекламный постер рубинового флакона. Добавь свободное поле и мягкие белые блики.', briefEn:'Campaign poster for a ruby-red perfume bottle. Add negative space and soft white highlights.',
    options:{depth:['medium'],changes:['reframe','relight'],protect:['design','logo','color']}
  };
  return {
    ...draft, brief:'Рубиновый флакон парфюма из анодированного алюминия, рифлёная крышка, тёмный пьедестал', briefEn:'Ruby-red anodized aluminum perfume bottle, ribbed cap and dark pedestal',
    options:{style:['cinema'],composition:['center'],light:['rim'],palette:['red'],format:['portrait']}
  };
}
