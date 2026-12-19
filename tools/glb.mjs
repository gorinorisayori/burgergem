import {NodeIO} from'@gltf-transform/core';import {ALL_EXTENSIONS} from'@gltf-transform/extensions';
export const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
export const mul=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
// every primitive in world space: {name, mat, pos:Float32Array, idx:Uint32Array, prim, node}
export function worldPrims(doc){const out=[];for(const n of doc.getRoot().listNodes()){const me=n.getMesh();if(!me)continue;const M=n.getWorldMatrix();
 for(const p of me.listPrimitives()){const a=p.getAttribute('POSITION'),c=a.getCount(),pos=new Float32Array(c*3),e=[0,0,0];for(let i=0;i<c;i++){a.getElement(i,e);const q=mul(M,e);pos.set(q,i*3)}
  const ix=p.getIndices(),idx=ix?Uint32Array.from(ix.getArray()):Uint32Array.from({length:c},(_,i)=>i);out.push({name:n.getName(),mat:p.getMaterial()?.getName(),pos,idx,prim:p,node:n,M})}}return out}
export const bbox=(ps)=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const p of ps)for(let i=0;i<p.length;i+=3)for(let k=0;k<3;k++){a[k]=Math.min(a[k],p[i+k]);b[k]=Math.max(b[k],p[i+k])}return[a,b]};
