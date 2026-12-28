'use strict';
// 输入为数据，规则只加载本次作者写的本地 CommonJS 模块。
const fs = require('node:fs');
const path = require('node:path');
const {isDeepStrictEqual: same} = require('node:util');
const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const scalar = x => typeof x === 'string' || typeof x === 'boolean' || Number.isFinite(x);
function check(ok,msg){ if (!ok) throw Error(msg); }

function* grid(entries, ix=0, pairs=[]){
  if(ix===entries.length){yield Object.freeze(Object.fromEntries(pairs));return}
  const [field,choices]=entries[ix];
  for (const choice of choices) yield* grid(entries,ix+1,[...pairs,[field,choice]]);
}
function freeze(value){
  if (value && typeof value==='object' && !Object.isFrozen(value)){
    for(const x of Object.values(value)) freeze(x);
    Object.freeze(value);
  }
  return value;
}
function validate(rows,model){
  check(Array.isArray(rows),'证据必须是 JSON 数组');
  check(record(model) && record(model.axes) && typeof model.predict==='function','需要 axes 和 predict');
  const seen=new Set(), groups=new Map();
  const parts={fit:[],holdout:[],probe:[],exclude:[]};
  for (const r of rows){
    check(record(r)&&typeof r.id==='string'&&r.id.trim()&&typeof r.source==='string'&&r.source.trim(),'每行需要字符串 id 和 source');
    check(!seen.has(r.id),'重复 ID '+r.id);
    seen.add(r.id);
    const split=r.split??'fit';
    check(own(parts,split),'不支持的分组 '+split);
    if(split==='exclude') check(typeof r.reason==='string'&&r.reason.trim(),'排除行必须注明原因 '+r.id);
    else{
      check(record(r.input),'需要 input 对象 '+r.id);
      if(split==='probe')check(!own(r,'expected'),'模拟探针不应有目标值 '+r.id);
      else {
        check(scalar(r.expected),'期望值应为有限数字、布尔值或字符串 '+r.id);
        if(own(r,'tolerance')) check(Number.isFinite(r.expected)&&Number.isFinite(r.tolerance)&&r.tolerance>=0,'非法绝对容差 '+r.id);
        if(own(r,'group')){
          check(typeof r.group==='string'&&r.group.trim(),'需要非空 group '+r.id);
          check(!groups.has(r.group)||groups.get(r.group)===split,'同一对象跨拟合和留出集 '+r.group);
          groups.set(r.group,split);
        }
      }
    }
    parts[split].push(freeze(r));
  }
  check(parts.fit.length>0,'没有可用于比较的 fit 记录');
  for(const [axis,options] of Object.entries(model.axes)){
    check(axis.trim()&&Array.isArray(options)&&options.length&&options.every(scalar)&&new Set(options).size===options.length,'参数需为非空且无重复的标量列表 '+axis);
  }
  return parts;
}
function outcome(r,value){
  if(!scalar(value))return null; // 缺失或无效预测计未命中，不允许缩小分母
  return typeof r.expected==='number' && Number.isFinite(value)
    ? Math.abs(value-r.expected)<=(r.tolerance??0) : same(value,r.expected);
}
function compare(rows,model,limit=6){
  check(Number.isInteger(limit)&&limit>0,'limit 必须是正整数');
  const {fit,holdout,probe,exclude}=validate(rows,model);
  const remaining=fit.map(()=>0), soleMiss=fit.map(()=>0);
  let tried=0,best=-1,ties=0,leaders=[];
  const predict=(r,p)=>{
    try{
      const result=model.predict(r.input,p);
      if(result==null || (typeof result==='number'&&!Number.isFinite(result)))return null;
      check(scalar(result),'预测值必须是标量');
      return result;
    }catch(err){throw Error('预测失败，记录 '+r.id+'，参数 '+JSON.stringify(p)+'。'+err.message)}
  };
  for (const params of grid(Object.entries(model.axes))){
    tried++;
    let score=0,lastMiss=-1;
    for (let j=0;j<fit.length;j++){
      const r=fit[j], value=predict(r,params);
      if(outcome(r,value)===true)score++;else lastMiss=j;
      if(lastMiss<0)remaining[j]++;
    }
    if(score===fit.length-1)soleMiss[lastMiss]++;
    if(score>best){best=score;ties=0;leaders=[]}
    if(score===best){ties++;if(leaders.length<limit)leaders.push(params)}
  }
  const exact=best===fit.length?ties:0;
  // 冻结候选排名后才看留出集；留出和探针不打破并列。
  const details=leaders.map(params=>{
    const evaluate=r=>{
      const value=predict(r,params);
      return {id:r.id,source:r.source,expected:r.expected,tolerance:r.tolerance??0,predicted:value,match:outcome(r,value)};
    };
    const validation=holdout.map(evaluate);
    const hits=validation.filter(item=>item.match===true).length;
    const holdoutSummary=validation.length
      ? {total:validation.length,hits,misses:validation.length-hits}
      : null;
    return {params,fit:fit.map(evaluate),holdout:validation,holdoutSummary};
  });
  const probes=probe.map(r=>{
    const predictions=leaders.map(p=>predict(r,p)), valid=predictions.filter(scalar);
    return {id:r.id,source:r.source,predictions,distinguishesDisplayed:new Set(valid).size>1};
  });
  return {observations:rows.length,fit:fit.length,holdout:holdout.length,
    excluded:exclude.map(({id,source,reason})=>({id,source,reason})),
    candidates:tried,bestMatches:best,bestTies:ties,exactMatches:exact,abbreviated:ties>limit,
    trace:fit.map((r,i)=>({id:r.id,source:r.source,remaining:remaining[i],exactIfRemoved:exact+soleMiss[i]})),
    leaders:details,probes};
}

module.exports={compare};
if(require.main===module){
  try{
    const [data,rule,out]=process.argv.slice(2);
    check(data&&rule,'用法  node scripts/compare.cjs 证据.json 自写规则.cjs [新报告.json]');
    const rows=JSON.parse(fs.readFileSync(data,'utf8').replace(/^\uFEFF/,''));
    const report=compare(rows,require(path.resolve(rule)));
    const body=JSON.stringify(report,null,2)+'\n';
    if(!out)process.stdout.write(body);
    else{
      fs.writeFileSync(out,body,{flag:'wx'});
      console.log(`${report.candidates} 组候选，最高匹配 ${report.bestMatches}/${report.fit}，并列 ${report.bestTies} 组，留出 ${report.holdout} 条。报告已写入 ${out}`);
    }
  }catch(err){console.error(err.message);process.exitCode=1}
}
