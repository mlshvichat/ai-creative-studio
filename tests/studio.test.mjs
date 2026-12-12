import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { allGroups } from '../app/catalog.mjs';
import { buildPrompt, conflict, exampleDraft, newDraft, selectOption } from '../app/engine.mjs';
import { repository } from '../app/storage.mjs';
import { initializeTelegram } from '../app/telegram.mjs';

test('every visual choice has two names, two prompt clauses, usage and an image',async ()=>{
  for (const group of allGroups) {
    assert.equal(new Set(group.options.map(option=>option.id)).size,group.options.length,group.id);
    for (const option of group.options) {
      for (const field of ['ru','en','description','use','promptRu','promptEn']) {
        assert.ok(option[field].trim(),group.id+'/'+option.id+'/'+field);
      }
      await access(new URL('../app/assets/'+option.image+'.webp',import.meta.url));
    }
  }
});

test('blank drafts produce no prompt; choices immediately populate it in both languages',()=>{
  const draft = newDraft();
  assert.equal(buildPrompt('creator',draft),'');
  assert.equal(selectOption(draft,'style','cinema'),true);
  assert.match(buildPrompt('creator',draft,'ru'),/Кинематографичная подача/);
  assert.match(buildPrompt('creator',draft,'en'),/Cinematic treatment/);
  assert.ok(selectOption(draft,'style','minimal'));
  assert.doesNotMatch(buildPrompt('creator',draft,'en'),/Cinematic treatment/);
  assert.ok(selectOption(draft,'style','minimal'));
  assert.equal(buildPrompt('creator',draft),'');
});

test('editor blocks mutually exclusive edits regardless of selection order',()=>{
  for (const [first,second] of [
    [['protect','frame'],['changes','reframe']],
    [['depth','spot'],['changes','background']],
    [['depth','spot'],['changes','reframe']]
  ]) {
    for (const [a,b] of [[first,second],[second,first]]) {
      const draft = newDraft();
      assert.ok(selectOption(draft,...a));
      assert.ok(conflict(draft,...b));
      assert.equal(selectOption(draft,...b),false);
      assert.ok(selectOption(draft,...a));
      assert.ok(selectOption(draft,...b));
    }
  }
});

test('editor safeguards remain compatible with geometry restoration and color grading',()=>{
  const draft = exampleDraft('editor');
  assert.ok(selectOption(draft,'changes','geometry'));
  assert.ok(selectOption(draft,'changes','grade'));
  const prompt = buildPrompt('editor',draft,'en');
  assert.match(prompt,/Restore proportions/);
  assert.match(prompt,/Preserve the original product color/);
  assert.doesNotMatch(prompt,/Create an image/);
});

test('translated input takes precedence and repeated reference roles appear once',()=>{
  const draft = exampleDraft('creator');
  draft.references = [{role:'product'},{role:'product'},{role:'style'}];
  draft.brief = 'Русский текст';
  draft.briefEn = 'Custom English brief';
  const prompt = buildPrompt('creator',draft,'en');
  assert.match(prompt,/Custom English brief/);
  assert.doesNotMatch(prompt,/Русский текст/);
  assert.equal((prompt.match(/from the attached product reference/g) || []).length,1);
});

test('local repository restores project settings and recovers from invalid JSON',()=>{
  const values = new Map();
  Object.defineProperty(globalThis,'localStorage',{
    configurable:true,
    value:{setItem:(key,value)=>values.set(key,value), getItem:key=>values.get(key)}
  });
  const state = repository.load();
  state.drafts.creator = exampleDraft('creator');
  state.progress.light = true;
  assert.equal(repository.save(state),true);
  assert.deepEqual(repository.load(),state);
  state.drafts.creator.subjectPlans={vehicle:{source:'new',3:'a',4:'a'}};
  repository.save(state);
  assert.equal(repository.load().drafts.creator.subjectPlans.vehicle[4],undefined);
  values.set('creative-studio.v1','{');
  assert.deepEqual(repository.load().drafts.creator,newDraft());
  delete globalThis.localStorage;
});

test('Telegram adapter calls readiness, resizing, back and insets using the SDK contract',()=>{
  const calls = [];
  globalThis.location = {hash:'#tgWebAppPlatform=ios'};
  globalThis.document = {
    querySelector:()=>null,
    documentElement:{style:{setProperty:(key,value)=>calls.push([key,value])}}
  };
  globalThis.Telegram = { WebApp:{
    initData:'test',
    ready:()=>calls.push('ready'),
    expand:()=>calls.push('expand'),
    contentSafeAreaInset:{top:36},
    safeAreaInset:{top:20,bottom:14},
    BackButton:{onClick:callback=>callback(),show:()=>calls.push('show')},
    HapticFeedback:{notificationOccurred:value=>calls.push(value)}
  }};
  const bridge = initializeTelegram(()=>calls.push('back'));
  bridge.back(true);
  bridge.success();
  for (const value of ['ready','expand','back','show','success']) assert.ok(calls.includes(value));
  assert.deepEqual(calls.filter(value=>Array.isArray(value)),[['--tg-top','36px'],['--tg-right','0px'],['--tg-bottom','14px'],['--tg-left','0px']]);
  for (const name of ['Telegram','document','location']) delete globalThis[name];
});

