'use strict';
const {compare}=require('../scripts/compare.cjs');
const data=require('./order.json');
const model=require('./order.cjs');
const {axes,predict}=model;
const first={predict,axes:{...axes,days:Array.from({length:100},(_,i)=>i+1),pack:[10]}};
const wider={predict,axes:{...axes,localShare:[1,0.5,0]}};
const tenth=data.find(r=>r.id==='10');
const withProbe=[...data,{id:'what-if',source:'模拟输入，只比较两种预测',split:'probe',input:{...tenth.input,local:20}}];
const a=compare(data,first),b=compare(data,model),c=compare(withProbe,wider);
const result={
  first:{count:a.candidates,exact:a.exactMatches,params:a.leaders[0].params},
  expanded:{count:b.candidates,exact:b.exactMatches,params:b.leaders[0].params},
  afterEachRow:b.trace.map(t=>t.remaining),
  removeRow10:b.trace.find(t=>t.id==='10').exactIfRemoved,
  challenge:{count:c.candidates,exact:c.exactMatches,params:c.leaders.map(l=>l.params),local20:c.probes[0].predictions}
};
if(require.main===module)console.log(JSON.stringify(result,null,2));
module.exports=result;
