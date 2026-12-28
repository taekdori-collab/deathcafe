/* 나를 남기는 한 줄: 방문자의 문장을 돌 사진(stone.jpg)에 새긴 카드로 그립니다.
   글자 모양에서 홈의 깊이를 계산하고, 왼쪽 위에서 드는 노을빛에 맞춰 그늘과 밝은 벽을 만듭니다.
   모든 계산은 방문자의 기기 안에서만 이뤄지며 문장은 어디에도 전송되지 않습니다. */
var Epitaph=(function(){
  "use strict";
  var W=1080,H=1350,FONT='"Nanum Pen Script"',X0=220,Y0=520,BW=640,BH=430;
  /* 돌 윤곽: 높이(y)마다 글자를 둘 수 있는 왼쪽·오른쪽 끝 */
  var EDGE=[[545,425,690],[580,372,735],[620,338,762],[680,304,782],[750,284,800],[850,266,806],[940,262,800]];
  function span(y){
    var i=0; if(y<=EDGE[0][0]) return [EDGE[0][1],EDGE[0][2]];
    while(i<EDGE.length-2&&y>EDGE[i+1][0]) i++;
    var a=EDGE[i],b=EDGE[i+1],t=Math.min(1,(y-a[0])/(b[0]-a[0]));
    return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  }
  function layout(ctx,text,name){
    var words=[]; text.trim().split(/\s+/).forEach(function(w){while(w.length>9){words.push([w.slice(0,8),0]);w=w.slice(8);} words.push([w,1]);});
    function join(a,b){var s="";for(var i=a;i<b;i++) s+=words[i][0]+(i<b-1&&words[i][1]?" ":"");return s;}
    var best=null,first=0; /* 가장 큰 글씨를 먼저 찾되, 조금 작게 해서 쉼표·마침표에서 줄이 나뉘면 그쪽을 고름 */
    for(var fs=104;fs>=44&&(!first||fs>=first-24);fs-=3){
      ctx.font=fs+"px "+FONT;
      for(var n=1;n<=5;n++){
        var lh=fs*(n>4?.9:.98),nfs=name?Math.max(54,Math.min(68,fs*.74)):0,mid=735-nfs*.62,top=mid-lh*(n-1)/2,bot=mid+lh*(n-1)/2,ny=bot+fs*.42+nfs*.82;
        if(top-fs*.42<538||bot+fs*.45>912||(name&&ny+nfs*.4>916)||n>words.length) continue;
        var room=[]; for(var k=0;k<n;k++){var y=top+k*lh,a=span(y-fs*.4),b=span(y+fs*.3);room.push(Math.min(a[1],b[1])-Math.max(a[0],b[0]));}
        (function go(k,from,used,cost){
          if(k===n){if(from===words.length&&(!best||cost<best.cost)) best={fs:fs,lh:lh,top:top,lines:used,cost:cost,nfs:nfs,ny:ny,name:name};if(best&&!first) first=fs;return;}
          for(var to=from+1;to<=words.length-(n-1-k);to++){
            var s=join(from,to),w=ctx.measureText(s).width; if(w>room[k]) break;
            var r=1-w/room[k],c=r*r; if(to<words.length&&/^(때|곳|것|수|줄|적|날|일)/.test(words[to][0])) c+=.6; if(k<n-1&&/[,.!?”]$/.test(s)) c-=.15; if(k===n-1&&w<fs*1.6) c+=.4; if(/[,.!?] /.test(s)) c+=.45;
            go(k+1,to,used.concat([s]),cost+c+.10);
          }
        })(0,0,[],first?(first-fs)*.014:0);
      }
    }
    return best;
  }
  function blur(a,w,h,s){
    var r=Math.ceil(s*2.6),k=[],t=0,i,x,y,v,o=new Float32Array(a.length),p=new Float32Array(a.length);
    for(i=-r;i<=r;i++){v=Math.exp(-i*i/(2*s*s));k.push(v);t+=v;} k=k.map(function(q){return q/t;});
    for(y=0;y<h;y++) for(x=0;x<w;x++){v=0;for(i=-r;i<=r;i++) v+=a[y*w+Math.min(w-1,Math.max(0,x+i))]*k[i+r];o[y*w+x]=v;}
    for(y=0;y<h;y++) for(x=0;x<w;x++){v=0;for(i=-r;i<=r;i++) v+=o[Math.min(h-1,Math.max(0,y+i))*w+x]*k[i+r];p[y*w+x]=v;}
    return p;
  }
  function noise(w,h,s,seed){
    var gw=Math.ceil(w/s)+3,gh=Math.ceil(h/s)+3,g=new Float32Array(gw*gh),q=seed,i,x,y,o=new Float32Array(w*h);
    function rnd(){q=(q*1664525+1013904223)>>>0;return q/4294967296;}
    for(i=0;i<g.length;i++) g[i]=(rnd()+rnd()+rnd()-1.5)*2;
    for(y=0;y<h;y++){var fy=y/s,iy=fy|0,ty=fy-iy;ty=ty*ty*(3-2*ty);
      for(x=0;x<w;x++){var fx=x/s,ix=fx|0,tx=fx-ix;tx=tx*tx*(3-2*tx);var j=iy*gw+ix;
        o[y*w+x]=(g[j]*(1-tx)+g[j+1]*tx)*(1-ty)+(g[j+gw]*(1-tx)+g[j+gw+1]*tx)*ty;}}
    return o;
  }
  function carve(ctx,L){
    var w=BW*2,h=BH*2,N=w*h,c=document.createElement("canvas"),x,y,i,k; c.width=w;c.height=h;
    var m=c.getContext("2d",{willReadFrequently:true});
    m.scale(2,2);m.translate(540-X0,735-Y0);m.rotate(-.014);m.textAlign="center";m.lineJoin="round";m.fillStyle=m.strokeStyle="#fff";
    function put(s,yy,fs){var sp=span(yy),cx=(sp[0]+sp[1])/2-540,by=yy-735+fs*.3;m.font=fs+"px "+FONT;m.lineWidth=Math.max(2.2,fs*.042);m.fillText(s,cx,by);m.strokeText(s,cx,by);}
    L.lines.forEach(function(s,n){put(s,L.top+n*L.lh,L.fs);});
    if(L.name) put(L.name,L.ny,L.nfs); /* 이름은 문장 아래에 작게 */
    var src=m.getImageData(0,0,w,h).data,n7=noise(w,h,7,11),n7b=noise(w,h,7,23),n22=noise(w,h,22,5),n22b=noise(w,h,22,8);
    var d=new Float32Array(N),D=1.4142;
    for(y=0;y<h;y++) for(x=0;x<w;x++){i=y*w+x;
      var sx=Math.min(w-1,Math.max(0,Math.round(x+n7[i]*.75+n22[i]*.95))),sy=Math.min(h-1,Math.max(0,Math.round(y+n7b[i]*.75+n22b[i]*.95)));
      d[i]=src[(sy*w+sx)*4+3]>127?1e4:0;}
    for(y=1;y<h-1;y++) for(x=1;x<w-1;x++){i=y*w+x;if(d[i]) d[i]=Math.min(d[i],d[i-1]+1,d[i-w]+1,d[i-w-1]+D,d[i-w+1]+D);}
    for(y=h-2;y>0;y--) for(x=w-2;x>0;x--){i=y*w+x;if(d[i]) d[i]=Math.min(d[i],d[i+1]+1,d[i+w]+1,d[i+w+1]+D,d[i+w-1]+D);}
    var dep=new Float32Array(N),ht=new Float32Array(N),n3=noise(w,h,3,31),n8=noise(w,h,8,41);
    for(i=0;i<N;i++) if(d[i]>0){dep[i]=1-Math.pow(1-Math.min(1,d[i]/8),1.6);ht[i]=-dep[i]*11+n3[i]*.35+n8[i]*.5;}
    ht=blur(ht,w,h,.95);
    var l=Math.hypot(.76,.42,.5),lx=-.76/l,ly=-.42/l,lz=.5/l,lh=Math.hypot(lx,ly),ux=lx/lh,uy=ly/lh,t=lz/lh;
    var sh=new Float32Array(N),off=[]; for(k=1;k<=16;k++) off.push([Math.round(ux*k)+Math.round(uy*k)*w,k*t]);
    for(y=18;y<h-18;y++) for(x=18;x<w-18;x++){i=y*w+x;if(ht[i]>-.05) continue;var b=0;
      for(k=0;k<16;k++){var q=(ht[i+off[k][0]]-ht[i]-off[k][1])/1.3;if(q>b) b=q;} sh[i]=Math.min(1,b);}
    sh=blur(sh,w,h,.9);
    var ao=blur(dep,w,h,1.6),ins=new Float32Array(N); for(i=0;i<N;i++) ins[i]=Math.min(1,dep[i]*2); ins=blur(ins,w,h,.8);
    var out=ctx.getImageData(X0,Y0,BW,BH),o=out.data,A=.21,T=[.765,.70,.64],P=.54;
    for(y=1;y<BH-1;y++) for(x=1;x<BW-1;x++){
      var F=[0,0,0],hit=0;
      for(k=0;k<4;k++){i=(y*2+(k>>1))*w+x*2+(k&1);
        if(ins[i]<.002&&Math.abs(ht[i])<.002){F[0]++;F[1]++;F[2]++;continue;} hit=1;
        var gx=(ht[i+1-w]+2*ht[i+1]+ht[i+1+w]-ht[i-1-w]-2*ht[i-1]-ht[i-1+w])/8,gy=(ht[i+w-1]+2*ht[i+w]+ht[i+w+1]-ht[i-w-1]-2*ht[i-w]-ht[i-w+1])/8;
        var lam=Math.max(0,(-gx*lx-gy*ly+lz)/Math.sqrt(gx*gx+gy*gy+1))/lz;
        var f=A*(1-.58*ao[i])+(1-A)*Math.min(2.7,Math.pow(lam,1.25))*(1-sh[i])*(lam<1.15?1-.34*dep[i]:1);
        for(var z=0;z<3;z++) F[z]+=f*(1-ins[i]+ins[i]*T[z]);}
      if(hit){i=(y*BW+x)*4;for(z=0;z<3;z++) o[i+z]=Math.min(255,o[i+z]*Math.pow(F[z]/4,P));}
    }
    ctx.putImageData(out,X0,Y0);
  }
  var bg=null;
  function load(){return bg||(bg=new Promise(function(ok,no){var im=new Image();im.onload=function(){ok(im);};im.onerror=function(){bg=null;no(new Error("bg"));};im.src="files/epitaph/stone.jpg";}));}
  /* 카드 한 장을 그려 JPG(Blob)로 돌려줌 */
  function draw(text,name){
    var f=document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load("80px "+FONT,text+(name||"")),document.fonts.load('26px "Noto Serif KR"',"데스카페 · deathcafe.co.kr")]),new Promise(function(r){setTimeout(r,6000);})]).catch(function(){}):Promise.resolve();
    return Promise.all([load(),f]).then(function(a){
      var c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d",{willReadFrequently:true});
      x.drawImage(a[0],0,0,W,H);var L=layout(x,text,name||"");if(!L) throw new Error("long");carve(x,L);
      x.font='26px "Noto Serif KR",serif';x.textAlign="center";x.fillStyle="#ffeed2";x.fillText("데스카페 · deathcafe.co.kr",540,1306);
      return new Promise(function(ok,no){c.toBlob(function(b){b?ok(b):no(new Error("blob"));},"image/jpeg",.92);});
    });
  }
  return {draw:draw,load:load};
})();
