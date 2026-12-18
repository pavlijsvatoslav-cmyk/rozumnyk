import * as T from "three";

// A bough is made of short woody shoots, each carrying individual needles.
function paintSprig(random) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.lineCap = "round";
  function stroke(x, y, endX, endY, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  }
  stroke(192, 505, 190, 11, 4, "#645546");
  for (let j = 0; j < 22; j++) {
    const u = j / 22;
    const y = 486 - u * 449;
    for (const side of [-1, 1]) {
      const dx = side * (38 + 103 * Math.sin(Math.PI * (.1 + u*.87))) * (.85 + .18*random());
      const dy = -40 - (1-u)*34;
      stroke(192,y,192+dx,y+dy,2,"#4c5844");
      for (let k=0; k<34; k++) {
        const t=k/34, x=192+t*dx, h=y+t*dy;
        for (const flank of [-1,1]) {
          const endX=x+side*(9+random()*13);
          const endY=h-6+flank*(7+random()*16);
          const shade=Math.floor(23+random()*17+t*9);
          stroke(x,h,endX,endY,1.8+random()*1.8,"hsl(155 28% "+shade+"%)");
          if (flank < 0 && random() < .22) stroke(endX,h+(endY-h)*.76,endX+side*1.4,endY,1.8,"#bbd6c8");
        }
      }
    }
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

export function firBoughs(parent, random) {
  const p=[], uv=[], rgb=[], faces=[];
  const tint = new T.Color();
  function spray(a, radius, width, altitude, start, slope, roll, tone) {
    const first = p.length/3;
    const x=Math.cos(a), z=Math.sin(a);
    for (let j=0;j<=6;j++) {
      const u=j/6, r=start+radius*u;
      const sag=slope*u-.15*Math.sin(u*Math.PI);
      const w=width*(.84+.16*Math.sin(u*Math.PI));
      for (const sign of [-1,1]) {
        const offset=sign*w;
        p.push(x*r-z*offset*Math.cos(roll),altitude+sag+offset*Math.sin(roll),z*r+x*offset*Math.cos(roll));
        uv.push(sign===-1?0:1,u);
        tint.setRGB(tone*(.62+u*.43),tone*(.73+u*.38),tone*(.68+u*.38));
        rgb.push(tint.r,tint.g,tint.b);
      }
      const i=first+j*2;
      if (j<6) faces.push(i,i+2,i+1,i+1,i+2,i+3);
    }
  }
  for (let tier=0;tier<20;tier++) {
    const t=tier/20, height=.99+3.53*t, reach=1.7*(1-t)**.86;
    const count=Math.round(22-13*t);
    for(let i=0;i<count;i++) {
      const a=i*2*Math.PI/count+tier*2.4+(random()-.5)*.12;
      const len=reach*(.85+.2*random()), drop=-.25*(1-t)+.04;
      const width=.045+len*.15;
      const h=height+(random()-.5)*.12;
      spray(a,len,width,h,.015,drop,(random()-.5)*.48,.86+random()*.26);
      for(const s of [-1,1]) {
        spray(a+s*.13,len*.82,width*.77,h+.08,len*.13,drop-.04,s*(.52+random()*.35),.78+random()*.23);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setIndex(faces);
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({map:paintSprig(random),vertexColors:true,side:T.DoubleSide,alphaTest:.28,roughness:.88});
  const fir=new T.Mesh(g,mat);
  fir.castShadow=true;
  fir.receiveShadow=true;
  parent.add(fir);
}
