import { parse, norm, spell, endingFeatures, matchesText, describe, buildDictionary, LETTERS, MOV, VN } from './rhyme.js';

export function start(rows) {
'use strict';
const $=id=>document.getElementById(id), ar=new Intl.NumberFormat('ar-EG'), col=new Intl.Collator('ar'), str=(x)=>ar.format(x);
const data=buildDictionary(rows);
let textGroup='', zoom=25, current=[], report=[], lastFilterSignature='';
function extractInput(x){return x.trim().split(/\s+/u).filter(y=>LETTERS.test(y)).at(-1)||'';}
function opt(q){const v=$('ending').value;if(v!=='auto')return v;const x=q.a.at(-1);return x&&x.b!=='ة'&&[...x.m].some(c=>MOV.test(c))?x.v:'stop';}
function compare(a,b,s){
 const rr=(a.r||95000)-(b.r||95000), hh=col.compare(a.s,b.s)||col.compare(a.f,b.f), pp=(a.p||1000)-(b.p||1000);
 if(s==='abc')return hh;
 if(s==='short')return a.L-b.L||rr||hh;
 if(s==='common')return rr||pp||a.c%2-b.c%2||hh;
 return pp||rr||a.c%2-b.c%2||hh;
}
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function hcount(rows){const distinct=new Set(rows.map(x=>x.s)).size;return `${str(distinct)} كلمة${distinct!==rows.length?` · ${str(rows.length)} صيغة`:''}`;}
function renderGroups(){
 const root=$('groups');root.replaceChildren();
 const visible=textGroup?current.filter(x=>x.key===textGroup):current;
 const r=visible.flatMap(x=>x.rows);
 $('count').textContent=hcount(r);$('count').dataset.forms=r.length;$('count').dataset.words=new Set(r.map(x=>x.s)).size;
 report=visible.map(x=>({key:x.key,label:x.label,forms:x.rows.length,examples:x.rows.slice(0,8).map(w=>w.f)}));
 if(!r.length){root.append(make('p','notice','مفيش نتائج بالفلاتر دي. جرّب نهاية أقصر أو شيل فلتر.'));return;}
 const first=visible.slice(0,8);
 function add(g,ix){
   const sect=make('section','group'), btn=make('button','grouphead'), d=make('div','groupbody'), list=make('ul','words'), title=make('span','gtitle',g.label), counter=make('span','gcount',str(g.rows.length)+' صيغة');
   btn.type='button';btn.append(title,counter);btn.setAttribute('aria-controls',`gl${ix}`);d.id=`gl${ix}`;
   const more=make('button','more');more.type='button';d.append(make('p','groupmeta',g.sub),list,more);
   let opened=ix<3||!!textGroup, used=0;const toggle=()=>{d.hidden=!opened;btn.setAttribute('aria-expanded',String(opened));if(opened&&used===0)grow();};
   function grow(){const end=Math.min(g.rows.length,used+(used?30:18));for(const w of g.rows.slice(used,end)){
       const li=make('li','word'+(w.p?' star':''),w.f);if(w.c>=2)li.title='اسم عَلَم';else if(w.p)li.title='مقترح للشعر';list.append(li);
     }used=end;more.hidden=used>=g.rows.length;more.textContent=`كلمات أكتر (${str(g.rows.length-used)})`;}
   btn.onclick=()=>{opened=!opened;toggle();};more.onclick=grow;root.append(sect);sect.append(btn,d);toggle();
 }
 first.forEach(add);
 if(visible.length>8){let n=8;const extras=make('button','more','عرض مجموعات أكتر');extras.type='button';root.append(extras);extras.onclick=()=>{extras.remove();visible.slice(n,n+8).forEach((g,i)=>add(g,n+i));n+=8;if(n<visible.length)root.append(extras);};}
}
function search(reset=false){
 const x=extractInput($('query').value), q=parse(x), n=norm(q.a), mode=$('mode').value, e=opt(q), vSort=$('sort').value;
 const note=$('notice');note.textContent='';note.hidden=true;
 const tell=s=>{note.textContent=s;note.hidden=false;};
 const updateChips=()=>{for(const b of $('chips').children)b.setAttribute('aria-pressed',String(b.textContent===$('query').value.trim()&&mode==='text'));};
 updateChips();
 let gSample=mode==='sample'?endingFeatures(q.a,e):null, exactSample=!!gSample&&!gSample.unknown&&!x.includes('ـ')&&q.a.length>=2;
 let fallback=n;
 if(mode==='sample'&&!exactSample){
   fallback=n.slice(-2);
   tell('الجرس مش محسوم من المثال ده، فدي نتائج لآخر حرفين كتابةً. جرّب تشكيل نهاية الكلمة، زي «سَرَابْ».');
 }
 if(!n){
   current=[];textGroup='';$('groupwrap').hidden=true;renderGroups();$('count').textContent='اكتب القافية في خانة البحث.';note.hidden=true;$('groups').replaceChildren();return;
 }
 const within=norm(parse($('within').value).a), size=$('size').value, hideRare=$('rare').checked, useNames=$('names').checked;
 const grouped=new Map();
 for(const r of data){
   if((!useNames&&r.c>=2)||(hideRare&&!(r.p||r.r&&r.r<=12000))||(within&&!r.n.includes(within)))continue;
   if((size==='short'&&r.L>4)||(size==='mid'&&(r.L<5||r.L>6))||(size==='long'&&r.L<7))continue;
   if(mode==='text'&&!matchesText(r,q,n,e))continue;
   if(mode==='sample'&&!exactSample&&!r.n.endsWith(fallback))continue;
   const g=e==='stop'?r.g:endingFeatures(r.a,e);
   if(e!=='stop'&&!g)continue;
   if(exactSample&&(!g||g.key!==gSample.key))continue;
   const key=g?.key||'?', d=describe(g);
   if(!grouped.has(key))grouped.set(key,{key,label:d.heading,sub:d.sub,rows:[],unknown:g?.unknown??true});
   grouped.get(key).rows.push(r);
 }
 current=[...grouped.values()];
 for(const g of current)g.rows.sort((a,b)=>compare(a,b,vSort));
 current.sort((a,b)=>Number(a.unknown)-Number(b.unknown)||compare(a.rows[0],b.rows[0],vSort)||b.rows.length-a.rows.length||col.compare(a.key,b.key));
 const signature=[x,mode,e].join('|');if(reset||signature!==lastFilterSignature||!grouped.has(textGroup))textGroup='';lastFilterSignature=signature;
 const sel=$('groupfilter'); sel.replaceChildren(make('option','', 'كل المجموعات'));sel.firstChild.value='';
 for(const g of current){const o=make('option','',`${g.label}، ${g.sub} (${str(g.rows.length)})`);o.value=g.key;sel.append(o);}sel.value=textGroup;
 $('groupwrap').hidden=current.length<=1;
 if(exactSample)tell('المطابقة هنا حسب الجرس المتوقع للكلمة، مش حسب حروفها المكتوبة بس. جرّب القافية مع البيت كاملاً.');
 else if(e!=='stop'&&mode==='text')tell(`البحث على رويّ بحركة ${VN[e]}؛ النتيجة اقتراح، فراجع الإعراب وطريقة الإنشاد.`);
 renderGroups();
}
$('form').onsubmit=ev=>{ev.preventDefault();search(true);$('query').blur();};
for(const b of $('chips').children)b.onclick=()=>{$('query').value=b.textContent;$('mode').value='text';$('ending').value='auto';$('within').value='';search(true);};
for(const id of ['mode','ending','size','sort','rare','names'])$(id).onchange=()=>search();
let tid;for(const id of ['query','within'])$(id).oninput=()=>{clearTimeout(tid);tid=setTimeout(()=>search(),130);};
$('groupfilter').onchange=ev=>{textGroup=ev.target.value;renderGroups();};
function changeSize(d){zoom=Math.min(41,Math.max(17,zoom+d));document.documentElement.style.setProperty('--word',`${zoom}px`);$('less').disabled=zoom===17;$('bigger').disabled=zoom===41;}
$('less').onclick=()=>changeSize(-4);$('bigger').onclick=()=>changeSize(4);
search();
}
