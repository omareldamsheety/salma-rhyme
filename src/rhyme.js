const V={'َ':'a','ِ':'i','ُ':'u','ْ':'0','ً':'a','ٍ':'i','ٌ':'u'}, VN={a:'فتحة',i:'كسرة',u:'ضمة','0':'سكون','?':'حركة غير واضحة'};
const LETTERS=/[ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىيٱ]/u, MARK=/[ًٌٍَُِّْٰ]/u, MOV=/[َُِ]/u;
const HAMZA=new Set(['أ','إ','ء','ئ','ؤ']);
function parse(s){
 const a=[];let lead='';
 for (const c of s.normalize('NFC')){
   if (LETTERS.test(c)){
     if(c==='آ'){a.push({b:'ء',o:'آ',v:'a',m:'',sh:false,dag:false},{b:'ا',o:'آ',v:'',m:'',sh:false,dag:false});continue;}
     a.push({b:HAMZA.has(c)?'ء':c==='ى'||c==='ٱ'?'ا':c,o:c,v:'',m:'',sh:false,dag:false});
   } else if(MARK.test(c)){
     const e=a.at(-1);if(!e){lead+=c;continue;} e.m+=c;if(c==='ّ')e.sh=true;else if(c==='ٰ')e.dag=true;else if(c in V)e.v=V[c];
   }
 }
 return {a,lead};
}
const spell=s=>s.normalize('NFC').replace(/[ًٌٍَُِّْٰـ]/gu,'');
const norm=a=>a.map(x=>x.b).join('');
const direct=(x,y)=>{
 if(!x)return '';
 if(x.dag)return 'a';
 if(x.b==='ا' && !x.sh)return 'a';
 if((x.b==='و'||x.b==='ي') && !x.sh && (!x.v||x.v==='0')){
   if(y?.v===(x.b==='و'?'u':'i'))return x.b==='و'?'u':'i';
   if(y?.v==='a')return x.b==='و'?'aw':'ay';
   if(!y?.v)return x.b==='و'?'w?':'y?';
 }
 return '';
};
const longDesc={La:'ألف مدّ',Li:'ياء مدّ',Lu:'واو مدّ',Law:'واو لين',Lay:'ياء لين','Lw?':'واو غير محسومة','Ly?':'ياء غير محسومة'};
function endingFeatures(a, mode='stop'){
 if(!a.length)return null;
 let k=a.length-1, x=a[k], p=a[k-1], z=a[k-2], wasl='', final='0', derived=false, unknown=false;
 const originallyTanA=(x.m.includes('ً')||(x.b==='ا'&&p?.m.includes('ً')));
 // Handle fathatan at pause without turning tanween into a written/pronounced final nun.
 if(originallyTanA && x.b!=='ة' && x.o!=='ى'){
   wasl='A';final='a';derived=true;
   if(x.b==='ا'&&p){k--;x=a[k];p=a[k-1];z=a[k-2];}
 } else if(x.b==='ة'){
   if(!p) return null;
   if(direct(p,z) || (p.v==='0'&&!p.sh)){
     x={...x,b:'ه',m:'',v:''};
   }else{
     wasl='H';k--;x=p;p=a[k-1];z=a[k-2];final=x.v||'a';
     if(x.v && x.v!=='a') unknown=true;
   }
 } else if(x.b==='ه' && p && !direct(p,z) && p.v!=='0') {
   // Orthography alone cannot tell an enclitic/class of ha from a lexical ha.
   unknown=true;
 } else if(x.b==='ا' && p && (p.b==='و' && !p.sh && !p.v && a[k-2]?.v==='u')){
   k--;x=a[k];p=a[k-1];z=a[k-2];
   wasl='U';final='u';derived=true;k--;x=p;p=a[k-1];z=a[k-2];
 } else if(x.b==='ا'||(x.b==='و'||x.b==='ي')&&direct(x,p)){
   const lng=direct(x,p);
   if(['a','u','i'].includes(lng) && p){
     wasl={a:'A',u:'U',i:'I'}[lng];final=lng;derived=true;k--;x=p;p=a[k-1];z=a[k-2];
   }else if(lng.endsWith('?'))unknown=true;
 }
 if(!x)return null;
 if(!wasl && ['a','i','u'].includes(mode)){
   // A vowel requested for recitation is an estimate, not an inflection generator.
   if(x.b==='ه'&&unknown || x.v==='0' || (x.v && x.v!==mode && x.b!=='ه'))return null;
   wasl={a:'A',i:'I',u:'U'}[mode];final=mode;
 } else if(wasl && ['a','i','u'].includes(mode) && (wasl==='H'||final!==mode))return null;
 const vowelBefore=direct(p,z);
 let pre=vowelBefore ? 'L'+vowelBefore : '', founded=false, inside='';
 if(!pre&&p && (z?.b==='ا' || z?.dag)){
   if(['a','i','u'].includes(p.v)){founded=true;inside=p.v;}
   else if(!p.v)unknown=true;
 }
 if(!pre&&!founded)pre=p?.v||'?';
 if(pre==='?'||pre.endsWith('?'))unknown=true;
 if(wasl==='H'&&!a[k]?.v&&!(a[k]?.sh))unknown=true;
 const key=[x.b,x.sh?'1':'0',founded?'T':pre,inside,final,wasl,unknown?'?':''].join('|');
 return {key,rawi:x.b,twin:x.sh,pre,founded,inside,wasl,final,derived,unknown};
}
function describe(g){
 if(!g)return {heading:'قافية غير محسومة',sub:'التشكيل مش كفاية لتحديد الجرس.'};
 let h=`رويّ ${g.rawi}${g.twin?' مشدّد':''}`;
 if(g.founded)h+=' · تأسيس بالألف';
 else if(g.pre in longDesc)h+=' · '+(g.pre.endsWith('?')?'':'ردف ')+longDesc[g.pre];
 else h+=' · '+(g.pre==='?'?'حركة ما قبله غير واضحة':VN[g.pre]+' قبل الروي');
 let d=g.wasl==='H'?'هاء وصل في الوقف':g.wasl?`${VN[g.final]} على الروي، ووصل ${g.wasl==='A'?'بالألف':g.wasl==='I'?'بالياء':'بالواو'}`:'روي ساكن عند الوقف';
 if(g.founded)d+=` · ${VN[g.inside]} على الدخيل`;
 if(g.unknown)d+=' · التحليل غير مؤكد';
 return {heading:h,sub:d};
}
function marksMatch(m,x,a,ix){
 if(!m || !x)return !m;
 for(const c of m){
   if(c==='ّ'&&!x.sh || c==='ٰ'&&!x.dag)return false;
   if('ًٌٍ'.includes(c)&&!x.m.includes(c))return false;
   if(MOV.test(c)||c==='ْ'){
     const implied=!x.sh&&a[ix+1]?.b==='ا'?'a':'';
     if((x.v||implied)!==V[c])return false;
   }
 }
 return true;
}
function matchesText(record,q,qnorm,endOpt){
 if(!record.n.endsWith(qnorm))return false;
 const wa=record.a, off=wa.length-q.a.length;
 if(off<0||!marksMatch(q.lead,wa[off-1],wa,off-1))return false;
 for(let i=0;i<q.a.length;i++){
   let mask=q.a[i].m;
   if(i===q.a.length-1 && endOpt!=='stop' && endOpt!=='auto' && wa[off+i]?.b!=='ة')mask=mask.replace(/[َُِ]/g,'');
   if(!marksMatch(mask,wa[off+i],wa,off+i))return false;
 }
 return true;
}
function buildDictionary(rows) {
  return rows.map(([f,c,r,p]) => { const {a}=parse(f), s=spell(f); return {f,c,r,p,a,s,n:norm(a),L:s.length,g:endingFeatures(a)}; });
}

export { parse, norm, spell, endingFeatures, matchesText, describe, buildDictionary, LETTERS, MOV, VN };
