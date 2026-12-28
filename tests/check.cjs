'use strict';
const assert=require('node:assert/strict');
const {compare}=require('../scripts/compare.cjs');
const replay=require('../examples/replay.cjs');
const order=require('../examples/order.cjs');
const data=require('../examples/order.json');
const original={days:45,pack:10,recover:true,localShare:1};
assert.deepEqual(replay.first,{count:400,exact:1,params:original});
assert.deepEqual(replay.expanded,{count:18000,exact:1,params:original});
assert.equal(replay.removeRow10,2);
assert.deepEqual(replay.afterEachRow,[144,12,4,4,4,4,4,4,4,3,1,1,1]);
assert.equal(replay.challenge.count,27000);
assert.equal(replay.challenge.exact,2);
assert.deepEqual(replay.challenge.local20,[250,260]);
assert.deepEqual(replay.challenge.params.map(p=>p.localShare),[1,0.5]);
for(const [variants,expected] of [[{},13],[{localShare:0},12],[{recover:false},12]]){
  assert.equal(data.filter(r=>order.predict(r.input,{...original,...variants})===r.expected).length,expected);
}
assert.equal(order.predict({...data[9].input,local:11},original),250);
assert.equal(order.predict({...data[9].input,local:11},{...original,localShare:.5}),260);
assert.equal(order.predict({...data[9].input,local:null},original),null);
const ticket={axes:{threshold:[79,80,81,82,83],checkClosed:[true,false]},
  predict:({score,closed},{threshold,checkClosed})=>score>=threshold&&(!checkClosed||!closed)};
const line=(id,score,closed,expected,split='fit')=>({id,source:'模拟 '+id,input:{score,closed},expected,group:id,split});
const records=[line('A',82,false,true),line('B',79,false,false),line('C',93,true,false),
  line('D',85,false,true,'holdout'),{id:'E',source:'模拟边界',split:'probe',input:{score:80,closed:false}},
  {id:'F',source:'图 4',split:'exclude',reason:'分数被截断'}];
const result=compare(records,ticket);
assert.equal(result.fit,3);assert.equal(result.holdout,1);assert.equal(result.excluded.length,1);
assert.deepEqual(result.leaders.map(l=>l.params.threshold),[80,81,82]);
assert(result.leaders.every(l=>l.params.checkClosed&&l.holdout[0].match));
assert.deepEqual(result.probes[0].predictions,[true,false,false]);
assert.equal(result.probes[0].distinguishesDisplayed,true);
const changed=compare(records.map(r=>r.id==='D'?line('D',80,false,true,'holdout'):r),ticket);
assert.equal(changed.bestTies,3);
assert.deepEqual(changed.leaders.map(l=>l.holdoutSummary.hits),[1,0,0]);
assert.deepEqual(changed.leaders[1].holdoutSummary,{total:1,hits:0,misses:1});
assert.equal(compare(records.filter(r=>r.split!=='holdout'),ticket).leaders[0].holdoutSummary,null);
assert.deepEqual(changed.leaders.map(l=>l.holdout[0].match),[true,false,false]);
assert.equal(compare(records,ticket,1).abbreviated,true);
assert.throws(()=>compare([...records,records[0]],ticket),/重复/);
assert.throws(()=>compare([...records,{...line('Z',99,false,true,'holdout'),group:'A'}],ticket),/跨拟合/);
assert.throws(()=>compare([{...records[0],split:'probe'}],ticket),/目标值/);
const conflict=compare([...records,line('G',82,false,false)],ticket);
assert.equal(conflict.exactMatches,0);
assert.equal(conflict.bestMatches,3);
assert.equal(conflict.trace.at(-1).exactIfRemoved,3);
const states={axes:{review:[true,false]},predict:({before,action},p)=>before==='新建'&&action==='提交'?(p.review?'待复核':'已完成'):null};
const transition={id:'state',source:'图 A、B',input:{before:'新建',action:'提交'},expected:'待复核'};
assert.deepEqual(compare([transition],states).leaders[0].params,{review:true});
assert.equal(compare([transition],{...states,predict:()=>null}).bestMatches,0);
assert.equal(compare([{...transition,expected:42,tolerance:.1}],{axes:{},predict:()=>42.05}).bestMatches,1);
console.log('采购 400 / 18000 / 27000 组复算通过，反例成立。');
console.log('工单分流仍并列',result.leaders.map(l=>l.params.threshold),'。留出记录未参与选择，模拟边界可区分候选。');
console.log('文本状态、缺值、冲突行、容差、重复记录、同组泄漏检查通过。');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../examples/为什么能复刻.html'),'utf8');
assert(html.includes(order.predict.toString()),'离线页和采购示例的计算函数不一致');
assert(html.includes(JSON.stringify(data)),'离线页必须使用与脚本相同的合成样本');
