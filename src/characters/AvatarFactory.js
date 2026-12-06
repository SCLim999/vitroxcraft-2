import * as THREE from 'three';
import { createBlobShadow } from './CharacterAnimation.js';

/** Voxel-style characters: pixel-face head, swinging arms/legs, accessories. Geometry and colour materials are shared between all characters. */
export function nameTagTexture(name){
  const c=document.createElement('canvas'); c.width=256; c.height=64;
  const g=c.getContext('2d');
  g.fillStyle='rgba(0,0,0,.55)'; g.fillRect(0,0,256,64);
  g.fillStyle='#fff';
  g.font=`bold ${name.length>12?22:30}px "Microsoft YaHei",sans-serif`;
  g.textAlign='center'; g.textBaseline='middle';
  g.fillText(name,128,34);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  return t;
}
export function colorFromName(n){
  let h=0; for(let i=0;i<n.length;i++) h=(h*31+n.charCodeAt(i))>>>0;
  return new THREE.Color().setHSL((h%360)/360, 0.62, 0.5);
}
/* Minecraft 风格小人：像素表情脸 + 独立双手双脚（可摆动）
   style: 'm' 男生（默认） | 'f' 女生（长发+睫毛） | 'hijab' 头巾马来女生（tudung+长裙） */
const FACE_TEX = {};
const cssHex = n => '#'+(n>>>0).toString(16).padStart(6,'0');
export function faceTexture(expr, style, scarfHex, skinHex=0xf0c8a0, hairHex=0x4a3220){
  const key = expr+'|'+(style||'m')+'|'+(scarfHex||0)+'|'+skinHex+'|'+hairHex;
  if(FACE_TEX[key]) return FACE_TEX[key];
  const SKIN=cssHex(skinHex), HAIR=cssHex(hairHex);
  const c=document.createElement('canvas'); c.width=c.height=32;
  const g=c.getContext('2d');
  g.fillStyle=SKIN; g.fillRect(0,0,32,32);          // 皮肤
  if(style==='hijab'){
    // 头巾包住整个头，只露出脸
    g.fillStyle='#'+(scarfHex||0x1b9aaa).toString(16).padStart(6,'0');
    g.fillRect(0,0,32,32);
    g.fillStyle=SKIN; g.fillRect(5,7,22,23);
  }else if(style==='f'){
    g.fillStyle=HAIR;
    g.fillRect(0,0,32,7);                                // 刘海
    g.fillRect(0,7,4,25); g.fillRect(28,7,4,25);         // 长发框脸
  }else{
    g.fillStyle=HAIR;
    g.fillRect(0,0,32,7);                                // 刘海
    g.fillRect(0,7,3,4); g.fillRect(29,7,3,4);           // 鬓角
  }
  g.fillStyle=HAIR; g.fillRect(7,10,6,2); g.fillRect(19,10,6,2);   // 眉毛
  if(style==='f'||style==='hijab'){                                      // 睫毛
    g.fillRect(6,12,7,1); g.fillRect(19,12,7,1);
  }
  g.fillStyle='#fff'; g.fillRect(6,13,7,5); g.fillRect(19,13,7,5);      // 眼白
  g.fillStyle='#3a52a0'; g.fillRect(8,14,3,4); g.fillRect(21,14,3,4);   // 瞳孔
  g.fillStyle='#c98b6b'; g.fillRect(14,19,4,3);                          // 鼻子
  g.fillStyle = (style==='f'||style==='hijab') ? '#c9607a' : '#8a4a3a';  // 嘴（女生粉色）
  if(expr==='happy'){       // 开口笑
    g.fillRect(11,24,10,4);
    g.fillStyle='#fff'; g.fillRect(12,24,8,2);
  }else if(expr==='smile'){ // 微笑
    g.fillRect(10,24,2,2); g.fillRect(20,24,2,2); g.fillRect(11,25,10,2);
  }else{                    // 平静
    g.fillRect(12,25,8,2);
  }
  const t=new THREE.CanvasTexture(c);
  t.magFilter=THREE.NearestFilter; t.minFilter=THREE.NearestFilter;
  t.colorSpace=THREE.SRGBColorSpace;
  FACE_TEX[key]=t; return t;
}
/* 角色用的几何体与材质全部共享（22 个 NPC + 玩家共用同一批方块几何体 / 颜色材质），名牌贴图每人一张 */
const _boxGeos = new Map(), _colMats = new Map();
export function boxGeo(w,h,d){ const k=w+'|'+h+'|'+d; let g=_boxGeos.get(k); if(!g){ g=new THREE.BoxGeometry(w,h,d); _boxGeos.set(k,g); } return g; }
export function colMat(hex){ let m=_colMats.get(hex); if(!m){ m=new THREE.MeshBasicMaterial({color:hex}); _colMats.set(hex,m); } return m; }
export function createAvatar(name, colorHex, expr, style, tieHex, look){
  style = style||'m';
  const skinHex = look?.skin ?? 0xf0c8a0, hairHex = look?.hair ?? 0x4a3220;
  const group = new THREE.Group();
  const shirtHex = colorHex!==undefined ? colorHex : colorFromName(name).getHex();
  const skin  = colMat(skinHex);
  const hair  = colMat(hairHex);
  const shirt = colMat(shirtHex);
  const pants = colMat(0x3a4a6a);
  const face  = new THREE.MeshBasicMaterial({map:faceTexture(expr||'smile', style, style==='hijab'?shirtHex:0, skinHex, hairHex)});
  // 头：正面表情贴图；男女=头发，头巾=衫色包头（朝向 -z）
  const capMat = style==='hijab' ? shirt : hair;
  const sideMat = style==='hijab' ? shirt : (style==='f' ? hair : skin);
  const head = new THREE.Mesh(boxGeo(0.5,0.5,0.5),
    [sideMat,sideMat,capMat,style==='hijab'?shirt:skin,capMat,face]);
  head.position.y = 1.55;
  if(style==='f'){                                        // 披肩长发
    const backHair=new THREE.Mesh(boxGeo(0.52,0.58,0.12), hair);
    backHair.position.set(0,-0.12,0.24);
    head.add(backHair);
  }
  if(style==='hijab'){                                    // 头巾垂布
    const drape=new THREE.Mesh(boxGeo(0.54,0.34,0.14), shirt);
    drape.position.set(0,-0.22,0.23);
    head.add(drape);
  }
  switch(look?.acc){                                      // 配饰（共用几何体/材质）
    case 'glasses':{ const g=new THREE.Mesh(boxGeo(0.46,0.09,0.04), colMat(0x1b1f2a)); g.position.set(0,0.02,-0.255); head.add(g); break; }
    case 'phones':{ for(const sx of [-0.27,0.27]){ const e=new THREE.Mesh(boxGeo(0.07,0.18,0.18), colMat(0x2b2f36)); e.position.set(sx,0,0); head.add(e); }
      const band=new THREE.Mesh(boxGeo(0.54,0.05,0.05), colMat(0x2b2f36)); band.position.set(0,0.27,0); head.add(band); break; }
    case 'cap':{ const c=new THREE.Mesh(boxGeo(0.54,0.12,0.54), colMat(0x0074ba)); c.position.set(0,0.28,0); const br=new THREE.Mesh(boxGeo(0.4,0.04,0.2), colMat(0x005a93)); br.position.set(0,-0.06,-0.3); c.add(br); head.add(c); break; }
    case 'crown':{ const base=new THREE.Mesh(boxGeo(0.54,0.1,0.54), colMat(0xffc83d)); base.position.set(0,0.3,0);
      for(const [x,z] of [[-0.2,-0.2],[0.2,-0.2],[-0.2,0.2],[0.2,0.2]]){ const sp=new THREE.Mesh(boxGeo(0.1,0.12,0.1), colMat(0xffc83d)); sp.position.set(x,0.1,z); base.add(sp); } head.add(base); break; }
  }
  // 躯干
  const body = new THREE.Mesh(boxGeo(0.5,0.6,0.26), shirt);
  body.position.y = 1.0;
  if(tieHex!==undefined){                                  // 西装：白衬衫领 + 领带
    const collar=new THREE.Mesh(boxGeo(0.3,0.14,0.28),
      colMat(0xf5f5f5));
    collar.position.set(0,0.26,0); body.add(collar);
    const tie=new THREE.Mesh(boxGeo(0.12,0.42,0.03),
      colMat(tieHex));
    tie.position.set(0,0.02,-0.145); body.add(tie);
  }
  // 手臂：肩部为转轴，衫袖 + 肤色手掌
  const mkArm = sx=>{
    const arm=new THREE.Group(); arm.position.set(sx,1.26,0);
    const up=new THREE.Mesh(boxGeo(0.2,0.42,0.24), shirt); up.position.y=-0.21;
    const hand=new THREE.Mesh(boxGeo(0.2,0.2,0.24), skin); hand.position.y=-0.52;
    arm.add(up,hand); return arm;
  };
  const armL=mkArm(-0.36), armR=mkArm(0.36);
  // 双腿：髋部为转轴
  const mkLeg = sx=>{
    const leg=new THREE.Group(); leg.position.set(sx,0.7,0);
    const m=new THREE.Mesh(boxGeo(0.22,0.7,0.24), pants); m.position.y=-0.35;
    leg.add(m); return leg;
  };
  const legL=mkLeg(-0.13), legR=mkLeg(0.13);
  if(style==='hijab'){                                    // 长裙
    const skirt=new THREE.Mesh(boxGeo(0.56,0.38,0.32), shirt);
    skirt.position.y = 0.62;
    group.add(skirt);
  }
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({map:nameTagTexture(name), depthTest:false}));
  tag.scale.set(1.7,0.42,1); tag.position.y = 2.2;
  group.add(head, body, armL, armR, legL, legR, tag, createBlobShadow());
  return { group, head, body, armL, armR, legL, legR, tag, target:null, phase:0 };
}
