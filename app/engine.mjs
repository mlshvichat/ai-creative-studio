import { allGroups, creator, editor } from './catalog.mjs';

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
  const prompts = (...groups) => groups.flatMap(id => selected(draft,id)).map(option => option[en ? 'promptEn' : 'promptRu']);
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
  if (!hasText && !hasOptions && !draft.references.length) return '';
  result.push((mode === 'editor' ? heading.edit : heading.create)+'.');
  add(heading.brief,[field('brief')]);
  if (mode === 'editor') {
    add(heading.change,prompts('depth','changes'));
    add(heading.preserve,prompts('protect'));
  } else {
    add(heading.concept,[field('concept')]);
    add(heading.style,prompts('style','mood'));
    add(heading.camera,prompts('composition','camera','lens','aperture'));
    add(heading.light,prompts('light','palette'));
    add(heading.scene,prompts('scene','surface'));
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
  add(heading.reference,draft.references.map(reference => references[reference.role] || references.style));
  add(heading.avoid,[field('exclusions')]);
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
