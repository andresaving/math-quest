/* Printing from the Home Screen icon. The web icon ignores window.print(), and the girls' iPads have no Safari to hand the sheet to,
   so the sheet is drawn as a one-page PDF and given to the iPad's own share menu, which has Print. Everywhere else: the normal print window. */
(()=>{
const W=816,H=1056,M=48,Z=2.5;
function page(el){
  const host=document.createElement('div');host.style.cssText='position:absolute;left:-3000px;top:0;width:720px';host.setAttribute('aria-hidden','true');
  const c=el.cloneNode(true);c.style.cssText='box-shadow:none;padding:0;filter:none;max-width:none;width:720px';host.append(c);document.body.append(host);
  try{
    const o=c.getBoundingClientRect(),k=Math.min(1,(H-2*M)/o.height),cv=document.createElement('canvas'),x=cv.getContext('2d');cv.width=W*Z;cv.height=H*Z;
    x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.scale(Z,Z);x.translate(M+(720-720*k)/2,M);x.scale(k,k);x.translate(-o.left,-o.top);
    const line=(x1,y,x2,s,w,d=[])=>{x.strokeStyle=s;x.lineWidth=w;x.setLineDash(d);x.beginPath();x.moveTo(x1,y);x.lineTo(x2,y);x.stroke();};
    c.querySelectorAll('header,.hl,.draw').forEach(e=>{const r=e.getBoundingClientRect();
      if(e.matches('.draw')){x.strokeStyle='#999';x.lineWidth=2;x.setLineDash([6,5]);x.strokeRect(r.left+1,r.top+1,r.width-2,r.height-2);return;}
      line(r.left,r.bottom-1,r.right,e.matches('.hl')?'#555':'#333',2);
      if(e.matches('.hl'))line(r.left,r.top+r.height/2,r.right,'#9aa7c4',1.5,[6,6]);});
    x.setLineDash([]);
    const t=document.createTreeWalker(c,NodeFilter.SHOW_TEXT),g=document.createRange();
    for(let n;n=t.nextNode();){const s=getComputedStyle(n.parentElement),each=s.letterSpacing!=='normal'&&parseFloat(s.letterSpacing);
      x.font=`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;x.fillStyle=s.color;const f=x.measureText('x');
      for(const m of n.data.matchAll(each?/\S/gu:/\S+/g)){g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);const r=g.getClientRects()[0];if(!r)continue;
        const a=f.fontBoundingBoxAscent,d=f.fontBoundingBoxDescent;x.fillText(m[0],r.left,r.top+(r.height-a-d)/2+a);}}
    return cv;
  }finally{host.remove();}
}
function pdf(cv){
  const j=atob(cv.toDataURL('image/jpeg',.92).split(',')[1]),draw='q 612 0 0 792 0 0 cm /I Do Q';let s='%PDF-1.4\n';const at=[];
  ['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>',
   `<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n${j}\nendstream`,
   `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`].forEach((b,i)=>{at.push(s.length);s+=`${i+1} 0 obj\n${b}\nendobj\n`;});
  const x=s.length;s+=`xref\n0 6\n0000000000 65535 f \n${at.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return Uint8Array.from(s,ch=>ch.charCodeAt(0));
}
let busy=false;
// true: the share menu is open, so the page can say "tap Print"
window.printSheet=(el,name)=>{
  if(busy)return false; // second tap while the menu is opening
  if(navigator.standalone&&navigator.canShare)try{
    const f=new File([pdf(page(el))],name+'.pdf',{type:'application/pdf'});
    if(navigator.canShare({files:[f]})){busy=true;navigator.share({files:[f]}).catch(()=>{}).finally(()=>{busy=false;});return true;}
  }catch(e){}
  window.print();return false;
};
window.printSheet.pdf=el=>pdf(page(el));
})();
