// Generate PNG icons without external image dependencies.
const zlib=require('node:zlib');
function crc(b){let c=0xffffffff;for(let x of b){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function chunk(t,d){let type=Buffer.from(t),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(d.length);sum.writeUInt32BE(crc(Buffer.concat([type,d])));return Buffer.concat([len,type,d,sum])}
function inside(x,y,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v}return v}
const knight=[[.24,.78],[.29,.67],[.37,.63],[.43,.53],[.34,.56],[.25,.49],[.32,.36],[.43,.28],[.46,.17],[.54,.24],[.64,.25],[.73,.34],[.76,.48],[.70,.62],[.75,.78]];
function icon(n){let raw=Buffer.alloc((n*4+1)*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=x/n,b=y/n,i=y*(n*4+1)+1+x*4;let t=(a+b)/2;let c=[Math.round(45+105*t),Math.round(12+22*t),Math.round(82+90*t)];if(inside(a,b,knight)||a>.22&&a<.78&&b>.79&&b<.85)c=[255,170,231];if((a-.49)**2+(b-.36)**2<.0006)c=[52,14,82];raw[i]=c[0];raw[i+1]=c[1];raw[i+2]=c[2];raw[i+3]=255}let h=Buffer.alloc(13);h.writeUInt32BE(n,0);h.writeUInt32BE(n,4);h[8]=8;h[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
module.exports=icon;
