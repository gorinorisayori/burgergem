// Hand poses for hands on the move, as plain numbers so the fitting tools can use them too.
// [the way the palm faces, the way the fingers point, bends of a finger, thumb (direction, bend), bends of the index finger if different]
export const FREE={
 fore:[[.12,1,0],[.66,-.05,-.75],[.8,.95,.55],[.5,-.68,-.55,.25]],
 mag:[[1,.1,.05],[.05,.35,-.9],[.95,1.1,.6],[.5,-.55,-.65,.3]],
 rack:[[.3,-1,.05],[.75,-.05,-.65],[.85,1.05,.6],[.5,-.5,-.7,.3]],
 bolt:[[-.75,-.6,0],[-.35,.25,-.9],[1.0,1.2,.7],[.4,-.6,-.7,.4]],
 // open palm from the side, flat hand from above, palm from below, thumb and finger
 slap:[[1,-.15,0],[.12,.55,-.8],[.14,.2,.12],[.35,.1,-.9,.1]],
 press:[[.12,-1,-.05],[.72,0,-.69],[.5,.45,.25],[.55,-.1,-.8,.2]],
 up:[[.1,1,0],[.75,.05,-.65],[.35,.35,.2],[.5,.1,-.85,.1]],
 pinch:[[.55,-.7,-.1],[.6,-.1,-.78],[.95,1.0,.6],[.35,-.8,-.5,.45],[.55,.75,.45]]};
// characters with the same hands share the poses that are fitted to single moments of a move
export const HANDS={ct:'ct',t:'ct',xt:'xt',xct:'xt',sayori:'sayori',natsuki:'sayori',monika:'sayori',yuri:'sayori'};
