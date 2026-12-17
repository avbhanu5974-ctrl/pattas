const $=id=>document.getElementById(id), c=$('c'), x=c.getContext('2d');
const chars=".:-=+*oxO#%@", STEP=6;
let img=null, dots=[], start=0, mx=-999, my=-999;

function build(){
  c.width=innerWidth; c.height=innerHeight;
  if(!img) return;
  const top=110, s=Math.min(c.width/img.width,(c.height-top)/img.height);
  const pw=img.width*s, ph=img.height*s;
  const w=Math.max(1,Math.floor(pw/STEP)), h=Math.max(1,Math.floor(ph/STEP));
  const o=document.createElement('canvas'); o.width=w; o.height=h;
  const g=o.getContext('2d'); g.drawImage(img,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data, cut=+$('cut').value;
  const left=(c.width-pw)/2;
  dots=[];
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const k=(j*w+i)*4, l=.299*d[k]+.587*d[k+1]+.114*d[k+2];
    if(l<cut) continue;
    dots.push({tx:left+i*STEP+STEP/2, ty:top+j*STEP,
      x:Math.random()*c.width, y:Math.random()*c.height,
      ch:chars[Math.min(chars.length-1,Math.floor(l/256*chars.length))],
      a:.25+.75*l/255, delay:(j/h)*2200+Math.random()*600});
  }
  start=performance.now();
}

function frame(now){
  x.fillStyle='#000'; x.fillRect(0,0,c.width,c.height);
  x.textAlign='center'; x.textBaseline='middle';
  x.fillStyle='#fff'; x.font='bold 36px Impact, "Arial Narrow", sans-serif';
  x.fillText($('t1').value,c.width/2,40,c.width-20);
  x.fillStyle='#f5c518'; x.font='22px "Arial Narrow", sans-serif';
  x.fillText($('t2').value,c.width/2,80,c.width-20);
  x.fillStyle='#fff'; x.font='bold 8px monospace';
  const t=now-start;
  for(const p of dots){
    if(t>p.delay){
      let gx=p.tx+Math.sin(now/600+p.ty/40)*1.5, gy=p.ty;
      const dx=gx-mx, dy=gy-my, r=Math.hypot(dx,dy);
      if(r<90&&r>0){const f=(90-r)/r; gx+=dx*f; gy+=dy*f;}
      p.x+=(gx-p.x)*.08; p.y+=(gy-p.y)*.08;
      x.globalAlpha=p.a; x.fillText(p.ch,p.x,p.y);
    }
  }
  x.globalAlpha=1;
  if(!img){x.font='28px sans-serif'; x.fillText('Choose a photo below',c.width/2,c.height/2);}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

$('file').onchange=e=>{
  const f=e.target.files[0]; if(!f) return;
  const im=new Image();
  im.onload=()=>{img=im; $('msg').textContent=''; build(); c.scrollIntoView();};
  im.onerror=()=>$('msg').textContent='That photo could not be opened. Try a JPG or PNG.';
  im.src=URL.createObjectURL(f);
};
$('cut').oninput=build;
$('play').onclick=()=>{build(); c.scrollIntoView();};
c.onpointermove=c.onpointerdown=e=>{
  const r=c.getBoundingClientRect();
  mx=(e.clientX-r.left)*c.width/r.width; my=(e.clientY-r.top)*c.height/r.height;
};
c.onpointerleave=c.onpointerup=c.onpointercancel=()=>{mx=my=-999;};

$('rec').onclick=()=>{
  if(!img){$('msg').textContent='Choose a photo first.';return;}
  if(!window.MediaRecorder||!c.captureStream){$('msg').textContent='Recording is not supported here. Use your screen recorder.';return;}
  const type=['video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  const m=new MediaRecorder(c.captureStream(30),type?{mimeType:type}:{}), parts=[];
  m.ondataavailable=e=>parts.push(e.data);
  m.onstop=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(parts,{type:m.mimeType}));
    a.download='living-ascii.'+(m.mimeType.includes('mp4')?'mp4':'webm');
    a.click(); $('rec').disabled=false; $('msg').textContent='Video saved.';
  };
  $('rec').disabled=true; $('msg').textContent='Recording...'; build(); c.scrollIntoView(); m.start();
  setTimeout(()=>m.stop(),10000);
};

addEventListener('resize',()=>{ if($('rec').disabled) return; build(); });
build();