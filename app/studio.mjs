import { visualMethods, methodText } from './methods.mjs';
import { shootFrames, shootSettings, frameSettings, shootPrompts, anchorPrompt, repairPrompt, shootReadiness, qualityAxes } from './shoot.mjs';
import { editAreas, sizes, exercises, timedBeats } from './workshop.mjs';
import { campaignFrames, campaignShots, clientBrief } from './campaign.mjs';
import { subjects, goals, treatments, quickDraft, scenarios, scenarioDraft, galleryPrompts } from './quick.mjs';
import { allGroups, creator, editor, optics, paletteOptions, portraitFields, portraitKeys, subjectDecisions } from './catalog.mjs';
import { buildPrompt, conflict, exampleDraft, newDraft, selectOption } from './engine.mjs';
import { makeId, repository } from './storage.mjs';
import { initializeTelegram } from './telegram.mjs';

const icons = {
  image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m4 17 5-4 3 2 4-5 5 5"/>',
  edit:'<path d="m4 20 4-1 11-11a2 2 0 0 0-3-3L5 16l-1 4Zm9-12 3 3"/>',
  mood:'<rect x="4" y="4" width="7" height="7" rx="1.3"/><rect x="13" y="4" width="7" height="7" rx="1.3"/><rect x="4" y="13" width="7" height="7" rx="1.3"/><rect x="13" y="13" width="7" height="7" rx="1.3"/>',
  camera:'<path d="M8 6 9 4h6l1 2h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3Z"/><circle cx="12" cy="13" r="3.5"/>',
  video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>',
  campaign:'<path d="m3 10 18-5-4 14-5-5-5 4 1-6-5-2Zm5 2 13-7"/>',
  library:'<path d="M5 5h4v15H5zM9 5h4v15H9zM13 6l4-1 4 14-4 1z"/>',
  academy:'<path d="m2 10 10-5 10 5-10 5-10-5Zm4 2v5l6 3 6-3v-5"/>',
  spark:'<path d="M12 2c1 5 5 9 10 10-5 1-9 5-10 10-1-5-5-9-10-10 5-1 9-5 10-10Z"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  save:'<path d="M6 4h12v16l-6-4-6 4V4Z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
const escape = text => String(text ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const sections = {
  shoot:['Фотосессия по референсу','Портретная серия','camera'],
  home:['Главная','Студия','mood'],
  creator:['Image Creator','Создание изображений','image'],
  editor:['Image Editor','Редактирование изображений','edit'],
  moodboard:['Moodboard Studio','Визуальные референсы','mood'],
  camera:['Camera Lab','Оптика и перспектива','camera'],
  video:['Video Creator','Промпты для видео','video'],
  campaign:['Campaign Studio','Рекламные концепции','campaign'],
  library:['Prompt Library','Промпты и проекты','library'],
  academy:['AI Academy','Уроки и практика','academy']
};
const state = repository.load();
const shell = document.querySelector('#shell');
const modal = document.querySelector('#dialog');
const allowed = Object.keys(sections);
const route = () => allowed.find(id => id === new URLSearchParams(location.hash.slice(1)).get('studio')) || 'home';
let view = route();
let activeGroup = {creator:'subject',editor:'changes',camera:'camera'};
let libraryFilter = 'saved';
let menuOpen = false;
let timer;
let currentPrompt = '';
const references = new Map();
function navigate(destination) {
  if (!allowed.includes(destination)) return;
  const url = '#studio='+destination;
  if (location.hash !== url) history.pushState({},'',url);
  setView(destination);
}
function setView(destination) {
  view = destination;
  menuOpen = false;
  render();
  window.scrollTo(0,0);
}
window.addEventListener('popstate',()=>setView(route()));
const telegram = initializeTelegram(() => navigate('home'));
function notify(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(timer);
  timer = setTimeout(()=>toast.classList.remove('visible'),2600);
}
function save() {
  const saved = repository.save(state);
  if (!saved) notify('Память браузера недоступна. Изменения действуют до закрытия вкладки.');
  return saved;
}
const imagePath = name => 'assets/'+name+'.webp';
const optionImage = name => '<img src="'+imagePath(name)+'" alt="" loading="lazy" decoding="async">';
const groupById = id => allGroups.find(group => group.id === id);
const isBuilder = () => ['creator','editor'].includes(view);
const draft = () => state.drafts[view];
const imageUrl = reference => references.get(reference.id);
const fieldLabels = {
  creator:{brief:'Объект и его характеристики',concept:'Художественная концепция',exclusions:'Ограничения генерации'},
  editor:{brief:'Уточни правки и укажи объекты',exclusions:'Ограничения редактирования'}
};
const placeholders = {
  brief:'Например, рубиновый флакон парфюма с рифлёной крышкой',
  concept:'Например, постер для запуска парфюма, в кадре нужен один главный акцент',
  exclusions:'Например, без водяных знаков и случайных надписей'
};

function navigation() {
  const links = keys => keys.map(id => {
    const [title,plain,symbol] = sections[id];
    const label=id==='home'?title:plain;
    return '<button class="nav-item '+(view===id?'active':'')+'" data-action="nav" data-id="'+id+'" '+(view===id?'aria-current="page"':'')+'>'+icon(symbol)+'<span>'+label+'</span></button>';
  }).join('');
  return '<aside class="sidebar '+(menuOpen?'menu-open':'')+'" aria-label="Инструменты студии"><button class="brand" data-action="nav" data-id="home"><img src="assets/mark.svg" alt=""><span>AI Creative<br><strong>Studio</strong></span></button><div class="nav-group"><div class="nav-label">Инструменты</div>'+links(['home','creator','shoot','editor','moodboard','camera','video','campaign'])+'</div><div class="nav-group"><div class="nav-label">Ресурсы</div>'+links(['library','academy'])+'</div><div class="sidebar-foot"><span class="status-light"></span> Локальная студия</div></aside>';
}
function header() {
  const title = sections[view][0];
  return '<header class="topbar"><button class="icon-button menu-button" data-action="menu" aria-label="Меню студии" aria-expanded="'+menuOpen+'">'+icon('menu')+'</button><div class="crumb"><span>Студия</span><span class="slash">/</span><strong>'+title+'</strong></div><div class="top-actions">'+(isBuilder()?'<button class="button subtle new-button" data-action="new" aria-label="Новый проект">'+icon('plus')+'<span>Новый проект</span></button>':'')+'<button class="avatar" data-action="nav" data-id="library" aria-label="Открыть мои проекты">'+icon('library')+'</button></div></header>';
}
function hero() {
  const title = sections[view][0];
  const edit = view === 'editor';
  return '<section class="hero '+(edit?'edit-hero':'')+'"><img class="hero-art" src="'+imagePath(edit?'render':'ruby')+'" alt="" fetchpriority="high"><div class="hero-content"><div class="hero-label">'+icon(edit?'edit':'spark')+' '+(edit?'Редактирование':'Визуальный конструктор')+'</div><h1>'+title+'</h1><p>'+(edit?'Собери бриф на правки и зафиксируй детали, которые важно сохранить.':'Выбери визуальное направление и собери промпт для своего кадра.')+'</p><button class="button hero-button" data-action="example">Загрузить пример '+icon('arrow')+'</button></div></section>';
}
const exampleTiles = {
  idea:{hero:0,moment:1,detail:2,surreal:3,atmosphere:4},
  style:{cinema:5,editorial:6,minimal:7,render:8,organic:9,luxe:10},
  composition:{center:11,thirds:12,negative:13}, light:{soft:14,hard:15,rim:16},
  camera:{front:17,low:18,top:19}, palette:{warm:20,cool:21,red:22},
  scene:{studio:23,interior:24,outside:25}, surface:{metal:26,glass:27,ceramic:28},
  mood:{calm:29,dramatic:30}, effects:{mirror:31,haze:32},
  lens:{24:33,50:34,85:35,macro:2}, aperture:{open:35,closed:33},
  format:{square:11,portrait:11,wide:11,story:11}, limits:{noType:0,noProps:7,noBrand:23}
};
function themeImage(group, option, subject = state.drafts.creator.options.subject?.[0]) {
  const tile = exampleTiles[group]?.[option.id];
  if (tile === undefined || !subjects[subject]) return optionImage(option.image);
  const ratio = group==='format' ? {square:'1',portrait:'4/5',wide:'16/9',story:'9/16'}[option.id] : '1';
  return '<span class="theme-frame" data-theme-group="'+group+'" data-theme-id="'+option.id+'"><i style="--tile:url('+imagePath('examples-'+subject)+');--x:'+((tile%6)*20)+'%;--y:'+(Math.floor(tile/6)*20)+'%;--crop:'+ratio+'"></i></span>';
}
function cards(group, selections, context) {
  return '<div class="option-grid '+(['light','camera'].includes(group.id)?'study-options':'')+'">'+group.options.map(option=>{
    const active = selections.includes(option.id);
    const reason = ['creator','editor'].includes(context) ? conflict(draft(),group.id,option.id) : '';
    return '<article class="option '+(active?'selected':'')+'"><button class="option-main" '+(reason?'disabled title="'+escape(reason)+'"':'')+' data-action="select" data-group="'+group.id+'" data-id="'+option.id+'" aria-pressed="'+active+'"><span class="option-image">'+themeImage(group.id,option)+'<span class="selection">'+icon(active?'check':'plus')+'</span></span><span class="option-titles"><strong>'+option.ru+'</strong><span>'+option.en+'</span></span></button><button class="option-info icon-button" data-action="info" data-group="'+group.id+'" data-id="'+option.id+'" aria-label="'+escape(option.ru)+' — когда использовать">'+icon('info')+'</button>'+(reason?'<span class="conflict">'+reason+'</span>':'')+'</article>';
  }).join('')+'</div>';
}
function tabs(groups, id) {
  return '<div class="tabs" aria-label="Параметры">'+groups.map(group=>'<button class="tab '+(group.id===id?'active':'')+'" data-action="group" data-id="'+group.id+'" aria-pressed="'+(group.id===id)+'">'+group.ru+'</button>').join('')+'</div>';
}
function multiline(name, value, label, placeholder='', data='draft') {
  return '<label class="field"><span>'+label+'</span><textarea rows="2" maxlength="1600" data-field="'+name+'" data-target="'+data+'" placeholder="'+escape(placeholder)+'">'+escape(value)+'</textarea></label>';
}
function details() {
  const project = draft();
  const active = Object.entries(fieldLabels[view]);
  return '<section class="input-panel"><h2>Бриф проекта</h2>'+active.map(([id,label])=>multiline(id,project[id],label,view==='editor'&&id==='brief'?'Например, убрать левый флакон и сохранить форму правого':placeholders[id])).join('')+
  '<details><summary>Английские версии брифа</summary><p class="muted">Термины переводятся автоматически. Свой текст можно перевести здесь.</p>'+active.map(([id,label])=>multiline(id+'En',project[id+'En'],label+' · EN')).join('')+'</details>'+
  '<div class="reference-head"><h3>Референсы</h3><label class="button subtle upload">'+icon('upload')+' Добавить фото<input type="file" accept="image/*" multiple id="reference-file"></label></div><p class="muted">Укажи роль каждого фото и приложи оригиналы в чате генератора. В проекте сохраняются имя файла и роль.</p>'+
  project.references.map(ref=>'<div class="ref-row">'+(imageUrl(ref)?'<img src="'+imageUrl(ref)+'" alt="">':icon('image'))+'<span>'+escape(ref.name)+'</span><select data-reference="'+ref.id+'" aria-label="Роль референса">'+[['base','Исходник'],['product','Товар'],['person','Персонаж'],['style','Стиль'],['light','Только свет'],['wardrobe','Только одежда']].map(([role,label])=>'<option value="'+role+'" '+(ref.role===role?'selected':'')+'>'+label+'</option>').join('')+'</select><button class="icon-button" data-action="remove-ref" data-id="'+ref.id+'" aria-label="Убрать референс">'+icon('close')+'</button></div>').join('')+'</section>';
}
function languagePicker() {
  return '<div class="language-group" aria-label="Язык промпта"><button data-action="lang" data-id="ru" aria-pressed="'+(state.lang==='ru')+'">Русский</button><button data-action="lang" data-id="en" aria-pressed="'+(state.lang==='en')+'">English</button></div>';
}
function visualShortcuts() {
  if (view!=='creator') return '';
  return '<div class="visual-shortcuts">'+[['light','Выбрать свет'],['camera','Выбрать ракурс']].map(([key,label])=>'<button data-action="step" data-id="'+key+'"><span>'+groupById(key).options.map(o=>themeImage(key,o)).join('')+'</span><strong>'+label+' →</strong></button>').join('')+'</div>';
}
function promptPanel() {
  return '<aside class="prompt-panel" id="prompt-panel"><div class="prompt-head"><span class="prompt-symbol">'+icon('spark')+'</span><div><h2>Готовый промпт</h2><p>Обновляется при изменениях</p></div></div>'+visualShortcuts()+languagePicker()+'<div id="prompt-content"></div><div class="prompt-actions"><button class="button primary" data-action="copy">'+icon('copy')+' Копировать промпт</button><button class="button outline" data-action="save">'+icon('save')+' Сохранить проект</button><button class="button export-prompt" data-action="export-prompt">Скачать промпт · TXT</button>'+ (isBuilder()?'<button class="button outline" data-action="chatgpt">Перенести в ChatGPT</button>':'')+'</div></aside>';
}
const shotSteps = ['subject','idea','style','light','camera','composition','palette','scene','surface','mood','effects','lens','aperture','format','limits'];
function chooseCharacter(previous,key,value){
  const defaults=key==='source'&&value==='ref'?{face:'keep',hairRule:'keep',clothesRule:'keep'}:{};
  return {...defaults,...previous,[key]:value};
}
function subjectPanel(model,subject) {
  const picks=model.subjectPlans?.[subject] || {};
  const select=(key,label,options,selected)=>'<label class="field"><span>'+label+'</span><select data-decision="'+key+'" data-topic="'+subject+'">'+options.map(([id,title])=>'<option value="'+id+'" '+(id===selected?'selected':'')+'>'+title+'</option>').join('')+'</select></label>';
  const ref=picks.source==='ref';
  const rows=subjectDecisions[subject].map(([label,,a,,b],i)=>select(i,subject==='vehicle'&&i===3?'Рисунок спиц':label,[...(ref?[['keep','Сохранить по фото']]:[]),['auto','Не менять / по задаче'],['a',subject==='vehicle'&&i===3?'Много спиц':a],['b',subject==='vehicle'&&i===3?'Пять спиц':b]],picks[i] || (ref?'keep':'auto')));
  return select('source','Откуда берём объект?',[['','Выбери источник'],['new','Создать с нуля'],['ref','Взять за основу фото']],picks.source || '')+(picks.source?rows.join(''):'')+(ref?'<p>Приложи исходное фото вместе с промптом в генераторе.</p>':'');
}
function castingPanel(model, quick=false) {
  const subject=model.options.subject?.[0];
  if(subjectDecisions[subject]) return subjectPanel(model,subject);
  if(subject!=='person') return '';
  const picks=model.portrait || {};
  const fields=portraitKeys(model).map(key=>{
    const [label,choices]=portraitFields[key];
    const value=picks[key] || '';
    return '<fieldset class="study"><legend>'+label+'</legend><div class="cast-options">'+choices.filter(([id])=>key!=='hairColor'||id!=='keep'||picks.source==='ref').map(([id,name,,tile])=>'<label class="cast-choice">'+(tile===undefined?'':'<span class="cast-img" style="background-image:url('+imagePath('casting')+');background-position:'+((tile%4)*100/3)+'% '+(Math.floor(tile/4)*100/3)+'%"></span>')+'<span><input type="radio" name="'+(quick?'quick-':'')+'cast-'+key+'" data-cast="'+key+'" value="'+id+'" '+(value===id?'checked':'')+'> '+name+'</span></label>').join('')+'</div></fieldset>';
  });
  if(picks.source==='ref') fields.push('<p>Приложи оригинал портрета вместе с промптом в генераторе.</p>');
  return fields.join('');
}
function draftPicker(key,label,rows){
  return '<label class="field"><span>'+label+'</span><select data-target="draft" data-field="'+key+'"><option value="">По задаче</option>'+rows.map(([id,name])=>'<option value="'+id+'" '+(draft()[key]===id?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
}
function builder() {
  if (view==='editor') {
    const group=groupById(activeGroup.editor);
    return '<div class="work-grid"><div class="main-column">'+hero()+draftPicker('editArea','Где разрешена правка?',[['background','Только фон'],['clothing','Только одежда'],['surface','Поверхность объекта']])+subjectTransfer(draft())+'<section class="directions"><h2>Параметры редактирования</h2>'+tabs(editor,group.id)+cards(group,draft().options[group.id]||[],view)+'</section>'+details()+'</div>'+promptPanel()+'</div>';
  }
  const groups=shotSteps.map(groupById);
  const index=Math.max(0,shotSteps.indexOf(activeGroup.creator));
  const group=groups[index];
  const previous=groups[index-1];
  const next=groups[index+1];
  const choices=group.options.filter(item=>(draft().options[group.id]||[]).includes(item.id)).map(item=>item.ru);
  return '<div class="work-grid"><div class="main-column"><section class="directions guided"><div class="section-heading"><div><h1>Собери свой кадр</h1><p>Выбирай по картинкам. Любой шаг можно пропустить.</p><button class="button primary section-action" data-action="nav" data-id="shoot">Фотосессия по референсу</button> <button class="button primary section-action" data-action="quick">Быстрый кадр '+icon('arrow')+'</button>'+multiline('clientWish',draft().clientWish,'Моё пожелание · по желанию','Например, хочу подчеркнуть фактуру, а фон оставить спокойным')+'</div></div><label class="field"><span>Шаг '+(index+1)+' из '+groups.length+'</span><select id="shot-step" aria-label="Перейти к параметру">'+groups.map((item,i)=>'<option value="'+item.id+'" '+(item===group?'selected':'')+'>'+(i+1)+'. '+item.ru+((draft().options[item.id]||[]).length?' ✓':'')+'</option>').join('')+'</select></label><h2>'+group.ru+'</h2>'+(group.id==='style'?methodPicker('creator',draft()):'')+(group.id==='composition'?draftPicker('shotSize','Крупность плана',Object.entries(sizes).map(([id,x])=>[id,x[0]])):'')+cards(group,choices.length?draft().options[group.id]:[],view)+(['subject','idea'].includes(group.id)?castingPanel(draft()):'')+'<div class="step-footer">'+(previous?'<button class="button outline" data-action="step" data-id="'+previous.id+'">Назад</button>':'')+(next?'<button class="button primary" data-action="step" data-id="'+next.id+'">'+(choices.length?'Далее':'Пропустить')+' · '+next.ru+' '+icon('arrow')+'</button>':'<button class="button primary" data-action="jump-prompt">К промпту '+icon('arrow')+'</button>')+'</div></section><details class="extra-brief"><summary>Свои уточнения и референсы · необязательно</summary>'+details()+'</details></div>'+promptPanel()+'</div>';
}
function showStep(id) {
  if (!shotSteps.includes(id)) return;
  activeGroup.creator=id;
  render();
  window.scrollTo(0,0);
}
const sectionIntro = (title,text) => '<div class="section-intro"><h1>'+title+'</h1><p>'+text+'</p></div>';
function methodPicker(mode,model){
  const rows=visualMethods.map((m,i)=>({...m,asset:m.asset||'method-'+i,family:m.family||'base'})).filter(m=>m.modes.includes(mode));
  const card=m=>'<button class="home-tile" data-look-family="'+m.family+'" aria-pressed="'+(model.method===m.id)+'" data-action="method" data-id="'+m.id+'">'+optionImage(m.asset)+'<strong>'+(model.method===m.id?'✓ ':'')+m.ru+'</strong><small>'+m.en+' · '+m.use+'</small></button>';
  const chosen=rows.find(m=>m.id===model.method);
  const featured=[...new Set([chosen,rows[0],rows.find(m=>m.family!=='base'),rows.at(-1)].filter(Boolean))];
  const labels={base:'Основы',portrait:'Портрет',product:'Предмет',motion:'Движение и монтаж'};
  return '<section class="directions"><h2>Визуальный почерк</h2><div class="home-grid">'+featured.map(card).join('')+'</div><details><summary>Все направления · '+rows.length+'</summary><label class="field"><span>Поиск по названию или задаче</span><input type="search" data-look-search></label><label class="field"><span>Категория</span><select data-look-filter><option value="">Все</option>'+[...new Set(rows.map(m=>m.family))].map(k=>'<option value="'+k+'">'+labels[k]+'</option>').join('')+'</select></label><p role="status" data-look-count></p><div class="home-grid">'+rows.map(card).join('')+'</div></details>'+(chosen?'<p>'+chosen.recipe[0]+'</p><button class="button subtle" data-action="method" data-id="">Убрать приём</button>':'')+'</section>';
}
function shootView(){
 const s=state.shoot;
 const controls=(fields,values,id='')=>Object.entries(fields).filter(([key])=>id!==4||key==='hands').map(([key,[label,...opts]])=>'<label class="field"><span>'+label+'</span><select data-shoot-setting="'+key+'" data-frame="'+id+'">'+opts.map(([name],i)=>'<option value="'+i+'" '+(i===(values[key]||0)?'selected':'')+'>'+name+'</option>').join('')+'</select></label>').join('');
 const cards=shootFrames.map(([title],id)=>{
   const selected=s.selected.includes(id);
   const issues=s.issues?.[id]||[];
   const qc='<div class="quality-grid">'+Object.entries(qualityAxes).map(([key,axis])=>'<label class="quality-check"><input type="checkbox" data-shoot-issue="'+key+'" data-frame="'+id+'" '+(issues.includes(key)?'checked':'')+'> <span>'+axis[0]+'</span></label>').join('')+'</div>';
   return '<article><button class="home-tile" aria-pressed="'+selected+'" data-action="shoot-frame" data-id="'+id+'">'+optionImage('shoot-'+id)+'<strong>'+(selected?'✓ ':'')+title+'</strong></button>'+(selected?'<details><summary>Режиссура кадра</summary>'+controls(frameSettings,s.frames[id]||{},id)+'</details><details><summary>Проверить результат'+(issues.length?' · проблем: '+issues.length:'')+'</summary><p class="muted">Отметь только то, что получилось неправильно.</p>'+qc+'<button class="button '+(issues.length?'primary':'subtle')+'" data-action="shoot-repair" data-id="'+id+'" '+(issues.length?'':'disabled')+'>Копировать точечное исправление</button></details>':'')+'</article>';
 }).join('');
 const upload=(id,label,hint,file)=>'<label class="reference-slot '+(file?'ready':'')+'"><span><b>'+label+'</b><small>'+hint+'</small></span><i>'+(file?escape(file):'Добавить')+'</i><input type="file" id="'+id+'" accept="image/*"></label>';
 const readiness=shootReadiness(s);
 const checks='<div class="readiness">'+readiness.map(item=>'<p class="'+item.level+'"><span>'+(item.level==='ok'?'✓':item.level==='error'?'!':'•')+'</span>'+escape(item.text)+'</p>').join('')+'</div>';
 return '<div class="work-grid"><div class="main-column">'+sectionIntro('Портретная серия с контролем сходства','Профессиональный процесс: закрепи человека и одежду, утверди опорный кадр, затем собирай серию и исправляй только неудачные детали.')+
 '<section class="input-panel workflow-panel"><div class="section-heading"><div><h2>1. Карта референсов</h2><p>Один файл — одна роль. Так генератор не смешивает лицо, одежду и телосложение.</p></div><span class="count">Reference Control</span></div><div class="reference-slots">'+
 upload('shoot-identity','Лицо · обязательно','Анфас или лёгкие 3/4',s.identityFile||s.file)+upload('shoot-wardrobe','Одежда','Ростовой кадр, виден весь комплект',s.wardrobeFile)+upload('shoot-body','Телосложение','Рост, объём и пропорции',s.bodyFile)+upload('shoot-anchor','Утверждённый anchor','Первый удачный кадр серии',s.anchorFile)+'</div>'+checks+
 '<label class="field"><span>Где будешь генерировать</span><select data-field="generator" data-target="shoot"><option value="chatgpt" '+(s.generator==='chatgpt'?'selected':'')+'>ChatGPT Images</option><option value="nano" '+(s.generator==='nano'?'selected':'')+'>Nano Banana / Gemini</option><option value="universal" '+(s.generator==='universal'?'selected':'')+'>Другой генератор</option></select></label><details open><summary>Герой, одежда и свет серии</summary>'+controls(shootSettings,s.settings)+'</details></section>'+ 
 '<section class="input-panel anchor-panel"><div><span class="eyebrow">Этап 1</span><h2>Сначала утверди опорный кадр</h2><p>Нейтральный поясной портрет проще проверить на сходство. Только после этого используй его как anchor для остальных ракурсов.</p></div><button class="button primary" data-action="shoot-anchor-copy">Копировать промпт anchor</button></section>'+methodPicker('shoot',s)+
 '<section class="input-panel"><span class="eyebrow">Этап 2</span><h2>Кадры серии · '+s.selected.length+' из 5</h2><p class="muted">Каждый промпт получает карту референсов, неизменяемые признаки и критерии приёмки.</p><div class="series-frames">'+cards+'</div></section></div>'+promptPanel()+'</div>';
}
function cameraView() {
  const groups = [groupById('camera'),...optics];
  const group = groupById(activeGroup.camera);
  return sectionIntro('Camera Lab','Сравни ракурсы, объективы и диафрагму. Выбранные параметры попадут в Image Creator.')+
    '<details class="input-panel"><summary>Сравнить глубину резкости</summary><p>Один сюжет с разной глубиной резкости. Сравни читаемость растений за чашкой. Иллюстрации сгенерированы.</p><div class="home-grid">'+[['focus-0','Малая глубина','open'],['focus-1','Большая глубина','closed']].map(([img,label,id])=>'<button class="home-tile" data-action="apply-focus" data-id="'+id+'">'+optionImage(img)+'<strong>'+label+'</strong></button>').join('')+'</div></details>'+tabs(groups,group.id)+cards(group,state.drafts.creator.options[group.id] || [],'camera')+
    '<button class="button primary section-action" data-action="nav" data-id="creator">Открыть Image Creator '+icon('arrow')+'</button>';
}
function moodboard() {
  const mood = state.mood;
  return sectionIntro('Moodboard Studio','Собери визуальное направление из референсов и собственной палитры.')+
    '<section class="input-panel"><h2>Выбранные ориентиры</h2><div class="board-strip">'+mood.cards.map(entry=>{const [key,id]=entry.split('/');const opt=groupById(key)?.options.find(o=>o.id===id);return opt?'<figure>'+themeImage(key,opt)+'<figcaption>'+escape(opt.ru)+'</figcaption></figure>':'';}).join('')+'</div><p>Выбери по одному ориентиру для стиля, материала, окружения и света.</p><h2>Палитра</h2><div class="palette">'+mood.colors.map((value,i)=>'<label><input type="color" value="'+escape(value)+'" data-color="'+i+'" aria-label="Цвет '+(i+1)+'"><span>'+escape(value.toUpperCase())+'</span></label>').join('')+'</div><div class="tag-list">'+Object.keys(paletteOptions).map(id=>'<button class="button subtle" data-action="palette" data-id="'+id+'">'+groupById('palette').options.find(o=>o.id===id).ru+'</button>').join('')+'</div></section>'+
    ['style','surface','scene','light'].map(key=>{ const group = groupById(key); return '<section class="directions"><h2>'+group.ru+'</h2>'+cards(group,mood.cards.filter(entry=>entry.startsWith(key+'/')).map(entry=>entry.split('/')[1]),'moodboard')+'</section>'; }).join('')+
    '<div class="tag-list section-action"><button class="button primary" data-action="save-board">'+icon('save')+' Сохранить мудборд</button><button class="button outline" data-action="apply-board">В Image Creator '+icon('arrow')+'</button></div>';
}
function choices(target,key,label,options) {
  return '<label class="field"><span>'+label+'</span><select data-field="'+key+'" data-target="'+target+'">'+options.map(([id,name])=>'<option value="'+id+'" '+(state[target][key]===id?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
}
function subjectTransfer(model) {
  const linked=model.creatorSubject;
  return '<div class="tag-list"><button class="button outline" data-action="use-subject">'+(linked?'Обновить объект из Image Creator':'Взять объект из Image Creator')+'</button>'+(linked?'<button class="button subtle" data-action="unlink-subject">Убрать объект</button>':'')+'</div>'+(linked?'<p>'+escape(linked[state.lang])+'</p>':'');
}
function videoView() {
  const v = state.video;
  return '<div class="work-grid"><div class="main-column">'+sectionIntro('Video Creator','Задай движения, длительность и порядок сцен для видеогенератора.')+
    '<div class="input-panel">'+subjectTransfer(v)+multiline('subject',v.subject,'Объект и исходный кадр','Для анимации изображения опиши его и приложи к генератору','video')+
    methodPicker('video',v)+choices('video','sourceMode','Основа видео',[['text','Сцена с нуля'],['image','Анимация исходного фото']])+choices('video','beat','Действие в кадре',[['','Своё действие'],['turn','Поворот к камере'],['reveal','Открытие детали светом'],['pass','Объект проходит через кадр']])+choices('video','motion','Движение камеры',[['Static shot','Статичная камера'],['Slow push-in','Плавный наезд'],['Tracking shot','Сопровождение'],['Orbit shot','Облёт'],['Crane rise','Подъём камеры']])+
    multiline('action',v.action,'Движение объекта и эффекты','Флакон медленно вращается, блики движутся по граням','video')+
    '<div class="form-row">'+choices('video','duration','Длительность',[['4','4 сек.'],['6','6 сек.'],['8','8 сек.'],['12','12 сек.'],['15','15 сек.']])+choices('video','ratio','Формат',[['9:16','9:16'],['16:9','16:9'],['1:1','1:1']])+'</div>'+
    multiline('scenes',v.scenes,'Раскадровка, одна сцена на строку','Общий план на пьедестале\nКрупный план крышки','video')+
    choices('video','transition','Переход между сценами',[['Cut','Склейка'],['Match cut','Склейка по форме'],['Dissolve','Наплыв']])+'</div></div>'+promptPanel()+'</div>';
}
const platformNames = {feed:['Лента · 4:5','Feed · 4:5'],stories:['Stories / Reels · 9:16','Stories / Reels · 9:16'],web:['Сайт · 16:9','Web hero · 16:9']};
function campaignView() {
  const c = state.campaign;
  const series=c.deliverable==='series'||c.deliverable==='both';
  const frames=series?'<h2>Кадры серии</h2><p>На фотографиях — пример серии для одного флакона. Свои указания можно задать для каждого кадра.</p><div class="series-frames">'+campaignFrames.map(([id,title,,ratio,image])=>'<article>'+optionImage(image)+'<h3>'+title+' · '+ratio+'</h3><label class="field"><span>Пожелание к кадру</span><textarea rows="2" maxlength="800" data-frame-note="'+id+'">'+escape(c.frameNotes?.[id]||'')+'</textarea></label></article>').join('')+'</div>':'';
  return '<div class="work-grid"><div class="main-column">'+sectionIntro('Campaign Studio','Собери рекламный бриф и адаптации для площадок в одном визуальном направлении.')+
    '<div class="input-panel"><button class="button outline" data-action="bottle-campaign">Попробовать на примере флакона</button>'+subjectTransfer(c)+multiline('product',c.product,'Товар','Марка, модель, отличительные детали','campaign')+
    multiline('audience',c.audience,'Аудитория и задача','Кому показываем и какой реакции ждём','campaign')+
    multiline('benefit',c.benefit,'Главное обещание','Одна подтверждённая характеристика товара','campaign')+
    multiline('identity',c.identity,'Правила визуальной идентичности','Фирменный цвет, упаковка, маркировка, палитра','campaign')+
    choices('campaign','deliverable','Материалы',[['series','Серия изображений'],['film','Рекламный ролик'],['both','Серия и ролик']])+
    (c.deliverable==='series'?'':'<div class="tag-list">'+Object.entries(platformNames).map(([id,[name]])=>'<button class="tab '+(c.formats.includes(id)?'active':'')+'" data-action="platform" data-id="'+id+'" aria-pressed="'+c.formats.includes(id)+'">'+name+'</button>').join('')+'</div>')+frames+'</div></div>'+promptPanel()+'</div>';
}
const lessons = [
  ['identity','Сохранить внешность','Для замены фона или одежды обозначь область правки и сохрани исходное лицо. Маска позволяет сравнить защищённую область до и после. Новый ракурс требует отдельного референса и оценки сходства.','Составь бриф на замену одежды. Зафиксируй геометрию лица и попроси сравнить результат с исходником.','editor','protect','person'],
  ['refine','Одна правка за проход','После первого кадра выбери одну наблюдаемую проблему: например, блик скрывает фактуру. Зафиксируй уже удачные решения и уточни только источник проблемы.','Собери две версии брифа: в первой замени фон, во второй измени только свет. Сравни края силуэта и читаемость лица.','editor','changes','minimal'],
  ['light','Форма через свет','Мягкий источник создаёт плавную границу тени. В жёстком свете эта граница читается графично. Характер перехода зависит от видимого размера источника относительно объекта.','Собери два одинаковых брифа и поменяй только мягкий свет на жёсткий. Сравни форму теней.','creator','light','minimal'],
  ['space','Свободное поле','Отрицательное пространство — часть кадра вокруг главного объекта. Оно управляет масштабом и помогает разместить рекламный заголовок.','Собери постер 4:5, смести объект влево и оставь чистое поле справа.','creator','composition','space'],
  ['lens','Фокусное расстояние','Фокусное расстояние задаёт угол обзора. Перспективу определяет положение камеры. Для одинакового размера объекта с объективом 85 мм отойди дальше, чем с 24 мм.','Сравни портретные промпты для 24 и 85 мм. Укажи положение камеры в каждом.','camera','lens','portrait'],
  ['product','Редактирование товара','Сначала зафиксируй идентификаторы товара: корпус, логотип, пропорции и цвет. Затем перечисли изменяемые элементы, например свет и пьедестал.','Собери бриф для рубинового флакона. Измени свет и фон, зафиксируй дизайн и цвет.','editor','protect','ruby']
];
function quiz(){
  return '<section class="input-panel"><h2>Проверка на практике</h2>'+exercises.map(([id,q,opts,correct,why])=>{
    const answer=state.quiz?.[id];
    return '<fieldset class="study"><legend>'+q+'</legend><div class="tag-list">'+opts.map((opt,i)=>'<button class="button outline" data-action="quiz" data-group="'+id+'" data-id="'+i+'" aria-pressed="'+(answer===i)+'">'+opt+'</button>').join('')+'</div>'+(answer===undefined?'':'<p role="status">'+(answer===correct?'Верно. ':'Попробуй ещё раз. ')+why+'</p>')+'</fieldset>';
  }).join('')+'</section>';
}
function academy() {
  return sectionIntro('AI Academy','Короткие уроки по арт-дирекшну и задания в конструкторах.')+quiz()+'<p class="progress-copy">Пройдено '+Object.values(state.progress).filter(Boolean).length+' из '+lessons.length+'</p><progress max="'+lessons.length+'" value="'+Object.values(state.progress).filter(Boolean).length+'"></progress><div class="lesson-grid">'+lessons.map(([id,title,description,exercise,destination,group,asset])=>'<article class="lesson">'+optionImage(asset)+'<div><h2>'+title+'</h2><p>'+description+'</p><p><strong>Практика</strong> '+exercise+'</p><div class="tag-list"><button class="button outline" data-action="practice" data-id="'+destination+'" data-group="'+group+'">К практике '+icon('arrow')+'</button><button class="button subtle" data-action="lesson" data-id="'+id+'" aria-pressed="'+Boolean(state.progress[id])+'">'+(state.progress[id]?'✓ Пройдено':'Отметить как пройденное')+'</button></div></div></article>').join('')+'</div>';
}
let librarySearch='';
let compareFirst='';
function library() {
  const filters = {saved:'Проекты',favorites:'Избранное',history:'История',templates:'Шаблоны',boards:'Мудборды'};
  const nav = '<div class="tabs">'+Object.entries(filters).map(([id,label])=>'<button class="tab '+(libraryFilter===id?'active':'')+'" data-action="filter" data-id="'+id+'" aria-pressed="'+(libraryFilter===id)+'">'+label+'</button>').join('')+'</div>';
  const records = libraryFilter==='boards' ? state.boards : state.records.filter(record=>libraryFilter==='favorites' ? record.favorite : record.type===libraryFilter);
  const entries = records.map(record=>{
    const board = libraryFilter==='boards';
    const kind = board?'Moodboard Studio':sections[record.view][0];
    return '<article class="record"><div><small>'+kind+'</small><h2>'+escape(record.title)+'</h2><p>'+new Intl.DateTimeFormat('ru-RU',{dateStyle:'medium', timeStyle:'short', timeZone:'Europe/Moscow'}).format(record.time)+'</p></div><div class="tag-list">'+(board?'':'<button class="button subtle" data-action="compare-record" data-id="'+record.id+'">'+(compareFirst===record.id?'Отменить сравнение':compareFirst?'Сравнить с выбранным':'Сравнить')+'</button><button class="icon-button favorite '+(record.favorite?'on':'')+'" data-action="favorite" data-id="'+record.id+'" aria-pressed="'+Boolean(record.favorite)+'" aria-label="Избранное">'+icon('star')+'</button>')+'<button class="button outline" data-action="open-record" data-id="'+record.id+'">Открыть '+icon('arrow')+'</button><button class="icon-button" data-action="delete" data-id="'+record.id+'" aria-label="Удалить">'+icon('close')+'</button></div></article>';
  }).join('');
  return sectionIntro('Prompt Library','Возвращайся к проектам, копируй промпты и используй сохранённые шаблоны.')+'<label class="field"><span>Найти по названию или тексту промпта</span><input type="search" id="library-search" value="'+escape(librarySearch)+'"></label><p id="library-count" aria-live="polite"></p><div class="library-tools">'+nav+languagePicker()+'</div>'+(entries || '<div class="empty-records">'+icon('library')+'<h2>Здесь пока пусто</h2><p>Проекты появляются после сохранения, история — после копирования.</p><button class="button outline" data-action="nav" data-id="creator">Перейти к конструктору '+icon('arrow')+'</button></div>');
}

function filterLibrary(){
  const query=librarySearch.trim().toLocaleLowerCase();
  let count=0;
  for(const card of document.querySelectorAll('.record')){
    const id=card.querySelector('[data-action="open-record"]')?.dataset.id;
    const item=state.records.find(r=>r.id===id)||state.boards.find(r=>r.id===id);
    card.hidden=!!query&&![item?.title,item?.prompts?.ru,item?.prompts?.en].some(v=>v?.toLocaleLowerCase().includes(query));
    if(!card.hidden)count++;
  }
  const tally=document.querySelector('#library-count');if(tally)tally.textContent=query?'Найдено: '+count:'';
}
function extendedPrompt(lang) {
  const en = lang==='en';
  const line = (ru,eng,value) => value?.trim() ? (en?eng:ru)+': '+value.trim() : '';
  if (view==='video') {
    const v = state.video;
    if (!methodText(v.method,'video',lang) && !v.creatorSubject && !v.beat && v.sourceMode!=='image' && ![v.subject,v.action,v.scenes].some(text=>text.trim())) return '';
    const cameraRu = {'Static shot':'статичная камера','Slow push-in':'плавный наезд','Tracking shot':'сопровождение','Orbit shot':'облёт','Crane rise':'подъём камеры'};
    const transitionRu = {Cut:'склейка','Match cut':'склейка по форме',Dissolve:'наплыв'};
    const storyboard = v.scenes.split('\n').map(scene=>scene.trim()).filter(Boolean);
    const tooMany = storyboard.length > Number(v.duration);
    const movements={turn:['Плавный поворот к камере с короткой остановкой','Turn smoothly toward the camera and settle'],reveal:['Световой блик проходит по поверхности и открывает деталь','A highlight travels across the surface to reveal a detail'],pass:['Объект входит в кадр, проходит через центр и выходит за край','The subject enters, crosses the frame and exits']};
    return [v.sourceMode==='image'?(en?'Animate the attached photo from its exact opening composition.':'Анимируй приложенное фото, сохрани его исходную композицию в первом кадре.'):(en?'Create a cinematic video.':'Создай кинематографичное видео.'),movements[v.beat]?.[Number(en)],methodText(v.method,'video',lang),
      v.creatorSubject?.[lang],line('Исходный кадр и объект','Opening frame and subject',v.subject),
      line('Движение камеры','Camera movement',en?v.motion:cameraRu[v.motion]),
      line('Движение и эффекты','Action and effects',v.action),
      line('Выходной формат','Output',v.ratio+' · '+v.duration+' '+(en?'s':'сек.')),
      storyboard.length?(en?'Storyboard':'Раскадровка')+':\n'+timedBeats(v.scenes,v.duration).join('\n'):'',
      storyboard.length>1?line('Переход','Transition',en?v.transition:transitionRu[v.transition]):'',
      tooMany?(en?'Combine adjacent beats to fit the runtime.':'Объедини соседние действия, чтобы уложиться в хронометраж.'):'',
      en?'Maintain subject identity and spatial continuity across the sequence.':'Сохрани узнаваемость объекта и согласованное направление движения между планами.'
    ].filter(Boolean).join('\n\n');
  }
  const c = state.campaign;
  if (!c.creatorSubject && ![c.product,c.audience,c.benefit,c.identity].some(text=>text.trim())) return '';
  const filmBrief=en?'0–2 s: establish the product silhouette. 2–6 s: demonstrate the stated benefit in use. 6–8 s: hold a clear product end frame.':'0–2 с: покажи узнаваемый силуэт. 2–6 с: продемонстрируй заявленную пользу в действии. 6–8 с: удержи финальный кадр с товаром.';
  const deliveries = {
    series:['Серия: главный кадр, деталь продукта, кадр в контексте.','Image series: hero shot, product detail and contextual shot.'],
    film:['Ролик: вступление, раскрытие пользы продукта, финальный кадр под бренд.','Ad film: opening hook, product benefit reveal and branded end frame.']
  };
  if(c.deliverable==='series'){
    return campaignShots(c,lang).map(s=>s.prompt).join('\n\n');
  }
  return [c.deliverable==='both'?campaignShots(c,lang).map(s=>s.prompt).join('\n\n'):'',en?'Develop one unifying campaign concept.':'Разработай единую концепцию кампании.',
    c.creatorSubject?.[lang],line('Товар','Product',c.product),line('Аудитория и задача','Audience and objective',c.audience),
    line('Главное обещание','Primary benefit',c.benefit),line('Визуальная идентичность','Visual identity',c.identity),
    ...(c.deliverable==='both'?Object.values(deliveries):[deliveries[c.deliverable]]).map(item=>item[Number(en)]),
    filmBrief,line('Адаптации','Adaptations',c.formats.map(id=>platformNames[id][Number(en)]).join(', ')),
    en?'Keep the product geometry, branding and core palette consistent. Reframe each asset and reserve safe space for the headline.':'Сохрани геометрию товара, брендинг и основные цвета во всех материалах. Перекадрируй материалы под каждую площадку и оставь место для заголовка.'
  ].filter(Boolean).join('\n\n');
}
const getPrompt = lang => view==='shoot'?shootPrompts(state.shoot,lang).map((f,i)=>(i+1)+'. '+f.title+'\n'+f.text).join('\n\n'):isBuilder() ? buildPrompt(view,draft(),lang) : extendedPrompt(lang);
function refreshPrompt() {
  const container = document.querySelector('#prompt-content');
  if (!container) return;
  currentPrompt = getPrompt(state.lang);
  let summary='';
  if(currentPrompt && isBuilder()){
    const lines=currentPrompt.split('\n').filter(line=>/^[•]/.test(line));
    const kept=lines.filter(line=>/сохрани|preserve|match the reference|retain wheel/i.test(line));
    const refs= draft().references.filter(ref=>currentPrompt.includes(ref.name));
    const decisions=currentPrompt.split('\n\n').filter(block=>/^(Решения об объекте|Subject design|Персонаж и действие|Character and action|Правки|Edits):/.test(block)).flatMap(block=>block.split('\n').slice(1)).filter(line=>!kept.includes(line));
    const row=(label,items)=>items.length?'<p><b>'+label+'</b><br>'+items.map(item=>escape(item.replace(/^• /,''))).join('<br>')+'</p>':'';
    summary='<details open><summary>Сводка перед копированием</summary>'+row('Сохранить',kept)+row('Выбрано',decisions)+row('Приложить в генераторе',refs.map(ref=>ref.name+' · '+({base:'исходник',style:'стиль',person:'лицо',product:'объект',light:'свет',wardrobe:'одежда'}[ref.role]||ref.role)))+'</details>';
    if(!kept.length&&!refs.length&&!decisions.length)summary='';
  }
  container.innerHTML = currentPrompt ? summary+
    '<div class="prompt-text" tabindex="0" aria-label="Текст промпта">'+escape(currentPrompt)+'</div>' :
    '<div class="prompt-empty"><span>'+icon('spark')+'</span><strong>Здесь появится промпт</strong><p>Выбери параметры или добавь описание проекта.</p></div>';
  if(view==='campaign'&&state.campaign.deliverable!=='film'){
    const shots=campaignShots(state.campaign,state.lang);
    if(shots.length)container.insertAdjacentHTML('afterbegin','<div class="tag-list">'+shots.map(s=>'<button class="button subtle" data-action="copy-shot" data-id="'+s.id+'">Копировать · '+s.title+'</button>').join('')+'<button class="button outline" data-action="client-brief">Скачать бриф заказчику · HTML</button></div>');
  }
  if(view==='shoot' && currentPrompt)container.insertAdjacentHTML('afterbegin','<div class="tag-list"><button class="button primary" data-action="shoot-anchor-copy">1. Опорный кадр</button>'+shootPrompts(state.shoot,state.lang).map(f=>'<button class="button outline" data-action="shoot-copy" data-id="'+f.id+'">'+(state.shoot.anchorFile?'Серия':'После anchor')+' · '+f.title+'</button>').join('')+'</div>');
  for (const name of ['copy','save','export-prompt']) document.querySelector('[data-action="'+name+'"]').disabled = !currentPrompt;
}
function homeView() {
  const starts=[
    ['creator','Создать изображение','С нуля или по референсу','scenario-cover','spark'],
    ['editor','Изменить готовое фото','Точечная правка без потери принятого','listing-edit','edit'],
    ['shoot','Собрать фотосессию','Один герой и одежда во всей серии','shoot-1','camera']
  ];
  const resources=[['video','Видео','video'],['campaign','Кампания','campaign'],['moodboard','Мудборд','mood'],['camera','Камера','camera'],['library','Проекты','library'],['academy','Обучение','academy']];
  return '<section class="home-hero"><div class="home-hero-copy"><span class="eyebrow">AI Creative Studio</span><h1>Сильные промпты<br>без сложных формулировок</h1><p>Ты выбираешь объект, свет, камеру и настроение по примерам. Студия собирает решения в точный промпт и проверяет противоречия.</p><div class="tag-list hero-actions"><button class="button primary" data-action="nav" data-id="creator">Создать первый кадр '+icon('arrow')+'</button><button class="button outline" data-action="quick">Быстрый режим</button></div></div><div class="home-hero-mark"><img src="assets/mark.svg" alt=""><span>Выбирай как арт-директор.<br>Получай как промпт-инженер.</span></div></section>'+
  '<section class="home-start"><div class="section-heading"><div><span class="eyebrow">Начало работы</span><h2>Что хочешь сделать?</h2></div><span class="count">3 понятных сценария</span></div><div class="start-grid">'+starts.map(([id,title,text,asset,symbol],i)=>'<button class="start-card" data-action="nav" data-id="'+id+'"><span class="start-number">0'+(i+1)+'</span>'+optionImage(asset)+'<span class="start-copy"><b>'+icon(symbol)+title+'</b><small>'+text+'</small></span>'+icon('arrow')+'</button>').join('')+'</div></section>'+
  '<section class="how-strip"><span><b>1</b> Выбери задачу</span><i></i><span><b>2</b> Сравни варианты на картинках</span><i></i><span><b>3</b> Скопируй готовый промпт</span></section>'+
  '<section class="home-showcase"><div class="section-heading"><div><span class="eyebrow">Можно начать с примера</span><h2>Готовые направления</h2><p>Открой пример, посмотри профессиональный промпт и замени объект на свой.</p></div></div><div class="home-grid">'+scenarios.map(([id,label])=>'<button class="home-tile" data-action="scenario" data-id="'+id+'">'+optionImage('scenario-'+id)+'<strong>'+label+'</strong><small>Посмотреть промпт →</small></button>').join('')+'</div></section>'+
  '<section class="home-resources"><div class="section-heading"><div><span class="eyebrow">Вся студия</span><h2>Инструменты производства</h2></div></div><div class="resource-grid">'+resources.map(([id,label,symbol])=>'<button data-action="nav" data-id="'+id+'">'+icon(symbol)+'<span>'+label+'</span>'+icon('arrow')+'</button>').join('')+'</div></section>';
}
function comparisonChoices(key,subject) {
  const group=groupById(key);
  const cue=key==='light'?'Сравни границу тени и световой контур.':'Посмотри, какие части объекта видны с каждой точки.';
  return '<fieldset class="study"><legend>'+group.ru+'</legend><p>'+cue+'</p><label class="study-auto"><input type="radio" name="wish-'+key+'" value="" checked> Оставить предложенное</label><div class="study-grid">'+group.options.map(o=>'<label class="study-card">'+themeImage(key,o,subject)+'<strong><input type="radio" name="wish-'+key+'" value="'+o.id+'"> '+o.ru+'</strong></label>').join('')+'</div></fieldset>';
}
let quickPortrait={};
let quickPlans={};
function quickSheet(subject='food') {
  quickPlans=JSON.parse(JSON.stringify(state.drafts.creator.subjectPlans || {}));
  quickPortrait={...state.drafts.creator.portrait};
  const select=(id,label,rows)=>'<label class="field"><span>'+label+'</span><select id="'+id+'">'+rows.map(([key,name])=>'<option value="'+key+'" '+(id==='quick-subject'&&key===subject?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
  openDialog('<h2>Быстрый кадр</h2>'+select('quick-subject','Что снимаем',groupById('subject').options.map(o=>[o.id,o.ru]))+select('quick-item','Что именно',subjects[subject].map(([name],i)=>[i,name]))+select('quick-goal','Для чего',Object.entries(goals).map(([id,x])=>[id,x[0]]))+'<div id="quick-casting"></div><label class="field"><span>Свой объект или модель · по желанию</span><input id="quick-own" maxlength="240" placeholder="Например, тарт с инжиром"></label>'+('<h3>Базовая подача</h3><div class="quick-looks">'+Object.entries(treatments).map(([key,x])=>'<label class="home-tile">'+themeImage('style',groupById('style').options.find(o=>o.id===x[1]),subject)+'<strong><input type="radio" name="quick-look" value="'+key+'" '+(key==='natural'?'checked':'')+'> '+x[0]+'</strong></label>').join('')+'</div>')+'<h3>Каким ты хочешь видеть кадр?</h3>'+comparisonChoices('light',subject)+comparisonChoices('camera',subject)+['mood','format','limits'].map(key=>select('wish-'+key,groupById(key).ru,[['','Оставить предложенное'],...groupById(key).options.map(o=>[o.id,o.ru])])).join('')+'<label class="field"><span>Что особенно важно? · по желанию</span><textarea id="quick-note" maxlength="800" placeholder="Например, хочу видеть срез и тонкую корочку"></textarea></label><details open><summary>Предпросмотр промпта</summary><div id="quick-preview" class="prompt-text"></div></details><button class="button primary" data-action="apply-quick">Использовать этот промпт</button><p class="muted">Предыдущий непустой черновик сохранится в проектах.</p>');
  updateQuickCasting();
  previewQuick();
}
function updateQuickCasting(){modal.querySelector('#quick-casting').innerHTML=castingPanel(readQuick(),true);}
function readQuick() {
  const value=id=>modal.querySelector('#'+id).value;
  const wishes=Object.fromEntries(['light','camera','mood','format','limits'].map(key=>[key,['light','camera'].includes(key)?modal.querySelector('[name=wish-'+key+']:checked').value:value('wish-'+key)]));
  const result=quickDraft(value('quick-subject'),value('quick-item'),value('quick-goal'),modal.querySelector('[name=quick-look]:checked').value,{...wishes,subject:value('quick-own'),note:value('quick-note')});
  if(result){result.portrait={...quickPortrait};result.subjectPlans=quickPlans;}
  return result;
}
function previewQuick() {
  const preview=modal.querySelector('#quick-preview');
  if(preview) preview.textContent=buildPrompt('creator',readQuick(),state.lang);

}
const views = {shoot:shootView,home:homeView,creator:builder,editor:builder,moodboard,camera:cameraView,video:videoView,campaign:campaignView,library,academy};
const promptVisibility = typeof IntersectionObserver==='function' ? new IntersectionObserver(entries=>{
  const panel=document.querySelector('#prompt-panel');
  const visible=entries.find(entry=>entry.target===panel);
  if (visible) document.querySelector('.mobile-prompt')?.toggleAttribute('hidden',visible.isIntersecting);
}) : null;
function render({keepFocus=false}={}) {
  promptVisibility?.disconnect();
  const focus = keepFocus ? document.activeElement?.dataset : null;
  shell.innerHTML = navigation()+(menuOpen?'<button class="menu-mask" data-action="menu" aria-label="Закрыть меню"></button>':'')+
    '<div class="page">'+header()+'<main id="workspace" tabindex="-1">'+views[view]()+'</main></div>';
  if (document.querySelector('#prompt-panel')) {
    shell.querySelector('main').classList.add('has-prompt');
    shell.querySelector('main').insertAdjacentHTML('beforeend','<div class="mobile-prompt"><button class="button primary" data-action="jump-prompt">'+icon('spark')+' К промпту '+icon('arrow')+'</button></div>');
  }
  if (document.querySelector('.mobile-prompt')) promptVisibility?.observe(document.querySelector('#prompt-panel'));
  telegram.back(view!=='home');
  refreshPrompt();
  if(view==='library')filterLibrary();
  if (focus?.action) {
    [...shell.querySelectorAll('[data-action]')].find(button=>button.dataset.action===focus.action && button.dataset.id===focus.id && button.dataset.group===focus.group)?.focus({preventScroll:true});
  }
}
function openDialog(html) {
  modal.innerHTML = '<button class="icon-button dialog-close" data-action="close" aria-label="Закрыть">'+icon('close')+'</button>'+html;
  if (!modal.open) modal.showModal();
}
function snapshot() {
  return structuredClone(isBuilder()?draft():state[view]);
}
const captureProject = () => ({view,snapshot:snapshot(),prompts:{ru:getPrompt('ru'),en:getPrompt('en')}});
function record(type,title,project=captureProject()) {
  const {prompts,view:projectView,snapshot:projectSnapshot} = project;
  const previous = state.records.find(item=>item.type===type && item.view===projectView && item.prompts.ru===prompts.ru && item.prompts.en===prompts.en);
  if (type==='history' && previous) {
    previous.time = Date.now();
    state.records = [previous,...state.records.filter(item=>item.id!==previous.id)];
  } else {
    state.records.unshift({id:makeId(),view:projectView,type,title,prompts,snapshot:projectSnapshot,time:Date.now(),favorite:false});
  }
  let count = 0;
  state.records = state.records.filter(item=>item.type!=='history' || item.favorite || ++count<=50);
  return save();
}
async function copy(text) {
  if (!text) return false;
  try { await navigator.clipboard.writeText(text); }
  catch {
    const input = document.createElement('textarea');
    input.value = text;
    input.className = 'clipboard-input';
    (modal.open?modal:document.body).append(input);
    input.select();
    input.setSelectionRange(0,input.value.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    input.remove();
    if (!ok) {
      openDialog('<h2>Копирование вручную</h2><p>Выдели текст и скопируй его в нужный генератор.</p><textarea rows="10" readonly>'+escape(text)+'</textarea>');
      modal.querySelector('textarea').select();
      return false;
    }
  }
  telegram.success();
  notify('Промпт скопирован');
  return true;
}
function titledDialog(kind) {
  const builderTitle = isBuilder() ? draft().brief : state[view].product || state[view].subject;
  const title = kind==='board'?'Сохранить мудборд':'Сохранить проект';
  openDialog('<h2>'+title+'</h2><form id="title-form" data-kind="'+kind+'"><label class="field"><span>Название</span><input name="title" required maxlength="90" value="'+escape(kind==='board'?'':builderTitle?.trim().slice(0,65))+'" placeholder="Например, запуск парфюма"></label>'+
    (kind==='board'?'':'<label class="check-row"><input type="checkbox" name="template"> Сохранить также как шаблон</label>')+
    '<button type="submit" class="button primary">'+icon('save')+' Сохранить</button></form>');
}
const toggle = (list,id) => list.includes(id) ? list.filter(value=>value!==id) : [...list,id];

async function action(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const {action:name,id,group} = button.dataset;
  switch (name) {
    case 'bottle-campaign': {
      if(getPrompt('ru') && !record('saved',state.campaign.product || 'Черновик кампании'))return;
      state.campaign={product:'Флакон из янтарного стекла',audience:'Покупатели предметов для дома',benefit:'Через стекло виден уровень содержимого',identity:'Округлые плечи, матовая чёрная крышка, однотонное стекло без этикетки',formats:['feed','stories'],deliverable:'series',frameNotes:{post:'Рука ставит флакон рядом с льняным полотенцем.',cover:'Флакон внизу кадра, янтарный блик на стене.'}};
      break;
    }
    case 'copy-shot': {
      const shot=campaignShots(state.campaign,state.lang).find(s=>s.id===id);
      if(shot) await copy(shot.prompt);
      return;
    }
    case 'client-brief': {
      const url=URL.createObjectURL(new Blob([clientBrief(state.campaign,state.lang)],{type:'text/html;charset=utf-8'}));
      const link=document.createElement('a');link.href=url;link.download='campaign-brief-'+state.lang+'.html';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return;
    }
    case 'method': {const model=view==='creator'?draft():state[view];model.method=model.method===id?'':id;break;}
    case 'shoot-frame': {
      const n=Number(id),chosen=state.shoot.selected;
      if(!chosen.includes(n)&&chosen.length>=5){notify('Чтобы заменить кадр, сначала сними выбор с одного из пяти.');return;}
      state.shoot.selected=chosen.includes(n)?chosen.filter(i=>i!==n):[...chosen,n];break;
    }
    case 'shoot-anchor-copy': {await copy(anchorPrompt(state.shoot,state.lang));return;}
    case 'shoot-copy': {const f=shootPrompts(state.shoot,state.lang).find(f=>f.id===Number(id));if(f)await copy(f.text);return;}
    case 'shoot-repair': {const text=repairPrompt(state.shoot,Number(id),state.lang);if(text)await copy(text);return;}
    case 'scenario': {
      const model=scenarioDraft(id);
      if(!model) return;
      openDialog('<h2>'+scenarios.find(row=>row[0]===id)[1]+'</h2>'+optionImage('scenario-'+id)+'<p>Создано с нуля · OpenAI Image Generation</p><details><summary>Промпт этого кадра · EN</summary><div class="prompt-text">'+escape(galleryPrompts[id])+'</div></details>'+(id==='listing'?'<details><summary>Изменить только цвет · до и после</summary>'+optionImage('scenario-listing')+optionImage('listing-edit')+'<p>Исходник и результат · OpenAI Image Generation</p><p>Change only the amber glass body to deep emerald green glass. Match the original bottle silhouette, cap, glass thickness, camera position, framing, shadow and background.</p></details>':'')+'<button class="button primary" data-action="apply-scenario" data-id="'+id+'">Сделать свой вариант</button>');
      return;
    }
    case 'apply-scenario': {
      const old=state.drafts.creator;
      const ru=buildPrompt('creator',old,'ru');
      if(ru && !record('saved',old.brief||'Черновик',{view:'creator',snapshot:structuredClone(old),prompts:{ru,en:buildPrompt('creator',old,'en')}})) return;
      state.drafts.creator=scenarioDraft(id);activeGroup.creator='subject';save();modal.close();navigate('creator');return;
    }
    case 'chatgpt': openDialog('<h2>Перенести в ChatGPT</h2><p>Скопируй инструкцию, открой новый чат и вставь её. Если используются референсы, приложи оригиналы фотографий.</p><button class="button primary" data-action="copy-chat">Скопировать для ChatGPT</button> <a class="button outline" href="https://chatgpt.com/" target="_blank" rel="noopener">Открыть ChatGPT</a>');return;
    case 'copy-chat': await copy(currentPrompt);return;
    case 'quick': quickSheet(state.drafts.creator.options.subject?.[0] || 'food'); return;
    case 'home-link':
      if (id==='saved'||id==='favorites') {libraryFilter=id; navigate('library');}
      else navigate(id);
      return;
    case 'apply-quick': {
      const result=readQuick();
      if (!result) return;
      if (currentPrompt && !record('saved',draft().brief || 'Черновик Image Creator')) return;
      state.drafts.creator=result; activeGroup.creator='style'; save(); modal.close(); render();
      document.querySelector('#prompt-panel')?.scrollIntoView({block:'start'}); return;
    }
    case 'use-subject': {
      const source=state.drafts.creator;
      const topic=source.options.subject?.[0];
      if(!topic){notify('Сначала выбери объект в Image Creator');return;}
      const model=view==='editor'?draft():state[view];
      const subjectDraft={...newDraft(),brief:source.brief,briefEn:source.briefEn,options:{subject:[topic]},portrait:source.portrait,subjectPlans:source.subjectPlans,references:source.references};
      model.creatorSubject=Object.fromEntries(['ru','en'].map(lang=>[lang,buildPrompt('creator',subjectDraft,lang).split('\n\n').slice(1).join('\n\n')]));
      break;
    }
    case 'unlink-subject': delete (view==='editor'?draft():state[view]).creatorSubject; break;
    case 'nav': navigate(id); return;
    case 'menu':
      menuOpen = !menuOpen;
      render();
      shell.querySelector(menuOpen?'.sidebar .nav-item.active':'.menu-button')?.focus({preventScroll:true});
      return;
    case 'jump-prompt':
      document.querySelector('#prompt-panel').scrollIntoView({block:'start'});
      document.querySelector('.language-group [aria-pressed="true"]').focus({preventScroll:true});
      return;
    case 'new':
      if (currentPrompt) {
        openDialog('<h2>Начать новый проект?</h2><p>Текущий черновик будет очищен. Сохранённые проекты останутся в Prompt Library.</p><div class="tag-list"><button class="button outline" data-action="close">Отмена</button><button class="button primary" data-action="clear">Новый проект</button></div>');
        return;
      }
      state.drafts[view] = newDraft(); break;
    case 'clear': if(view==='creator') activeGroup.creator='subject'; state.drafts[view] = newDraft(); modal.close(); break;
    case 'example':
      if (currentPrompt) {
        openDialog('<h2>Загрузить пример?</h2><p>Пример заменит текущий черновик.</p><div class="tag-list"><button class="button outline" data-action="close">Отмена</button><button class="button primary" data-action="load-example">Загрузить</button></div>');
        return;
      }
      state.drafts[view] = exampleDraft(view); break;
    case 'load-example': state.drafts[view] = exampleDraft(view); modal.close(); break;
    case 'step': showStep(id); return;
    case 'export-prompt': {
      if (!currentPrompt) return;
      const url = URL.createObjectURL(new Blob([currentPrompt],{type:'text/plain;charset=utf-8'}));
      const link=document.createElement('a');
      link.href=url;
      link.download='creative-studio-'+view+'-'+state.lang+'.txt';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      return;
    }
    case 'group': activeGroup[view] = id; render({keepFocus:true}); return;
    case 'lang': state.lang = id; break;
    case 'select':
      if (view==='moodboard') state.mood.cards = state.mood.cards.includes(group+'/'+id)?state.mood.cards.filter(x=>x!==group+'/'+id):[...state.mood.cards.filter(x=>!x.startsWith(group+'/')),group+'/'+id];
      else selectOption(view==='camera'?state.drafts.creator:draft(),group,id);
      break;
    case 'info': {
      const category = groupById(group);
      const option = category.options.find(item=>item.id===id);
      openDialog('<div class="info-image">'+themeImage(group,option)+'</div><p class="modal-label">'+category.ru+' · '+category.en+'</p><h2>'+option.ru+'</h2><p class="muted">'+option.en+'</p><p>'+option.description+'</p><h3>Когда использовать</h3><p>'+option.use+'</p>');
      return;
    }
    case 'close': modal.close(); return;
    case 'remove-ref': {
      draft().references = draft().references.filter(item=>item.id!==id);
      break;
    }
    case 'copy': {
      const text = currentPrompt;
      const title = (isBuilder()?draft().brief:state[view].subject||state[view].product).trim().slice(0,70) || sections[view][0];
      const project = captureProject();
      if (await copy(text)) record('history',title,project);
      return;
    }
    case 'save': titledDialog('project'); return;
    case 'save-board': titledDialog('board'); return;
    case 'palette': state.mood.colors = [...paletteOptions[id]]; break;
    case 'apply-board': {
      for (const card of state.mood.cards) {
        const [key,option] = card.split('/');
        state.drafts.creator.options[key] = [option];
      }
      state.drafts.creator.boardPalette=[...state.mood.colors];
      save(); navigate('creator'); return;
    }
    case 'platform': state.campaign.formats = toggle(state.campaign.formats,id); break;
    case 'quiz': (state.quiz ||= {})[group]=Number(id);break;
    case 'apply-focus': state.drafts.creator.options.aperture=[id];activeGroup.camera='aperture';break;
    case 'lesson': state.progress[id] = !state.progress[id]; break;
    case 'practice': activeGroup[id] = group; navigate(id); return;
    case 'filter': libraryFilter = id; render({keepFocus:true}); return;
    case 'favorite': {
      const item = state.records.find(entry=>entry.id===id);
      if (item) item.favorite = !item.favorite;
      break;
    }
    case 'compare-record': {
      const first=state.records.find(r=>r.id===compareFirst);
      if(!first||compareFirst===id){compareFirst=compareFirst===id?'':id;render();if(compareFirst)notify('Выбери вторую запись');return;}
      const second=state.records.find(r=>r.id===id);
      if(!second)return;
      const lines=r=>(r.prompts[state.lang]||'').split('\n').filter(x=>x.trim());
      const a=lines(first),b=lines(second);
      const difference=(title,list)=>'<h3>'+escape(title)+'</h3><p>'+list.map(escape).join('<br>')+'</p>';
      compareFirst='';render();
      openDialog('<h2>Сравнение промптов · '+state.lang.toUpperCase()+'</h2>'+(a.join('\n')===b.join('\n')?'<p>Тексты совпадают.</p>':difference(first.title+' · только здесь',a.filter(x=>!b.includes(x)))+difference(second.title+' · только здесь',b.filter(x=>!a.includes(x)))+(!a.some(x=>!b.includes(x))&&!b.some(x=>!a.includes(x))?'<p>Отличается порядок или количество строк.</p>':'')));return;
    }
    case 'open-record': {
      const board = state.boards.find(entry=>entry.id===id);
      const item = state.records.find(entry=>entry.id===id);
      if (board) {
        openDialog('<h2>'+escape(board.title)+'</h2><p>Открытие заменит текущий мудборд.</p><button class="button primary" data-action="restore" data-id="'+id+'">Открыть мудборд</button>');
      }
      if (item) {
        openDialog('<h2>'+escape(item.title)+'</h2><div class="prompt-text record-preview" tabindex="0">'+escape(item.prompts[state.lang])+'</div><div class="tag-list"><button class="button outline" data-action="copy-record" data-id="'+id+'">Копировать '+state.lang.toUpperCase()+'</button><button class="button primary" data-action="restore" data-id="'+id+'">Заменить черновик</button></div>');
      }
      return;
    }
    case 'restore': {
      const board = state.boards.find(entry=>entry.id===id);
      const item = state.records.find(entry=>entry.id===id);
      let destination;
      if (board) { state.mood = structuredClone(board.snapshot); destination='moodboard'; }
      else if (item) {
        destination = item.view;
        if (['creator','editor'].includes(destination)) state.drafts[destination] = structuredClone(item.snapshot);
        else state[destination] = structuredClone(item.snapshot);
      }
      if (destination) { save(); modal.close(); navigate(destination); }
      return;
    }
    case 'copy-record': {
      const item = state.records.find(entry=>entry.id===id);
      if (item) await copy(item.prompts[state.lang]);
      return;
    }
    case 'delete':
      openDialog('<h2>Удалить запись?</h2><p>Запись будет удалена из библиотеки.</p><div class="tag-list"><button class="button outline" data-action="close">Отмена</button><button class="button danger" data-action="confirm-delete" data-id="'+id+'">Удалить</button></div>');
      return;
    case 'confirm-delete':
      state.records = state.records.filter(item=>item.id!==id);
      state.boards = state.boards.filter(item=>item.id!==id);
      modal.close();
      break;
    default:return;
  }
  save();
  render({keepFocus:true});
}
document.addEventListener('click',action);
document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && menuOpen && !modal.open) {
    menuOpen = false;
    render();
    shell.querySelector('.menu-button')?.focus();
  }
});
modal.addEventListener('input',previewQuick);
document.addEventListener('input',event=>{
  const input=event.target;
  if(input.matches('[data-look-search],[data-look-filter]')){
    const root=input.closest('details'),q=root.querySelector('[data-look-search]').value.trim().toLocaleLowerCase(),family=root.querySelector('[data-look-filter]').value;
    let count=0;
    for(const card of root.querySelectorAll('[data-look-family]')){
      card.hidden=!!(family&&family!==card.dataset.lookFamily)||!card.textContent.toLocaleLowerCase().includes(q);
      if(!card.hidden)count++;
    }
    root.querySelector('[data-look-count]').textContent=count?'Найдено: '+count:'Подходящих направлений нет.';return;
  }
  if(input.id==='library-search'){librarySearch=input.value;filterLibrary();return;}
  if (input.dataset.color!==undefined) {
    state.mood.colors[Number(input.dataset.color)] = input.value;
    input.nextElementSibling.textContent = input.value.toUpperCase();
    save();
  }
  if(input.dataset.frameNote){(state.campaign.frameNotes ||= {})[input.dataset.frameNote]=input.value;save();refreshPrompt();return;}
  if(input.dataset.field==='deliverable'&&input.dataset.target==='campaign'){state.campaign.deliverable=input.value;save();render();return;}
  const {field,target} = input.dataset;
  if (!field) return;
  const model = target==='draft' ? draft() : state[target];
  if (target==='draft' && ['brief','concept','exclusions'].includes(field) && model[field]!==input.value && model[field+'En']) {
    model[field+'En']='';
    const translation=document.querySelector('[data-field="'+field+'En"]');
    if (translation) translation.value='';
    notify('Бриф изменён. Английскую формулировку можно обновить в полях EN.');
  }
  model[field] = input.value;
  save();
  refreshPrompt();
});
document.addEventListener('change',event=>{
  const input=event.target;
  const shootFiles={
    'shoot-photo':'identityFile','shoot-identity':'identityFile','shoot-wardrobe':'wardrobeFile','shoot-body':'bodyFile','shoot-anchor':'anchorFile'
  };
  if(shootFiles[input.id]){if(input.files[0]){state.shoot[shootFiles[input.id]]=input.files[0].name;save();render();}return;}
  if(input.dataset.shootIssue){
    const id=Number(input.dataset.frame), key=input.dataset.shootIssue;
    const list=(state.shoot.issues ||= {})[id] ||= [];
    state.shoot.issues[id]=input.checked?[...new Set([...list,key])]:list.filter(item=>item!==key);
    save();
    const details=input.closest('details'),count=state.shoot.issues[id].length;
    const summary=details?.querySelector('summary'),button=details?.querySelector('[data-action="shoot-repair"]');
    if(summary)summary.textContent='Проверить результат'+(count?' · проблем: '+count:'');
    if(button){button.disabled=!count;button.classList.toggle('primary',!!count);button.classList.toggle('subtle',!count);}
    return;
  }
  if(input.dataset.shootSetting){const id=input.dataset.frame;
    const obj=id===''?state.shoot.settings:(state.shoot.frames[id] ||= {});
    obj[input.dataset.shootSetting]=Number(input.value);save();refreshPrompt();return;}
  if(input.dataset.decision){
    const {decision,topic}=input.dataset;
    const quick=modal.contains(input);
    const plans=quick?quickPlans:(draft().subjectPlans ||= {});
    const picks=plans[topic] ||= {};
    picks[decision]=input.value;
    (picks._explicit ||= {})[decision]=true;
    if(quick){updateQuickCasting();previewQuick();}else{save();render();}
    return;
  }
  if(input.dataset.cast){
    if(modal.contains(input)){quickPortrait=chooseCharacter(quickPortrait,input.dataset.cast,input.value);updateQuickCasting();previewQuick();}
    else {draft().portrait=chooseCharacter(draft().portrait,input.dataset.cast,input.value);save();render();}
    return;
  }
  if(input.id==='quick-goal'){updateQuickCasting();previewQuick();return;}
  if (input.id==='quick-subject') {
    for (const frame of modal.querySelectorAll('.theme-frame')) {
      const key=frame.dataset.themeGroup;
      const option=groupById(key).options.find(item=>item.id===frame.dataset.themeId);
      frame.outerHTML=themeImage(key,option,input.value);
    }
    modal.querySelector('#quick-item').innerHTML=subjects[input.value].map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('');
    updateQuickCasting();previewQuick(); return;
  }
  if (input.id==='shot-step') { showStep(input.value); return; }
  if (input.dataset.reference) {
    const ref = draft().references.find(item=>item.id===input.dataset.reference);
    if (ref) ref.role = input.value;
  } else if (input.id==='reference-file') {
    const images = [...input.files].filter(file=>file.type.startsWith('image/'));
    const slots = Math.max(0,8-draft().references.length);
    for (const file of images.slice(0,slots)) {
      const id = makeId();
      references.set(id,URL.createObjectURL(file));
      draft().references.push({id,name:file.name,subject:view==='creator'?draft().options.subject?.[0]:undefined,role:view==='editor'&&!draft().references.length?'base':view==='creator'&&draft().options.subject?.includes('person')&&draft().portrait?.source==='ref'?'person':'product'});
    }
    if (images.length>slots) notify('Можно добавить до восьми референсов.');
  } else return;
  save();
  render();
});
document.addEventListener('submit',event=>{
  if (event.target.id!=='title-form') return;
  event.preventDefault();
  const data = new FormData(event.target);
  const title = data.get('title').trim();
  if (!title) {
    notify('Укажи название.');
    return;
  }
  let saved;
  if (event.target.dataset.kind==='board') {
    state.boards.unshift({id:makeId(),title,time:Date.now(),snapshot:structuredClone(state.mood)});
    saved = save();
  } else {
    saved = record('saved',title);
    if (data.has('template')) saved = record('templates',title);
  }
  modal.close();
  if (saved) notify('Сохранено');
});
window.addEventListener('pagehide',event=>{
  if (event.persisted) return;
  for (const url of references.values()) URL.revokeObjectURL(url);
  references.clear();
});
render();
const sharedScenario=new URLSearchParams(location.search).get('scenario');
if(scenarios.some(([id])=>id===sharedScenario)){
  navigate('home');
  shell.querySelector('[data-action="scenario"][data-id="'+sharedScenario+'"]')?.click();
}