test('production direction follows the subject, allows override and stays out of manual mode',()=>{
  const draft = newDraft();
  draft.brief='Рено Симбол на золотых дисках';
  assert.match(buildPrompt('creator',draft),/перспективу дисков/);
  draft.direction='product';
  assert.match(buildPrompt('creator',draft,'en'),/material junctions/);
  assert.doesNotMatch(buildPrompt('creator',draft),/перспективу дисков/);
  draft.direction='manual';
  assert.doesNotMatch(buildPrompt('creator',draft),/Исполнение:/);
  assert.doesNotMatch(buildPrompt('editor',draft),/Исполнение:/);
});

test('visual choices alone produce a bilingual brief with subject, concept, light and constraints',()=>{
  const draft=newDraft();
  for(const [group,id] of [['subject','food'],['idea','moment'],['light','soft'],['limits','noType']]) assert.ok(selectOption(draft,group,id));
  assert.match(buildPrompt('creator',draft),/Свежеприготовленное блюдо/);
  const prompt=buildPrompt('creator',draft,'en');
  for(const phrase of ['Freshly prepared dish','candid moment','diffused','Omit lettering']) assert.ok(prompt.includes(phrase));
  assert.doesNotMatch(prompt,/car body|wheel|Automobile/i);
});

test('creative preferences override the default look and persist in bilingual output',async()=>{
  const {quickDraft}=await import('../app/quick.mjs');
  const draft=quickDraft('food',0,'ad','natural',{subject:'Fig tart',note:'Show the cut edge',light:'hard',camera:'top',format:'wide',limits:'noType'});
  for(const lang of ['ru','en']){
    const prompt=buildPrompt('creator',draft,lang);
    for(const phrase of ['Fig tart','Show the cut edge','16:9']) assert.ok(prompt.includes(phrase));
  }
  assert.deepEqual(draft.options.light,['hard']);
  assert.doesNotMatch(buildPrompt('creator',draft,'en'),/diffused side key|lemon tart/i);
});

test('portrait source gates age, restyling, reference and moment in both languages',()=>{
  const d=newDraft();
  d.options={subject:['person'],idea:['moment']};
  d.references=[{role:'person',name:'hero.jpg'}];
  d.portrait={source:'ref',face:'keep',hairRule:'keep',clothesRule:'change',age:'older',hair:'bob',outfit:'denim',action:'pause'};
  assert.match(buildPrompt('creator',d,'en'),/Preserve facial identity/);
  assert.match(buildPrompt('creator',d,'en'),/denim jacket/);
  assert.doesNotMatch(buildPrompt('creator',d,'en'),/75 years|Chin-length/);
  assert.match(buildPrompt('creator',d),/герой|hero.jpg/);
  d.portrait.source='new';
  assert.match(buildPrompt('creator',d),/Около 75 лет/);
  assert.doesNotMatch(buildPrompt('creator',d),/hero.jpg|Сохранить черты/);
  d.options.subject=['food'];
  assert.doesNotMatch(buildPrompt('creator',d,'en'),/denim jacket|Pauses before/);
});

test('all six subject briefs isolate the source, preserved attributes and replacement choices',async()=>{
  const {subjectDecisions}=await import('../app/catalog.mjs');
  for(const [topic,rows] of Object.entries(subjectDecisions)){
    const d=newDraft();
    d.options.subject=[topic];
    d.references=[{role:'product',name:'sample.webp',subject:topic}];
    d.subjectPlans={[topic]:{source:'ref',0:'b'}};
    for(const lang of ['ru','en']){
      const prompt=buildPrompt('creator',d,lang);
      assert.ok(prompt.includes(rows[0][lang==='ru'?4:5]));
      assert.ok(prompt.includes('sample.webp'));
    }
    d.subjectPlans[topic].source='new';
    assert.doesNotMatch(buildPrompt('creator',d),/sample.webp|Сохрани по исходному фото/);
    d.options.subject=['person'];
    assert.doesNotMatch(buildPrompt('creator',d),/sample.webp|Решения об объекте/);
  }
});

test('gallery prompts match the prompts used for generation, reference wheel changes stay independent',async()=>{
  const {galleryPrompts,scenarios,scenarioDraft}=await import('../app/quick.mjs');
  const {subjectPlan}=await import('../app/catalog.mjs');
  for(const [id] of scenarios) assert.equal(buildPrompt('creator',scenarioDraft(id),'en'),galleryPrompts[id]);
  assert.ok(!scenarios.some(([id])=>id==='dealer'));
  const d=newDraft();d.options={subject:['vehicle']};d.subjectPlans={vehicle:{source:'ref',3:'keep',4:'a'}};
  const text=buildPrompt('creator',d,'en');
  assert.match(text,/Retain wheel spoke design/);assert.match(text,/Gold wheel finish/);
  const neutral={options:{subject:['vehicle']},subjectPlans:{vehicle:{source:'new',3:'a'}}};
  assert.match(subjectPlan(neutral,true).join('\n'),/Multi-spoke wheels/);
  assert.doesNotMatch(subjectPlan(neutral,true).join('\n'),/Gold/);
});

