/* =====================================================================
   MUNDO — simulación del páramo (etapa 1: mínima).
   ===================================================================== */
const Mundo = (() => {
'use strict';
function nuevo(){ return { clima:'despejado', temperatura:4, viento:.3, leña:3, frailejones:14, turbera:1, huella:0 }; }
// lo que el motor necesita del clima
function vista(w){ return {}; }
return { nuevo, vista };
})();
