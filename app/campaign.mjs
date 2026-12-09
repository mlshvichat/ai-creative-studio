export const campaignFrames = [
  ['catalog','Карточка товара','Product listing','1:1','scenario-listing','Покажи товар целиком на нейтральном фоне. Передай точный цвет и фактуру.','Show the whole product on neutral ground with accurate color and texture.'],
  ['post','Рекламный пост','Campaign post','4:5','campaign-post','Помести товар в ситуацию использования. Подчеркни указанную в брифе пользу.','Place the product in a use context and highlight the benefit specified in the brief.'],
  ['cover','Вертикальная обложка','Vertical cover','9:16','campaign-cover','Выдели характерную деталь. Оставь свободное поле сверху.','Feature a distinguishing detail and leave clear headline space above.']
];
export function campaignShots(c,lang='ru'){
  if(![c.product,c.creatorSubject?.[lang]].some(v=>v?.trim())) return [];
  const en=lang==='en';
  return campaignFrames.map(([id,ru,eng,ratio,image,ruTask,enTask])=>{
    const title=en?eng:ru;
    const fields=[[en?'Product':'Товар',c.product],[en?'Audience':'Аудитория',c.audience],[en?'Benefit':'Польза',c.benefit],[en?'Visual identity':'Общие требования',c.identity],[en?'Frame direction':'Пожелание к кадру',c.frameNotes?.[id]]];
    const prompt=[en?'Create a commercial photograph.':'Создай рекламную фотографию.',title+' · '+ratio,c.creatorSubject?.[lang],...fields.filter(([,v])=>v?.trim()).map(([k,v])=>k+': '+v.trim()),en?enTask:ruTask,en?'Keep product geometry, packaging and brand colors consistent throughout the series.':'Сохрани геометрию товара, упаковку и фирменные цвета во всей серии.'].filter(Boolean).join('\n');
    return {id,title,ratio,image,prompt};
  });
}
export function clientBrief(c,lang){
  const en=lang==='en';
  const html=value=>String(value||'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const title=c.product || (en?'Campaign brief':'Бриф кампании');
  return '<!doctype html><html lang="'+(en?'en':'ru')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html(title)+'</title><style>body{font:16px/1.55 system-ui;color:#23232a;max-width:760px;margin:auto;padding:32px 20px}header{border-bottom:4px solid #79813c}article{break-inside:avoid;border-bottom:1px solid #bbb;padding:16px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}small{color:#595959}</style><header><small>AI Creative Studio</small><h1>'+html(title)+'</h1></header>'+campaignShots(c,lang).map(s=>'<article><h2>'+html(s.title)+' · '+html(s.ratio)+'</h2><pre>'+html(s.prompt)+'</pre></article>').join('')+'</html>';
}
