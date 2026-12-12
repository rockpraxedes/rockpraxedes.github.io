(function(){
var K="compras:tema";
var DEFC={ac:"#169B62",ac2:"#FF883E",x1:"#0E7A4C",x2:"#F2B04A",bg:"#f5f7f4",tx:"#1f2a24"};
function hex(h){h=h.replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]}
function mix(a,b,t){var x=hex(a),y=hex(b);return"#"+[0,1,2].map(function(i){var v=Math.round(x[i]*(1-t)+y[i]*t);return(v<16?"0":"")+v.toString(16)}).join("")}
function lum(h){var c=hex(h).map(function(v){return v/255});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
var RAW=[
["irlanda","Ireland","☘️",0,"#f5f7f4","#1f2a24",["#169B62","#FF883E","#3B82C4","#8B6FD0","#E5A93B","#E05A6D"],{hdr:"linear-gradient(140deg,#0B6B43 0%,#169B62 60%,#1FB574 100%)",btn:"linear-gradient(135deg,#1FB574,#169B62)",hx:"#ffffff"}],
["brasil","Brazil","🇧🇷",0,"#f4faf5","#1f3a2a",["#009C3B","#FFC400","#002776","#3AA66B","#F59E0B","#4C6FBF"],{hdr:"linear-gradient(135deg,#009C3B 0%,#009C3B 45%,#002776 140%)",hx:"#ffffff"}],
["vivo","Vivid","🌈",0,"#fff6fb","#3b2552",["#7C3AED","#FF2D95","#FF8A00","#00B8D9","#22C55E","#EF4444"],{hdr:"linear-gradient(135deg,#7c3aed,#ff2d95 60%,#ff8a00 135%)",hx:"#ffffff"}],
["pastel","Pastel","🍬",0,"#fbf7f4","#5a5f76",["#7FA8D8","#F2A7C3","#A8D5BA","#F7D488","#C3B1E1","#F4B8A0"],{hdr:"linear-gradient(135deg,#bfd8f2,#f6c9da)",hx:"#2e3a58"}],
["oceano","Ocean","🌊",0,"#eef7fa","#1e3a46",["#0E7490","#38BDF8","#0F766E","#6366F1","#14B8A6","#94A3B8"],{hx:"#ffffff"}],
["classico","Soft classic","🍃",0,"#f1efe9","#57554f",["#5F8F80","#7AA899","#B58B6F","#8C7AA9","#C2A25D","#6F8FAF"],{hx:"#ffffff"}],
["sol","Sunset","🌅",0,"#fff7f0","#4a2c2a",["#F97316","#EC4899","#F59E0B","#8B5CF6","#EF4444","#FB7185"],{hx:"#ffffff"}],
["floresta","Forest","🌲",0,"#f1f6ef","#233326",["#2F7D4F","#8FBF6A","#5B8C5A","#C9A24D","#3F6B6B","#A66B3F"],{hx:"#ffffff"}],
["lavanda","Lavender","💜",0,"#f7f4ff","#35285a",["#8B5CF6","#C084FC","#6D8EF7","#F0ABFC","#A5B4FC","#E879F9"],{hx:"#ffffff"}],
["cafe","Coffee","☕",0,"#f8f3ee","#3e2f26",["#8B5E3C","#D4A373","#A47148","#6B705C","#CB997E","#B5838D"],{hx:"#ffffff"}],
["rosa","Rose","🌸",0,"#fff5f9","#4a2036",["#DB2777","#F472B6","#FB7185","#C084FC","#F9A8D4","#9D174D"],{hx:"#ffffff"}],
["verao","Summer","🍉",0,"#fffaf0","#2d3a3f",["#EF476F","#FFD166","#06D6A0","#118AB2","#F78C6B","#073B4C"],{hx:"#ffffff"}],
["natal","Christmas","🎄",0,"#fbf6f2","#2f2a26",["#C0392B","#1E8449","#D4AC0D","#7B241C","#145A32","#B7950B"],{hx:"#ffffff"}],
["inverno","Winter","❄️",0,"#f2f7fc","#1e3350",["#3B82F6","#93C5FD","#60A5FA","#A5B4FC","#7DD3FC","#64748B"],{hx:"#ffffff"}],
["noite","Night","🌙",1,"#0f1419","#dbe4ee",["#34D399","#38BDF8","#A78BFA","#FBBF24","#F472B6","#60A5FA"]],
["neon","Neon","🕹️",1,"#0b0b14","#e8e8ff",["#00E5FF","#FF3DCB","#B6FF3B","#FFB300","#7C4DFF","#FF5252"]],
["grafite","Graphite","⬛",1,"#121316","#e5e7eb",["#9CA3AF","#60A5FA","#34D399","#FBBF24","#F87171","#A78BFA"]],
["coruja","Night forest","🦉",1,"#0e1511","#d7e6da",["#4ADE80","#A3E635","#2DD4BF","#FACC15","#86EFAC","#38BDF8"]]
];
function derive(bg,tx,pal,dark,over){
  var ac=pal[0],ac2=pal[1];
  var t={ac:ac,ac2:ac2,bg:bg,tx:tx,dark:!!dark,pal:pal,
    card:dark?mix(bg,"#ffffff",.06):mix(bg,"#ffffff",.7),
    mut:mix(tx,bg,.45),bd:mix(bg,tx,dark?.18:.12),
    bad:dark?"#f08a8a":"#d64545",ok:dark?ac:mix(ac,tx,.22),
    acx:lum(ac)>.55?"#1d1d1b":"#ffffff",
    hx:lum(mix(ac,ac2,.5))>.55?"#1d1d1b":"#ffffff",
    hdr:"linear-gradient(135deg,"+ac+","+ac2+")",
    btn:"linear-gradient(135deg,"+ac+","+mix(ac,ac2,.4)+")",
    sh:dark?"none":""};
  for(var k in (over||{}))t[k]=over[k];
  return t;
}
var T={};
RAW.forEach(function(r){var t=derive(r[4],r[5],r[6],r[3],r[7]);t.n=r[1];t.e=r[2];T[r[0]]=t});
function build(id,c){
  if(id!=="custom")return T[id]||T.irlanda;
  c=Object.assign({},DEFC,c||{});
  var t=derive(c.bg,c.tx,[c.ac,c.ac2,c.x1,c.x2,mix(c.ac,c.ac2,.5),mix(c.tx,c.bg,.5)],lum(c.bg)<.4);
  t.n="Custom";t.e="🎨";return t;
}
function ler(){try{var j=JSON.parse(localStorage.getItem(K)||"{}");return{id:j.id&&(T[j.id]||j.id==="custom")?j.id:"irlanda",c:Object.assign({},DEFC,j.c||{})}}catch(e){return{id:"irlanda",c:Object.assign({},DEFC)}}}
function aplicar(){
  var s=ler(),t=build(s.id,s.c),r=document.documentElement.style;
  ["ac","ac2","bg","card","tx","mut","bd","bad","ok","acx","hx","hdr","btn"].forEach(function(k){r.setProperty("--"+k,t[k])});
  r.setProperty("--sh",t.sh?t.sh:"0 1px 2px rgba(16,24,20,.04),0 10px 28px -10px rgba(16,24,20,.12)");
  r.colorScheme=t.dark?"dark":"light";
  var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t.bg);r.background=t.bg;
}
function salvar(id,c){try{localStorage.setItem(K,JSON.stringify({id:id,c:c}))}catch(e){}aplicar()}
function cor(i){var s=ler(),t=build(s.id,s.c),c=t.pal[i%6];return i>=6?mix(c,t.dark?"#000000":"#ffffff",.28):c}
window.TEMAS=T;window.temaLer=ler;window.temaSalvar=salvar;window.temaAplicar=aplicar;window.temaBuild=build;window.temaCor=cor;
aplicar();
document.addEventListener("DOMContentLoaded",aplicar);
})();
