(function(){
var DEF={cur:"€",orcamento:{},pessoas:[]};
var LEG={p0:1/3,p1:1/3,p2:1/3};
var COLS=["#c9895a","#6f93c4","#a77aa8","#7fae8d","#c7b05a","#c26f6f","#6fb0b8","#b08a6a"];
var CATS=[["alim","🛒","Groceries","#c9895a"],["aluguel","🏠","Rent","#6f93c4"],["contas","💡","Bills","#c7b05a"],["transp","🚌","Transport","#6fb0b8"],["saude","💊","Health","#c26f6f"],["lazer","🎉","Leisure","#a77aa8"],["assin","📺","Subscriptions","#7fae8d"],["casa","🧰","Household","#b08a6a"],["outros","📦","Other","#9a9a8a"]];
var STORES=["Lidl","Aldi","Tesco","Dunnes","SuperValu"];
var cfg=JSON.parse(JSON.stringify(DEF)),items=[],itemsAll=[],pre=null,shownTab="inicio",popping=false,exitArm=false,catT=false,whoT=false,fxVar=false,fxPriv=false,fxParts=null,ovAvg=false,ovOpen={},preViag="",curList=[],curAll=[],hist=[],notas=[],nautor="",nf="pend",ncd=false,user=null,me="",meLoaded=false,needAuth=false,authMsg="",editId="",umePid="",acesso={vinculos:[]},perfil=null,perfilLoaded=false,members=[],cfgLoaded=false,isAdm=false,busyCasa=false,casaMsg="",joinCode="",ntype="aviso",npin=false,nmine=false,parts=null,fixas=[],lim=40,nlim=30,arqCasa=[],arqVer=[],arqTab="all",mSrch="",mOpen=uiLoad("m"),tgOpen=uiLoad("t"),uscope="casa",ushare=[],arqShare="",ubusy=false,themeOpen=false,tab="inicio",db=null,ready=false,local=false,msg="",mon=null,all=false,who="",whos=[],pamt={},pedit=false,cat="alim",fc="",q="",toastT;
var $=function(i){return document.getElementById(i)};
$("rodape").textContent="Copyright Sergio Praxedes - My Ireland v"+(typeof APP_VERSION==="undefined"?"?":APP_VERSION);
var pdraft=null,propostas=[],chatCasa=[],chatGeral=[],chatTab="casa",chatPainted=false,chatDraft="",chatOpen=false,chatAvail=false,lastSend=0,pubC={},pubSelf=null,profFoto=null,logsH=[],logsHOk=false,logsHBusy=false,msgsMine=[],autoTry={},chatFull=false,chatLite={casa:null,geral:null},chatLoad={casa:false,geral:false},chatUn=[];
var FLAG='<svg class="flag" viewBox="0 0 30 20"><rect width="10" height="20" fill="#169B62"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#FF883E"/></svg>';
function ci(c){return '<span class="ci" style="--c:'+c[3]+'">'+c[1]+'</span>'}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmt(c){return cfg.cur+(cfg.cur.length>1?"\u00a0":"")+(c/100).toLocaleString("en-IE",{minimumFractionDigits:2,maximumFractionDigits:2})}
function pctf(n){return (+n).toLocaleString("en-IE",{maximumFractionDigits:2})}
function toCents(v){v=String(v).replace(/[^\d.,-]/g,"");if(/,\d{1,2}$/.test(v))v=v.replace(/\./g,"").replace(",",".");else v=v.replace(/,/g,"");var n=parseFloat(v);return isFinite(n)?Math.round(n*100):0}
function pad(n){return String(n).padStart(2,"0")}
function today(){var d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
mon=today().slice(0,7);
var evs=[],refMap=null,cardapio=[],calMon=today().slice(0,7),calSel="",avView="board",nimp=false,sheetKind="",mdraft=null,dayIts=[];
function br(d){return d?d.split("-").reverse().join("/"):""}
function mlabel(m){var p=m.split("-");return new Date(+p[0],+p[1]-1,1).toLocaleDateString("en-IE",{month:"long",year:"numeric"})}
function shift(d){lim=40;var p=mon.split("-"),dt=new Date(+p[0],+p[1]-1+d,1);mon=dt.getFullYear()+"-"+pad(dt.getMonth()+1);all=false;render()}
function toast(t,act){clearTimeout(toastT);var o=document.querySelector(".toast");if(o)o.remove();var e=document.createElement("div");e.className="toast";var sp=document.createElement("span");sp.textContent=t;e.appendChild(sp);if(act){var b=document.createElement("button");b.textContent="Undo";b.onclick=function(){e.remove();act()};e.appendChild(b)}document.body.appendChild(e);toastT=setTimeout(function(){e.remove()},act?6000:2200)}
var navLast="",rqT=0,rqSoft=false;function rq(){if(rqT)return;rqT=setTimeout(function(){rqT=0;rqSoft=true;render()},40)}
function isC(x){return x.tipo!=="acerto"}
function involved(x){var s={};
  if(x.tipo==="acerto"){s[gkey(norm(x.de))]=1;s[gkey(norm(x.para))]=1}
  else{var py=pays(x);for(var a in py)s[gkey(a)]=1;var d=x.div||LEG;for(var b in d)if(d[b]>0)s[gkey(b)]=1}
  if(x.lanc)s[gkey(x.lanc)]=1;return s}
function visX(x){if(!me)return true;if(x.priv)return x.lanc===me;return !!involved(x)[gkey(me)]}
function mineRows(st){if(!me)return st;var g=gkey(me);return st.filter(function(s){return s.de===g||s.para===g})}
function inPeriod(x){if(all)return true;if(x.tipo==="acerto"&&x.mes)return x.mes===mon;return (x.data||"").slice(0,7)===mon}
function dt(ms){return new Date(ms).toLocaleString("en-IE",{dateStyle:"short",timeStyle:"short"})}
/* people and groups */
var pmap=null;function P(id){if(!pmap){pmap={};cfg.pessoas.forEach(function(p){pmap[p.id]=p})}return pmap[id]||null}
function norm(id){return typeof id==="number"?"p"+id:id}
function payer(x){return norm(x.pid!=null?x.pid:x.pagador)}
function pays(x){if(x.pagos){var o={},n=0;for(var k in x.pagos){if(x.pagos[k]>0){o[norm(k)]=x.pagos[k];n++}}if(n)return o}var o2={};o2[payer(x)]=x.valor;return o2}
function paysG(x){var p=pays(x),g={};for(var id in p){var k=gkey(id);g[k]=(g[k]||0)+p[id]}return g}
function payKeys(x){var g=paysG(x);return Object.keys(g).sort(function(a,b){return g[b]-g[a]})}
function payName(x){return payKeys(x).map(gname).join(" + ")}
function setWho(k){who=k;whos=[k];pedit=false;pamt={}}
function gkey(id){var p=P(id),g=p&&(p.grupo||"").trim().toLowerCase();return g?"g:"+g:"p:"+id}
function gmem(k){return cfg.pessoas.filter(function(p){return gkey(p.id)===k})}
function gname(k){var ms=gmem(k);if(!ms.length)return"(removed)";if(ms.length===1)return ms[0].nome;var gn=(ms[0].grupo||"").trim();if(gn)return gn;var m=ms.map(function(p){return p.nome});return m.slice(0,-1).join(", ")+" and "+m[m.length-1]}
function gfirst(k){var m=gmem(k);return m.length?m[0].id:k.slice(2)}
function dev(k){return gmem(k).length>1?"owe":"owes"}
function groups(act){var seen={},out=[];cfg.pessoas.forEach(function(p){if(act&&p.ativo===false)return;var k=gkey(p.id);if(!seen[k]){seen[k]=1;out.push(k)}});return out}
function cidx(id){for(var j=0;j<cfg.pessoas.length;j++)if(cfg.pessoas[j].id===id)return j;return 0}
function av(id){var p=P(id);return '<span class="av" style="background:'+COLS[cidx(id)%COLS.length]+'">'+esc((p?p.nome:"?").charAt(0).toUpperCase())+'</span>'}
function colorOf(k){return COLS[cidx(gfirst(k))%COLS.length]}
function avk(k){return '<span class="av" style="background:'+colorOf(k)+'">'+esc((gname(k)||"?").charAt(0).toUpperCase())+'</span>'}
function snapDiv(){var a=cfg.pessoas.filter(function(p){return p.ativo!==false&&p.pct>0&&(!parts||parts.indexOf(p.id)>-1)}),s=a.reduce(function(t,p){return t+p.pct},0),d={};
  if(dyOn&&tab==="nova"&&a.length){var dw=a.map(function(p){var n=dyD[p.id];return p.pct*(n===undefined?dyTot:Math.max(0,Math.min(dyTot,n)))}),ds=dw.reduce(function(t,w){return t+w},0);if(ds>0){a.forEach(function(p,i){d[p.id]=dw[i]/ds});return d}}
  if(!a.length||s<=0){a=cfg.pessoas.filter(function(p){return p.ativo!==false&&(!parts||parts.indexOf(p.id)>-1)});a.forEach(function(p){d[p.id]=1/a.length});return d}
  a.forEach(function(p){d[p.id]=p.pct/s});return d}
function oweFor(pg,v,div){var g={},net={};for(var id in div){var k=gkey(id);g[k]=(g[k]||0)+div[id]}
  for(var k1 in g)net[k1]=-v*g[k1];for(var p in pg)net[p]=(net[p]||0)+pg[p];
  for(var k2 in net)net[k2]=Math.round(net[k2]);
  var st=settle(net);
  return st.length?st.map(function(s){return esc(gname(s.de))+' '+dev(s.de)+' <b>'+fmt(s.valor)+'</b> to '+esc(gname(s.para))}).join("<br>"):"Nobody owes anything: everyone paid their share."}
function used(id){return itemsAll.concat(hist,notas).some(function(x){if(x.tipo==="nota")return x.autor===id;return x.tipo==="acerto"?(norm(x.de)===id||norm(x.para)===id):(payer(x)===id||pays(x)[id]!=null||(x.div||LEG)[id]!=null)})}
function loadCfg(c){var b=JSON.parse(JSON.stringify(DEF));
  if(c.pessoas&&c.pessoas.length)b.pessoas=c.pessoas.map(function(p){return{id:p.id,nome:p.nome||"?",pct:+p.pct||0,grupo:p.grupo||"",conj:!!p.conj,pag:p.pag||"",ativo:p.ativo!==false}});
  else if(c.names)b.pessoas.forEach(function(p,i){if(c.names[i])p.nome=c.names[i]});
  b.cur=c.cur||"€";b.orcamento=c.orcamento||{};b.chores=Array.isArray(c.chores)?c.chores.slice(0,60):[];b.dep=c.dep&&typeof c.dep==="object"?c.dep:null;return b}

function desc(x){if(x.tipo==="acerto")return gname(gkey(norm(x.de)))+" → "+gname(gkey(norm(x.para)))+" "+fmt(x.valor);return fmt(x.valor)+" · "+(x.local||"no location")+" · "+catOf(x.cat)[2]+" · paid by "+payName(x)}
function descAny(x){return x.tipo==="nota"?String(x.texto||"").slice(0,80)+(x.data?" · "+x.data:""):desc(x)}
function logAct(a,d){if(!db||!user||!db.root)return;try{db.collection("logs").add({quando:Date.now(),uid:user.uid,email:user.email||"",pid:me||"",nome:P(me)?P(me).nome:(user.displayName||""),acao:a,detalhe:d||""}).catch(function(){})}catch(e){}}
function setMeVar(){var first=!me;me=umePid||"";if(me&&first){if(cfgLoaded)setWho(gkey(me));nautor=me}}

function editDiv(){var e=editId&&items.filter(function(i){return i.id===editId})[0];if(e)return e.div||LEG;if(sopen&&$("f_v")){var sp0=itemSplit(toCents($("f_v").value));if(sp0&&sp0.div)return sp0.div}return snapDiv()}
function saveEdit(id,u){var x=items.filter(function(i){return i.id===id})[0];if(!x)return;
  if(!x.priv)logAct("compra_editada",desc(x)+" → "+desc(Object.assign({},x,u)));
  if(db){db.collection("lancamentos").doc(id).update(u).then(function(){toast("Updated ✅")}).catch(function(){msg="You don't have permission to edit.";render()})}
  else{Object.assign(x,u);toast("Updated ✅");render()}}
function syncPal(){for(var i=0;i<CATS.length;i++)CATS[i][3]=temaCor(i);COLS=[0,1,2,3,4,5,6,7].map(temaCor)}
function swStrip(pal){return pal.map(function(c){return '<i class="sw" style="background:'+c+'"></i>'}).join("")}
function viewTema(){
  var st=temaLer(),ids=Object.keys(TEMAS),h='<div class="mut intro">Choose how the app looks. This only applies on this device.</div>';
  [["Light",false],["Dark",true]].forEach(function(g){h+='<div class="dh">'+g[0]+'</div><div class="themes">'+ids.filter(function(id){return !!TEMAS[id].dark===g[1]}).map(function(id){var t=TEMAS[id];return '<button class="th'+(st.id===id?" on":"")+'" data-th="'+id+'"><span class="the">'+t.e+'</span><b>'+esc(t.n)+'</b><div>'+swStrip(t.pal)+'</div></button>'}).join("")+'</div>'});
  h+='<div class="dh">Custom</div><div class="themes"><button class="th'+(st.id==="custom"?" on":"")+'" data-th="custom"><span class="the">🎨</span><b>Your colours</b><div>'+swStrip(temaBuild("custom",st.c).pal)+'</div></button></div>';
  if(st.id==="custom")h+='<div class="card" style="margin-top:12px"><div class="row" style="flex-wrap:wrap">'+[["ac","Main"],["ac2","Secondary"],["x1","Extra 1"],["x2","Extra 2"],["bg","Background"],["tx","Text"]].map(function(c){return '<div style="min-width:30%"><label>'+c[1]+'</label><input type="color" data-tc="'+c[0]+'" value="'+st.c[c[0]]+'" style="padding:2px;height:40px"></div>'}).join("")+'</div></div>';
  return h;
}
function viewOrc(){
  return '<div class="mut intro">Set a monthly limit for each category. Home will warn you when you get close. Leave blank for no limit.</div><div class="lst">'+CATS.map(function(c){var v=(cfg.orcamento||{})[c[0]];return '<div class="rw"><div class="rw-m">'+ci(c)+'<div class="rw-t"><div class="hd">'+c[2]+'</div></div><input class="mini" data-ob="'+c[0]+'" inputmode="decimal" placeholder="no limit" value="'+(v?esc((v/100).toFixed(2)):"")+'"></div></div>'}).join("")+'</div>';
}
function shareAc(v){var p=v.split(","),de=gkey(p[0]),pa=gkey(p[1]),val=+p[2],pay="",m=gmem(pa);for(var i=0;i<m.length;i++)if(m[i].pag){pay=m[i].pag;break}
  var t="💸 Settle up\n"+gname(de)+" → "+gname(pa)+": "+fmt(val)+(pay?"\nPayment details: "+pay:"");
  if(navigator.share){navigator.share({text:t}).catch(function(){})}else window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")}
function dim(y,m){return new Date(y,m,0).getDate()}
function ord(n){var s=["th","st","nd","rd"],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function dueOf(f,mk){var p=mk.split("-"),d=Math.min(+f.dia||1,dim(+p[0],+p[1]));return mk+"-"+pad(d)}
function fixaSt(f){var td=today(),mk=td.slice(0,7);
  if(itemsAll.some(function(x){return x.fixa===f.id&&(x.data||"").slice(0,7)===mk}))return{k:"ok",t:"✅ added this month",dd:999};
  var du=dueOf(f,mk),dd=Math.round((new Date(du+"T12:00:00")-new Date(td+"T12:00:00"))/864e5);
  if(dd<0)return{k:"late",t:"⚠️ overdue ("+(-dd)+(dd===-1?" day)":" days)"),dd:dd};
  if(dd===0)return{k:"soon",t:"due today",dd:dd};
  return{k:dd<=7?"soon":"wait",t:"due in "+dd+(dd===1?" day":" days")+" (the "+ord(+du.slice(8))+")",dd:dd};
}
function fxAll(){return fixas.concat(ieGet().pfx.map(function(f){return Object.assign({},f,{priv:true,pid:me||f.pid})}))}
function fxShare(f){if(f.priv)return 1;var sp=parts;parts=f.parts&&f.parts.length?f.parts:null;var dv=snapDiv();parts=sp;var g=me?gkey(me):"",s=0;for(var id in dv)if(!g||gkey(id)===g)s+=dv[id];return s}
function fxSplit(f){var pn=(f.parts||[]).filter(function(id){return P(id)}).map(function(id){return P(id).nome});return pn.length?pn.join(", "):"Everyone"}
function fxSub(f){return f.priv?"🔒 Only you":"Paid by "+esc(gname(gkey(f.pid)))+" · Split: "+esc(fxSplit(f))}
function fxChips(){return cfg.pessoas.filter(function(p){return p.ativo!==false}).map(function(p){return '<button type="button" class="chip'+(!fxParts||fxParts.indexOf(p.id)>-1?" on":"")+'" data-fxp="'+esc(p.id)+'">'+esc(p.nome)+'</button>'}).join("")}
function lancarFixa(id){var f=fxAll().filter(function(x){return x.id===id})[0];if(!f)return;
  var val=f.valor;if(f.var){var a0=prompt("Amount for "+f.nome+" this month ("+cfg.cur+")",(f.valor/100).toFixed(2));if(a0===null)return;val=toCents(a0);if(val<=0)return}
  var td=today(),du=dueOf(f,td.slice(0,7)),dv;
  if(f.priv){dv={};dv[f.pid]=1}else{var sp=parts;parts=f.parts&&f.parts.length?f.parts:null;dv=snapDiv();parts=sp}
  var d0={tipo:"compra",pid:f.pid,valor:val,data:du<=td?du:td,cat:f.cat||"contas",local:f.nome,itens:"Recurring bill",div:dv,lanc:me||"",fixa:f.id,criado:Date.now()};if(f.priv)d0.priv=true;
  save(d0,"Bill added ✅");
  if(f.var&&val!==f.valor){if(f.priv){var s0=ieGet(),b0=s0.pfx.filter(function(x){return x.id===id})[0];if(b0){b0.valor=val;ieSave()}}else if(db)db.collection("fixas").doc(id).update({valor:val}).catch(function(){})}}
function addFixa(){var nome=$("fx_n").value.trim(),val=toCents($("fx_v").value),dia=parseInt($("fx_d").value,10);
  if(!nome||val<=0||!(dia>=1&&dia<=31)){msg="Enter a name, amount and day of the month (1 to 31).";render();return}
  var d={nome:nome,valor:val,dia:dia,pid:$("fx_p").value,cat:$("fx_c").value,criado:Date.now()};if(fxVar)d.var=true;var pv=fxPriv,pp=fxParts;fxVar=false;fxPriv=false;fxParts=null;msg="";
  if(pv){var s1=ieGet();d.pid=me||(cfg.pessoas[0]||{}).id||"";d.id="pf"+Date.now();s1.pfx.push(d);ieSave();toast("Private bill saved ✅");render();return}
  if(pp&&pp.length)d.parts=pp;
  logAct("fixa_criada",nome+" · "+fmt(val)+" · day "+dia);
  if(db){db.collection("fixas").add(d).then(function(){toast("Recurring bill saved ✅")}).catch(function(){msg="You don't have permission.";render()})}
  else{fixas.push(Object.assign({id:"f"+Date.now()},d));toast("Recurring bill saved ✅");render()}}
function removeFixa(id){var f=fxAll().filter(function(x){return x.id===id})[0];if(!f||!confirm("Remove the recurring bill "+f.nome+"? Expenses already added will stay."))return;
  if(f.priv){var s2=ieGet();s2.pfx=s2.pfx.filter(function(x){return x.id!==id});ieSave();render();return}
  logAct("fixa_removida",f.nome);
  if(db){db.collection("fixas").doc(id).delete().catch(function(){msg="You don't have permission.";render()})}else{fixas=fixas.filter(function(x){return x.id!==id});render()}}
var FCATS=[["doc","Document"],["contrato","Contract"],["recibo","Receipt / invoice"],["conta","Bill (electricity, internet…)"],["foto","Photo"],["outro","Other"]];
function myEmail(){return (user&&user.email||"").toLowerCase()}
function arqAll(){var m={};arqCasa.concat(arqVer).forEach(function(a){m[a.id]=a});return Object.keys(m).map(function(k){return m[k]})}
function fmtSize(b){return b<1024?b+" B":b<1048576?(b/1024).toFixed(0)+" KB":(b/1048576).toFixed(1)+" MB"}
function fIcon(a){var t=a.tipo||"";return /^image\//.test(t)?"🖼️":/pdf/.test(t)?"📕":/sheet|excel|csv/.test(t)?"📊":/word|document|text/.test(t)?"📄":"📎"}
function fcat(k){for(var i=0;i<FCATS.length;i++)if(FCATS[i][0]===k)return FCATS[i][1];return "Document"}
/* ---- v1.66: split by days, deposit, chores, map ---- */
var dyOn=false,dyTot=30,dyD={};
function dyShares(){var d=snapDiv();Array.prototype.forEach.call(document.querySelectorAll("[data-dys]"),function(el){var v=d[el.getAttribute("data-dys")];el.textContent=v?(Math.round(v*1000)/10)+"%":"0%"})}
function dyHtml(){if(!dyOn)return "";var ppl=spPeople();
  return '<div class="card" style="margin-top:8px"><div class="mut" style="margin-bottom:8px">Everyone pays their normal share by default. Only change the days of the person who stayed fewer days: they pay in proportion.</div><div class="pr"><span class="pr-n">Days in the bill period</span><input class="mini" id="dy_tot" inputmode="numeric" value="'+dyTot+'"></div>'+ppl.map(function(p){var v=dyD[p.id];return '<div class="pr"><span class="pr-n">'+esc(p.nome)+'</span><span class="mut" data-dys="'+esc(p.id)+'"></span><input class="mini" data-dy="'+esc(p.id)+'" inputmode="numeric" placeholder="'+dyTot+'" value="'+(v===undefined?"":esc(String(v)))+'"></div>'}).join("")+'<div class="mut" style="margin-top:8px">Leave a person empty for the full period.</div></div>'}
function dyPaint(cb){var b=$("dy_box");if(!b)return;b.innerHTML=dyHtml();var bt=$("dy_b");if(bt)bt.className="chip"+(dyOn?" on":"");if(!dyOn)return;
  var t=$("dy_tot");t.oninput=function(){dyTot=Math.max(1,Math.min(366,parseInt(t.value,10)||1));Array.prototype.forEach.call(b.querySelectorAll("[data-dy]"),function(i){i.placeholder=dyTot});dyShares();cb()};
  Array.prototype.forEach.call(b.querySelectorAll("[data-dy]"),function(i){i.oninput=function(){var id=i.getAttribute("data-dy"),s=i.value.trim();if(s==="")delete dyD[id];else dyD[id]=Math.max(0,parseInt(s,10)||0);dyShares();cb()}});dyShares()}
function dyBind(cb){var bt=$("dy_b");if(bt)bt.onclick=function(){dyOn=!dyOn;dyPaint(cb);cb()};dyPaint(cb)}

function depGet(){var d=cfg.dep||{};return{total:+d.total||0,note:d.note||"",paid:d.paid||{}}}
function depSave(d){cfg.dep=d;saveCfg()}
function depHtml(){var d=depGet(),act=cfg.pessoas.filter(function(p){return p.ativo!==false});
  return '<div class="dh">Deposit</div><div class="card"><div class="mut" style="margin-bottom:8px">The security deposit of the house and what each person put in, so the refund can be split fairly when someone leaves.</div><label style="margin-top:0">Total deposit ('+esc(cfg.cur)+')</label><input id="dp_t" inputmode="decimal" placeholder="0.00" value="'+(d.total?esc((d.total/100).toFixed(2)):"")+'"><label>Held by / notes</label><input id="dp_n" maxlength="80" placeholder="e.g. Landlord, RTB number" value="'+esc(d.note)+'"><label>What each person put in</label>'+act.map(function(p){var v=d.paid[p.id];return '<div class="pr">'+avk(gkey(p.id))+'<span class="pr-n">'+esc(p.nome)+'</span><input class="mini" data-dpp="'+esc(p.id)+'" inputmode="decimal" placeholder="0.00" value="'+(v?esc((v/100).toFixed(2)):"")+'"></div>'}).join("")+'<div class="row" style="margin-top:10px"><button class="sm" id="dp_f" type="button">Fill by shares</button></div><div class="mut" id="dp_s" style="margin-top:8px"></div><label>If we get back… ('+esc(cfg.cur)+')</label><input id="dp_r" inputmode="decimal" placeholder="Amount returned after deductions"><div class="mut" id="dp_o" style="margin-top:6px"></div></div>'}
function depInfo(){var d=depGet(),act=cfg.pessoas.filter(function(p){return p.ativo!==false}),s=0;act.forEach(function(p){s+=d.paid[p.id]||0});
  var el=$("dp_s");if(el)el.textContent=!d.total&&!s?"":"Put in: "+fmt(s)+(d.total?" of "+fmt(d.total)+(s<d.total?" · missing "+fmt(d.total-s):s>d.total?" · "+fmt(s-d.total)+" more than the total":" ✓"):"");
  var ro=$("dp_o"),ri=$("dp_r");if(!ro||!ri)return;var r=toCents(ri.value);
  if(r<=0){ro.textContent="";return}
  var sp=0,w={};act.forEach(function(p){w[p.id]=s>0?(d.paid[p.id]||0):p.pct;sp+=w[p.id]});
  ro.innerHTML=sp>0?act.map(function(p){return esc(p.nome)+': <b>'+fmt(Math.round(r*w[p.id]/sp))+'</b>'}).join("<br>")+'<br><span class="mut">Split by what each person put in.</span>':""}
function depBind(each){
  var ti=$("dp_t");if(!ti)return;
  ti.onchange=function(){var d=depGet();d.total=toCents(ti.value);depSave(d);depInfo()};
  $("dp_n").onchange=function(){var d=depGet();d.note=this.value.trim().slice(0,80);depSave(d)};
  each("[data-dpp]",function(i){i.onchange=function(){var d=depGet();d.paid[i.getAttribute("data-dpp")]=toCents(i.value);depSave(d);depInfo()}});
  $("dp_f").onclick=function(){var d=depGet();if(!d.total){toast("Enter the total deposit first");return}var act=cfg.pessoas.filter(function(p){return p.ativo!==false&&p.pct>0}),s=act.reduce(function(t,p){return t+p.pct},0),acc=0;d.paid={};act.forEach(function(p,i){var a=i===act.length-1?d.total-acc:Math.round(d.total*p.pct/s);d.paid[p.id]=a;acc+=a});depSave(d);render()};
  $("dp_r").oninput=depInfo;depInfo()}

var chOrd=null;
function chDays(a,b){var x=a.split("-"),y=b.split("-");return Math.round((Date.UTC(+y[0],+y[1]-1,+y[2])-Date.UTC(+x[0],+x[1]-1,+x[2]))/864e5)}
function chAdd(s,n){var x=s.split("-"),d=new Date(Date.UTC(+x[0],+x[1]-1,+x[2]+n));return d.getUTCFullYear()+"-"+pad(d.getUTCMonth()+1)+"-"+pad(d.getUTCDate())}
function chCur(c){var ord=(c.ord||[]).filter(function(id){return P(id)&&P(id).ativo!==false});if(!ord.length)return null;var ev=Math.max(1,+c.ev||7),dd=chDays(c.st,today()),i=Math.max(0,Math.floor(dd/ev));return{i:i,pid:ord[i%ord.length],nx:ord[(i+1)%ord.length],end:chAdd(c.st,(i+1)*ev),started:dd>=0,start:chAdd(c.st,i*ev)}}
function chMine(){return (cfg.chores||[]).filter(function(c){var s=chCur(c);return s&&s.started&&me&&s.pid===me&&!(c.dn&&c.dn[s.i])}).length}
var CHE=[[1,"Every day"],[7,"Every week"],[14,"Every 2 weeks"],[30,"Every month"]];
function viewTarefas(){var cs=cfg.chores||[],act=cfg.pessoas.filter(function(p){return p.ativo!==false}),mine=chMine();
  if(!chOrd)chOrd=act.map(function(p){return p.id});chOrd=chOrd.filter(function(id){return P(id)&&P(id).ativo!==false});
  var h='<div class="hero"><div class="mut">🧹 Chores</div><div class="big2">'+(mine?mine+(mine===1?" chore is":" chores are")+" yours":cs.length?"Nothing for you right now 🎉":"No chores yet")+'</div><div class="mut">Tasks rotate between the people of the house.</div></div>';
  if(cs.length)h+='<div class="lst">'+cs.map(function(c,i){var s=chCur(c);if(!s)return '<div class="rw"><div class="rw-m"><span class="ci" style="--c:var(--ac)">🧹</span><div class="rw-t"><div class="hd">'+esc(c.n)+'</div><div class="mut">No active people in this chore.</div></div><button class="sm" data-chr="'+i+'">Remove</button></div></div>';
    var dn=c.dn&&c.dn[s.i],isMe=me&&s.pid===me;
    return '<div class="rw"><div class="rw-m"><span class="ci" style="--c:var(--ac)">🧹</span><div class="rw-t"><div class="hd">'+esc(c.n)+'</div><div class="mut">'+(s.started?'Now: <b'+(isMe?' class="pos"':'')+'>'+esc(P(s.pid).nome)+'</b> · until '+esc(br(s.end))+' · next: '+esc(P(s.nx).nome):'Starts '+esc(br(c.st))+' with <b>'+esc(P(s.pid).nome)+'</b>')+(dn?' · ✓ done'+(P(dn)?' by '+esc(P(dn).nome):''):'')+'</div></div>'+(s.started&&!dn?'<button class="sm go" data-chd="'+i+'">Done</button>':'')+'<button class="sm" data-chr="'+i+'" aria-label="Remove">✕</button></div></div>'}).join("")+'</div>';
  h+='<div class="dh">New chore</div><div class="card"><input id="ch_n" maxlength="40" placeholder="e.g. Take the bins out"><div class="row" style="margin-top:8px"><select id="ch_e">'+CHE.map(function(e){return '<option value="'+e[0]+'"'+(e[0]===7?" selected":"")+'>'+e[1]+'</option>'}).join("")+'</select><input id="ch_s" type="date" value="'+today()+'"></div><label>Who takes turns (tap in order)</label><div class="chips">'+act.map(function(p){var k=chOrd.indexOf(p.id);return '<button type="button" class="chip'+(k>-1?" on":"")+'" data-cho="'+esc(p.id)+'">'+(k>-1?(k+1)+'. ':'')+esc(p.nome)+'</button>'}).join("")+'</div><button class="btn" id="ch_add">Add chore</button></div>';
  return h}
function chBind(each){
  each("[data-cho]",function(b){b.onclick=function(){var id=b.getAttribute("data-cho"),k=chOrd.indexOf(id);if(k>-1){if(chOrd.length<=1)return;chOrd.splice(k,1)}else chOrd.push(id);render()}});
  each("[data-chd]",function(b){b.onclick=function(){var c=cfg.chores[+b.getAttribute("data-chd")];if(!c)return;var s=chCur(c);if(!s)return;c.dn=c.dn||{};c.dn[s.i]=me||s.pid;var ks=Object.keys(c.dn).map(Number).sort(function(a,b2){return a-b2});while(ks.length>12)delete c.dn[ks.shift()];saveCfg();toast("Done ✅");render()}});
  each("[data-chr]",function(b){b.onclick=function(){var i=+b.getAttribute("data-chr"),c=cfg.chores[i];if(!c||!confirm("Remove the chore "+c.n+"?"))return;cfg.chores.splice(i,1);saveCfg();render()}});
  var a=$("ch_add");if(a)a.onclick=function(){var n=$("ch_n").value.trim().slice(0,40);if(!n){toast("Name the chore first");return}
    cfg.chores=(cfg.chores||[]).concat([{id:"c"+Date.now(),n:n,ev:+$("ch_e").value||7,st:$("ch_s").value||today(),ord:chOrd.slice(),dn:{}}]).slice(0,60);saveCfg();toast("Chore added ✅");render()}}

var MPC=[["mkt","🛒","Market"],["rest","🍽️","Restaurant"],["cafe","☕","Café"],["bar","🍺","Bar / pub"],["fun","🎡","Leisure"],["sight","🏛️","Sightseeing"],["shop","🛍️","Shop"],["health","🏥","Health"],["serv","🛠️","Services"],["trans","🚌","Transport"],["other","📍","Other"]],
  mpCasa=[],mpVer=[],mpCat="all",mpVis="all",mpV=null,mpMe=null,mpNear=false,mpDraft=null,mpPick=false,mpFit=true,mpSel="",mpAuto=true,mpN=0;
function mpCo(k){for(var i=0;i<MPC.length;i++)if(MPC[i][0]===k)return MPC[i];return MPC[MPC.length-1]}
function mpAll(){var m={};mpCasa.concat(mpVer).forEach(function(a){m[a.id]=a});return Object.keys(m).map(function(k){return m[k]})}
function mpKind(p){return p.escopo==="casa"?"casa":p.dono===myEmail()?"meus":"comigo"}
function mpFilt(){return mpAll().filter(function(p){return (mpCat==="all"||p.cat===mpCat)&&(mpVis==="all"||mpKind(p)===mpVis)})}
function mpWho(e){var v=(acesso.vinculos||[]).filter(function(x){return x.email===e})[0];return v?((P(v.pid)||{}).nome||v.nome||e):e}
function mpVisTxt(p){if(p.escopo==="casa")return "🏠 Whole house";var o=(p.ver||[]).filter(function(e){return e!==p.dono});if(!o.length)return p.dono===myEmail()?"🔒 Only you":"🔒 Private";return "👥 "+(p.dono===myEmail()?"You":mpWho(p.dono))+(o.length?" + "+o.map(function(e){return e===myEmail()?"you":mpWho(e)}).join(", "):"")}
function mpDist(p){if(!mpMe||p.lat==null)return null;var r=Math.PI/180,dl=(p.lat-mpMe.lat)*r,dg=(p.lng-mpMe.lng)*r,a=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(mpMe.lat*r)*Math.cos(p.lat*r)*Math.sin(dg/2)*Math.sin(dg/2);return 12742*Math.asin(Math.sqrt(a))}
function mpDs(k){return k<1?(Math.round(k*10)*100)+" m":(k<10?k.toFixed(1):Math.round(k))+" km"}
function mpQ(p){return p.lat!=null?p.lat+","+p.lng:encodeURIComponent((p.n+" "+(p.end||"")).trim())}
function mpOpenUrl(p){if(p.url&&/^https:\/\//i.test(p.url))return p.url;return "https://www.google.com/maps/search/?api=1&query="+mpQ(p)}
function mpDirUrl(p){return "https://www.google.com/maps/dir/?api=1&destination="+mpQ(p)}
function mpParse(s){s=String(s||"").trim();var o={url:"",end:"",lat:null,lng:null,nm:""},m;
  if(/^https:\/\//i.test(s)){o.url=s.slice(0,500);
    m=s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||s.match(/[?&](?:q|query|ll|destination|center)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/i);
    if(m){o.lat=+m[1];o.lng=+m[2]}
    m=s.match(/\/maps\/place\/([^\/@?]+)/);if(m){try{o.nm=decodeURIComponent(m[1].replace(/\+/g," ")).slice(0,80)}catch(e){}}}
  else o.end=s.slice(0,160);
  if(o.lat!=null&&(Math.abs(o.lat)>90||Math.abs(o.lng)>180)){o.lat=null;o.lng=null}
  return o}
function mpProj(lat,lng,z){var s=256*Math.pow(2,z),sn=Math.sin(Math.max(-85,Math.min(85,lat))*Math.PI/180);return{x:(lng+180)/360*s,y:(0.5-Math.log((1+sn)/(1-sn))/(4*Math.PI))*s}}
function mpUnproj(x,y,z){var s=256*Math.pow(2,z),n=Math.PI-2*Math.PI*y/s;return{lat:180/Math.PI*Math.atan(0.5*(Math.exp(n)-Math.exp(-n))),lng:x/s*360-180}}
function mpFitView(l,W,H){
  if(!l.length)return mpMe?{lat:mpMe.lat,lng:mpMe.lng,z:14}:{lat:53.3498,lng:-6.2603,z:11};
  var a=l.map(function(p){return p.lat}),b=l.map(function(p){return p.lng}),mn=Math.min.apply(null,a),mx=Math.max.apply(null,a),ml=Math.min.apply(null,b),xl=Math.max.apply(null,b),z,p1,p2;
  for(z=16;z>2;z--){p1=mpProj(mx,ml,z);p2=mpProj(mn,xl,z);if(p2.x-p1.x<=W-80&&p2.y-p1.y<=H-80)break}
  if(l.length===1)z=Math.min(z,15);p1=mpProj(mx,ml,z);p2=mpProj(mn,xl,z);var c=mpUnproj((p1.x+p2.x)/2,(p1.y+p2.y)/2,z);return{lat:c.lat,lng:c.lng,z:z}}
function mpDraw(box,l){var W=box.clientWidth||320,H=box.clientHeight||290,z=mpV.z,c=mpProj(mpV.lat,mpV.lng,z),tx=c.x-W/2,ty=c.y-H/2,n=Math.pow(2,z),h="",x,y;
  for(x=Math.floor(tx/256);x<=Math.floor((tx+W)/256);x++)for(y=Math.floor(ty/256);y<=Math.floor((ty+H)/256);y++){if(y<0||y>=n)continue;h+='<img class="mpt" alt="" draggable="false" src="https://tile.openstreetmap.org/'+z+'/'+(((x%n)+n)%n)+'/'+y+'.png" style="left:'+Math.round(x*256-tx)+'px;top:'+Math.round(y*256-ty)+'px">'}
  l.forEach(function(p){var q=mpProj(p.lat,p.lng,z);h+='<button type="button" class="mpin'+(mpSel===p.id?" on":"")+'" data-mpo="'+esc(p.id)+'" aria-label="'+esc(p.n)+'" style="left:'+Math.round(q.x-tx)+'px;top:'+Math.round(q.y-ty)+'px">'+mpCo(p.cat)[1]+'</button>'});
  if(mpMe){var q2=mpProj(mpMe.lat,mpMe.lng,z);h+='<i class="mpme" style="left:'+Math.round(q2.x-tx)+'px;top:'+Math.round(q2.y-ty)+'px"></i>'}
  box.innerHTML='<div class="mpl">'+h+'</div><div class="mpc"><button type="button" data-mz="1" aria-label="Zoom in">＋</button><button type="button" data-mz="-1" aria-label="Zoom out">－</button><button type="button" data-mz="0" aria-label="Show all">◎</button></div><a class="mpa" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>'}
function mpInit(box){
  var l=mpFilt().filter(function(p){return p.lat!=null});
  if(!mpV||mpFit||(mpAuto&&mpN!==l.length)){mpFit=false;mpAuto=true;mpN=l.length;mpV=mpFitView(l,box.clientWidth||320,box.clientHeight||290)}
  mpDraw(box,l);
  var sx=0,sy=0,dx=0,dy=0,dr=false,mv=false;
  box.onpointerdown=function(e){if(e.target.closest&&e.target.closest(".mpc"))return;dr=true;mv=false;sx=e.clientX;sy=e.clientY;dx=0;dy=0};
  box.onpointermove=function(e){if(!dr)return;dx=e.clientX-sx;dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>6)mv=true;if(mv){var ly=box.querySelector(".mpl");if(ly)ly.style.transform="translate("+dx+"px,"+dy+"px)"}};
  var up=function(e){if(!dr)return;dr=false;
    if(mv){var c=mpProj(mpV.lat,mpV.lng,mpV.z),u=mpUnproj(c.x-dx,c.y-dy,mpV.z);mpV.lat=Math.max(-80,Math.min(80,u.lat));mpV.lng=u.lng;mpAuto=false;mpDraw(box,l);return}
    var pin=e.target.closest&&e.target.closest("[data-mpo]");
    if(mpPick){var r=box.getBoundingClientRect(),W=box.clientWidth||320,H=box.clientHeight||290,c2=mpProj(mpV.lat,mpV.lng,mpV.z),q=mpUnproj(c2.x-W/2+(e.clientX-r.left),c2.y-H/2+(e.clientY-r.top),mpV.z);
      if(mpDraft){mpDraft.lat=q.lat;mpDraft.lng=q.lng}mpPick=false;render();mpForm(mpDraft?mpDraft.id:"");return}
    if(pin)mpSheet(pin.getAttribute("data-mpo"))};
  box.onpointerup=up;box.onpointercancel=function(){dr=false;var ly=box.querySelector(".mpl");if(ly)ly.style.transform=""};
  box.onclick=function(e){var z=e.target.closest&&e.target.closest("[data-mz]");if(!z)return;var d=+z.getAttribute("data-mz");if(d===0){mpAuto=true;mpV=mpFitView(l,box.clientWidth||320,box.clientHeight||290)}else mpAuto=false,mpV.z=Math.max(2,Math.min(18,mpV.z+d));mpDraw(box,l)};
  box.onwheel=function(e){e.preventDefault();mpAuto=false;mpV.z=Math.max(2,Math.min(18,mpV.z+(e.deltaY<0?1:-1)));mpDraw(box,l)}}
function mpLocate(cb){if(!navigator.geolocation){toast("Location isn't available on this device");return}toast("Getting your location…");
  navigator.geolocation.getCurrentPosition(function(p){mpMe={lat:p.coords.latitude,lng:p.coords.longitude};cb(mpMe)},function(){toast("Couldn't get your location. Check the permission.")},{enableHighAccuracy:true,timeout:15000,maximumAge:60000})}
function viewMapa(){
  if(!db||!user)return '<div class="card empty">The map needs a connection. Sign in to save places.</div>';
  var all=mpAll(),l=mpFilt(),em=myEmail(),cnt={all:0,casa:0,meus:0,comigo:0},cc={};
  all.forEach(function(p){cnt.all++;cnt[mpKind(p)]++;cc[p.cat]=(cc[p.cat]||0)+1});
  var h='<div class="hero"><div class="mut">🗺️ Map</div><div class="big2">'+all.length+(all.length===1?" place":" places")+' saved</div><div class="mut">Markets, restaurants, bars, leisure… share with the house, some people, or keep it to yourself.</div></div>';
  if(mpPick)h+='<div class="card" style="border-color:var(--ac)"><div class="top"><div><b>📌 Tap the map to place the pin</b><div class="mut">Drag to move, use ＋ － to zoom.</div></div><button class="sm" id="mp_pc">Cancel</button></div></div>';
  h+='<div class="mpw'+(mpPick?" pick":"")+'" id="mp_map"></div>';
  h+='<div class="row" style="margin-bottom:12px"><button class="btn" data-mpadd="1" style="margin-top:0">＋ Add place</button><button class="btn alt" id="mp_near" style="margin-top:0">'+(mpMe?(mpNear?"✓ Near me":"📍 Sort by distance"):"📍 Near me")+'</button></div>';
  h+='<div class="chips" style="margin-bottom:8px">'+[["all","📚 All"],["casa","🏠 House"],["meus","🔒 Mine"],["comigo","🤝 Shared with me"]].map(function(t){return '<button class="chip'+(mpVis===t[0]?" on":"")+'" data-mvis="'+t[0]+'">'+t[1]+' ('+cnt[t[0]]+')</button>'}).join("")+'</div>';
  h+='<div class="chips scr"><button class="chip'+(mpCat==="all"?" on":"")+'" data-mcat="all">All</button>'+MPC.filter(function(c){return cc[c[0]]||mpCat===c[0]}).map(function(c){return '<button class="chip'+(mpCat===c[0]?" on":"")+'" data-mcat="'+c[0]+'">'+c[1]+' '+c[2]+' ('+(cc[c[0]]||0)+')</button>'}).join("")+'</div>';
  if(mpNear&&mpMe)l=l.slice().sort(function(a,b){var x=mpDist(a),y=mpDist(b);return (x==null?1e9:x)-(y==null?1e9:y)});
  else l=l.slice().sort(function(a,b){return String(a.n).localeCompare(String(b.n))});
  if(!l.length)return h+'<div class="card empty">'+(all.length?"Nothing here with these filters.":"No places yet. Tap “Add place” to save the first one.")+'</div>';
  return h+'<div class="lst">'+l.map(function(p){var d=mpDist(p),c=mpCo(p.cat);return '<div class="rw clk" data-mpo="'+esc(p.id)+'"><div class="rw-m"><span class="ci" style="--c:var(--ac)">'+c[1]+'</span><div class="rw-t"><div class="hd">'+esc(p.n)+'</div><div class="mut">'+esc(c[2])+(d!=null?' · '+mpDs(d):'')+(p.lat==null?' · no pin':'')+' · '+esc(mpVisTxt(p))+'</div></div><span class="chev">›</span></div></div>'}).join("")+'</div>'}
function mpSheet(id){var p=mpAll().filter(function(x){return x.id===id})[0];if(!p)return;mpSel=id;var c=mpCo(p.cat),d=mpDist(p),own=p.dono===myEmail();
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">'+c[1]+'</span><div><div class="mut">'+esc(c[2])+'</div><div class="hd" style="font-size:17px">'+esc(p.n)+'</div></div></div>'
    +'<div class="kvs">'+(p.end?'<div><span>Address</span><b>'+esc(p.end)+'</b></div>':'')+(d!=null?'<div><span>Distance</span><b>'+mpDs(d)+'</b></div>':'')+'<div><span>Visible to</span><b>'+esc(mpVisTxt(p))+'</b></div><div><span>Added by</span><b>'+esc(p.donoNome||mpWho(p.dono))+'</b></div>'+(p.nota?'<div><span>Note</span><b>'+esc(p.nota)+'</b></div>':'')+'</div>'
    +'<a class="btn" href="'+esc(mpOpenUrl(p))+'" target="_blank" rel="noopener" style="margin-top:0">🗺️ Open in Google Maps</a><a class="btn alt" href="'+esc(mpDirUrl(p))+'" target="_blank" rel="noopener">🧭 Directions</a>'
    +'<div class="row" style="margin-top:10px"><button class="sm" data-x="shr">📤 Share</button>'+(p.lat!=null?'<button class="sm" data-x="foc">🎯 Show on map</button>':'')+(own?'<button class="sm" data-x="edt">✏️ Edit</button><button class="sm" data-x="del">🗑️ Delete</button>':'')+'</div>',function(o){
    var q=function(k){return o.querySelector('[data-x="'+k+'"]')};
    q("shr").onclick=function(){var u=mpOpenUrl(p),t=p.n+(p.end?" · "+p.end:"");if(navigator.share)navigator.share({title:p.n,text:t,url:u}).catch(function(){});else if(navigator.clipboard){navigator.clipboard.writeText(t+"\n"+u).then(function(){toast("Link copied")}).catch(function(){})}};
    var f=q("foc");if(f)f.onclick=function(){closeSheet();mpAuto=false;mpV={lat:p.lat,lng:p.lng,z:16};render();window.scrollTo(0,0)};
    var e=q("edt");if(e)e.onclick=function(){mpDraft=null;mpForm(id)};
    var x=q("del");if(x)x.onclick=function(){if(!confirm("Delete "+p.n+"?"))return;closeSheet();db.collection("lugares").doc(id).delete().then(function(){logAct("lugar_apagado",p.escopo==="casa"?p.n:"private place");toast("Place deleted")}).catch(function(){toast("You don't have permission.")})}})}
function mpForm(id){
  if(!mpDraft){var p=id&&mpAll().filter(function(x){return x.id===id})[0];
    mpDraft=p?{id:p.id,n:p.n,cat:p.cat||"other",end:p.url||p.end||"",lat:p.lat==null?null:p.lat,lng:p.lng==null?null:p.lng,note:p.nota||"",vis:p.escopo==="casa"?"casa":((p.ver||[]).length>1?"sel":"me"),sh:(p.ver||[]).filter(function(e){return e!==p.dono}),criado:p.criado}:{id:"",n:"",cat:"mkt",end:"",lat:null,lng:null,note:"",vis:"casa",sh:[]}}
  var d=mpDraft,tg=shareTargets();
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">'+mpCo(d.cat)[1]+'</span><div><div class="mut">'+(d.id?"Edit place":"New place")+'</div><div class="hd" style="font-size:17px">Save a place</div></div></div>'
    +'<label style="margin-top:0">Name</label><input id="mf_n" maxlength="80" placeholder="e.g. Lidl Parnell St" value="'+esc(d.n)+'">'
    +'<label>Type</label><div class="chips">'+MPC.map(function(c){return '<button type="button" class="chip'+(d.cat===c[0]?" on":"")+'" data-mc="'+c[0]+'">'+c[1]+' '+c[2]+'</button>'}).join("")+'</div>'
    +'<label>Address or Google Maps link</label><input id="mf_e" maxlength="500" placeholder="Paste a Google Maps link or type the address" value="'+esc(d.end)+'">'
    +'<div class="row" style="margin-top:8px"><button type="button" class="sm" id="mf_gps">📍 Use my location</button><button type="button" class="sm" id="mf_pick">📌 Choose on the map</button></div>'
    +'<div class="mut" style="margin-top:6px">'+(d.lat!=null?'📍 Pin set ('+d.lat.toFixed(4)+', '+d.lng.toFixed(4)+') <button class="lnk" id="mf_cl" type="button">remove</button>':'No pin yet. A Google Maps link with coordinates places the pin by itself; otherwise use one of the buttons above.')+'</div>'
    +'<label>Note (optional)</label><textarea id="mf_t" rows="2" maxlength="400" placeholder="Opening hours, what to order…">'+esc(d.note)+'</textarea>'
    +'<label>Who can see it</label><div class="chips">'+[["casa","🏠 Whole house"],["sel","👥 Choose people"],["me","🔒 Only me"]].map(function(v){return '<button type="button" class="chip'+(d.vis===v[0]?" on":"")+'" data-mv="'+v[0]+'">'+v[1]+'</button>'}).join("")+'</div>'
    +(d.vis==="sel"?'<div class="chips" style="margin-top:8px">'+(tg.length?tg.map(function(t){return '<button type="button" class="chip'+(d.sh.indexOf(t.email)>-1?" on":"")+'" data-msh="'+esc(t.email)+'">'+esc(t.nome)+'</button>'}).join(""):'<span class="mut">Nobody else is in this house yet.</span>')+'</div>':'')
    +'<button class="btn" id="mf_s">Save</button>',function(o){
    var q=function(s){return o.querySelector(s)},qa=function(s,f){Array.prototype.forEach.call(o.querySelectorAll(s),f)};
    q("#mf_n").oninput=function(){d.n=this.value};q("#mf_e").oninput=function(){d.end=this.value};q("#mf_t").oninput=function(){d.note=this.value};
    qa("[data-mc]",function(b){b.onclick=function(){d.cat=b.getAttribute("data-mc");mpForm(d.id)}});
    qa("[data-mv]",function(b){b.onclick=function(){d.vis=b.getAttribute("data-mv");mpForm(d.id)}});
    qa("[data-msh]",function(b){b.onclick=function(){var e=b.getAttribute("data-msh"),i=d.sh.indexOf(e);if(i>-1)d.sh.splice(i,1);else d.sh.push(e);b.className="chip"+(i>-1?"":" on")}});
    q("#mf_gps").onclick=function(){mpLocate(function(m){d.lat=m.lat;d.lng=m.lng;mpForm(d.id)})};
    q("#mf_pick").onclick=function(){mpPick=true;closeSheet();mpFit=false;mpAuto=false;if(d.lat!=null)mpV={lat:d.lat,lng:d.lng,z:15};render();window.scrollTo(0,0)};
    var cl=q("#mf_cl");if(cl)cl.onclick=function(){d.lat=null;d.lng=null;mpForm(d.id)};
    q("#mf_s").onclick=function(){var o2=mpParse(d.end),name=(d.n||"").trim()||o2.nm;if(!name){toast("Give the place a name");return}
      var em=myEmail(),lat=d.lat!=null?d.lat:o2.lat,lng=d.lat!=null?d.lng:o2.lng,ver=[em].concat(d.vis==="sel"?d.sh.filter(function(x){return x!==em}):[]);
      var doc={n:name.slice(0,80),cat:d.cat,end:o2.end,url:o2.url,nota:(d.note||"").trim().slice(0,400),escopo:d.vis==="casa"?"casa":"priv",ver:ver,dono:em,donoNome:(P(me)?P(me).nome:firstName()).slice(0,60),criado:d.criado||Date.now()};
      if(lat!=null){doc.lat=Math.round(lat*1e6)/1e6;doc.lng=Math.round(lng*1e6)/1e6}
      var col=db.collection("lugares"),pr=d.id?col.doc(d.id).set(doc):col.add(doc);
      pr.then(function(){logAct(d.id?"lugar_editado":"lugar_novo",doc.escopo==="casa"?doc.n:"private place");mpDraft=null;closeSheet();if(doc.lat!=null&&!d.id){mpAuto=false;mpV={lat:doc.lat,lng:doc.lng,z:15}}toast("Place saved ✅");render()}).catch(function(){toast("Couldn't save. Check your connection and permission.")})}})}
function extBind(each){
  var mb=$("mp_map");if(mb)mpInit(mb);
  each("[data-mpadd]",function(b){b.onclick=function(){mpDraft=null;mpForm("")}});
  each("[data-mpo]",function(b){if(b.className.indexOf("rw")<0)return;b.onclick=function(){mpSheet(b.getAttribute("data-mpo"))}});
  each("[data-mcat]",function(b){b.onclick=function(){mpCat=b.getAttribute("data-mcat");mpFit=true;render()}});
  each("[data-mvis]",function(b){b.onclick=function(){mpVis=b.getAttribute("data-mvis");mpFit=true;render()}});
  var nr=$("mp_near");if(nr)nr.onclick=function(){if(mpMe&&mpNear){mpNear=false;render();return}mpLocate(function(){mpNear=true;mpFit=true;render()})};
  var pc=$("mp_pc");if(pc)pc.onclick=function(){mpPick=false;render();if(mpDraft)mpForm(mpDraft.id)};
  chBind(each);depBind(each)}
function shareTargets(){return (acesso.vinculos||[]).filter(function(v){return v.email!==myEmail()}).map(function(v){return{email:v.email,nome:(P(v.pid)||{}).nome||v.nome||v.email}})}
function b64of(blob){return new Promise(function(ok,err){var r=new FileReader();r.onload=function(){var x=String(r.result);ok(x.slice(x.indexOf(",")+1))};r.onerror=function(){err(r.error)};r.readAsDataURL(blob)})}
function shrink(file){return new Promise(function(res){
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size<350000)return res(file);
  var tm=setTimeout(function(){res(file)},5000),img=new Image(),u=URL.createObjectURL(file);
  img.onload=function(){clearTimeout(tm);var k=Math.min(1,1800/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);c.toBlob(function(b){URL.revokeObjectURL(u);res(b&&b.size<file.size?b:file)},"image/jpeg",.78)};
  img.onerror=function(){clearTimeout(tm);URL.revokeObjectURL(u);res(file)};img.src=u})}
function cleanArq(ref){return ref.collection("partes").get().then(function(sn){return Promise.all(sn.docs.map(function(d){return ref.collection("partes").doc(d.id).delete()}))}).then(function(){return ref.delete()}).catch(function(){})}
function upArq(){
  if(ubusy)return;var f=fpFiles($("u_f"))[0];if(!f){toast("Choose a file");return}
  var nome=$("u_n").value.trim()||f.name,cat=$("u_c").value,sc=uscope,em=myEmail(),pg=$("u_p");
  ubusy=true;pg.textContent="Preparing…";
  shrink(f).then(function(blob){
    if(blob.size>6*1048576)throw new Error("File too large (6 MB maximum).");
    var tipo=blob.type||f.type||"application/octet-stream";
    if(blob!==f&&/^image\//.test(tipo)&&!/\.jpe?g$/i.test(nome))nome=nome.replace(/\.[^.]+$/,"")+".jpg";
    return b64of(blob).then(function(b64){
      var CH=600000,n=Math.ceil(b64.length/CH)||1,ref=db.collection("arquivos").doc();
      var ver=[em].concat(sc==="casa"?[]:ushare.filter(function(x){return x!==em}));
      var meta={nome:nome,tipo:tipo,tam:blob.size,n:n,cat:cat,escopo:sc==="casa"?"casa":"priv",ver:ver,dono:em,donoPid:me||"",criado:Date.now()};
      var i=0;function next(){if(i>=n)return Promise.resolve();var k=i++;pg.textContent="Uploading "+(k+1)+" of "+n+"…";return ref.collection("partes").doc(String(k).padStart(4,"0")).set({i:k,d:b64.slice(k*CH,(k+1)*CH)}).then(next)}
      return ref.set(meta).then(next).then(function(){logAct("arquivo_enviado",sc==="casa"?nome+" (household)":"personal document"+(ver.length>1?" · shared with "+(ver.length-1):""))}).catch(function(e){return cleanArq(ref).then(function(){throw e})});
    });
  }).then(function(){ubusy=false;toast("File uploaded ✅");render()}).catch(function(e){ubusy=false;msg="Upload failed: "+(e&&e.message||e);render()});
}
function showFile(a,url){var o=document.createElement("div");o.className="ov";var t=a.tipo||"";
  o.innerHTML='<div class="top" style="width:100%;color:#fff;margin-bottom:10px"><b style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(a.nome)+'</b><span style="white-space:nowrap"><a class="sm go" style="text-decoration:none;margin-right:8px" download="'+esc(a.nome)+'" href="'+url+'">⬇️ Download</a><button class="sm" id="ov_x" style="color:#fff">✕</button></span></div>'+(/^image\//.test(t)?'<img alt="" src="'+url+'">':t==="application/pdf"?'<iframe src="'+url+'"></iframe>':'<div style="color:#fff;text-align:center">No preview available.<br>Use the Download button.</div>');
  document.body.appendChild(o);o.querySelector("#ov_x").onclick=function(){URL.revokeObjectURL(url);o.remove()}}
function arqBlob(id){var a=arqAll().filter(function(x){return x.id===id})[0];if(!a||!db)return Promise.reject(new Error("file not found"));
  return db.collection("arquivos").doc(id).collection("partes").get().then(function(sn){
    var ps=sn.docs.map(function(d){return d.data()}).sort(function(x,y){return x.i-y.i});if(ps.length<(a.n||1))throw new Error("incomplete file");
    var bin=atob(ps.map(function(p){return p.d}).join("")),arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
    return new Blob([arr],{type:a.tipo||"application/octet-stream"})})}
function openArq(id){var a=arqAll().filter(function(x){return x.id===id})[0];if(!a)return;toast("Opening…");
  arqBlob(id).then(function(b){showFile(a,URL.createObjectURL(b))}).catch(function(e){msg="Couldn't open the file: "+(e&&e.message||e);render()})}
function togShare(id,em){var a=arqAll().filter(function(x){return x.id===id})[0];if(!a||a.dono!==myEmail())return;
  var v=(a.ver||[]).slice(),i=v.indexOf(em);if(i>-1)v.splice(i,1);else v.push(em);if(v.indexOf(a.dono)<0)v.unshift(a.dono);
  logAct("arquivo_compartilhado","personal document → "+(v.length-1)+" people");
  db.collection("arquivos").doc(id).update({ver:v}).catch(function(){msg="You don't have permission.";render()})}
function delArq(id){var a=arqAll().filter(function(x){return x.id===id})[0];if(!a||!confirm("Delete \""+a.nome+"\" permanently? It won't go to the Bin."))return;
  logAct("arquivo_apagado",a.escopo==="casa"?a.nome:"personal document");
  cleanArq(db.collection("arquivos").doc(id)).then(function(){toast("File deleted")})}
function viewArq(){
  if(!db||!user)return '<div class="card empty">Files need a connection to Firebase.</div>';
  var em=myEmail(),all2=arqAll().filter(function(a){return !a.trip}),tg=shareTargets(),cnt={all:all2.length,casa:0,meus:0,comigo:0};
  all2.forEach(function(a){if(a.escopo==="casa")cnt.casa++;else if(a.dono===em)cnt.meus++;else cnt.comigo++});
  var h='<div class="chips" style="margin-bottom:12px">'+[["all","📚 All"],["casa","🏠 Household"],["meus","🔒 Mine"],["comigo","🤝 Shared with me"]].map(function(t){return '<button class="chip'+(arqTab===t[0]?" on":"")+'" data-at="'+t[0]+'">'+t[1]+' ('+cnt[t[0]]+')</button>'}).join("")+'</div>';
  var upO=tgOpen.up===undefined?!all2.length:!!tgOpen.up;h+='<button type="button" class="tgh'+(upO?' open':'')+'" data-tg="up" aria-expanded="'+upO+'"><span class="mi-i">⬆️</span><span class="tt"><b>Upload a file</b><small>Documents, receipts, photos · up to 6 MB</small></span><span class="chev">›</span></button>';
  h+='<div class="tgb'+(upO?' open':'')+'"'+(upO?'':' inert')+'><div><div class="tgi"><div class="card">'+fpick("u_f")+'<label>Name (optional)</label><input id="u_n" placeholder="e.g. Tenancy agreement"><label>Type</label><select id="u_c">'+FCATS.map(function(c){return '<option value="'+c[0]+'">'+c[1]+'</option>'}).join("")+'</select><label>Who can see it'+hq("arqvis")+'</label><div class="chips"><button class="chip'+(uscope==="casa"?" on":"")+'" data-us="casa">🏠 Household (everyone)</button><button class="chip'+(uscope==="priv"?" on":"")+'" data-us="priv">🔒 Only me / choose</button></div>'+
   '<div id="u_sh" style="display:'+(uscope==="priv"?"block":"none")+'"><div class="mut" style="margin-top:8px">Also share with:</div><div class="chips" style="margin-top:6px">'+(tg.length?tg.map(function(t){return '<button class="chip'+(ushare.indexOf(t.email)>-1?" on":"")+'" data-ush="'+esc(t.email)+'">'+esc(t.nome)+'</button>'}).join(""):'<span class="mut">Nobody else is in this house yet.</span>')+'</div></div>'+
   '<div class="mut" id="u_p" style="margin-top:8px"></div><button class="btn" id="u_s">Upload</button><div class="mut" style="margin-top:8px">Up to 6 MB per file. Photos are shrunk automatically.</div></div></div></div></div>';
  var list=all2.filter(function(a){return arqTab==="all"?true:arqTab==="casa"?a.escopo==="casa":arqTab==="meus"?(a.escopo!=="casa"&&a.dono===em):(a.escopo!=="casa"&&a.dono!==em)}).sort(function(a,b){return (b.criado||0)-(a.criado||0)});
  if(!list.length)h+='<div class="card empty">Nothing here yet.</div>';
  list.forEach(function(a){
    var own=a.dono===em,who=P(a.donoPid),sh=(a.ver||[]).filter(function(x){return x!==a.dono}).map(function(x){var v=(acesso.vinculos||[]).filter(function(y){return y.email===x})[0];return v&&P(v.pid)?P(v.pid).nome:x});
    h+='<div class="card"><div class="top"><div class="l" style="align-items:flex-start"><span style="font-size:26px">'+fIcon(a)+'</span><div style="min-width:0"><div class="hd" style="word-break:break-word">'+esc(a.nome)+'</div><div class="mut">'+esc(fcat(a.cat))+' · '+fmtSize(a.tam||0)+' · '+br(new Date(a.criado||0).toISOString().slice(0,10))+(who?' · '+esc(who.nome):'')+'</div>'+(a.escopo==="casa"?'<div class="mut">🏠 visible to everyone in the household</div>':'<div class="mut">🔒 '+(sh.length?'shared with '+esc(sh.join(", ")):'only '+(own?'you':esc(who?who.nome:"the owner")))+'</div>')+'</div></div></div>'+
     '<div class="row" style="margin-top:10px"><button class="sm go" data-ao="'+esc(a.id)+'">Open</button>'+(own&&a.escopo!=="casa"?'<button class="sm" data-ash="'+esc(a.id)+'">Share</button>':'')+(own?'<button class="sm" data-adl="'+esc(a.id)+'">Delete</button>':'')+'</div>'+
     (arqShare===a.id&&own?'<div class="owe"><div class="mut">Who can see it:</div><div class="chips" style="margin-top:6px">'+(tg.length?tg.map(function(t){return '<button class="chip'+((a.ver||[]).indexOf(t.email)>-1?" on":"")+'" data-ashp="'+esc(a.id)+'|'+esc(t.email)+'">'+esc(t.nome)+'</button>'}).join(""):'<span class="mut">Nobody available.</span>')+'</div></div>':'')+'</div>';
  });
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function viewFixas(){
  var l=fxAll().sort(function(a,b){return (+a.dia||0)-(+b.dia||0)}),npl=cfg.pessoas.filter(function(p){return p.ativo!==false}).length,h='<div class="mut intro">Rent, electricity, internet… Set them up once and the app reminds you every month so you can add them with one tap.</div>';
  if(!l.length)h+='<div class="card empty">No recurring bills yet.</div>';
  else h+='<div class="lst">'+l.map(function(f){var s2=fixaSt(f),c=catOf(f.cat);return '<div class="rw it"><div class="rw-m">'+ci(c)+'<div class="rw-t"><div class="hd">'+esc(f.nome)+(f.var?' <span class="tg">varies</span>':'')+(f.priv?' <span class="tg">🔒 private</span>':'')+'</div><div class="mut">Due on the '+ord(+f.dia)+' · '+fxSub(f)+' · '+s2.t+'</div></div><div class="amt">'+fmt(f.valor)+'</div></div><div class="det"><div class="row">'+(s2.k==="ok"?"":'<button class="sm go" data-fl="'+esc(f.id)+'">Add now</button>')+'<button class="sm" data-fr="'+esc(f.id)+'">Remove</button></div></div></div>'}).join("")+'</div>';
  h+='<div class="dh">New recurring bill'+hq("fxnew")+'</div><div class="card"><input id="fx_n" placeholder="Name (e.g. Rent, Internet)"><div class="row" style="margin-top:8px"><input id="fx_v" inputmode="decimal" placeholder="Amount ('+esc(cfg.cur)+')"><input id="fx_d" type="number" min="1" max="31" placeholder="Day of the month"></div><div id="fx_sh" style="display:'+(fxPriv?"none":"block")+'"><select id="fx_p" style="margin-top:8px">'+groups(true).map(function(k){return '<option value="'+esc(gfirst(k))+'">Paid by: '+esc(gname(k))+'</option>'}).join("")+'</select>'+(npl>1?'<label>Who will pay (split between)'+hq("fxsplit")+'</label><div class="chips">'+fxChips()+'</div>':'')+'</div><select id="fx_c" style="margin-top:8px">'+CATS.map(function(c){return '<option value="'+c[0]+'"'+(c[0]==="contas"?" selected":"")+'>'+c[2]+'</option>'}).join("")+'</select><div class="chips" style="margin-top:8px"><button type="button" class="chip'+(fxVar?" on":"")+'" id="fx_vb">↕ Amount changes every month</button>'+(npl>1?'<button type="button" class="chip'+(fxPriv?" on":"")+'" id="fx_pv">🔒 Private: only I can see it</button>':'')+'</div><button class="btn" id="fx_add">Save</button></div>';
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function save(data,ok){
  if(!data.priv)logAct(data.tipo==="acerto"?"acerto_pago":"compra_nova",desc(data));
  if(db){return db.collection("lancamentos").add(data).then(function(ref){if(ok)toast(ok,function(){undoAdd(ref.id,data)});return ref}).catch(function(e){msg="Couldn't save: "+(e&&e.message||e);render()})}
  var nid="l"+Date.now();itemsAll.unshift(Object.assign({id:nid},data));if(ok)toast(ok,function(){undoAdd(nid,data)});render();return Promise.resolve();
}
function remove(id){
  var x=items.filter(function(i){return i.id===id})[0];if(!x)return;if(!x.priv)logAct(isC(x)?"apagou_compra":"desfez_acerto",desc(x));
  var rec=Object.assign({},x);delete rec.id;rec.apagadoEm=Date.now();rec.apagadoPor=me||"";
  if(db){db.collection("historico").add(rec).then(function(r2){return db.collection("lancamentos").doc(id).delete().then(function(){toast("Deleted · kept in the Bin",function(){undoDel("lancamentos",rec,r2.id)})})}).catch(function(){msg="You don't have permission to delete.";render()})}
  else{itemsAll=itemsAll.filter(function(i){return i.id!==id});rec.id="h"+Date.now();hist.unshift(rec);render()}
}
function undoDel(col,rec,hid){var back=Object.assign({},rec);delete back.apagadoEm;delete back.apagadoPor;if(!back.priv)logAct("restaurou",descAny(back));
  db.collection(col).add(back).then(function(){return db.collection("historico").doc(hid).delete()}).then(function(){toast("Restored ♻️")}).catch(function(){msg="You don't have permission to restore.";render()})}
function restore(id){
  var x=hist.filter(function(i){return i.id===id})[0];if(!x)return;if(!x.priv)logAct("restaurou",descAny(x));
  var rec=Object.assign({},x);delete rec.id;delete rec.apagadoEm;delete rec.apagadoPor;
  if(db){db.collection(x.tipo==="nota"?"notas":"lancamentos").add(rec).then(function(){return db.collection("historico").doc(id).delete()}).then(function(){toast("Restored ♻️")}).catch(function(){msg="You don't have permission to restore.";render()})}
  else{hist=hist.filter(function(i){return i.id!==id});rec.id="l"+Date.now();(x.tipo==="nota"?notas:itemsAll).unshift(rec);toast("Restored ♻️");render()}
}
function saveCfg(){pmap=null;logAct("config",cfg.pessoas.map(function(p){return p.nome+" "+pctf(p.pct)+"%"+(p.ativo===false?" (archived)":"")}).join(", ")+" · "+cfg.cur);if(db){db.doc("config/main").set(cfg).catch(function(){msg="You don't have permission to save the settings.";render()})}}

function balances(list){
  var n={};function add(k,v){n[k]=(n[k]||0)+v}
  list.forEach(function(x){
    if(x.tipo==="acerto"){add(gkey(norm(x.de)),x.valor);add(gkey(norm(x.para)),-x.valor)}
    else{var d=x.div||LEG;for(var id in d)add(gkey(id),-x.valor*d[id]);var py=pays(x);for(var q2 in py)add(gkey(q2),py[q2])}
  });
  for(var k in n)n[k]=Math.round(n[k]);return n;
}
function settle(n){
  var d=[],c=[],out=[],i=0,j=0;
  for(var k in n){if(n[k]<-1)d.push({k:k,v:-n[k]});else if(n[k]>1)c.push({k:k,v:n[k]})}
  d.sort(function(a,b){return b.v-a.v});c.sort(function(a,b){return b.v-a.v});
  while(i<d.length&&j<c.length){var m=Math.min(d[i].v,c[j].v);out.push({de:d[i].k,para:c[j].k,valor:m});d[i].v-=m;c[j].v-=m;if(d[i].v<=1)i++;if(c[j].v<=1)j++}
  return out;
}
function stats(list){
  var cs=list.filter(isC),tot=cs.reduce(function(s,x){return s+x.valor},0);
  return '<div class="sum"><div><span>Total</span><b>'+fmt(tot)+'</b></div><div><span>Expenses</span><b>'+cs.length+'</b></div></div>';
}
function seg(cur){return '<div class="seg"><button data-go="lista" class="'+(cur==="lista"?"on":"")+'">List</button><button data-go="div" class="'+(cur==="div"?"on":"")+'">Split</button></div>'}
function catRow(){var c=catOf(cat);return ci(c)+'<span class="sr-t">'+esc(c[2])+'</span><span class="chev">›</span>'}
function pickCat(){
  var h='<div class="hd" style="font-size:17px;margin:0 2px 10px">Category</div><div class="lst">'+CATS.map(function(c){return '<button class="mrow" data-pc="'+c[0]+'">'+ci(c)+'<span class="mi-t"><b>'+esc(c[2])+'</b></span>'+(cat===c[0]?'<span class="tick">✓</span>':'')+'</button>'}).join("")+'</div>';
  openSheet(h,function(o){Array.prototype.forEach.call(o.querySelectorAll("[data-pc]"),function(b){b.onclick=function(){cat=b.getAttribute("data-pc");catT=true;closeSheet();var cp=$("cat_pick");if(cp)cp.innerHTML=catRow()}})});
}
function defPays(val){
  var d=editDiv(),g={};for(var id in d){var k=gkey(id);g[k]=(g[k]||0)+d[id]}
  var w=whos.map(function(k){return g[k]||0}),s=w.reduce(function(a,b){return a+b},0);
  if(s<=0){w=whos.map(function(){return 1});s=whos.length}
  var out={},acc=0;whos.forEach(function(k,i){var a=i===whos.length-1?val-acc:Math.round(val*w[i]/s);out[k]=a;acc+=a});return out;
}
function paySum(){var s=0;whos.forEach(function(k){s+=pamt[k]||0});return s}
function payBoxHtml(){
  if(whos.length<2)return '';
  return '<div class="pbox"><div class="top"><b>How much each person paid'+hq("paybox")+'</b><button class="lnk" id="pa_auto" type="button">Recalculate</button></div><div class="mut" style="margin:2px 0 8px">Pre-filled from the split. Adjust it if each person paid a different amount.</div>'+whos.map(function(k){return '<div class="pr">'+avk(k)+'<span class="pr-n">'+esc(gname(k))+'</span><span class="mut">'+esc(cfg.cur)+'</span><input class="mini" data-pa="'+esc(k)+'" inputmode="decimal" value="'+(pamt[k]!=null?esc((pamt[k]/100).toFixed(2)):"")+'"></div>'}).join("")+'<div class="pchk" id="pchk"></div></div>';
}
function viewNova(){
  var ed=editId?items.filter(function(i){return i.id===editId})[0]:null;if(editId&&!ed)editId="";
  var gs=groups(true);
  if(!ed)whos=whos.filter(function(k){return gs.indexOf(k)>-1});
  if(!whos.length)whos=[gs.indexOf(who)>-1?who:gs[0]];
  who=whos[0];
  var ptHtml='<label>Split between'+hq("split")+'</label><div class="chips">'+cfg.pessoas.filter(function(p){return p.ativo!==false}).map(function(p){var on=!parts||parts.indexOf(p.id)>-1;return '<button class="chip'+(on?" on":"")+'" data-pt="'+esc(p.id)+'">'+esc(p.nome)+'</button>'}).join("")+'</div>';
  var locs={};items.forEach(function(x){if(x.local)locs[x.local]=1});
  var dl=Object.keys(locs).map(function(l){return '<option value="'+esc(l)+'">'}).join("");
  var wb=gs.map(function(k){return '<button type="button" data-who="'+esc(k)+'" class="'+(whos.indexOf(k)>-1?"on":"")+'">'+avk(k)+'<small>'+esc(gname(k))+'</small></button>'}).join("");
  var sb=topLocs().map(function(s){return '<button class="chip sm2" data-st="'+s+'">'+s+'</button>'}).join("");
  var allOn=gs.length>1&&whos.length===gs.length;
  return '<div class="card">'+(ed?'<div class="top" style="margin-bottom:4px"><span class="badge">Editing</span><button class="sm" id="f_c">Cancel</button></div>':'')+'<div class="mut" style="text-align:center;margin-top:4px">Amount'+hq("amount")+'</div><div class="amt-in"><span>'+esc(cfg.cur)+'</span><input id="f_v" inputmode="decimal" placeholder="0.00" value="'+(ed?esc((ed.valor/100).toFixed(2)):pre?esc((pre.valor/100).toFixed(2)):"")+'"></div>'+
  '<label style="margin-top:6px">Who paid'+hq("paid")+'</label><div class="who">'+wb+'</div>'+(gs.length>1?'<div class="chips" style="margin-top:8px"><button type="button" class="chip'+(allOn?" on":"")+'" id="w_all">Everyone paid (already split)</button></div>':'')+'<div class="mut hint">Tap more than one person if the bill was already split when you paid. '+hq("allpaid")+'</div><div id="pay_box">'+payBoxHtml()+'</div>'+(ed?'':ptHtml+'<div class="chips" style="margin-top:10px"><button type="button" class="chip'+(sopen?" on":"")+'" id="sp_t">🧾 Split by item</button><button type="button" class="chip'+(dyOn?" on":"")+'" id="dy_b">📅 Split by days</button></div><div id="sp_box">'+splitHtml()+'</div><div id="dy_box"></div>')+
  '<label>Category'+hq("cat")+'</label><button class="selrow" id="cat_pick" type="button">'+catRow()+'</button>'+
  '<label>Place'+hq("place")+'</label><input id="f_l" list="dl" placeholder="e.g. Lidl, Tesco, Electric Ireland" value="'+(ed?esc(ed.local||""):pre?esc(pre.local):"")+'"><datalist id="dl">'+dl+'</datalist><div class="chips" style="margin-top:6px">'+sb+'</div>'+
  '<label>What was bought'+hq("items")+'</label><textarea id="f_i" rows="3" placeholder="Meat, rice, vegetables">'+(ed?esc(ed.itens||""):pre?esc(pre.itens):"")+'</textarea>'+'<label>Date'+hq("date")+'</label><input id="f_d" type="date" value="'+(ed?esc(ed.data||today()):today())+'">'+'<label>Trip or event (optional)</label><input id="f_t" list="vl" maxlength="40" placeholder="e.g. Dublin weekend" value="'+esc(ed?(ed.viag||""):(preViag||""))+'"><datalist id="vl">'+vgNames().map(function(n){return '<option value="'+esc(n)+'">'}).join("")+'</datalist>'+(db&&user&&!ed?'<label>Receipt (optional)</label>'+fpick("f_r",false,"rcp")+'':'')+
  '<div class="owe" id="prev">Enter the amount to see the split.</div>'+
  '<button class="btn" id="f_s">'+(ed?"Save changes":"Save")+'</button></div>'+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
var fp="";
function avs(k){return avk(k).replace('class="av"','class="av mini"')}
function closeSheet(){sheetKind="";var s=document.querySelector(".sov");if(s)s.remove();document.body.style.overflow=""}
function openSheet(html,bind){var so=document.querySelector(".sov"),sc=so&&so.querySelector(".sheet");
  if(sc){sheetKind="";var oh=sc.querySelector(".sh-h"),ok=oh?oh.textContent:"",st=sc.scrollTop;sc.innerHTML='<div class="grab"></div>'+html;var nh=sc.querySelector(".sh-h");sc.scrollTop=nh&&nh.textContent===ok?st:0;ctBind(so);if(bind)bind(so);return so}
  closeSheet();var o=document.createElement("div");o.className="sov";o.innerHTML='<div class="sheet"><div class="grab"></div>'+html+'</div>';document.body.appendChild(o);document.body.style.overflow="hidden";o.onclick=function(e){if(e.target===o)closeSheet()};ctBind(o);if(bind)bind(o);return o}
function startEdit(id){var x=items.filter(function(i){return i.id===id})[0];if(!x)return;editId=x.id;var g=paysG(x),ks=Object.keys(g).sort(function(a,b){return g[b]-g[a]});whos=ks.slice();who=ks[0];pamt={};ks.forEach(function(k){pamt[k]=g[k]});pedit=ks.length>1;cat=x.cat||"alim";tab="nova";msg="";render();window.scrollTo(0,0)}
function repeatItem(id){var x=items.filter(function(i){return i.id===id})[0];if(!x)return;
  var ks=payKeys(x);whos=ks.slice();who=ks[0];pamt={};pedit=false;cat=x.cat||"alim";
  var d=x.div||LEG,ids=Object.keys(d).filter(function(k){return d[k]>0&&P(k)&&P(k).ativo!==false}),act=cfg.pessoas.filter(function(p){return p.ativo!==false}).map(function(p){return p.id});
  parts=ids.length&&ids.length<act.length?ids:null;
  pre={local:x.local||"",itens:x.itens||"",valor:x.valor};editId="";tab="nova";msg="";render();window.scrollTo(0,0)}
function emailsFor(x){var s=involved(x),out=[myEmail()];(acesso.vinculos||[]).forEach(function(v){if(s[gkey(v.pid)]&&out.indexOf(v.email)<0)out.push(v.email)});return out}
var FP_DOCS="application/*,text/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.rtf,.txt,.csv,.eml,.msg,.zip,.pkpass";
function fpAcc(k,m){if(k==="cam"||k==="img")return "image/*";if(m==="rcp")return k==="doc"?"application/pdf,.pdf":"image/*,application/pdf";return k==="doc"?FP_DOCS:""}
function fpBtns(m){return '<button type="button" data-fk="cam"><span>📷</span>Camera</button><button type="button" data-fk="img"><span>🖼️</span>Photos</button><button type="button" data-fk="doc"><span>📄</span>'+(m==="rcp"?"PDF":"Files")+'</button><button type="button" data-fk="any"><span>📁</span>Choose '+(m==="rcp"?"a file":"files")+'</button>'}
function fpick(id,multi,m){return '<input type="file" id="'+id+'" hidden'+(multi?' multiple':'')+'><div class="fsrc" data-fp="'+id+'" data-m="'+(m||"")+'">'+fpBtns(m)+'</div><div class="fsel" data-fs="'+id+'"></div>'}
function fpFiles(el){return el?(el._fp||Array.prototype.slice.call(el.files||[])):[]}
function fpOpen(k,multi,m,cb){Array.prototype.forEach.call(document.querySelectorAll(".fptmp"),function(e){e.remove()});
  var i=document.createElement("input");i.type="file";i.className="fptmp";i.style.display="none";var a=fpAcc(k,m);if(a)i.accept=a;if(k==="cam")i.setAttribute("capture","environment");else if(multi)i.multiple=true;
  i.onchange=function(){var l=Array.prototype.slice.call(i.files||[]);i.remove();if(l.length)cb(l)};document.body.appendChild(i);i.click()}
function fpShow(id){var w=document.querySelector('[data-fs="'+id+'"]'),h=document.getElementById(id);if(!w||!h)return;var l=fpFiles(h);
  w.innerHTML=l.map(function(f,i){return '<div class="fchip"><span>'+(/^image\//.test(f.type)?"🖼️":"📄")+'</span><b>'+esc(f.name)+'</b><small>'+fmtSize(f.size)+'</small><button type="button" data-fx="'+i+'" aria-label="Remove">✕</button></div>'}).join("")}
function fpAdd(id,l){var h=document.getElementById(id);if(!h)return;h._fp=h.multiple?fpFiles(h).concat(l):l.slice(0,1);fpShow(id)}
function fpMenu(m,multi,cb){Array.prototype.forEach.call(document.querySelectorAll(".fpop"),function(e){e.remove()});var d=document.createElement("div");d.className="fpop";
  d.innerHTML='<div class="fpop-b"><div class="hd">Add from…</div><div class="fsrc">'+fpBtns(m)+'</div><button type="button" class="sm" data-fc="1">Cancel</button></div>';document.body.appendChild(d);
  d.onclick=function(e){var b=e.target.closest("[data-fk]");if(b){d.remove();fpOpen(b.getAttribute("data-fk"),multi,m,cb)}else if(e.target===d||e.target.closest("[data-fc]"))d.remove()}}
document.addEventListener("click",function(e){var t=e.target;if(!t||!t.closest)return;
  var x=t.closest("[data-fx]");if(x){var w=x.closest("[data-fs]"),h=w&&document.getElementById(w.getAttribute("data-fs"));if(h){e.preventDefault();var l=fpFiles(h).slice();l.splice(+x.getAttribute("data-fx"),1);h._fp=l;fpShow(h.id)}return}
  var b=t.closest(".fsrc[data-fp] [data-fk]");if(!b)return;e.preventDefault();var w2=b.closest(".fsrc"),id=w2.getAttribute("data-fp"),h2=document.getElementById(id);if(h2)fpOpen(b.getAttribute("data-fk"),h2.multiple,w2.getAttribute("data-m")||"",function(l){fpAdd(id,l)})});
function pickReceipt(id){var x=itemsAll.filter(function(i){return i.id===id})[0];if(!x||!db)return;
  fpMenu("rcp",false,function(l){if(l[0])uploadReceipt(id,l[0],x)})}
function uploadReceipt(id,f,x){toast("Uploading receipt…");
    shrink(f).then(function(blob){if(blob.size>6*1048576)throw new Error("File too large (6 MB maximum).");
      var tipo=blob.type||f.type||"application/octet-stream";
      return b64of(blob).then(function(b64){
        var CH=600000,n=Math.ceil(b64.length/CH)||1,ref=db.collection("arquivos").doc(),ext=tipo==="application/pdf"?".pdf":tipo==="image/png"?".png":".jpg";
        var meta={nome:"Receipt · "+(x.local||catOf(x.cat)[2])+" · "+br(x.data)+ext,tipo:tipo,tam:blob.size,n:n,cat:"recibo",escopo:"priv",ver:emailsFor(x),dono:myEmail(),donoPid:me||"",criado:Date.now()};
        var i=0;function next(){if(i>=n)return Promise.resolve();var k=i++;return ref.collection("partes").doc(String(k).padStart(4,"0")).set({i:k,d:b64.slice(k*CH,(k+1)*CH)}).then(next)}
        return ref.set(meta).then(next).then(function(){return db.collection("lancamentos").doc(id).update({recibo:ref.id})}).then(function(){logAct("arquivo_enviado","receipt · "+meta.nome);toast("Receipt attached ✅")}).catch(function(e){return cleanArq(ref).then(function(){throw e})});
      })}).catch(function(e){msg="Upload failed: "+(e&&e.message||e);render()})}
function shareSummary(){
  var cs=curList.filter(isC),tot=cs.reduce(function(s,x){return s+x.valor},0),bycat={},paid={};
  cs.forEach(function(x){var c=x.cat||"outros";bycat[c]=(bycat[c]||0)+x.valor;var pg=paysG(x);for(var k in pg)paid[k]=(paid[k]||0)+pg[k]});
  var t="🇮🇪 My Ireland · "+(all?"All months":mlabel(mon))+"\nTotal: "+fmt(tot)+" · "+cs.length+(cs.length===1?" expense":" expenses");
  var ck=Object.keys(bycat).sort(function(a,b){return bycat[b]-bycat[a]}).slice(0,4);
  if(ck.length)t+="\n\nTop categories"+ck.map(function(k){return "\n• "+catOf(k)[2]+": "+fmt(bycat[k])}).join("");
  var pk=Object.keys(paid).sort(function(a,b){return paid[b]-paid[a]});
  if(pk.length)t+="\n\nWho paid"+pk.map(function(k){return "\n• "+gname(k)+": "+fmt(paid[k])}).join("");
  var st=mineRows(settle(balances(curAll)));
  if(st.length)t+="\n\nTo settle"+st.map(function(x){return "\n• "+gname(x.de)+" → "+gname(x.para)+": "+fmt(x.valor)}).join("");
  if(navigator.share){navigator.share({text:t}).catch(function(){})}else window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")}
function remOn(){try{return "Notification" in window&&Notification.permission==="granted"&&localStorage.getItem("mi:rem")==="1"}catch(e){return false}}
function remRow(){if(!("Notification" in window))return "";return '<div class="rw"><div class="rw-m"><div class="rw-t"><div class="hd">Reminders'+hq("rem")+'</div><div class="mut">A notification for notices, events and recurring bills due soon, once a day when you open the app</div></div><button class="sm'+(remOn()?" go":"")+'" id="rem_t">'+(remOn()?"On":"Turn on")+'</button></div></div>'}
function toggleRem(){
  if(remOn()){try{localStorage.setItem("mi:rem","0")}catch(e){}render();return}
  Notification.requestPermission().then(function(p){if(p==="granted"){try{localStorage.setItem("mi:rem","1");localStorage.removeItem("mi:remday")}catch(e){}toast("Reminders on ✅");checkRem()}else toast("Notifications are blocked in your browser settings");render()})}
function checkRem(){try{if(!remOn())return;var td=today();if(localStorage.getItem("mi:remday")===td)return;
  var l=notas.filter(function(n){return !n.feito&&!n.lista&&n.data&&visNote(n)&&n.data<=addDays(1)}).map(function(n){return{d:n.data,t:String(n.texto).slice(0,50)}});
  evs.forEach(function(e){if(!visNote(e))return;for(var k=0;k<2;k++){var d1=addDays(k);if(evOn(e,d1))l.push({d:d1,t:(e.hora&&!e.dia?e.hora+" ":"")+String(e.titulo).slice(0,50)})}});
  fxAll().forEach(function(f){var s=fixaSt(f);if(s.k!=="ok"&&s.dd<=2&&s.dd>=-10)l.push({d:addDays(s.dd),t:f.nome+" · "+fmt(f.valor)})});
  if(!l.length)return;l.sort(function(a,b){return a.d.localeCompare(b.d)});
  localStorage.setItem("mi:remday",td);
  var body=l.slice(0,4).map(function(n){var d=daysTo(n.d);return (d<0?"Overdue: ":d===0?"Today: ":"Tomorrow: ")+n.t}).join("\n"),o={body:body,icon:"icons/icon-192.png",badge:"icons/icon-192.png",tag:"mi-rem"},ttl="My Ireland · "+l.length+(l.length===1?" reminder":" reminders");
  if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(function(rg){rg.showNotification(ttl,o)}).catch(function(){});else new Notification(ttl,o)}catch(e){}}
function longDate(d){return d?new Date(d+"T12:00:00").toLocaleDateString("en-IE",{weekday:"long",day:"numeric",month:"long",year:"numeric"}):"—"}
function sheetItem(id){
  var x=items.filter(function(i){return i.id===id})[0];if(!x)return;
  if(!isC(x)){
    openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">💸</span><div><div class="mut">Payment settled</div><div class="big">'+fmt(x.valor)+'</div></div></div><div class="kvs"><div><span>Who paid</span><b>'+esc(gname(gkey(norm(x.de))))+'</b></div><div><span>Who received</span><b>'+esc(gname(gkey(norm(x.para))))+'</b></div>'+(x.refNome?'<div><span>For expense</span><b>'+esc(x.refNome)+'</b></div>':'')+'<div><span>Date</span><b>'+esc(longDate(x.data))+'</b></div>'+(x.lanc&&P(x.lanc)?'<div><span>Recorded by</span><b>'+esc(P(x.lanc).nome)+'</b></div>':'')+'</div><div class="row"><button class="sm" data-x="del">Undo settlement</button></div>',function(o){o.querySelector('[data-x="del"]').onclick=function(){closeSheet();remove(id)}});
    return;
  }
  var c=catOf(x.cat),pks=payKeys(x),pg=paysG(x),d=x.div||LEG,g={},multi=pks.length>1;
  for(var i in d){var k=gkey(i);g[k]=(g[k]||0)+d[i]}
  var ks=Object.keys(g);pks.forEach(function(k){if(ks.indexOf(k)<0)ks.push(k)});
  var h='<div class="sh-h"><span class="ci xl" style="--c:'+c[3]+'">'+c[1]+'</span><div><div class="mut">'+esc(c[2])+' · '+br(x.data)+'</div><div class="hd" style="font-size:17px">'+esc(x.local||c[2])+'</div></div></div>';
  h+='<div class="big" style="margin:0 2px 12px">'+fmt(x.valor)+'</div>';
  h+='<div class="payer">'+(multi?'<span class="avs">'+pks.map(function(k){return avk(k)}).join("")+'</span>':avk(pks[0]))+'<div><div class="mut">'+(multi?"Who paid (split at the time)":"Who paid")+'</div><b style="font-size:16px">'+esc(payName(x))+'</b></div></div>';
  if(x.itd&&x.itd.length)h+='<div class="card" style="padding:12px 14px"><div class="mut">Split by item</div>'+x.itd.map(function(r){return '<div class="nt" style="margin-top:4px">'+esc(r.n||"Item")+' · '+fmt(r.v)+' · '+esc((r.p||[]).map(function(id){return P(id)?P(id).nome:""}).filter(Boolean).join(", "))+'</div>'}).join("")+'</div>';
  if(x.itens)h+='<div class="card" style="padding:12px 14px"><div class="mut">What was bought</div><div class="nt" style="margin-top:4px">'+esc(x.itens)+'</div></div>';
  h+='<div class="dh" style="margin-top:4px">Split</div><div class="lst">'+ks.map(function(k){var sh=Math.round(x.valor*(g[k]||0)),pd=pg[k]||0,net=pd-sh;return '<div class="rw"><div class="rw-m">'+avk(k)+'<div class="rw-t"><div class="hd">'+esc(gname(k))+'</div><div class="mut">'+pctf((g[k]||0)*100)+'% of the bill · paid '+fmt(pd)+'</div></div><div style="text-align:right"><div class="amt">'+fmt(sh)+'</div>'+(net<-1?'<div class="mut neg">owes '+fmt(-net)+'</div>':net>1?'<div class="mut pos">gets back '+fmt(net)+'</div>':'<div class="mut">settled</div>')+'</div></div></div>'}).join("")+'</div>';
  h+='<div class="owe" style="margin:-4px 0 12px">'+oweFor(pg,x.valor,d)+'</div>'+expPayHtml(x);
  h+='<div class="kvs"><div><span>Date</span><b>'+esc(longDate(x.data))+'</b></div>'+(x.viag?'<div><span>Trip or event</span><b>'+esc(x.viag)+'</b></div>':'')+'<div><span>Added by</span><b>'+esc(x.lanc&&P(x.lanc)?P(x.lanc).nome:"not recorded")+'</b></div>'+(x.criado?'<div><span>Recorded on</span><b>'+esc(dt(x.criado))+'</b></div>':'')+'</div>';
  h+='<div class="row"><button class="sm go" data-x="ed">Edit</button><button class="sm" data-x="rp">🔁 Repeat</button>'+(db&&user?'<button class="sm" data-x="rc">'+(x.recibo?"🧾 Receipt":"📎 Receipt")+'</button>':'')+'<button class="sm" data-x="del">Delete</button></div>';
  openSheet(h,function(o){bindExpPay(o,x);o.querySelector('[data-x="ed"]').onclick=function(){closeSheet();startEdit(id)};o.querySelector('[data-x="rp"]').onclick=function(){closeSheet();repeatItem(id)};var rcb=o.querySelector('[data-x="rc"]');if(rcb)rcb.onclick=function(){closeSheet();if(x.recibo)openArq(x.recibo);else pickReceipt(id)};o.querySelector('[data-x="del"]').onclick=function(){closeSheet();remove(id)}});
}
function noteLab(n){return n.lista?(n.feito?"Back on the list":"Mark as bought"):(n.feito?"Reopen":"Mark as done")}
function sheetNota(id){
  var n=notas.filter(function(i){return i.id===id})[0];if(!n)return;
  var au=P(n.autor),pa=pnames(n);
  var h='<div class="sh-h"><span class="ci xl" style="--c:'+(n.lista?"var(--ac2)":"var(--ac)")+'">'+(n.lista?"🛒":n.fixado?"📌":"📝")+'</span><div><div class="mut">'+(n.lista?"Shopping list item":"Notice")+(n.fixado?" · pinned":"")+'</div><span class="tg'+(n.feito?"":" bad")+'">'+(n.feito?(n.lista?"Bought":"Done"):"Pending")+'</span></div></div>';
  h+='<div class="card" style="padding:14px"><div class="nt" style="font-size:16px">'+esc(n.texto)+'</div></div>';
  h+='<div class="kvs">'+(au?'<div><span>Written by</span><b>'+esc(au.nome)+'</b></div>':'')+'<div><span>For</span><b>'+(pa?esc(pa):"Everyone")+'</b></div>'+(n.data?'<div><span>Date</span><b>'+esc(longDate(n.data))+'</b></div>':'')+(n.imp?'<div><span>Priority</span><b>⭐ Important</b></div>':'')+(n.criado?'<div><span>Created on</span><b>'+esc(dt(n.criado))+'</b></div>':'')+'</div>';
  h+='<button class="btn" data-x="ok" style="margin-top:0">'+(n.feito?"↺ ":"✓ ")+noteLab(n)+'</button><div class="row" style="margin-top:8px"><button class="sm" data-x="ed">✏️ Edit</button><button class="sm" data-x="pin">'+(n.fixado?"Unpin":"📌 Pin")+'</button><button class="sm" data-x="del">Delete</button></div>';
  openSheet(h,function(o){o.querySelector('[data-x="ed"]').onclick=function(){sheetNotaEdit(id)};o.querySelector('[data-x="ok"]').onclick=function(){closeSheet();toggleNota(id)};o.querySelector('[data-x="pin"]').onclick=function(){closeSheet();togglePin(id)};o.querySelector('[data-x="del"]').onclick=function(){closeSheet();removeNota(id)}});
}
function sheetNotaEdit(id){
  var n=notas.filter(function(i){return i.id===id})[0];if(!n)return;
  var sel=pl(n).slice(),act=cfg.pessoas.filter(function(p){return p.ativo!==false||sel.indexOf(p.id)>-1});
  var h='<div class="sh-h"><span class="ci xl" style="--c:'+(n.lista?"var(--ac2)":"var(--ac)")+'">✏️</span><div><div class="hd" style="font-size:17px">'+(n.lista?"Edit shopping list item":"Edit notice")+'</div></div></div>';
  h+='<label>'+(n.lista?"Items (one per line)":"Text")+'</label><textarea id="e_t" rows="5" style="width:100%">'+esc(n.texto)+'</textarea>';
  h+='<div class="row" style="margin-top:8px"><div><label>Date (optional)</label><input id="e_d" type="date" value="'+esc(n.data||"")+'"></div></div><label>Who for</label>'+whoPick(sel,act);
  if(!n.lista)h+='<label>Important</label><select id="e_i"><option value="">No</option><option value="1"'+(n.imp?" selected":"")+'>⭐ Yes: show on Home with a countdown</option></select>';
  h+='<button class="btn" data-x="sv">Save changes</button><div class="row" style="margin-top:8px"><button class="sm" data-x="cx">Cancel</button></div>';
  openSheet(h,function(o){
    bindWho(o,sel);
    o.querySelector('[data-x="cx"]').onclick=function(){sheetNota(id)};
    o.querySelector('[data-x="sv"]').onclick=function(){
      var tx=o.querySelector("#e_t").value.trim();if(!tx){toast("Please write something");return}
      var upd={texto:tx,data:o.querySelector("#e_d").value||""};Object.assign(upd,paraF(sel));var ei=o.querySelector("#e_i");if(ei)upd.imp=!!ei.value;
      logAct("nota_editada",descAny(Object.assign({},n,upd)));closeSheet();
      if(db){db.collection("notas").doc(id).update(upd).then(function(){toast("Saved ✅")}).catch(function(){msg="You don't have permission.";render()})}else{Object.assign(n,upd);toast("Saved ✅");render()}
    };
  });
}
function sheetCat(k,scope){
  var pl=scope==="div"?items.filter(inPeriod):items.filter(function(x){return (x.data||"").slice(0,7)===today().slice(0,7)});
  var c=catOf(k),cs=pl.filter(function(x){return isC(x)&&(x.cat||"outros")===k}).sort(function(a,b){return (b.data||"").localeCompare(a.data||"")||(b.criado||0)-(a.criado||0)}),tot=cs.reduce(function(s,x){return s+x.valor},0),by={},mx=1;
  cs.forEach(function(x){var pg=paysG(x);for(var g in pg)by[g]=(by[g]||0)+pg[g]});
  Object.keys(by).forEach(function(g){if(by[g]>mx)mx=by[g]});
  var h='<div class="sh-h"><span class="ci xl" style="--c:'+c[3]+'">'+c[1]+'</span><div><div class="mut">'+(scope==="div"&&all?"All months":esc(mlabel(scope==="div"?mon:today().slice(0,7))))+'</div><div class="big">'+fmt(tot)+'</div></div></div><div class="hd" style="margin:0 2px 10px;font-size:16px">'+esc(c[2])+' · '+cs.length+(cs.length===1?" expense":" expenses")+'</div>';
  if(!cs.length)h+='<div class="card empty">No expenses in this category.</div>';
  else{
    h+='<div class="dh">Who paid</div><div class="lst">'+Object.keys(by).sort(function(a,b){return by[b]-by[a]}).map(function(g){return '<div class="rw"><div class="rw-m">'+avk(g)+'<div class="rw-t"><div class="top"><span class="hd">'+esc(gname(g))+'</span><b>'+fmt(by[g])+'</b></div><div class="bar"><i style="width:'+Math.round(by[g]/mx*100)+'%;background:'+colorOf(g)+'"></i></div></div></div></div>'}).join("")+'</div>';
    h+='<div class="dh">Expenses</div><div class="lst">'+cs.map(function(x){return gRow(x,true)}).join("")+'</div>';
  }
  openSheet(h,function(o){Array.prototype.forEach.call(o.querySelectorAll("[data-sc]"),function(b){b.onclick=function(){sheetItem(b.getAttribute("data-sc"))}})});
}
function sheetSaldos(){
  var paid={},part={},acr={};
  items.forEach(function(x){
    if(x.tipo==="acerto"){var a=gkey(norm(x.de)),b=gkey(norm(x.para));acr[a]=(acr[a]||0)+x.valor;acr[b]=(acr[b]||0)-x.valor;return}
    var pg=paysG(x);for(var pk in pg)paid[pk]=(paid[pk]||0)+pg[pk];var d=x.div||LEG;for(var i in d){var k=gkey(i);part[k]=(part[k]||0)+x.valor*d[i]}
  });
  var keys=groups(true);[paid,part,acr].forEach(function(o){for(var k in o)if(keys.indexOf(k)<0)keys.push(k)});if(me)keys=[gkey(me)];
  var net=balances(itemsAll),st=mineRows(settle(net));
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">⚖️</span><div><div class="mut">How we got to the settle-up amounts</div><div class="hd" style="font-size:17px">Calculation for your expenses</div></div></div>';
  h+='<div class="mut intro">Balance = what the person paid − their share of the expenses + settlements already made. Negative means they owe; positive means they get money back.</div>';
  h+='<div class="lst">'+keys.map(function(k){var s=Math.round(net[k]||0);return '<div class="rw"><div class="rw-m">'+avk(k)+'<div class="rw-t"><div class="hd">'+esc(gname(k))+'</div><div class="mut">Paid '+fmt(paid[k]||0)+' · Share '+fmt(Math.round(part[k]||0))+(acr[k]?' · Settled '+(acr[k]>0?"+":"−")+fmt(Math.abs(acr[k])):'')+'</div></div><div class="amt '+(s<-1?"neg":s>1?"pos":"")+'">'+(s>0?"+":s<0?"−":"")+fmt(Math.abs(s))+'</div></div></div>'}).join("")+'</div>';
  h+='<div class="dh">To be all square</div>';
  h+=st.length?'<div class="lst">'+st.map(function(s){return '<div class="rw"><div class="rw-m act"><div class="rw-t"><div class="hd">'+esc(gname(s.de))+' → '+esc(gname(s.para))+'</div></div><div class="amt">'+fmt(s.valor)+'</div></div></div>'}).join("")+'</div>':'<div class="card"><span class="badge">All square</span> <span class="mut">Nobody owes anything.</span></div>';
  openSheet(h);
}
function gRow(x,sd){
  var c=catOf(x.cat),pks=payKeys(x),multi=pks.length>1;
  return '<div class="rw clk" data-sc="'+esc(x.id)+'"><div class="rw-m"><span class="ciw">'+ci(c)+(multi?'<span class="av mini" style="background:var(--tx)">'+pks.length+'</span>':avs(pks[0]))+'</span><div class="rw-t"><div class="hd">'+esc(x.local||c[2])+'</div><div class="mut"><b class="pgn">'+esc(payName(x))+'</b> '+(multi?'paid':'paid')+' · '+esc(c[2])+expTag(x)+(sd?' · '+br(x.data).slice(0,5):'')+'</div></div><div class="amt">'+fmt(x.valor)+'</div><span class="chev">›</span></div></div>';
}
function aRow(x){
  return '<div class="rw clk" data-sc="'+esc(x.id)+'"><div class="rw-m"><span class="ci" style="--c:var(--ac)">💸</span><div class="rw-t"><div class="hd">Payment settled</div><div class="mut"><b class="pgn">'+esc(gname(gkey(norm(x.de))))+'</b> paid '+esc(gname(gkey(norm(x.para))))+(x.refNome?' · for '+esc(x.refNome):'')+'</div></div><div class="amt">'+fmt(x.valor)+'</div><span class="chev">›</span></div></div>';
}
function viewLista(list){
  var qq=q.toLowerCase(),used2={};list.forEach(function(x){if(isC(x))used2[x.cat||"outros"]=1});
  var l=list.filter(function(x){if(fc&&(!isC(x)||(x.cat||"outros")!==fc))return false;if(fp&&(!isC(x)||paysG(x)[fp]==null))return false;return !qq||((x.local||"")+" "+(x.itens||"")+" "+(isC(x)?payName(x):"")).toLowerCase().indexOf(qq)>-1})
   .sort(function(x,y){return (y.data||"").localeCompare(x.data||"")||(y.criado||0)-(x.criado||0)});
  var h=seg("lista")+stats(list)+'<input id="q" type="search" placeholder="Search place, item or person" value="'+esc(q)+'"><div class="chips scr" style="margin-bottom:6px"><button class="chip'+(fp===""?" on":"")+'" data-fp="">Any payer</button>'+groups(true).map(function(k){return '<button class="chip'+(fp===k?" on":"")+'" data-fp="'+esc(k)+'">'+esc(gname(k))+' paid</button>'}).join("")+'</div><div class="chips scr" style="margin-top:0"><button class="chip'+(fc===""?" on":"")+'" data-fc="">All categories</button>'+CATS.filter(function(c){return used2[c[0]]}).map(function(c){return '<button class="chip'+(fc===c[0]?" on":"")+'" data-fc="'+c[0]+'">'+c[2]+'</button>'}).join("")+'</div>';
  if(!l.length)return h+'<div class="card empty">No expenses found.</div>';
  var tot2=l.length;l=l.slice(0,lim);
  var more=tot2>l.length?'<button class="btn" data-more="1" style="margin-top:0">Show more ('+(tot2-l.length)+')</button>':"";
  var out="",lastD=null,opn=false;
  l.forEach(function(x){var d=x.data||"";if(d!==lastD){if(opn)out+='</div>';out+=dayHdr(d)+'<div class="lst">';opn=true;lastD=d}out+=isC(x)?gRow(x,false):aRow(x)});
  if(opn)out+='</div>';
  return h+out+more;
}
function catOf(k){for(var i=0;i<CATS.length;i++)if(CATS[i][0]===k)return CATS[i];return CATS[8]}
function viewDiv(list,listAll){curList=list;curAll=listAll||list;
  var cs=list.filter(isC),net=balances(listAll||list),st=mineRows(settle(net)),paid={},part={},bycat={},tot=0,max=1;
  cs.forEach(function(x){var pg=paysG(x);for(var pk in pg)paid[pk]=(paid[pk]||0)+pg[pk];tot+=x.valor;var d=x.div||LEG;for(var id in d){var k=gkey(id);part[k]=(part[k]||0)+x.valor*d[id]}var c=x.cat||"outros";bycat[c]=(bycat[c]||0)+x.valor});
  var keys=groups(true);[paid,part].forEach(function(o){for(var k in o)if(keys.indexOf(k)<0)keys.push(k)});
  keys.forEach(function(k){if((paid[k]||0)>max)max=paid[k]});
  var h=seg("div")+stats(list);
  if(!all){var mkeys=[],mp=mon.split("-");for(var i2=5;i2>=0;i2--){var d0=new Date(+mp[0],+mp[1]-1-i2,1);mkeys.push(d0.getFullYear()+"-"+pad(d0.getMonth()+1))}
    var mv=mkeys.map(function(k){var s2=0;items.forEach(function(x){if(isC(x)&&(x.data||"").slice(0,7)===k)s2+=x.valor});return s2}),mmax=Math.max.apply(null,mv.concat([1]));
    h+='<div class="card"><div class="top"><span class="mut">Last 6 months'+hq("chart")+'</span><button class="sm" data-sum="1">📤 Share summary</button></div><div class="chart">'+mkeys.map(function(k,i){var q3=k.split("-");return '<div'+(i===5?' class="cur"':'')+'><b>'+(mv[i]?Math.round(mv[i]/100):"")+'</b><i style="height:'+Math.max(3,Math.round(mv[i]/mmax*80))+'%"></i>'+new Date(+q3[0],+q3[1]-1,1).toLocaleDateString("en-IE",{month:"short"})+'</div>'}).join("")+'</div></div>'}
  else h+='<div class="row" style="margin-bottom:8px"><button class="sm" data-sum="1">📤 Share summary</button></div>';
  if(!all){var p=mon.split("-"),pm=new Date(+p[0],+p[1]-2,1),pk2=pm.getFullYear()+"-"+pad(pm.getMonth()+1),pt=0;
    items.forEach(function(x){if(isC(x)&&(x.data||"").slice(0,7)===pk2)pt+=x.valor});
    if(pt>0){var d2=Math.round((tot-pt)/pt*100);h+='<div class="mut" style="margin:-4px 4px 12px">'+(d2>=0?"▲ ":"▼ ")+Math.abs(d2)+'% vs last month ('+fmt(pt)+')</div>'}}
  h+='<div class="dh">Still to settle'+hq("tosettle")+'</div>';
  if(!cs.length)h+='<div class="card empty">No expenses in this period.</div>';
  else if(st.length)h+='<div class="lst">'+st.map(function(s){return '<div class="rw"><div class="rw-m act"><div class="rw-t"><div class="hd">'+esc(gname(s.de))+' → '+esc(gname(s.para))+'</div><div class="amt pos">'+fmt(s.valor)+'</div></div><button class="sm" data-sh="'+esc(gfirst(s.de))+','+esc(gfirst(s.para))+','+s.valor+'">Send</button><button class="sm go" data-ac="'+esc(gfirst(s.de))+','+esc(gfirst(s.para))+','+s.valor+'">Mark as paid</button></div></div>'}).join("")+'</div>';
  else h+='<div class="card"><span class="badge">All square</span> <span class="mut">nobody owes anything in this period</span></div>';
  var pagos=list.filter(function(x){return !isC(x)});
  if(pagos.length)h+='<div class="dh">Settlements already paid'+hq("settled")+'</div><div class="lst">'+pagos.map(aRow).join("")+'</div>';
  h+='<div class="dh">Who paid how much'+hq("whopaid")+'</div><div class="lst">'+keys.map(function(k){return '<div class="rw"><div class="rw-m">'+avk(k)+'<div class="rw-t"><div class="top"><span class="hd">'+esc(gname(k))+'</span><b>'+fmt(paid[k]||0)+'</b></div><div class="mut">Share: '+pctf(tot?(part[k]||0)/tot*100:0)+'% · '+fmt(Math.round(part[k]||0))+'</div><div class="bar"><i style="width:0;background:'+colorOf(k)+'" data-bw="'+Math.round((paid[k]||0)/max*100)+'"></i></div></div></div></div>'}).join("")+'</div>';
  var ks=Object.keys(bycat).sort(function(a,b){return bycat[b]-bycat[a]});
  h+='<div class="dh">By category'+hq("bycat")+'</div>';
  if(!ks.length)h+='<div class="card empty">No data.</div>';
  else h+='<div class="lst">'+ks.map(function(k){var c=catOf(k),pc=Math.round(bycat[k]/tot*100);return '<div class="rw clk" data-sk="'+k+'|div"><div class="rw-m">'+ci(c)+'<div class="rw-t"><div class="top"><span class="hd">'+c[2]+' <span class="mut" style="font-weight:500">'+pc+'%</span></span><b>'+fmt(bycat[k])+'</b></div><div class="bar"><i style="width:0;background:'+c[3]+'" data-bw="'+pc+'"></i></div></div></div></div>'}).join("")+'</div>';
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function viewHist(){
  var l=hist.filter(visH).sort(function(a,b){return (b.apagadoEm||0)-(a.apagadoEm||0)});
  var h='<div class="mut" style="margin:0 4px 10px">Anything you delete is kept here. You can restore it.</div>';
  if(!l.length)return h+'<div class="card empty">Nothing has been deleted yet.</div>';
  return h+l.map(function(x){
    if(x.tipo==="nota"){var au=P(x.autor);return '<div class="card"><div class="top"><div style="min-width:0"><div class="hd nt">📝 '+esc(x.texto)+'</div><div class="mut">Note'+(au?" · "+esc(au.nome):"")+(x.data?" · "+br(x.data):"")+'</div></div></div><div class="top" style="margin-top:10px"><span class="mut">🗑️ deleted on '+esc(dt(x.apagadoEm||0))+(x.apagadoPor&&P(x.apagadoPor)?' by '+esc(P(x.apagadoPor).nome):'')+'</span><button class="sm go" data-rs="'+esc(x.id)+'">Restore</button></div></div>'}
    var t=isC(x)?esc(x.local||"Expense")+' · '+esc(payName(x)):'💸 Settlement '+esc(gname(gkey(norm(x.de))))+' → '+esc(gname(gkey(norm(x.para))));
    var c=isC(x)?catOf(x.cat):null;
    return '<div class="card"><div class="top"><div><div class="hd">'+t+'</div><div class="mut">'+br(x.data)+(c?' · '+c[1]+' '+c[2]:'')+'</div></div><div class="amt">'+fmt(x.valor)+'</div></div>'+(x.itens?'<div style="margin-top:6px">'+esc(x.itens)+'</div>':'')+
    '<div class="top" style="margin-top:10px"><span class="mut">🗑️ deleted on '+esc(dt(x.apagadoEm||0))+(x.apagadoPor&&P(x.apagadoPor)?' by '+esc(P(x.apagadoPor).nome):'')+'</span><button class="sm go" data-rs="'+esc(x.id)+'">Restore</button></div></div>';
  }).join("");
}
var popen="",nopt=false,ntxt="";
function eqPct(){var a=cfg.pessoas.filter(function(p){return p.ativo!==false}),e=Math.floor(10000/a.length)/100,s=0;a.forEach(function(p,i){if(i<a.length-1){p.pct=e;s+=e}else p.pct=Math.round((100-s)*100)/100})}
function curPct(p){return pdraft&&pdraft[p.id]!=null?pdraft[p.id]:p.pct}
function viewPessoas(){
  var act=cfg.pessoas.filter(function(p){return p.ativo!==false}),arq=cfg.pessoas.filter(function(p){return p.ativo===false}),needApp=members.length>1;
  var sum=act.reduce(function(s,p){return s+(+curPct(p)||0)},0),ok=Math.abs(sum-100)<0.005;
  var tp={},tq={};items.forEach(function(x){if(!isC(x))return;var py=pays(x);for(var k in py)tp[k]=(tp[k]||0)+py[k];var d=x.div||LEG;for(var i2 in d)tq[i2]=(tq[i2]||0)+x.valor*d[i2]});
  var h='<div class="mut intro">Who shares the bills. By default everything is split equally. '+(needApp?'Changing the shares needs the approval of <b>everyone</b> in the house.':'Tap a person to change their share, group them (e.g. a couple) or remove them.')+'</div>'+propBoxHtml()+'<div class="lst">';
  act.forEach(function(p){h+='<div class="rw it'+(popen===p.id?" open":"")+'" data-pid="'+esc(p.id)+'"><div class="rw-m">'+av(p.id)+'<div class="rw-t"><div class="hd">'+esc(p.nome)+'</div><div class="mut">'+pctf(curPct(p))+'%'+(p.grupo?' · '+esc(p.grupo):'')+'</div></div><span class="chev">›</span></div><div class="det"><div class="kvs"><div><span>Paid so far (total)</span><b>'+fmt(tp[p.id]||0)+'</b></div><div><span>Share of expenses</span><b>'+fmt(Math.round(tq[p.id]||0))+'</b></div></div><label style="margin-top:0">Name</label><input data-pn="'+esc(p.id)+'" value="'+esc(p.nome)+'"><div class="row"><div><label>Share (%)'+hq("sharepct")+'</label><input data-pp="'+esc(p.id)+'" inputmode="decimal" value="'+esc(String(curPct(p)))+'"></div><div><label>Group with'+hq("group")+'</label><input data-pg="'+esc(p.id)+'" value="'+esc(p.grupo||"")+'" placeholder="e.g. Couple"></div></div><label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" data-pcj="'+esc(p.id)+'" style="width:auto;flex:none"'+(p.conj?' checked':'')+(p.grupo?'':' disabled')+'> Joint account'+hq("conj")+'</label><div class="mut">'+(p.grupo?'Tick it on everyone in the group: salaries and spending are added together and shown to all of them.':'Fill in "Group with" first.')+'</div><label>Payment details (Revolut, IBAN…)'+hq("paydet")+'</label><input data-ppg="'+esc(p.id)+'" value="'+esc(p.pag||"")+'" placeholder="optional"><button class="sm" style="margin-top:12px" data-prm="'+esc(p.id)+'">Remove person</button></div></div>'});
  h+='</div><div class="sumr"><span>Total of shares: <b class="'+(ok?"pos":"neg")+'">'+pctf(sum)+'%</b></span><button class="sm" id="p_eq">Split equally</button></div>';
  if(pdraft)h+='<div class="card"><div class="mut">'+(ok?(needApp?'Ready to send. Everyone in the house will be asked to approve.':'Ready to save.'):'The shares must add up to 100%.')+'</div><div class="row" style="margin-top:8px"><button class="sm go" id="pd_ok"'+(ok?'':' disabled')+'>'+(needApp?'Send for approval':'Save shares')+'</button><button class="sm" id="pd_x">Cancel</button></div></div>';
  h+='<div class="dh">Add person'+hq("addp")+'</div><div class="card"><div class="cmp"><input id="p_nm" placeholder="Name"><button class="sm go" id="p_add">Add</button></div><div class="mut" style="margin-top:8px">When shares are equal and you add or remove someone, they stay equal. Past expenses keep the split they already had.</div></div>';
  if(arq.length){h+='<div class="dh">Archived'+hq("arch")+'</div><div class="lst">'+arq.map(function(p){return '<div class="rw"><div class="rw-m">'+av(p.id)+'<div class="rw-t"><div class="hd">'+esc(p.nome)+'</div><div class="mut">Out of the app, history kept</div></div><button class="sm go" data-pre="'+esc(p.id)+'">Reactivate</button></div></div>'}).join("")+'</div>'}
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function viewConta(){
  var act=cfg.pessoas.filter(function(p){return p.ativo!==false}),h='';
  if(db&&user)h+='<div class="lst"><div class="rw"><div class="rw-m"><div class="rw-t"><div class="mut">Signed in as</div><div class="hd">'+esc(user.email||"")+'</div></div><button class="sm" id="g_out2">Sign out</button></div></div><div class="rw"><div class="rw-m"><div class="rw-t"><div class="hd">You are'+hq("me")+'</div></div><select id="me_sel" class="mini">'+act.map(function(p){return '<option value="'+esc(p.id)+'"'+(p.id===me?" selected":"")+'>'+esc(p.nome)+'</option>'}).join("")+'</select></div></div></div>';
  h+='<div class="lst">'+remRow()+(db&&user?'<div class="rw"><div class="rw-m"><div class="rw-t"><div class="hd">Delete my account'+hq("delacc")+'</div><div class="mut">Erases your profile and your personal house</div></div><button class="sm" id="acc_del">Delete</button></div></div>':'')+(isAdm?'<a class="rw" href="admin/"><div class="rw-m"><div class="rw-t"><div class="hd">Admin dashboard</div><div class="mut">Users, houses, messages and system</div></div><span class="chev">›</span></div></a>':'')+'</div>';
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function removeP(id){
  var eq0=isEq(),act=cfg.pessoas.filter(function(p){return p.ativo!==false}),p=P(id);if(!p)return;
  if(act.length<=1){msg="Keep at least 1 person.";render();return}if(members.some(function(m){return m.pid===id})){msg=p.nome+" has an account in this house. They need to leave the house first.";render();return}
  if(used(id)){if(!confirm(p.nome+" has expenses in the history. They will be archived: removed from new expenses, but the history stays. Continue?"))return;p.ativo=false}
  else{if(!confirm("Remove "+p.nome+"?"))return;cfg.pessoas=cfg.pessoas.filter(function(a){return a.id!==id})}
  if(popen===id)popen="";
  if(eq0){eqPct();msg=""}else msg="The shares are custom: propose a new split.";saveCfg();render();
}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function dlabel(d){return new Date(d+"T12:00:00").toLocaleDateString("en-IE",{weekday:"short",day:"2-digit",month:"2-digit"})}
function saveNota(d){
  logAct("nota_nova",descAny(d));
  if(db){db.collection("notas").add(d).then(function(){toast("Saved ✅")}).catch(function(e){msg="Couldn't save: "+(e&&e.message||e);render()});return}
  notas.unshift(Object.assign({id:"n"+Date.now()},d));toast("Saved ✅");render();
}
function toggleNota(id){
  var n=notas.filter(function(i){return i.id===id})[0];if(!n)return;logAct(n.feito?"nota_reaberta":"nota_feita",descAny(n));
  var u=n.lista?{feito:!n.feito,chk:n.feito?[]:lines(n)}:{feito:!n.feito};ntouch[id]=1;Object.assign(n,u);render();
  if(db)db.collection("notas").doc(id).update(u).catch(function(){msg="You don't have permission.";render()})
}
function removeNota(id,skip){
  var n=notas.filter(function(i){return i.id===id})[0];if(!n)return;
  if(!skip&&!confirm("Delete this "+(n.lista?"shopping list":"notice")+"? You can restore it later from the Bin."))return;
  logAct("apagou_nota",descAny(n));
  var rec=Object.assign({},n);delete rec.id;rec.apagadoEm=Date.now();rec.apagadoPor=me||"";
  if(db){db.collection("historico").add(rec).then(function(r2){return db.collection("notas").doc(id).delete().then(function(){toast("Deleted · kept in the Bin",function(){undoDel("notas",rec,r2.id)})})}).catch(function(){msg="You don't have permission to delete.";render()})}
  else{notas=notas.filter(function(i){return i.id!==id});rec.id="h"+Date.now();hist.unshift(rec);render()}
}
function pl(n){return Array.isArray(n.paras)?n.paras:(n.para?[n.para]:[])}
function pnames(n){return pl(n).map(function(i){return P(i)?P(i).nome:""}).filter(Boolean).join(", ")}
function pkey(a){return a.slice().sort().join(",")}
function paraF(a){return {paras:a.slice(),para:a[0]||""}}
function whoPick(sel,act){return '<div class="chips" data-wp="1"><button type="button" class="chip'+(sel.length?"":" on")+'" data-wpa="1">Everyone</button>'+act.map(function(p){return '<button type="button" class="chip'+(sel.indexOf(p.id)>-1?" on":"")+'" data-wpi="'+esc(p.id)+'">'+esc(p.nome)+'</button>'}).join("")+'</div><div class="mut" style="margin-top:4px">Tap one or more people. None selected = everyone.</div>'}
function bindWho(root,sel){var box=root.querySelector("[data-wp]");if(!box)return;var paint=function(){Array.prototype.forEach.call(box.querySelectorAll("[data-wpi]"),function(b){b.className="chip"+(sel.indexOf(b.getAttribute("data-wpi"))>-1?" on":"")});box.querySelector("[data-wpa]").className="chip"+(sel.length?"":" on")};
  box.onclick=function(e){var b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-wpa"))sel.length=0;else{var id=b.getAttribute("data-wpi"),i=sel.indexOf(id);if(i>-1)sel.splice(i,1);else sel.push(id)}paint()}}
var ntouch={},npara=[];
function visNote(n){var p=pl(n);return !p.length||!me||p.indexOf(me)>-1||n.autor===me}
function visH(x){return x.tipo==="nota"?visNote(x):visX(x)}
function lines(n){return String(n.texto||"").split("\n").map(function(s){return s.trim()}).filter(Boolean)}
function listHtml(n){var ck=n.chk||[];return '<div class="cl">'+lines(n).map(function(s,i){var on=n.feito||ck.indexOf(s)>-1;return '<button class="ck'+(on?" on":"")+'" data-ck="'+esc(n.id)+'|'+i+'"><i>'+(on?"✓":"")+'</i><span>'+esc(s)+'</span></button>'}).join("")+'</div>'}
function removeLine(id,i){var n=notas.filter(function(x){return x.id===id})[0];if(!n)return;var ls=lines(n),s=ls[i];if(s==null)return;
  if(!confirm("Remove \""+s+"\" from the list?"))return;
  if(ls.length===1){removeNota(id,true);return}
  var rest=ls.filter(function(l,j){return j!==i}),ck=(n.chk||[]).filter(function(c){return c!==s||rest.indexOf(s)>-1}),upd={texto:rest.join("\n"),chk:ck,feito:rest.every(function(l){return ck.indexOf(l)>-1})};
  logAct("nota_editada",descAny(Object.assign({},n,upd)));
  if(db){db.collection("notas").doc(id).update(upd).catch(function(){msg="You don't have permission.";render()})}else{Object.assign(n,upd);render()}}
function listBlock(n){var ck=n.chk||[],ls=lines(n),pa=pnames(n),meta=[];
  if(pa)meta.push('for <b>'+esc(pa)+'</b>');if(n.data)meta.push(esc(dlabel(n.data)));if(n.fixado)meta.push('<span class="tg">pinned</span>');
  return (meta.length?'<div class="mut" style="margin:0 4px 6px">'+meta.join(" · ")+'</div>':'')+'<div class="lst">'+ls.map(function(s,i){var on=n.feito||ck.indexOf(s)>-1;return '<div class="rw"><div class="rw-m"><button class="ck'+(on?" on":"")+'" data-ck="'+esc(n.id)+'|'+i+'"><i>'+(on?"✓":"")+'</i><span>'+esc(s)+'</span></button><button class="ib" data-lx="'+esc(n.id)+'|'+i+'" aria-label="Remove item">✕</button></div></div>'}).join("")+'<div class="nact" style="padding-top:10px"><button class="sm'+(n.feito?"":" go")+'" data-nk="'+esc(n.id)+'">'+(n.feito?"↺ ":"✓ ")+noteLab(n)+'</button><button class="sm" data-sn="'+esc(n.id)+'">✏️ Edit</button><button class="sm" data-npn="'+esc(n.id)+'">'+(n.fixado?"Unpin":"Pin")+'</button><button class="sm ghost" data-ndl="'+esc(n.id)+'">Delete list</button></div></div>'}
function toggleLine(id,i){var n=notas.filter(function(x){return x.id===id})[0];if(!n)return;var ls=lines(n),s=ls[i];if(s==null)return;
  var ck=(n.chk||[]).slice(),j=ck.indexOf(s);if(j>-1)ck.splice(j,1);else ck.push(s);
  var upd={chk:ck,feito:ls.every(function(l){return ck.indexOf(l)>-1})};ntouch[id]=1;Object.assign(n,upd);render();
  if(db)db.collection("notas").doc(id).update(upd).catch(function(){msg="You don't have permission.";render()})}
function appendList(t,ls){var upd={texto:lines(t).concat(ls).join("\n")};logAct("nota_editada",descAny(Object.assign({},t,upd)));
  if(db){db.collection("notas").doc(t.id).update(upd).then(function(){toast("Added to the list ✅")}).catch(function(){msg="You don't have permission.";render()})}else{Object.assign(t,upd);toast("Added to the list ✅");render()}}
function nBadge(){var td=today(),c=0;notas.forEach(function(x){if(!x.feito&&!x.lista&&visNote(x)&&x.data&&x.data<=td)c++});return c}
function topLocs(){var c={};items.forEach(function(x){if(isC(x)&&x.local)c[x.local]=(c[x.local]||0)+1});var a=Object.keys(c).sort(function(p,r){return c[r]-c[p]}).slice(0,5);STORES.forEach(function(x){if(a.length<5&&a.indexOf(x)<0)a.push(x)});return a}
function dayHdr(d){return '<div class="dh">'+(d===today()?"Today":d===addDays(-1)?"Yesterday":(d?esc(dlabel(d)):"No date"))+'</div>'}
function undoAdd(id,data){if(!data.priv)logAct("desfez_lancamento",desc(data));if(db){db.collection("lancamentos").doc(id).delete().catch(function(){msg="You don't have permission.";render()})}else{itemsAll=itemsAll.filter(function(i){return i.id!==id});render()}}
function togglePin(id){var n=notas.filter(function(i){return i.id===id})[0];if(!n)return;logAct(n.fixado?"aviso_desafixado":"aviso_fixado",descAny(n));
  if(db){db.collection("notas").doc(id).update({fixado:!n.fixado}).catch(function(){msg="You don't have permission.";render()})}else{n.fixado=!n.fixado;render()}}
function daysTo(d){return Math.round((new Date(d+"T12:00:00")-new Date(today()+"T12:00:00"))/864e5)}
function cdBlock(n){
  if(!n.data||n.feito||n.lista)return "";
  return cdD(n.data);
}
function cdD(dv){
  var dd=daysTo(dv),c,b,s;
  if(dd<0){c="late";b=-dd;s=dd===-1?"day overdue":"days overdue"}
  else if(dd===0){c="now";b="Today";s="due"}
  else{c=dd<=3?"soon":"far";b=dd;s=dd===1?"day left":"days left"}
  return '<div class="cd '+c+'"><b>'+b+'</b><small>'+s+'</small></div>';
}
function noteCard(n){
  var au=P(n.autor),pa=pnames(n),bd="";
  var meta=[];if(au)meta.push(esc(au.nome)+(pa?' → <b>'+esc(pa)+'</b>':''));else if(pa)meta.push('for <b>'+esc(pa)+'</b>');if(n.data)meta.push(esc(dlabel(n.data)));
  if(n.fixado)meta.push('<span class="tg">pinned</span>');if(n.imp)meta.push('<span class="tg">⭐ important</span>');
  var body=n.lista?'<div class="rw-t">'+(meta.length?'<div class="mut">'+meta.join(" · ")+'</div>':'')+listHtml(n)+'</div><button class="ib" data-sn="'+esc(n.id)+'" aria-label="Details">›</button>':'<button class="ck nbx'+(n.feito?" on":"")+'" data-nk="'+esc(n.id)+'" aria-label="Mark as done"><i>'+(n.feito?"✓":"")+'</i></button><div class="rw-t clk" data-sn="'+esc(n.id)+'"><div class="nt">'+esc(n.texto)+'</div><div class="mut">'+meta.join(" · ")+(bd?" "+bd:"")+'</div></div>';
  return '<div class="rw note'+(n.feito?" done":"")+'"><div class="rw-m">'+cdBlock(n)+body+'</div><div class="nact"><button class="sm'+(n.feito?"":" go")+'" data-nk="'+esc(n.id)+'">'+(n.feito?"↺ ":"✓ ")+noteLab(n)+'</button><button class="sm" data-npn="'+esc(n.id)+'">'+(n.fixado?"Unpin":"Pin")+'</button><button class="sm ghost" data-ndl="'+esc(n.id)+'">Delete</button></div></div>';
}
function viewAvisos(){
  var act=cfg.pessoas.filter(function(p){return p.ativo!==false});
  var h='<div class="card"><div class="seg" style="margin-bottom:10px"><button data-nt="aviso" class="'+(ntype==="aviso"?"on":"")+'">Notice</button><button data-nt="lista" class="'+(ntype==="lista"?"on":"")+'">Shopping list</button></div><div class="cmp"><input id="n_t" enterkeyhint="send" placeholder="'+(ntype==="lista"?"Add items: milk, bread, eggs":"Write a notice or reminder…")+'" value="'+esc(ntxt)+'"><button class="sm go" id="n_s">+ Add</button></div><div class="chips" style="margin-top:10px"><button class="chip'+(npin?" on":"")+'" id="n_pin">📌 Pin to top</button><button class="chip'+(nimp?" on":"")+'" id="n_imp">⭐ Important</button><button class="chip'+(nopt?" on":"")+'" data-nopt="1">📅 Date and recipient</button></div>';
  if(nopt)h+='<div class="row" style="margin-top:2px"><div><label>Date (optional)</label><input id="n_d" type="date"></div><div></div></div><label>Who for</label>'+whoPick(npara,act);
  h+='<div class="mut" style="margin-top:8px">'+hq("nopts")+' '+(ntype==="lista"?"Each item is its own row: tick it when bought, ✕ removes it. Add several at once by separating them with commas.":"Notices can have a date and a recipient. When it's sorted, tap “Mark as done”.")+'</div></div>';
  var mineF=function(n){return visNote(n)&&(!nmine||n.autor===me||pl(n).indexOf(me)>-1)};
  var cP=notas.filter(function(n){return !n.feito&&mineF(n)}).length,cF=notas.filter(function(n){return n.feito&&mineF(n)}).length;
  h+='<div class="chips" style="margin-bottom:4px">'+[["pend","Pending ("+cP+")"],["feitas","Completed ("+cF+")"],["todas","All"]].map(function(f){return '<button class="chip'+(nf===f[0]?" on":"")+'" data-nf="'+f[0]+'">'+f[1]+'</button>'}).join("")+'<button class="chip'+(nmine?" on":"")+'" id="n_me">Just mine</button></div>';
  var l=notas.filter(function(n){return (nf==="todas"||(nf==="feitas"?n.feito:(!n.feito||ntouch[n.id])))&&mineF(n)});
  var byC=function(a,b){return (b.criado||0)-(a.criado||0)};
  var lista=l.filter(function(n){return n.lista}).sort(byC),fix=l.filter(function(n){return !n.lista&&n.fixado&&!n.data}).sort(byC),
      dated=l.filter(function(n){return !n.lista&&n.data}).sort(function(a,b){return a.data.localeCompare(b.data)||byC(a,b)}),
      und=l.filter(function(n){return !n.lista&&!n.fixado&&!n.data}).sort(byC);
  var trunc=false,slist=function(a){if(!a.length)return "";var cnt=0;a.forEach(function(n){cnt+=lines(n).length});return '<div class="dh">Shopping list · '+cnt+(cnt===1?" item":" items")+'</div>'+a.map(listBlock).join("")},sec=function(t,a){if(a.length>nlim)trunc=true;return a.length?'<div class="dh">'+t+' · '+a.length+'</div><div class="lst">'+a.slice(0,nlim).map(noteCard).join("")+'</div>':""};
  if(!l.length)h+='<div class="card empty" style="margin-top:12px">'+(nf==="pend"?"All caught up 🎉 No pending notices.":"Nothing here.")+'</div>';
  h+=sec(nf==="pend"?"⏳ Countdown":"With a date",dated)+sec("Pinned",fix)+slist(lista)+sec("Notices",und);
  if(trunc)h+='<button class="btn" data-nmore="1" style="margin-top:0">Show more</button>';
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
/* ---- v1.23: calendar, events and menus ---- */
var KC={ev:"var(--ac)",note:"var(--ac2)",bill:"#c7b05a",meal:"#a77aa8",hol:"#169b62"},KI={ev:"📅",note:"📝",bill:"💡",meal:"🍽️",hol:"🍀"};
function ymd(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function pdate(s){return new Date(s+"T12:00:00")}
function addD(s,n){var d=pdate(s);d.setDate(d.getDate()+n);return ymd(d)}
function easter(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return new Date(y,mo-1,da,12)}
function nthMon(y,m,n){var d=new Date(y,m,1,12);while(d.getDay()!==1)d.setDate(d.getDate()+1);d.setDate(d.getDate()+7*(n-1));return d}
function lastMon(y,m){var d=new Date(y,m+1,0,12);while(d.getDay()!==1)d.setDate(d.getDate()-1);return d}
var holC={};
function hols(y){if(holC[y])return holC[y];var o={},add=function(d,n){o[ymd(d)]=n},em=easter(y),f1=new Date(y,1,1,12);em.setDate(em.getDate()+1);
  add(new Date(y,0,1,12),"New Year's Day");add(f1.getDay()===5?f1:nthMon(y,1,1),"St Brigid's Day");add(new Date(y,2,17,12),"St Patrick's Day");add(em,"Easter Monday");
  add(nthMon(y,4,1),"May Bank Holiday");add(nthMon(y,5,1),"June Bank Holiday");add(nthMon(y,7,1),"August Bank Holiday");add(lastMon(y,9),"October Bank Holiday");
  add(new Date(y,11,25,12),"Christmas Day");add(new Date(y,11,26,12),"St Stephen's Day");return holC[y]=o}
function evOn(e,d){
  if(!e.data||e.data>d)return false;if(e.data===d)return true;if(!e.rec)return false;if(e.ate&&d>e.ate)return false;
  var a=pdate(e.data),b=pdate(d),dm=Math.min(a.getDate(),dim(b.getFullYear(),b.getMonth()+1));
  if(e.rec==="d")return true;
  if(e.rec==="w")return Math.round((b-a)/864e5)%7===0;
  if(e.rec==="m")return b.getDate()===dm;
  if(e.rec==="y")return a.getMonth()===b.getMonth()&&b.getDate()===dm;
  return false}
function nextOcc(e,from){if(!e.rec)return e.data>=from?e.data:"";for(var i=0;i<=400;i++){var d=addD(from,i);if(evOn(e,d))return d}return ""}
function mealList(d){var c=cardapio.filter(function(x){return x.id===d})[0];return c&&c.refs?c.refs:[]}
function ingsOf(refs){var o=[];refs.forEach(function(r){String(r.ing||"").split(/[,\n]/).forEach(function(s){s=s.trim();if(s)o.push(s)})});return o}
function weekStart(d){var x=pdate(d),k=(x.getDay()+6)%7;return addD(d,-k)}
function weekIngs(d){var s=weekStart(d),o=[];for(var i=0;i<7;i++)o=o.concat(ingsOf(mealList(addD(s,i))));return o}
function myAutor(){return (db&&user&&P(me))?me:(nautor||(cfg.pessoas[0]||{}).id||"")}
function calItems(d){var o=[],h=hols(+d.slice(0,4))[d];
  if(h)o.push({k:"hol",t:h,h:""});
  evs.forEach(function(e){if(visNote(e)&&evOn(e,d))o.push({k:"ev",id:e.id,e:e,t:e.titulo,h:e.dia?"":(e.hora||""),hf:e.dia?"":(e.fim||""),imp:e.imp})});
  notas.forEach(function(n){if(n.data===d&&visNote(n))o.push({k:"note",id:n.id,n:n,t:n.lista?"Shopping list ("+lines(n).length+")":String(n.texto||"").split("\n")[0].slice(0,90),h:"",imp:n.imp,done:n.feito,ic:n.lista?"🛒":""})});
  fxAll().forEach(function(f){if(dueOf(f,d.slice(0,7))===d&&(!f.criado||d>=ymd(new Date(f.criado))))o.push({k:"bill",id:f.id,f:f,t:f.nome,h:""})});
  var m=mealList(d);if(m.length)o.push({k:"meal",m:m,t:m.map(function(r,i){return r.n||"Meal "+(i+1)}).join(", "),h:""});
  o.forEach(function(it,i){it.i=i});return o}
function itSub(it){
  if(it.k==="ev"){var e=it.e,pp=pnames(e)?" · "+pnames(e):"";return (it.h?it.h+(it.hf?"–"+it.hf:""):"All day")+(e.rec?" · 🔁":"")+pp}
  if(it.k==="note"){var pa=pnames(it.n);return (it.n.lista?"Shopping list":"Notice")+(it.done?" · done":"")+(pa?" · "+pa:"")}
  if(it.k==="bill")return fmt(it.f.valor)+" · recurring bill";
  if(it.k==="hol")return "Public holiday";
  return "Menu"}
function itRow(it,attr){return '<div class="rw clk'+(it.done?" dn":"")+'" '+attr+'><div class="rw-m"><span class="ci" style="--c:'+KC[it.k]+'">'+(it.ic||KI[it.k])+'</span><div class="rw-t"><div class="hd">'+esc(it.t)+'</div><div class="mut">'+esc(itSub(it))+'</div></div>'+(it.imp?'<span class="tg">⭐</span>':'')+'<span class="chev">›</span></div></div>'}
function impList(){var td=today(),o=[];
  notas.forEach(function(n){if(n.imp&&!n.feito&&!n.lista&&visNote(n))o.push({k:"note",n:n,d:n.data||""})});
  evs.forEach(function(e){if(e.imp&&visNote(e)){var nd=nextOcc(e,td);if(nd)o.push({k:"ev",e:e,d:nd})}});
  return o.sort(function(a,b){return (a.d||"9999").localeCompare(b.d||"9999")})}
function evCard(o){var e=o.e;return '<div class="rw note"><div class="rw-m">'+cdD(o.d)+'<div class="rw-t clk" data-se="'+esc(e.id)+'"><div class="nt">'+esc(e.titulo)+'</div><div class="mut">'+esc(dlabel(o.d))+(e.hora&&!e.dia?" · "+esc(e.hora):"")+(e.rec?" · 🔁":"")+' <span class="tg">⭐ important</span></div></div></div></div>'}
function avSeg(){return '<div class="seg"><button data-av="board" class="'+(avView==="board"?"on":"")+'">Board</button><button data-av="cal" class="'+(avView==="cal"?"on":"")+'">📅 Calendar</button></div>'}
function chipKey(it){return it.k==="hol"?"0":it.k==="ev"?(it.h?"1"+it.h:"2"):it.k==="note"?"3":it.k==="bill"?"4":"5"}
function openItem(it,d){if(!it)return;
  if(it.k==="ev")sheetEvView(it.id,d);else if(it.k==="note")sheetNota(it.id);else if(it.k==="bill")sheetBill(it.f,d);else if(it.k==="hol")sheetHol(it.t,d);else openDay(d)}
function openItemAt(d,i){openItem(calItems(d)[i],d)}
function sheetEvView(id,d){
  var e=evs.filter(function(x){return x.id===id})[0];if(!e)return;var pa=pnames(e),au=P(e.autor),od=d||e.data,RC={d:"Every day",w:"Every week",m:"Every month",y:"Every year"};
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">📅</span><div><div class="mut">Event'+(e.imp?' · ⭐ important':'')+'</div><div class="hd" style="font-size:17px">'+esc(e.titulo)+'</div></div></div>';
  h+='<div class="kvs"><div><span>Date</span><b>'+esc(longDate(od))+'</b></div><div><span>Time</span><b>'+esc(e.dia||!e.hora?"All day":e.hora+(e.fim?" – "+e.fim:""))+'</b></div>'+(e.rec?'<div><span>Repeats</span><b>'+RC[e.rec]+(e.ate?" until "+esc(dlabel(e.ate)):"")+'</b></div>':'')+'<div><span>For</span><b>'+(pa?esc(pa):"Everyone")+'</b></div>'+(au?'<div><span>Added by</span><b>'+esc(au.nome)+'</b></div>':'')+'</div>';
  if(e.det)h+='<div class="card" style="padding:12px 14px"><div class="mut">Details</div><div class="nt" style="margin-top:4px">'+esc(e.det)+'</div></div>';
  h+='<div class="row"><button class="sm go" data-x="ed">✏️ Edit</button><button class="sm" data-x="dl">Delete</button><button class="sm" data-x="bk">‹ Day</button></div>';
  openSheet(h,function(o){o.querySelector('[data-x="ed"]').onclick=function(){sheetEvForm(id,od)};o.querySelector('[data-x="dl"]').onclick=function(){delEv(id)};o.querySelector('[data-x="bk"]').onclick=function(){closeSheet();openDay(od)}})}
function sheetBill(f,d){
  var cur=d.slice(0,7)===today().slice(0,7),s=cur?fixaSt(f):null;
  var h='<div class="sh-h">'+ci(catOf(f.cat)).replace('class="ci"','class="ci xl"')+'<div><div class="mut">Recurring bill</div><div class="hd" style="font-size:17px">'+esc(f.nome)+'</div></div></div>';
  h+='<div class="kvs"><div><span>Amount</span><b>'+fmt(f.valor)+(f.var?' (varies)':'')+'</b></div><div><span>Due</span><b>'+esc(longDate(d))+'</b></div>'+(f.priv?'<div><span>Visible to</span><b>Only you</b></div>':'<div><span>Paid by</span><b>'+esc(gname(gkey(f.pid)))+'</b></div><div><span>Split between</span><b>'+esc(fxSplit(f))+'</b></div>')+(s?'<div><span>Status</span><b>'+esc(s.t)+'</b></div>':'')+'</div>';
  h+='<div class="row">'+(s&&s.k!=="ok"?'<button class="sm go" data-x="add">Add now</button>':'')+'<button class="sm" data-x="mg">Manage bills</button><button class="sm" data-x="bk">‹ Day</button></div>';
  openSheet(h,function(o){var a=o.querySelector('[data-x="add"]');if(a)a.onclick=function(){closeSheet();lancarFixa(f.id)};o.querySelector('[data-x="mg"]').onclick=function(){closeSheet();tab="fixas";render();window.scrollTo(0,0)};o.querySelector('[data-x="bk"]').onclick=function(){closeSheet();openDay(d)}})}
function sheetHol(n,d){
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:'+KC.hol+'">🍀</span><div><div class="mut">Public holiday in Ireland</div><div class="hd" style="font-size:17px">'+esc(n)+'</div></div></div><div class="kvs"><div><span>Date</span><b>'+esc(longDate(d))+'</b></div></div><div class="row"><button class="sm" data-x="bk">‹ Day</button></div>',function(o){o.querySelector('[data-x="bk"]').onclick=function(){closeSheet();openDay(d)}})}
function viewCal(){
  var p=calMon.split("-"),y=+p[0],m=+p[1]-1,off=(new Date(y,m,1,12).getDay()+6)%7,wk=Math.ceil((off+dim(y,m+1))/7),td=today(),h='';
  h+='<div class="calh"><button class="calb" data-cm="-1" aria-label="Previous month">‹</button><button class="calt" id="cal_t">'+esc(mlabel(calMon))+' ▾</button><button class="calb" data-cm="1" aria-label="Next month">›</button></div>';
  h+='<div class="calw">'+["M","T","W","T","F","S","S"].map(function(x){return '<span>'+x+'</span>'}).join("")+'</div><div class="calg">';
  for(var i=0;i<wk*7;i++){var d0=new Date(y,m,1-off+i,12),ds=ymd(d0),its=calItems(ds),ord=its.slice().sort(function(a,b){return chipKey(a).localeCompare(chipKey(b))||a.i-b.i}),show=ord.slice(0,ord.length>3?2:3),hasH=its.some(function(it){return it.k==="hol"});
    h+='<div class="cell'+(d0.getMonth()!==m?" out":"")+(ds===td?" tdy":"")+(hasH?" hol":"")+(i%7>4?" wk":"")+'" role="button" tabindex="0" data-cdate="'+ds+'" aria-label="'+esc(longDate(ds))+'"><b>'+d0.getDate()+'</b><div class="cc">'+show.map(function(it){return '<span class="chp'+(it.done?" dn":"")+'" style="--c:'+KC[it.k]+'" data-it="'+ds+'|'+it.i+'">'+(it.imp?"⭐":"")+esc(it.t)+'</span>'}).join("")+(ord.length>3?'<span class="more">+'+(ord.length-2)+' more</span>':'')+'</div></div>'}
  h+='</div><div class="legend"><span><i style="background:'+KC.ev+'"></i>Event</span><span><i style="background:'+KC.note+'"></i>Notice</span><span><i style="background:'+KC.bill+'"></i>Bill</span><span><i style="background:'+KC.meal+'"></i>Menu</span><span><i style="background:'+KC.hol+'"></i>Holiday</span></div>';
  h+='<div class="row" style="margin:4px 0 6px"><button class="sm go" id="cal_new">＋ New event</button><button class="sm" data-ctoday="1">Today</button></div>';
  var up=[];for(var j=0;j<14&&up.length<8;j++){var dj=addD(td,j);calItems(dj).forEach(function(it){if(it.k==="ev"||it.k==="meal"||(it.k==="note"&&!it.done))up.push({d:dj,it:it})})}
  h+='<div class="dh">Coming up</div>';
  h+=up.length?'<div class="lst">'+up.slice(0,8).map(function(u){var it=u.it;return '<div class="rw clk" data-it="'+u.d+'|'+it.i+'"><div class="rw-m"><span class="ci" style="--c:'+KC[it.k]+'">'+(it.ic||KI[it.k])+'</span><div class="rw-t"><div class="hd">'+esc(it.t)+'</div><div class="mut">'+esc(u.d===td?"Today":dlabel(u.d))+' · '+esc(itSub(it))+'</div></div>'+(it.imp?'<span class="tg">⭐</span>':'')+'<span class="chev">›</span></div></div>'}).join("")+'</div>':'<div class="card empty">Nothing planned for the next two weeks.</div>';
  return h}
function sheetMonthPick(){
  var y=+calMon.slice(0,4),MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  openSheet('<div class="hd" style="font-size:17px;margin:0 2px 10px">Go to month</div><div class="top" style="margin-bottom:12px"><button class="sm" data-y="-1">‹</button><b style="font-size:18px" id="mp_y"></b><button class="sm" data-y="1">›</button></div><div class="mg">'+MN.map(function(n,i){return '<button class="chip" data-mo="'+(i+1)+'">'+n+'</button>'}).join("")+'</div><button class="btn alt" data-x="td">Go to today</button>',function(o){
    var mk=function(){o.querySelector("#mp_y").textContent=y;Array.prototype.forEach.call(o.querySelectorAll("[data-mo]"),function(b){b.className="chip"+(y+"-"+pad(+b.getAttribute("data-mo"))===calMon?" on":"")})};mk();
    Array.prototype.forEach.call(o.querySelectorAll("[data-y]"),function(b){b.onclick=function(){y+=+b.getAttribute("data-y");mk()}});
    Array.prototype.forEach.call(o.querySelectorAll("[data-mo]"),function(b){b.onclick=function(){calMon=y+"-"+pad(+b.getAttribute("data-mo"));closeSheet();render()}});
    o.querySelector('[data-x="td"]').onclick=function(){calMon=today().slice(0,7);closeSheet();render()};
  })}
function tevHtml(it){return '<div class="tev clk" style="--c:'+KC.ev+'" data-di="'+it.i+'"><b>'+esc(it.t)+(it.imp?" ⭐":"")+'</b><small>'+esc(itSub(it))+'</small></div>'}
function timeline(d,timed){
  var hs=timed.map(function(x){return +x.h.slice(0,2)}),lo=Math.min.apply(null,hs.concat([7])),hi=Math.max.apply(null,hs.concat([20])),now=new Date(),isT=d===today(),o='';
  for(var H=lo;H<=hi;H++){var l=timed.filter(function(x){return +x.h.slice(0,2)===H}).sort(function(a,b){return a.h.localeCompare(b.h)}),cur=isT&&now.getHours()===H;
    o+='<div class="tl'+(cur?" cur":"")+'"><span class="tlh">'+pad(H)+':00</span><div class="tlc">'+l.map(tevHtml).join("")+'</div>'+(cur?'<i class="nowl" style="top:'+Math.round(now.getMinutes()/60*100)+'%"></i>':'')+'</div>'}
  return '<div class="tlw">'+o+'</div>'}
function dayHtml(d){
  var its=calItems(d),td=today(),lab=d===td?"Today":d===addD(td,1)?"Tomorrow":d===addD(td,-1)?"Yesterday":"",allday=[],timed=[],i,h;
  dayIts=its;its.forEach(function(it,k){it.i=k;if(it.k==="ev"&&it.h)timed.push(it);else if(it.k!=="meal")allday.push(it)});
  h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">📅</span><div>'+(lab?'<div class="mut">'+lab+'</div>':'')+'<div class="hd" style="font-size:18px">'+esc(longDate(d))+'</div></div></div>';
  h+='<div class="row" style="margin-bottom:12px"><button class="sm go" data-x="ev">＋ Event</button><button class="sm" data-x="nt">＋ Notice</button><button class="sm" data-x="mn">🍽️ Menu</button></div>';
  if(allday.length)h+='<div class="dh" style="margin-top:4px">All day</div><div class="lst">'+allday.map(function(it){return itRow(it,'data-di="'+it.i+'"')}).join("")+'</div>';
  var refs=mealList(d);
  if(refs.length){h+='<div class="dh">🍽️ Menu</div>';
    refs.forEach(function(r,k){var ing=ingsOf([r]);h+='<div class="card clk" data-mc="1" style="padding:12px"><b>'+esc(r.n||"Meal "+(k+1))+'</b>'+(ing.length?'<div class="ing">'+ing.map(function(s){return '<span>'+esc(s)+'</span>'}).join("")+'</div>':'<div class="mut">No ingredients listed</div>')+'</div>'});
    h+='<div class="row"><button class="sm" data-x="mnc">✏️ Edit menu</button>'+(ingsOf(refs).length?'<button class="sm go" data-x="shop">🛒 Add to shopping list</button>':'')+'</div>';
    if(weekIngs(d).length&&ingsOf(refs).length<weekIngs(d).length)h+='<button class="sm" data-x="week" style="margin-top:8px;width:100%">🛒 Add the whole week to the shopping list</button>'}
  h+='<div class="dh">Schedule</div>'+timeline(d,timed);
  if(!allday.length&&!timed.length&&!refs.length)h+='<div class="mut" style="text-align:center;margin:-4px 0 12px">Nothing planned yet. Tap ＋ Event to add something.</div>';
  var sp=items.filter(function(x){return isC(x)&&x.data===d}),tot=sp.reduce(function(s,x){return s+x.valor},0);
  if(sp.length)h+='<div class="kvs" style="margin-top:12px"><div><span>💶 Spent this day</span><b>'+fmt(tot)+' · '+sp.length+(sp.length===1?" expense":" expenses")+'</b></div></div>';
  return h}
function bindDay(o){
  var d=calSel,q=function(s,f){Array.prototype.forEach.call(o.querySelectorAll(s),f)},one=function(s,f){var b=o.querySelector(s);if(b)b.onclick=f};
  one('[data-x="ev"]',function(){sheetEvForm("",d)});
  one('[data-x="nt"]',function(){sheetNoteAdd(d)});
  one('[data-x="mn"]',function(){sheetMenu(d)});one('[data-x="mnc"]',function(){sheetMenu(d)});
  one('[data-x="shop"]',function(){toShop(ingsOf(mealList(d)))});
  one('[data-x="week"]',function(){toShop(weekIngs(d))});
  q("[data-di]",function(b){b.onclick=function(){var it=dayIts[+b.getAttribute("data-di")];if(!it)return;
    openItem(it,d)}});q("[data-mc]",function(b){b.onclick=function(){sheetMenu(d)}})}
function openDay(d){calSel=d;var o=openSheet(dayHtml(d),null);sheetKind="day";bindDay(o)}
function paintDay(){var o=document.querySelector(".sov");if(!o||!calSel)return;var sc=o.querySelector(".sheet");if(!sc)return;var t=sc.scrollTop;sc.innerHTML='<div class="grab"></div>'+dayHtml(calSel);bindDay(o);sc.scrollTop=t}
function evFail(){toast("Couldn't save. Check your connection and permissions.")}
function saveEv(id,x){
  logAct(id?"evento_editado":"evento_novo",x.titulo+" · "+x.data);
  if(db){(id?db.collection("eventos").doc(id).update(x):db.collection("eventos").add(x)).catch(evFail)}
  else if(id){var o=evs.filter(function(e){return e.id===id})[0];if(o)Object.assign(o,x)}else evs.push(Object.assign({id:"e"+Date.now()},x));
  toast(id?"Event updated ✅":"Event saved ✅");closeSheet();if(!db)render();openDay(x.data)}
function delEv(id){
  var e=evs.filter(function(x){return x.id===id})[0];if(!e||!confirm("Delete \""+e.titulo+"\"?"+(e.rec?" All repeats will be removed.":"")))return;
  logAct("evento_apagado",e.titulo+" · "+e.data);var rec=Object.assign({},e);delete rec.id;
  if(db)db.collection("eventos").doc(id).delete().catch(evFail);else{evs=evs.filter(function(x){return x.id!==id});render()}
  toast("Event deleted",function(){if(db)db.collection("eventos").add(rec).catch(evFail);else{evs.push(Object.assign({id:"e"+Date.now()},rec));render()}});
  closeSheet();openDay(e.data)}
function sheetEvForm(id,d0){
  var e=id?evs.filter(function(x){return x.id===id})[0]:null;if(id&&!e)return;
  var sel=e?pl(e).slice():[],act=cfg.pessoas.filter(function(p){return p.ativo!==false||sel.indexOf(p.id)>-1}),dia=e?!!e.dia:false,imp=e?!!e.imp:false,d=e?e.data:(d0||today());
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">📅</span><div><div class="hd" style="font-size:17px">'+(e?"Edit event":"New event")+'</div></div></div>';
  h+='<label style="margin-top:0">Title</label><input id="ev_t" maxlength="120" placeholder="e.g. Boiler service" value="'+esc(e?e.titulo:"")+'">';
  h+='<div class="row"><div><label>Date</label><input id="ev_d" type="date" value="'+esc(d)+'"></div><div><label>Repeat</label><select id="ev_r">'+[["","Does not repeat"],["d","Every day"],["w","Every week"],["m","Every month"],["y","Every year"]].map(function(r){return '<option value="'+r[0]+'"'+((e&&e.rec||"")===r[0]?" selected":"")+'>'+r[1]+'</option>'}).join("")+'</select></div></div>';
  h+='<div class="chips" style="margin-top:10px"><button type="button" class="chip'+(dia?" on":"")+'" id="ev_ad">☀️ All day</button><button type="button" class="chip'+(imp?" on":"")+'" id="ev_im">⭐ Important</button></div>';
  h+='<div class="row" id="ev_tm" style="display:'+(dia?"none":"flex")+'"><div><label>Starts</label><input id="ev_h" type="time" value="'+esc(e?(e.hora||""):"09:00")+'"></div><div><label>Ends (optional)</label><input id="ev_f" type="time" value="'+esc(e?(e.fim||""):"")+'"></div></div>';
  h+='<div id="ev_ur" style="display:'+(e&&e.rec?"block":"none")+'"><label>Repeat until (optional)</label><input id="ev_u" type="date" value="'+esc(e?(e.ate||""):"")+'"></div>';
  h+='<label>Who for</label>'+whoPick(sel,act);
  h+='<label>Details (optional)</label><textarea id="ev_n" rows="2" maxlength="500" style="width:100%">'+esc(e?(e.det||""):"")+'</textarea>';
  h+='<button class="btn" data-x="sv">'+(e?"Save changes":"Save event")+'</button><div class="row" style="margin-top:8px"><button class="sm" data-x="cx">Cancel</button>'+(e?'<button class="sm" data-x="dl">Delete</button>':'')+'</div>';
  openSheet(h,function(o){
    var g=function(s){return o.querySelector(s)};bindWho(o,sel);
    g("#ev_ad").onclick=function(){dia=!dia;g("#ev_ad").className="chip"+(dia?" on":"");g("#ev_tm").style.display=dia?"none":"flex"};
    g("#ev_im").onclick=function(){imp=!imp;g("#ev_im").className="chip"+(imp?" on":"")};
    g("#ev_r").onchange=function(){g("#ev_ur").style.display=g("#ev_r").value?"block":"none"};
    g('[data-x="cx"]').onclick=function(){closeSheet();openDay(e?e.data:d)};
    var dl=g('[data-x="dl"]');if(dl)dl.onclick=function(){delEv(id)};
    g('[data-x="sv"]').onclick=function(){
      var ti=g("#ev_t").value.trim(),dv=g("#ev_d").value,hr=g("#ev_h").value,fm=g("#ev_f").value,rc=g("#ev_r").value,un=g("#ev_u").value;
      if(!ti){toast("Give the event a title");return}if(!dv){toast("Choose a date");return}
      if(!dia&&!hr)dia=true;
      if(!dia&&fm&&fm<=hr){toast("The end must be after the start");return}
      if(rc&&un&&un<dv){toast("“Repeat until” is before the date");return}
      saveEv(id,{tipo:"evento",titulo:ti.slice(0,120),data:dv,hora:dia?"":hr,fim:dia?"":fm,dia:dia,rec:rc,ate:rc?un:"",paras:sel.slice(),para:sel[0]||"",imp:imp,det:g("#ev_n").value.trim().slice(0,500),autor:e?e.autor:myAutor(),criado:e?e.criado:Date.now()})};
  })}
function sheetNoteAdd(d){
  var act=cfg.pessoas.filter(function(p){return p.ativo!==false}),imp=false,sel=[];
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac2)">📝</span><div><div class="hd" style="font-size:17px">New notice</div><div class="mut">'+esc(longDate(d))+'</div></div></div><textarea id="na_t" rows="3" style="width:100%" placeholder="Write a notice or reminder…"></textarea><div class="chips" style="margin-top:10px"><button type="button" class="chip" id="na_i">⭐ Important</button></div><label>Who for</label>'+whoPick(sel,act)+'<button class="btn" data-x="sv">Save notice</button><div class="row" style="margin-top:8px"><button class="sm" data-x="cx">Cancel</button></div>',function(o){
    bindWho(o,sel);
    o.querySelector("#na_i").onclick=function(){imp=!imp;o.querySelector("#na_i").className="chip"+(imp?" on":"")};
    o.querySelector('[data-x="cx"]').onclick=function(){closeSheet();openDay(d)};
    o.querySelector('[data-x="sv"]').onclick=function(){var tx=o.querySelector("#na_t").value.trim();if(!tx){toast("Write the notice first");return}
      saveNota({tipo:"nota",texto:tx,autor:myAutor(),paras:sel.slice(),para:sel[0]||"",lista:false,fixado:false,imp:imp,data:d,feito:false,criado:Date.now()});closeSheet();openDay(d)};
  })}
function cleanRefs(){return mdraft.map(function(r){return{n:r.n.trim().slice(0,80),ing:r.ing.trim().slice(0,1500)}}).filter(function(r){return r.n||r.ing})}
function putMenu(d,refs){
  if(db){var ref=db.collection("cardapio").doc(d);(refs.length?ref.set({data:d,refs:refs,atualizado:Date.now(),por:me||""}):ref.delete()).catch(evFail)}
  else{cardapio=cardapio.filter(function(x){return x.id!==d});if(refs.length)cardapio.push({id:d,data:d,refs:refs})}}
function toShop(ls){
  var seen={},u=[];ls.forEach(function(s){var k=s.toLowerCase();if(!seen[k]){seen[k]=1;u.push(s)}});
  var tgt=notas.filter(function(n){return n.lista&&!n.feito&&!pl(n).length&&visNote(n)})[0];
  if(tgt){var have=lines(tgt).map(function(l){return l.toLowerCase()});u=u.filter(function(s){return have.indexOf(s.toLowerCase())<0})}
  if(!u.length){toast("Everything is already on the shopping list");return}
  logAct("lista_menu",u.length+" items");
  if(tgt)appendList(tgt,u);else saveNota({tipo:"nota",texto:u.join("\n"),autor:myAutor(),para:"",lista:true,fixado:false,data:"",feito:false,criado:Date.now()});
  toast(u.length+(u.length>1?" items":" item")+" added to the shopping list 🛒")}
function saveMenu(d,shop){
  var refs=cleanRefs();putMenu(d,refs);logAct("menu_salvo",d+" · "+refs.length+(refs.length===1?" meal":" meals"));
  if(shop){var ls=ingsOf(refs);if(ls.length)toShop(ls);else toast("Menu saved ✅ (no ingredients to add)")}else toast("Menu saved ✅");
  if(!db)render();openDay(d)}
function sheetMenu(d){var cur=mealList(d);mdraft=cur.length?cur.map(function(r){return{n:r.n||"",ing:r.ing||""}}):[{n:"",ing:""}];paintMenu(openSheet("",null),d)}
function paintMenu(o,d){
  var sh=o.querySelector(".sheet"),h='<div class="grab"></div><div class="sh-h"><span class="ci xl" style="--c:'+KC.meal+'">🍽️</span><div><div class="mut">Menu</div><div class="hd" style="font-size:17px">'+esc(longDate(d))+'</div></div></div><div class="mut intro">Naming the meals is optional. List the ingredients to send them to the shopping list.</div>';
  mdraft.forEach(function(r,i){h+='<div class="card" style="padding:12px"><div class="cmp"><input data-mn="'+i+'" maxlength="80" placeholder="Meal '+(i+1)+'" value="'+esc(r.n)+'"><button class="sm ghost" data-mrm="'+i+'" aria-label="Remove meal">✕</button></div><label>Ingredients (optional)</label><textarea data-mi="'+i+'" rows="3" style="width:100%" placeholder="One per line, or separated by commas">'+esc(r.ing)+'</textarea></div>'});
  h+='<button class="sm" data-x="add">＋ Add another meal</button>';
  h+='<button class="btn" data-x="sv">Save menu</button><button class="btn alt" data-x="sh" style="margin-top:8px">🛒 Save and add ingredients to the shopping list</button>';
  h+='<label>Copy this menu to another day</label><div class="cmp"><input type="date" id="m_cp"><button class="sm" data-x="cp">Copy</button></div><div class="row" style="margin-top:12px"><button class="sm" data-x="cx">Back</button></div>';
  sh.innerHTML=h;
  var q=function(s,f){Array.prototype.forEach.call(sh.querySelectorAll(s),f)},one=function(s,f){var b=sh.querySelector(s);if(b)b.onclick=f};
  q("[data-mn]",function(i){i.oninput=function(){mdraft[+i.getAttribute("data-mn")].n=i.value}});
  q("[data-mi]",function(i){i.oninput=function(){mdraft[+i.getAttribute("data-mi")].ing=i.value}});
  q("[data-mrm]",function(b){b.onclick=function(){mdraft.splice(+b.getAttribute("data-mrm"),1);if(!mdraft.length)mdraft.push({n:"",ing:""});paintMenu(o,d)}});
  one('[data-x="add"]',function(){mdraft.push({n:"",ing:""});paintMenu(o,d)});
  one('[data-x="sv"]',function(){saveMenu(d,false)});one('[data-x="sh"]',function(){saveMenu(d,true)});
  one('[data-x="cx"]',function(){closeSheet();openDay(d)});
  one('[data-x="cp"]',function(){var t=sh.querySelector("#m_cp").value,refs=cleanRefs();if(!t){toast("Choose the day to copy to");return}if(!refs.length){toast("Nothing to copy");return}putMenu(t,mealList(t).map(function(r){return{n:r.n||"",ing:r.ing||""}}).concat(refs));if(!db)render();toast("Copied to "+dlabel(t)+" ✅")});
}
function calShift(n){var p=calMon.split("-"),x=new Date(+p[0],+p[1]-1+n,1);calMon=x.getFullYear()+"-"+pad(x.getMonth()+1);render()}
function bindCal(v){
  var each=function(sel,fn){Array.prototype.forEach.call(v.querySelectorAll(sel),fn)};
  each("[data-av]",function(b){b.onclick=function(){avView=b.getAttribute("data-av");msg="";render();window.scrollTo(0,0)}});
  each("[data-cal]",function(b){b.onclick=function(){avView="cal";tab="avisos";msg="";render();window.scrollTo(0,0)}});
  each("[data-hd]",function(b){b.onclick=function(){openDay(b.getAttribute("data-hd"))}});
  each("[data-se]",function(b){b.onclick=function(){sheetEvForm(b.getAttribute("data-se"),"")}});
  each("[data-cm]",function(b){b.onclick=function(){calShift(+b.getAttribute("data-cm"))}});
  var cg=v.querySelector(".calg");if(cg){var sx=0,sy=0;cg.addEventListener("touchstart",function(e){var t=e.changedTouches[0];sx=t.clientX;sy=t.clientY},{passive:true});cg.addEventListener("touchend",function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>60&&Math.abs(dy)<40)calShift(dx<0?1:-1)},{passive:true})}
  each("[data-cdate]",function(b){b.onclick=function(){openDay(b.getAttribute("data-cdate"))}});
  each("[data-it]",function(b){b.onclick=function(ev){ev.stopPropagation();var p=b.getAttribute("data-it").split("|");openItemAt(p[0],+p[1])}});
  each("[data-ctoday]",function(b){b.onclick=function(){calMon=today().slice(0,7);render()}});
  var ct=$("cal_t");if(ct)ct.onclick=sheetMonthPick;
  var cn=$("cal_new");if(cn)cn.onclick=function(){sheetEvForm("",calMon===today().slice(0,7)?today():calMon+"-01")};
  if(sheetKind==="day"&&document.querySelector(".sov"))paintDay();
}
/* ---- v1.24: pay individual expenses and month vs total ---- */
function inMon(x,m){if(x.tipo==="acerto"&&x.mes)return x.mes===m;return (x.data||"").slice(0,7)===m}
function allocMonth(sts,mk){var mn=balances(itemsAll.filter(function(x){return inMon(x,mk)})),md={};for(var k in mn)if(mn[k]<-1)md[k]=-mn[k];
  sts.forEach(function(s){var m=Math.min(s.valor,md[s.de]||0);md[s.de]=(md[s.de]||0)-m;s.mes=Math.round(m)});return sts}
function expPairs(x){var pg=paysG(x),d=x.div||LEG,g={},net={},k;for(var id in d){k=gkey(id);g[k]=(g[k]||0)+d[id]}for(k in g)net[k]=-x.valor*g[k];for(var p in pg)net[p]=(net[p]||0)+pg[p];for(k in net)net[k]=Math.round(net[k]);return settle(net)}
function refMapGet(){if(refMap)return refMap;var R={},pm={},tp={},ex=[];
  itemsAll.forEach(function(a){if(a.tipo!=="acerto")return;var de=gkey(norm(a.de)),pa=gkey(norm(a.para)),k;
    if(a.ref){k=a.ref+"|"+de+"|"+pa;R[k]=(R[k]||0)+a.valor}
    else if(a.mes&&a.mes!=="todos"){k=a.mes+"|"+de+"|"+pa;pm[k]=(pm[k]||0)+a.valor}
    else{k=de+"|"+pa;tp[k]=(tp[k]||0)+a.valor}});
  itemsAll.filter(isC).sort(function(a,b){return (a.data||"").localeCompare(b.data||"")||(a.criado||0)-(b.criado||0)}).forEach(function(x){expPairs(x).forEach(function(s){var k=x.id+"|"+s.de+"|"+s.para;ex.push({k:k,m:(x.data||"").slice(0,7),de:s.de,pa:s.para,rem:Math.max(0,s.valor-(R[k]||0))})})});
  ex.forEach(function(e){var pk=e.m+"|"+e.de+"|"+e.pa,c=Math.min(e.rem,pm[pk]||0);if(c>0){pm[pk]-=c;e.rem-=c;R[e.k]=(R[e.k]||0)+c}});
  ex.forEach(function(e){var tk=e.de+"|"+e.pa,c=Math.min(e.rem,tp[tk]||0);if(c>0){tp[tk]-=c;e.rem-=c;R[e.k]=(R[e.k]||0)+c}});
  return refMap=R}
function expSt(x){var m=refMapGet();return expPairs(x).map(function(s){var pd=m[x.id+"|"+s.de+"|"+s.para]||0;return{s:s,paid:pd,rem:Math.max(0,s.valor-pd)}})}
function expTag(x){var er=expSt(x),any=er.some(function(o){return o.paid>1});return !any?"":er.every(function(o){return o.rem<=1})?" · ✓ settled":" · partly settled"}
function expPayHtml(x){var er=expSt(x);if(!er.length)return "";
  return '<div class="dh">Settle this expense</div><div class="lst">'+er.map(function(o,i){return '<div class="rw"><div class="rw-m act"><div class="rw-t"><div class="hd">'+esc(gname(o.s.de))+' → '+esc(gname(o.s.para))+'</div><div class="mut">'+(o.rem<=1?'✓ Paid '+fmt(o.s.valor):fmt(o.rem)+(o.paid>1?' left of '+fmt(o.s.valor):''))+'</div></div>'+(o.rem>1?'<button class="sm" data-ps="'+i+'">Send</button><button class="sm go" data-pq="'+i+'">Mark as paid</button>':'')+'</div></div>'}).join("")+'</div>'}
function bindExpPay(o,x){var er=expSt(x);
  Array.prototype.forEach.call(o.querySelectorAll("[data-ps]"),function(b){b.onclick=function(){var e=er[+b.getAttribute("data-ps")];if(e)shareAc(gfirst(e.s.de)+","+gfirst(e.s.para)+","+e.rem)}});
  Array.prototype.forEach.call(o.querySelectorAll("[data-pq]"),function(b){b.onclick=function(){var e=er[+b.getAttribute("data-pq")];if(!e||e.rem<=1)return;closeSheet();
    var rows=er.filter(function(q){return q.s.de===e.s.de&&q.rem>1}).map(function(q){return{de:q.s.de,para:q.s.para,dn:gname(q.s.de),pn:gname(q.s.para),max:q.rem}});
    rows.sort(function(a,c){return (c.para===e.s.para)-(a.para===e.s.para)});
    payPick(rows,function(r,v){save({tipo:"acerto",de:gfirst(r.de),para:gfirst(r.para),valor:v,data:today(),mes:(x.data||today()).slice(0,7),ref:x.id,refNome:x.local||catOf(x.cat)[2],lanc:me||"",criado:Date.now()},"Marked as paid ✅")})}})}
function payPick(rows,onSave){
  var sel=0,r0=rows[0];
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">💸</span><div><div class="mut">Mark as paid</div><div class="hd" style="font-size:17px">'+esc(r0.dn)+' pays</div></div></div>';
  if(rows.length>1)h+='<div class="dh" style="margin-top:4px">Pay to</div><div class="lst">'+rows.map(function(r,i){return '<button class="mrow" data-pk="'+i+'"><span class="mi-t"><b>'+esc(r.pn)+'</b><small>owes up to '+fmt(r.max)+'</small></span><span class="tick" data-tk="'+i+'"></span></button>'}).join("")+'</div>';
  else h+='<div class="mut" style="margin:0 2px 6px">To <b>'+esc(r0.pn)+'</b></div>';
  h+='<label>Amount</label><input id="pk_v" inputmode="decimal"><div class="mut" id="pk_m" style="margin:4px 4px 0"></div><button class="btn" id="pk_ok">Mark as paid</button>';
  openSheet(h,function(o){
    var inp=o.querySelector("#pk_v"),ms=o.querySelector("#pk_m");
    function pick(i){sel=i;var r=rows[i];inp.value=(r.max/100).toFixed(2);ms.innerHTML='Up to '+fmt(r.max)+' to '+esc(r.pn)+'. Type less to pay only part of it.';Array.prototype.forEach.call(o.querySelectorAll("[data-tk]"),function(t){t.textContent=+t.getAttribute("data-tk")===i?"✓":""})}
    Array.prototype.forEach.call(o.querySelectorAll("[data-pk]"),function(b){b.onclick=function(){pick(+b.getAttribute("data-pk"))}});
    pick(0);
    o.querySelector("#pk_ok").onclick=function(){var r=rows[sel],v=Math.round((parseFloat(String(inp.value).replace(",","."))||0)*100);
      if(v<1){ms.innerHTML='Enter an amount.';return}
      if(v>r.max+1){ms.innerHTML='That is more than '+fmt(r.max)+', the most owed to '+esc(r.pn)+'.';return}
      if(v>r.max)v=r.max;closeSheet();onSave(r,v)}
  })}
function sheetPay(de,para,total,mes){
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">💸</span><div><div class="mut">Mark as paid</div><div class="hd" style="font-size:17px">'+esc(gname(gkey(de)))+' → '+esc(gname(gkey(para)))+'</div></div></div><button class="btn" data-x="all" style="margin-top:0">Pay everything · '+fmt(total)+'</button><div class="mut" style="margin:4px 4px 0">The full amount owed, including earlier months.</div><button class="btn alt" data-x="mon">Pay this month only · '+fmt(mes)+'</button><div class="mut" style="margin:4px 4px 0">'+fmt(total-mes)+' from earlier months stays pending.</div>',function(o){
    var pay=function(v,m){closeSheet();save({tipo:"acerto",de:de,para:para,valor:v,data:today(),mes:m,lanc:me||"",criado:Date.now()},"Marked as paid ✅")};
    o.querySelector('[data-x="all"]').onclick=function(){pay(total,"todos")};
    o.querySelector('[data-x="mon"]').onclick=function(){pay(mes,today().slice(0,7))};
  })}
function uiLoad(k){try{var o=JSON.parse(localStorage.getItem("mi:ui:"+k)||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}}
function uiSave(){try{localStorage.setItem("mi:ui:m",JSON.stringify(mOpen));localStorage.setItem("mi:ui:t",JSON.stringify(tgOpen))}catch(e){}}
function isDesk(){return !!(window.matchMedia&&matchMedia("(min-width:1024px)").matches)}
if(window.matchMedia){var mqDesk=matchMedia("(min-width:1024px)"),onDesk=function(){navLast="";if(ready)render()};if(mqDesk.addEventListener)mqDesk.addEventListener("change",onDesk);else if(mqDesk.addListener)mqDesk.addListener(onDesk)}
function qCounts(){var sh=0,td=today();notas.forEach(function(n){if(!n.feito&&n.lista&&visNote(n)){var ck=n.chk||[];lines(n).forEach(function(x){if(ck.indexOf(x)<0)sh++})}});return{sh:sh,fx:fxAll().filter(function(f){var k=fixaSt(f).k;return k==="late"||k==="soon"}).length,tp:ieGet().trp.filter(function(t){return !t.d||(t.e||t.d)>=td}).length}}
function tgSec(k,ic,t,sb,body,at,def){var o=tgOpen[k]===undefined?(!!def||isDesk()):!!tgOpen[k];return '<button type="button" class="tgh'+(o?' open':'')+'" data-tg="'+k+'" aria-expanded="'+o+'"><span class="mi-i">'+ic+'</span><span class="tt"><b>'+t+'</b><small>'+sb+'</small></span><span class="chev">›</span></button>'+'<div class="tgb'+(o?' open':'')+'"'+(o?'':' inert')+'><div><div class="tgi">'+body+'</div></div></div>'}
function tgSet(b,o){var bd=b.nextElementSibling;b.classList.toggle("open",o);b.setAttribute("aria-expanded",o);if(bd&&bd.classList.contains("tgb")){bd.classList.toggle("open",o);if(o)bd.removeAttribute("inert");else bd.setAttribute("inert","")}}
function tgFlip(b){var mg=b.hasAttribute("data-mg"),k=b.getAttribute(mg?"data-mg":"data-tg"),o=b.getAttribute("aria-expanded")!=="true";(mg?mOpen:tgOpen)[k]=o;uiSave();tgSet(b,o)}
document.addEventListener("click",function(e){var b=e.target&&e.target.closest?e.target.closest("[data-tg],[data-mg]"):null;if(b){e.preventDefault();tgFlip(b)}});
var QA=[["shop","🛒","Shopping"],["cal","📅","Calendar"],["fixas","🔁","Bills"],["travel","✈️","Travel"],["fx","💱","Currency"],["arq","📁","Files"],
["mapa","🗺️","Map"],["tarefas","🧹","Chores"],["div","⚖️","Split"],["cobr","🔔","Who owes"],["ov","📈","Overview"],["orc","🎯","Limits"],["gast","📊","History"],["cmp","🔀","Compare"],["viag","🧳","Trip costs"],
["trp","🗓️","Trips"],["pais","🌍","Countries"],["plc","📍","Places"],["food","🍜","Food"],
["sal","💰","Salary"],["meta","🐷","Savings"],["env","💸","To Brazil"],["preco","🏷️","Prices"],["trans","🚌","Transport"],["docs","🪪","Documents"],["chk","✅","Checklist"],
["casa","🏠","My house"],["pessoas","👥","People"],["log","📜","Activity"],["perfil","🙂","Profile"],["tema","🎨","Theme"],["tut","📖","Tutorial"]],
QA_DEF=["shop","cal","fixas","travel","fx","arq"],qaLp=false,qaHintN=false;
function qaOpt(k){for(var i=0;i<QA.length;i++)if(QA[i][0]===k)return QA[i];return null}
function qaKeys(){var a=ieGet().qa,o=[];if(!Array.isArray(a)||a.length!==6)a=QA_DEF;a.forEach(function(k,i){o.push(qaOpt(k)&&o.indexOf(k)<0?k:QA_DEF.filter(function(d){return o.indexOf(d)<0&&a.indexOf(d)<0})[0]||QA_DEF[i])});return o}
function qaAttr(k){return k==="shop"?'data-shop="1"':k==="cal"?'data-cal="1"':'data-go="'+k+'"'}
function qaSave(a){var s=ieGet();s.qa=a;ieSave();closeSheet();render();toast("Shortcut changed ✅")}
function sheetQa(i){var cur=qaKeys(),c=qaOpt(cur[i]);
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">'+c[1]+'</span><div><div class="mut">Shortcut '+(i+1)+' of 6</div><div class="hd" style="font-size:17px">Replace “'+c[2]+'” with…</div></div></div>'
   +'<div class="qpick">'+QA.map(function(o){var u=cur.indexOf(o[0]);return '<button type="button" data-qp="'+o[0]+'" class="'+(u===i?"on":u>-1?"used":"")+'"><span>'+o[1]+'</span><small>'+o[2]+'</small></button>'}).join("")+'</div>'
   +'<div class="mut" style="margin:10px 2px 0">Faded ones are already on your home screen — picking one swaps the two.</div><div class="row" style="margin-top:12px"><button class="sm" data-x="rs">↺ Reset to default</button><button class="sm" data-x="cx">Cancel</button></div>';
  openSheet(h,function(o){
    Array.prototype.forEach.call(o.querySelectorAll("[data-qp]"),function(b){b.onclick=function(){var k=b.getAttribute("data-qp"),a=qaKeys().slice(),j=a.indexOf(k);if(j===i){closeSheet();return}if(j>-1)a[j]=a[i];a[i]=k;qaSave(a)}});
    o.querySelector('[data-x="rs"]').onclick=function(){qaSave(QA_DEF.slice())};
    o.querySelector('[data-x="cx"]').onclick=closeSheet})}
function sheetQaAll(){var cur=qaKeys();
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">⭐</span><div><div class="mut">Home screen</div><div class="hd" style="font-size:17px">Your shortcuts</div></div></div><div class="mut" style="margin:-4px 2px 10px">Choose the 6 pages that show up as shortcuts on your home screen (and in the side menu on a computer).</div><div class="lst">'+cur.map(function(k,i){var o=qaOpt(k);return '<button class="mrow" data-qs="'+i+'"><span class="mi-i">'+o[1]+'</span><span class="mi-t"><b>'+o[2]+'</b><small>Shortcut '+(i+1)+' · tap to change</small></span><span class="chev">›</span></button>'}).join("")+'</div><div class="row" style="margin-top:10px"><button class="sm" data-x="rs">↺ Reset to default</button><button class="sm" data-x="cx">Close</button></div>',function(o){
    Array.prototype.forEach.call(o.querySelectorAll("[data-qs]"),function(b){b.onclick=function(){sheetQa(+b.getAttribute("data-qs"))}});
    o.querySelector('[data-x="rs"]').onclick=function(){qaSave(QA_DEF.slice())};o.querySelector('[data-x="cx"]').onclick=closeSheet})}
function bindQa(v){var w=v.querySelector("#qa6");if(!w)return;var t=0,sx=0,sy=0,cancel=function(){if(t){clearTimeout(t);t=0}};
  w.addEventListener("pointerdown",function(e){var b=e.target.closest("[data-qi]");if(!b)return;sx=e.clientX;sy=e.clientY;cancel();t=setTimeout(function(){t=0;qaLp=true;setTimeout(function(){qaLp=false},800);try{if(navigator.vibrate)navigator.vibrate(15)}catch(x){}sheetQa(+b.getAttribute("data-qi"))},480)});
  w.addEventListener("pointermove",function(e){if(t&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))cancel()});
  ["pointerup","pointercancel","pointerleave"].forEach(function(n){w.addEventListener(n,cancel)});
  w.addEventListener("contextmenu",function(e){var b=e.target.closest("[data-qi]");if(!b)return;e.preventDefault();cancel();if(!qaLp){qaLp=true;setTimeout(function(){qaLp=false},800);sheetQa(+b.getAttribute("data-qi"))}});
  w.addEventListener("click",function(e){if(qaLp){qaLp=false;e.preventDefault();e.stopPropagation()}},true)}
function viewInicio(){
  var td=today(),mk=td.slice(0,7),net=balances(itemsAll),st=mineRows(allocMonth(settle(net),mk)),nm0=P(me)?P(me).nome:"";
  var h='<div class="hello">'+(nm0?'Hi, '+esc(nm0):'Hi')+hq("inicio")+'<small>'+esc(new Date().toLocaleDateString("en-IE",{weekday:"long",day:"numeric",month:"long"}))+'</small></div>';
  var qc=qCounts(),qsh=qc.sh,qfx=qc.fx,qtp=qc.tp,qb=function(n){return n?'<i class="qbd">'+n+'</i>':''};
  var qcn={shop:qsh,fixas:qfx,travel:qtp,docs:ieAlerts()},qk=qaKeys();
  h+='<div class="qa qa6" id="qa6">'+qk.map(function(k,i){var o=qaOpt(k);return '<button type="button" data-qi="'+i+'" '+qaAttr(k)+'><span>'+o[1]+qb(qcn[k]||0)+'</span><small>'+o[2]+'</small></button>'}).join("")+'</div>';
  var qhn=0;try{qhn=+(localStorage.getItem("mi:qah")||0)}catch(e){}if(!ieGet().qa&&qhn<3){h+='<div class="mut qhint">💡 Press and hold a shortcut to swap it for another one</div>';if(!qaHintN){qaHintN=true;try{localStorage.setItem("mi:qah",qhn+1)}catch(e){}}}
  h+=propBanner();h+='<div class="hgrid"><div class="hc1">';if(!items.some(isC))h+='<div class="hero"><div class="mut">Settle up'+hq("settle")+'</div><div class="big2">No expenses yet</div><div class="mut">Tap + to add the first one.</div></div>';
  else if(!st.length)h+='<div class="hero"><div class="mut">Settle up'+hq("settle")+'</div><div class="big2">All square 🎉</div><div class="mut">Nobody owes anyone anything.</div></div>';
  else{
    var mine=me?(net[gkey(me)]||0):0,multi=me&&gmem(gkey(me)).length>1,line;
    if(me)line=mine<-1?'<div class="big2">'+(multi?"You two owe ":"You owe ")+fmt(-mine)+'</div>':mine>1?'<div class="big2">'+(multi?"You two are owed ":"You are owed ")+fmt(mine)+'</div>':'<div class="big2">You are all square ✅</div>';
    else line='<div class="big2">Still to settle</div>';
    var mline="";if(me&&Math.abs(mine)>1){var mm=0,gk=gkey(me);st.forEach(function(s){if((mine<0&&s.de===gk)||(mine>0&&s.para===gk))mm+=s.mes});mm=Math.min(mm,Math.abs(mine));mline='<div class="mut">This month <b>'+fmt(mm)+'</b> · Earlier months <b>'+fmt(Math.abs(mine)-mm)+'</b></div>'}
    h+='<div class="hero"><div class="top"><span class="mut">Settle up'+hq("settle")+'</span><button class="lnk" data-sv="1">See calculation</button></div>'+line+mline;
    st.forEach(function(s){var ml=s.mes>1?(s.mes>=s.valor-1?'This month':'This month '+fmt(s.mes)+' · earlier '+fmt(s.valor-s.mes)):'From earlier months';h+='<div class="hrow"><div style="min-width:0">'+esc(gname(s.de))+' → <b>'+esc(gname(s.para))+'</b><div class="amt">'+fmt(s.valor)+'</div><div class="mut">'+ml+'</div></div><div class="hrb"><button class="sm" data-sh="'+esc(gfirst(s.de))+','+esc(gfirst(s.para))+','+s.valor+'">Send</button><button class="sm go" data-ac="'+esc(gfirst(s.de))+','+esc(gfirst(s.para))+','+s.valor+','+s.mes+'">Mark as paid</button></div></div>'});
    h+='</div>';
  }
  var d0=new Date(),pm=new Date(d0.getFullYear(),d0.getMonth()-1,1),pk=pm.getFullYear()+"-"+pad(pm.getMonth()+1),tot=0,pt=0,cats={};
  items.forEach(function(x){if(!isC(x))return;var m=(x.data||"").slice(0,7);if(m===mk){tot+=x.valor;var k=x.cat||"outros";cats[k]=(cats[k]||0)+x.valor}else if(m===pk)pt+=x.valor});
  var bud=cfg.orcamento||{},rows=[],alerts=[];
  Object.keys(bud).forEach(function(k){var sp=cats[k]||0,pc=Math.round(sp/bud[k]*100);rows.push({k:k,sp:sp,lim:bud[k],pc:pc});if(pc>=80)alerts.push(catOf(k)[2]+" ("+pc+"%)")});
  Object.keys(cats).filter(function(k){return !bud[k]}).sort(function(a,b){return cats[b]-cats[a]}).slice(0,Math.max(0,4-rows.length)).forEach(function(k){rows.push({k:k,sp:cats[k],lim:0,pc:tot?Math.round(cats[k]/tot*100):0})});
  var ks=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a]});
  h+='<div class="card"><div class="top"><div><div class="mut">Spending in '+esc(mlabel(mk))+hq("spend")+'</div><div class="big">'+fmt(tot)+'</div></div><button class="sm" data-go="div">Details</button></div>';
  if(pt>0){var d2=Math.round((tot-pt)/pt*100);h+='<div class="mut" style="margin-top:2px">'+(d2>=0?"▲ ":"▼ ")+Math.abs(d2)+'% vs last month ('+fmt(pt)+')</div>'}
  if(tot>0)h+='<div class="stk">'+ks.map(function(k){return '<i style="width:'+(cats[k]/tot*100)+'%;background:'+catOf(k)[3]+'"></i>'}).join("")+'</div>';
  if(alerts.length)h+='<div class="warn" style="margin:10px 0 0">Close to the limit: '+esc(alerts.join(", "))+'</div>';
  var co=!!tgOpen.cats;h+=(rows.length?'<button type="button" class="lnk tgl'+(co?' open':'')+'" data-tg="cats" aria-expanded="'+co+'">By category <span class="chev">›</span></button>'+'<div class="tgb'+(co?' open':'')+'"'+(co?'':' inert')+'><div><div class="tgi">'+rows.map(function(r){var c=catOf(r.k),warn=r.lim&&r.pc>=80,over=r.lim&&r.pc>=100;return '<div class="cr clk" data-sk="'+r.k+'|inicio"><div class="top"><span class="l"><i class="dot" style="background:'+c[3]+'"></i><span>'+c[2]+'</span></span><b'+(over?' class="neg"':'')+'>'+fmt(r.sp)+(r.lim?' <span class="mut" style="font-weight:500">/ '+fmt(r.lim)+'</span>':'')+'</b></div>'+(r.lim?'<div class="bar"><i style="width:0;background:'+(warn?'var(--bad)':c[3])+'" data-bw="'+Math.min(100,r.pc)+'"></i></div>':'')+'</div>'}).join("")+'</div></div></div>':"")+'</div>';
  h+='</div>';var hR=h.length;
  var tdi=calItems(td).filter(function(i){return i.k!=="bill"&&!(i.k==="note"&&i.done)}).sort(function(a,b){return (a.k==="hol"?"":(a.h||"99")).localeCompare(b.k==="hol"?"":(b.h||"99"))});
  if(tdi.length)h+=tgSec("today","📅","Today",esc(tdi[0].t)+(tdi.length>1?" + "+(tdi.length-1)+" more":""),'<div class="lst">'+tdi.map(function(i){return itRow(i,'data-it="'+td+'|'+i.i+'"')}).join("")+'</div><button class="lnk" data-cal="1" style="margin-top:6px">Open calendar</button>');
  var imps=impList().slice(0,5),urg=notas.filter(function(n){return !n.feito&&!n.lista&&visNote(n)&&n.fixado&&!n.data&&!n.imp}).slice(0,3),nl=0;
  notas.forEach(function(n){if(!n.feito&&n.lista&&visNote(n)){var ck=n.chk||[];lines(n).forEach(function(s){if(ck.indexOf(s)<0)nl++})}});
  var nsub=[];if(imps.length)nsub.push(imps.length+" important");if(urg.length)nsub.push(urg.length+" pinned");if(nl)nsub.push(nl+(nl>1?" items":" item")+" to buy");
  if(nsub.length)h+=tgSec("not","📌","Notices",nsub.join(" · "),'<div class="lst">'+imps.map(function(o){return o.k==="note"?noteCard(o.n):evCard(o)}).join("")+urg.map(noteCard).join("")+(nl?'<button class="mrow" data-go="avisos"><span class="mi-i">🛒</span><span class="mi-t"><b>Shopping list</b><small>'+nl+(nl>1?" items":" item")+' to buy</small></span><span class="chev">›</span></button>':"")+'</div><button class="lnk" data-go="avisos" style="margin-top:6px">View all notices</button>');
  var rc=items.filter(isC).sort(function(a,b){return (b.data||"").localeCompare(a.data||"")||(b.criado||0)-(a.criado||0)}).slice(0,5);
  if(rc.length)h+=tgSec("lat","🧾","Latest expenses",esc(rc[0].local||catOf(rc[0].cat)[2])+" · "+fmt(rc[0].valor),'<div class="lst">'+rc.map(function(x){return gRow(x,true)}).join("")+'</div><button class="lnk" data-go="lista" style="margin-top:6px">View all expenses</button>');
  var hr2=h.slice(hR);h=h.slice(0,hR)+(hr2?'<div class="hc2">'+hr2+'</div>':'')+'</div>';
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
var hgOpen={},hgN=12;
function brl(c){var f=ieGet().fx;return f?'<small class="mut" style="display:block;font-weight:500">≈ R$ '+ieR(c/100*f)+'</small>':""}
function exportCsv(){
  var q=function(v){v=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  var rows=[["Date","Type","Place","Category","Amount","Paid by / from to","Items"]];
  items.slice().sort(function(a,b){return (a.data||"").localeCompare(b.data||"")}).forEach(function(x){
    if(isC(x))rows.push([x.data||"","Expense",x.local||"",catOf(x.cat)[2],(x.valor/100).toFixed(2),payName(x),x.itens||""]);
    else rows.push([x.data||"","Settlement","","",(x.valor/100).toFixed(2),gname(gkey(norm(x.de)))+" > "+gname(gkey(norm(x.para))),x.refNome||""])});
  var blob=new Blob(["\ufeff"+rows.map(function(r){return r.map(q).join(",")}).join("\r\n")],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=u;a.download="my-ireland-expenses.csv";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast("File downloaded ✅")}
function viewMeta(){
  var s=ieGet(),sal=salTotal(),goal=s.meta||0,td=today(),mk=td.slice(0,7),dm=dim(+mk.slice(0,4),+mk.slice(5)),dn=+td.slice(8),left=dm-dn;
  var spent=0,vari=0,pend=0;
  items.forEach(function(x){if(!isC(x)||(x.data||"").slice(0,7)!==mk)return;var m=myShare(x);spent+=m;if(!x.fixa)vari+=m});
  fxAll().forEach(function(f){if(fixaSt(f).k!=="ok")pend+=Math.round(f.valor*fxShare(f))});
  var fc=spent+pend+Math.round(vari/Math.max(1,dn)*left);
  var h='<div class="mut intro">Set how much you want to save each month. The app uses your private monthly salary and your share of the expenses to show how the month is going. Only you see this.</div><div class="card"><label style="margin-top:0">Monthly savings goal ('+esc(cfg.cur)+')</label><input id="mt_v" inputmode="decimal" placeholder="0.00" value="'+(goal?esc((goal/100).toFixed(2)):"")+'"><div class="mut" style="margin-top:6px">Saved automatically when you leave the field.</div></div>';
  if(!sal)return h+'<div class="card"><div class="mut">To see the forecast, first fill in your monthly salary.</div><button class="btn" data-go="sal">Set my salary</button></div>';
  var bud=sal-goal,rest=bud-spent-pend,pc=bud>0?Math.min(100,Math.max(0,Math.round(spent/bud*100))):100,ok=fc<=bud;
  h+='<div class="dh">'+esc(mlabel(mk))+'</div><div class="card"><div class="kvs"><div><span>Salary</span><b>'+fmt(sal)+'</b></div><div><span>Goal</span><b>'+fmt(goal)+'</b></div><div><span>Available to spend</span><b>'+fmt(Math.max(0,bud))+'</b></div><div><span>Spent so far (your share)</span><b>'+fmt(spent)+'</b></div><div><span>Recurring bills still to come</span><b>'+fmt(pend)+'</b></div><div><span>Forecast for the end of the month</span><b class="'+(ok?"pos":"neg")+'">'+fmt(fc)+'</b></div></div><div class="bar" style="margin-top:10px"><i style="width:0;background:'+(ok?"var(--ac)":"var(--bad,#c26f6f)")+'" data-bw="'+pc+'"></i></div></div>';
  h+='<div class="card"><b>'+(ok?"👍 On track":"⚠️ Over the budget")+'</b><div class="mut" style="margin-top:4px">'+(ok?"At this pace you should save about "+fmt(sal-fc)+" this month.":"At this pace you will spend "+fmt(fc-bud)+" more than planned.")+'</div>'+(left>0?'<div class="mut" style="margin-top:4px">'+(rest>0?"You can spend about "+fmt(Math.round(rest/left))+" per day for the rest of the month.":"The budget for this month is already used up.")+'</div>':'')+'</div>';
  return h}
var CT="AF:Afghanistan|AL:Albania|DZ:Algeria|AD:Andorra|AO:Angola|AG:Antigua and Barbuda|AR:Argentina|AM:Armenia|AU:Australia|AT:Austria|AZ:Azerbaijan|BS:Bahamas|BH:Bahrain|BD:Bangladesh|BB:Barbados|BY:Belarus|BE:Belgium|BZ:Belize|BJ:Benin|BT:Bhutan|BO:Bolivia|BA:Bosnia and Herzegovina|BW:Botswana|BR:Brazil|BN:Brunei|BG:Bulgaria|BF:Burkina Faso|BI:Burundi|CV:Cabo Verde|KH:Cambodia|CM:Cameroon|CA:Canada|CF:Central African Republic|TD:Chad|CL:Chile|CN:China|CO:Colombia|KM:Comoros|CG:Congo|CD:DR Congo|CR:Costa Rica|CI:Côte d'Ivoire|HR:Croatia|CU:Cuba|CY:Cyprus|CZ:Czechia|DK:Denmark|DJ:Djibouti|DM:Dominica|DO:Dominican Republic|EC:Ecuador|EG:Egypt|SV:El Salvador|GQ:Equatorial Guinea|ER:Eritrea|EE:Estonia|SZ:Eswatini|ET:Ethiopia|FJ:Fiji|FI:Finland|FR:France|GA:Gabon|GM:Gambia|GE:Georgia|DE:Germany|GH:Ghana|GR:Greece|GD:Grenada|GT:Guatemala|GN:Guinea|GW:Guinea-Bissau|GY:Guyana|HT:Haiti|HN:Honduras|HU:Hungary|IS:Iceland|IN:India|ID:Indonesia|IR:Iran|IQ:Iraq|IE:Ireland|IL:Israel|IT:Italy|JM:Jamaica|JP:Japan|JO:Jordan|KZ:Kazakhstan|KE:Kenya|KI:Kiribati|XK:Kosovo|KW:Kuwait|KG:Kyrgyzstan|LA:Laos|LV:Latvia|LB:Lebanon|LS:Lesotho|LR:Liberia|LY:Libya|LI:Liechtenstein|LT:Lithuania|LU:Luxembourg|MG:Madagascar|MW:Malawi|MY:Malaysia|MV:Maldives|ML:Mali|MT:Malta|MH:Marshall Islands|MR:Mauritania|MU:Mauritius|MX:Mexico|FM:Micronesia|MD:Moldova|MC:Monaco|MN:Mongolia|ME:Montenegro|MA:Morocco|MZ:Mozambique|MM:Myanmar|NA:Namibia|NR:Nauru|NP:Nepal|NL:Netherlands|NZ:New Zealand|NI:Nicaragua|NE:Niger|NG:Nigeria|KP:North Korea|MK:North Macedonia|NO:Norway|OM:Oman|PK:Pakistan|PW:Palau|PS:Palestine|PA:Panama|PG:Papua New Guinea|PY:Paraguay|PE:Peru|PH:Philippines|PL:Poland|PT:Portugal|QA:Qatar|RO:Romania|RU:Russia|RW:Rwanda|KN:Saint Kitts and Nevis|LC:Saint Lucia|VC:Saint Vincent and the Grenadines|WS:Samoa|SM:San Marino|ST:São Tomé and Príncipe|SA:Saudi Arabia|SN:Senegal|RS:Serbia|SC:Seychelles|SL:Sierra Leone|SG:Singapore|SK:Slovakia|SI:Slovenia|SB:Solomon Islands|SO:Somalia|ZA:South Africa|KR:South Korea|SS:South Sudan|ES:Spain|LK:Sri Lanka|SD:Sudan|SR:Suriname|SE:Sweden|CH:Switzerland|SY:Syria|TW:Taiwan|TJ:Tajikistan|TZ:Tanzania|TH:Thailand|TL:Timor-Leste|TG:Togo|TO:Tonga|TT:Trinidad and Tobago|TN:Tunisia|TR:Türkiye|TM:Turkmenistan|TV:Tuvalu|UG:Uganda|UA:Ukraine|AE:United Arab Emirates|GB:United Kingdom|US:United States|UY:Uruguay|UZ:Uzbekistan|VU:Vanuatu|VA:Vatican City|VE:Venezuela|VN:Vietnam|YE:Yemen|ZM:Zambia|ZW:Zimbabwe|HK:Hong Kong|MO:Macau|PR:Puerto Rico|GL:Greenland|GI:Gibraltar|FO:Faroe Islands",CTM=null,CTS=null;
function ctMap(){if(!CTM){CTM={};CT.split("|").forEach(function(s){CTM[s.slice(0,2)]=s.slice(3)})}return CTM}
function ctSorted(){if(!CTS)CTS=Object.keys(ctMap()).sort(function(a,b){return CTM[a].localeCompare(CTM[b])});return CTS}
function flag(c){return String.fromCodePoint(127397+c.charCodeAt(0),127397+c.charCodeAt(1))}
function ctName(c){return ctMap()[c]||c}
function visGroups(){var g={};ieGet().vis.forEach(function(v){(g[v.c]=g[v.c]||[]).push(v)});return g}
function visSort(l){return l.slice().sort(function(a,b){return (b.d||"").localeCompare(a.d||"")})}
function visSub(v){return (v.d?br(v.d):"No date")+(v.ci&&v.ci.length?" · "+esc(v.ci.join(", ")):"")}
function viewPais(){
  var s=ieGet(),g=visGroups(),cs=Object.keys(g).sort(function(a,b){return visSort(g[b])[0].d===visSort(g[a])[0].d?ctName(a).localeCompare(ctName(b)):(visSort(g[b])[0].d||"").localeCompare(visSort(g[a])[0].d||"")}),n=cs.length,pc=Math.min(100,Math.round(n/195*100)),cities={};
  s.vis.forEach(function(v){(v.ci||[]).forEach(function(c){cities[c.toLowerCase()]=1})});
  var nc=Object.keys(cities).length;
  var h='<div class="hero"><div class="mut">🌍 Countries visited'+hq("pais")+'</div><div class="big2">'+n+(n===1?" country":" countries")+'</div><div class="mut">'+pc+'% of the world · '+s.vis.length+(s.vis.length===1?" trip":" trips")+(nc?" · "+nc+(nc===1?" city":" cities"):"")+'</div><div class="bar" style="margin-top:10px"><i style="width:0;background:var(--hx)" data-bw="'+pc+'"></i></div>'+tripStats(s)+'</div>';
  h+='<div class="card" style="padding:8px 8px 6px">'+mapSvg(cs,s.wish||[],s.org)+'<div class="row" style="align-items:center;justify-content:space-between;margin:4px 4px 2px"><span class="mut" style="font-size:11px">Tap a flag on the map to open the country</span><button type="button" class="sm go" data-shr="m">📤 Share</button></div></div>';
  var og=s.org;
  h+='<div class="lst" style="margin-bottom:12px"><div class="rw clk" data-vo="1"><div class="rw-m"><span class="ci" style="--c:var(--ac2)">'+(og?flag(og.c):"🏠")+'</span><div class="rw-t"><div class="mut">🏠 Where I was born</div><div class="hd">'+(og?esc((og.ci?og.ci+", ":"")+ctName(og.c)):"Set your home country")+'</div></div><span class="chev">›</span></div></div></div>';
  h+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:4px 0 14px">'+cs.map(function(c){var k=g[c].length;return '<button type="button" data-vc="'+c+'" style="position:relative;border:1px solid var(--bd);background:var(--card);border-radius:16px;padding:10px 4px 8px;color:var(--tx);font:inherit;cursor:pointer;box-shadow:var(--sh)"><span style="display:block;font-size:34px;line-height:1.1">'+flag(c)+'</span><small style="display:block;margin-top:4px;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(ctName(c))+'</small>'+(k>1?'<i class="bdg2" style="position:absolute;top:-6px;right:-4px">×'+k+'</i>':'')+'</button>'}).join("")+'<button type="button" data-vadd="1" style="border:2px dashed var(--bd);background:transparent;border-radius:16px;color:var(--ac);font:inherit;font-weight:700;cursor:pointer;min-height:76px"><span style="display:block;font-size:28px;line-height:1.1">＋</span><small>Add</small></button></div>';
  if(!n)h+='<div class="mut" style="text-align:center;margin:-4px 0 12px">No countries yet. Tap ＋ to add the first one.</div>';
  var wl=s.wish||[];
  h+='<div class="dh">✈️ Want to visit</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:6px">'+wl.map(function(c){return '<button type="button" data-vw="'+c+'" style="border:1px dashed var(--bd);background:transparent;border-radius:16px;padding:10px 4px 8px;color:var(--tx);font:inherit;cursor:pointer;opacity:.85"><span style="display:block;font-size:30px;line-height:1.1">'+flag(c)+'</span><small style="display:block;margin-top:4px;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(ctName(c))+'</small></button>'}).join("")+'</div><div class="row" style="margin-bottom:6px"><button class="sm" data-vwadd="1">＋ Add to wishlist</button></div>';
  if(s.vis.length)h+='<div class="dh">Trips</div><div class="lst">'+visSort(s.vis).map(function(v){return '<div class="rw clk" data-vv="'+esc(v.id)+'"><div class="rw-m"><span class="ci" style="--c:var(--ac)">'+flag(v.c)+'</span><div class="rw-t"><div class="hd">'+esc(ctName(v.c))+'</div><div class="mut">'+visSub(v)+'</div></div><span class="chev">›</span></div></div>'}).join("")+'</div>';
  return h}
var LANDS=[[[-168,66],[-162,70],[-140,70],[-125,70],[-95,72],[-80,70],[-62,60],[-55,50],[-66,44],[-76,38],[-81,31],[-80,25],[-84,30],[-90,29],[-97,26],[-97,20],[-90,21],[-87,21],[-88,16],[-83,10],[-77,8],[-80,7],[-86,11],[-92,14],[-98,16],[-105,20],[-110,23],[-112,29],[-117,32],[-121,35],[-124,40],[-124,48],[-130,55],[-140,60],[-150,60],[-158,57],[-165,60]],[[-55,60],[-45,60],[-20,70],[-20,82],[-40,83],[-60,80],[-70,77],[-55,67]],[[-77,8],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-5],[-39,-14],[-40,-22],[-48,-26],[-58,-35],[-62,-40],[-66,-46],[-69,-52],[-72,-54],[-74,-48],[-73,-38],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,1]],[[-17,21],[-10,30],[-6,36],[10,37],[20,32],[32,31],[35,28],[43,12],[51,12],[40,-3],[40,-15],[35,-25],[30,-34],[20,-35],[15,-28],[12,-17],[13,-8],[9,0],[9,4],[-5,5],[-13,8],[-17,14]],[[-10,36],[-9,43],[-1,46],[-5,48],[2,51],[8,54],[10,58],[5,62],[15,69],[30,71],[60,69],[80,73],[105,78],[140,72],[170,70],[180,66],[170,60],[160,55],[155,60],[142,59],[135,55],[140,48],[130,42],[129,35],[122,30],[120,24],[110,20],[108,14],[105,9],[100,13],[100,5],[103,1],[98,8],[97,17],[92,22],[87,21],[80,15],[77,8],[73,17],[70,22],[66,25],[57,26],[56,27],[50,30],[48,29],[50,26],[56,25],[59,22],[52,16],[43,13],[39,22],[35,29],[34,31],[35,36],[27,37],[24,40],[22,37],[19,41],[13,45],[16,38],[10,44],[3,43],[-1,37],[-6,36]],[[113,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[131,-31],[115,-34]],[[-5,50],[1,51],[2,53],[-2,57],[-5,58],[-6,55],[-3,54]],[[-10,52],[-6,52],[-6,55],[-10,54]],[[130,31],[135,34],[141,38],[142,44],[140,41],[136,36],[130,33]],[[95,5],[98,4],[106,-5],[102,-4]],[[109,1],[117,7],[119,1],[116,-4],[110,-3]],[[105,-6],[114,-8],[106,-7]],[[131,-1],[141,-3],[150,-10],[141,-9],[134,-4]],[[172,-35],[178,-38],[175,-41],[170,-46],[167,-46],[172,-41]],[[44,-25],[49,-15],[50,-12],[44,-17]],[[-24,64],[-14,66],[-14,64],[-20,63]],[[-85,22],[-75,20],[-80,23]]];
var CC="AF:33,65|AL:41,20|DZ:28,3|AD:42.5,1.5|AO:-12,18|AG:17,-61.8|AR:-34,-64|AM:40,45|AU:-25,134|AT:47.5,14|AZ:40.5,47.5|BS:25,-77|BH:26,50.5|BD:24,90|BB:13,-59.5|BY:53.5,28|BE:50.6,4.6|BZ:17,-88.7|BJ:9.5,2.3|BT:27.5,90.4|BO:-17,-65|BA:44,18|BW:-22,24|BR:-10,-52|BN:4.5,114.7|BG:42.7,25|BF:12.5,-1.5|BI:-3.4,29.9|CV:16,-24|KH:12.5,105|CM:6,12.5|CA:58,-100|CF:6.6,20.9|TD:15,19|CL:-33,-71|CN:35,103|CO:4,-73|KM:-11.7,43.3|CG:-1,15|CD:-3,23|CR:10,-84|CI:7.5,-5.5|HR:45.2,15.5|CU:21.5,-79|CY:35,33|CZ:49.8,15.5|DK:56,10|DJ:11.8,42.6|DM:15.4,-61.4|DO:19,-70.5|EC:-1.5,-78|EG:27,30|SV:13.7,-88.9|GQ:1.6,10.5|ER:15.3,39.5|EE:58.7,25.5|SZ:-26.5,31.5|ET:9,39.5|FJ:-17.8,178|FI:64,26|FR:46.5,2.5|GA:-0.8,11.6|GM:13.4,-15.4|GE:42,43.5|DE:51,10.4|GH:7.9,-1.2|GR:39,22|GD:12.1,-61.7|GT:15.5,-90.3|GN:10.5,-11|GW:12,-15|GY:5,-58.9|HT:19,-72.5|HN:14.8,-86.6|HU:47,19.5|IS:65,-18|IN:22,79|ID:-2,115|IR:32,53|IQ:33,43.7|IE:53.3,-8|IL:31.5,35|IT:42.5,12.5|JM:18.1,-77.3|JP:36,138|JO:31,36.5|KZ:48,67|KE:0.5,38|KI:1.9,-157|XK:42.6,20.9|KW:29.3,47.6|KG:41.5,74.5|LA:19.5,102.5|LV:57,25|LB:33.9,35.9|LS:-29.6,28.2|LR:6.4,-9.4|LY:27,17|LI:47.1,9.5|LT:55.3,23.9|LU:49.8,6.1|MG:-19,46.7|MW:-13.3,34.3|MY:3.5,102|MV:3.2,73.2|ML:17,-3.5|MT:35.9,14.4|MH:7.1,171|MR:20.3,-10.5|MU:-20.3,57.6|MX:23.5,-102|FM:6.9,158.2|MD:47,28.4|MC:43.7,7.4|MN:46.8,103|ME:42.7,19.3|MA:32,-6|MZ:-18.5,35|MM:21,96|NA:-22,17|NR:-0.5,166.9|NP:28,84|NL:52.2,5.3|NZ:-41,174|NI:12.8,-85|NE:17.5,9|NG:9.5,8|KP:40,127|MK:41.6,21.7|NO:62,9|OM:21,57|PK:30,70|PW:7.5,134.6|PS:31.9,35.2|PA:8.5,-80|PG:-6.5,145|PY:-23.4,-58|PE:-9.5,-75|PH:12.5,122|PL:52,19.4|PT:39.6,-8|QA:25.3,51.2|RO:45.9,25|RU:61,95|RW:-2,29.9|KN:17.3,-62.7|LC:13.9,-61|VC:13.2,-61.2|WS:-13.8,-172|SM:43.9,12.5|ST:0.3,6.7|SA:24,45|SN:14.5,-14.5|RS:44,21|SC:-4.7,55.5|SL:8.5,-11.8|SG:1.35,103.8|SK:48.7,19.7|SI:46.1,14.8|SB:-9.6,160|SO:5.2,46|ZA:-29,24|KR:36.5,127.8|SS:7.5,30|ES:40,-3.7|LK:7.9,80.7|SD:15.5,30|SR:4,-56|SE:62,15|CH:46.8,8.2|SY:35,38.5|TW:23.7,121|TJ:38.9,71|TZ:-6.4,34.9|TH:15,101|TL:-8.8,125.7|TG:8.6,0.8|TO:-20,-175|TT:10.5,-61.3|TN:34,9.5|TR:39,35|TM:39.5,59.5|TV:-8,178|UG:1.4,32.3|UA:49,32|AE:24,54|GB:54,-2.5|US:39,-98|UY:-33,-56|UZ:41.4,64.6|VU:-16,167|VA:41.9,12.45|VE:7,-66|VN:16,107.5|YE:15.5,48|ZM:-13.5,27.8|ZW:-19,29.9|HK:22.3,114.2|MO:22.2,113.5|PR:18.2,-66.5|GL:72,-40|GI:36.1,-5.35|FO:62,-6.8",CCM=null;
function ccPos(c){if(!CCM){CCM={};CC.split("|").forEach(function(s){var p=s.slice(3).split(",");CCM[s.slice(0,2)]=[+p[1],+p[0]]})}return CCM[c]}
function mapSvg(vis,wish,org){
  var X=function(lon){return (lon+180).toFixed(1)},Y=function(lat){return (90-lat).toFixed(1)};
  var land=LANDS.map(function(p){return '<polygon points="'+p.map(function(q){return X(q[0])+","+Y(q[1])}).join(" ")+'" style="fill:var(--bd);stroke:var(--bd);stroke-width:.6;stroke-linejoin:round"/>'}).join("");
  var wd=wish.filter(function(c){return ccPos(c)&&vis.indexOf(c)<0}).map(function(c){var q=ccPos(c);return '<circle cx="'+X(q[0])+'" cy="'+Y(q[1])+'" r="2.6" style="fill:none;stroke:var(--ac2);stroke-width:.9;stroke-dasharray:1.6 1.2"/>'}).join("");
  var vd=vis.filter(ccPos).map(function(c){var q=ccPos(c),x=X(q[0]),y=Y(q[1]);return '<g data-vc="'+c+'" style="cursor:pointer"><circle cx="'+x+'" cy="'+y+'" r="7" style="fill:transparent"/><circle cx="'+x+'" cy="'+y+'" r="2.4" style="fill:var(--ac);stroke:#fff;stroke-width:.8"/><text x="'+x+'" y="'+(+y-3.6).toFixed(1)+'" font-size="8" text-anchor="middle">'+flag(c)+'</text></g>'}).join("");
  var od=org&&ccPos(org.c)?(function(){var q=ccPos(org.c),x=X(q[0]),y=Y(q[1]);return '<g data-vo="1" style="cursor:pointer"><circle cx="'+x+'" cy="'+y+'" r="7" style="fill:transparent"/><circle cx="'+x+'" cy="'+y+'" r="3.4" style="fill:none;stroke:var(--ac2);stroke-width:1.2"/><text x="'+x+'" y="'+(+y+8.2).toFixed(1)+'" font-size="7" text-anchor="middle">🏠</text></g>'})():"";
  var arc="";if(org&&ccPos(org.c)&&org.c!=="IE"){var a=ccPos(org.c),b=ccPos("IE"),x1=+X(a[0]),y1=+Y(a[1]),x2=+X(b[0]),y2=+Y(b[1]),mx=(x1+x2)/2,my=Math.max(8,(y1+y2)/2-Math.abs(x2-x1)*.22-6);arc='<path d="M'+x1+' '+y1+' Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+x2+' '+y2+'" style="fill:none;stroke:var(--ac2);stroke-width:1;stroke-dasharray:2.4 2;opacity:.9"/>'+(vis.indexOf("IE")<0?'<circle cx="'+x2+'" cy="'+y2+'" r="2.2" style="fill:var(--ac2);stroke:#fff;stroke-width:.7"/>':'')}
  return '<svg viewBox="0 6 360 146" style="width:100%;height:auto;display:block" role="img" aria-label="World map of the countries you visited">'+land+wd+arc+od+vd+'</svg>'}
function sheetOrigin(){
  var s=ieGet(),og=s.org;
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac2)">🏠</span><div><div class="hd" style="font-size:17px">Where I was born</div></div></div><label style="margin-top:0">Country</label>'+ctPick("og_c",og?og.c:"")+'<label>City (optional)</label><input id="og_t" maxlength="40" placeholder="e.g. São Paulo" value="'+esc(og?og.ci||"":"")+'"><button class="btn" data-x="sv">Save</button><div class="row" style="margin-top:8px"><button class="sm" data-x="cx">Cancel</button>'+(og?'<button class="sm" data-x="dl">Remove</button>':'')+'</div>',function(o){
    o.querySelector('[data-x="cx"]').onclick=closeSheet;
    var dl=o.querySelector('[data-x="dl"]');if(dl)dl.onclick=function(){s.org=null;ieSave();closeSheet();toast("Removed");render()};
    o.querySelector('[data-x="sv"]').onclick=function(){var c=o.querySelector("#og_c").value;if(!c){toast("Choose a country");return}s.org={c:c,ci:o.querySelector("#og_t").value.trim().slice(0,40)};ieSave();closeSheet();toast("🏠 Saved ✅");render()}})}
function tripStats(s){var td=today(),last="",lc="",o="";
  s.vis.forEach(function(v){if(v.d&&v.d<=td&&v.d>last){last=v.d;lc=v.c}});
  if(last){var a=-daysTo(last);o+='<div class="mut" style="margin-top:8px">'+flag(lc)+' Last trip: '+esc(ctName(lc))+' · '+(a===0?"today":a===1?"yesterday":a+" days ago")+'</div>'}
  var nx=(s.trp||[]).filter(function(t){return t.d&&(t.e||t.d)>=td}).sort(function(a,b){return a.d.localeCompare(b.d)})[0];
  if(nx){var d=daysTo(nx.d);o+='<div class="mut">✈️ Next: '+esc(nx.n)+' · '+(d<=0?"on now":d===1?"tomorrow":"in "+d+" days")+'</div>'}
  return o}
function trpSpent(t){var k=t.n.toLowerCase(),s=0;items.forEach(function(x){if(isC(x)&&(x.viag||"").toLowerCase()===k)s+=myShare(x)});return s}
function trpDates(t){return t.d?br(t.d)+(t.e&&t.e!==t.d?" – "+br(t.e):""):"No date"}
function trpWhen(t){if(!t.d)return "";var e=t.e||t.d;if(e<today())return "finished";var d=daysTo(t.d);return d>1?"in "+d+" days":d===1?"tomorrow":d===0?"starts today":"on now"}
function trpRow(t){var sp=trpSpent(t),pc=t.b>0?Math.min(100,Math.round(sp/t.b*100)):0;
  return '<div class="rw clk" data-tp="'+esc(t.id)+'"><div class="rw-m"><span class="ci" style="--c:var(--ac2)">'+(t.c?flag(t.c):"✈️")+'</span><div class="rw-t"><div class="hd">'+esc(t.n)+'</div><div class="mut">'+trpDates(t)+(trpWhen(t)?" · "+trpWhen(t):"")+(t.b>0?" · "+fmt(sp)+" of "+fmt(t.b):"")+(t.bk&&t.bk.length?" · 📎 "+t.bk.length:"")+'</div>'+(t.b>0?'<div class="bar" style="margin-top:6px"><i style="width:0;background:'+(sp>t.b?"var(--bad,#c26f6f)":"var(--ac)")+'" data-bw="'+pc+'"></i></div>':'')+'</div><span class="chev">›</span></div></div>'}
function viewTrp(){
  var s=ieGet(),td=today(),up=s.trp.filter(function(t){return !t.d||(t.e||t.d)>=td}).sort(function(a,b){return (a.d||"9999").localeCompare(b.d||"9999")}),pa=s.trp.filter(function(t){return t.d&&(t.e||t.d)<td}).sort(function(a,b){return b.d.localeCompare(a.d)}),nx=up.filter(function(t){return t.d})[0];
  var h='<div class="hero"><div class="mut">✈️ Trip planner'+hq("trp")+'</div>'+(nx?'<div class="big2">'+(nx.c?flag(nx.c)+' ':'')+esc(nx.n)+'</div><div class="mut">'+trpDates(nx)+' · '+trpWhen(nx)+'</div>':'<div class="big2">No trip planned</div><div class="mut">Plan the next one and keep the budget under control.</div>')+'</div>';
  h+='<button class="btn" data-tadd="1" style="margin-top:0">＋ Plan a trip</button>';
  if(up.length)h+='<div class="dh">Upcoming</div><div class="lst">'+up.map(trpRow).join("")+'</div>';
  if(pa.length)h+='<div class="dh">Past trips</div><div class="lst">'+pa.map(trpRow).join("")+'</div>';
  if(!s.trp.length)h+='<div class="card empty" style="margin-top:12px">No trips yet.</div>';
  return h}
function viewTravel(){
  var s=ieGet(),td=today(),g=visGroups(),cs=Object.keys(g),wl=s.wish||[];
  var up=s.trp.filter(function(t){return !t.d||(t.e||t.d)>=td}).sort(function(a,b){return (a.d||"9999").localeCompare(b.d||"9999")}),pa=s.trp.filter(function(t){return t.d&&(t.e||t.d)<td}),nx=up.filter(function(t){return t.d})[0];
  var pl=s.plc.slice().sort(function(a,b){return (b.d||"").localeCompare(a.d||"")}),phs=[];pl.forEach(function(p){(p.ph||[]).forEach(function(a){phs.push({a:a,p:p})})});
  var fw=s.food.filter(function(f){return f.st!=="t"}),ft=s.food.filter(function(f){return f.st==="t"}).sort(function(a,b){return (b.r||0)-(a.r||0)||(b.d||"").localeCompare(a.d||"")});
  var st=function(n,a,b){return '<span class="tst"><b>'+n+'</b>'+(n===1?a:b)+'</span>'};
  var sec=function(ic,t,go,body,extra){return '<div class="tsec"><div class="sh"><b>'+ic+' '+t+'</b>'+(go?'<button class="lnk" data-go="'+go+'">See all \u203a</button>':'')+(extra||'')+'</div>'+body+'</div>'};
  var h='<div class="hero"><div class="mut">\u2708\ufe0f Travel'+hq("travel")+'</div>'+(nx?'<div class="big2">'+(nx.c?flag(nx.c)+' ':'')+esc(nx.n)+'</div><div class="mut">'+trpDates(nx)+' \u00b7 '+trpWhen(nx)+'</div>':'<div class="big2">Where to next?</div><div class="mut">Plan a trip, keep your photos and the food you loved.</div>')
    +'<div class="tsts">'+st(cs.length," country"," countries")+st(s.vis.length," trip done"," trips done")+st(pl.length," place"," places")+st(phs.length," photo"," photos")+st(ft.length," dish tried"," dishes tried")+'</div></div>';
  var og=s.org;
  h+='<div class="card tmap">'+mapSvg(cs,wl,og)+'<div class="tmapf"><button type="button" class="tfrom" data-vo="1"><span class="tfi">'+(og?flag(og.c):"🏠")+'</span><span class="tft"><small>'+(og?"I'm from":"Where are you from?")+'</small><b>'+(og?esc((og.ci?og.ci+", ":"")+ctName(og.c)):"Tap to set your home country")+'</b></span></button><button type="button" class="sm go" data-shr="m">📤 Share</button></div></div>';
  h+='<div class="qa tqa"><button type="button" data-tadd="1"><span>🗓\ufe0f</span>Plan trip</button><button type="button" data-vadd="1"><span>🌍</span>Been there</button><button type="button" data-padd="1"><span>📍</span>New place</button><button type="button" data-go="food"><span>🍜</span>Food</button></div>';
  h+='<div class="tgrid"><div class="tcol">';
  h+=sec("🧳","Planned trips","trp",up.length?'<div class="lst">'+up.slice(0,3).map(trpRow).join("")+'</div>'+(up.length>3?'<div class="mut tmore">+ '+(up.length-3)+' more</div>':''):'<div class="card empty tem">No trips planned yet.<div style="margin-top:8px"><button class="sm go" data-tadd="1">\uff0b Plan a trip</button></div></div>');
  var done=s.vis.map(function(v){return{d:v.d||"",v:v}}).concat(pa.map(function(t){return{d:t.e||t.d,t:t}})).sort(function(a,b){return b.d.localeCompare(a.d)});
  var fstrip=cs.length?'<div class="fstrip">'+visSort(s.vis).map(function(v){return v.c}).filter(function(c,i,a){return a.indexOf(c)===i}).map(function(c){return '<button type="button" data-vc="'+c+'" title="'+esc(ctName(c))+'"><span>'+flag(c)+'</span><small>'+esc(ctName(c))+'</small></button>'}).join("")+'</div>':'';
  h+=sec("\u2705","Trips done","pais",done.length?fstrip+'<div class="lst">'+done.slice(0,4).map(function(o){return o.t?trpRow(o.t):'<div class="rw clk" data-vv="'+esc(o.v.id)+'"><div class="rw-m"><span class="ci" style="--c:var(--ac)">'+flag(o.v.c)+'</span><div class="rw-t"><div class="hd">'+esc(ctName(o.v.c))+'</div><div class="mut">'+visSub(o.v)+'</div></div><span class="chev">\u203a</span></div></div>'}).join("")+'</div>':'<div class="card empty tem">No trips done yet.<div style="margin-top:8px"><button class="sm go" data-vadd="1">\uff0b Add a country</button></div></div>');
  h+=sec("💫","Want to visit","",'<div class="fstrip">'+wl.map(function(c){return '<button type="button" class="ws" data-vw="'+c+'" title="'+esc(ctName(c))+'"><span>'+flag(c)+'</span><small>'+esc(ctName(c))+'</small></button>'}).join("")+'<button type="button" class="ws add" data-vwadd="1"><span>\uff0b</span><small>Add</small></button></div>');
  h+='</div><div class="tcol">';
  h+=sec("📷","Tourist spots and photos","plc",phs.length?'<div class="tph">'+phs.slice(0,8).map(function(x){return phTile(x.a,'<small class="tphl">'+esc(x.p.n)+'</small>')}).join("")+'</div>':pl.length?'<div class="lst">'+pl.slice(0,3).map(function(p){return '<div class="rw clk" data-pl="'+esc(p.id)+'"><div class="rw-m"><span class="ci" style="--c:var(--ac)">'+(p.c?flag(p.c):"📍")+'</span><div class="rw-t"><div class="hd">'+esc(p.n)+'</div><div class="mut">'+(p.c?esc(ctName(p.c)):"")+(p.d?(p.c?" \u00b7 ":"")+br(p.d):"")+'</div></div><span class="chev">\u203a</span></div></div>'}).join("")+'</div>':'<div class="card empty tem">No places yet.<div style="margin-top:8px"><button class="sm go" data-padd="1">\uff0b New place</button></div></div>');
  var frow=function(f){var tr=f.st==="t";return '<div class="rw clk" data-ft="'+esc(f.id)+'"><div class="rw-m"><span class="ci" style="--c:var(--ac2)">'+(f.c?flag(f.c):"🍽\ufe0f")+'</span><div class="rw-t"><div class="hd">'+esc(f.n)+'</div><div class="mut">'+(tr?'<span style="color:var(--ac2)">'+stars(f.r||0)+'</span>':'Want to try')+(f.c?' \u00b7 '+esc(ctName(f.c)):'')+'</div></div><span class="chev">\u203a</span></div></div>'};
  h+=sec("🍜","Food","food",s.food.length?'<div class="lst">'+ft.slice(0,3).concat(fw.slice(0,3)).map(frow).join("")+'</div>'+(fw.length>1?'<button class="sm" data-fsur="1" style="margin-top:2px">🎲 Surprise me</button>':''):'<div class="card empty tem">Your food list is empty.<div style="margin-top:8px"><button class="sm go" data-go="food">\uff0b Add a dish</button></div></div>');
  h+=sec("💶","Trip spending","",'<div class="lst"><button class="mrow" data-go="viag"><span class="mi-i">🧾</span><span class="mi-t"><b>Trips and events</b><small>Total and split of the expenses of each trip</small></span><span class="chev">\u203a</span></button></div>');
  return h+'</div></div>'}
function getTrp(id){return ieGet().trp.filter(function(x){return x.id===id})[0]}
var BKT=[["flight","✈️","Flight"],["hotel","🏨","Hotel / stay"],["transport","🚆","Train / bus / ferry"],["car","🚗","Car rental"],["activity","🎟️","Tour / activity / ticket"],["insurance","🛡️","Travel insurance"],["visa","🛂","Visa / passport"],["other","📎","Other"]],bkBusy=false;
function upBk(f){return shrink(f).then(function(blob){if(blob.size>6*1048576)throw new Error(f.name+" is larger than 6 MB");
  var tipo=blob.type||f.type||"application/octet-stream",nome=f.name;if(blob!==f&&/^image\//.test(tipo)&&!/\.jpe?g$/i.test(nome))nome=nome.replace(/\.[^.]+$/,"")+".jpg";
  return b64of(blob).then(function(b64){var CH=600000,n=Math.ceil(b64.length/CH)||1,ref=db.collection("arquivos").doc(),meta={nome:nome,tipo:tipo,tam:blob.size,n:n,cat:"reserva",escopo:"priv",ver:[myEmail()],dono:myEmail(),donoPid:me||"",criado:Date.now(),trip:true},i=0;
    function next(){if(i>=n)return Promise.resolve();var k=i++;return ref.collection("partes").doc(String(k).padStart(4,"0")).set({i:k,d:b64.slice(k*CH,(k+1)*CH)}).then(next)}
    return ref.set(meta).then(next).then(function(){return{fid:ref.id,n:nome,sz:blob.size}}).catch(function(e){return cleanArq(ref).then(function(){throw e})})})})}
function bkKind(b){for(var i=0;i<BKT.length;i++)if(BKT[i][0]===b.k)return BKT[i];return BKT[BKT.length-1]}
function bkHtml(t){var bk=t.bk||[],body='',sm=[];
  BKT.forEach(function(g){var l=[];bk.forEach(function(b,i){if(bkKind(b)===g)l.push('<div class="rw"><div class="rw-m"><span class="ci" style="--c:var(--ac2)">'+g[1]+'</span><div class="rw-t clk" data-bo="'+esc(b.fid)+'"><div class="hd" style="word-break:break-word">'+esc(b.n)+'</div><div class="mut">'+fmtSize(b.sz||0)+' · tap to open</div></div><button class="ib" data-bx="'+i+'" aria-label="Remove">✕</button></div></div>')});
    if(l.length){sm.push(g[1]+" "+l.length);body+='<div class="mut" style="margin:8px 4px 4px">'+g[2]+' ('+l.length+')</div><div class="lst">'+l.join("")+'</div>'}});
  body+=db&&user?'<div class="card"><label style="margin-top:0">What are you importing?</label><select id="bk_t">'+BKT.map(function(g){return '<option value="'+g[0]+'">'+g[1]+' '+g[2]+'</option>'}).join("")+'</select>'+fpick("tb_f",true)+'<div class="mut" id="bk_p" style="margin-top:6px">'+(bkBusy?"Importing…":"You can pick several files at once. Up to 6 MB each.")+'</div><button class="btn" data-x="bk">⬆️ Import</button></div>':'<div class="mut">Importing needs a connection to Firebase.</div>';
  return tgSec("tbk","📎","Bookings &amp; documents",bk.length?sm.join(" · "):"Tickets, hotel reservations, insurance…",body,"ts")}
function bkBind(o,id){
  Array.prototype.forEach.call(o.querySelectorAll("[data-bo]"),function(b){b.onclick=function(){openArq(b.getAttribute("data-bo"))}});
  Array.prototype.forEach.call(o.querySelectorAll("[data-bx]"),function(b){b.onclick=function(){var t=getTrp(id),x=t&&(t.bk||[])[+b.getAttribute("data-bx")];if(!x||!confirm("Remove \""+x.n+"\" from this trip? The file will be deleted."))return;
    cleanArq(db.collection("arquivos").doc(x.fid)).then(function(){var t2=getTrp(id);if(t2){t2.bk=(t2.bk||[]).filter(function(y){return y.fid!==x.fid});ieSave()}toast("Removed");sheetTrip(id)})}});
  var bb=o.querySelector('[data-x="bk"]');if(bb)bb.onclick=function(){
    if(bkBusy){toast("Still importing…");return}
    var fl=fpFiles(o.querySelector("#tb_f")),k=o.querySelector("#bk_t").value,pg=o.querySelector("#bk_p");if(!fl.length){toast("Choose at least one file");return}
    bkBusy=true;var i=0,ok=0,fail=[];
    var next=function(){if(i>=fl.length)return Promise.resolve();var f=fl[i++];pg.textContent="Importing "+i+" of "+fl.length+"…";
      return upBk(f).then(function(r){var t=getTrp(id);if(!t)return cleanArq(db.collection("arquivos").doc(r.fid));t.bk=(t.bk||[]).concat([{k:k,fid:r.fid,n:r.n,sz:r.sz}]);ieSave();ok++}).catch(function(e){fail.push((e&&e.message)||f.name)}).then(next)};
    next().then(function(){bkBusy=false;tgOpen.tbk=true;uiSave();toast(fail.length?(ok?ok+" imported, ":"")+fail.length+" failed: "+fail[0]:ok+(ok===1?" file imported ✅":" files imported ✅"));if(document.querySelector(".sov #tb_f"))sheetTrip(id)})}}
function sheetTrip(id){
  var t=getTrp(id);if(!t)return;var sp=trpSpent(t),ck=t.ck||[],left=t.b-sp,pc=t.b>0?Math.min(100,Math.round(sp/t.b*100)):0;
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac2)">'+(t.c?flag(t.c):"✈️")+'</span><div><div class="mut">'+(t.c?esc(ctName(t.c))+" · ":"")+trpDates(t)+'</div><div class="hd" style="font-size:17px">'+esc(t.n)+'</div></div></div>';
  if(t.nt)h+='<div class="card" style="padding:12px 14px"><div class="nt">'+esc(t.nt)+'</div></div>';
  h+='<div class="kvs"><div><span>Budget</span><b>'+(t.b>0?fmt(t.b):"not set")+'</b></div><div><span>Spent so far (your share)</span><b>'+fmt(sp)+'</b></div>'+(t.b>0?'<div><span>Left</span><b class="'+(left<0?"neg":"pos")+'">'+(left<0?"−":"")+fmt(Math.abs(left))+'</b></div>':'')+'</div>'+(t.b>0?'<div class="bar" style="margin:8px 0 4px"><i style="width:'+pc+'%;background:'+(left<0?"var(--bad,#c26f6f)":"var(--ac)")+'"></i></div>':'')+'<div class="mut" style="margin-bottom:10px">Expenses with the trip name “'+esc(t.n)+'” count here.</div>';
  var ckd=ck.filter(function(c){return c.x}).length;h+=tgSec("tck","✅","Checklist",ck.length?ckd+" of "+ck.length+" done":"Flights, passport, packing…",(ck.length?'<div class="lst">':'<div>')+ck.map(function(c,i){return '<div class="rw"><div class="rw-m"><button class="ck'+(c.x?" on":"")+'" data-tk="'+i+'"><i>'+(c.x?"✓":"")+'</i><span>'+esc(c.t)+'</span></button><button class="ib" data-tx="'+i+'" aria-label="Remove item">✕</button></div></div>'}).join("")+'</div><div class="cmp" style="margin-top:8px"><input id="tk_i" maxlength="60" placeholder="e.g. Book flights"><button class="sm go" data-x="ai">＋ Add</button></div>',"ts");
  h+=bkHtml(t);
  h+='<button class="btn" data-x="ex">💶 Add expense for this trip</button><div class="row" style="margin-top:8px">'+(t.c?'<button class="sm" data-x="vs">✅ I have been there</button>':'')+'<button class="sm" data-x="ed">✏️ Edit</button><button class="sm" data-x="dl">Delete</button></div>';
  openSheet(h,function(o){
    var q=function(s2,f){Array.prototype.forEach.call(o.querySelectorAll(s2),f)},one=function(s2,f){var b=o.querySelector(s2);if(b)b.onclick=f};
    q("[data-tk]",function(b){b.onclick=function(){var c=ck[+b.getAttribute("data-tk")];if(c){c.x=c.x?0:1;ieSave();sheetTrip(id)}}});
    q("[data-tx]",function(b){b.onclick=function(){ck.splice(+b.getAttribute("data-tx"),1);t.ck=ck;ieSave();sheetTrip(id)}});
    var add=function(){var i=o.querySelector("#tk_i"),v=i.value.trim().slice(0,60);if(!v)return;ck.push({t:v,x:0});t.ck=ck;ieSave();sheetTrip(id);var ni=document.querySelector(".sov #tk_i");if(ni)ni.focus()};
    one('[data-x="ai"]',add);var ti=o.querySelector("#tk_i");if(ti)ti.onkeydown=function(e){if(e.key==="Enter")add()};
    one('[data-x="ex"]',function(){preViag=t.n.slice(0,40);closeSheet();tab="nova";msg="";editId="";render();window.scrollTo(0,0)});
    one('[data-x="vs"]',function(){sheetVisit("",t.c,t.e||t.d||"")});
    bkBind(o,id);
    one('[data-x="ed"]',function(){sheetTripForm(id)});
    one('[data-x="dl"]',function(){if(!confirm("Delete the trip \""+t.n+"\"? Expenses already added stay."))return;if(db&&user)(t.bk||[]).forEach(function(b){cleanArq(db.collection("arquivos").doc(b.fid))});var s=ieGet();s.trp=s.trp.filter(function(x){return x.id!==id});ieSave();closeSheet();toast("Trip deleted");render()})})}
function sheetTripForm(id){
  var t=id?getTrp(id):null;if(id&&!t)return;
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac2)">✈️</span><div><div class="hd" style="font-size:17px">'+(t?"Edit trip":"Plan a trip")+'</div></div></div><label style="margin-top:0">Name</label><input id="tp_n" maxlength="40" placeholder="e.g. Lisbon weekend" value="'+esc(t?t.n:"")+'"><label>Country (optional)</label>'+ctPick("tp_c",t?t.c||"":"")+'<div class="row"><div><label>Starts</label><input id="tp_d" type="date" value="'+esc(t?t.d||"":"")+'"></div><div><label>Ends</label><input id="tp_e" type="date" value="'+esc(t?t.e||"":"")+'"></div></div><label>Budget (optional, '+esc(cfg.cur)+')</label><input id="tp_b" inputmode="decimal" placeholder="0.00" value="'+(t&&t.b?esc((t.b/100).toFixed(2)):"")+'"><label>Note (optional)</label><textarea id="tp_t" rows="2" maxlength="300" style="width:100%">'+esc(t?t.nt||"":"")+'</textarea><button class="btn" data-x="sv">Save</button><div class="row" style="margin-top:8px"><button class="sm" data-x="cx">Cancel</button></div>';
  openSheet(h,function(o){
    var g=function(q){return o.querySelector(q)};
    g('[data-x="cx"]').onclick=function(){if(t)sheetTrip(t.id);else closeSheet()};
    g('[data-x="sv"]').onclick=function(){var n=g("#tp_n").value.trim().slice(0,40);if(!n){toast("Give the trip a name");return}
      var re=/^\d{4}-\d{2}-\d{2}$/,d=g("#tp_d").value,e=g("#tp_e").value;d=re.test(d)?d:"";e=re.test(e)?e:"";if(d&&e&&e<d){toast("The end is before the start");return}
      var u={n:n,c:g("#tp_c").value,d:d,e:e,b:Math.max(0,toCents(g("#tp_b").value)),nt:g("#tp_t").value.trim().slice(0,300)},s=ieGet(),tid;
      if(t){Object.assign(t,u);tid=t.id}else{tid="t"+Date.now();s.trp.push(Object.assign({id:tid,ck:[]},u))}
      ieSave();closeSheet();toast("Trip saved ✅");render();sheetTrip(tid)}})}
function sheetPaisDet(c){
  var l=visSort(ieGet().vis.filter(function(v){return v.c===c}));if(!l.length)return;
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">'+flag(c)+'</span><div><div class="mut">'+l.length+(l.length===1?" trip":" trips")+'</div><div class="hd" style="font-size:17px">'+esc(ctName(c))+'</div></div></div><div class="lst">'+l.map(function(v){return '<button class="mrow" data-sv="'+esc(v.id)+'"><span class="mi-t"><b>'+visSub(v)+'</b></span><span class="chev">›</span></button>'}).join("")+'</div><button class="btn" data-x="ad">＋ Add another visit</button><div class="row" style="margin-top:8px"><button class="sm go" data-x="shr">📤 Share this country</button></div>';
  openSheet(h,function(o){o.querySelector('[data-x="ad"]').onclick=function(){sheetVisit("",c)};o.querySelector('[data-x="shr"]').onclick=function(){sheetShare("c",c)};Array.prototype.forEach.call(o.querySelectorAll("[data-sv]"),function(b){b.onclick=function(){sheetVisit(b.getAttribute("data-sv"),"")}})})}
function sheetVisit(id,c0,d0){
  var s=ieGet(),v=id?s.vis.filter(function(x){return x.id===id})[0]:null;if(id&&!v)return;
  var cs=v?(v.ci||[]).slice():[],cc=v?v.c:(c0||"");
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">🌍</span><div><div class="hd" style="font-size:17px">'+(v?"Edit visit":"New country")+'</div></div></div>';
  h+='<label style="margin-top:0">Country</label>'+ctPick("vs_c",cc)+'';
  h+='<label>Date (optional)</label><input id="vs_d" type="date" value="'+esc(v?v.d||"":(d0||""))+'">';
  h+='<label>Cities (optional)</label><div class="cmp"><input id="vs_t" maxlength="40" placeholder="e.g. Barcelona"><button type="button" class="sm go" data-x="ac">＋ Add city</button></div><div class="chips" id="vs_l" style="margin-top:8px"></div>';
  h+='<button class="btn" data-x="sv">Save</button><div class="row" style="margin-top:8px"><button class="sm" data-x="cx">Cancel</button>'+(v?'<button class="sm" data-x="dl">Delete</button>':'')+'</div>';
  openSheet(h,function(o){
    var g=function(q){return o.querySelector(q)};
    var paint=function(){var b=g("#vs_l");b.innerHTML=cs.map(function(c,i){return '<button type="button" class="chip on" data-cx="'+i+'">'+esc(c)+' ✕</button>'}).join("");Array.prototype.forEach.call(b.querySelectorAll("[data-cx]"),function(x){x.onclick=function(){cs.splice(+x.getAttribute("data-cx"),1);paint()}})};
    var addC=function(){var t=g("#vs_t"),n=t.value.trim().slice(0,40);if(n&&!cs.some(function(c){return c.toLowerCase()===n.toLowerCase()}))cs.push(n);t.value="";paint()};
    paint();g('[data-x="ac"]').onclick=addC;g("#vs_t").onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();addC()}};
    g('[data-x="cx"]').onclick=function(){if(v&&c0==="")closeSheet();else if(cc&&!v&&visGroups()[cc])sheetPaisDet(cc);else closeSheet()};
    var dl=g('[data-x="dl"]');if(dl)dl.onclick=function(){if(!confirm("Delete this visit to "+ctName(v.c)+"?"))return;s.vis=s.vis.filter(function(x){return x.id!==v.id});ieSave();closeSheet();toast("Visit deleted");render()};
    g('[data-x="sv"]').onclick=function(){var c=g("#vs_c").value;if(!c){toast("Choose a country");return}addC();
      var d=g("#vs_d").value,e={id:v?v.id:"v"+Date.now(),c:c,d:/^\d{4}-\d{2}-\d{2}$/.test(d)?d:"",ci:cs.slice(0,20)};
      if(v)s.vis=s.vis.map(function(x){return x.id===v.id?e:x});else s.vis.push(e);
      s.vis=s.vis.slice(-500);s.wish=(s.wish||[]).filter(function(x){return x!==c});ieSave();closeSheet();toast(flag(c)+" "+ctName(c)+" saved ✅");render()};
  })}
var plcView="list",foodView="w",thC={},phBusy=false;
function ctNorm(s){return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
var CTA={US:"usa america",GB:"uk england scotland wales britain",NL:"holland",CZ:"czech",TR:"turkey",CI:"ivory coast",MM:"burma",SZ:"swaziland",MK:"macedonia",CV:"cape verde",KR:"korea",KP:"korea",AE:"uae emirates dubai",VA:"vatican holy see",BR:"brasil",DE:"deutschland",ES:"espana",IT:"italia",CH:"suisse schweiz",JP:"nippon",CD:"congo",MX:"mexico"};
function ctMatch(q){q=ctNorm(q.trim());var all=ctSorted();if(!q)return all;var t0=[],a=[],b=[];all.forEach(function(c){var n=ctNorm(ctName(c)),al=(CTA[c]||"").split(" ");if(c.toLowerCase()===q||al.indexOf(q)>-1)t0.push(c);else if(n.indexOf(q)===0)a.push(c);else if((n+" "+al.join(" ")).indexOf(q)>-1)b.push(c)});return t0.concat(a,b)}
function ctPick(id,cc,ph){return '<div class="ctp" data-ctp="'+id+'" style="position:relative"><input type="hidden" id="'+id+'" value="'+esc(cc||"")+'"><input type="text" id="'+id+'_q" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+esc(ph||"Type to search the country…")+'" value="'+(cc?esc(flag(cc)+" "+ctName(cc)):"")+'"><div class="ctl" style="display:none;max-height:190px;overflow:auto;margin-top:6px;border:1px solid var(--bd);border-radius:12px;background:var(--card)"></div></div>'}
function ctBind(root){if(!root||!root.querySelectorAll)return;Array.prototype.forEach.call(root.querySelectorAll("[data-ctp]"),function(w){
  var id=w.getAttribute("data-ctp"),hid=w.querySelector("#"+id),q=w.querySelector("#"+id+"_q"),l=w.querySelector(".ctl");if(!hid||!q||!l)return;
  var lab=function(){return hid.value?flag(hid.value)+" "+ctName(hid.value):""};
  var paint=function(txt){var m=ctMatch(txt).slice(0,40);l.innerHTML=m.length?m.map(function(c){return '<button type="button" data-cc="'+c+'" style="display:block;width:100%;text-align:left;border:0;background:transparent;color:var(--tx);font:inherit;padding:10px 12px;cursor:pointer">'+flag(c)+' '+esc(ctName(c))+'</button>'}).join(""):'<div class="mut" style="padding:10px 12px">No country found</div>';l.style.display="block";
    Array.prototype.forEach.call(l.querySelectorAll("[data-cc]"),function(b){var go=function(e){if(e&&e.preventDefault)e.preventDefault();var c=b.getAttribute("data-cc");hid.value=c;q.value=lab();l.style.display="none"};b.onmousedown=go;b.onclick=go})};
  q.onfocus=function(){if(q.select)q.select();paint("")};
  q.oninput=function(){if(!q.value.trim())hid.value="";paint(q.value)};
  q.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();var m=ctMatch(q.value);if(q.value.trim()&&m.length){hid.value=m[0];q.value=lab();l.style.display="none"}}};
  q.onblur=function(){setTimeout(function(){l.style.display="none";q.value=lab()},180)}})}
function sheetWishAdd(){
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">✈️</span><div><div class="hd" style="font-size:17px">Want to visit</div></div></div><label style="margin-top:0">Country</label>'+ctPick("ww_c","")+'<button class="btn" data-x="sv">Add to wishlist</button>',function(o){
    o.querySelector('[data-x="sv"]').onclick=function(){var c=o.querySelector("#ww_c").value;if(!c){toast("Choose a country");return}var s=ieGet();s.wish=s.wish||[];if(s.wish.indexOf(c)<0)s.wish.push(c);ieSave();closeSheet();toast(flag(c)+" added ✅");render()}})}
function sheetWish(c){
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">'+flag(c)+'</span><div><div class="mut">Want to visit</div><div class="hd" style="font-size:17px">'+esc(ctName(c))+'</div></div></div><button class="btn" data-x="go" style="margin-top:0">✅ I have been there</button><div class="row" style="margin-top:8px"><button class="sm" data-x="dl">Remove from wishlist</button></div>',function(o){
    o.querySelector('[data-x="go"]').onclick=function(){sheetVisit("",c)};
    o.querySelector('[data-x="dl"]').onclick=function(){var s=ieGet();s.wish=(s.wish||[]).filter(function(x){return x!==c});ieSave();closeSheet();render()}})}
function thFor(id){if(thC[id])return thC[id];var a=arqAll().filter(function(x){return x.id===id})[0];return (a&&a.th)||""}
function thImg(id,sz){var t=thFor(id);return t&&String(t).indexOf("data:image/jpeg;base64,")===0?'<img src="'+esc(t)+'" alt="" style="width:100%;height:100%;object-fit:cover;display:block">':'<span style="font-size:'+Math.round(sz/2.5)+'px">📷</span>'}
function phTile(id,extra){return '<div style="position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:var(--bd)"><button type="button" data-ph="'+esc(id)+'" aria-label="Open photo" style="position:absolute;inset:0;width:100%;height:100%;border:0;padding:0;background:transparent;cursor:pointer;display:grid;place-items:center">'+thImg(id,64)+'</button>'+(extra||"")+'</div>'}
function imgScale(file,max,q){return new Promise(function(res,rej){var img=new Image(),u=URL.createObjectURL(file);img.onload=function(){var k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej(new Error("Couldn't read that image"))},"image/jpeg",q)};img.onerror=function(){URL.revokeObjectURL(u);rej(new Error("Couldn't read that image"))};img.src=u})}
function imgThumb(file){return new Promise(function(res,rej){var img=new Image(),u=URL.createObjectURL(file);img.onload=function(){var S=160,c=document.createElement("canvas");c.width=c.height=S;var m=Math.min(img.width,img.height),sx=(img.width-m)/2,sy=(img.height-m)/2;c.getContext("2d").drawImage(img,sx,sy,m,m,0,0,S,S);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",.7))};img.onerror=function(){URL.revokeObjectURL(u);rej(new Error("Couldn't read that image"))};img.src=u})}
function getPlc(id){return ieGet().plc.filter(function(x){return x.id===id})[0]}
function upPhoto(file,p){
  return Promise.all([imgScale(file,1600,.8),imgThumb(file)]).then(function(r){var blob=r[0],th=r[1];if(blob.size>6*1048576)throw new Error("File too large");
    return b64of(blob).then(function(b64){var CH=600000,n=Math.ceil(b64.length/CH)||1,ref=db.collection("arquivos").doc(),
      meta={nome:"Photo · "+p.n,tipo:"image/jpeg",tam:blob.size,n:n,cat:"foto",escopo:"priv",ver:[myEmail()],dono:myEmail(),donoPid:me||"",criado:Date.now(),trip:true,th:th};
      var i=0;function next(){if(i>=n)return Promise.resolve();var k=i++;return ref.collection("partes").doc(String(k).padStart(4,"0")).set({i:k,d:b64.slice(k*CH,(k+1)*CH)}).then(next)}
      return ref.set(meta).then(next).then(function(){thC[ref.id]=th;return ref.id}).catch(function(e){return cleanArq(ref).then(function(){throw e})})})})}
function pickPhotos(pid){var inp=document.createElement("input");inp.type="file";inp.accept="image/*";inp.multiple=true;inp.onchange=function(){var l=Array.prototype.slice.call(inp.files||[]);if(l.length)uploadPhotos(pid,l)};inp.click()}
function uploadPhotos(pid,l){
  var p=getPlc(pid);if(!p||!db||!user||phBusy)return;var room=20-(p.ph||[]).length;l=l.slice(0,Math.max(0,room));if(!l.length){toast("Up to 20 photos per place");return}
  phBusy=true;var i=0,fail=0;
  var next=function(){if(i>=l.length)return Promise.resolve();var f=l[i++];toast("Uploading "+i+" of "+l.length+"…");return upPhoto(f,p).then(function(aid){var q=getPlc(pid);if(q){q.ph=(q.ph||[]).concat([aid]);ieSave()}}).catch(function(){fail++}).then(next)};
  next().then(function(){phBusy=false;toast(fail?fail+" photo(s) failed":"Photos added ✅");render();if(document.querySelector(".sov"))sheetPlc(pid)})}
function delPhotos(ids){if(!db||!user)return Promise.resolve();return Promise.all(ids.map(function(a){return cleanArq(db.collection("arquivos").doc(a))}))}
function sheetPlc(id){
  var p=getPlc(id);if(!p)return;var ph=p.ph||[];
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">'+(p.c?flag(p.c):"📍")+'</span><div><div class="mut">'+(p.c?esc(ctName(p.c)):"Place")+(p.d?" · "+br(p.d):"")+'</div><div class="hd" style="font-size:17px">'+esc(p.n)+'</div></div></div>';
  if(p.nt)h+='<div class="card" style="padding:12px 14px"><div class="nt">'+esc(p.nt)+'</div></div>';
  h+=ph.length?'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">'+ph.map(function(a){return phTile(a,'<button type="button" data-pd="'+esc(a)+'" aria-label="Remove photo" style="position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;cursor:pointer;line-height:1;padding:0">✕</button>')}).join("")+'</div>':'<div class="mut" style="margin-bottom:12px">No photos yet.</div>';
  h+=(db&&user?'<button class="btn" data-x="up" style="margin-top:0">📷 Add photos</button>':'<div class="mut">Photos need a connection to Firebase.</div>')+'<div class="row" style="margin-top:8px"><button class="sm go" data-x="shr">📤 Share</button><button class="sm" data-x="ed">✏️ Edit</button><button class="sm" data-x="dl">Delete place</button></div>';
  openSheet(h,function(o){
    var q=function(s,f){Array.prototype.forEach.call(o.querySelectorAll(s),f)};
    q("[data-ph]",function(b){b.onclick=function(){openArq(b.getAttribute("data-ph"))}});
    q("[data-pd]",function(b){b.onclick=function(e){e.stopPropagation();var a=b.getAttribute("data-pd");if(!confirm("Remove this photo?"))return;delPhotos([a]).then(function(){var z=getPlc(id);if(z){z.ph=(z.ph||[]).filter(function(x){return x!==a});ieSave()}toast("Photo removed");render();sheetPlc(id)})}});
    var up=o.querySelector('[data-x="up"]');if(up)up.onclick=function(){pickPhotos(id)};
    o.querySelector('[data-x="ed"]').onclick=function(){sheetPlcForm(id)};o.querySelector('[data-x="shr"]').onclick=function(){sheetShare("p",id)};
    o.querySelector('[data-x="dl"]').onclick=function(){if(!confirm("Delete \""+p.n+"\" and its "+ph.length+(ph.length===1?" photo":" photos")+"?"))return;delPhotos(ph).then(function(){var s=ieGet();s.plc=s.plc.filter(function(x){return x.id!==id});ieSave();closeSheet();toast("Place deleted");render()})}})}
function sheetPlcForm(id){
  var p=id?getPlc(id):null;if(id&&!p)return;
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">📍</span><div><div class="hd" style="font-size:17px">'+(p?"Edit place":"New place")+'</div></div></div>';
  h+='<label style="margin-top:0">Name</label><input id="pl_n" maxlength="60" placeholder="e.g. Cliffs of Moher" value="'+esc(p?p.n:"")+'"><label>Country (optional)</label>'+ctPick("pl_c",p?p.c||"":"")+'<label>Date (optional)</label><input id="pl_d" type="date" value="'+esc(p?p.d||"":"")+'"><label>Note (optional)</label><textarea id="pl_t" rows="3" maxlength="300" style="width:100%">'+esc(p?p.nt||"":"")+'</textarea><button class="btn" data-x="sv">Save</button><div class="row" style="margin-top:8px"><button class="sm" data-x="cx">Cancel</button></div>';
  openSheet(h,function(o){
    var g=function(q){return o.querySelector(q)};
    g('[data-x="cx"]').onclick=function(){if(p)sheetPlc(p.id);else closeSheet()};
    g('[data-x="sv"]').onclick=function(){var n=g("#pl_n").value.trim().slice(0,60);if(!n){toast("Give the place a name");return}
      var d=g("#pl_d").value,s=ieGet(),u={n:n,c:g("#pl_c").value,d:/^\d{4}-\d{2}-\d{2}$/.test(d)?d:"",nt:g("#pl_t").value.trim().slice(0,300)},pid;
      if(p){Object.assign(p,u);pid=p.id}else{pid="pl"+Date.now();s.plc.push(Object.assign({id:pid,ph:[]},u))}
      ieSave();closeSheet();toast("Place saved ✅");render();sheetPlc(pid)}})}
function viewPlc(){
  var s=ieGet(),l=s.plc.slice().sort(function(a,b){return (b.d||"").localeCompare(a.d||"")}),np=0;l.forEach(function(p){np+=(p.ph||[]).length});
  var h='<div class="hero"><div class="mut">📍 Places and photos'+hq("plc")+'</div><div class="big2">'+l.length+(l.length===1?" place":" places")+'</div><div class="mut">'+np+(np===1?" photo":" photos")+' in your album</div></div>';
  h+='<div class="seg"><button data-pvw="list" class="'+(plcView==="list"?"on":"")+'">Places</button><button data-pvw="album" class="'+(plcView==="album"?"on":"")+'">📷 Album</button></div>';
  if(plcView==="album"){
    var all2=[];l.forEach(function(p){(p.ph||[]).forEach(function(a){all2.push({a:a,p:p})})});
    if(!all2.length)return h+'<div class="card empty">No photos yet. Open a place and tap Add photos.</div>';
    return h+'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'+all2.map(function(x){return phTile(x.a,'<small style="position:absolute;left:0;right:0;bottom:0;padding:14px 6px 4px;background:linear-gradient(transparent,rgba(0,0,0,.6));color:#fff;font-size:10.5px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;pointer-events:none">'+esc(x.p.n)+'</small>')}).join("")+'</div>'}
  h+='<button class="btn" data-padd="1" style="margin-top:0">＋ New place</button>';
  if(!l.length)return h+'<div class="card empty" style="margin-top:12px">No places yet. Add the tourist spots you visited or want to remember.</div>';
  return h+'<div class="lst" style="margin-top:12px">'+l.map(function(p){var ph=p.ph||[];return '<div class="rw clk" data-pl="'+esc(p.id)+'"><div class="rw-m"><span style="width:48px;height:48px;border-radius:12px;overflow:hidden;background:var(--bd);display:grid;place-items:center;flex:none">'+(ph.length?thImg(ph[0],48):'<span style="font-size:22px">📍</span>')+'</span><div class="rw-t"><div class="hd">'+esc(p.n)+'</div><div class="mut">'+(p.c?flag(p.c)+' '+esc(ctName(p.c)):'')+(p.d?(p.c?' · ':'')+br(p.d):'')+(ph.length?(p.c||p.d?' · ':'')+'📷 '+ph.length:'')+(!p.c&&!p.d&&!ph.length?'No details yet':'')+'</div></div><span class="chev">›</span></div></div>'}).join("")+'</div>'}
function stars(n){var o="";for(var i=1;i<=5;i++)o+=i<=n?"★":"☆";return o}
function viewFood(){
  var s=ieGet(),w=s.food.filter(function(f){return f.st!=="t"}),t=s.food.filter(function(f){return f.st==="t"}).sort(function(a,b){return (b.d||"").localeCompare(a.d||"")});
  var h='<div class="hero"><div class="mut">🍜 Food list'+hq("food")+'</div><div class="big2">'+w.length+' to try · '+t.length+' tried</div><div class="mut">Dishes from around the world you want to taste, and the ones you loved.</div></div>';
  h+='<div class="card"><input id="fd_n" maxlength="60" placeholder="Dish or food (e.g. Pastel de nata)"><div style="margin-top:8px">'+ctPick("fd_c","","🌍 Country (optional): type to search")+'</div><button class="btn" id="fd_add">＋ Add to my list</button></div>';
  h+='<div class="seg"><button data-fv="w" class="'+(foodView==="w"?"on":"")+'">Want to try ('+w.length+')</button><button data-fv="t" class="'+(foodView==="t"?"on":"")+'">Tried ('+t.length+')</button></div>';
  var l=foodView==="t"?t:w;
  if(!l.length)return h+'<div class="card empty">'+(foodView==="t"?"Nothing tried yet.":"Your list is empty. Add something above.")+'</div>';
  if(foodView==="w"&&l.length>1)h+='<div class="row" style="margin-bottom:8px"><button class="sm" data-fsur="1">🎲 Surprise me</button></div>';
  return h+'<div class="lst">'+l.map(function(f){var tr=f.st==="t";return '<div class="rw"><div class="rw-m"><span class="ci" style="--c:var(--ac2)">'+(f.c?flag(f.c):"🍽️")+'</span><div class="rw-t"><div class="hd">'+esc(f.n)+'</div><div class="mut">'+(tr?'<span style="color:var(--ac2)">'+stars(f.r||0)+'</span>'+(f.c?' · ':''):'')+(f.c?esc(ctName(f.c)):(tr?'':'Any country'))+(tr&&f.nt?' · '+esc(f.nt):'')+'</div></div>'+(tr?'<button class="sm" data-ft="'+esc(f.id)+'">Edit</button>':'<button class="sm go" data-ft="'+esc(f.id)+'">I tried it</button>')+'<button class="ib" data-fdx="'+esc(f.id)+'" aria-label="Remove">✕</button></div></div>'}).join("")+'</div>'}
function sheetFood(id){
  var s=ieGet(),f=s.food.filter(function(x){return x.id===id})[0];if(!f)return;var r=f.r||0;
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac2)">'+(f.c?flag(f.c):"🍽️")+'</span><div><div class="mut">'+(f.st==="t"?"Tried":"Want to try")+(f.c?" · "+esc(ctName(f.c)):"")+'</div><div class="hd" style="font-size:17px">'+esc(f.n)+'</div></div></div><label style="margin-top:0">How was it?</label><div class="chips" id="fs_r"></div><label>Note (optional)</label><textarea id="fs_n" rows="2" maxlength="120" style="width:100%" placeholder="Where, with whom, what you thought">'+esc(f.nt||"")+'</textarea><button class="btn" data-x="sv">'+(f.st==="t"?"Save":"✓ Mark as tried")+'</button><div class="row" style="margin-top:8px"><button class="sm go" data-x="shr">📤 Share</button>'+(f.st==="t"?'<button class="sm" data-x="bk">↺ Back to my list</button>':'')+'<button class="sm" data-x="cx">Cancel</button></div>';
  openSheet(h,function(o){
    var paint=function(){var b=o.querySelector("#fs_r");b.innerHTML=[1,2,3,4,5].map(function(i){return '<button type="button" class="chip'+(i<=r?" on":"")+'" data-sr="'+i+'">'+i+' ★</button>'}).join("");Array.prototype.forEach.call(b.querySelectorAll("[data-sr]"),function(x){x.onclick=function(){var v=+x.getAttribute("data-sr");r=r===v?0:v;paint()}})};paint();
    o.querySelector('[data-x="cx"]').onclick=closeSheet;o.querySelector('[data-x="shr"]').onclick=function(){sheetShare("f",id)};
    var bk=o.querySelector('[data-x="bk"]');if(bk)bk.onclick=function(){f.st="w";ieSave();closeSheet();render()};
    o.querySelector('[data-x="sv"]').onclick=function(){f.st="t";f.r=r;f.nt=o.querySelector("#fs_n").value.trim().slice(0,120);f.d=f.d||today();ieSave();closeSheet();toast("Saved ✅");foodView="t";render()}})}
var SHR_STY={green:["#0b6b43","#169b62","#1fb574"],night:["#0b1020","#1e293b","#3b4a6b"],sunset:["#ff883e","#e8590c","#c2255c"],ocean:["#0b4f6c","#1864ab","#15aabf"]},
EMF='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif',FNT='Inter,system-ui,-apple-system,"Segoe UI",Roboto,'+EMF,emOkV=null,shrSt={fmt:"sq",sty:"",ph:0},shrFile=null,shrImg={},shrSeq=0,shrUrl="";
function emOk(){if(emOkV!==null)return emOkV;try{var c=document.createElement("canvas");c.width=c.height=40;var x=c.getContext("2d");x.font="32px "+EMF;x.textBaseline="top";x.fillText(flag("IE"),0,0);var d=x.getImageData(0,0,40,40).data,n=0;for(var i=0;i<d.length;i+=4)if(d[i+3]>60&&Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])>60)n++;emOkV=n>30}catch(e){emOkV=false}return emOkV}
function niceD(d,mo){if(!d)return "";var t=new Date(d+"T12:00:00");return isNaN(t)?br(d):t.toLocaleDateString("en-IE",mo?{month:"long",year:"numeric"}:{day:"numeric",month:"short",year:"numeric"})}
function cvRR(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
function cvFlag(x,c,cx,cy,sz){x.textAlign="center";x.textBaseline="middle";if(emOk()){x.font=sz+"px "+EMF;x.fillText(flag(c),cx,cy);return}var w=sz*1.12,h=sz*.78;x.fillStyle="rgba(255,255,255,.95)";cvRR(x,cx-w/2,cy-h/2,w,h,sz*.14);x.fill();x.fillStyle="#0b6b43";x.font="800 "+Math.round(sz*.44)+"px "+FNT;x.fillText(c,cx,cy+sz*.02)}
function cvFt(c){return emOk()?flag(c)+" ":""}
function cvFit(x,t,maxW,w,sz,min){t=String(t||"");x.font=w+" "+sz+"px "+FNT;while(sz>min&&x.measureText(t).width>maxW){sz-=4;x.font=w+" "+sz+"px "+FNT}if(x.measureText(t).width>maxW){while(t.length>1&&x.measureText(t+"…").width>maxW)t=t.slice(0,-1);t+="…"}return t}
function cvWrap(x,t,X,Y,maxW,lh,max){var w=String(t||"").split(/\s+/).filter(Boolean),line="",n=0;
  for(var i=0;i<w.length;i++){var tt=line?line+" "+w[i]:w[i];if(x.measureText(tt).width>maxW&&line){if(n===max-1){while(line.length>1&&x.measureText(line+"…").width>maxW)line=line.slice(0,-1);x.fillText(line+"…",X,Y);return Y+lh}x.fillText(line,X,Y);Y+=lh;n++;line=w[i]}else line=tt}
  if(line){x.fillText(line,X,Y);Y+=lh}return Y}
function cvBg(x,W,H,sty){var c=SHR_STY[sty]||SHR_STY.green,g=x.createLinearGradient(0,0,W*.7,H);g.addColorStop(0,c[0]);g.addColorStop(.6,c[1]);g.addColorStop(1,c[2]);x.fillStyle=g;x.fillRect(0,0,W,H);
  var r=x.createRadialGradient(W*.88,H*.08,0,W*.88,H*.08,W*.75);r.addColorStop(0,"rgba(255,255,255,.2)");r.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=r;x.fillRect(0,0,W,H);
  var r2=x.createRadialGradient(W*.05,H*.98,0,W*.05,H*.98,W*.6);r2.addColorStop(0,"rgba(0,0,0,.22)");r2.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=r2;x.fillRect(0,0,W,H)}
function cvBrand(x,W,H){var y=H-70;x.fillStyle="#169B62";x.fillRect(64,y-18,15,30);x.fillStyle="#fff";x.fillRect(79,y-18,15,30);x.fillStyle="#FF883E";x.fillRect(94,y-18,15,30);
  x.fillStyle="rgba(255,255,255,.92)";x.font="700 30px "+FNT;x.textAlign="left";x.textBaseline="middle";x.fillText("My Ireland",124,y-2)}
function cvLab(x,t,X,Y,al){x.fillStyle="rgba(255,255,255,.78)";x.font="700 30px "+FNT;x.textAlign=al||"left";x.textBaseline="alphabetic";try{x.letterSpacing="5px"}catch(e){}x.fillText(t.toUpperCase(),X,Y);try{x.letterSpacing="0px"}catch(e){}}
function cvMap(x,X,Y,W,vis,org){var H=W*146/360,k=W/360,P=function(lon,lat){return [X+(lon+180)*k,Y+(84-lat)*k]};
  x.fillStyle="rgba(255,255,255,.2)";LANDS.forEach(function(p){x.beginPath();p.forEach(function(q,i){var a=P(q[0],q[1]);if(i)x.lineTo(a[0],a[1]);else x.moveTo(a[0],a[1])});x.closePath();x.fill()});
  if(org&&ccPos(org.c)&&org.c!=="IE"){var a=ccPos(org.c),b=ccPos("IE"),p1=P(a[0],a[1]),p2=P(b[0],b[1]);x.save();x.strokeStyle="rgba(255,216,168,.95)";x.lineWidth=k*1.1;x.setLineDash([k*2.6,k*2]);x.beginPath();x.moveTo(p1[0],p1[1]);x.quadraticCurveTo((p1[0]+p2[0])/2,Math.max(Y+k*4,(p1[1]+p2[1])/2-Math.abs(p2[0]-p1[0])*.22-k*6),p2[0],p2[1]);x.stroke();x.restore()}
  vis.filter(ccPos).forEach(function(c){var q=ccPos(c),a=P(q[0],q[1]);x.fillStyle="rgba(255,136,62,.35)";x.beginPath();x.arc(a[0],a[1],k*5,0,7);x.fill();x.fillStyle="#ff883e";x.beginPath();x.arc(a[0],a[1],k*2.6,0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=k*.9;x.stroke()});
  if(org&&ccPos(org.c)){var o=ccPos(org.c),pp=P(o[0],o[1]);x.strokeStyle="#fff";x.lineWidth=k*1.2;x.beginPath();x.arc(pp[0],pp[1],k*3.6,0,7);x.stroke()}
  return H}
function cvCover(x,img,W,H){var sc=Math.max(W/img.width,H/img.height),w=img.width*sc,h=img.height*sc;x.drawImage(img,(W-w)/2,(H-h)/2,w,h)}
function blobImg(b){return new Promise(function(ok,no){var u=URL.createObjectURL(b),i=new Image();i.onload=function(){ok(i)};i.onerror=function(){URL.revokeObjectURL(u);no(new Error("bad image"))};i.src=u})}
function shrDraw(x,W,H,k,id,img){var st=H>W,P=72,cw=W-2*P,s=ieGet();
  if(k==="m"){var g=visGroups(),cs=Object.keys(g),n=cs.length,pc=Math.min(100,Math.round(n/195*100)),ci={};s.vis.forEach(function(v){(v.ci||[]).forEach(function(c){ci[c.toLowerCase()]=1})});var nc=Object.keys(ci).length;
    cvBg(x,W,H,shrSt.sty);var y=st?230:130;cvLab(x,"My travel map",P,y);y+=st?150:118;
    x.fillStyle="#fff";x.textAlign="left";x.fillText(cvFit(x,n+(n===1?" country":" countries"),cw,"800",st?150:124,60),P,y);
    y+=st?76:62;x.fillStyle="rgba(255,255,255,.85)";x.font="500 38px "+FNT;x.fillText(cvFit(x,pc+"% of the world · "+s.vis.length+(s.vis.length===1?" trip":" trips")+(nc?" · "+nc+(nc===1?" city":" cities"):""),cw,"500",38,26),P,y);
    y+=st?190:44;y+=cvMap(x,P-24,y,cw+48,cs,s.org)+(st?70:30);
    var fl=visSort(s.vis).map(function(v){return v.c}).filter(function(c,i,a){return a.indexOf(c)===i}),per=10,rows=st?3:1,fs=Math.floor(cw/per)-16,cnt=Math.min(fl.length,per*rows);
    for(var i=0;i<cnt;i++){var r=Math.floor(i/per),cI=i%per;cvFlag(x,fl[i],P+fs/2+8+cI*(cw/per),y+fs/2+r*(fs+22),fs)}
    if(fl.length>cnt){x.fillStyle="rgba(255,255,255,.8)";x.font="600 30px "+FNT;x.textAlign="right";x.textBaseline="alphabetic";x.fillText("+"+(fl.length-cnt)+" more",W-P,y+Math.ceil(cnt/per)*(fs+22)+30)}
    y+=Math.max(1,Math.ceil(cnt/per))*(fs+22)+(st?60:16);
    if(s.org){x.fillStyle="rgba(255,255,255,.92)";x.font="600 36px "+FNT;x.textAlign="left";x.textBaseline="alphabetic";x.fillText(cvFit(x,"🏠 From "+cvFt(s.org.c)+(s.org.ci?s.org.ci+", ":"")+ctName(s.org.c)+(s.org.c!=="IE"?"  →  "+cvFt("IE")+"Ireland":""),cw,"600",36,24),P,Math.min(y+20,H-150))}
    if(st){var ty=Math.max(y+110,1440),tw=(cw-40)/3;[[s.vis.length,s.vis.length===1?"trip":"trips"],[nc,nc===1?"city":"cities"],[pc+"%","of the world"]].forEach(function(q,i){var tx=P+i*(tw+20);x.fillStyle="rgba(255,255,255,.14)";cvRR(x,tx,ty,tw,200,30);x.fill();x.fillStyle="#fff";x.textAlign="center";x.textBaseline="alphabetic";x.font="800 80px "+FNT;x.fillText(String(q[0]),tx+tw/2,ty+110);x.fillStyle="rgba(255,255,255,.8)";x.font="600 30px "+FNT;x.fillText(q[1],tx+tw/2,ty+158)})}
    cvBrand(x,W,H);return}
  if(k==="c"){var l=visSort(s.vis.filter(function(v){return v.c===id})),fr={};s.vis.forEach(function(v){var d=v.d||"9999";if(!fr[v.c]||d<fr[v.c])fr[v.c]=d});
    var ord=Object.keys(fr).sort(function(a,b){return fr[a].localeCompare(fr[b])}),N=ord.indexOf(id)+1,cs2={};l.forEach(function(v){(v.ci||[]).forEach(function(c){cs2[c]=1})});
    cvBg(x,W,H,shrSt.sty);var fy=st?780:370,fz=st?400:280;cvLab(x,N?"Country #"+N+" of my journey":"Visited",W/2,st?230:120,"center");
    cvFlag(x,id,W/2,fy,fz);var y=fy+fz*.72+(st?40:10);x.fillStyle="#fff";x.textAlign="center";x.textBaseline="alphabetic";x.fillText(cvFit(x,ctName(id),cw,"800",st?110:92,48),W/2,y);
    y+=st?80:64;var cl=Object.keys(cs2);if(cl.length){x.fillStyle="rgba(255,255,255,.9)";x.font="500 40px "+FNT;y=cvWrap(x,cl.join(" · "),W/2,y,cw,54,2)+8}
    if(l.length){x.fillStyle="rgba(255,255,255,.8)";x.font="600 36px "+FNT;x.fillText(l.length>1?l.length+" visits · last in "+niceD(l[0].d,1):l[0].d?"📅 "+niceD(l[0].d,1):"",W/2,y+(st?20:8))}
    cvBrand(x,W,H);return}
  if(k==="p"){var pl=getPlc(id)||{n:"Place"};
    if(img){x.fillStyle="#000";x.fillRect(0,0,W,H);cvCover(x,img,W,H);var gr=x.createLinearGradient(0,H*.4,0,H);gr.addColorStop(0,"rgba(0,0,0,0)");gr.addColorStop(1,"rgba(0,0,0,.82)");x.fillStyle=gr;x.fillRect(0,H*.4,W,H*.6);var gt=x.createLinearGradient(0,0,0,H*.18);gt.addColorStop(0,"rgba(0,0,0,.35)");gt.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gt;x.fillRect(0,0,W,H*.18)}
    else{cvBg(x,W,H,shrSt.sty);x.textAlign="center";x.textBaseline="middle";x.font=(st?320:230)+"px "+EMF;x.fillText("📍",W/2,st?720:330)}
    var y=H-(st?470:(img?380:400));x.textAlign="left";x.textBaseline="alphabetic";x.fillStyle="rgba(255,255,255,.88)";x.font="600 36px "+FNT;
    var meta=(pl.c?cvFt(pl.c)+ctName(pl.c):"")+(pl.d?(pl.c?" · ":"")+niceD(pl.d):"");if(meta)x.fillText(cvFit(x,meta,cw,"600",36,24),P,y);y+=96;
    x.fillStyle="#fff";x.font="800 84px "+FNT;y=cvWrap(x,pl.n,P,y,cw,92,2);
    if(pl.nt){x.fillStyle="rgba(255,255,255,.85)";x.font="500 34px "+FNT;cvWrap(x,pl.nt,P,y+4,cw,46,2)}
    cvBrand(x,W,H);return}
  if(k==="f"){var f=s.food.filter(function(z){return z.id===id})[0]||{n:"Food"},tr=f.st==="t";
    cvBg(x,W,H,shrSt.sty);cvLab(x,tr?"I tried":"On my food list",W/2,st?230:120,"center");
    var ey=st?760:340,ez=st?320:220;x.textAlign="center";x.textBaseline="middle";x.font=ez+"px "+EMF;x.fillText("🍽️",W/2,ey);if(f.c)cvFlag(x,f.c,W/2+ez*.48,ey+ez*.36,Math.round(ez*.42));
    var y=ey+ez*.72+(st?50:28);x.fillStyle="#fff";x.textBaseline="alphabetic";x.font="800 92px "+FNT;y=cvWrap(x,f.n,W/2,y,cw,100,2);
    if(tr&&f.r){x.fillStyle="#ffd43b";x.font="700 70px "+FNT;x.fillText(stars(f.r),W/2,y+6);y+=84}
    var m2=(f.c?ctName(f.c):"")+(tr&&f.d?(f.c?" · ":"")+niceD(f.d):"");if(m2){x.fillStyle="rgba(255,255,255,.85)";x.font="600 36px "+FNT;x.fillText(cvFit(x,m2,cw,"600",36,24),W/2,y+8);y+=56}
    if(f.nt){x.fillStyle="rgba(255,255,255,.85)";x.font="italic 500 34px "+FNT;cvWrap(x,"“"+f.nt+"”",W/2,y+14,cw,46,2)}
    cvBrand(x,W,H)}}
function shrMake(k,id){var W=1080,H=shrSt.fmt==="st"?1920:1080,cv=document.createElement("canvas");cv.width=W;cv.height=H;
  var fo=document.fonts&&document.fonts.load?Promise.all([document.fonts.load("800 80px Inter"),document.fonts.load("600 36px Inter"),document.fonts.load("500 36px Inter")]).catch(function(){}):Promise.resolve(),im=Promise.resolve(null);
  if(k==="p"&&shrSt.sty==="photo"){var pl=getPlc(id),a=pl&&(pl.ph||[])[shrSt.ph];if(a)im=shrImg[a]?Promise.resolve(shrImg[a]):arqBlob(a).then(blobImg).then(function(i){shrImg[a]=i;return i}).catch(function(){return null})}
  return Promise.all([fo,im]).then(function(r){shrDraw(cv.getContext("2d"),W,H,k,id,r[1]);return cv})}
function shrCan(){try{return !!(navigator.canShare&&navigator.canShare({files:[new File(["x"],"a.jpg",{type:"image/jpeg"})]}))}catch(e){return false}}
function shrSave(){if(!shrFile)return;var u=URL.createObjectURL(shrFile),a=document.createElement("a");a.href=u;a.download=shrFile.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000);toast("Image saved ✅")}
function shrGo(){if(!shrFile)return;if(!shrCan()){shrSave();return}navigator.share({files:[shrFile]}).catch(function(e){if(e&&e.name!=="AbortError")shrSave()})}
function sheetShare(k,id){shrSt={fmt:"sq",sty:"",ph:0};if(shrUrl){URL.revokeObjectURL(shrUrl);shrUrl=""}shrPaint(k,id)}
function shrPaint(k,id){var pl=k==="p"?getPlc(id):null,phs=pl?(pl.ph||[]):[];if(shrSt.ph>=phs.length)shrSt.ph=0;
  var stys=(phs.length?[["photo","📷 Photo"]]:[]).concat([["green","🟢 Green"],["night","🌙 Night"],["sunset","🌅 Sunset"],["ocean","🌊 Ocean"]]);if(!shrSt.sty)shrSt.sty=phs.length?"photo":k==="f"?"sunset":"green";
  var ttl=k==="m"?"My travel map":k==="c"?cvFt(id)+ctName(id):k==="p"?(pl?pl.n:"Place"):((ieGet().food.filter(function(z){return z.id===id})[0]||{}).n||"Food"),can=shrCan();
  var h='<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">📤</span><div><div class="mut">Share a picture</div><div class="hd" style="font-size:17px">'+esc(ttl)+'</div></div></div>'
   +'<div class="shrpv '+shrSt.fmt+'"><img id="shr_i" alt="Preview of the picture"'+(shrUrl?' src="'+shrUrl+'"':'')+'><div class="mut" id="shr_w">Creating…</div></div>'
   +'<div class="seg" style="margin-top:12px"><button data-sf="sq" class="'+(shrSt.fmt==="sq"?"on":"")+'">⬛ Post</button><button data-sf="st" class="'+(shrSt.fmt==="st"?"on":"")+'">📱 Story</button></div>'
   +'<div class="chips" style="margin-top:2px">'+stys.map(function(o){return '<button type="button" class="chip'+(shrSt.sty===o[0]?" on":"")+'" data-ss="'+o[0]+'">'+o[1]+'</button>'}).join("")+'</div>'
   +(phs.length>1&&shrSt.sty==="photo"?'<label>Photo</label><div class="shrph">'+phs.map(function(a,i){return '<button type="button" data-sp="'+i+'" class="'+(i===shrSt.ph?"on":"")+'" aria-label="Photo '+(i+1)+'">'+thImg(a,48)+'</button>'}).join("")+'</div>':'')
   +'<button class="btn" data-x="go" disabled>'+(can?"📤 Share to…":"⬇️ Save image")+'</button><div class="row" style="margin-top:8px">'+(can?'<button class="sm" data-x="dw">⬇️ Save image</button>':'')+'<button class="sm" data-x="cx">Close</button></div>';
  openSheet(h,function(o){var g=function(q){return o.querySelector(q)},seq=++shrSeq;shrFile=null;
    Array.prototype.forEach.call(o.querySelectorAll("[data-sf]"),function(b){b.onclick=function(){shrSt.fmt=b.getAttribute("data-sf");shrPaint(k,id)}});
    Array.prototype.forEach.call(o.querySelectorAll("[data-ss]"),function(b){b.onclick=function(){shrSt.sty=b.getAttribute("data-ss");shrPaint(k,id)}});
    Array.prototype.forEach.call(o.querySelectorAll("[data-sp]"),function(b){b.onclick=function(){shrSt.ph=+b.getAttribute("data-sp");shrPaint(k,id)}});
    g('[data-x="cx"]').onclick=closeSheet;g('[data-x="go"]').onclick=shrGo;var dw=g('[data-x="dw"]');if(dw)dw.onclick=shrSave;
    shrMake(k,id).then(function(cv){if(seq!==shrSeq)return;cv.toBlob(function(b){if(seq!==shrSeq||!b)return;var nm="my-ireland-"+({m:"map",c:"country",p:"place",f:"food"})[k]+"-"+Date.now()+".jpg";
      try{shrFile=new File([b],nm,{type:"image/jpeg"})}catch(e){b.name=nm;shrFile=b}
      if(shrUrl)URL.revokeObjectURL(shrUrl);shrUrl=URL.createObjectURL(b);var im=g("#shr_i"),w=g("#shr_w");if(im)im.src=shrUrl;if(w)w.style.display="none";var bt=g('[data-x="go"]');if(bt)bt.disabled=false},"image/jpeg",.92)}).catch(function(){var w=g("#shr_w");if(w)w.textContent="Couldn't create the picture"})})}
function sheetSurprise(){
  var w=ieGet().food.filter(function(f){return f.st!=="t"});if(!w.length)return;var f=w[Math.floor(Math.random()*w.length)];
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac2)">🎲</span><div><div class="mut">Today you should try</div><div class="hd" style="font-size:19px">'+(f.c?flag(f.c)+' ':'')+esc(f.n)+'</div>'+(f.c?'<div class="mut">'+esc(ctName(f.c))+'</div>':'')+'</div></div><button class="btn" data-x="ok" style="margin-top:0">I tried it ✓</button><div class="row" style="margin-top:8px"><button class="sm" data-x="ag">🎲 Another one</button><button class="sm" data-x="cx">Close</button></div>',function(o){
    o.querySelector('[data-x="ok"]').onclick=function(){sheetFood(f.id)};o.querySelector('[data-x="ag"]').onclick=sheetSurprise;o.querySelector('[data-x="cx"]').onclick=closeSheet})}
function mAdd(k,n){var p=k.split("-"),d=new Date(+p[0],+p[1]-1+n,1);return d.getFullYear()+"-"+pad(d.getMonth()+1)}
function viewOv(){
  var s=ieGet(),sal=salTotal(),mk=today().slice(0,7),h='<div class="mut intro">Your salary minus your share of the expenses, month by month. Past months use what was really spent; future months use your recurring bills. Only you see this.</div>';
  if(!sal)return h+'<div class="card"><div class="mut">To see the overview, first fill in your monthly salary.</div><button class="btn" data-go="sal">Set my salary</button></div>';
  var sp={},vr={},bm={},first=mk,fl=fxAll(),pend=0,fut=0;
  items.forEach(function(x){if(!isC(x))return;var m=(x.data||"").slice(0,7);if(!m)return;var v=myShare(x);if(v>0)(bm[m]=bm[m]||[]).push(x);sp[m]=(sp[m]||0)+v;if(!x.fixa)vr[m]=(vr[m]||0)+v;if(m<first)first=m});
  var lo=mAdd(mk,-12);if(first<lo)first=lo;
  fl.forEach(function(f){var v=Math.round(f.valor*fxShare(f));fut+=v;if(fixaSt(f).k!=="ok")pend+=v});
  var avg=0,an=0,k;for(k=mAdd(mk,-3);k<mk;k=mAdd(k,1)){if(k>=first){avg+=vr[k]||0;an++}}avg=an?Math.round(avg/an):0;
  var rows=[],end=mAdd(mk,12);
  for(k=first;k<=end;k=mAdd(k,1)){var o=sp[k]||0;if(k===mk){o+=pend;if(ovAvg)o+=Math.max(0,avg-(vr[k]||0))}else if(k>mk){o+=fut;if(ovAvg)o+=avg}rows.push({k:k,out:o,left:sal-o})}
  var fm=rows.filter(function(r){return r.k>=mk}),acc=0;fm.forEach(function(r){acc+=r.left;r.acc=acc});
  var red=fm.filter(function(r){return r.left<0}).length,avgL=Math.round(acc/fm.length);
  h+='<div class="card"><div class="kvs"><div><span>Salary per month</span><b>'+fmt(sal)+'</b></div><div><span>Your recurring bills per month</span><b>'+fmt(fut)+'</b></div><div><span>Average left per month</span><b class="'+(avgL<0?"neg":"pos")+'">'+(avgL<0?"−":"")+fmt(Math.abs(avgL))+'</b></div><div><span>Total until '+esc(mlabel(end))+'</span><b class="'+(acc<0?"neg":"pos")+'">'+(acc<0?"−":"")+fmt(Math.abs(acc))+'</b></div><div><span>Months in the red</span><b class="'+(red?"neg":"pos")+'">'+(red?red+" of "+fm.length:"none")+'</b></div></div><div class="chips" style="margin-top:10px"><button type="button" class="chip'+(ovAvg?" on":"")+'" data-ovavg="1">Include my usual everyday spending'+(avg?" ("+fmt(avg)+"/month)":"")+'</button></div></div>';
  var ln=function(c,t1,sub,v,attr){return '<div class="cr'+(attr?' clk':'')+'"'+(attr||'')+'><div class="top"><span class="l"><i class="dot" style="background:'+c+'"></i><span>'+t1+(sub?' <span class="mut">'+sub+'</span>':'')+'</span></span><b>'+fmt(v)+'</b></div></div>'};
  var det=function(r){var cur=r.k===mk,fu=r.k>mk,n=0,e='',vn=Math.max(0,avg-(vr[r.k]||0));
    (bm[r.k]||[]).slice().sort(function(a,b){return (a.data||"").localeCompare(b.data||"")}).forEach(function(x){var c=catOf(x.cat);e+=ln(c[3],esc(x.local||c[2]),br(x.data).slice(0,5)+' · '+esc(c[2]),myShare(x),' data-sc="'+esc(x.id)+'"');n++});
    if(cur||fu)fl.slice().sort(function(a,b){return (+a.dia||0)-(+b.dia||0)}).forEach(function(f){var v=Math.round(f.valor*fxShare(f));if(v<=0||(cur&&fixaSt(f).k==="ok"))return;var c=catOf(f.cat);e+=ln(c[3],esc(f.nome)+(f.priv?' 🔒':''),(cur?'bill still to come':'recurring bill')+' · the '+ord(+f.dia),v);n++});
    if(ovAvg&&(fu?avg>0:cur&&vn>0)){e+=ln('#9a9a8a','Usual everyday spending','average of the last 3 months',fu?avg:vn);n++}
    return '<div style="padding:4px 14px 14px"><div class="dh" style="margin-top:0">Income</div>'+ln('var(--ac)','Salary','',sal)+'<div class="dh">Expenses (your share)</div>'+(n?e:'<div class="mut">Nothing in this month.</div>')+'<div class="kvs" style="margin-top:12px"><div><span>Total income</span><b>'+fmt(sal)+'</b></div><div><span>Total expenses</span><b>'+fmt(r.out)+'</b></div><div><span>Left</span><b class="'+(r.left<0?"neg":"pos")+'">'+(r.left<0?"−":"")+fmt(Math.abs(r.left))+'</b></div></div></div>'};
  var row=function(r){var cur=r.k===mk,fu=r.k>mk,neg=r.left<0,op=!!ovOpen[r.k],pc=Math.min(100,Math.max(0,Math.round(r.out/sal*100)));
    return '<div class="rw"><div class="rw-m clk" data-ovm="'+r.k+'"><div class="rw-t"><div class="top"><span class="hd">'+esc(mlabel(r.k))+(cur?' <span class="tg">now</span>':'')+'</span><b class="'+(neg?"neg":"pos")+'">'+(neg?"−":"+")+fmt(Math.abs(r.left))+'</b></div><div class="mut">'+(fu?"Planned ":cur?"Spent + bills to come ":"Spent ")+fmt(r.out)+' of '+fmt(sal)+(r.acc!=null?' · accumulated '+(r.acc<0?"−":"+")+fmt(Math.abs(r.acc)):'')+'</div><div class="bar"><i style="width:0;background:'+(neg?"var(--bad,#c26f6f)":"var(--ac)")+'" data-bw="'+pc+'"></i></div></div><span class="chev">'+(op?"⌃":"›")+'</span></div>'+(op?det(r):'')+'</div>'};
  h+='<div class="dh">This month and coming</div><div class="lst">'+fm.map(row).join("")+'</div>';
  var past=rows.filter(function(r){return r.k<mk}).reverse();
  if(past.length)h+='<div class="dh">Past months</div><div class="lst">'+past.map(row).join("")+'</div>';
  return h+'<div class="mut" style="margin:10px 4px 0">Your current salary is used for every month. Future months only count your recurring bills, plus any expense already dated in the future.</div>'}
function pbKey(t){return String(t||"").trim().toLowerCase()}
function pbMap(){var m={};ieGet().pr.slice().sort(function(a,b){return (a.d||"").localeCompare(b.d||"")}).forEach(function(e){var k=pbKey(e.i),o=m[k]||(m[k]={n:e.n||e.i,st:{}});o.n=e.n||o.n;o.st[e.s]=e});return m}
function pbCheap(o){var b=null;for(var s in o.st)if(!b||o.st[s].p<b.p)b=o.st[s];return b}
function viewPreco(){
  var m=pbMap(),keys=Object.keys(m).sort(),sl=[],seen={};
  notas.forEach(function(n){if(n.lista&&!n.feito&&visNote(n)){var ck=n.chk||[];lines(n).forEach(function(l){if(ck.indexOf(l)<0&&!seen[pbKey(l)]){seen[pbKey(l)]=1;sl.push(l)}})}});
  var h='<div class="mut intro">Save the price of an item in each store. The app shows where it is cheapest and estimates your shopping list. Only you see this.</div>';
  if(sl.length){var est=0,known=0;
    h+='<div class="dh">On your shopping list</div><div class="lst">'+sl.map(function(l){var o=m[pbKey(l)],b=o&&pbCheap(o);if(b){est+=b.p;known++}return '<div class="rw"><div class="rw-m"><div class="rw-t"><div class="hd">'+esc(l)+'</div><div class="mut">'+(b?'Cheapest: '+esc(b.s):'No price saved yet')+'</div></div>'+(b?'<div class="amt">'+fmt(b.p)+'</div>':'')+'</div></div>'}).join("")+'</div>';
    if(known)h+='<div class="mut" style="margin:6px 4px 0">Estimate for '+known+(known===1?" item":" items")+' at the cheapest prices: <b>'+fmt(est)+'</b></div>'}
  var opts=sl.concat(keys.map(function(k){return m[k].n})).filter(function(x,i,a){return a.indexOf(x)===i}).map(function(x){return '<option value="'+esc(x)+'">'}).join("");
  var sts=topLocs().map(function(x){return '<option value="'+esc(x)+'">'}).join("");
  h+='<div class="dh">Add a price</div><div class="card"><input id="pb_i" list="pb_il" placeholder="Item (e.g. Milk 1L)"><datalist id="pb_il">'+opts+'</datalist><div class="row" style="margin-top:8px"><input id="pb_s" list="pb_sl" placeholder="Store"><datalist id="pb_sl">'+sts+'</datalist><input id="pb_p" inputmode="decimal" placeholder="Price ('+esc(cfg.cur)+')"></div><button class="btn" id="pb_add">Save price</button></div>';
  if(keys.length)h+='<div class="dh">Saved prices</div><div class="lst">'+keys.map(function(k){var o=m[k],b=pbCheap(o),ss=Object.keys(o.st).sort(function(x,y){return o.st[x].p-o.st[y].p});return '<div class="rw"><div class="rw-m"><div class="rw-t"><div class="hd">'+esc(o.n)+'</div>'+ss.map(function(s2){var e=o.st[s2];return '<div class="mut">'+(e===b?'✅ ':'')+esc(s2)+' · <b>'+fmt(e.p)+'</b> · '+esc(br(e.d).slice(0,5))+' <button class="ib" data-pbr="'+esc(e.id)+'" aria-label="Remove price">✕</button></div>'}).join("")+'</div></div></div>'}).join("")+'</div>';
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'')}
function viewEnv(){
  var s=ieGet(),c=esc(cfg.cur),mk=today().slice(0,7),yk=today().slice(0,4),tm=0,ty=0,ta=0,tb=0;
  s.env.forEach(function(e){ta+=e.a;tb+=e.b;if((e.d||"").slice(0,7)===mk)tm+=e.a;if((e.d||"").slice(0,4)===yk)ty+=e.a});
  var h='<div class="mut intro">Keep track of the money you send to Brazil: how much you sent, how much arrived and the rate you really got. Only you see this.</div>';
  h+='<div class="card"><div class="kvs"><div><span>Sent this month</span><b>'+fmt(tm)+'</b></div><div><span>Sent in '+yk+'</span><b>'+fmt(ty)+'</b></div>'+(ta?'<div><span>Average rate you got</span><b>R$ '+ieR(tb/ta)+' per '+c+'1</b></div>':'')+'</div></div>';
  if(s.fx)h+='<div class="mut" style="margin:-4px 4px 12px">Reference rate today: <b>R$ '+ieR(s.fx)+'</b> per '+c+'1'+(ta?' · your average: <b>R$ '+ieR(tb/ta)+'</b> ('+(tb/ta>=s.fx?"+":"")+(Math.round((tb/ta/s.fx-1)*1000)/10)+'% vs reference)':'')+'</div>';
  h+='<div class="dh">New transfer</div><div class="card"><div class="row"><div><label style="margin-top:0">Date</label><input id="en_d" type="date" value="'+today()+'"></div><div><label style="margin-top:0">Sent ('+c+')</label><input id="en_a" inputmode="decimal" placeholder="0.00"></div></div><div class="row"><div><label>Received (R$)</label><input id="en_b" inputmode="decimal" placeholder="0.00"></div><div><label>Fee ('+c+', optional)</label><input id="en_f" inputmode="decimal" placeholder="0.00"></div></div><button class="btn" id="en_add">Save</button></div>';
  if(s.env.length)h+='<div class="dh">Transfers</div><div class="lst">'+s.env.slice().sort(function(a,b){return (b.d||"").localeCompare(a.d||"")}).map(function(e){var r=e.b/e.a,df=s.fx?Math.round((r/s.fx-1)*1000)/10:null;return '<div class="rw"><div class="rw-m"><div class="rw-t"><div class="hd">'+fmt(e.a)+' → R$ '+ieR(e.b/100)+'</div><div class="mut">'+br(e.d)+' · R$ '+ieR(r)+' per '+c+'1'+(df!==null?' ('+(df>=0?"+":"")+df+'% vs reference)':'')+(e.f?' · fee '+fmt(e.f):'')+'</div></div><button class="sm" data-envr="'+esc(e.id)+'">Remove</button></div></div>'}).join("")+'</div>';
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'')}
function viewCobr(){
  var st=settle(balances(itemsAll)),g=me?gkey(me):"",old={};
  itemsAll.filter(isC).forEach(function(x){expSt(x).forEach(function(o){if(o.rem>1){var k=o.s.de+"|"+o.s.para;if(!old[k]||(x.data||"")<old[k])old[k]=x.data||""}})});
  var row=function(s,rem){var since=old[s.de+"|"+s.para]||"",dd=since?-daysTo(since):0;return '<div class="rw"><div class="rw-m act"><div class="rw-t"><div class="hd">'+esc(gname(s.de))+' → '+esc(gname(s.para))+'</div><div class="mut">'+(since?'Since '+br(since)+' · '+dd+(dd===1?" day":" days"):'Pending')+'</div></div><div class="amt">'+fmt(s.valor)+'</div>'+(rem?'<button class="sm go" data-rm="'+esc(gfirst(s.de))+','+esc(gfirst(s.para))+','+s.valor+','+esc(since)+'">Remind</button>':'')+'</div></div>'};
  var toMe=st.filter(function(s){return !g||s.para===g}),iOwe=g?st.filter(function(s){return s.de===g}):[];
  var h='<div class="mut intro">Who still owes you money, and since when. Tap Remind to send a friendly message on WhatsApp.</div>';
  if(!toMe.length&&!iOwe.length)return h+'<div class="card"><span class="badge">All square</span> <span class="mut">Nobody owes anything.</span></div>';
  if(toMe.length)h+='<div class="dh">'+(g?"Owed to you":"Pending")+'</div><div class="lst">'+toMe.map(function(s){return row(s,true)}).join("")+'</div>';
  if(iOwe.length)h+='<div class="dh">You owe</div><div class="lst">'+iOwe.map(function(s){return row(s,false)}).join("")+'</div>';
  return h}
function viewBkp(){
  return '<div class="mut intro">Download a copy of everything in your house: expenses, notices, events, bills and your private data. Keep the file somewhere safe: it contains your salary and other private information.</div><div class="card"><button class="btn" id="bk_dl" style="margin-top:0">⬇️ Download backup</button></div><div class="dh">Restore</div><div class="card"><div class="mut">Restores only your <b>private data</b> from a backup file: salary, savings goal, prices, transfers, documents and checklist. Expenses and notices of the house are not changed.</div><input type="file" id="bk_f" accept=".json,application/json" style="margin-top:10px"></div>'+(msg?'<div class="warn">'+esc(msg)+'</div>':'')}
function exportBackup(){
  var o={app:"My Ireland",versao:(typeof APP_VERSION==="undefined"?"":APP_VERSION),quando:new Date().toISOString(),config:cfg,despesas:itemsAll,avisos:notas,eventos:evs,fixas:fixas,cardapio:cardapio,privado:ieGet()};
  var blob=new Blob([JSON.stringify(o)],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=u;a.download="my-ireland-backup-"+today()+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast("Backup downloaded ✅")}
function importBackup(f){
  if(f.size>8*1048576){msg="That file is too large.";render();return}
  var r=new FileReader();r.onload=function(){var j;try{j=JSON.parse(String(r.result))}catch(e){j=null}
    var p=j&&j.app==="My Ireland"&&j.privado;if(!p||typeof p!=="object"){msg="This is not a valid My Ireland backup.";render();return}
    if(!confirm("Replace your private data (salary, goal, prices, transfers, documents, checklist) with the backup?"))return;
    var s=ieGet();s.chk=(p.chk&&typeof p.chk==="object"&&!Array.isArray(p.chk))?p.chk:{};s.docs=Array.isArray(p.docs)?p.docs.slice(0,200):[];s.pr=Array.isArray(p.pr)?p.pr.slice(-500):[];s.env=Array.isArray(p.env)?p.env.slice(-500):[];s.pfx=Array.isArray(p.pfx)?p.pfx.slice(0,100):[];s.vis=Array.isArray(p.vis)?p.vis.slice(0,500):[];s.plc=Array.isArray(p.plc)?p.plc.slice(0,300):[];s.food=Array.isArray(p.food)?p.food.slice(0,500):[];s.wish=Array.isArray(p.wish)?p.wish.slice(0,200):[];s.trp=Array.isArray(p.trp)?p.trp.slice(0,200):[];s.org=p.org&&typeof p.org==="object"&&/^[A-Z]{2}$/.test(String(p.org.c||""))?{c:p.org.c,ci:String(p.org.ci||"").slice(0,40)}:null;s.fx=+p.fx||0;s.fxd=String(p.fxd||"");s.sal=+p.sal||0;s.meta=+p.meta||0;
    ieSave();msg="";toast("Private data restored ✅");render()};
  r.readAsText(f)}
var sdraft=[],sopen=false,cmpA="",cmpB="",vgOpen={};
function vgNames(){var o={};itemsAll.forEach(function(x){if(x.viag&&visX(x))o[x.viag]=1});ieGet().trp.forEach(function(t){o[t.n]=1});return Object.keys(o).sort()}
function spPeople(){return cfg.pessoas.filter(function(p){return p.ativo!==false&&(!parts||parts.indexOf(p.id)>-1)})}
function splitHtml(){if(!sopen)return "";var ppl=spPeople();
  var h='<div class="card" style="margin-top:8px"><div class="mut" style="margin-bottom:8px">List the items only some people used. What is not listed is split with the normal shares.</div>';
  sdraft.forEach(function(r,i){h+='<div class="pbox" style="margin-bottom:8px"><div class="cmp"><input data-spn="'+i+'" maxlength="40" placeholder="Item" value="'+esc(r.n)+'"><input data-spv="'+i+'" class="mini" inputmode="decimal" placeholder="0.00" value="'+esc(r.v)+'"><button type="button" class="sm ghost" data-spx="'+i+'" aria-label="Remove item">✕</button></div><div class="chips" style="margin-top:6px">'+ppl.map(function(p){return '<button type="button" class="chip'+(r.p.indexOf(p.id)>-1?" on":"")+'" data-spp="'+i+'|'+esc(p.id)+'">'+esc(p.nome)+'</button>'}).join("")+'</div></div>'});
  return h+'<button type="button" class="sm" id="sp_add">＋ Add item</button><div class="mut" id="sp_sum" style="margin-top:8px"></div></div>'}
function sumSplit(){var el=$("sp_sum");if(!el)return;var t=0;sdraft.forEach(function(r){t+=toCents(r.v)});var v=$("f_v")?toCents($("f_v").value):0;el.textContent=t?"Items: "+fmt(t)+(v>0?" · rest "+fmt(Math.max(0,v-t))+" split normally"+(t>v?" ⚠️ more than the total":""):""):""}
function paintSplit(cb){var b=$("sp_box");if(!b)return;b.innerHTML=splitHtml();if(!sopen)return;
  var q2=function(s,f){Array.prototype.forEach.call(b.querySelectorAll(s),f)};
  q2("[data-spn]",function(i){i.oninput=function(){sdraft[+i.getAttribute("data-spn")].n=i.value}});
  q2("[data-spv]",function(i){i.oninput=function(){sdraft[+i.getAttribute("data-spv")].v=i.value;sumSplit();cb()}});
  q2("[data-spx]",function(x){x.onclick=function(){sdraft.splice(+x.getAttribute("data-spx"),1);paintSplit(cb);cb()}});
  q2("[data-spp]",function(x){x.onclick=function(){var p=x.getAttribute("data-spp").split("|"),r=sdraft[+p[0]],k=r.p.indexOf(p[1]);if(k>-1)r.p.splice(k,1);else r.p.push(p[1]);paintSplit(cb);cb()}});
  var a=$("sp_add");if(a)a.onclick=function(){sdraft.push({n:"",v:"",p:[]});paintSplit(cb)};sumSplit()}
function itemSplit(val){var ppl=spPeople().map(function(p){return p.id}),rows=[],by={},sum=0;
  sdraft.forEach(function(r){var v=toCents(r.v);if(v<=0)return;var ps=r.p.filter(function(id){return ppl.indexOf(id)>-1});if(!ps.length)ps=ppl.slice();rows.push({n:String(r.n||"").trim().slice(0,40),v:v,p:ps});sum+=v;ps.forEach(function(id){by[id]=(by[id]||0)+v/ps.length})});
  if(!rows.length)return null;if(sum>val)return{err:"The items add up to more than the total."};
  var base=snapDiv(),div={},id;for(id in base)by[id]=(by[id]||0)+(val-sum)*base[id];
  for(id in by)div[id]=by[id]/val;return{div:div,rows:rows}}
function gastCharts(by){
  var p=today().split("-"),mk=[],vals=[],mx=1,i;
  for(i=11;i>=0;i--){var d0=new Date(+p[0],+p[1]-1-i,1);mk.push(d0.getFullYear()+"-"+pad(d0.getMonth()+1))}
  mk.forEach(function(k){var v=by[k]?by[k].t:0;vals.push(v);if(v>mx)mx=v});
  var W=300,H=116,pl=14,pt=16,pb=18,n=mk.length,xs=function(j){return pl+j*(W-2*pl)/(n-1)},ys=function(v){return pt+(H-pt-pb)*(1-v/mx)};
  var pts=vals.map(function(v,j){return xs(j).toFixed(1)+","+ys(v).toFixed(1)}).join(" ");
  var svg='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto" role="img" aria-label="Spending in the last 12 months"><polyline points="'+pts+'" style="fill:none;stroke:var(--ac);stroke-width:2.5" stroke-linejoin="round" stroke-linecap="round"/>'+vals.map(function(v,j){var last=j===n-1;return '<circle cx="'+xs(j).toFixed(1)+'" cy="'+ys(v).toFixed(1)+'" r="'+(last?4:2.5)+'" style="fill:'+(last?"var(--ac2)":"var(--ac)")+'"/>'+(v&&(last||v===mx)?'<text x="'+xs(j).toFixed(1)+'" y="'+(ys(v)-7).toFixed(1)+'" text-anchor="'+(last?"end":"middle")+'" font-size="9" style="fill:var(--tx)">'+Math.round(v/100)+'</text>':'')+'<text x="'+xs(j).toFixed(1)+'" y="'+(H-4)+'" text-anchor="middle" font-size="7" style="fill:var(--mut)">'+new Date(+mk[j].slice(0,4),+mk[j].slice(5)-1,1).toLocaleDateString("en-IE",{month:"short"})+'</text>'}).join("")+'</svg>';
  var h='<div class="dh">Last 12 months</div><div class="card">'+svg+'</div>';
  var cs={},tot=0;mk.forEach(function(k){if(by[k])for(var c in by[k].cat){cs[c]=(cs[c]||0)+by[k].cat[c];tot+=by[k].cat[c]}});
  if(tot>0){var ks=Object.keys(cs).sort(function(a,b){return cs[b]-cs[a]}),acc=0,stops=ks.map(function(k){var s0=acc;acc+=cs[k]/tot*100;return catOf(k)[3]+" "+s0.toFixed(2)+"% "+acc.toFixed(2)+"%"}).join(",");
    h+='<div class="dh">By category · 12 months</div><div class="card"><div style="display:flex;gap:16px;align-items:center"><div style="position:relative;width:116px;height:116px;flex:none;border-radius:50%;background:conic-gradient('+stops+')"><div style="position:absolute;inset:24px;border-radius:50%;background:var(--card);display:grid;place-items:center;font-size:11px;font-weight:700;text-align:center">'+esc(cfg.cur)+Math.round(tot/100).toLocaleString("en-IE")+'</div></div><div style="flex:1;min-width:0">'+ks.slice(0,6).map(function(k){var c=catOf(k);return '<div class="cr"><div class="top"><span class="l"><i class="dot" style="background:'+c[3]+'"></i><span>'+esc(c[2])+'</span></span><b>'+Math.round(cs[k]/tot*100)+'%</b></div></div>'}).join("")+'</div></div></div>'}
  return h}
function catMonths(){var m={};items.forEach(function(x){if(!isC(x))return;var k=(x.data||"").slice(0,7);if(!k)return;var o=m[k]||(m[k]={t:0,c:{}});o.t+=x.valor;var c=x.cat||"outros";o.c[c]=(o.c[c]||0)+x.valor});return m}
function viewCmp(){
  var m=catMonths(),mk=today().slice(0,7),keys=Object.keys(m);if(keys.indexOf(mk)<0)keys.push(mk);keys.sort().reverse();
  if(keys.length<2)return '<div class="card empty">You need expenses in at least two months to compare.</div>';
  if(!cmpA||keys.indexOf(cmpA)<0)cmpA=keys[0];if(!cmpB||keys.indexOf(cmpB)<0)cmpB=keys[1];
  var a=m[cmpA]||{t:0,c:{}},b=m[cmpB]||{t:0,c:{}},cs={};Object.keys(a.c).concat(Object.keys(b.c)).forEach(function(k){cs[k]=1});
  var rows=Object.keys(cs).map(function(k){return{k:k,a:a.c[k]||0,b:b.c[k]||0}}).sort(function(x,y){return Math.abs(y.a-y.b)-Math.abs(x.a-x.b)});
  var opt=function(sel){return keys.map(function(k){return '<option value="'+k+'"'+(k===sel?" selected":"")+'>'+esc(mlabel(k))+'</option>'}).join("")};
  var dl=function(x,y){var d=x-y;if(Math.abs(d)<1)return '<span class="mut">same</span>';var pc=y>0?" ("+(d>0?"+":"−")+Math.round(Math.abs(d)/y*100)+"%)":"";return '<span class="'+(d>0?"neg":"pos")+'">'+(d>0?"+":"−")+fmt(Math.abs(d))+pc+'</span>'};
  var h='<div class="mut intro">Choose two months to see which categories went up or down.</div><div class="card"><div class="row"><div><label style="margin-top:0">Month</label><select id="cm_a">'+opt(cmpA)+'</select></div><div><label style="margin-top:0">Compared with</label><select id="cm_b">'+opt(cmpB)+'</select></div></div><div class="kvs" style="margin-top:10px"><div><span>'+esc(mlabel(cmpA))+'</span><b>'+fmt(a.t)+'</b></div><div><span>'+esc(mlabel(cmpB))+'</span><b>'+fmt(b.t)+'</b></div><div><span>Difference</span><b>'+dl(a.t,b.t)+'</b></div></div></div>';
  if(!rows.length)return h+'<div class="card empty">No expenses in these months.</div>';
  return h+'<div class="dh">By category</div><div class="lst">'+rows.map(function(r){return '<div class="rw"><div class="rw-m">'+ci(catOf(r.k))+'<div class="rw-t"><div class="hd">'+esc(catOf(r.k)[2])+'</div><div class="mut">'+fmt(r.a)+' vs '+fmt(r.b)+'</div></div><div class="amt" style="text-align:right">'+dl(r.a,r.b)+'</div></div></div>'}).join("")+'</div>'}
function viewViag(){
  var g={},mx=function(l){return l.reduce(function(t,x){return (x.data||"")>t?x.data:t},"")};
  items.forEach(function(x){if(x.viag&&isC(x))(g[x.viag]=g[x.viag]||[]).push(x)});
  var ks=Object.keys(g).sort(function(a,b){return mx(g[b]).localeCompare(mx(g[a]))});
  var h='<div class="mut intro">Group the expenses of a trip or event. When you add an expense, fill in "Trip or event". Here you see the total and who owes whom just for that group.</div>';
  if(!ks.length)return h+'<div class="card empty">No trips or events yet.</div>';
  return h+'<div class="lst">'+ks.map(function(k){var l=g[k],tot=l.reduce(function(t,x){return t+x.valor},0),ds=l.map(function(x){return x.data||""}).sort(),op=!!vgOpen[k];
    var r='<div class="rw"><button class="mrow" data-vg="'+esc(k)+'" style="width:100%"><span class="mi-i">🧳</span><span class="mi-t"><b>'+esc(k)+'</b><small>'+l.length+(l.length===1?" expense":" expenses")+' · '+br(ds[0]).slice(0,5)+(ds[ds.length-1]!==ds[0]?' – '+br(ds[ds.length-1]).slice(0,5):'')+'</small></span><b>'+fmt(tot)+'</b><span class="chev">'+(op?"⌃":"›")+'</span></button>';
    if(op){var st=settle(balances(l));r+='<div style="padding:4px 14px 14px"><div class="dh" style="margin-top:0">To settle in this group</div>'+(st.length?st.map(function(s){return '<div class="cr"><div class="top"><span>'+esc(gname(s.de))+' → <b>'+esc(gname(s.para))+'</b></span><b>'+fmt(s.valor)+'</b></div></div>'}).join("")+'<div class="mut">Counted only with the expenses of this group.</div>':'<div class="mut">All square.</div>')+'<div class="dh">Expenses</div><div class="lst">'+l.slice().sort(function(a,b){return (b.data||"").localeCompare(a.data||"")}).map(function(x){return gRow(x,true)}).join("")+'</div></div>'}
    return r+'</div>'}).join("")+'</div>'}
var TRANS=[["🗺️","Transport for Ireland","Journey planner and real-time information for all public transport","https://www.transportforireland.ie/"],["🚌","Dublin Bus","Routes, timetables and fares","https://www.dublinbus.ie/"],["🚊","Luas","Tram times, stops and fares","https://luas.ie/"],["🚆","Irish Rail (DART and trains)","Timetables, tickets and service updates","https://www.irishrail.ie/"],["💳","Leap Card","Top up, check your balance and find where to buy","https://www.leapcard.ie/"]];
function viewTrans(){
  return '<div class="mut intro">Official websites for getting around Dublin. They open in your browser. Tip: the free TFI Go app also shows real-time arrival times.</div><div class="lst">'+TRANS.map(function(t){return '<button class="mrow" data-ext="'+esc(t[3])+'"><span class="mi-i">'+t[0]+'</span><span class="mi-t"><b>'+esc(t[1])+'</b><small>'+esc(t[2])+'</small></span><span class="chev">›</span></button>'}).join("")+'</div>'}
function acHtml(o){if(!o.ac.length)return "";var g=me?gkey(me):"",pd=0,rc=0;o.ac.forEach(function(a){if(g&&gkey(norm(a.de))===g)pd+=a.valor;if(g&&gkey(norm(a.para))===g)rc+=a.valor});
  return '<div class="dh">Settlements</div>'+(g?'<div class="kvs" style="margin-bottom:8px"><div><span>You received</span><b class="pos">'+fmt(rc)+'</b></div><div><span>You paid</span><b>'+fmt(pd)+'</b></div></div>':'')+o.ac.slice().sort(function(a,b){return (b.data||"").localeCompare(a.data||"")}).map(function(a){return '<div class="cr"><div class="top"><span class="l"><span>'+esc(gname(gkey(norm(a.de))))+' → '+esc(gname(gkey(norm(a.para))))+' <span class="mut">'+br(a.data).slice(0,5)+'</span></span></span><b>'+fmt(a.valor)+'</b></div></div>'}).join("")}
function viewGastos(){
  var by={};items.forEach(function(x){var m=x.tipo==="acerto"&&x.mes&&x.mes!=="todos"?x.mes:(x.data||"").slice(0,7);if(!m)return;var o=by[m]||(by[m]={t:0,n:0,mine:0,cat:{},pay:{},ac:[]});if(!isC(x)){o.ac.push(x);return}o.t+=x.valor;o.n++;o.mine+=myShare(x);var c=x.cat||"outros";o.cat[c]=(o.cat[c]||0)+x.valor;var pg=paysG(x);for(var k in pg)o.pay[k]=(o.pay[k]||0)+pg[k]});
  var ms=Object.keys(by).sort().reverse();
  if(!ms.length)return '<div class="card empty">No expenses yet. Your monthly history will appear here.</div>';
  var tot=0,mx=1,best=ms[0];ms.forEach(function(m){tot+=by[m].t;if(by[m].t>mx){mx=by[m].t;best=m}});
  var h='<div class="mut intro">Tap a month to see the details.</div><div class="row" style="margin-bottom:8px"><button class="sm" id="hg_csv">⬇️ Export to Excel (CSV)</button></div><div class="card"><div class="kvs"><div><span>Total in '+ms.length+(ms.length===1?" month":" months")+'</span><b>'+fmt(tot)+brl(tot)+'</b></div><div><span>Monthly average</span><b>'+fmt(Math.round(tot/ms.length))+brl(Math.round(tot/ms.length))+'</b></div><div><span>Highest month</span><b>'+esc(mlabel(best))+' · '+fmt(mx)+'</b></div></div></div>';
  h+=gastCharts(by);
  var l=ms.slice(0,hgN);
  h+='<div class="lst">'+l.map(function(m,i){var o=by[m],op=!!hgOpen[m],pv=by[ms[i+1]],dl="";
    if(pv&&pv.t>0){var d2=Math.round((o.t-pv.t)/pv.t*100);dl=(d2>=0?"▲ ":"▼ ")+Math.abs(d2)+"% vs previous month"}
    var r='<div class="rw"><button class="mrow" data-hg="'+m+'" style="width:100%"><span class="mi-t"><b>'+esc(mlabel(m))+'</b><small>'+o.n+(o.n===1?" expense":" expenses")+(dl?" · "+dl:"")+(o.ac.length?" · "+o.ac.length+(o.ac.length===1?" settlement":" settlements"):"")+'</small><div class="bar" style="margin-top:6px"><i style="width:'+Math.max(2,Math.round(o.t/mx*100))+'%;background:var(--ac)"></i></div></span><b style="text-align:right">'+fmt(o.t)+brl(o.t)+'</b><span class="chev">'+(op?"⌃":"›")+'</span></button>';
    if(op){var ck2=Object.keys(o.cat).sort(function(a,b){return o.cat[b]-o.cat[a]}),pk=Object.keys(o.pay).sort(function(a,b){return o.pay[b]-o.pay[a]});
      r+='<div style="padding:4px 14px 14px">'+(me?'<div class="kvs" style="margin-bottom:10px"><div><span>Your share</span><b>'+fmt(o.mine)+'</b></div></div>':'')+'<div class="dh" style="margin-top:0">By category</div>'+ck2.map(function(k){var c=catOf(k),pc=Math.round(o.cat[k]/o.t*100);return '<div class="cr"><div class="top"><span class="l"><i class="dot" style="background:'+c[3]+'"></i><span>'+esc(c[2])+' <span class="mut">'+pc+'%</span></span></span><b>'+fmt(o.cat[k])+'</b></div></div>'}).join("")+'<div class="dh">Who paid</div>'+pk.map(function(k){return '<div class="cr"><div class="top"><span class="l">'+avs(k)+'<span>'+esc(gname(k))+'</span></span><b>'+fmt(o.pay[k])+'</b></div></div>'}).join("")+acHtml(o)+'<div class="row" style="margin-top:12px"><button class="sm go" data-hgo="'+m+'">See all expenses of the month</button></div></div>'}
    return r+'</div>'}).join("")+'</div>';
  if(ms.length>l.length)h+='<button class="btn" data-hgm="1" style="margin-top:10px">Show older months ('+(ms.length-l.length)+')</button>';
  return h;
}
function viewMais(){
  var act=cfg.pessoas.filter(function(p){return p.ativo!==false}),due=fxAll().filter(function(f){var k=fixaSt(f).k;return k==="late"||k==="soon"}).length,ts=temaLer(),th=temaBuild(ts.id,ts.c);
  var it=function(go,ic,t,sb,bd){return '<button class="mrow" data-go="'+go+'"><span class="mi-i">'+ic+'</span><span class="mi-t"><b>'+t+'</b><small>'+sb+'</small></span>'+(bd?'<i class="bdg2">'+bd+'</i>':'')+'<span class="chev">›</span></button>'};
  var vote=user?pendProps().filter(function(x){return !(x.aprovacoes||{})[user.uid]}).length:0,hs=isShared()?"Shared · "+members.length+(members.length===1?" member":" members"):"Personal house";
  var grp=function(k,ic,t,sb,inner,b){var o=mOpen[k]===undefined?isDesk():!!mOpen[k];return '<div class="lst mgrp"><button type="button" class="mgh'+(o?' open':'')+'" data-mg="'+k+'" aria-expanded="'+o+'"><span class="mi-i">'+ic+'</span><span class="tt"><b>'+t+'</b><small>'+sb+'</small></span>'+(b?'<i class="bdg2">'+b+'</i>':'')+'<span class="chev">›</span></button>'+'<div class="tgb'+(o?' open':'')+'"'+(o?'':' inert')+'><div><div class="tgi">'+inner+'</div></div></div>'+'</div>'};
  return '<div class="msrch"><input id="m_q" type="search" autocomplete="off" placeholder="🔍 Search…" value="'+esc(mSrch)+'"></div><div class="card empty" id="m_qe" style="display:none">Nothing found.</div>'+(isAdm?'<div class="lst"><button class="mrow" data-adm="1"><span class="mi-i">🛠️</span><span class="mi-t"><b>Admin dashboard</b><small>Users, houses and messages</small></span><span class="chev">›</span></button></div>':'')
  +'<div class="mcols">'+grp("Money","💶","Money","Bills, overview, limits, history",it("fixas","🔁","Recurring bills","Rent, electricity, internet…",due||"")+it("ov","📈","Monthly overview","What is left each month, past and future","")+it("orc","🎯","Category limits","Warning when you get close","")+it("cobr","🔔","Who owes you","Send a friendly reminder","")+it("viag","🧳","Trips and events","Total and split for each trip","")+it("gast","📊","Spending history","Past months, summary and details","")+it("cmp","🔀","Compare months","See where spending went up or down",""),due||"")
  +grp("House","🏠","House","My house, people, files, history",it("casa","🏠","My house",hs,vote||"")+it("pessoas","👥","People and shares",esc(act.map(function(p){return p.nome}).join(", ")),"")+it("tarefas","🧹","Chores",(cfg.chores||[]).length?cfg.chores.length+(cfg.chores.length===1?" chore":" chores"):"Rotate tasks between housemates",chMine()||"")+it("arq","📁","Files","Household documents",arqAll().filter(function(a){return !a.trip}).length||"")+it("log","📜","History","Who changed what, and when","")+it("hist","🗑️","Bin","Deleted items you can restore",hist.length||""),vote||"")
  +grp("SettlinginIreland","☘️","Settling in Ireland","Salary, transport, documents, currency",ieMaisRows(it),ieAlerts()||"")
  +'<div class="lst msolo">'+it("travel","✈️","Travel",(ieGet().trp.length||ieGet().vis.length?ieGet().trp.length+" planned · "+ieGet().vis.length+" done · ":"")+"Trips, countries, places, photos, food","")+it("mapa","🗺️","Map",(mpAll().length?mpAll().length+(mpAll().length===1?" place":" places")+" saved · ":"")+"Markets, restaurants, bars and more","")+'</div>'
  +grp("Me","🙂","Me","Profile, appearance, shortcuts, account",it("perfil","🙂","My profile","Name, photo, phone","")+'<button class="mrow" data-qedit="1"><span class="mi-i">⭐</span><span class="mi-t"><b>Home shortcuts</b><small>Choose the 6 shortcuts on your home screen</small></span><span class="chev">›</span></button>'+it("tema","🎨","Appearance",esc(th.n),"")+it("conta","⚙️","Account",db&&user?esc(user.email||""):"",""),"")
  +grp("App","📱","App","Backup, tutorial, share, support",it("bkp","💾","Backup","Download a copy of your data","")+it("tut","📖","Tutorial","How everything in the app works","")+'<button class="mrow" data-terms="1"><span class="mi-i">🔒</span><span class="mi-t"><b>Privacy and terms of use</b><small>Read them again</small></span><span class="chev">›</span></button><button class="mrow" data-sa="1"><span class="mi-i">📤</span><span class="mi-t"><b>Share the app</b><small>Send the link on WhatsApp or anywhere</small></span><span class="chev">›</span></button>'+it("msg","✉️","Message the admin","Questions, problems, ideas","")+it("doar","💚","Support the app","Optional donation · Pix or EUR",""),"")+'</div>';
}
var CODE_RE=/^[A-HJ-NP-Z2-9]{10}$/;
function fmtCode(c){return c?c.slice(0,5)+"-"+c.slice(5):""}
function cleanCode(v){return String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"")}
function newCode(){var a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",b=new Uint8Array(10),s2="";crypto.getRandomValues(b);for(var i=0;i<10;i++)s2+=a.charAt(b[i]%32);return s2}
function isShared(){return !!(perfil&&perfil.casaId&&perfil.casaId!==perfil.casaIndividual)}
function firstName(){var n=(user&&user.displayName||"").trim().split(/\s+/)[0]||(user&&user.email||"").split("@")[0]||"Me";return n.slice(0,30)}
function needCasa(){return perfilLoaded&&(!perfil||!perfil.casaId)}
function needWho(){return !!(perfil&&perfil.casaId&&meLoaded&&cfgLoaded&&!P(me))}
function criaCasa(ind,tries){tries=tries||0;var code=newCode(),ref=db.f.collection("casas").doc(code),pid="p"+Date.now().toString(36);
  return ref.set(ind?{criadaPor:user.uid,criada:Date.now(),individual:true}:{criadaPor:user.uid,criada:Date.now()})
    .then(function(){return ref.collection("membros").doc(user.uid).set({email:user.email||"",nome:user.displayName||"",pid:pid,entrou:Date.now()})})
    .then(function(){return ref.collection("config").doc("main").set({cur:"€",orcamento:{},pessoas:[{id:pid,nome:firstName(),pct:100,grupo:"",ativo:true}]})})
    .then(function(){return code})
    .catch(function(e){if(e&&e.code==="permission-denied"&&tries<3)return criaCasa(ind,tries+1);throw e})}
function irCasa(code,extra,novo){return db.perfis.doc(user.uid).set(Object.assign({casaId:code},extra||{}),{merge:true}).then(function(){if(novo){try{sessionStorage.setItem("mi:novaCasa",code)}catch(e){}}location.reload()})}
function entrarCasa(code){return db.f.collection("casas").doc(code).collection("membros").doc(user.uid).set({email:user.email||"",nome:user.displayName||"",entrou:Date.now()},{merge:true}).then(function(){return db.f.collection("casas").doc(code).collection("logs").add({quando:Date.now(),uid:user.uid,email:user.email||"",pid:"",nome:myChatName(),acao:"membro_entrou",detalhe:""}).catch(function(){})}).then(function(){return irCasa(code)})}
function casaErr(e){busyCasa=false;casaMsg=(e&&e.code==="permission-denied")?"House code not found. Check it and try again.":"Something went wrong ("+((e&&e.message)||e)+"). Try again.";render()}
function copyCode(){var c=fmtCode(perfil.casaId);if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c).then(function(){toast("Code copied ✅")}).catch(function(){toast(c)});else toast(c)}
function shareCode(){var t="Join my house on My Ireland 🇮🇪\nHouse code: "+fmtCode(perfil.casaId)+"\n"+location.origin+location.pathname.replace(/[^\/]*$/,"");if(navigator.share){navigator.share({text:t}).catch(function(){})}else window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")}
function sheetCodigo(){openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">🏠</span><div><div class="hd" style="font-size:17px">Your house is ready</div><div class="mut">Share this code so the others can join</div></div></div><span class="cod">'+esc(fmtCode(perfil.casaId))+'</span><div class="row"><button class="sm go" data-x="cp">Copy code</button><button class="sm" data-x="sh">Share</button></div><div class="mut" style="margin-top:10px">You can find the code any time in More → Account, house and currency.</div>',function(o){o.querySelector('[data-x="cp"]').onclick=copyCode;o.querySelector('[data-x="sh"]').onclick=shareCode})}
function casaAct(a){
  if(busyCasa)return;var ci2=$("cs_code");if(ci2)joinCode=ci2.value;casaMsg="";
  if(a==="copy")return copyCode();
  if(a==="share")return shareCode();
  if(a==="join"){var c=cleanCode(joinCode);if(!CODE_RE.test(c)){casaMsg="Enter the 10-character house code.";render();return}busyCasa=true;entrarCasa(c).catch(casaErr);return}
  if(a==="new"){busyCasa=true;criaCasa().then(function(c){return irCasa(c,{},true)}).catch(casaErr);return}
  if(a==="solo"){busyCasa=true;criaCasa(true).then(function(c){return irCasa(c,{casaIndividual:c})}).catch(casaErr);return}
  if(a==="leave"){if(!confirm("Leave this house? You will go back to your personal house. Everything stays here for the others."))return;busyCasa=true;
    var old=perfil.casaId,pr=perfil.casaIndividual?Promise.resolve(perfil.casaIndividual):criaCasa(true);
    db.f.collection("casas").doc(old).collection("logs").add({quando:Date.now(),uid:user.uid,email:user.email||"",pid:me||"",nome:myChatName(),acao:"membro_saiu",detalhe:""}).catch(function(){}).then(function(){return pr}).then(function(ind){return db.perfis.doc(user.uid).set({casaId:ind,casaIndividual:ind},{merge:true})}).then(function(){return db.f.collection("casas").doc(old).collection("membros").doc(user.uid).delete()}).then(function(){location.reload()}).catch(casaErr)}
}
function memName(m){var p=P(m.pid);return p?p.nome:(m.nome||"New member")}
function casaHtml(){
  if(!perfil||!perfil.casaId)return "";var h;
  if(isShared())h='<div class="dh">House</div><div class="card"><div class="mut">House code · give it to the people you live with'+hq("housecode")+'</div><span class="cod">'+esc(fmtCode(perfil.casaId))+'</span><div class="row"><button class="sm go" data-cs="copy">Copy code</button><button class="sm" data-cs="share">Share</button></div><div class="dh" style="margin-left:0">In this house</div><div class="lst">'+members.map(function(m){loadPub(m.id);return '<div class="rw"><div class="rw-m">'+avC(m.id,memName(m))+'<div class="rw-t"><div class="hd">'+esc(memName(m))+(m.id===user.uid?' <span class="tg">you</span>':'')+'</div></div></div></div>'}).join("")+'</div><button class="btn alt" data-cs="leave">Leave this house</button><div class="mut" style="margin-top:8px">You go back to your personal house. Everything stays here for the others.</div></div>';
  else h='<div class="dh">House</div><div class="card"><div class="hd">🏠 Personal house</div><div class="mut">Only you see what is here. To split bills with other people, join their house with its code or create a shared one.</div><label>House code'+hq("joincode")+'</label><input id="cs_code" placeholder="XXXXX-XXXXX" autocapitalize="characters" autocomplete="off" value="'+esc(joinCode)+'"><button class="btn" data-cs="join">Join a house</button><button class="btn alt" data-cs="new">Create a shared house</button></div>';
  return h+(casaMsg?'<div class="warn">'+esc(casaMsg)+'</div>':'');
}
function signOut(){var f=db.f;db.auth.signOut().then(function(){return f.terminate()}).then(function(){return f.clearPersistence()}).catch(function(){}).then(function(){try{sessionStorage.clear()}catch(e){}location.reload()})}
/* ---- v1.10: divisao com aprovacao, historico, perfil, chat, mensagens ---- */
var LAB={compra_nova:"🧾 New expense",compra_editada:"✏️ Expense edited",apagou_compra:"🗑️ Deleted expense",desfez_acerto:"↩️ Undid settlement",acerto_pago:"💸 Settlement paid",restaurou:"♻️ Restored",nota_nova:"📝 New notice",nota_feita:"✅ Notice done",nota_reaberta:"⬜ Notice reopened",nota_editada:"✏️ Notice edited",apagou_nota:"🗑️ Deleted notice",config:"⚙️ Settings changed",fixa_criada:"🔁 Recurring bill created",fixa_removida:"🗑️ Recurring bill removed",arquivo_enviado:"📁 File uploaded",arquivo_compartilhado:"🤝 File shared",arquivo_apagado:"🗑️ File deleted",aviso_fixado:"📌 Pinned notice",aviso_desafixado:"📍 Unpinned notice",desfez_lancamento:"↩️ Undid entry",divisao_proposta:"🗳️ New split proposed",divisao_aprovada:"👍 Split approved",divisao_recusada:"👎 Split declined",divisao_cancelada:"↩️ Split proposal withdrawn",divisao_alterada:"⚖️ Shares changed",membro_entrou:"➕ Joined the house",membro_saiu:"➖ Left the house",evento_novo:"📅 New event",evento_editado:"✏️ Event edited",evento_apagado:"🗑️ Event deleted",menu_salvo:"🍽️ Menu saved",lista_menu:"🛒 Menu added to the list",lugar_novo:"📍 New place",lugar_editado:"✏️ Place edited",lugar_apagado:"🗑️ Deleted place"};
function mapDoc(d){return Object.assign({id:d.id},d.data())}
function myChatName(){return ((perfil&&perfil.nomeCompleto)||(user&&user.displayName)||firstName()).slice(0,80)}
function firstTok(n){return String(n||"").trim().split(/\s+/)[0]||""}
function chatName(n){n=String(n||"").trim();return n.length>16?firstTok(n):n}
function ck(k){return "mi:cs:"+k+(k==="casa"?":"+curCasa:"")}
function isEq(){var a=cfg.pessoas.filter(function(p){return p.ativo!==false});if(a.length<2)return true;var v=a.map(function(p){return +p.pct||0});return Math.max.apply(null,v)-Math.min.apply(null,v)<0.02}
function addPessoa(n,id){id=id||"p"+Date.now().toString(36);var eq=isEq();cfg.pessoas.push({id:id,nome:n,pct:0,grupo:"",ativo:true});if(eq)eqPct();else msg="The shares are custom: propose a new split so "+n+" gets a share.";saveCfg();return id}
function pendProps(){return propostas.filter(function(x){return x.status==="pendente"})}
function descDiv(nv){return Object.keys(nv).map(function(id){var p=P(id);return (p?p.nome:id)+" "+pctf(nv[id])+"%"}).join(", ")}
function enviaDivisao(){
  var act=cfg.pessoas.filter(function(p){return p.ativo!==false}),novo={},antes={};
  act.forEach(function(p){antes[p.id]=p.pct;novo[p.id]=Math.round((+curPct(p)||0)*100)/100});
  if(members.length<2){cfg.pessoas.forEach(function(p){if(novo[p.id]!=null)p.pct=novo[p.id]});pdraft=null;pmap=null;logAct("divisao_alterada",descDiv(novo));saveCfg();toast("Shares saved ✅");render();return}
  if(pendProps().length){msg="There is already a split waiting for approval.";render();return}
  var ap={};ap[user.uid]=true;
  db.collection("propostas").add({tipo:"divisao",novo:novo,antes:antes,por:user.uid,porNome:myChatName(),criada:Date.now(),status:"pendente",aprovacoes:ap}).then(function(){logAct("divisao_proposta",descDiv(novo));pdraft=null;msg="";toast("Sent for approval ✅");render()}).catch(function(){msg="Couldn't send the proposal.";render()});
}
function tentaAplicar(id,voto){
  var ref=db.collection("propostas").doc(id),cref=db.doc("config/main"),res="",det="";
  db.f.runTransaction(function(tx){return tx.get(ref).then(function(s){
    if(!s.exists)return;var d=s.data();if(d.status!=="pendente")return;det=descDiv(d.novo);var fim={fim:Date.now()};
    if(voto==="nao"){tx.update(ref,Object.assign({status:"recusada",recusadaPor:user.uid,recusadaNome:myChatName()},fim));res="divisao_recusada";return}
    if(voto==="cancelar"){if(d.por!==user.uid)return;tx.update(ref,Object.assign({status:"cancelada"},fim));res="divisao_cancelada";return}
    var ap=Object.assign({},d.aprovacoes||{});if(voto==="sim")ap[user.uid]=true;
    if(!members.length||!members.every(function(m){return ap[m.id]})){if(voto==="sim"){tx.update(ref,{aprovacoes:ap});res="divisao_aprovada"}return}
    return tx.get(cref).then(function(cs){var c=cs.exists?cs.data():cfg,ps=(c.pessoas||[]).map(function(p){var q=Object.assign({},p);if(d.novo[p.id]!=null)q.pct=d.novo[p.id];return q});tx.set(cref,Object.assign({},c,{pessoas:ps}));tx.update(ref,Object.assign({aprovacoes:ap,status:"aprovada"},fim));res="divisao_alterada"});
  })}).then(function(){if(!res)return;logAct(res,det);pdraft=null;toast({divisao_aprovada:"Approved ✅ Waiting for the others",divisao_alterada:"Everyone approved: new shares applied ✅",divisao_recusada:"Declined",divisao_cancelada:"Proposal withdrawn"}[res])}).catch(function(){toast("Couldn't update the proposal")});
}
function propBoxHtml(){var l=pendProps();if(!l.length||!user)return "";
  return l.map(function(x){var ap=x.aprovacoes||{},mine=!!ap[user.uid],falta=members.filter(function(m){return !ap[m.id]}).map(memName);
    return '<div class="card"><div class="hd">🗳️ New split proposed</div><div class="mut">By '+esc(x.porNome||"someone")+' · '+dt(x.criada)+'</div><div class="kvs" style="margin:8px 0">'+Object.keys(x.novo).map(function(id){var p=P(id);return p?'<div><span>'+esc(p.nome)+'</span><b>'+pctf(p.pct)+'% → '+pctf(x.novo[id])+'%</b></div>':""}).join("")+'</div><div class="mut">Waiting for: '+(falta.length?esc(falta.join(", ")):"nobody")+'</div><div class="row" style="margin-top:10px">'+(mine?'':'<button class="sm go" data-pv="'+esc(x.id)+'|sim">Approve</button><button class="sm" data-pv="'+esc(x.id)+'|nao">Decline</button>')+(x.por===user.uid?'<button class="sm ghost" data-pv="'+esc(x.id)+'|cancelar">Withdraw</button>':'')+'</div></div>'}).join("")}
function propBanner(){if(!user)return "";var n=pendProps().filter(function(x){return !(x.aprovacoes||{})[user.uid]}).length;return n?'<div class="card"><div class="top"><div><b>🗳️ Your vote is needed</b><div class="mut">A change in the shares is waiting for your approval.</div></div><button class="sm go" data-go="casa">Review</button></div></div>':""}
function viewCasaPage(){
  var act=cfg.pessoas.filter(function(p){return p.ativo!==false});
  var h=propBoxHtml()+casaHtml();
  h+='<div class="dh">Rules of the house'+hq("rules")+'</div><div class="card"><div class="mut">• Expenses are split equally by default.<br>• Changing anyone’s share needs the approval of <b>everyone</b> in the house.<br>• Everything that is changed is recorded in the History.</div></div>';
  h+='<div class="dh">Split</div><div class="lst"><button class="mrow" data-go="pessoas"><span class="mi-i">👥</span><span class="mi-t"><b>People and shares</b><small>'+esc(act.map(function(p){return p.nome+" "+pctf(p.pct)+"%"}).join(" · "))+'</small></span><span class="chev">›</span></button></div>';
  h+=depHtml();h+='<div class="dh">Currency'+hq("currency")+'</div><div class="lst"><div class="rw"><div class="rw-m"><div class="rw-t"><div class="hd">Currency</div></div><select id="c_cur" class="mini">'+["€","£","$","CHF","SEK","NOK","DKK","PLN","CZK","HUF","RON","BGN","ISK","TRY","CAD","AUD","NZD","MXN","JPY"].map(function(m){return '<option'+(m===cfg.cur?" selected":"")+'>'+m+'</option>'}).join("")+'</select></div></div></div>';
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function loadLogsH(){logsHBusy=true;db.collection("logs").orderBy("quando","desc").limit(120).get().then(function(sn){logsH=sn.docs.map(mapDoc);logsHOk=true;logsHBusy=false;render()}).catch(function(){logsHOk=true;logsHBusy=false;msg="Couldn't load the history.";render()})}
function viewLog(){
  if(!logsHOk)return '<div class="card empty">Loading…</div>';
  var l=logsH.filter(function(x){return x.acao!=="login"&&x.acao!=="vinculo"}),h='<div class="mut intro">Everything that was changed in this house: who did it and when.</div><div class="row" style="margin-bottom:8px"><button class="sm" id="lg_r">Reload</button></div>';
  if(!l.length)return h+'<div class="card empty">Nothing recorded yet.</div>';
  var out="",last=null,opn=false;
  l.forEach(function(x){var d=new Date(x.quando||0),ds=d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());if(ds!==last){if(opn)out+='</div>';out+=dayHdr(ds)+'<div class="lst">';opn=true;last=ds}
    out+='<div class="rw"><div class="rw-m"><div class="rw-t"><div class="hd">'+esc(LAB[x.acao]||x.acao)+'</div><div class="mut"><b>'+esc(x.nome||x.email||"")+'</b>'+(x.detalhe?' · '+esc(x.detalhe):'')+'</div></div><span class="mut">'+esc(d.toLocaleTimeString("en-IE",{hour:"2-digit",minute:"2-digit"}))+'</span></div></div>'});
  if(opn)out+='</div>';
  return h+out+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function resizeFoto(file,cb){var img=new Image(),u=URL.createObjectURL(file);img.onload=function(){var S=160,c=document.createElement("canvas");c.width=c.height=S;var m=Math.min(img.width,img.height),sx=(img.width-m)/2,sy=(img.height-m)/2;c.getContext("2d").drawImage(img,sx,sy,m,m,0,0,S,S);URL.revokeObjectURL(u);cb(c.toDataURL("image/jpeg",.8))};img.onerror=function(){URL.revokeObjectURL(u);toast("Couldn't read that image")};img.src=u}
function fotoHtml(f,n){return f?'<img id="pf_img" src="'+esc(f)+'" alt="">':'<span id="pf_img" class="pf0">'+esc((n||"?").trim().charAt(0).toUpperCase())+'</span>'}
function viewPerfil(){
  var p=perfil||{},f=profFoto!==null?profFoto:((pubSelf&&pubSelf.foto)||""),nm=p.nomeCompleto||user.displayName||"";
  return '<div class="card"><div class="pfoto" id="pf_box">'+fotoHtml(f,nm)+'</div><div class="row" style="justify-content:center"><button class="sm go" id="pf_pick">'+(f?"Change photo":"Add photo")+'</button><button class="sm" id="pf_del"'+(f?'':' style="display:none"')+'>Remove</button></div><label>Full name</label><input id="pf_n" value="'+esc(nm)+'" maxlength="80" autocomplete="name"><label>Phone</label><input id="pf_t" type="tel" value="'+esc(p.telefone||"")+'" maxlength="30" autocomplete="tel"><label>Email</label><input value="'+esc(user.email||"")+'" disabled><label>Gender</label><select id="pf_g">'+[["N","Not informed"],["M","Male"],["F","Female"]].map(function(g){return '<option value="'+g[0]+'"'+((p.genero||"N")===g[0]?" selected":"")+'>'+g[1]+'</option>'}).join("")+'</select><label>Notes</label><textarea id="pf_o" rows="3" maxlength="500" style="width:100%">'+esc(p.obs||"")+'</textarea><button class="btn" id="pf_s">Save profile</button><div class="mut" style="margin-top:8px">Your name and photo appear in the chat. Phone, gender and notes are only visible to you and the app administrator.</div></div>'+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function savePerfil(){
  var foto=profFoto!==null?profFoto:((pubSelf&&pubSelf.foto)||""),d={nomeCompleto:$("pf_n").value.trim().slice(0,80),telefone:$("pf_t").value.trim().slice(0,30),genero:$("pf_g").value,obs:$("pf_o").value.trim().slice(0,500)},st="perfil";
  db.perfis.doc(user.uid).set(Object.assign({email:user.email||""},d),{merge:true}).then(function(){st="publico";return db.f.collection("publicos").doc(user.uid).set({nome:d.nomeCompleto||user.displayName||"",foto:foto,atualizado:Date.now()})}).then(function(){pubSelf={foto:foto};profFoto=null;toast("Profile saved ✅")}).catch(function(e){msg="Couldn't save the profile ("+st+": "+((e&&e.code)||"error")+").";render()});
}
function pubOf(uid){if(user&&uid===user.uid)return pubSelf||{foto:""};return pubC[uid]}
function loadPub(uid){if(!uid||pubC[uid]!==undefined||(user&&uid===user.uid))return;pubC[uid]={foto:""};db.f.collection("publicos").doc(uid).get().then(function(s){if(s.exists){pubC[uid]={foto:s.data().foto||""};if(chatOpen)chatPaint();if(tab==="casa")rq()}}).catch(function(){})}
function avC(uid,nome){var p=pubOf(uid),f=p&&p.foto,hue=0,i;for(i=0;i<String(uid).length;i++)hue=(hue*31+String(uid).charCodeAt(i))%360;return '<span class="avc" style="background:hsl('+hue+',45%,52%)">'+(f&&String(f).indexOf("data:image/jpeg;base64,")===0?'<img src="'+esc(f)+'" alt="">':esc(String(nome||"?").trim().charAt(0).toUpperCase()))+'</span>'}
function chatMsgs(){return chatTab==="casa"?chatCasa:chatGeral}
function chatHtml(){
  var l=chatMsgs();if(!l.length&&!chatLoad[chatTab])return '<div class="card empty">Loading…</div>';if(!l.length)return '<div class="card empty">No messages yet. Say hi 👋</div>';
  var out="",last="",lu="",open=false;
  l.forEach(function(m){loadPub(m.uid);var mine=user&&m.uid===user.uid,d=new Date(m.quando||Date.now()),ds=d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
    var newDay=ds!==last;
    if(newDay){if(open){out+='</div></div>';open=false}out+='<div class="cday">'+(ds===today()?"Today":ds===addDays(-1)?"Yesterday":esc(dlabel(ds)))+'</div>';last=ds;lu=""}
    if(!open||m.uid!==lu){if(open)out+='</div></div>';out+='<div class="cm'+(mine?" me":"")+'">'+avC(m.uid,m.nome)+'<div class="cb2"><div class="cn">'+esc(chatName(m.nome))+'</div>';open=true;lu=m.uid}
    out+='<div class="ctx">'+esc(m.texto)+'</div><div class="cmeta">'+esc(d.toLocaleTimeString("en-IE",{hour:"2-digit",minute:"2-digit"}))+(mine?' · <button class="cdel" data-cd="'+esc(m.id)+'">delete</button>':'')+'</div>'});
  if(open)out+='</div></div>';
  return out;
}
function chatMarkSeen(){var mx=0;chatMsgs().forEach(function(m){if((m.quando||0)>mx)mx=m.quando});if(!mx)return;try{localStorage.setItem(ck(chatTab),String(mx))}catch(e){}}
function chatUnread(){if(!user)return 0;var c=0;if(!chatFull){["casa","geral"].forEach(function(k){var l=chatLite[k],seen=0;try{seen=+localStorage.getItem(ck(k))||0}catch(e){}if(l&&l.u!==user.uid&&l.q>seen)c++});return c}[["casa",chatCasa],["geral",chatGeral]].forEach(function(p){var seen=0;try{seen=+localStorage.getItem(ck(p[0]))||0}catch(e){}p[1].forEach(function(m){if(m.uid!==user.uid&&(m.quando||0)>seen)c++})});return c>99?99:c}
function chatPaint(){
  var el=$("chat_list");if(!el||!chatOpen)return;
  var near=!chatPainted||(el.scrollHeight-el.scrollTop-el.clientHeight)<90;
  el.innerHTML=chatHtml();chatPainted=true;chatMarkSeen();chatBadge();
  Array.prototype.forEach.call(el.querySelectorAll("[data-cd]"),function(b){b.onclick=function(){if(!confirm("Delete this message?"))return;var id=b.getAttribute("data-cd");(chatTab==="casa"?db.collection("chat"):db.f.collection("chatGeral")).doc(id).delete().catch(function(){toast("Couldn't delete")})}});
  if(near)el.scrollTop=el.scrollHeight;
}
function chatQ(k){return (k==="casa"?db.collection("chat"):db.f.collection("chatGeral")).where("quando",">=",Date.now()-15*864e5).orderBy("quando","desc")}
function chatStartLite(){["casa","geral"].forEach(function(k){chatUn.push(chatQ(k).limit(1).onSnapshot(function(sn){var d=sn.docs[0],x=d?d.data():null;chatLite[k]=x?{u:x.uid,q:x.quando||0}:null;try{if(localStorage.getItem(ck(k))===null)localStorage.setItem(ck(k),String(x?x.quando||0:0))}catch(e){}chatBadge()},function(){}))})}
function chatStartFull(){if(chatFull||!db||!user)return;chatFull=true;chatUn.forEach(function(u){try{u()}catch(e){}});chatUn=[];var mapA=function(sn){return sn.docs.map(function(d){return Object.assign({id:d.id},d.data())})};
  chatQ("casa").limit(80).onSnapshot(function(sn){chatCasa=mapA(sn).reverse();chatLoad.casa=true;onChat("casa")},function(){});
  chatQ("geral").limit(80).onSnapshot(function(sn){chatGeral=mapA(sn).reverse();chatLoad.geral=true;onChat("geral")},function(){})}
function onChat(k){var l=k==="casa"?chatCasa:chatGeral,mx=0;l.forEach(function(m){if((m.quando||0)>mx)mx=m.quando});try{if(localStorage.getItem(ck(k))===null)localStorage.setItem(ck(k),String(mx))}catch(e){}
  if(chatOpen){if(k===chatTab)chatPaint();else chatBadge()}else chatBadge()}
function sendChat(){var inp=$("chat_in"),tx=inp.value.trim();if(!tx)return;if(Date.now()-lastSend<1200){toast("Slow down a little");return}lastSend=Date.now();
  var d={uid:user.uid,nome:myChatName(),texto:tx.slice(0,500),quando:Date.now(),expira:firebase.firestore.Timestamp.fromMillis(Date.now()+15*864e5)};inp.value="";chatDraft="";
  (chatTab==="casa"?db.collection("chat"):db.f.collection("chatGeral")).add(d).catch(function(){toast("Couldn't send")});chatPainted=false}
function chatBadge(){var b=$("chat_bdg");if(!b)return;var n=chatUnread();b.textContent=chatFull?n:"•";b.style.display=n&&!chatOpen?"":"none"}
function chatTabs(){var w=$("chatwin");if(!w)return;Array.prototype.forEach.call(w.querySelectorAll("[data-ct]"),function(b){b.className=b.getAttribute("data-ct")===chatTab?"on":""});$("chat_intro").style.display=chatTab==="geral"?"":"none"}
function chatToggle(open){
  if(open===chatOpen)return;chatOpen=open;
  $("chatwin").className="chatwin"+(open?" on":"");$("chatfab").style.display=chatAvail?"":"none";$("chatfab").className="chatfab"+(open?" open":"");$("chatfab").setAttribute("aria-label",open?"Close chat":"Open chat");
  if(open){chatStartFull();try{history.pushState({t:tab},"")}catch(e){}chatPainted=false;chatTabs();chatPaint()}
  chatBadge();
}
function chatInit(){
  if($("chatfab"))return;
  var f=document.createElement("button");f.id="chatfab";f.className="chatfab";f.setAttribute("aria-label","Open chat");f.style.display="none";
  f.innerHTML='<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/></svg><svg class="fx" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg><i class="bdg" id="chat_bdg" style="display:none"></i>';
  var w=document.createElement("div");w.id="chatwin";w.className="chatwin";
  w.innerHTML='<div class="chh"><b>Chat'+hq("chat")+'</b><button class="chx" id="chat_x" aria-label="Close chat">Close \u2715</button></div><div class="seg"><button data-ct="casa">\ud83c\udfe0 My house</button><button data-ct="geral">\ud83c\udf0d Everyone</button></div><div class="mut intro" id="chat_intro" style="display:none">Public chat for everyone using My Ireland. Be kind and never share private data such as bank details or addresses.</div><div id="chat_list" class="chat"></div><div class="composer"><input id="chat_in" maxlength="500" autocomplete="off" enterkeyhint="send" placeholder="Write a message\u2026"><button class="sm go" id="chat_s">Send</button></div>';
  document.body.appendChild(f);document.body.appendChild(w);
  f.onclick=function(){if(chatOpen){try{history.back()}catch(e){chatToggle(false)}}else chatToggle(true)};$("chat_x").onclick=function(){try{history.back()}catch(e){chatToggle(false)}};
  Array.prototype.forEach.call(w.querySelectorAll("[data-ct]"),function(b){b.onclick=function(){chatTab=b.getAttribute("data-ct");chatPainted=false;chatTabs();chatPaint()}});
  var ci=$("chat_in");ci.oninput=function(){chatDraft=ci.value};ci.onkeydown=function(e){if(e.key==="Enter")sendChat()};$("chat_s").onclick=sendChat;
}
function chatSync(ok){chatInit();chatAvail=ok;if(!ok&&chatOpen)chatToggle(false);$("chatfab").style.display=ok?"":"none";chatBadge()}
var HELP={
inicio:["Home","Your dashboard. It shows who owes what, this month’s spending and the things that need attention.","Tap a section to expand it, or a card to jump to details. Tap + to add an expense, the bell for notices and More for everything else. Press and hold one of the shortcuts at the top to swap it for another page."],
lista:["Expenses","Every expense of the selected month, newest first, plus settlements already paid.","Use ‹ › at the top to change month, or View all for every month. Search by place, item or person, filter by payer or category, and tap an expense to open, edit, repeat, attach a receipt or delete it. The List / Split switch changes between this list and the settle-up report."],
div:["Split","The report for the selected period: who still has to pay whom, who paid how much, and where the money went.","Check “Still to settle”, then tap Mark as paid when the money has been sent, or Send to share the amount on WhatsApp. Tap a category to see its expenses."],
nova:["New expense","The form to record something the house paid for.","Type the amount, choose who paid, the category, the place and the date, then Save. If you pick a place you have used before, the category and payer are filled in for you. The grey box under the form shows who owes whom for this expense."],
avisos:["Noticeboard","A shared board for notices, reminders and the shopping list.","Choose Notice or Shopping list, type and tap Add. Use 📌 to pin to the top, or open Date and recipient to set a due date (a countdown appears) and who it is for. Tap Mark as done / Mark as bought when finished. The Pending / Completed / All chips and Just mine filter the board."],
mais:["More","Everything that is not day to day: house, people, recurring bills, limits, files, history, profile, appearance and this tutorial.","Tap a group to open it, then tap a row. Use ‹ at the top of each page to come back."],
pessoas:["People and shares","The people who share the bills and the percentage each one pays.","Tap a person to edit the name, share, group and payment details. Shares must add up to 100%. In a shared house a change in the shares has to be approved by everyone."],
tema:["Appearance","Colours and light/dark mode of the app.","Pick a theme. It only changes this device. Choose Your colours to create your own."],
orc:["Category limits","A monthly spending limit for each category.","Type an amount next to a category. Home warns you when you reach 80% of it. Leave blank for no limit."],
conta:["Account","Your sign-in, who you are in this house, reminders and account deletion.","Use “You are” to choose which person in the house is you. Turn on Reminders to get a notification about notices due today or tomorrow."],
casa:["My house","Your house: its code, its members, the rules, the split and the currency.","Share the house code so others can join. Open People and shares to change who pays what. Leave the house any time; everything stays for the others."],
perfil:["My profile","Your name, photo and contact details.","Your name and photo appear in the chat. Phone, gender and notes are only seen by you and the administrator."],
log:["History","A log of everything that changed in this house, with who did it and when.","Use it to find out who added, edited or deleted something. Tap Reload to refresh."],
msg:["Message the admin","A direct line to the person who runs the app.","Write your question, problem or idea and tap Send. Replies appear below your message."],
fixas:["Recurring bills","Bills that repeat every month, like rent, electricity or internet.","Save each one once with its amount and due day. When it is due, Home shows it and you add it with one tap."],
arq:["Files","A shared folder for documents, contracts, receipts and photos.","Upload a file (up to 6 MB) and choose who can see it: the whole house, only you, or specific people. Tap Open to view or download."],
hist:["Bin","Everything deleted from the app is kept here.","Tap Restore to bring an expense, settlement or notice back."],
doar:["Support the app","An optional donation to keep the app online.","Pick Pix or EUR and copy the details. Totally optional."],
tut:["Tutorial","A complete guide to the app.","Tap a topic to open it. Look for the ? buttons across the app for quick explanations."],
amount:["Amount","The total value of the receipt or bill.","Type the number only, for example 23.50. Both the comma and the dot work."],
paid:["Who paid","The person (or group) who took the money out of their pocket.","Tap one name if only one paid. Tap several if more than one person paid. Groups such as a couple appear under the group name, for example Casal10."],
allpaid:["Everyone paid","For bills that were already split when they were paid, such as a restaurant bill where each person paid their own part.","Tap “Everyone paid (already split)” or select several payers, then adjust how much each one paid in the box that appears. The amounts must add up to the total."],
paybox:["How much each person paid","The amount each payer put in when more than one person paid.","It is pre-filled from the split. Change the numbers if each person paid a different amount. The line at the bottom turns green when the total matches."],
split:["Split between","The people who share this expense.","Everyone is selected by default and each one pays their percentage from People and shares. Tap a name to remove someone who did not take part. The shares are recalculated among the people selected."],
cat:["Category","The type of expense, used in the reports and category limits.","Tap to choose Groceries, Rent, Bills, Transport and so on."],
place:["Place","Where you bought it, for example Lidl or Electric Ireland.","Type it or tap one of the quick buttons. When you choose a place you have used before, the category and payer are filled in for you."],
items:["What was bought","An optional note about the purchase.","Write a few words, for example “Meat, rice, vegetables”. You can search for these words later."],
date:["Date","The day of the purchase.","Today is filled in. Change it if you are adding an older expense. It decides which month the expense appears in."],
settle:["Settle up","The simplest way to square everyone’s debts, using the fewest payments.","Pay the person shown, then tap Mark as paid so the balance updates for everybody. Send shares the amount and your payment details on WhatsApp. See calculation explains the maths."],
spend:["Spending","The total spent by the house this month, split by category.","Tap Details for the full report or tap a category to see its expenses. A category with a limit shows a progress bar."],
countdown:["Important","Notices and events you marked as ⭐ Important, ordered by the closest date.","Tick ⭐ Important when you create or edit a notice or an event. It shows here with the days left. Red means overdue. Everything else with a date stays in the Calendar."],
today:["Today","What is planned for today: events, notices with today's date, the menu and public holidays.","Tap any row to open the day and see it hour by hour. Everything else is in the Calendar."],
cal:["Calendar","All the days of the month, with everything planned: events, dated notices, recurring bills, menus and Irish public holidays.","Use ‹ › to change month, or tap the month name to jump to any month or year. Tap a day to see it hour by hour and add events, notices or a menu. The coloured dots tell you what is on each day."],
latest:["Latest expenses","The five most recent expenses.","Tap one to see the details, edit or delete it."],
chart:["Last 6 months","A bar chart of total spending in each of the last six months.","The orange bar is the selected month. Share summary sends a short report to WhatsApp or any app."],
tosettle:["Still to settle","Who has to pay whom to leave everybody even.","When the money has been sent tap Mark as paid. Settlements you have recorded appear below it."],
settled:["Settlements already paid","Payments between people that were already recorded.","Tap one to undo it if it was marked by mistake."],
whopaid:["Who paid how much","How much each person (or group) paid in this period and what their share was.","The bar compares the payers. Share is the percentage of all expenses that person was responsible for."],
bycat:["By category","Where the money went, from biggest to smallest.","Tap a category to see the expenses and who paid each one."],
sharepct:["Share (%)","The percentage of each expense this person pays.","The default is equal shares. Change the numbers, they must add up to 100%, and send for approval (in a shared house everyone has to approve)."],
group:["Group with","Joins people who share money, such as a couple, under one name.","Type the same group name on each person, for example Casal10. In the app that group is shown as a single name wherever names appear (Who paid, Settle up, expense lists), and they settle together. Each person keeps their own share percentage."],
paydet:["Payment details","Your Revolut, IBAN or Pix, optional.","When someone taps Send on a debt to you, these details go in the message so they know where to pay."],
addp:["Add person","Adds someone who shares the bills but may not use the app.","Type the name and tap Add. If the shares are equal they are recalculated automatically. Past expenses are not changed."],
arch:["Archived","People who left but still appear in old expenses.","They are hidden from new expenses. Tap Reactivate to bring them back."],
me:["You are","The person in this house that is you.","Choose your name so expenses you add are marked as yours and you only see your own balance."],
rem:["Reminders","A phone notification for notices due today or tomorrow.","Tap Turn on and allow notifications. It checks when you open the app."],
delacc:["Delete my account","Permanently erases your profile and your personal house.","In shared houses you simply leave; what is recorded there stays for the others. You are asked to confirm twice."],
rules:["Rules of the house","How the house works.","Shares are equal by default, changing them needs everybody’s approval and every change is recorded in History."],
currency:["Currency","The symbol shown next to every amount.","Choose €, £ or $. It changes how amounts are displayed, not their value."],
housecode:["House code","A 10-character code that identifies your house.","Send it to the people you live with. They type it in the Join house screen to share the same expenses."],
joincode:["House code","The code of a house that already exists.","Ask a housemate for the code (More > My house), type it and tap Join house."],
whoru:["Who are you?","Links your account to a person in the house.","Pick your name from the list. If you are not on it, add yourself as a new person."],
fxnew:["New recurring bill","Creates a bill that is due every month.","Fill in the name, amount, day of the month, who pays and the category. Turn on “Amount changes every month” if it varies, such as electricity: the app asks for the amount each time."],
fxsplit:["Who will pay","The people who share this bill each month.","Everyone is selected by default. Untick the people who do not use it: only the ones selected split the bill, using their shares."],
ov:["Monthly overview","Your salary minus your share of the expenses, month by month, for past and future months.","Past months use what was really spent. This month adds the bills still to come. Future months use your recurring bills (turn on the chip to also include your usual everyday spending). Green is money left, red is money missing. Only you see it."],
conj:["Joint account","Marks people in the same group as sharing one account, like a couple.","Type the same name in Group with, then tick Joint account on each person. Their salaries and spending are added together in Monthly salary, Savings goal and Monthly overview, and each of them sees the total."],
pais:["Countries visited","Your personal travel map: every country you have been to, shown as a flag.","Tap Add, choose the country (type its name to search) and, if you want, a date and cities. The Where I was born row saves your home country and city (only one). Tap a flag to see or add trips, and tap a trip in the list to edit it. Only you see this page."],
plc:["Places and photos","Your list of tourist spots and a photo album of your trips.","Tap New place, give it a name and, if you want, a country, date and note. Open a place to add photos. The Album switch shows every photo you have taken in one place. Only you see it."],
food:["Food list","Dishes from around the world you want to taste, and the ones you already tried.","Type a dish, optionally choose its country and tap Add. When you taste it, tap I tried it and give it stars. Surprise me picks something random from your list."],
travel:["Travel","Everything about your trips in one place: planned trips, trips done, countries, photos of tourist spots and food.","Tap See all to open a section, or use the buttons at the top to plan a trip, add a country, a place or a dish. Tap the house under the map to set where you are from. Tap 📤 Share (on the map, a country, a place or a dish) to create a nice picture and send it to WhatsApp, Instagram or any app."],trp:["Trip planner","Your upcoming trips with dates, a budget, a checklist and your bookings.","Tap Plan a trip. Open it and use Bookings & documents to import tickets, hotel reservations and more (several files at once). Expenses added with the same name in Trip or event count against the budget, and the Add expense button fills that in for you. After the trip, tap I have been there to add it to your visited countries."],
arqvis:["Who can see it","Controls who can open this file.","Household is visible to everyone in the house. Only me / choose lets you pick specific people."],
chat:["Chat","A chat with your house and a public one for all users.","My house is private to your house. Everyone is public, so never share bank details or addresses. Messages disappear after 15 days."],
nopts:["Notices and shopping list","How the noticeboard works.","Notice is for reminders and tasks. Shopping list gathers items together and you tick them off. Pin keeps it on top. Date and recipient add a countdown and say who it is for."]
};
function hq(k){return HELP[k]?'<button type="button" class="hq" data-help="'+k+'" aria-label="Help">?</button>':""}
function sheetHelp(k){var H=HELP[k];if(!H)return;
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">❓</span><div><div class="mut">What is this?</div><div class="hd" style="font-size:17px">'+esc(H[0])+'</div></div></div><div class="card"><div class="mut">What it is</div><div style="margin:2px 0 12px">'+esc(H[1])+'</div><div class="mut">How to use it</div><div style="margin-top:2px">'+esc(H[2])+'</div></div><button class="btn" data-x="ok" style="margin-top:0">Got it</button>',function(o){o.querySelector('[data-x="ok"]').onclick=closeSheet})}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-help]");if(!b)return;e.preventDefault();e.stopPropagation();sheetHelp(b.getAttribute("data-help"))},true);
var tutOpen=-1;
var TUT=[
["🇮🇪","What is My Ireland?","The idea behind the app","<p>My Ireland is an app for people who share a home. It keeps everything in one place and in sync between all phones:</p><ul><li>Shared expenses and who owes whom</li><li>Notices, reminders and the shopping list</li><li>Recurring bills such as rent and electricity</li><li>Documents and receipts</li><li>Chat with your house</li></ul><p>You can also use it alone, as a personal expense diary.</p>"],
["🚀","Getting started","Sign in and set up your house","<ul><li><b>Sign in</b> with your Google account.</li><li>Choose how to start: <b>Just me</b> (personal house), <b>Create a house</b> (you get a code to give to the others) or <b>Join house</b> (type the code you were given).</li><li>On <b>Who are you?</b> pick your name, or add yourself as a new person.</li><li>Install the app: on Android tap Install; on iPhone tap Share then Add to Home Screen.</li></ul>"],
["🏠","Your house","Code, members and rules","<ul><li>Open <b>More > My house</b> to see the house code, who is in the house, and to leave it.</li><li>To invite someone, tap Copy code or Share and send it. They choose Join house and type it.</li><li>A <b>personal house</b> is only for you. You can join a shared one later; everything in your personal house stays there.</li><li>The currency (€, £ or $) is set in My house.</li></ul>"],
["👥","People, shares and groups","Who pays what percentage","<ul><li>Go to <b>More > People and shares</b>. By default every person pays an equal share.</li><li>Tap a person to change <b>Name</b>, <b>Share (%)</b>, <b>Group with</b> and <b>Payment details</b>. The shares must add up to 100%.</li><li>In a house with more than one account, a change in the shares is sent for approval and only applies when <b>everyone approves</b>. A banner on Home asks for your vote (Approve / Decline). The author can withdraw it.</li><li><b>Groups:</b> to treat a couple as one unit, type the same name in <b>Group with</b> for both, for example Casal10. From then on the app shows Casal10 instead of both names in Who paid, Settle up and the lists, and the two settle together.</li><li><b>Add person</b> adds someone new. <b>Remove person</b> deletes them, or archives them if they have past expenses. Archived people can be reactivated.</li></ul>"],
["➕","Adding an expense","The + button","<ul><li>Tap <b>+ Add</b> in the bottom bar.</li><li>Type the <b>Amount</b>.</li><li>Choose <b>Who paid</b>. Tap more than one if several people paid.</li><li>Under <b>Split between</b>, untick anyone who did not take part.</li><li>Choose the <b>Category</b>, the <b>Place</b> (quick buttons help), what was bought and the <b>Date</b>.</li><li>The grey box shows who owes whom. Tap <b>Save</b>. A message with Undo appears for a few seconds.</li></ul><p>Tip: choosing a place you used before fills in the category and payer automatically.</p>"],
["🧾","When several people paid","Already split bills","<ul><li>For a restaurant bill where each person paid their own part, tap <b>Everyone paid (already split)</b>, or select the people who paid.</li><li>A box <b>How much each person paid</b> appears, pre-filled from the split. Change it if the amounts differ.</li><li>The line below turns green when the amounts match the total. Tap Recalculate to reset them.</li></ul>"],
["💸","Settling up","Paying each other back","<ul><li><b>Home</b> shows how much you owe or are owed, and who to pay.</li><li>Tap <b>Send</b> to share the amount (with the payment details of the receiver) on WhatsApp or any app.</li><li>After paying, tap <b>Mark as paid</b>. The balance updates for the whole house.</li><li>On Home, <b>This month</b> and <b>Earlier months</b> are shown separately. If both exist, Mark as paid asks whether to pay everything or this month only.</li><li>To pay a single expense, open it and use <b>Settle this expense</b>. Payments made for the month or for everything also mark the expenses they cover as settled, oldest first.</li><li>Made a mistake? Open the settlement in the list and tap Undo settlement.</li><li><b>See calculation</b> explains how the amounts were reached: what each one paid minus their share.</li></ul>"],
["🗺️","Map of places","Save markets, restaurants, bars…","<ul><li>Open <b>More > Map</b> (or add it to your Home shortcuts). Tap <b>Add place</b>, give it a name and a type.</li><li>Paste a <b>Google Maps link</b> or type the address. A link with coordinates places the pin by itself. You can also tap <b>Use my location</b> or <b>Choose on the map</b>.</li><li><b>Who can see it:</b> the whole house, only some people you pick, or only you.</li><li>Tap a pin or a place to <b>Open in Google Maps</b>, get <b>Directions</b>, <b>Share</b>, edit or delete it (only the person who added it can edit or delete).</li><li><b>Near me</b> sorts the places by distance.</li></ul>"],["🧹","Chores, deposit and bills by days","Living together","<ul><li><b>More > Chores</b>: create a task, choose how often it rotates and who takes turns. The app shows whose turn it is; tap <b>Done</b> when finished.</li><li><b>My house > Deposit</b>: save the total deposit and what each person put in. Type the amount you get back to see each person's part.</li><li><b>New expense > Split by days</b>: optional. By default everyone pays their normal share. Turn it on only when someone stayed fewer days in the period of a bill: they pay in proportion.</li></ul>"],["📊","Expenses and reports","List, Split and charts","<ul><li>The <b>Expenses</b> tab has two views: <b>List</b> and <b>Split</b>.</li><li>Use ‹ › to change month or <b>View all</b> for every month.</li><li>In List you can search and filter by payer or category. Tap an expense to <b>Edit</b>, <b>Repeat</b>, attach a <b>Receipt</b> or <b>Delete</b>.</li><li>In Split you see what is still to settle, who paid how much, the last 6 months chart and spending by category. <b>Share summary</b> sends a short report.</li></ul>"],
["🔔","Notices and shopping list","The noticeboard","<ul><li>Open the <b>Notices</b> tab. Choose <b>Notice</b> or <b>Shopping list</b>, type and tap Add.</li><li>For the shopping list, type an item and tap Add (or separate several with commas). Each item is its own row: tap to tick it, ✕ to remove it.</li><li><b>Pin to top</b> keeps a notice up there. <b>Date and recipient</b> adds a due date (it shows in the Calendar; add ⭐ Important to see a countdown on Home) and who it is for.</li><li>Tap <b>Mark as done</b> when finished. Use the chips to see Pending, Completed, All or Just mine.</li></ul>"],
["📅","Calendar","Events, menus and shopping","<ul><li>Open <b>Notices</b> and choose <b>Calendar</b>. Use ‹ › to change month, or tap the month name to pick a month and year.</li><li>Tap a day to see it hour by hour, like Outlook. Notices with a date, recurring bills and Irish public holidays appear on their own.</li><li><b>＋ Event</b>: title, date, start and end time (or All day), repeat (daily, weekly, monthly, yearly), who it is for and ⭐ Important.</li><li><b>🍽 Menu</b>: add one or more meals for the day (naming them is optional) and list the ingredients. Tap <b>Add to shopping list</b> to send the ingredients to the shopping list, or add the whole week at once.</li><li>Home only shows what is planned for <b>today</b> and the things marked <b>⭐ Important</b>, with a countdown.</li></ul>"],
["🔁","Recurring bills","Rent, electricity, internet","<ul><li>Go to <b>More > Recurring bills</b> and create the bill with the name, amount, due day, who pays and category.</li><li>Turn on <b>Amount changes every month</b> for bills like electricity: the app asks for the amount each time.</li><li>Under <b>Who will pay</b>, untick the people who do not share the bill. Choose <b>Private</b> and only you will see that bill and the expense it creates.</li><li>When a bill is due or overdue, Home shows it. Tap <b>Add</b> and the expense is created.</li></ul>"],
["📈","Monthly overview","What is left each month","<ul><li>Go to <b>More > Monthly overview</b>. Fill in your <b>Monthly salary</b> first.</li><li>Each month shows your salary minus your share of the expenses. Green is what is left, red is what is missing.</li><li>Past months use the real expenses. This month adds the recurring bills still to come. Future months use your recurring bills.</li><li>Turn on <b>Include my usual everyday spending</b> to also count the average of your other expenses over the last 3 months.</li><li>Only you see this page.</li></ul>"],
["🌍","Countries visited","Your travel map","<ul><li>Go to <b>More > Travel</b>, then <b>Countries visited</b>. Your flags appear at the top.</li><li>Tap <b>＋ Add</b>, pick the country from the list (with its flag) and, if you want, the date and the cities.</li><li>Tap a flag to see every trip to that country or to add another one. Tap a trip in the list to edit or delete it.</li><li>Only you see this page.</li></ul>"],
["✈️","Trip planner","Dates, budget and checklist","<ul><li>Go to <b>More > Travel</b>, then <b>Trip planner</b> and tap <b>Plan a trip</b>: name, country, dates and an optional budget.</li><li>Open the trip to tick off your checklist (flights, passport, packing…).</li><li>Tap <b>Add expense</b> inside the trip: the expense is tagged with the trip name and counts against the budget.</li><li>After the trip, tap <b>I have been there</b> to add the country to your map.</li><li>Open <b>Bookings &amp; documents</b> inside the trip to import flight tickets, hotel reservations, car rental, insurance and more. You can pick several files at once and open them any time.</li><li>Only you see the planner and its bookings.</li></ul>"],
["📍","Places and photos","Tourist spots and your album","<ul><li>Go to <b>More > Travel</b>, then <b>Places and photos</b> and tap <b>New place</b>.</li><li>Open a place and tap <b>Add photos</b> to build your album. Use the <b>Album</b> switch to see all photos together.</li><li>Only you see the places and photos.</li></ul>"],
["🍜","Food list","Dishes to try and tried","<ul><li>Go to <b>More > Travel</b>, then <b>Food list</b>, type a dish and (optionally) its country.</li><li>Tap <b>I tried it</b> when you taste it and give it stars.</li><li><b>Surprise me</b> picks a random dish from your list.</li></ul>"],
["🎯","Category limits","Spending alerts","<ul><li>Go to <b>More > Category limits</b> and type a monthly limit for the categories you want.</li><li>Home shows a progress bar and warns you when you reach 80%.</li></ul>"],
["📁","Files","Documents and receipts","<ul><li>Go to <b>More > Files</b> and tap Upload (maximum 6 MB; photos are shrunk automatically).</li><li>Choose who can see it: <b>Household</b> or <b>Only me / choose</b> specific people.</li><li>Tabs: <b>All</b> (everything you can see, opens first), Household, Mine and Shared with me. You can also attach a receipt to an expense directly.</li></ul>"],
["💬","Chat","Talk to your house","<ul><li>Tap the round chat button at the bottom right.</li><li><b>My house</b> is private to your house. <b>Everyone</b> is public to all users.</li><li>Messages disappear after 15 days. You can delete your own messages. Never share bank details or addresses.</li></ul>"],
["📜","History and Bin","Nothing is lost","<ul><li><b>History</b> lists every change: who did it and when.</li><li><b>Bin</b> keeps everything you delete. Tap Restore to bring it back. Right after deleting you also get an Undo button.</li></ul>"],
["🙂","Profile, appearance and account","Personalise the app","<ul><li><b>My profile</b>: name, photo and contact details. The name and photo appear in the chat.</li><li><b>Appearance</b>: light and dark themes or your own colours. Only on this device. The 🌙 button at the top switches quickly.</li><li><b>Account</b>: choose who you are, turn on Reminders, sign out or delete your account.</li><li><b>Message the admin</b> sends a question, problem or idea straight to the administrator.</li></ul>"],
["🔒","Privacy and terms","Your data","<ul><li>What you type and upload is stored in the app so it works for you and your house. It is not sold or used for advertising.</li><li>Your name and photo can be seen by the people in your house and in the chats you use.</li><li>To read the terms again: <b>More > Privacy and terms of use</b>.</li><li>You can delete your account at any time in More > Account.</li></ul>"],
["❓","The ? buttons","Help everywhere","<p>Wherever you see a small <b>?</b> next to a title or field, tap it for a short explanation of what it is and how to use it.</p>"]
];
function viewTut(){
  var h='<div class="mut intro">Tap a topic to learn how it works. Look for the <b>?</b> buttons across the app for quick help.</div><div class="lst">';
  TUT.forEach(function(t,i){var o=tutOpen===i;h+='<div class="rw"><button class="mrow" data-tu="'+i+'"><span class="mi-i">'+t[0]+'</span><span class="mi-t"><b>'+esc(t[1])+'</b><small>'+esc(t[2])+'</small></span><span class="chev"'+(o?' style="transform:rotate(90deg)"':'')+'>›</span></button>'+(o?'<div class="tb">'+t[3]+'</div>':'')+'</div>'});
  return h+'</div>';
}
var TERMS_KEY="mi:terms:1";
function termsGate(force){
  var ok=false;try{ok=localStorage.getItem(TERMS_KEY)==="1"}catch(e){}
  if(ok&&!force)return;if(document.querySelector(".terms"))return;
  var o=document.createElement("div");o.className="terms";
  o.innerHTML='<div class="tbox"><h2>Terms of Use / Termos de Uso</h2><div class="tscroll">'
  +'<h3>English</h3><p>By using My Ireland you agree that the information you type (such as expenses, notices, messages and your profile), and the images and documents you upload, are stored in the app so it can work for you and the people in your house. Your name and photo may be shown to the people in your house and in the chats you use.</p><p><b>None of this information is used for commercial purposes</b>: it is not sold, rented or used for advertising.</p><p><b>Respect rules:</b> prejudice or discrimination of any kind is not allowed. Do not post about politics, football/sports teams, religion or anything else that may provoke arguments or conflict. Never share private data such as bank details or addresses. Content that breaks these rules may be removed and access may be blocked.</p>'
  +'<h3>Portugu\u00eas (Brasil)</h3><p>Ao usar o My Ireland voc\u00ea concorda que as informa\u00e7\u00f5es digitadas (como despesas, avisos, mensagens e seu perfil), e as imagens e documentos enviados, sejam armazenados no app para que ele funcione para voc\u00ea e para as pessoas da sua casa. Seu nome e foto podem aparecer para as pessoas da sua casa e nos chats que voc\u00ea usar.</p><p><b>Nenhuma dessas informa\u00e7\u00f5es \u00e9 usada para fins comerciais</b>: nada \u00e9 vendido, alugado ou usado para publicidade.</p><p><b>Regras de respeito:</b> n\u00e3o \u00e9 permitido nenhum tipo de preconceito ou discrimina\u00e7\u00e3o. N\u00e3o fale de pol\u00edtica, times de futebol/esportes, religi\u00e3o ou qualquer assunto que possa provocar desaven\u00e7a. Nunca compartilhe dados privados, como dados banc\u00e1rios ou endere\u00e7os. Conte\u00fados que violem estas regras podem ser removidos e o acesso pode ser bloqueado.</p>'
  +'</div><button class="btn" id="terms_ok">'+(force?"Close / Fechar":"I agree / Eu aceito")+'</button></div>';
  document.body.appendChild(o);document.body.style.overflow="hidden";
  $("terms_ok").onclick=function(){if(!force){try{localStorage.setItem(TERMS_KEY,"1")}catch(e){}}o.remove();document.body.style.overflow=""};
}
function viewMsg(){
  var h='<div class="card"><div class="mut">Write to the app administrator: a question, a problem or an idea. Your name, email, phone and house are sent along so he can help you.</div><textarea id="ms_t" rows="5" maxlength="2000" placeholder="Your message…" style="width:100%;margin-top:10px"></textarea><button class="btn" id="ms_s">Send message</button></div>';
  var l=msgsMine.slice().sort(function(a,b){return (b.quando||0)-(a.quando||0)});
  if(l.length)h+='<div class="dh">Sent</div>'+l.map(function(m){return '<div class="card"><div class="mut">'+esc(dt(m.quando))+(m.lida?' · read':'')+'</div><div class="nt" style="margin-top:4px">'+esc(m.texto)+'</div>'+(m.resposta?'<div class="owe" style="margin-top:10px"><b>Reply from the admin</b><div>'+esc(m.resposta)+'</div></div>':'')+'</div>'}).join("");
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'');
}
function sendMsg(){var tx=$("ms_t").value.trim();if(!tx){toast("Write your message first");return}var pf=perfil||{};
  db.f.collection("mensagens").add({uid:user.uid,email:user.email||"",nome:pf.nomeCompleto||user.displayName||"",telefone:pf.telefone||"",casaId:pf.casaId||"",membros:members.length,texto:tx.slice(0,2000),quando:Date.now(),versao:(typeof APP_VERSION==="undefined"?"":APP_VERSION),ua:navigator.userAgent.slice(0,200),lida:false}).then(function(){toast("Message sent ✅");render()}).catch(function(){msg="Couldn't send the message.";render()})}
function appUrl(){return location.origin+location.pathname.replace(/[^\/]*$/,"")}
function sheetShareApp(){var url=appUrl(),t="My Ireland 🇮🇪 · split bills, notices and chat with the people you live with. Try it: "+url;
  openSheet('<div class="sh-h"><span class="ci xl" style="--c:var(--ac)">📤</span><div><div class="hd" style="font-size:17px">Share My Ireland</div><div class="mut">Send the link to friends</div></div></div><span class="cod" style="font-size:14px;letter-spacing:.02em">'+esc(url)+'</span><div class="row"><button class="sm go" data-x="wa">WhatsApp</button><button class="sm" data-x="sh">More…</button><button class="sm" data-x="cp">Copy link</button></div>',function(o){
    o.querySelector('[data-x="wa"]').onclick=function(){window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")};
    o.querySelector('[data-x="sh"]').onclick=function(){if(navigator.share)navigator.share({title:"My Ireland",text:t,url:url}).catch(function(){});else window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")};
    o.querySelector('[data-x="cp"]').onclick=function(){copyTxt(url)}})}
function bindExtra(v){
  var each=function(sel,fn){Array.prototype.forEach.call(v.querySelectorAll(sel),fn)};
  each("[data-sa]",function(b){b.onclick=sheetShareApp});
  each("[data-terms]",function(b){b.onclick=function(){termsGate(true)}});
  each("[data-tu]",function(b){b.onclick=function(){var i=+b.getAttribute("data-tu");tutOpen=tutOpen===i?-1:i;render()}});
  each("[data-pv]",function(b){b.onclick=function(){var q2=b.getAttribute("data-pv").split("|");tentaAplicar(q2[0],q2[1])}});
  var po=$("pd_ok");if(po)po.onclick=enviaDivisao;var px=$("pd_x");if(px)px.onclick=function(){pdraft=null;render()};
  var pk=$("pf_pick");if(pk)pk.onclick=function(){var i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=function(){var f=i.files&&i.files[0];if(f)resizeFoto(f,function(u){profFoto=u;$("pf_box").innerHTML=fotoHtml(u,"");$("pf_del").style.display="";pk.textContent="Change photo"})};i.click()};
  var pdl=$("pf_del");if(pdl)pdl.onclick=function(){profFoto="";$("pf_box").innerHTML=fotoHtml("",($("pf_n").value||"?"));pdl.style.display="none";$("pf_pick").textContent="Add photo"};
  var ps=$("pf_s");if(ps)ps.onclick=savePerfil;
  var ad=$("acc_del");if(ad)ad.onclick=apagarConta;
  var ms=$("ms_s");if(ms)ms.onclick=sendMsg;
  var lr=$("lg_r");if(lr)lr.onclick=function(){logsHOk=false;render();loadLogsH()};
  if(tab!=="log")logsHOk=false;
  if(tab==="log"&&!logsHOk&&!logsHBusy&&db&&db.root)loadLogsH();
}
function delQ(q){return q.get().then(function(sn){return Promise.all(sn.docs.map(function(d){return d.ref.delete()}))})}
function wipeCasa(id){var ref=db.f.collection("casas").doc(id),cols=["lancamentos","historico","notas","eventos","cardapio","fixas","config","logs","chat","propostas","conjuntas"];
  return Promise.all(cols.map(function(c){return delQ(ref.collection(c))})).then(function(){return ref.collection("arquivos").get()}).then(function(sn){return Promise.all(sn.docs.map(function(d){return delQ(d.ref.collection("partes")).then(function(){return d.ref.delete()})}))}).then(function(){return ref.collection("membros").doc(user.uid).delete()})}
function apagarConta(){
  if(!confirm("Delete your account? Your profile, your personal house and your messages will be erased. In shared houses you simply leave: what is already recorded there stays for the others."))return;
  if(!confirm("This cannot be undone. Delete everything now?"))return;
  var uid=user.uid,ind=perfil&&perfil.casaIndividual,cur=perfil&&perfil.casaId,f=db.f;busyCasa=true;
  user.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider()).then(function(){toast("Deleting…");
    if(cur&&cur!==ind){var cr=f.collection("casas").doc(cur);return delQ(cr.collection("chat").where("uid","==",uid)).then(function(){return cr.collection("membros").doc(uid).delete()})}})
  .then(function(){return ind?wipeCasa(ind):null})
  .then(function(){return delQ(f.collection("chatGeral").where("uid","==",uid))})
  .then(function(){return delQ(f.collection("mensagens").where("uid","==",uid))})
  .then(function(){return f.collection("publicos").doc(uid).delete()})
  .then(function(){return db.perfis.doc(uid).delete()})
  .then(function(){return user.delete()})
  .then(function(){try{sessionStorage.clear();localStorage.clear()}catch(e){}return f.terminate().then(function(){return f.clearPersistence()}).catch(function(){})})
  .then(function(){location.reload()},function(e){busyCasa=false;msg="Couldn't finish deleting the account ("+((e&&e.code)||(e&&e.message)||"error")+"). Try again.";render()});
}
function authErr(e){var c=e&&e.code||"";
  if(c==="auth/unauthorized-domain")return "Domain not authorised. In Firebase: Authentication → Settings → Authorized domains → add "+location.host+".";
  if(c==="auth/operation-not-allowed")return "Google sign-in isn't enabled. In Firebase: Authentication → Sign-in method → Google → Enable.";
  if(c==="auth/popup-blocked")return "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.";
  if(c==="auth/popup-closed-by-user"||c==="auth/cancelled-popup-request")return "Sign-in cancelled.";
  return "Couldn't sign in ("+(c||(e&&e.message)||"error")+").";
}
function viewLogin(){return '<div class="card login">'+FLAG+'<h2>My Ireland</h2><div class="mut">Expenses, bills and household notices in one place. Sign in with your Google account.</div><button class="btn" id="g_in">Sign in with Google</button>'+(/FBAN|FBAV|Instagram|Messenger|MicroMessenger|Line\//i.test(navigator.userAgent)?'<div class="warn" style="margin:14px 0 0;text-align:left">Google sign-in does not work inside this app. Open the link in Chrome or Safari.</div>':'')+'<div class="mut" style="margin-top:14px;font-size:12px">By signing in you agree that your name and photo are shown to the people in your house and in the chats you use. You can delete your account at any time in More → Account.</div>'+(authMsg?'<div class="warn" style="margin:14px 0 0;text-align:left">'+esc(authMsg)+'</div>':'')+'</div>'}
function viewCasa(){var nm=user.displayName?user.displayName.split(" ")[0]:"";
  return '<div class="card login">'+FLAG+'<h2>Welcome'+(nm?', '+esc(nm):'')+'</h2><div class="mut">Where do you want to keep your expenses and notices?</div><label>I have a house code'+hq("joincode")+'</label><input id="cs_code" placeholder="XXXXX-XXXXX" autocapitalize="characters" autocomplete="off" value="'+esc(joinCode)+'"><button class="btn" data-cs="join">Join house</button><div class="sep">or</div><button class="btn alt" data-cs="new" style="margin-top:0">Create a house</button><div class="mut" style="margin-top:6px">You get a code to share with the people you live with.</div><div class="sep">or</div><button class="btn alt" data-cs="solo" style="margin-top:0">Just me</button><div class="mut" style="margin-top:6px">A personal house. You can join a shared one later in More.</div>'+(casaMsg?'<div class="warn" style="margin:14px 0 0;text-align:left">'+esc(casaMsg)+'</div>':'')+'<button class="sm" id="g_out2">Sign out</button></div>'}
function viewWho(){var taken=members.filter(function(m){return m.id!==user.uid&&m.pid}).map(function(m){return m.pid}),act=cfg.pessoas.filter(function(p){return p.ativo!==false&&taken.indexOf(p.id)<0});
  return '<div class="card"><div class="hd" style="font-size:18px">Who are you?'+hq("whoru")+'</div><div class="mut" style="margin:4px 0 12px">Signed in as '+esc(user.email||"")+'. '+(act.length?'Pick your name in this house, or add yourself.':'Add yourself to this house.')+'</div>'+(act.length?'<div class="who">'+act.map(function(p){return '<button data-iam="'+esc(p.id)+'">'+av(p.id)+'<small>'+esc(p.nome)+'</small></button>'}).join("")+'</div><div class="sep">or</div>':'')+'<label>Add me as a new person</label><input id="me_new" placeholder="Your name" value="'+esc(firstName())+'"><button class="btn" id="me_add">Add me</button><button class="sm" id="g_out2" style="margin-top:14px">Sign out</button></div>'}
function setMe(pid){logAct("vinculo",(P(pid)||{}).nome||pid);db.collection("membros").doc(user.uid).set({pid:pid},{merge:true}).catch(function(){toast("Couldn't link the account")})}
function bindAuth(v){
  var g=$("g_in");if(g)g.onclick=function(){authMsg="";var tc=google.accounts.oauth2.initTokenClient({client_id:"199028481809-aipaa1cgu9tv7h6nu0ed99qn82ge8ps4.apps.googleusercontent.com",scope:"openid email profile",callback:function(r){if(r.error){authMsg=r.error;render();return}db.auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(null,r.access_token)).catch(function(e){authMsg=authErr(e);render()})},error_callback:function(){authMsg="Sign-in cancelled";render()}});tc.requestAccessToken({prompt:"select_account"})};
  var o=$("g_out2");if(o)o.onclick=signOut;
  var cc=$("cs_code");if(cc)cc.oninput=function(){joinCode=cc.value};
  var ma=$("me_add");if(ma)ma.onclick=function(){var n=$("me_new").value.trim();if(!n){toast("Enter your name");return}var id="p"+Date.now().toString(36);addPessoa(n,id);setMe(id)};
  Array.prototype.forEach.call(v.querySelectorAll("[data-cs]"),function(b){b.onclick=function(){casaAct(b.getAttribute("data-cs"))}});
  var ms=$("me_sel");if(ms)ms.onchange=function(){setMe(ms.value)};
  Array.prototype.forEach.call(v.querySelectorAll("[data-iam]"),function(b){b.onclick=function(){setMe(b.getAttribute("data-iam"))}});
}
var SUBS=["travel","trp","pais","plc","food","ov","trans","cmp","viag","cobr","env","preco","bkp","meta","gast","sal","chk","docs","fx","pessoas","tema","orc","conta","fixas","arq","hist","doar","casa","perfil","log","msg","tut","mapa","tarefas"];
var doarOpt="";
function copyTxt(t){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast("Copied ✅")}).catch(function(){toast(t)});else toast(t)}
function viewDoar(){
  var h='<div class="card"><div class="hd" style="font-size:17px">💚 Support My Ireland</div><div class="mut" style="margin-top:6px">This is a donation, completely optional. Only if you want to and can: it helps keep the app online. Thank you!</div></div>';
  h+='<div class="chips" style="margin-bottom:12px"><button class="chip'+(doarOpt==="pix"?" on":"")+'" data-do="pix">Pix (Brazil)</button><button class="chip'+(doarOpt==="eur"?" on":"")+'" data-do="eur">EUR account</button></div>';
  var nm='José Sérgio Praxedes Medina Novello';
  if(doarOpt==="pix")h+='<div class="card"><div class="mut">Pix key</div><span class="cod" style="font-size:22px;letter-spacing:.08em">19992346159</span><div class="mut" style="text-align:center">'+esc(nm)+'</div><div class="row" style="margin-top:10px"><button class="sm go" data-cp="19992346159">Copy key</button></div></div>';
  if(doarOpt==="eur")h+='<div class="card"><div class="mut">IBAN</div><span class="cod" style="font-size:19px;letter-spacing:.06em">BE27 9051 3928 8973</span><div class="mut" style="text-align:center">'+esc(nm)+'</div><div class="row" style="margin-top:10px"><button class="sm go" data-cp="BE27 9051 3928 8973">Copy IBAN</button><button class="sm" data-cp="'+esc(nm)+'">Copy name</button></div></div>';
  return h;
}
/* ---- v1.28: Settling in Ireland (More menu) ---- */
var ieS=null,ieLoading=false,ieDType="Passport";
var IE_CHK=[["pps","🆔","PPS Number","Needed for work, tax and public services"],["irp","🪪","Immigration registration (IRP)","Residence card, if it applies to you"],["bank","🏦","Bank account","For salary and rent"],["sim","📱","Irish SIM card","A local number"],["addr","📬","Proof of address","Utility bill or lease; note your eircode"],["rev","🧾","Revenue MyAccount","Your tax account online"],["gp","🩺","Register with a GP","Find a family doctor near you"],["ins","🛡️","Health insurance","If you want private cover"],["leap","🚌","Leap Card","Cheaper public transport"],["bins","🗑️","Bin collection","Find out your collection days"]];
var IE_DOCS=[["Passport","🛂"],["IRP card","🪪"],["Visa","📄"],["Health insurance","🛡️"],["Lease","🏠"],["Driving licence","🚗"],["Other","📁"]];
function ieKey(){return "mi:ie:"+(user?user.uid:"local")}
var ieDone=false,jLast="",jsal={};
function jointIds(){var mp=me&&P(me);if(!mp||!mp.conj||!mp.grupo)return [];var g=gkey(me);return cfg.pessoas.filter(function(p){return p.ativo!==false&&p.conj&&gkey(p.id)===g}).map(function(p){return p.id})}
function salTotal(){var t=ieGet().sal||0,ids=jointIds();ids.forEach(function(id){if(id!==me)t+=+jsal[id]||0});return t}
function syncJoint(){if(!db||!db.root||!user||!ready||!me||!ieDone||!P(me))return;
  var ids=jointIds(),ver=[],want=null;
  if(ids.length>1){members.forEach(function(m){var e=(m.email||"").toLowerCase();if(e&&ids.indexOf(m.pid)>-1&&ver.indexOf(e)<0)ver.push(e)});ver.sort();if(ver.length>1&&ver.indexOf(myEmail())>-1)want={sal:ieGet().sal||0,ver:ver,atualizado:Date.now()}}
  var key=want?JSON.stringify([want.sal,want.ver]):"";if(key===jLast)return;jLast=key;
  var ref=db.collection("conjuntas").doc(me);(want?ref.set(want):ref.delete()).catch(function(){})}
var ieFor="";
function ieGet(){
  var ik=ieKey();if(ieS&&ieFor!==ik){ieS=null;ieLoading=false;ieDone=false}
  if(!ieS){ieFor=ik;var o=null;try{o=JSON.parse(localStorage.getItem(ieKey())||"null")}catch(e){}
    ieS={chk:(o&&o.chk)||{},docs:(o&&o.docs)||[],fx:(o&&+o.fx)||0,fxd:(o&&o.fxd)||"",sal:(o&&+o.sal)||0,meta:(o&&+o.meta)||0,pr:(o&&o.pr)||[],env:(o&&o.env)||[],pfx:(o&&o.pfx)||[],vis:(o&&o.vis)||[],plc:(o&&o.plc)||[],food:(o&&o.food)||[],wish:(o&&o.wish)||[],trp:(o&&o.trp)||[],org:(o&&o.org)||null,qa:(o&&o.qa)||null};}
  if(db&&db.root&&user&&!ieLoading&&!ieDone){ieLoading=true;var uid=user.uid;db.collection("privado").doc(uid).get().then(function(sn){if(ieKey()!=="mi:ie:"+uid)return;ieDone=true;if(sn.exists){var d=sn.data();ieS={chk:d.chk||{},docs:d.docs||[],fx:+d.fx||0,fxd:d.fxd||"",sal:+d.sal||0,meta:+d.meta||0,pr:d.pr||[],env:d.env||[],pfx:d.pfx||[],vis:d.vis||[],plc:d.plc||[],food:d.food||[],wish:d.wish||[],trp:d.trp||[],org:d.org||null,qa:d.qa||null};try{localStorage.setItem(ieKey(),JSON.stringify(ieS))}catch(e){}}rq()}).catch(function(){ieDone=true})}
  return ieS}
function ieSave(){var o=ieGet();try{localStorage.setItem(ieKey(),JSON.stringify(o))}catch(e){}
  if(db&&db.root&&user&&ieDone)db.collection("privado").doc(user.uid).set(o).catch(function(){})}
var IE_ISO={"€":"EUR","£":"GBP","$":"USD"},fxBusy=false,fxErr="";
function ieFetchFx(force){var s=ieGet(),b=IE_ISO[cfg.cur]||(/^[A-Z]{3}$/.test(cfg.cur)?cfg.cur:"");if(fxBusy||!b||(!force&&s.fxd===today()))return;fxBusy=true;fxErr="";
  fetch("https://api.frankfurter.dev/v1/latest?base="+b+"&symbols=BRL").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var n=j&&j.rates&&+j.rates.BRL;if(!(n>0))throw 0;s.fx=Math.round(n*10000)/10000;s.fxd=today();ieSave()}).catch(function(){fxErr="Couldn't get today's rate. Type it manually."}).then(function(){fxBusy=false;render()})}
function ieNum(v){var n=parseFloat(String(v).replace(",","."));return isFinite(n)&&n>0?n:0}
function ieR(n){return n.toLocaleString("en-IE",{minimumFractionDigits:2,maximumFractionDigits:2})}
function ieDays(d){return Math.round((new Date(d+"T12:00:00")-new Date(today()+"T12:00:00"))/864e5)}
function ieDoneN(){var c=ieGet().chk;return IE_CHK.filter(function(x){return c[x[0]]}).length}
function ieAlerts(){return ieGet().docs.filter(function(d){return ieDays(d.venc)<=60}).length}
function ieMaisRows(it){var s=ieGet(),dn=s.docs.length;
  return it("sal","💰","Monthly salary",s.sal?fmt(s.sal)+(jointIds().length>1?" · shared with your joint account":" · only you can see it"):"Private · only you can see it","")+it("trans","🚌","Dublin transport","Bus, Luas, DART and Leap Card links","")+it("env","💸","Money sent to Brazil",s.env.length?s.env.length+(s.env.length>1?" transfers":" transfer")+" saved":"Amount sent and the rate you got","")+it("preco","🏷️","Price book",s.pr.length?s.pr.length+" prices saved":"Find the cheapest store for each item","")+it("meta","🐷","Savings goal and forecast",s.meta?"Goal "+fmt(s.meta)+" per month":"Set a goal and see how the month will end","")+it("chk","✅","Arrival checklist",ieDoneN()+" of "+IE_CHK.length+" done","")+it("docs","🪪","Documents and expiry dates",dn?dn+(dn>1?" documents":" document"):"Passport, IRP, insurance, lease",ieAlerts()||"")+it("fx","💱","Currency converter",s.fx?"1 "+esc(cfg.cur)+" = R$ "+ieR(s.fx):esc(cfg.cur)+" ⇄ R$","")}
function viewChk(){var s=ieGet(),n=ieDoneN(),pc=Math.round(n/IE_CHK.length*100);
  return '<div class="mut intro">The usual first steps after arriving. Tick them off as you go.</div><div class="card"><div class="top" style="display:flex;justify-content:space-between"><b>'+n+' of '+IE_CHK.length+' done</b><span class="mut">'+pc+'%</span></div><div class="bar" style="margin-top:8px"><i style="width:0;background:var(--ac)" data-bw="'+pc+'"></i></div></div><div class="lst">'+IE_CHK.map(function(x){var d=!!s.chk[x[0]];return '<div class="rw"><div class="rw-m">'+ci([0,x[1],"","#7fae8d"])+'<div class="rw-t"><div class="hd"'+(d?' style="text-decoration:line-through;opacity:.6"':'')+'>'+x[2]+'</div><div class="mut">'+x[3]+'</div></div><button class="sm'+(d?'':' go')+'" data-ick="'+x[0]+'">'+(d?'Done ✓':'Mark done')+'</button></div></div>'}).join("")+'</div>'}
function viewDocs(){var s=ieGet(),l=s.docs.slice().sort(function(a,b){return a.venc.localeCompare(b.venc)}),h='<div class="mut intro">Keep track of when your documents expire. The More menu shows a badge when one is close.</div>';
  if(!l.length)h+='<div class="card empty">No documents yet.</div>';
  else h+='<div class="lst">'+l.map(function(d){var dd=ieDays(d.venc),ic=(IE_DOCS.filter(function(t){return t[0]===d.tipo})[0]||IE_DOCS[6])[1],st=dd<0?"⚠️ expired "+(-dd)+(dd===-1?" day":" days")+" ago":dd===0?"⚠️ expires today":dd<=60?"⏰ in "+dd+(dd===1?" day":" days"):"in "+dd+" days";
    return '<div class="rw"><div class="rw-m">'+ci([0,ic,"","#6f93c4"])+'<div class="rw-t"><div class="hd">'+esc(d.nome)+'</div><div class="mut">Expires '+br(d.venc)+' · '+st+'</div></div><button class="sm" data-dr="'+esc(d.id)+'">Remove</button></div></div>'}).join("")+'</div>';
  h+='<div class="dh">Add document</div><div class="card"><select id="dc_t">'+IE_DOCS.map(function(t){return '<option value="'+t[0]+'"'+(t[0]===ieDType?' selected':'')+'>'+t[1]+' '+t[0]+'</option>'}).join("")+'</select><input id="dc_n" placeholder="Name (optional)" style="margin-top:8px"><label>Expiry date</label><input id="dc_d" type="date"><button class="btn" id="dc_add">Save</button></div><button class="mrow" data-go="arq" style="margin-top:10px"><span class="mi-i">📁</span><span class="mi-t"><b>Keep the scan in Files</b><small>Upload a photo or PDF of the document</small></span><span class="chev">›</span></button>';
  return h+(msg?'<div class="warn">'+esc(msg)+'</div>':'')}
function myShare(x){var g=me?gkey(me):"",d=x.div||LEG,s=0;for(var id in d)if(!g||gkey(id)===g)s+=d[id];return Math.round(x.valor*s)}
function viewSal(){var s=ieGet(),own=s.sal||0,sal=salTotal(),jn=jointIds().filter(function(id){return id!==me}),m=mon,sp=itemsAll.filter(function(x){return isC(x)&&(x.data||"").slice(0,7)===m}).reduce(function(t,x){return t+myShare(x)},0);
  var h='<div class="mut intro">'+(jn.length?'Your monthly take-home pay. Because of the joint account, the salaries of everyone in the group are added together and each of you sees the total.':'Your monthly take-home pay. It is private: only you see it, nobody else in the house.')+'</div><div class="card"><label>Your monthly salary ('+esc(cfg.cur)+')</label><input id="sal_v" inputmode="decimal" placeholder="0.00" value="'+(own?esc((own/100).toFixed(2)):"")+'"><div class="mut" style="margin-top:6px">Saved automatically when you leave the field.</div></div>'+(jn.length?'<div class="card"><div class="kvs">'+jn.map(function(id){return '<div><span>'+esc(P(id)?P(id).nome:"?")+'</span><b>'+fmt(+jsal[id]||0)+'</b></div>'}).join("")+'<div><span>Total (joint)</span><b>'+fmt(sal)+'</b></div></div></div>':'');
  if(!sal)return h;
  var left=sal-sp,pc=Math.min(100,Math.max(0,Math.round(sp/sal*100)));
  h+='<div class="dh">'+esc(mlabel(m))+'</div><div class="card"><div class="kvs"><div><span>Salary</span><b>'+fmt(sal)+'</b></div><div><span>Your share of expenses</span><b>'+fmt(sp)+' · '+Math.round(sp/sal*100)+'%</b></div><div><span>Left</span><b class="'+(left<0?"neg":"pos")+'">'+(left<0?"−":"")+fmt(Math.abs(left))+'</b></div></div><div class="bar" style="margin-top:10px"><i style="width:0;background:'+(left<0?"var(--bad,#c26f6f)":"var(--ac)")+'" data-bw="'+pc+'"></i></div></div>';
  return h}
function viewFx(){var s=ieGet(),r=s.fx,c=esc(cfg.cur);ieFetchFx(false);var h='<div class="mut intro">Compare prices and plan transfers. The rate is updated automatically once a day (reference rate, may differ from your bank). You can also type your own.</div><div class="card"><label>Rate: R$ for 1 '+c+'</label><input id="fx_r" inputmode="decimal" placeholder="0.00" value="'+(r?esc(String(r)):"")+'"><div class="row" style="margin-top:8px"><button class="sm go" id="fx_u">'+(fxBusy?"Updating…":"Update now")+'</button></div><div class="mut" style="margin-top:6px">'+(fxErr?esc(fxErr):s.fxd?"Updated "+br(s.fxd):"")+'</div></div>';
  if(!r)return h;
  var tot=items.filter(function(x){return isC(x)&&(x.data||"").slice(0,7)===today().slice(0,7)}).reduce(function(t,x){return t+(+x.valor||0)},0)/100;
  h+='<div class="card"><div class="row"><div style="flex:1"><label>'+c+'</label><input id="fx_a" inputmode="decimal" placeholder="0.00"></div><div style="flex:1"><label>R$</label><input id="fx_b" inputmode="decimal" placeholder="0.00"></div></div></div>';
  h+='<div class="lst">'+[10,50,100,250,500,1000].map(function(v){return '<div class="rw"><div class="rw-m"><div class="rw-t"><div class="hd">'+c+v+'</div></div><div class="amt">R$ '+ieR(v*r)+'</div></div></div>'}).join("")+'</div>';
  h+='<div class="dh">This month</div><div class="card"><div class="rw-m"><div class="rw-t"><div class="hd">Expenses so far</div><div class="mut">'+c+ieR(tot)+'</div></div><div class="amt">R$ '+ieR(tot*r)+'</div></div></div>';
  return h}
function bindIe(v){
  var each=function(sel,fn){Array.prototype.forEach.call(v.querySelectorAll(sel),fn)};
  each("[data-ick]",function(b){b.onclick=function(){var s=ieGet(),k=b.getAttribute("data-ick");if(s.chk[k])delete s.chk[k];else s.chk[k]=1;ieSave();render()}});
  var da=$("dc_add");if(da){$("dc_t").onchange=function(){ieDType=this.value};da.onclick=function(){var s=ieGet(),tp=$("dc_t").value,nm=$("dc_n").value.trim(),dv=$("dc_d").value;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(dv)){msg="Choose the expiry date.";render();return}
    msg="";s.docs.push({id:"d"+Date.now(),tipo:tp,nome:(nm||tp).slice(0,60),venc:dv});ieSave();toast("Document saved ✅");render()}}
  each("[data-dr]",function(b){b.onclick=function(){var s=ieGet(),id=b.getAttribute("data-dr"),d=s.docs.filter(function(x){return x.id===id})[0];if(!d||!confirm("Remove "+d.nome+"?"))return;s.docs=s.docs.filter(function(x){return x.id!==id});ieSave();render()}});
  var sv=$("sal_v");if(sv)sv.onchange=function(){var s3=ieGet();s3.sal=Math.max(0,toCents(sv.value));ieSave();toast("Saved ✅");render()};
  each("[data-pbr]",function(b){b.onclick=function(){var s=ieGet(),id=b.getAttribute("data-pbr");s.pr=s.pr.filter(function(x){return x.id!==id});ieSave();render()}});
  var pba=$("pb_add");if(pba)pba.onclick=function(){var n=$("pb_i").value.trim(),st=$("pb_s").value.trim(),p=toCents($("pb_p").value);if(!n||!st||p<=0){msg="Enter the item, the store and the price.";render();return}msg="";var s=ieGet();s.pr.push({id:"r"+Date.now(),i:pbKey(n),n:n.slice(0,60),s:st.slice(0,40),p:p,d:today()});s.pr=s.pr.slice(-500);ieSave();toast("Price saved ✅");render()};
  each("[data-envr]",function(b){b.onclick=function(){if(!confirm("Remove this transfer?"))return;var s=ieGet(),id=b.getAttribute("data-envr");s.env=s.env.filter(function(x){return x.id!==id});ieSave();render()}});
  var ena=$("en_add");if(ena)ena.onclick=function(){var a=toCents($("en_a").value),b=toCents($("en_b").value),f=toCents($("en_f").value),d=$("en_d").value;if(a<=0||b<=0||!/^\d{4}-\d{2}-\d{2}$/.test(d)){msg="Enter the date, the amount sent and the amount received.";render();return}msg="";var s=ieGet();var pa2=0,pb2=0;s.env.forEach(function(e){pa2+=e.a;pb2+=e.b});var cm=pa2?Math.round((b/a/(pb2/pa2)-1)*1000)/10:null;s.env.push({id:"t"+Date.now(),d:d,a:a,b:b,f:Math.max(0,f)});s.env=s.env.slice(-500);ieSave();toast("Transfer saved ✅"+(cm===null?"":cm>=0?" · "+cm+"% better than your average":" · "+Math.abs(cm)+"% worse than your average"));render()};
  each("[data-rm]",function(b){b.onclick=function(){var p=b.getAttribute("data-rm").split(","),de=P(p[0]),pa=P(p[1]),val=+p[2],since=p[3]||"",pg=pa&&pa.pag?"\nPayment details: "+pa.pag:"";
    var t="Hi "+(de?de.nome:"")+"! \ud83d\udc4b Friendly reminder from My Ireland: you owe "+(pa?pa.nome:"")+" "+fmt(val)+(since?" (since "+br(since)+")":"")+"."+pg+"\nThanks!";
    if(navigator.share){navigator.share({text:t}).catch(function(){})}else window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")}});
  each("[data-ext]",function(b){b.onclick=function(){window.open(b.getAttribute("data-ext"),"_blank","noopener")}});
  var cma=$("cm_a"),cmb=$("cm_b");if(cma)cma.onchange=function(){cmpA=cma.value;render()};if(cmb)cmb.onchange=function(){cmpB=cmb.value;render()};
  each("[data-vg]",function(b){b.onclick=function(){var k=b.getAttribute("data-vg");vgOpen[k]=!vgOpen[k];render()}});
  var bkd=$("bk_dl");if(bkd)bkd.onclick=exportBackup;
  var bkf=$("bk_f");if(bkf)bkf.onchange=function(){var f=bkf.files&&bkf.files[0];if(f)importBackup(f)};
  var mt=$("mt_v");if(mt)mt.onchange=function(){var s4=ieGet();s4.meta=Math.max(0,toCents(mt.value));ieSave();toast("Saved ✅");render()};
  var hc=$("hg_csv");if(hc)hc.onclick=exportCsv;
  var fu=$("fx_u");if(fu)fu.onclick=function(){ieFetchFx(true)};
  var fr=$("fx_r");if(fr)fr.onchange=function(){var s2=ieGet();s2.fx=ieNum(fr.value);s2.fxd=today();ieSave();render()};
  var fa=$("fx_a"),fb=$("fx_b"),rt=ieGet().fx;
  if(fa&&fb&&rt){fa.oninput=function(){var n=ieNum(fa.value);fb.value=n?(n*rt).toFixed(2):""};fb.oninput=function(){var n=ieNum(fb.value);fa.value=n?(n/rt).toFixed(2):""}}
}
function helpKey(){return tab==="avisos"&&avView==="cal"?"cal":tab}
function ptitle(){return tab==="nova"&&editId?"Edit expense":({lista:"Expenses",div:"Expenses",nova:"New expense",avisos:avView==="cal"?"Calendar":"Noticeboard",mais:"More",travel:"Travel",pessoas:"People",tema:"Appearance",orc:"Limits",doar:"Support the app",conta:"Account",casa:"My house",perfil:"My profile",log:"History",msg:"Message the admin",fixas:"Recurring bills",arq:"Files",hist:"Bin",gast:"Spending history",meta:"Savings goal",cobr:"Who owes you",cmp:"Compare months",trans:"Dublin transport",viag:"Trips and events",env:"Money sent to Brazil",preco:"Price book",bkp:"Backup",tut:"Tutorial",chk:"Arrival checklist",docs:"Documents",fx:"Currency",sal:"Monthly salary",ov:"Monthly overview",pais:"Countries visited",plc:"Places and photos",food:"Food list",trp:"Trip planner",mapa:"Map",tarefas:"Chores"})[tab]||""}
function render(){
  var soft=rqSoft;rqSoft=false;
  var rf=!!(document.activeElement&&document.activeElement.id==="n_t");
  refMap=null;
  if(tab!==shownTab){shownTab=tab;if(!popping){try{history.pushState({t:tab},"")}catch(e){}}}popping=false;
  if(tab!=="nova"){pre=null;preViag="";catT=false;whoT=false;sdraft=[];sopen=false;dyOn=false;dyD={};dyTot=30}
  if(tab!=="mapa"){mpFit=true;mpPick=false;mpSel=""}
  if(tab!=="fixas"){fxPriv=false;fxParts=null;fxVar=false}
  items=itemsAll.filter(visX);
  if(ready&&me&&(notas.length||evs.length||fxAll().length))checkRem();
  $("warn").innerHTML=local?'<div class="warn">No connection to Firebase (or firebase-config.js has not been filled in yet). Check the setup steps.</div>':"";
  $("mlb").textContent=all?"All months":mlabel(mon);
  var sm=(tab==="lista"||tab==="div");document.querySelector(".mon").style.display=sm?"":"none";$("allb").style.display=sm?"":"none";
  var ab=$("allb");ab.textContent=all?"All ✓":"View all";ab.className="all"+(all?" on":"");
  var sub=SUBS.indexOf(tab)>-1,hl=sub?"mais":tab==="div"?"lista":tab,nb=nBadge();
  var t=[["inicio",'<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',"Home"],["lista",'<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',"Expenses"],["nova",'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',"Add"],["avisos",'<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',"Notices"],["mais",'<svg viewBox="0 0 24 24"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',"More"]];
  var qn=qCounts(),qcz={shop:qn.sh,fixas:qn.fx,docs:ieAlerts()},sl=qaKeys().map(function(k,i){var o=qaOpt(k);return [k==="shop"||k==="cal"?"avisos":k,o[1],o[2],k==="cal"?"cal":k==="shop"?"board":"",k==="shop"?"lista":"",qcz[k]||0,i]}).concat([["conta","⚙️","Account","","",0,-1]]);
  var navH='<div class="nsec nbrand"><svg class="flag" viewBox="0 0 30 20"><rect width="10" height="20" fill="#169B62"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#FF883E"/></svg>My Ireland</div>'+t.map(function(x){return '<button data-t="'+x[0]+'" class="'+(x[0]==="nova"?"fab ":"")+(hl===x[0]?"on":"")+'"><span>'+x[1]+'</span>'+x[2]+(x[0]==="avisos"&&nb?'<i class="bdg">'+nb+'</i>':'')+'</button>'}).join("")+'<div class="nsec nh">Shortcuts<button type="button" class="nedit" data-qedit="1" title="Change shortcuts" aria-label="Change shortcuts">✏️</button></div>'+sl.map(function(x){var on=tab===x[0]&&(x[0]!=="avisos"||(x[3]==="cal"&&avView==="cal"));return '<button data-t="'+x[0]+'" class="nsec nl'+(on?' on':'')+'"'+(x[3]?' data-av="'+x[3]+'"':'')+(x[4]?' data-nt="'+x[4]+'"':'')+(x[6]>-1?' data-qi="'+x[6]+'" title="Right-click to change this shortcut"':'')+'><span>'+x[1]+'</span>'+x[2]+(x[5]?'<i class="bdg">'+x[5]+'</i>':'')+'</button>'}).join("");if(navH!==navLast){navLast=navH;$("nav").innerHTML=navH}
  if(!$("nav").onclick){$("nav").oncontextmenu=function(ev){var b=ev.target.closest("[data-qi]");if(!b)return;ev.preventDefault();sheetQa(+b.getAttribute("data-qi"))};$("nav").onclick=function(ev){if(ev.target.closest("[data-qedit]")){sheetQaAll();return}var b=ev.target.closest("button[data-t]");if(!b)return;lim=40;tab=b.getAttribute("data-t");msg="";if(b.hasAttribute("data-av"))avView=b.getAttribute("data-av");else if(tab==="avisos"&&isDesk())avView="board";if(b.hasAttribute("data-nt"))ntype=b.getAttribute("data-nt");if(tab!=="nova")editId="";render();window.scrollTo(0,0)}}
  var v=$("view"),vh0=v._vh;v._vh="";
  if(local&&!cfg.pessoas.length){cfg.pessoas=[{id:"p0",nome:"You",pct:100,grupo:"",ativo:true}];pmap=null;me=me||"p0"}
  var gate=db&&(needAuth||(user&&(needCasa()||needWho())));
  $("nav").style.display=gate?"none":"";chatSync(!!(db&&user&&ready&&!gate));
  if(db&&needAuth){v.innerHTML=viewLogin();bindAuth(v);return}
  if(!ready){v.innerHTML='<div class="sk"></div><div class="sk"></div><div class="sk s"></div>';return}
  if(db&&user&&needCasa()){v.innerHTML=viewCasa();bindAuth(v);return}
  if(db&&user&&needWho()){v.innerHTML=viewWho();bindAuth(v);return}
  var list=items.filter(inPeriod),listAll=itemsAll.filter(inPeriod),tch=v.getAttribute("data-tab")!==tab;v.setAttribute("data-tab",tab);v.classList.toggle("anim",tch);
  var vh=(tab==="inicio"?"":'<div class="pt">'+(sub?'<button class="back" data-go="'+(["trp","pais","plc","food"].indexOf(tab)>-1?"travel":"mais")+'" aria-label="Back">‹</button>':'')+'<h2>'+esc(ptitle())+'</h2>'+hq(helpKey())+'</div>')+(tab==="inicio"?viewInicio():tab==="nova"?viewNova():tab==="lista"?viewLista(list):tab==="div"?viewDiv(list,listAll):tab==="hist"?viewHist():tab==="avisos"?avSeg()+(avView==="cal"?viewCal():viewAvisos()):tab==="mais"?viewMais():tab==="fixas"?viewFixas():tab==="arq"?viewArq():tab==="pessoas"?viewPessoas():tab==="tema"?viewTema():tab==="orc"?viewOrc():tab==="doar"?viewDoar():tab==="casa"?viewCasaPage():tab==="perfil"?viewPerfil():tab==="log"?viewLog():tab==="msg"?viewMsg():tab==="tut"?viewTut():tab==="gast"?viewGastos():tab==="meta"?viewMeta():tab==="cobr"?viewCobr():tab==="cmp"?viewCmp():tab==="trans"?viewTrans():tab==="viag"?viewViag():tab==="env"?viewEnv():tab==="preco"?viewPreco():tab==="bkp"?viewBkp():tab==="chk"?viewChk():tab==="docs"?viewDocs():tab==="fx"?viewFx():tab==="sal"?viewSal():tab==="ov"?viewOv():tab==="pais"?viewPais():tab==="plc"?viewPlc():tab==="food"?viewFood():tab==="trp"?viewTrp():tab==="travel"?viewTravel():tab==="mapa"?viewMapa():tab==="tarefas"?viewTarefas():viewConta());
  if(soft&&!tch&&vh0===vh){v._vh=vh;syncJoint();return}
  v._vh=vh;v.innerHTML=vh;
  var each=function(sel,fn){Array.prototype.forEach.call(v.querySelectorAll(sel),fn)};
  each(".bar i",function(e){if(!e.hasAttribute("data-bw"))return;var w=e.getAttribute("data-bw")+"%";if(tch)setTimeout(function(){e.style.width=w},30);else{e.style.transition="none";e.style.width=w}});
  each("[data-sc]",function(b){b.onclick=function(){sheetItem(b.getAttribute("data-sc"))}});
  each("[data-sn]",function(b){b.onclick=function(){sheetNota(b.getAttribute("data-sn"))}});
  each("[data-sk]",function(b){b.onclick=function(){var p=b.getAttribute("data-sk").split("|");sheetCat(p[0],p[1])}});
  each("[data-sv]",function(b){b.onclick=sheetSaldos});
  each("[data-sum]",function(b){b.onclick=shareSummary});
  each("[data-fp]",function(b){b.onclick=function(){fp=b.getAttribute("data-fp");lim=40;render()}});
  each(".it",function(e){e.onclick=function(ev){if(ev.target.closest("button,a,input,select,textarea,label,.det"))return;e.classList.toggle("open");var pid=e.getAttribute("data-pid");if(pid){each(".it[data-pid]",function(o){if(o!==e)o.classList.remove("open")});popen=e.classList.contains("open")?pid:""}}});
  if(tab==="nova"){
    var curPays=function(c){if(whos.length>1){var o={};whos.forEach(function(k){o[k]=pamt[k]||0});return o}var o2={};o2[whos[0]]=c;return o2};
    var upd=function(){var c=toCents($("f_v").value),p=$("prev");p.innerHTML=c<=0?"Enter the amount to see the split.":oweFor(curPays(c),c,editDiv())};
    var payChk=function(){var el=$("pchk");if(!el)return;var v=toCents($("f_v").value),s=paySum(),d=v-s;el.className="pchk "+(v>0&&Math.abs(d)<=1?"ok":"bad");el.innerHTML=v<=0?"Enter the total amount above.":Math.abs(d)<=1?"✓ Total matches: "+fmt(s):"Payments add up to "+fmt(s)+" · "+(d>0?"short by ":"over by ")+fmt(Math.abs(d))};
    var fillPay=function(){var val=toCents($("f_v").value);if(whos.length>1&&!pedit){pamt=val>0?defPays(val):{};each("[data-pa]",function(i){var k=i.getAttribute("data-pa");i.value=pamt[k]!=null?(pamt[k]/100).toFixed(2):""})}};
    var drawPay=function(){$("pay_box").innerHTML=payBoxHtml();each("[data-pa]",function(i){i.oninput=function(){pedit=true;pamt[i.getAttribute("data-pa")]=toCents(i.value);payChk();upd()}});var pa=$("pa_auto");if(pa)pa.onclick=function(){pedit=false;fillPay();payChk();upd()};payChk()};
    var selChanged=function(){pedit=false;pamt={};who=whos[0];each("[data-who]",function(x){x.className=whos.indexOf(x.getAttribute("data-who"))>-1?"on":""});var wa=$("w_all");if(wa)wa.className="chip"+(whos.length===groups(true).length?" on":"");drawPay();fillPay();payChk();upd()};
    each("[data-who]",function(b){b.onclick=function(){whoT=true;var k=b.getAttribute("data-who"),i=whos.indexOf(k);if(i>-1){if(whos.length>1)whos.splice(i,1)}else whos.push(k);selChanged()}});
    var wal=$("w_all");if(wal)wal.onclick=function(){whoT=true;whos=groups(true).slice();selChanged()};
    var lastAt=function(pl){pl=String(pl||"").trim().toLowerCase();if(!pl)return null;var b=null;items.forEach(function(x){if(isC(x)&&String(x.local||"").trim().toLowerCase()===pl&&(!b||(x.data||"")>(b.data||"")||((x.data||"")===(b.data||"")&&(x.criado||0)>(b.criado||0))))b=x});return b};
    var fromLast=function(){if(editId)return;var b=lastAt($("f_l").value);if(!b)return;var did=false;
      if(!catT&&b.cat&&b.cat!==cat){cat=b.cat;var cp=$("cat_pick");if(cp)cp.innerHTML=catRow();did=true}
      if(!whoT){var gs2=groups(true),ks=payKeys(b).filter(function(k){return gs2.indexOf(k)>-1});if(ks.length&&ks.join()!==whos.join()){whos=ks;selChanged();did=true}}
      if(did)toast("Filled in from your last visit to "+b.local)};
    var cpk=$("cat_pick");if(cpk)cpk.onclick=pickCat;
    each("[data-st]",function(b){b.onclick=function(){$("f_l").value=b.getAttribute("data-st");fromLast()}});$("f_l").onchange=fromLast;
    var spCb=function(){fillPay();payChk();upd()};
    $("f_v").oninput=function(){fillPay();payChk();upd();sumSplit()};drawPay();paintSplit(spCb);dyBind(spCb);
    var spt=$("sp_t");if(spt)spt.onclick=function(){sopen=!sopen;if(sopen&&!sdraft.length)sdraft=[{n:"",v:"",p:[]}];spt.className="chip"+(sopen?" on":"");paintSplit(spCb);spCb()};
    if(editId||pre){fillPay();payChk();upd()}
    if(!editId)setTimeout(function(){var fv=$("f_v");if(fv&&!fv.value)fv.focus()},80);
    each("[data-pt]",function(b){b.onclick=function(){var id=b.getAttribute("data-pt"),ids=cfg.pessoas.filter(function(p){return p.ativo!==false}).map(function(p){return p.id}),c2=parts?parts.slice():ids.slice(),i=c2.indexOf(id);if(i>-1){if(c2.length<=1)return;c2.splice(i,1)}else c2.push(id);parts=c2.length===ids.length?null:c2;each("[data-pt]",function(x){var on=!parts||parts.indexOf(x.getAttribute("data-pt"))>-1;x.className="chip"+(on?" on":"")});fillPay();payChk();dyPaint(spCb);upd()}});
    var fcn=$("f_c");if(fcn)fcn.onclick=function(){editId="";setWho(me?gkey(me):whos[0]);render()};
    $("f_s").onclick=function(){
      var val=toCents($("f_v").value);if(val<=0){msg="Enter a valid amount.";render();return}
      var pid0=gfirst(whos[0]),pg=null;
      if(whos.length>1){var s=paySum();if(Math.abs(s-val)>1){toast("What each person paid ("+fmt(s)+") must add up to the total ("+fmt(val)+").");return}
        pg={};var big=0;whos.forEach(function(k){var a=pamt[k]||0;if(a>0){pg[gfirst(k)]=a;if(a>big){big=a;pid0=gfirst(k)}}});if(Object.keys(pg).length<2)pg=null}
      var isp=!editId&&sopen?itemSplit(val):null;if(isp&&isp.err){toast(isp.err);return}
      var rf=$("f_r")&&fpFiles($("f_r"))[0],d=$("f_d").value||today(),data={tipo:"compra",pid:pid0,valor:val,data:d,cat:cat,local:$("f_l").value.trim(),itens:$("f_i").value.trim(),div:isp?isp.div:snapDiv(),viag:$("f_t").value.trim().slice(0,40),lanc:me||"",criado:Date.now()};if(isp)data.itd=isp.rows;if(pg)data.pagos=pg;
      if(editId){saveEdit(editId,{pid:data.pid,valor:data.valor,data:d,cat:cat,local:data.local,itens:data.itens,viag:data.viag,pagos:pg||(db?firebase.firestore.FieldValue.delete():null)});msg="";mon=d.slice(0,7);all=false;tab="lista";editId="";setWho(me?gkey(me):whos[0]);render();return}
      msg="";tab="inicio";parts=null;dyOn=false;dyD={};dyTot=30;var svp=save(data,"Saved ✅");if(rf&&db&&user)svp.then(function(ref){if(ref)uploadReceipt(ref.id,rf,data)});sdraft=[];sopen=false;setWho(me?gkey(me):whos[0]);if(!db)return;render();
    };
  }
  if(tab==="avisos"&&avView==="board"){
    bindWho(v,npara);
    each("[data-nt]",function(b){b.onclick=function(){ntype=b.getAttribute("data-nt");each("[data-nt]",function(x){x.className=(x.getAttribute("data-nt")===ntype?"on":"")});$("n_t").placeholder=ntype==="lista"?"Add items: milk, bread, eggs":"Write a notice or reminder…"}});
    each("[data-nopt]",function(b){b.onclick=function(){ntxt=$("n_t").value;nopt=!nopt;render()}});
    var pp=$("n_pin");if(pp)pp.onclick=function(){npin=!npin;pp.className="chip"+(npin?" on":"")};
    var pi=$("n_imp");if(pi)pi.onclick=function(){nimp=!nimp;pi.className="chip"+(nimp?" on":"")};
    var addN=function(){var tx=$("n_t").value.trim();if(!tx){toast("Write the notice first");return}
      var au=(db&&user&&P(me))?me:(nautor||(cfg.pessoas[0]||{}).id||""),de=$("n_d");
      var paras=npara.slice(),dv=de?de.value:"",ls=ntype==="lista"?tx.split(/[,\n]/).map(function(s){return s.trim()}).filter(Boolean):[tx],tgt=ntype==="lista"&&!npin&&!dv?notas.filter(function(n){return n.lista&&!n.feito&&pkey(pl(n))===pkey(paras)&&visNote(n)})[0]:null;
      if(tgt){var hv=lines(tgt).map(function(l){return l.toLowerCase()});ls=ls.filter(function(s){return hv.indexOf(s.toLowerCase())<0});if(!ls.length){toast("Already on the list");return}appendList(tgt,ls)}else saveNota({tipo:"nota",texto:ls.join("\n"),autor:au,paras:paras,para:paras[0]||"",lista:ntype==="lista",fixado:npin,imp:ntype==="lista"?false:nimp,data:dv,feito:false,criado:Date.now()});
      npin=false;nimp=false;ntxt="";npara=[];$("n_t").value="";render();if(ntype==="lista"){var ni=$("n_t");if(ni)ni.focus()}};
    $("n_s").onclick=addN;$("n_t").onkeydown=function(e){if(e.key==="Enter")addN()};
    var ni0=$("n_t");ni0.oninput=function(){ntxt=ni0.value};if(rf){ni0.focus();var L0=ni0.value.length;try{ni0.setSelectionRange(L0,L0)}catch(e){}}
    each("[data-nf]",function(b){b.onclick=function(){nf=b.getAttribute("data-nf");ntouch={};ntxt=$("n_t").value;render()}});
    var nmb=$("n_me");if(nmb)nmb.onclick=function(){nmine=!nmine;ntxt=$("n_t").value;render()};
  }
  if(tab==="avisos"||tab==="inicio"){
    each("[data-nk]",function(b){b.onclick=function(){toggleNota(b.getAttribute("data-nk"))}});
    each("[data-lx]",function(b){b.onclick=function(){var p=b.getAttribute("data-lx").split("|");removeLine(p[0],+p[1])}});
    each("[data-ck]",function(b){b.onclick=function(){var p=b.getAttribute("data-ck").split("|");toggleLine(p[0],+p[1])}});
    each("[data-npn]",function(b){b.onclick=function(){togglePin(b.getAttribute("data-npn"))}});
    each("[data-ndl]",function(b){b.onclick=function(){removeNota(b.getAttribute("data-ndl"))}});
  }
  each("[data-go]",function(b){b.onclick=function(){tab=b.getAttribute("data-go");ntouch={};if(tab==="avisos")avView="board";msg="";if(tab!=="nova")editId="";render();window.scrollTo(0,0)}});
  bindQa(v);
  each("[data-qedit]",function(b){b.onclick=sheetQaAll});
  each("[data-shr]",function(b){b.onclick=function(){sheetShare(b.getAttribute("data-shr"),"")}});
  each("[data-shop]",function(b){b.onclick=function(){tab="avisos";avView="board";ntype="lista";msg="";render();window.scrollTo(0,0);var ni=$("n_t");if(ni)ni.focus()}});
  each("[data-at]",function(b){b.onclick=function(){arqTab=b.getAttribute("data-at");uscope=arqTab==="casa"||arqTab==="all"?"casa":"priv";arqShare="";render()}});
  each("[data-us]",function(b){b.onclick=function(){uscope=b.getAttribute("data-us");each("[data-us]",function(x){x.className="chip"+(x.getAttribute("data-us")===uscope?" on":"")});var sh=$("u_sh");if(sh)sh.style.display=uscope==="priv"?"block":"none"}});
  each("[data-ush]",function(b){b.onclick=function(){var e=b.getAttribute("data-ush"),i=ushare.indexOf(e);if(i>-1)ushare.splice(i,1);else ushare.push(e);b.className="chip"+(i>-1?"":" on")}});
  var us=$("u_s");if(us)us.onclick=upArq;
  var mq=$("m_q");if(mq){var mflt=function(){var s=mSrch.trim().toLowerCase(),vis=0;each(".mgrp",function(g){var b=g.querySelector(".mgh"),gm=!!s&&b.textContent.toLowerCase().indexOf(s)>-1,any=false;Array.prototype.forEach.call(g.querySelectorAll(".mrow"),function(r){var m=!s||gm||r.textContent.toLowerCase().indexOf(s)>-1;r.style.display=m?"":"none";if(m)any=true});g.style.display=any?"":"none";if(any)vis++;var mk=b.getAttribute("data-mg");tgSet(b,s?true:mOpen[mk]===undefined?isDesk():!!mOpen[mk])});each(".msolo",function(g){var m=!s||g.textContent.toLowerCase().indexOf(s)>-1||(s.length>2&&"trip planner countries visited places photos food list travel".indexOf(s)>-1);g.style.display=m?"":"none";if(m)vis++});var em=$("m_qe");if(em)em.style.display=s&&!vis?"":"none"};mq.oninput=function(){mSrch=mq.value;mflt()};if(mSrch)mflt()}
  each("[data-ao]",function(b){b.onclick=function(){openArq(b.getAttribute("data-ao"))}});
  each("[data-ash]",function(b){b.onclick=function(){var id=b.getAttribute("data-ash");arqShare=arqShare===id?"":id;render()}});
  each("[data-ashp]",function(b){b.onclick=function(){var p=b.getAttribute("data-ashp").split("|");togShare(p[0],p[1])}});
  each("[data-adl]",function(b){b.onclick=function(){delArq(b.getAttribute("data-adl"))}});
  each("[data-fl]",function(b){b.onclick=function(){lancarFixa(b.getAttribute("data-fl"))}});
  each("[data-fr]",function(b){b.onclick=function(){removeFixa(b.getAttribute("data-fr"))}});
  each("[data-fxp]",function(b){b.onclick=function(){var id=b.getAttribute("data-fxp"),ids=cfg.pessoas.filter(function(p){return p.ativo!==false}).map(function(p){return p.id}),c2=fxParts?fxParts.slice():ids.slice(),i=c2.indexOf(id);if(i>-1){if(c2.length<=1)return;c2.splice(i,1)}else c2.push(id);fxParts=c2.length===ids.length?null:c2;each("[data-fxp]",function(x){x.className="chip"+(!fxParts||fxParts.indexOf(x.getAttribute("data-fxp"))>-1?" on":"")})}});
  var fpv=$("fx_pv");if(fpv)fpv.onclick=function(){fxPriv=!fxPriv;fpv.className="chip"+(fxPriv?" on":"");$("fx_sh").style.display=fxPriv?"none":"block"};
  ctBind($("view"));
  each("[data-vo]",function(b){b.onclick=sheetOrigin});
  each("[data-tp]",function(b){b.onclick=function(){sheetTrip(b.getAttribute("data-tp"))}});
  each("[data-tadd]",function(b){b.onclick=function(){sheetTripForm("")}});
  each("[data-ph]",function(b){b.onclick=function(){openArq(b.getAttribute("data-ph"))}});
  each("[data-pl]",function(b){b.onclick=function(){sheetPlc(b.getAttribute("data-pl"))}});
  each("[data-padd]",function(b){b.onclick=function(){sheetPlcForm("")}});
  extBind(each);
  each("[data-pvw]",function(b){b.onclick=function(){plcView=b.getAttribute("data-pvw");render()}});
  each("[data-fv]",function(b){b.onclick=function(){foodView=b.getAttribute("data-fv");render()}});
  each("[data-ft]",function(b){b.onclick=function(){sheetFood(b.getAttribute("data-ft"))}});
  each("[data-fdx]",function(b){b.onclick=function(){var s=ieGet(),id=b.getAttribute("data-fdx"),f=s.food.filter(function(x){return x.id===id})[0];if(!f||!confirm("Remove "+f.n+"?"))return;s.food=s.food.filter(function(x){return x.id!==id});ieSave();render()}});
  each("[data-fsur]",function(b){b.onclick=sheetSurprise});
  var fda=$("fd_add");if(fda){var addF=function(){var n=$("fd_n").value.trim().slice(0,60);if(!n){toast("Type the name of the food");return}var s=ieGet();s.food.push({id:"f"+Date.now(),n:n,c:$("fd_c").value,st:"w",r:0,nt:""});s.food=s.food.slice(-500);ieSave();toast("Added to your list ✅");render()};fda.onclick=addF;$("fd_n").onkeydown=function(e){if(e.key==="Enter")addF()}}
  each("[data-vw]",function(b){b.onclick=function(){sheetWish(b.getAttribute("data-vw"))}});
  each("[data-vwadd]",function(b){b.onclick=sheetWishAdd});
  each("[data-vc]",function(b){b.onclick=function(){sheetPaisDet(b.getAttribute("data-vc"))}});
  each("[data-vadd]",function(b){b.onclick=function(){sheetVisit("","")}});
  each("[data-vv]",function(b){b.onclick=function(){sheetVisit(b.getAttribute("data-vv"),"")}});
  each("[data-ovm]",function(b){b.onclick=function(){var k=b.getAttribute("data-ovm");ovOpen[k]=!ovOpen[k];render()}});
  each("[data-ovavg]",function(b){b.onclick=function(){ovAvg=!ovAvg;render()}});
  var fxa=$("fx_add");if(fxa)fxa.onclick=addFixa;var fvb=$("fx_vb");if(fvb)fvb.onclick=function(){fxVar=!fxVar;fvb.className="chip"+(fxVar?" on":"")};
  each("[data-sh]",function(b){b.onclick=function(){shareAc(b.getAttribute("data-sh"))}});
  each("[data-nmore]",function(b){b.onclick=function(){nlim+=30;render()}});
  each("[data-adm]",function(b){b.onclick=function(){location.href="admin/"}});
  each("[data-more]",function(b){b.onclick=function(){lim+=40;render()}});
  each("[data-hg]",function(b){b.onclick=function(){var k=b.getAttribute("data-hg");hgOpen[k]=!hgOpen[k];render()}});
  each("[data-hgo]",function(b){b.onclick=function(){mon=b.getAttribute("data-hgo");all=false;lim=40;tab="lista";msg="";render();window.scrollTo(0,0)}});
  each("[data-hgm]",function(b){b.onclick=function(){hgN+=12;render()}});
  each("[data-tho]",function(b){b.onclick=function(){themeOpen=!themeOpen;render()}});
  each("[data-ppg]",function(i){i.onchange=function(){var p=P(i.getAttribute("data-ppg"));if(p){p.pag=i.value.trim();saveCfg()}}});
  each("[data-ob]",function(i){i.onchange=function(){var v=toCents(i.value),k=i.getAttribute("data-ob");cfg.orcamento=cfg.orcamento||{};if(v>0)cfg.orcamento[k]=v;else delete cfg.orcamento[k];saveCfg();render()}});
  var qi=$("q");if(qi)qi.oninput=function(){q=this.value;var p=this.selectionStart;render();var n=$("q");n.focus();n.setSelectionRange(p,p)};
  each("[data-fc]",function(b){b.onclick=function(){fc=b.getAttribute("data-fc");lim=40;render()}});
  each("[data-del]",function(b){b.onclick=function(){remove(b.getAttribute("data-del"))}});
  each("[data-ed]",function(b){b.onclick=function(){startEdit(b.getAttribute("data-ed"))}});
  each("[data-rs]",function(b){b.onclick=function(){restore(b.getAttribute("data-rs"))}});
  each("[data-ac]",function(b){b.onclick=function(){var p=b.getAttribute("data-ac").split(","),tv=+p[2],mk0=today().slice(0,7),mkAcerto=function(v,m){save({tipo:"acerto",de:p[0],para:p[1],valor:v,data:today(),mes:m,lanc:me||"",criado:Date.now()},"Marked as paid ✅")};
    var rows=[],seen={};each("[data-ac]",function(q){var a=q.getAttribute("data-ac").split(",");if(a[0]!==p[0]||seen[a[1]])return;seen[a[1]]=1;rows.push({de:a[0],para:a[1],dn:gname(gkey(a[0])),pn:gname(gkey(a[1])),max:+a[2],mv:a[3]!==undefined?+a[3]:undefined})});
    rows.sort(function(a,c){return (c.para===p[1])-(a.para===p[1])});
    payPick(rows,function(r,v){var m=r.mv!==undefined?(v<=r.mv+1?mk0:"todos"):((all||tab==="inicio")?"todos":mon);mkAcerto2(r,v,m)});
    function mkAcerto2(r,v,m){save({tipo:"acerto",de:r.de,para:r.para,valor:v,data:today(),mes:m,lanc:me||"",criado:Date.now()},"Marked as paid ✅")}}});
  each("[data-pn]",function(i){i.onchange=function(){var p=P(i.getAttribute("data-pn"));if(p){p.nome=i.value.trim()||p.nome;saveCfg();render()}}});
  each("[data-pp]",function(i){i.onchange=function(){var id=i.getAttribute("data-pp");if(!pdraft){pdraft={};cfg.pessoas.forEach(function(p){pdraft[p.id]=p.pct})}pdraft[id]=Math.max(0,parseFloat(String(i.value).replace(",","."))||0);render()}});
  each("[data-pcj]",function(i){i.onchange=function(){var p=P(i.getAttribute("data-pcj"));if(p){if(i.checked&&!confirm("Joint account\n\nEveryone in the group \""+(p.grupo||"")+"\" will see each other's salary, income and spending (the total of the group is shown to all of them).\n\nOnly turn this on if you want to share your finances with them. Continue?")){i.checked=false;return}p.conj=i.checked;saveCfg();render()}}});
  each("[data-pg]",function(i){i.onchange=function(){var p=P(i.getAttribute("data-pg"));if(p){p.grupo=i.value.trim();saveCfg();render()}}});
  each("[data-prm]",function(b){b.onclick=function(){removeP(b.getAttribute("data-prm"))}});
  each("[data-pre]",function(b){b.onclick=function(){var p=P(b.getAttribute("data-pre"));if(p){var eq1=isEq();p.ativo=true;if(eq1)eqPct();saveCfg();render()}}});
  var pa=$("p_add");if(pa){var addP=function(){var n=$("p_nm").value.trim();if(!n){toast("Enter a name");return}addPessoa(n);popen="";toast(n+" added ✅");render()};pa.onclick=addP;$("p_nm").onkeydown=function(e){if(e.key==="Enter")addP()}}
  var pe=$("p_eq");if(pe)pe.onclick=function(){var a=cfg.pessoas.filter(function(p){return p.ativo!==false}),e=Math.floor(10000/a.length)/100,s2=0;pdraft={};cfg.pessoas.forEach(function(p){pdraft[p.id]=p.pct});a.forEach(function(p,i){if(i<a.length-1){pdraft[p.id]=e;s2+=e}else pdraft[p.id]=Math.round((100-s2)*100)/100});render()};
  var cs=$("c_cur");if(cs)cs.onchange=function(){cfg.cur=cs.value;saveCfg();render()};
  var rtb=$("rem_t");if(rtb)rtb.onclick=toggleRem;
  each("[data-do]",function(b){b.onclick=function(){doarOpt=b.getAttribute("data-do");render()}});
  each("[data-cp]",function(b){b.onclick=function(){copyTxt(b.getAttribute("data-cp"))}});
  each("[data-th]",function(b){b.onclick=function(){var st=temaLer(),id=b.getAttribute("data-th");temaSalvar(id,st.c);syncPal();if(id!=="custom")themeOpen=false;render()}});
  each("[data-tc]",function(i){i.oninput=function(){var st=temaLer();st.c[i.getAttribute("data-tc")]=i.value;temaSalvar("custom",st.c);syncPal()}});
  bindAuth(v);bindExtra(v);bindCal(v);bindIe(v);syncJoint();
}
syncPal();
try{history.replaceState({t:"root"},"");history.pushState({t:"inicio"},"")}catch(e){}
window.addEventListener("popstate",function(e){
  var sh=document.querySelector(".sov"),ov=document.querySelector(".ov"),t2=(e.state&&e.state.t)||"root";
  if(chatOpen&&!sh&&!ov){chatToggle(false);return}
  if(sh||ov){closeSheet();if(ov)ov.remove();try{history.pushState({t:tab},"")}catch(x){}return}
  if(t2==="root"){
    if(exitArm){exitArm=false;history.back();return}
    exitArm=true;setTimeout(function(){exitArm=false},2000);toast("Press back again to exit");
    try{history.pushState({t:"inicio"},"")}catch(x){}
    if(tab!=="inicio"){popping=true;tab="inicio";msg="";editId="";render();window.scrollTo(0,0)}
    return}
  if(t2!==tab){popping=true;tab=t2;msg="";if(tab!=="nova")editId="";render();window.scrollTo(0,0)}
});
$("pv").onclick=function(){shift(-1)};$("nx").onclick=function(){shift(1)};
$("allb").onclick=function(){all=!all;render()};
termsGate();render();
var t=setTimeout(function(){if(!ready){local=true;ready=true;render()}},10000);
function typing(){var a=document.activeElement;return a&&(a.tagName==="INPUT"||a.tagName==="TEXTAREA")}
function fbDb(){
  try{
    if(!window.firebase||typeof FIREBASE_CONFIG==="undefined"||String(FIREBASE_CONFIG.apiKey).indexOf("COLE")===0)return null;
    firebase.initializeApp(FIREBASE_CONFIG);
    var f=firebase.firestore();
    try{f.settings({ignoreUndefinedProperties:true})}catch(e){}
    try{f.enablePersistence({synchronizeTabs:true}).catch(function(){})}catch(e){}
    var d={f:f,auth:firebase.auth(),root:null,perfis:f.collection("perfis"),
      setCasa:function(id){d.root=f.collection("casas").doc(id)},
      collection:function(n){return d.root.collection(n)},
      doc:function(){return d.root.collection("config").doc("main")}};
    return d;
  }catch(e){return null}
}
var started=false,lancLoaded=false,curCasa="",lastTouch=0,perfUnsub=null;
function tryReady(){if(!ready&&lancLoaded&&cfgLoaded&&meLoaded){ready=true;clearTimeout(t);local=false}rq()}
function startData(){
  if(started)return;started=true;
  try{if(!sessionStorage.getItem("compras:li")){sessionStorage.setItem("compras:li","1");logAct("login","")}}catch(e){}
  db.doc("config/main").onSnapshot(function(s){var f1=!cfgLoaded;if(s.exists){cfg=loadCfg(s.data());pmap=null}cfgLoaded=true;if(f1&&me)setWho(gkey(me));if(ready&&typing())return;tryReady()},function(){});
  var em0=(user.email||"").toLowerCase(),mapA=function(sn){return sn.docs.map(function(d){return Object.assign({id:d.id},d.data())})};
  db.collection("arquivos").where("escopo","==","casa").onSnapshot(function(sn){arqCasa=mapA(sn);if(ready&&!typing())rq()},function(){});
  db.collection("arquivos").where("ver","array-contains",em0).onSnapshot(function(sn){arqVer=mapA(sn);if(ready&&!typing())rq()},function(){});
  db.collection("lugares").where("escopo","==","casa").onSnapshot(function(sn){mpCasa=mapA(sn);if(ready&&!typing())rq()},function(){});
  db.collection("lugares").where("ver","array-contains",em0).onSnapshot(function(sn){mpVer=mapA(sn);if(ready&&!typing())rq()},function(){});
  db.collection("conjuntas").where("ver","array-contains",em0).onSnapshot(function(sn){jsal={};sn.docs.forEach(function(d){jsal[d.id]=+d.data().sal||0});if(ready&&!typing())rq()},function(){});
  db.collection("fixas").onSnapshot(function(s){fixas=s.docs.map(function(d){return Object.assign({id:d.id},d.data())});if(ready&&!typing())rq()},function(){});
  db.collection("membros").onSnapshot(function(sn){members=mapA(sn);acesso={vinculos:members.map(function(m){return{email:(m.email||"").toLowerCase(),pid:m.pid||"",nome:m.nome||""}})};if(ready&&typing())return;rq()},function(){});
  db.collection("eventos").onSnapshot(function(s){evs=mapA(s);if(ready&&!typing())rq()},function(){});
  db.collection("cardapio").onSnapshot(function(s){cardapio=mapA(s);if(ready&&!typing())rq()},function(){});
  db.collection("notas").onSnapshot(function(s){notas=s.docs.map(function(d){return Object.assign({id:d.id},d.data())});if(ready&&(!typing()||(document.activeElement&&document.activeElement.id==="n_t")))rq()},function(){});
  db.collection("historico").onSnapshot(function(s){hist=s.docs.map(function(d){return Object.assign({id:d.id},d.data())});if(ready&&!typing())rq()},function(){});
  db.f.collection("publicos").doc(user.uid).get().then(function(s){pubSelf={foto:s.exists?(s.data().foto||""):""};rq()}).catch(function(){});
  db.collection("propostas").orderBy("criada","desc").limit(30).onSnapshot(function(sn){propostas=mapA(sn);pendProps().forEach(function(x){if(members.length&&members.every(function(m){return (x.aprovacoes||{})[m.id]})&&!autoTry[x.id]){autoTry[x.id]=1;tentaAplicar(x.id,null)}});if(ready&&typing())return;rq()},function(){});
  chatStartLite();
  db.f.collection("mensagens").where("uid","==",user.uid).onSnapshot(function(sn){msgsMine=mapA(sn);if(tab==="msg"&&typing())return;rq()},function(){});
  db.collection("lancamentos").onSnapshot(function(s){
    itemsAll=s.docs.map(function(d){return Object.assign({id:d.id},d.data())});
    lancLoaded=true;
    if(ready&&typing()&&tab==="nova")return;
    var was=ready;tryReady();
    if(!was&&ready){try{var nc=sessionStorage.getItem("mi:novaCasa");if(nc&&perfil&&perfil.casaId===nc){sessionStorage.removeItem("mi:novaCasa");setTimeout(sheetCodigo,200)}}catch(e){}}
  },function(){clearTimeout(t);local=true;ready=true;render()});
}
function touch(){lastTouch=Date.now();db.perfis.doc(user.uid).set({email:user.email||"",nome:user.displayName||"",ultimoAcesso:lastTouch},{merge:true}).catch(function(){})}
function watchMembro(){
  var ref=db.collection("membros").doc(user.uid);
  ref.onSnapshot(function(s){
    if(!s.exists){if(busyCasa)return;if(started){location.reload();return}db.perfis.doc(user.uid).set({casaId:""},{merge:true}).catch(function(){});return}
    meLoaded=true;umePid=s.data().pid||"";setMeVar();
    if(!started)startData();
    if(ready&&typing())return;tryReady();
  },function(){if(busyCasa)return;db.perfis.doc(user.uid).set({casaId:""},{merge:true}).catch(function(){})});
}
function onPerfil(s){
  if(!s.exists&&(s.metadata.fromCache||busyCasa))return;
  var first=!perfilLoaded;perfilLoaded=true;perfil=s.exists?s.data():null;
  if(!perfil){clearTimeout(t);ready=true;db.perfis.doc(user.uid).set({email:user.email||"",nome:user.displayName||"",criado:Date.now(),ultimoAcesso:Date.now(),casaId:"",casaIndividual:""}).catch(function(){});lastTouch=Date.now();render();return}
  if(first)touch();
  if(busyCasa)return;
  var cid=perfil.casaId||"";
  if(curCasa&&cid!==curCasa){location.reload();return}
  if(!cid){clearTimeout(t);ready=true;render();return}
  if(!curCasa){curCasa=cid;db.setCasa(cid);watchMembro()}
  rq();
}
var fb=fbDb();
if(!fb){clearTimeout(t);local=true;ready=true;render()}
else{
  db=fb;
  document.addEventListener("visibilitychange",function(){if(!document.hidden&&user&&perfil&&Date.now()-lastTouch>30*60000)touch()});
  db.auth.onAuthStateChanged(function(u){
    clearTimeout(t);user=u;
    if(!u){needAuth=true;ready=true;render();return}
    needAuth=false;if(!started)ready=false;
    t=setTimeout(function(){if(!ready){local=true;ready=true;render()}},10000);
    try{if(localStorage.getItem("mi:adm:"+u.uid)==="1")isAdm=true}catch(e){}
    db.f.collection("admins").doc(u.uid).get().then(function(s){if(s.exists){isAdm=true;try{localStorage.setItem("mi:adm:"+u.uid,"1")}catch(e){}rq()}else{isAdm=false;try{localStorage.removeItem("mi:adm:"+u.uid)}catch(e){}rq()}}).catch(function(){});
    if(perfUnsub)perfUnsub();
    perfUnsub=db.perfis.doc(u.uid).onSnapshot(onPerfil,function(){perfilLoaded=true;local=true;ready=true;render()});
    render();
  });
}
})();
if("serviceWorker" in navigator){var swHad=!!navigator.serviceWorker.controller,swRel=false,swGo=function(){if(swRel)return;swRel=true;location.reload()};navigator.serviceWorker.addEventListener("controllerchange",function(){if(!swHad)return;if(!document.querySelector(".sov")&&!typing())swGo();else document.addEventListener("visibilitychange",function(){if(document.hidden)swGo()})});window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}
(function(){
  var standalone=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone;
  var off=false;try{off=localStorage.getItem("instOff")==="1"}catch(e){}
  if(standalone||off)return;
  var ev=null,ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
  function show(html,btn){
    if(document.querySelector(".inst"))return;
    var b=document.createElement("div");b.className="inst";
    b.innerHTML='<span>'+html+'</span>'+(btn?'<button class="go">Install</button>':'')+'<button class="x" aria-label="Close">✕</button>';
    document.body.appendChild(b);
    b.querySelector(".x").onclick=function(){b.remove();try{localStorage.setItem("instOff","1")}catch(e){}};
    var g=b.querySelector(".go");
    if(g)g.onclick=function(){if(!ev)return;ev.prompt();ev.userChoice.then(function(){ev=null;b.remove()})};
  }
  window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();ev=e;show("📲 Install the app on your home screen",true)});
  window.addEventListener("appinstalled",function(){var b=document.querySelector(".inst");if(b)b.remove()});
  if(ios)setTimeout(function(){show("📲 To install: tap <b>Share</b> ⬆️ then <b>Add to Home Screen</b>",false)},1500);
})();
