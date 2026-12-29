/* Sikatrix motion pieces. Each scene is a pure function of time in seconds and returns SVG markup,
   so the same drawing works in a browser preview and in a frame renderer. */
const NAVY='#1B3A6B',DEEP='#0F2347',GOLD='#D4920A',SUN='#F0A823',PALE='#FBE3B0',MUTE='#5B6B84',LINE='#DCE4EF';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p;
const pr=(t,a,b)=>cl((t-a)/(b-a));
const io=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const out=p=>1-Math.pow(1-p,3);
const pop=p=>p<=0?0:p>=1?1:1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2);
const n=v=>Math.round(v*100)/100;
const rand=v=>'R'+Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g,' ');
const T=(x,y,s,txt,o={})=>`<text x="${n(x)}" y="${n(y)}" font-size="${n(s)}" font-weight="${o.w||600}" fill="${o.f||DEEP}" text-anchor="${o.a||'start'}" opacity="${n(o.o??1)}" letter-spacing="${o.ls||'-.01em'}">${txt}</text>`;
const R=(x,y,w,h,r,f,o='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0,w))}" height="${n(Math.max(0,h))}" rx="${n(r)}" fill="${f}" ${o}/>`;
const card=(x,y,w,h,r,k=1)=>R(x+4,y+14*k,w-8,h,r,'#0F2347','opacity=".07"')+R(x+1,y+5*k,w-2,h,r,'#0F2347','opacity=".06"')+R(x,y,w,h,r,'#fff');
const tick=(x,y,s,p)=>p<=0?'':`<g transform="translate(${n(x)} ${n(y)}) scale(${n(s*pop(p))})"><circle r="16" fill="${GOLD}"/><path d="M-7 .5 -2 6 8-5.5" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${n(1-out(pr(p,.35,1)))}"/></g>`;

/* Light cream to pale blue ground with two slow gold swells. Periodic in the loop length. */
function ground(t,L){
  const a=t/L*Math.PI*2,s=Math.sin(a),c=Math.cos(a);
  return `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6E1"/><stop offset=".55" stop-color="#FBFAF6"/><stop offset="1" stop-color="#E6EFFB"/></linearGradient>
  <linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="${PALE}"/><stop offset=".5" stop-color="${SUN}"/><stop offset="1" stop-color="${GOLD}"/></linearGradient>
  <linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="#F7CF7C" stop-opacity=".5"/><stop offset="1" stop-color="#F7CF7C" stop-opacity=".08"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#g)"/>
  <path d="M-40 ${n(560+18*s)}C260 ${n(450+30*c)} 520 ${n(690-26*s)} 820 ${n(590+20*c)}S1240 ${n(470-24*s)} 1330 ${n(520+16*c)}V760H-40Z" fill="url(#w)"/>
  <path d="M-40 ${n(640-14*c)}C300 ${n(560+22*s)} 640 ${n(740-18*c)} 940 ${n(650+16*s)}S1260 ${n(590+14*c)} 1330 ${n(610-10*s)}V760H-40Z" fill="url(#w)"/>`;
}
/* Bottom caption: rises in, underline draws, leaves. */
function cap(t,a,b,txt,w){
  const i=out(pr(t,a,a+.55)),o=io(pr(t,b-.4,b)),k=i*(1-o);if(k<=0)return'';
  const u=out(pr(t,a+.25,a+1));
  return `<g opacity="${n(k)}" transform="translate(0 ${n(22*(1-i)-14*o)})">${T(640,672,46,txt,{w:700,a:'middle'})}${R(640-w/2,688,w*u,6,3,GOLD)}</g>`;
}

/* ---------- Piece 1: loose papers become one page. 10 seconds. ---------- */
const P1=10;
const SLIPS=[
 {k:'Invoice', v:1240000,x:120,y:66, r:-10,l:'Invoice'},
 {k:'Till slip',v:0,x:372,y:300,r:7, l:'Till slip'},
 {k:'Payslip',v:0,x:556,y:58, r:-5,l:'Payslip'},
 {k:'Bank',v:0,x:980,y:86, r:10,l:'Bank line'},
 {k:'Fuel',v:0,x:768,y:296,r:-8,l:'Fuel slip'},
 {k:'Bill',v:0,x:140,y:346,r:9,l:'Rent bill'}];
const FIG=[['Sales',1240000,1],['Profit before tax',153000,153/1240],['Money in the bank',535000,535/1240]];
function piece1(t){
  t=((t%P1)+P1)%P1;let s=ground(t,P1);
  const win=io(pr(t,2.5,3.5)),page=io(pr(t,5.3,6.3)),leave=io(pr(t,9.25,9.95));
  /* cloud window, then page */
  const W={x:mix(230,270,page),y:mix(62,48,page),w:mix(820,740,page),h:mix(520,528,page)};
  let g='';
  if(win>0){
    g+=`<g opacity="${n(win)}" transform="translate(0 ${n(50*(1-win))})">${card(W.x,W.y,W.w,W.h,26)}`;
    const wo=1-pr(page,0,.45);
    if(wo>0)g+=`<g opacity="${n(wo)}">${R(W.x,W.y,W.w,70,26,NAVY)}${R(W.x,W.y+40,W.w,30,0,NAVY)}<path transform="translate(${n(W.x+34)} ${n(W.y+16)}) scale(1.6)" d="M7 21a6 6 0 0 1-.6-12A8 8 0 0 1 21.7 7.6 6.7 6.7 0 0 1 21 21Z" fill="${SUN}"/>${T(W.x+86,W.y+48,34,'Your books',{f:'#fff'})}</g>`;
    if(page>.5)g+=`<g opacity="${n(pr(page,.55,1))}">${T(W.x+46,W.y+78,40,'Your month on one page',{w:700})}</g>`;
    g+='</g>';
  }
  /* slips: scatter, become rows, then pair up into three figures */
  SLIPS.forEach((c,i)=>{
    const inn=out(pr(t,.1+i*.13,.9+i*.13)),row=io(pr(t,2.75+i*.13,3.75+i*.13)),mer=io(pr(t,5.3+(i%3)*.08,6.25+(i%3)*.08));
    if(inn<=0)return;
    const fl=(1-row)*Math.sin(t*1.5+i*1.9)*9,sw=(1-row)*Math.sin(t*1.1+i)*2.2;
    const j=Math.floor(i/2),ry=W.y+92+i*69,fy=W.y+118+j*132;
    const x=mix(mix(c.x,W.x+30,row),W.x+30,mer),y=mix(mix(c.y+fl+60*(1-inn),ry,row),fy,mer);
    const w=mix(mix(168,W.w-60,row),W.w-60,mer),h=mix(mix(208,57,row),116,mer),r=(c.r+sw)*(1-row);
    const op=inn*(1-pr(mer,.2,.75));
    g+=`<g opacity="${n(op)}" transform="rotate(${n(r)} ${n(x+w/2)} ${n(y+h/2)})">`;
    if(row<1)g+=`<g opacity="${n(1-row)}">${R(x+3,y+12,w-6,h,12,DEEP,'opacity=".1"')}</g>`;
    g+=R(x,y,w,h,mix(12,14,row),row<1?'#fff':'#F4F7FC');
    const po=1-pr(row,0,.45);
    if(po>0){g+=`<g opacity="${n(po)}">${R(x,y,w,14,7,i%2?SUN:NAVY)}${T(x+18,y+60,31,c.l,{w:700})}`;
      [0,1,2].forEach(q=>g+=R(x+18,y+84+q*28,[118,132,92][(q+i)%3],10,5,LINE));g+=R(x+18,y+170,64,16,8,i%2?PALE:'#CFDDF1')+'</g>';}
    const ro=pr(row,.55,1)*(1-pr(mer,0,.18));
    if(ro>0)g+=`<g opacity="${n(ro)}">${T(x+74,y+40,32,c.l)}${R(x+w-200,y+23,128,12,6,'#C9D6E8')}${tick(x+38,y+29,1,pr(t,3.75+i*.16,4.25+i*.16))}</g>`;
    g+='</g>';
  });
  /* three figures */
  if(page>0)FIG.forEach((f,j)=>{
    const a=pr(t,5.8+j*.14,6.2+j*.18),c=out(pr(t,5.9+j*.14,7.3+j*.18)),y=W.y+118+j*132;if(a<=0)return;
    g+=`<g opacity="${n(a)}">${T(W.x+46,y+52,34,f[0],{w:500,f:MUTE})}${T(W.x+W.w-46,y+56,48,rand(f[1]*c),{w:700,a:'end',f:j==1?GOLD:NAVY})}${R(W.x+46,y+78,W.w-92,14,7,'#EDF2F9')}${R(W.x+46,y+78,(W.w-92)*f[2]*c,14,7,j==1?'url(#r)':NAVY)}</g>`;
  });
  /* gold sweep that gathers the slips */
  const d=io(pr(t,2.2,3.6)),e=io(pr(t,2.9,4.3));
  if(d>0&&e<1)g=g.replace(/^/,'')+`<path d="M-60 520C180 300 330 620 560 400S860 90 1010 300 1240 420 1340 180" fill="none" stroke="url(#r)" stroke-width="16" stroke-linecap="round" pathLength="1" stroke-dasharray="${n(Math.max(.001,d-e))} 2" stroke-dashoffset="${n(-e)}" opacity=".9"/>`;
  /* gold base from the logo slides under the page */
  const b=pop(pr(t,7.3,8));
  if(b>0){const bx=W.x+30,bw=W.w-60,by=W.y+W.h+4+26*(1-b);
    g=`<path opacity="${n(cl(b*2))}" d="M${n(bx)} ${n(by)}Q${n(bx+bw/2)} ${n(by+16)} ${n(bx+bw)} ${n(by)}V${n(by+22)}H${n(bx)}Z" fill="${SUN}"/>`+g;}
  s+=`<g opacity="${n(1-leave)}" transform="translate(0 ${n(-46*leave)})">${g}</g>`;
  return s+cap(t,.5,2.6,'Slips, invoices and bank lines',644)+cap(t,2.95,5.35,'Sorted in the cloud',414)+cap(t,5.75,9.7,'One clear page, every month',634);
}

/* ---------- Piece 2: bank lines find their slips, then live on any device. 9 seconds. ---------- */
const P2=9;
const BANK=[['Card sales','R4 600'],['Fuel','R820'],['Rent','R9 500'],['Customer','R7 250']];
const BOOK=[['Rent bill',2],['Invoice 104',3],['Till slip',0],['Fuel slip',1]];
function piece2(t){
  t=((t%P2)+P2)%P2;let s=ground(t,P2),g='';
  const go=io(pr(t,4.95,5.55)),leave=io(pr(t,8.3,8.95));
  const col=(x,title,a,fill)=>{const p=out(pr(t,a,a+.7));if(p<=0)return'';
    return `<g opacity="${n(p)}" transform="translate(0 ${n(40*(1-p))})">${card(x,62,470,508,26)}${R(x,62,470,76,26,fill)}${R(x,102,470,36,0,fill)}${T(x+34,114,38,title,{f:'#fff',w:700})}</g>`;};
  if(go<1){const fade=1-pr(go,.1,.8);
    let q=col(70,'Bank feed',.1,NAVY)+col(740,'Your books',.3,DEEP);
    const Y=i=>160+i*100;
    const M=[2.05,2.55,3.05,3.55]; /* moment each bank line is matched */
    BOOK.forEach((b,i)=>{const m=M[b[1]],p=out(pr(t,m,m+.55)),f=1-pr(t,4.55,4.95);if(p<=0)return;
      const y1=Y(b[1])+40,y2=Y(i)+40;
      q+=`<path d="M540 ${y1}C640 ${y1} 640 ${y2} 740 ${y2}" fill="none" stroke="url(#r)" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="${n(Math.max(.001,p))} 2" opacity="${n(f)}"/>`;});
    BANK.forEach((b,i)=>{const p=out(pr(t,.55+i*.22,1.15+i*.22)),m=pr(t,M[i]-.1,M[i]+.25);if(p<=0)return;
      const x=94-120*(1-p),y=Y(i);
      q+=`<g opacity="${n(p)}">${R(x,y,422,80,16,m>0?'#FFF4DA':'#F1F5FB')}${T(x+24,y+51,33,b[0],{w:500})}${T(x+398,y+52,36,b[1],{w:700,a:'end',f:NAVY})}</g>`;});
    BOOK.forEach((b,i)=>{const p=out(pr(t,.75+i*.18,1.35+i*.18)),m=pr(t,M[b[1]]+.4,M[b[1]]+.85);if(p<=0)return;
      const x=764+120*(1-p),y=Y(i);
      q+=`<g opacity="${n(p)}">${R(x,y,422,80,16,m>0?'#FFF4DA':'#F1F5FB')}${T(x+24,y+51,33,b[0],{w:500})}<circle cx="${n(x+378)}" cy="${y+40}" r="21" fill="none" stroke="#C3D0E2" stroke-width="4" opacity="${n(1-m)}"/>${tick(x+378,y+40,1.45,m)}</g>`;});
    g+=`<g opacity="${n(fade)}" transform="translate(${n(640*(go*.18))} ${n(316*go*.18)}) scale(${n(1-.18*go)})">${q}</g>`;
  }
  if(go>.75){
    const lp=out(pr(t,5.35,6.1)),pp=pop(pr(t,5.6,6.35)),bars=[.42,.55,.5,.68,.74,.92];
    let L=R(236,470+66,808,30,14,'#C9D3E1')+R(236,536,808,12,6,'#E3E9F2')+R(300,66,680,474,24,DEEP)+R(318,84,644,438,12,'#fff')+T(352,146,36,'Money in the bank',{w:500,f:MUTE})+T(352,208,58,rand(535000*out(pr(t,5.6,7))),{w:700,f:NAVY});
    bars.forEach((b,i)=>{const h=250*b*out(pr(t,5.75+i*.1,6.6+i*.1));L+=R(352+i*84,498-h,58,h,10,i==5?'url(#r)':'#C7D7EE');});
    g+=`<g opacity="${n(lp)}" transform="translate(0 ${n(60*(1-lp))})">${L}</g>`;
    if(pp>0){let F=R(866,196,228,392,34,DEEP)+R(880,210,200,364,22,'#fff')+T(980,268,30,'Matched',{w:600,a:'middle',f:MUTE})+T(980,334,60,'4 of 4',{w:700,a:'middle',f:NAVY})+tick(980,440,3.3,pr(t,6.3,6.95));
      g+=`<g opacity="${n(cl(pp*1.6))}" transform="translate(${n(90*(1-pp))} 0)">${F}</g>`;}
  }
  s+=`<g opacity="${n(1-leave)}" transform="translate(0 ${n(-40*leave)})">${g}</g>`;
  return s+cap(t,.4,2,'Bank lines arrive by themselves',696)+cap(t,2.1,5,'Each one finds its slip',476)+cap(t,5.45,8.75,'Up to date on any device',540);
}
/* d: seconds in the loop. start: the finished picture, used as frame 0 so the still and the video match. */
const PIECES={papers:{d:P1,start:8,f:piece1},feed:{d:P2,start:7.2,f:piece2}};
export {PIECES};
