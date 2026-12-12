import { freshShoot } from './shoot.mjs';
import { newDraft } from './engine.mjs';

const key = 'creative-studio.v1';
const defaults = () => ({
  version:1, shoot:freshShoot(), lang:'ru', drafts:{creator:newDraft(),editor:newDraft()},
  records:[], boards:[], progress:{}, mood:{cards:[],colors:['#ebff95','#432238','#a64f63','#141319']},
  video:{subject:'',motion:'Static shot',action:'',ratio:'9:16',duration:'6',scenes:'',transition:'Cut'},
  campaign:{product:'',audience:'',benefit:'',identity:'',formats:['feed'],deliverable:'series'}
});

export const repository = {
  load() {
    const initial = defaults();
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.version !== 1) return initial;
      const vehicle=saved.drafts?.creator?.subjectPlans?.vehicle;
      if(vehicle && !vehicle._explicit?.[4] && ['a','b'].includes(vehicle[4]) && vehicle[4]===vehicle[3]) delete vehicle[4];
      return {...initial, ...saved, shoot:{...initial.shoot,...saved.shoot,settings:{...initial.shoot.settings,...saved.shoot?.settings},frames:{...initial.shoot.frames,...saved.shoot?.frames},issues:{...initial.shoot.issues,...saved.shoot?.issues}},drafts:{...initial.drafts,...saved.drafts}};
    } catch { return initial; }
  },
  save(state) {
    try {
      localStorage.setItem(key,JSON.stringify(state));
      return true;
    } catch { return false; }
  }
};

export const makeId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
