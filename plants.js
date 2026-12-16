const ValleyPlants=(()=>{
function spruceGeo(){
  const positions=[],colors=[],uv=[];
  function face(a,b,c,tint){
    for(const v of [a,b,c]){positions.push(v[0],v[1],v[2]);uv.push(v[3],v[4]);}
    for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b);
  }
  const bark=new THREE.Color(0x725747);
  const trunk=new THREE.CylinderGeometry(.006,.042,.98,6).toNonIndexed();
  trunk.translate(0,.49,0);
  const points=trunk.attributes.position;
  for(let i=0;i<points.count;i++){
    positions.push(points.getX(i),points.getY(i),points.getZ(i));colors.push(bark.r,bark.g,bark.b);uv.push(0,0);
  }
  trunk.dispose();
  // A folded bough has a raised spine and staggered sprays on either side.
  for(let level=0;level<7;level++){
    const count=level<4?7:5;
    for(let j=0;j<count;j++){
      const phase=level*2.40+j*6.283/count+.11*Math.sin(j*3+level);
      const height=.34+level*.101+.027*Math.sin(phase*3+level);
      const length=(.44-.052*level)*(1+.13*Math.cos(j*2.2-level));
      const shade=new THREE.Color(0x285347).lerp(new THREE.Color(0x76986b),level/9+.09*(1+Math.cos(phase*2)));
      function point(u,side,dy){
        const x=u*length,z=side*length+.065*length*u*u*Math.sin(phase);
        return [x*Math.cos(phase)-z*Math.sin(phase),height-length*.37*u+dy*length,x*Math.sin(phase)+z*Math.cos(phase),u,.5+side*1.35];
      }
      const spine=[point(0,0,.06),point(.40,0,.12),point(.73,0,.03),point(1,0,.06)];
      for(const side of [-1,1]){
        const edge=[spine[0],point(.43,side*.34,-.09),point(.65,side*.22,-.06),point(.81,side*.19,-.11),spine[3]];
        const top=shade.clone().multiplyScalar(side===1?1.10:.90);
        function facet(a,b,c,t){if(side===1)face(a,b,c,t);else face(a,c,b,t);}
        facet(spine[0],edge[1],spine[1],top);
        facet(spine[1],edge[1],edge[2],shade);
        facet(spine[1],edge[2],spine[2],top);
        facet(spine[2],edge[2],edge[3],shade);
        facet(spine[2],edge[3],spine[3],top);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();return g;
}
// Shared painted needle sprays. UVs follow the spine of each individual bough.
let needleMap;
function spruceTexture(){
  if(needleMap)return needleMap;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
  const ctx=canvas.getContext('2d');
  const wash=ctx.createLinearGradient(0,0,256,0);
  wash.addColorStop(0,'#a6bfbb');wash.addColorStop(.60,'#cee0cf');wash.addColorStop(1,'#fff3bf');
  ctx.fillStyle=wash;ctx.fillRect(0,0,256,128);
  function stroke(x,y,endX,endY,width,color){
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo((x+endX)/2,endY*.72+y*.28,endX,endY);
    ctx.lineWidth=width;ctx.lineCap='round';ctx.strokeStyle=color;ctx.stroke();
  }
  for(const side of [-1,1]){
    for(let i=-4;i<23;i++){
      const x=i*12+side*2,reach=36+19*Math.cos(i*2.4+side);
      stroke(x,64,x+37,64+side*reach,5,'#85aaa0');
      stroke(x+2,64,x+39,64+side*(reach-2),2.8,i%3?'#e0ebc9':'#fff2bf');
    }
  }
  stroke(3,64,254,64,2,'#e0dfb4');
  ctx.fillStyle='#fff';ctx.fillRect(0,116,8,12);
  needleMap=new THREE.CanvasTexture(canvas);needleMap.anisotropy=4;return needleMap;
}
function shrub(variant){
  const positions=[],colors=[];
  function triangle(a,b,c,color){
    positions.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  const bark=new THREE.Color(0x71583b);
  for(let j=0;j<15;j++){
    const a=j*2.39996+variant*.74,outer=j<10;
    const reach=(outer?.64:.29)*(.79+.21*Math.cos(j*3+variant));
    const height=(outer?.50:.79)*(1+.14*Math.sin(j*1.81+variant));
    function point(out,side,y){
      return [out*Math.cos(a)-side*Math.sin(a),y,out*Math.sin(a)+side*Math.cos(a)];
    }
    function stem(t){return point(reach*t*t,0,height*t);}
    for(const t of [0,.5]){
      const base=stem(t),tip=stem(t+.5);
      triangle(point(reach*t*t,-.013,base[1]),point(reach*t*t,.013,base[1]),tip,bark);
    }
    for(let k=0;k<7;k++){
      const t=.34+k*.096,base=stem(t),sign=k%2?1:-1;
      const width=.084*(1-.35*t),length=.19-.06*t;
      const x=reach*t*t,y=height*t;
      const tip=point(x+length,sign*length,y+.056);
      const ridge=point(x+.50*length,sign*.48*length,y+.077);
      const left=point(x+.55*length-width,sign*(.48*length+width),y+.038);
      const right=point(x+.55*length+width,sign*(.48*length-width),y+.032);
      const tint=new THREE.Color(0x315f47).lerp(new THREE.Color(0x92ad62),.18+.45*t+.14*Math.sin(j*4+k*2+variant));
      for(const edge of [left,right]){
        triangle(base,edge,ridge,tint);triangle(ridge,edge,tip,tint);
      }
    }
    if(variant===1 && j%3===0){
      const berry=new THREE.IcosahedronGeometry(.043,0),[x,y,z]=stem(.85);
      berry.translate(x,y-.015,z);
      const pts=berry.attributes.position,c=new THREE.Color(0xbb6952);
      for(let n=0;n<pts.count;n++){positions.push(pts.getX(n),pts.getY(n),pts.getZ(n));colors.push(c.r,c.g,c.b);}
      berry.dispose();
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
function streamBank(){
  const noise=(i,j)=>{const n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n);};
  // Stream-bank planting: folded blades catch light on alternating planes.
  const bank=new THREE.Group();
  const verts=[],colors=[];
  function triangle(a,b,c,shade){
    verts.push(...a,...b,...c);
    const tint=new THREE.Color(shade).convertSRGBToLinear();for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b);
  }
  function blade(x,z,angle,height,length,width,seed){
    const rows=[],dx=Math.cos(angle),dz=Math.sin(angle);
    for(const [u,w] of [[0,.12],[.30,.85],[.58,1],[.83,.56],[1,0]]){
      const bend=u*u*length,mid=[x+dx*bend,.025+height*(1.68*u-.75*u*u),z+dz*bend];
      rows.push([[-dz,dx],[0,0],[dz,-dx]].map(([sx,sz],j)=>[mid[0]+sx*w*width,mid[1]+(j===1?.045*w:0),mid[2]+sz*w*width]));
    }
    const tones=[[0x386e54,0x78a76a],[0x47825e,0x99b767],[0x367e6a,0x78ac88]][seed%3];
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<2;j++){
      const a=rows[i],b=rows[i+1];triangle(a[j],b[j],a[j+1],tones[j]);triangle(a[j+1],b[j],b[j+1],tones[j]);
    }
  }
  // Coordinates follow the spring in house-local space, leaving the notebook leaf clear.
  const beds=[[-1.93,1.76,.90],[-2.30,2.15,.82],[-3.13,2.63,.76],[-3.68,2.84,.94],[-4.28,3.22,.73],[-4.70,4.37,.85],[-5.31,4.40,.68],[1.63,1.55,.9],[1.97,1.25,.65]];
  bank.rotation.y=47*Math.PI/180;
  const bloomParts=[];
  for(let i=0;i<beds.length;i++){
    const [x,z,size]=beds[i];
    for(let j=0;j<13;j++){const a=j*2.40+i,outer=j%3!==0;
      blade(x+.08*Math.cos(a),z+.08*Math.sin(a),a,size*(outer?.38:.68)*(1+.20*noise(i,j)),size*(outer?.50:.23),size*(outer?.09:.055),j+i);}
    if(i%3===1)continue;
    for(let j=0;j<2;j++){
      const x0=x+.16*j,z0=z-.12*j,h=(.65+.19*j)*size;
      const stem=new THREE.CylinderGeometry(.012,.02,h,5);stem.translate(x0,h/2,z0);bloomParts.push([stem,0x568459]);
      for(let k=0;k<3;k++){
        const angle=k*2.094+i,petal=new THREE.SphereGeometry(1,8,5);
        petal.scale(.10*size,.14*size,.053*size);petal.rotateZ(.52);petal.translate(-.068*size,0,0);petal.rotateY(angle);petal.translate(x0,h+.07*size,z0);
        bloomParts.push([petal,[0x9665ac,0xb595ce,0xa481bf][k]]);
        const fall=new THREE.SphereGeometry(1,8,5);fall.scale(.15*size,.045*size,.080*size);fall.rotateZ(-.26);fall.translate(.105*size,0,0);fall.rotateY(angle);fall.translate(x0,h,z0);bloomParts.push([fall,0x9572ac]);
      }
      const center=new THREE.SphereGeometry(.055*size,7,4);center.translate(x0,h+.06*size,z0);bloomParts.push([center,0xefbc61]);
    }
  }
  const folded=new THREE.BufferGeometry();folded.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));folded.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));folded.computeVertexNormals();
  const bloomPos=[],bloomColors=[];
  for(const [source,shade] of bloomParts){
    const geo=source.toNonIndexed(),attr=geo.attributes.position,tint=new THREE.Color(shade);
    for(let i=0;i<attr.count;i++){bloomPos.push(attr.getX(i),attr.getY(i),attr.getZ(i));bloomColors.push(tint.r,tint.g,tint.b);}
    geo.dispose();source.dispose();
  }
  const blooms=new THREE.BufferGeometry();blooms.setAttribute('position',new THREE.Float32BufferAttribute(bloomPos,3));blooms.setAttribute('color',new THREE.Float32BufferAttribute(bloomColors,3));blooms.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide});
  for(const geometry of [folded,blooms]){
    const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;bank.add(mesh);
  }
  return bank;
}
return {spruce:spruceGeo,spruceTexture,shrub,streamBank};
})();
