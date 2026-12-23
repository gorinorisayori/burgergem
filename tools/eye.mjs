// a point of the gun (metres) as the eye sees it when aiming: right and up of the middle as fractions of the distance, then the distance itself
export const eyeOf=d=>{const[x,y,z,rx,ry]=d.ads,cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry);return(a,b,c)=>{const v=b*cx-c*sx,w=b*sx+c*cx,X=a*cy+w*sy+x,Y=v+y,Z=-(-a*sy+w*cy+z);return[X/Z,Y/Z,Z]}};
