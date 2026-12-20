const {test}=require('node:test');
const assert=require('node:assert/strict');
const {server,rooms}=require('../server');
test('private room, legal moves, turn enforcement and draw',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const call=async(path,data)=>{let r=await fetch(base+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});return {status:r.status,data:await r.json()}};
 try{
  let a=(await call('create',{name:'A'})).data;
  let b=(await call('join',{code:a.code,name:'B'})).data;
  assert.notEqual(a.side,b.side);assert.equal(b.ready,true);
  assert.equal((await call('join',{code:a.code})).status,409);
  const w=a.side==='w'?a:b, black=a.side==='b'?a:b;
  const auth=x=>({code:x.code,token:x.token});
  assert.equal((await call('move',{...auth(black),from:'e7',to:'e5',n:0})).status,409);
  assert.equal((await call('move',{...auth(w),from:'e2',to:'e5',n:0})).status,400);
  assert.equal((await call('move',{...auth(w),from:'e2',to:'e4',n:0})).data.n,1);
  assert.equal((await call('move',{...auth(black),from:'e7',to:'e5',n:1})).data.n,2);
  assert.equal((await call('draw',auth(w))).data.offer,'w');
  assert.equal((await call('draw',auth(black))).data.result.kind,'Draw');
  assert.equal((await call('move',{...auth(w),from:'g1',to:'f3',n:2})).status,409);
 }finally{rooms.clear();await new Promise(r=>server.close(r))}
});
