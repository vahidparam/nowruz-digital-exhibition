(function(root){
  'use strict';
  const clamp=p=>Math.max(0,Math.min(1,p));
  const smooth=p=>{p=clamp(p);return p*p*(3-2*p);};
  const scores={
    apple:[
      {name:'courtyard',knots:[[0,.1],[.08,1.9],[.22,3.8],[.27,4.6]]},
      {name:'bowl',knots:[[.27,1.25],[.35,2.9],[.44,5.3]]},
      {name:'table',knots:[[.44,.12],[.49,.6],[.515,.9],[.565,1.4],[.62,1.97],[.69,2.72],[.725,3.2],[.795,3.98],[.885,4.85],[.95,5.65],[1,5.91]]}
    ],
    fire:[
      {name:'flame',knots:[[0,.25],[.29,4.9],[.32,5.4]]},
      {name:'jump',knots:[[.32,.125],[.43,1.25],[.59,2.75],[.7,3.8],[.79,4.85]]},
      {name:'family',knots:[[.79,4.1],[1,5.88]]}
    ]
  };
  function interpolate(value,knots,x=0,y=1){
    if(value<=knots[0][x])return knots[0][y];
    for(let i=1;i<knots.length;i++)if(value<=knots[i][x]){
      const a=knots[i-1],b=knots[i];return a[y]+(b[y]-a[y])*(value-a[x])/(b[x]-a[x]);
    }
    return knots.at(-1)[y];
  }
  function at(kind,progress){
    const p=clamp(progress),shots=scores[kind];
    const shot=shots.find((s,i)=>p<s.knots.at(-1)[0]||i===shots.length-1);
    return {name:shot.name,time:interpolate(p,shot.knots),progress:p};
  }
  function progressAt(kind,name,time){return interpolate(time,scores[kind].find(s=>s.name===name).knots,1,0);}
  function weight(p,start,end){
    if(p<start||p>=end)return 0;
    const ramp=Math.min(.009,(end-start)*.15);
    return (start===0?1:smooth((p-start)/ramp))*(end>=1?1:1-smooth((p-end+ramp)/ramp));
  }
  const api={scores,at,progressAt,weight,clamp};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NowruzStoryScore=api;
})(typeof window!=='undefined'?window:globalThis);
