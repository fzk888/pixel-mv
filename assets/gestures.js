// Classic sprites. Keep the head and feet on their original sheet, paint only local gestures.
window.PixelGestures = (() => {
  const clips = [
    ['girl.tap','点击屏幕','girl.call',1.1],
    ['boy.lowerPhone','放下手机','boy.reach',1.2],
    ['boy.retract','伸手落空','boy.reach',1.4],
    ['pair.warm','捧手取暖','pair.hands',1.8],
    ['boy.shiver','受冷发抖','boy.shy',1.2],
  ].map(([id,name,base,seconds])=>({id,name,base,seconds}));
  const {PI, sin, round:R, abs:A, max}=Math;
  const ease=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)};
  const buffer=document.createElement('canvas');
  buffer.width=176;buffer.height=150;
  const layer=buffer.getContext('2d');
  function draw(dst,clip,q,h){
    const g=layer;
    const cast=(id,x,y,height,phase)=>PixelCast.draw(dst,id,phase,x,y,height);
    function B(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),w,h)}
    function E(x,y,w,h,c){
      for(let dy=-h;dy<=h;dy++){
        const dx=R(w*Math.sqrt(1-(dy/h)**2));
        B(x-dx,y+dy,dx*2+1,1,c);
      }
    }
    function at(x,y,draw,angle){
      g.save();g.translate(x,y);g.rotate(angle);draw();g.restore();
    }
    const edge='#1e0d1f', skin='#ffdfc8', shade='#e7a18a';
    const coralSleeve=['#e4434b','#ff7669','#a32c44'], teal=['#008486','#22a1a1','#005865'];
    function limbs(x,y,height,paint) {
      g.clearRect(0,0,176,150);g.save();g.translate(74,121);
      try { paint(); } finally { g.restore(); }
      PixelCast.attach(dst,x,y,height,[0,0],ctx=>{
        ctx.imageSmoothingEnabled=false;ctx.drawImage(buffer,-74,-121);
      });
    }
    function stroke(c,r,pts){
      for(let i=2;i<pts.length;i+=2){
        const x=pts[i-2],y=pts[i-1],w=pts[i]-x,h=pts[i+1]-y,n=max(A(w),A(h),1);
        for(let j=0;j<=n;j++)E(x+w*j/n,y+h*j/n,r,r,c)
      }
    }
    function sleeve(c,...p){
      stroke(edge,6,p);stroke(c[2],4,p);stroke(c[0],4,p.map((z,i)=>z-(i%2)));
      stroke(c[1],1,p.map((z,i)=>z-(i%2)*3))
    }
    function mitt(x,y,spread=0){
      for(const [w,c] of [[2,edge],[0,skin]]){
        E(x,y,4+w,4+w,c);
        if(spread>.12)for(let j=-1;j<=1;j++)stroke(c,1+w,[x+2,y+j*2,x+R((j===0?8:6)*spread),y+R(j*(2+3*spread))]);
        if(spread>.55)stroke(c,1+w,[x,y-2,x+1,y-6])
      }
      B(x-2,y+3,5,1,shade);B(x-2,y-2,3,1,'#fff2df')
    }
    function tap(x,y,h,q){
      // Free hand travels from the red coat to the phone, hesitates and taps.
      const a=ease(q/.42),press=ease((q-.42)/.12)-ease((q-.6)/.18),ret=ease((q-.73)/.27);
      without([[6,-28],[19,-28],[19,-14],[6,-14]],1);
      limbs(x,y,h,()=>{
        // Hem and hair behind the raised sleeve.
        B(5,-37,11,19,edge);B(6,-36,7,15,'#de4548');B(7,-33,3,8,'#ff7566');
        B(13,-37,7,17,edge);B(14,-36,6,13,'#762d31');B(17,-29,4,4,'#5e2532');
        const px=R(12-17*a-3*press+7*ret), py=R(-21-16*a-2*press-4*sin(a*PI)+2*ret);
        sleeve(coralSleeve,10,-39,12+R(2*sin(a*PI))-6*R(a),-29,px+R(a*4),py-4+R(5*a));
        if(a>.8){stroke(edge,3,[px-1,py,px-5,py-3]);stroke(skin,1,[px-1,py,px-5,py-3])}
        mitt(px,py)
      });
    }
    // Exclude the original moving limb in foot-relative coordinates, leaving the
    // current backdrop visible through the space between the sleeve and coat.
    function without(polygon,phase){
      dst.save();
      dst.beginPath();dst.rect(-h,-h*1.1,2*h,1.2*h);
      polygon.forEach(([x,y],i)=>{
        if(i===0)dst.moveTo(x*h/100,y*h/100);
        else dst.lineTo(x*h/100,y*h/100);
      });
      dst.closePath();dst.clip('evenodd');
      cast(clip.base,0,0,h,phase);
      dst.restore();
    }
    function reachBack(x,y,h,q){
      const pull=ease((q-.22)/.55),open=1-ease((q-.16)/.36);
      if(q>=.8){cast('boy.reach',x,y,h,1);return}
      // Retract the outstretched sleeve, keeping the original face and scarf.
      without([[10,-49],[19,-51],[19,-59],[39,-59],[39,-28],[10,-28]],.4);
      limbs(x,y,h,()=>{
        const hx=R(27-15*pull),hy=R(-49+28*pull),el=R(16-2*pull);
        B(9,-46,5,19,edge);B(9,-45,3,18,teal[0]);
        sleeve(teal,8,-44,el,-42+R(9*pull),hx-R(5*(1-pull)),hy+R(3-8*pull));
        mitt(hx,hy,open)
      });
    }
    function lowerPhone(x,y,h,q){
      const low=ease(q),px=R(15+6*low),py=R(-36+16*low);
      without([[8,-42],[22,-42],[22,-14],[9,-14],[7,-20],[6,-25]],1);
      limbs(x,y,h,()=>{
        B(6,-29,3,10,edge);B(6,-23,1,5,'#56395d');
        B(6,-35,3,10,teal[2]);
        sleeve(teal,11,-39,11+R(3*low),-30,px-4,py+R(4-10*low));
        at(px,py,()=>{
          B(-6,-10,12,21,edge);B(-5,-9,10,19,'#35578f');B(-5,-8,1,15,'#7fa3c5');
          B(1,-7,3,3,edge);B(-3,5,7,3,'#29406a')
        },.23-.77*low);
        mitt(px-4,py+2)
      })
    }
    function cupHands(x,y,h,q){
      limbs(x,y,h,()=>{
        const Y=-26-R(11*q);
        const elbow=-31-R(2*q);
        B(-11,-39,2,15,edge);B(9,-36,2,13,coralSleeve[1]);
        sleeve(teal,-11,-40,-9,elbow,-4,Y);
        sleeve(coralSleeve,10,-39,8,elbow+1,3,Y+2);
        mitt(-4,Y);mitt(3,Y+1)
      })
    }
    if(clip.id==='boy.retract') return reachBack(0,0,h,q);
    if(clip.id==='boy.lowerPhone') return lowerPhone(0,0,h,q);
    if(clip.id==='girl.tap') return tap(0,0,h,q);
    if(clip.id==='boy.shiver'){
      const p=1-ease((q-.4)/.48);
      const dx=R(h*.012*p*sin(52*q));
      dst.save();
      // Shear around the feet so the shoes stay planted.
      dst.transform(1,0,-dx/h,1,0,0);
      cast(clip.base,0,0,h,.46);
      dst.restore();
      dst.globalAlpha*=p;
      return limbs(dx,0,h,()=>{
        for(let j=0;j<2;j++){
          const v=-32-j*6;
          stroke('#98e6ff',1,[v,-55,v-3,-49,v,-44,v-2,-37]);
        }
        for(let j=0;j<4;j++)B(-19+j*11,-92+(q*32+j*43)%24,1,4,'#98e6ff');
      });
    }
    // When the hands meet, restore the background behind the original low clasp.
    const phase=Math.min(1,q*1.55);
    if(phase<.64)return cast(clip.base,0,0,h,phase);
    without([[-12,-44],[-5,-41],[0,-41],[11,-44],[9,-31],[7,-26],[4,-19],[-9,-19],[-9,-31]],phase);
    cupHands(0,0,h,ease((q-.415)/.53));
  }
  return {clips,draw};
})();
