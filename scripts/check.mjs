import {sources,units,lessons,questions,cards,glossary} from '../docs/content.js';
import {readFile,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {diagramHTML,lessonDiagrams} from '../docs/priority-view.js';
const unique=(list,name)=>assert.equal(new Set(list.map(x=>x.id)).size,list.length,'IDs repetidos: '+name);
for(const [name,list] of Object.entries({sources,units,lessons,questions,cards}))unique(list,name);
const docs=JSON.parse(await readFile(new URL('../docs/materiales/texto.json',import.meta.url),'utf8'));
for(const s of sources){assert.ok((await stat(new URL('../docs/materiales/'+s.file,import.meta.url))).size>0);assert.equal(docs.find(d=>d.id===s.id).pages.length,s.pages);}
for(const l of lessons){assert.ok(units.some(u=>u.id===l.unit));assert.ok(l.paragraphs.length&&l.points.length&&l.example&&l.refs.length);for(const r of l.refs){const s=sources.find(s=>s.id===r.source);assert.ok(s);assert.ok(r.from>=1&&r.to>=r.from&&r.to<=s.pages);}}
for(const q of questions){assert.ok(lessons.some(l=>l.id===q.lesson&&l.unit===q.unit));assert.equal(q.wrong.length,3);assert.equal(new Set([q.answer,...q.wrong]).size,4);assert.ok(q.explanation);}
for(const u of units){assert.ok(lessons.some(l=>l.unit===u.id));assert.ok(questions.filter(q=>q.unit===u.id).length>=8);}
for(const l of lessons)assert.ok(questions.some(q=>q.lesson===l.id),'Lección sin preguntas: '+l.id);
for(const c of cards)assert.ok(lessons.some(l=>l.id===c.lesson));
for(const q of questions.filter(q=>q.diagram))assert.ok(diagramHTML(q.diagram,{identify:true}).includes('data-diagram="'+q.diagram+'"'),'Diagrama no disponible: '+q.diagram);
for(const [lesson,key] of Object.entries(lessonDiagrams)){assert.ok(lessons.some(l=>l.id===lesson));assert.ok(diagramHTML(key));}
for(const g of glossary)assert.ok(lessons.some(l=>l.id===g.lesson));
for(const f of ['index.html','styles.css','priority.css','app.js','content.js','priority-content.js','priority-view.js','core.js','icon.svg','.nojekyll'])await stat(new URL('../docs/'+f,import.meta.url));
console.log(`Contenido verificado: ${sources.length} PDFs, ${sources.reduce((n,s)=>n+s.pages,0)} páginas, ${units.length} temas, ${lessons.length} lecciones, ${questions.length} preguntas, ${cards.length} tarjetas, ${glossary.length} términos.`);
