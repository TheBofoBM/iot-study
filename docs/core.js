export const STORAGE_KEY='iot-study:v1';
export const dayKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
export const emptyState=()=>({version:1,completed:[],notes:{},cards:{},favorites:[],history:[],mistakes:[],activity:{},activeQuiz:null,theme:'light',lastLesson:null});
export function normalizeState(input,lessons,cards,questions){
  if(!input||input.version!==1||typeof input!=='object')throw new Error('Este archivo no es un respaldo compatible de IoT Study.');
  const lessonIds=new Set(lessons.map(x=>x.id)),cardIds=new Set(cards.map(x=>x.id)),qIds=new Set(questions.map(x=>x.id));
  const ids=(a,set)=>Array.isArray(a)?[...new Set(a.filter(x=>set.has(x)))]:[];
  const state=emptyState();state.completed=ids(input.completed,lessonIds);state.favorites=ids(input.favorites,cardIds);state.mistakes=ids(input.mistakes,qIds);
  state.theme=input.theme==='dark'?'dark':'light';state.lastLesson=lessonIds.has(input.lastLesson)?input.lastLesson:null;
  for(const [k,v] of Object.entries(input.notes||{}))if(lessonIds.has(k)&&typeof v==='string')state.notes[k]=v.slice(0,30000);
  for(const [k,v] of Object.entries(input.cards||{}))if(cardIds.has(k)&&v&&Number.isFinite(v.due)&&v.due>=0&&['again','hard','good','easy'].includes(v.rating))state.cards[k]={due:v.due,rating:v.rating,interval:Number.isFinite(v.interval)?Math.max(0,v.interval):0,reviews:Number.isFinite(v.reviews)?Math.max(0,Math.floor(v.reviews)):0};
  for(const [k,v] of Object.entries(input.activity||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isFinite(v)&&v>=0)state.activity[k]=Math.floor(v);
  const cleanItems=items=>items.map(i=>({...i,answer:questions.find(q=>q.id===i.id).answer,checked:!!i.checked}));
  state.history=Array.isArray(input.history)?input.history.filter(h=>h&&/^exam-\d+$/.test(h.id)&&Number.isFinite(h.date)&&['practice','exam'].includes(h.mode)&&Array.isArray(h.items)&&h.items.length>0&&h.items.every(item=>validQuizItem(item,qIds,questions))).slice(0,100).map(h=>{const items=cleanItems(h.items);return {...h,items,score:grade(items).percent};}):[];
  const q=input.activeQuiz;
  if(q&&/^exam-\d+$/.test(q.id)&&['practice','exam'].includes(q.mode)&&Array.isArray(q.items)&&q.items.length&&q.items.every(i=>validQuizItem(i,qIds,questions))&&Number.isInteger(q.index)&&q.index>=0&&q.index<q.items.length&&Number.isFinite(q.started)&&(!q.deadline||Number.isFinite(q.deadline)))state.activeQuiz={...q,items:cleanItems(q.items)};
  return state;
}
function validQuizItem(item,ids,questions){const q=questions.find(q=>q.id===item?.id);return q&&ids.has(item.id)&&Array.isArray(item.options)&&item.options.length===4&&new Set(item.options).size===4&&[q.answer,...q.wrong].every(a=>item.options.includes(a))&&(item.selected===null||Number.isInteger(item.selected)&&item.selected>=0&&item.selected<4);}
export function shuffle(values,random=Math.random){const list=[...values];for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
export function createQuiz(questions,{unit='all',count=10,mode='practice',minutes=0,onlyIds=null}={},now=Date.now(),random=Math.random){
  const pool=questions.filter(q=>(unit==='all'||unit==='priority'&&q.priority||q.unit===unit)&&(!onlyIds||onlyIds.includes(q.id)));
  const coverage=unit==='priority'?[...new Set(pool.map(q=>q.priorityGroup).filter(Boolean))]:[];
  const guaranteed=shuffle(coverage,random).slice(0,count).map(group=>shuffle(pool.filter(q=>q.priorityGroup===group),random)[0]);
  const remaining=shuffle(pool.filter(q=>!guaranteed.includes(q)),random).slice(0,Math.max(0,count-guaranteed.length));
  const selected=shuffle([...guaranteed,...remaining],random);
  if(!selected.length)throw new Error('No hay preguntas disponibles para esta selección.');
  return {id:'exam-'+now,mode,unit,started:now,deadline:mode==='exam'&&minutes>0?now+minutes*60000:null,index:0,items:selected.map(q=>({id:q.id,options:shuffle([q.answer,...q.wrong],random),answer:q.answer,selected:null,checked:false}))};
}
export function grade(items){const correct=items.filter(i=>i.selected!==null&&i.options[i.selected]===i.answer).length;const answered=items.filter(i=>i.selected!==null).length;return {correct,total:items.length,answered,wrong:items.length-correct,percent:items.length?Math.round(correct/items.length*100):0};}
export function scheduleCard(previous,rating,now=Date.now()){
  if(!['again','hard','good','easy'].includes(rating))throw new Error('Valoración desconocida.');
  const last=previous?.interval||0;const minute=60000,day=86400000;
  const interval=rating==='again'?minute:rating==='hard'?10*minute:rating==='good'?Math.max(day,Math.round(last*2)):Math.max(4*day,Math.round(last*3));
  return {rating,due:now+interval,interval,reviews:(previous?.reviews||0)+1};
}
export function getCards(cards,state,{unit='all',filter='due'}={},now=Date.now()){
  return cards.filter(c=>(unit==='all'||unit==='priority'&&c.priority||c.unit===unit)&&(filter==='all'||filter==='due'&&(!state.cards[c.id]||state.cards[c.id].due<=now)||filter==='hard'&&['again','hard'].includes(state.cards[c.id]?.rating)||filter==='saved'&&state.favorites.includes(c.id))).sort((a,b)=>(state.cards[a.id]?.due||0)-(state.cards[b.id]?.due||0));
}
export function streak(activity,today=new Date()){
  const d=new Date(today.getFullYear(),today.getMonth(),today.getDate());let n=0;if(!activity[dayKey(d)])d.setDate(d.getDate()-1);while(activity[dayKey(d)]>0){n++;d.setDate(d.getDate()-1);}return n;
}
export const searchable=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bwi[\s\u2010-\u2015-]?fi\b/g,'wifi');
