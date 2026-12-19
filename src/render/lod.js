// low-detail copies for everything seen at a distance: same vertices, far fewer triangles
import * as T from'three';import {MeshoptSimplifier as M} from'meshoptimizer/simplifier';
export const ready=M.ready;
export function reduce(geo,target){const ix=Uint32Array.from(geo.index.array),P=geo.attributes.position;if(ix.length/3<=target*1.2)return geo;
 const p=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){p[i*3]=P.getX(i);p[i*3+1]=P.getY(i);p[i*3+2]=P.getZ(i)}
 const n=Math.max(12,Math.round(target)*3);let r=M.simplify(ix,p,3,n,.05,['Permissive','Prune'])[0];
 if(r.length>n*2)r=M.simplify(ix,p,3,n,.2,['Permissive','Prune'])[0];
 const g=new T.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(new T.BufferAttribute(P.count<65536?Uint16Array.from(r):r,1));g.boundingBox=geo.boundingBox;g.boundingSphere=geo.boundingSphere;return g}
