'use strict';
// 仅示例。daily 是显示日均的一位小数，stock 已含在途。
const range=n=>Array.from({length:n},(_,i)=>i+1);
const axes={days:range(90),pack:range(50),recover:[true,false],localShare:[1,0]};
function predict({daily,stock,local},{days,pack,recover,localShare}){
  if(![daily,stock,local].every(x=>Number.isFinite(x)&&x>=0))return null;
  // 七日件数、十分之一件的日均与一半库存统一放大到 70 倍，减少整十边界处的浮点误差。
  const tenths=Math.round(daily*10);
  const rate70=recover?Math.round(tenths*7/10)*10:tenths*7;
  const shortage70=Math.max(0,rate70*days-70*(stock+localShare*local));
  return Math.ceil(shortage70/(70*pack))*pack;
}
module.exports={axes,predict};