test('client brief escapes customer input and keeps shot directions separate',async()=>{
  const {clientBrief,campaignShots}=await import('../app/campaign.mjs');
  const c={product:'Test <b>vase</b>',identity:'Amber',frameNotes:{post:'Linen'}};
  const shots=campaignShots(c,'en');
  assert.deepEqual(shots.map(s=>s.ratio),['1:1','4:5','9:16']);
  assert.ok(shots.every(s=>s.prompt.includes('Amber')));
  assert.deepEqual(shots.map(s=>s.prompt.includes('Linen')),[false,true,false]);
  assert.ok(clientBrief(c,'en').includes('&lt;b&gt;vase'));assert.ok(!clientBrief(c,'en').includes('<b>vase'));
});

test('shot scale, local edit boundaries and timing work on an otherwise empty draft',async()=>{
  const {timedBeats}=await import('../app/workshop.mjs');
  const draft=newDraft();
  draft.shotSize='detail';assert.match(buildPrompt('creator',draft,'en'),/distinguishing detail/);
  draft.editArea='clothing';assert.match(buildPrompt('editor',draft,'en'),/garment/);
  assert.doesNotMatch(buildPrompt('creator',draft,'en'),/garment/);
  draft.boardPalette=['#ff0000','#ffffff'];assert.match(buildPrompt('creator',draft,'ru'),/#ff0000, #ffffff/);
  assert.deepEqual(timedBeats('A\n\nB\nC',8),['0–2.67 s · A','2.67–5.33 s · B','5.33–8 s · C']);
});

test('portrait series keeps shared reference rules in every shot and isolates direction',async()=>{
 const {freshShoot,shootPrompts}=await import('../app/shoot.mjs');
 const s=freshShoot();s.file='ref.jpg';
 for(const lang of ['ru','en']){
   const before=shootPrompts(s,lang);assert.equal(before.length,5);
   s.frames[2]={gaze:2};const after=shootPrompts(s,lang);
   assert.ok(after.every(f=>f.text.includes('ref.jpg')));
   assert.deepEqual(after.map((f,i)=>f.text!==before[i].text),[false,false,true,false,false]);
   delete s.frames[2];
 }
});

test('portrait production requires role-specific references and an approved anchor',async()=>{
 const {freshShoot,shootReadiness,anchorPrompt,shootPrompts}=await import('../app/shoot.mjs');
 const s=freshShoot();
 assert.deepEqual(shootReadiness(s).map(x=>x.level),['error','error','warn','warn']);
 Object.assign(s,{identityFile:'face.jpg',wardrobeFile:'look.jpg',bodyFile:'body.jpg',anchorFile:'approved.webp'});
 assert.ok(shootReadiness(s).every(x=>x.level==='ok'));
 const anchor=anchorPrompt(s,'en');
 for(const phrase of ['IDENTITY · face.jpg','WARDROBE · look.jpg','BODY · body.jpg','APPROVED ANCHOR · approved.webp','do not proceed'])assert.ok(anchor.includes(phrase));
 const prompt=shootPrompts(s,'en')[0].text;
 for(const phrase of ['LOCKED ATTRIBUTES','HIGHER PRIORITY THAN STYLE','button count','do not invent it','ALLOWED CHANGES','ACCEPTANCE TEST'])assert.ok(prompt.includes(phrase));
});

test('repair prompt changes only failed criteria and locks accepted work',async()=>{
 const {freshShoot,repairPrompt}=await import('../app/shoot.mjs');
 const s=freshShoot();Object.assign(s,{identityFile:'face.jpg',anchorFile:'approved.webp'});
 s.issues={2:['identity','hands']};
 const repair=repairPrompt(s,2,'en');
 assert.match(repair,/Locally correct/);
 assert.match(repair,/facial geometry/);
 assert.match(repair,/hand and finger anatomy/);
 assert.match(repair,/LOCK EVERYTHING ALREADY ACCEPTED/);
 assert.match(repair,/Wardrobe/);
 assert.doesNotMatch(repair,/Correct only light direction/);
 assert.equal(repairPrompt(s,1,'en'),'');
});

test('visual methods produce bilingual instructions only in supported modes',async()=>{
 const {methodText,visualMethods}=await import('../app/methods.mjs');
 for(const m of visualMethods) for(const lang of ['ru','en']) for(const mode of ['creator','shoot','video'])
   assert.equal(Boolean(methodText(m.id,mode,lang)),m.modes.includes(mode));
 const d=newDraft();d.method='layers';
 assert.match(buildPrompt('creator',d,'en'),/foreground/);
 assert.equal(buildPrompt('editor',d,'en'),'');
 assert.match(methodText('observed','shoot','en'),/Do not invent an occupation or random props/);
});
