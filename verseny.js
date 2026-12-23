'use strict'
const by=id=>document.getElementById(id)
const mpButton=document.createElement('button')
mpButton.textContent='Baráti verseny'
mpButton.className='party'
go.after(mpButton)
document.body.insertAdjacentHTML('beforeend',`
<style>
.party{background:#aaff40;color:#141123;padding:14px 18px;font:bold italic 17px Arial;border:0;margin:4px}
#room{position:fixed;left:4%;top:50%;transform:translateY(-50%);width:min(420px,92vw);max-height:86dvh;overflow:auto;touch-action:pan-y;background:#120f22f5;border:1px solid #625874;padding:21px;border-radius:16px;box-shadow:0 12px 52px #0e06177a}
#room *{touch-action:pan-y}#room h2{margin:8px 0 15px;font:bold italic 27px Arial}#room input{user-select:text;touch-action:auto;width:100%;padding:11px;background:#28213d;color:white;border:1px solid #665b79;border-radius:6px;margin:6px 0;font:16px Arial}
#room button{margin:4px 3px 4px 0;padding:11px}#room p{font:14px/1.45 Arial;color:#dbcfea;margin:8px 0}#room small{color:#aaff40}#roster div{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #fff2}#roster span{color:#ccff92}
#signal{position:fixed;top:31%;left:50%;transform:translateX(-50%);font:900 italic clamp(30px,7vw,98px) Arial;color:#bcff48;text-shadow:0 4px 15px #110d22;pointer-events:none}
#live{position:fixed;top:21%;left:3%;padding:10px;background:#161126bf;white-space:pre;line-height:1.75;border-radius:8px;pointer-events:none}
body.online aside,body.online:not(.racing) #touch{display:none!important}body.online:not(.racing) nav{display:none}
@media(max-width:740px){#live{top:26%;font-size:10px}body.online:not(.racing) #camBox{display:none}}
</style>
<section hidden id="room"><small>FEJVESZTVE　/　2–5 JÁTÉKOS</small><h2 id="roomTitle">Baráti verseny</h2>
<div id="setup"><p>Versenyzőnév</p><input id="nick" autocomplete="off" maxlength="16" placeholder="Becenév"><button class="party" id="createRoom">Szoba létrehozása</button><p>Vagy lépj be egy barátodhoz</p><input id="code" maxlength="12" placeholder="Szobakód" autocomplete="off"><button id="joinRoom">Csatlakozás</button><p>Közvetlen kapcsolat a játékosok között. Csak barátokkal oszd meg a meghívót. A házigazda tartsa nyitva és aktívan a játékot.</p></div>
<div hidden id="lobby"><div id="inviteBox"><strong id="roomId"></strong>　<button id="copyInvite">Meghívó másolása</button></div><div id="roster"></div><button id="launch" class="party">Közös rajt</button></div>
<p id="netMsg" role="status"></p><button id="exitRoom">Vissza</button></section>
<div id="signal" hidden></div><div id="live" hidden></div>`)
const room=by('room'),setup=by('setup'),lobby=by('lobby'),nick=by('nick'),code=by('code'),launch=by('launch'),netMsg=by('netMsg'),signal=by('signal'),live=by('live')
const palette=['#b2ff38','#ff426a','#50ceff','#ffae31','#b287ff']
let onlineCars=null
function token(){return Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')}
function openRoom(){
if(!ready||mp||state==='run'||state==='photo')return
if(tracking&&(!neutral||!face)){camNote.textContent='Előbb állítsd be a középállást.';return}
mp={mode:'setup',links:new Map(),list:[],me:0,host:false,peer:null}
menu.hidden=true;room.hidden=false;setup.hidden=false;lobby.hidden=true;netMsg.textContent='';by('exitRoom').textContent='Vissza'
document.body.classList.add('online');nick.focus()}
mpButton.onclick=openRoom
room.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'){e.stopPropagation();if(e.key==='Enter'&&code.value.trim())connectRoom(false)}})
function disconnect(m){clearTimeout(m.timer);clearInterval(m.pulse);if(m.peer)m.peer.destroy()}
function quit(msg=''){
let m=mp;if(!m)return
mp=null;disconnect(m);document.body.classList.remove('online','racing');room.hidden=live.hidden=signal.hidden=true;pauseBtn.textContent='Ⅱ'
if(m.mode!=='setup'){state='menu';reset();titleText.innerHTML='FEJ<em>VESZTVE</em>';kicker.textContent='ÉJSZAKAI SPRINT　 /　 4,2 KM';desc.innerHTML='W A S D vagy nyilak　·　Szóköz – nitró<br>P – szünet és fotómód　·　R – új verseny';photoBtn.hidden=true;go.textContent='Rajt　▶';audioUpdate()}
menu.hidden=false;camNote.textContent=msg;releaseKeys()
if(location.hash.startsWith('#szoba='))history.replaceState(null,'',location.pathname+location.search)}
function releaseKeys(){for(let k in keys)keys[k]=false}
by('exitRoom').onclick=()=>quit()
function fail(m,s){if(mp!==m)return;quit(s);openRoom();netMsg.textContent=s}
function player(id,name){return {id,name,d:0,x:0,s:0,n:1,t:0,boost:false,done:0,out:false}}
function send(conn,data){if(conn?.open)try{conn.send(data)}catch{}}
function publish(m,data){for(let conn of m.links.values())send(conn,data)}
function standings(m){return [...m.list].sort((a,b)=>Number(a.out)-Number(b.out)||b.d-a.d||a.done-b.done||a.id-b.id)}
function showRoom(m){
room.hidden=false;setup.hidden=true;lobby.hidden=false;signal.hidden=live.hidden=true;document.body.classList.remove('racing')
let end=m.mode==='end'
by('roomTitle').textContent=end?'Eredmények':'Rajtrács'
by('roomId').textContent=m.code;by('exitRoom').textContent=m.host?'Szoba bezárása':'Kilépés'
by('inviteBox').hidden=end
let rows=by('roster');rows.replaceChildren()
standings(m).forEach((a,i)=>{let row=document.createElement('div'),name=document.createElement('b'),info=document.createElement('span')
name.style.color=palette[a.id];name.textContent=(end?(i+1)+'. ':'')+a.name+(a.id===m.me?' · te':'')
info.textContent=a.out?'Kilépett':end?(a.done?(a.done/1000).toFixed(2)+' mp':'Nem ért célba'):a.id===0?'Házigazda':'Készen áll'
row.append(name,info);rows.append(row)})
launch.hidden=!m.host;launch.disabled=m.list.filter(a=>!a.out).length<2;launch.textContent=end?'Visszavágó':'Közös rajt'
netMsg.textContent=m.host?(launch.disabled?'Várakozás egy barátra…':'Mindenki bent van? Indíthatod a versenyt.'):'A házigazda indítja a futamot.'}
function syncLobby(m){publish(m,{kind:'lobby',list:m.list,mode:m.mode});showRoom(m)}
by('copyInvite').onclick=async()=>{let url=location.href.split('#')[0]+'#szoba='+mp.code;try{await navigator.clipboard.writeText(url);netMsg.textContent='Meghívó a vágólapon.'}catch{prompt('Meghívó linkje',url)}}
function clean(s){return String(s||'').replace(/[\x00-\x1f\u202a-\u202e]/g,'').trim().slice(0,16)}
function accept(m,conn){
let id=-1,deadline=setTimeout(()=>{if(id<0)conn.close()},9000)
conn.on('data',data=>{
if(mp!==m||!data)return
if(id<0){
if(data.kind!=='hello')return
clearTimeout(deadline)
if(m.mode!=='lobby'||m.list.length>=5){send(conn,{kind:'no',reason:m.mode==='lobby'?'A szoba megtelt.':'A verseny már elindult.'});setTimeout(()=>conn.close(),500);return}
id=[1,2,3,4].find(n=>!m.links.has(n));m.links.set(id,conn);m.list.push(player(id,clean(data.name)||'Pilóta '+(id+1)));send(conn,{kind:'welcome',id});syncLobby(m);return}
let racer=m.list.find(a=>a.id===id)
if(!racer||racer.out)return
if(data.kind==='control'&&Number.isFinite(data.turn)){m.controls[id]={dir:max(-1,min(1,data.turn)),gas:!!data.gas,brake:!!data.brake,nos:!!data.nos,auto:!!data.auto,at:performance.now()}}
})
conn.on('close',()=>{clearTimeout(deadline);if(mp!==m||m.links.get(id)!==conn)return
m.links.delete(id);let a=m.list.find(q=>q.id===id)
if(m.mode==='lobby'){m.list=m.list.filter(q=>q.id!==id);syncLobby(m)}
else if(a&&!a.done)a.out=true
if(m.mode==='end')syncLobby(m)})
conn.on('error',()=>conn.close())}
function connectRoom(host){
let m=mp;if(!m||m.mode!=='setup')return
if(typeof Peer==='undefined'){netMsg.textContent='Hiányzik a peerjs.min.js fájl.';return}
m.code=host?token():code.value.trim().toUpperCase()
if(!/^[A-Z2-9]{10}$/.test(m.code)){netMsg.textContent='Írd be a 10 karakteres szobakódot.';return}
audioStart();m.host=host;m.mode='connecting';m.controls={};setup.hidden=true;netMsg.textContent='Kapcsolódás…'
let name=clean(nick.value),addr='fejv3-'+m.code
if(!window.isSecureContext){fail(m,'Nyisd meg a játékot HTTPS-kapcsolattal.');return}
let peer=m.peer=new Peer(host?addr:'fv-'+crypto.randomUUID(),{host:'0.peerjs.com',port:443,secure:true,path:'/',debug:0})
m.timer=setTimeout(()=>fail(m,'Nem jött létre a kapcsolat. Próbáljatok másik hálózatot.'),22000)
peer.on('error',e=>{if(mp!==m)return;if(m.mode==='connecting')fail(m,e.type==='peer-unavailable'?'Nem található a szoba. Ellenőrizd a kódot.':'Kapcsolati hiba. Próbáld újra.');else if(m.mode==='lobby'&&e.type==='network')netMsg.textContent='A szobaközvetítő nem elérhető.'})
peer.on('disconnected',()=>{if(mp===m&&!peer.destroyed)setTimeout(()=>{if(mp===m&&peer.disconnected&&!peer.destroyed)peer.reconnect()},1500)})
peer.on('connection',conn=>{if(host&&mp===m)accept(m,conn);else conn.close()})
peer.on('open',()=>{
if(mp!==m)return
if(host){clearTimeout(m.timer);m.mode='lobby';m.list=[player(0,name||'Házigazda')];showRoom(m);return}
let conn=m.conn=peer.connect(addr,{reliable:true,serialization:'json'})
conn.on('open',()=>send(conn,{kind:'hello',name}))
conn.on('close',()=>fail(m,'A házigazda bezárta a szobát vagy megszakadt a kapcsolat.'))
conn.on('error',()=>fail(m,'Megszakadt a kapcsolat.'))
conn.on('data',data=>{
if(mp!==m||!data)return
if(data.kind==='no')return fail(m,data.reason)
if(data.kind==='welcome'){m.me=data.id;clearTimeout(m.timer)}
if(!Array.isArray(data.list)||data.list.length>5||!data.list.some(a=>a.id===m.me))return
m.list=data.list
if(data.kind==='lobby'){m.mode=data.mode;showRoom(m)}
if(data.kind==='frame'){
if(m.mode!=='race')begin(m)
m.lastPacket=performance.now();m.elapsed=data.elapsed;displayRace(m)
if(data.end)endRace(m)}
})})}
by('createRoom').onclick=()=>connectRoom(true);by('joinRoom').onclick=()=>connectRoom(false)
function controls(){
let valid=!tracking||face&&performance.now()-lastSeen<500
return {dir:tracking?(valid?steer:0):Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft)),gas:tracking?!!valid:!!(keys.KeyW||keys.ArrowUp),brake:tracking?!valid:!!(keys.KeyS||keys.ArrowDown),nos:tracking?!!(valid&&mouth):!!keys.Space,auto:!!(tracking&&valid)}}
function simulate(a,u,dt,ms){
if(a.out||a.done)return
a.t+=(u.dir-a.t)*min(1,dt*9);a.boost=u.nos&&a.n>.01&&a.s>5&&!u.brake
a.n=cl(a.n+dt*(a.boost?-.25:u.nos?0:.043))
a.s=max(0,a.s+dt*(u.brake?-31:a.boost?25:u.gas?15-a.s*.247:-7))
a.s=u.auto?(a.boost?84:61):min(a.s,a.boost?84:max(61,a.s-15*dt))
let curve=(slope(a.d+8)-slope(a.d))/8
a.x+=dt*(a.t*min(11,a.s*.65)-curve*a.s*a.s*.19)
if(abs(a.x)>6.35){a.x=Math.sign(a.x)*6.35;if(!u.auto)a.s=max(0,a.s-23*dt)}
a.d+=a.s*dt
if(a.d>=finish){a.done=ms-1000*(a.d-finish)/a.s;a.d=finish;a.s=0;a.boost=false}}
function begin(m){
if(!onlineCars)onlineCars=palette.map(col=>vehicle(col,true))
state='run';m.mode='race';m.lastPacket=performance.now();m.elapsed=-3000;m.sent=0;room.hidden=true;menu.hidden=true;pauseBtn.textContent='Kilépés';document.body.classList.add('racing');releaseKeys();audioUpdate()}
launch.onclick=()=>{
let m=mp;if(!m?.host||launch.disabled)return
m.list=m.list.filter(a=>a.id===0||m.links.has(a.id)).map((a,i)=>Object.assign(player(a.id,a.name),{x:(i-(m.links.size)/2)*2.65}))
if(m.list.length<2){m.mode='lobby';syncLobby(m);return}
m.controls={};begin(m);m.zero=performance.now()+3000;m.sim=0;sendFrame(m,false);displayRace(m)}
function sendFrame(m,end){publish(m,{kind:'frame',elapsed:m.elapsed,list:m.list,end})}
function displayRace(m){
let a=m.list.find(q=>q.id===m.me),ordered=standings(m)
D=a.d;X=a.x;v=a.s;turn=a.t;boost=a.boost;nitro=a.n;rank=ordered.indexOf(a)+1;time=max(0,m.elapsed/1000)
signal.hidden=false
signal.textContent=m.elapsed<0?Math.ceil(-m.elapsed/1000):a.done?'CÉL · '+(a.done/1000).toFixed(2)+' mp':m.elapsed<750?'RAJT!':tracking&&!face?'Nincs arckép':''
live.hidden=false;live.textContent=ordered.map((q,i)=>(i+1)+'. '+q.name+(q.id===m.me?' ◀':'')+'  '+(q.out?'kilépett':q.done?(q.done/1000).toFixed(2)+' mp':Math.floor(q.d)+' m')).join('\n')}
function endRace(m){m.mode='end';state='finish';audioUpdate();showRoom(m)}
function raceTick(){
let m=mp,now=performance.now()
if(!m.host){
if(now-m.lastPacket>12000){fail(m,'A házigazda nem válaszol.');return}
if(now-m.sent>=33){let u=controls();send(m.conn,{kind:'control',turn:u.dir,...u});m.sent=now}
let lag=min(.09,(now-m.lastPacket)/1000)
for(let q of m.list)q.predicted=min(finish,q.d+lag*q.s)
D=m.list.find(q=>q.id===m.me).predicted
return}
m.elapsed=now-m.zero
while(m.sim<m.elapsed){
let delta=min(16,m.elapsed-m.sim);m.sim+=delta
for(let a of m.list){let u=a.id===0?controls():m.controls[a.id]
if(!u||now-u.at>900)u={dir:0,brake:true}
simulate(a,u,delta/1000,m.sim)}}
let end=m.list.every(a=>a.done||a.out)||m.elapsed>240000||m.list.some(a=>a.done&&m.elapsed-a.done>45000)
if(now-m.sent>=50||end){sendFrame(m,end);m.sent=now}
displayRace(m);if(end)endRace(m)}
function onlineDraw(){
let m=mp
for(let a of m.list)if(!a.out)racer(a.id,a.predicted??a.d,a.x,a)}
function inviteStart(){
if(!ready){setTimeout(inviteStart,200);return}
let k=location.hash.match(/^#szoba=([A-Z2-9]{10})$/i)
if(k){code.value=k[1].toUpperCase();openRoom()}}
inviteStart()
