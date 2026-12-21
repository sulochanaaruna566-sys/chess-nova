const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {Chess}=require('chess.js');
const rooms=new Map(), root=path.join(__dirname,'public'), TTL=6*60*60*1000;
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function token(){return crypto.randomBytes(24).toString('hex')}
function code(){let s='';for(let i=0;i<6;i++)s+=alphabet[crypto.randomInt(alphabet.length)];return s}
function clean(){for(const [k,r] of rooms)if(Date.now()-r.updated>TTL)rooms.delete(k)}
function name(s){return String(s||'Player').trim().slice(0,14)||'Player'}
function state(r,side){return {code:r.code,side,names:r.names,ready:!!(r.players.w&&r.players.b),pgn:r.game.pgn(),n:r.game.history().length,result:r.result,offer:r.offer,version:r.version}}
function result(r,msg,win,kind){r.result={msg,win,kind};r.offer=null;r.version++;r.updated=Date.now()}
function finishBoard(r){let g=r.game;if(g.in_checkmate()){let w=g.turn()==='w'?'b':'w';result(r,'Checkmate · '+r.names[w]+' wins',w,'Checkmate')}else if(g.in_stalemate())result(r,'Draw by stalemate',null,'Draw');else if(g.insufficient_material())result(r,'Draw · insufficient material',null,'Draw');else if(g.in_threefold_repetition())result(r,'Draw · threefold repetition',null,'Draw');else if(g.in_draw())result(r,'Draw · fifty-move rule',null,'Draw')}
function send(res,status,obj){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
function fail(res,status,msg){send(res,status,{error:msg})}
async function body(req){let s='';for await(const chunk of req){s+=chunk;if(s.length>4096)throw Error('Request too large')}return s?JSON.parse(s):{}}
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/api/')){
  clean();if(req.method!=='POST')return fail(res,405,'Use POST');
  const b=await body(req);
  if(url.pathname==='/api/create'){
   if(rooms.size>=1000)return fail(res,503,'Room capacity reached');
   let c;do{c=code()}while(rooms.has(c));let side=crypto.randomInt(2)?'w':'b',t=token();
   let r={code:c,players:{w:null,b:null},names:{w:'White',b:'Black'},game:new Chess(),result:null,offer:null,version:0,updated:Date.now()};r.players[side]=t;r.names[side]=name(b.name);rooms.set(c,r);return send(res,200,{...state(r,side),token:t});
  }
  const r=rooms.get(String(b.code||'').toUpperCase());if(!r)return fail(res,404,'Room not found or expired');
  if(url.pathname==='/api/join'){
   let side=!r.players.w?'w':!r.players.b?'b':null;if(!side)return fail(res,409,'Room is full');
   let t=token();r.players[side]=t;r.names[side]=name(b.name);r.version++;r.updated=Date.now();return send(res,200,{...state(r,side),token:t});
  }
  let side=r.players.w&&b.token===r.players.w?'w':r.players.b&&b.token===r.players.b?'b':null;
  if(!side)return fail(res,403,'Invalid room session');
  if(url.pathname==='/api/state')return send(res,200,state(r,side));
  if(!r.players.w||!r.players.b||r.result)return fail(res,409,'Match is not active');
  if(url.pathname==='/api/move'){
   if(r.game.turn()!==side||b.n!==r.game.history().length)return fail(res,409,'Not your turn or board changed');
   const m=r.game.move({from:b.from,to:b.to,promotion:b.promotion||'q'});if(!m)return fail(res,400,'Illegal move');
   r.offer=null;r.version++;r.updated=Date.now();finishBoard(r);return send(res,200,state(r,side));
  }
  if(url.pathname==='/api/resign'){let w=side==='w'?'b':'w';result(r,r.names[side]+' resigns · '+r.names[w]+' wins',w,'Resignation');return send(res,200,state(r,side))}
  if(url.pathname==='/api/draw'){if(r.offer&&r.offer!==side)result(r,'Draw by agreement',null,'Draw');else{r.offer=side;r.version++;r.updated=Date.now()}return send(res,200,state(r,side))}
  if(url.pathname==='/api/decline'){if(r.offer&&r.offer!==side){r.offer=null;r.version++}return send(res,200,state(r,side))}
  return fail(res,404,'Unknown action');
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return fail(res,405,'Method not allowed');
 if(url.pathname==='/icon-192.png'||url.pathname==='/icon-512.png'){const n=url.pathname.includes('192')?192:512;const png=require('./icon')(n);res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'public, max-age=86400'});return res.end(req.method==='HEAD'?undefined:png)}
 let file=url.pathname==='/manifest.webmanifest'?path.join(root,'manifest.webmanifest'):url.pathname==='/sw.js'?path.join(root,'sw.js'):url.pathname==='/'?path.join(root,'index.html'):url.pathname==='/chess.js'?require.resolve('chess.js/chess.js'):null;
 if(!file)return fail(res,404,'Not found');
 res.writeHead(200,{'Content-Type':file.endsWith('.webmanifest')?'application/manifest+json':file.endsWith('.js')?'application/javascript; charset=utf-8':'text/html; charset=utf-8'});if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
 }catch(e){if(!res.headersSent)fail(res,400,'Invalid request');else res.end()}});
if(require.main===module)server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('CHESS NOVA listening on port '+(process.env.PORT||3000)));
module.exports={server,rooms};
