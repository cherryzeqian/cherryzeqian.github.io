/* Pure Huashu Motion rhythm study, shared by the studio and homepage candidate. */
(function(root) {
  const clamp = value => Math.max(0,Math.min(1,value));
  const ease = progress => {
    if(progress<=0)return 0;if(progress>=1)return 1;
    let low=0,high=1;
    // cubic-bezier(0.23,1,0.32,1), the existing entry/exit easing token.
    for(let i=0;i<14;i++){
      const t=(low+high)/2,u=1-t;
      const x=3*u*u*t*.23+3*u*t*t*.32+t*t*t;
      if(x<progress)low=t;else high=t;
    }
    return 1-Math.pow(1-(low+high)/2,3);
  };
  const createPlan = (characters,settings={}) => {
    const entry=settings.entry??500,exit=settings.exit??500;
    const holds=settings.holds??[400,300,300];
    const stages=[];let cursor=0;
    characters.forEach((character,index)=>{
      const speed=settings.speeds?.[index]??.85;
      const sourceDuration=character.durations.reduce((a,b)=>a+b,0);
      const action=sourceDuration/speed;
      const enterStart=cursor;
      const actionStart=enterStart+entry;
      const holdStart=actionStart+action;
      const exitStart=holdStart+holds[index];
      const end=exitStart+exit;
      stages.push({index,speed,sourceDuration,entry,exit,enterStart,actionStart,holdStart,exitStart,end});
      cursor=end;
    });
    return {stages,duration:cursor,offset:entry};
  };
  const sample = (plan,time) => {
    const local=((time+plan.offset)%plan.duration+plan.duration)%plan.duration;
    const stage=plan.stages.find(item=>local<item.end)??plan.stages[0];
    let phase,opacity=1,sourceTime=0;
    if(local<stage.actionStart){phase='enter';opacity=ease(clamp((local-stage.enterStart)/stage.entry));}
    else if(local<stage.holdStart){phase='action';sourceTime=(local-stage.actionStart)*stage.speed;}
    else if(local<stage.exitStart){phase='result';sourceTime=stage.sourceDuration-1;}
    else {phase='exit';sourceTime=stage.sourceDuration-1;opacity=1-ease(clamp((local-stage.exitStart)/stage.exit));}
    return {index:stage.index,phase,opacity,sourceTime:Math.min(stage.sourceDuration-1,sourceTime)};
  };
  root.CherryMotionDirector={createPlan,sample};
  if(typeof module!=='undefined')module.exports=root.CherryMotionDirector;
})(typeof window!=='undefined'?window:globalThis);
