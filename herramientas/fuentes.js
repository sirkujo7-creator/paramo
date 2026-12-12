#!/usr/bin/env node
/* Revisor de veracidad: toda carta con «lo que salva» debe citar su fuente, y cada fuente citada
   debe estar en docs/FUENTES.md (se busca por palabras clave de la cita). También marca cartas
   cuyo texto habla de salud, frío o agua con cifras y sin fuente, para revisarlas a mano.
   Uso: node herramientas/fuentes.js */
const fs=require('fs'), path=require('path'), R=path.join(__dirname,'..');
let code=['datos/cartas.js','datos/finales.js','datos/recetas.js'].map(f=>fs.readFileSync(path.join(R,'js',f),'utf8')).join('\n');
code=code.replace(/^const ([A-Z_]+) =/gm,'global.$1 =');
eval(code);
const doc=fs.readFileSync(path.join(R,'docs/FUENTES.md'),'utf8').toLowerCase();
const sinFuente=[], noEnDoc=[], revisar=[];
// palabras de una cita que deberían aparecer en FUENTES.md: nombres propios y siglas
const claves=f=>(f.match(/[A-ZÁÉÍÓÚ][A-Za-zÁÉÍÓÚáéíóúñ\-]{2,}|\b\d{4}\b/g)||[]).filter(w=>!/^(Ley|Estudio|Revista|Universidad|Sentencia|Making|About|Clinical|Overview|Basics|Emergency|Effects|Lista|Roja|Especies|Amenazadas|Atlas|Internacional|Nubes|Programa|Real|Asociación|Nacional|Búsqueda|Rescate|Policía|Montada|Canadá|Fuentes|Servicio|Si|Gloria|Espectro|Radiación|Evaluación|Descripción|Organización|Mundial|Salud)$/.test(w));
function revisarFuente(id,f){
  const k=claves(f); const faltan=k.filter(w=>!doc.includes(w.toLowerCase()));
  if(k.length && faltan.length>k.length/2) noEnDoc.push(id+' — «'+f.slice(0,80)+'» (no aparecen: '+faltan.slice(0,4).join(', ')+')');
}
for(const c of CARTAS){
  if(c.salva && !c.fuente) sinFuente.push(c.id);
  if(c.fuente) revisarFuente(c.id,c.fuente);
  const todo=[c.texto].concat(['izq','der'].map(l=>JSON.stringify(c[l]))).join(' ');
  if(!c.salva && /\b\d+\s?(°C|grados|minutos|horas|%|m\b)/.test(todo) && /(hierv|hipoterm|agua|frío|sangre|herida|bacteria|mercurio)/i.test(todo)) revisar.push(c.id);
}
for(const k in CAUSAS){ const c=CAUSAS[k]; if(c.salva&&!c.fuente) sinFuente.push('causa '+k); if(c.fuente) revisarFuente('causa '+k,c.fuente); }
for(const r of RECETAS){ if(r.salva&&!r.fuente) sinFuente.push('receta '+r.id); if(r.fuente) revisarFuente('receta '+r.id,r.fuente); }
const conSalva=CARTAS.filter(c=>c.salva).length;
console.log(`${CARTAS.length} cartas, ${conSalva} con «lo que salva».`);
console.log('Salva sin fuente:', sinFuente.length?sinFuente:'ninguna');
console.log('Fuentes que no aparecen en docs/FUENTES.md:', noEnDoc.length?'\n  '+noEnDoc.join('\n  '):'ninguna');
console.log('Cifras de salud o supervivencia sin «salva» (revisar a mano):', revisar.length?revisar.join(', '):'ninguna');
process.exitCode = sinFuente.length||noEnDoc.length ? 1 : 0;
