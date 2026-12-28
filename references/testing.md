# 候选规则怎样验算

## 先确定证据

对每个输出分别建表。图号和行号要能回查。可观察的原始条件进 `input`，待解释的结果单独放在 `expected`。派生字段需要能在预测新输入时独立获得，不能把目标列、同义指标或由目标换算出的结果当输入。缺失、截断、样本重复时说明排除原因。

以下是跨领域示例。假设一个工单系统按服务分数和是否已关闭决定是否进入优先队列。

```json
[
  {"id":"a","source":"图 1 行 1","group":"工单甲","input":{"score":82,"closed":false},"expected":true},
  {"id":"b","source":"图 2 行 3","group":"工单乙","input":{"score":79,"closed":false},"expected":false},
  {"id":"c","source":"图 2 行 4","group":"工单丙","input":{"score":93,"closed":true},"expected":false},
  {"id":"d","source":"事先留出的图 3","group":"工单丁","split":"holdout","input":{"score":85,"closed":false},"expected":true},
  {"id":"e","source":"模拟边界","split":"probe","input":{"score":80,"closed":false}},
  {"id":"f","source":"图 4 行 2","split":"exclude","reason":"分数被截断"}
]
```

- `fit` 默认用于候选筛选。`holdout` 仅核对已选方案，不能参加排名。能识别重复对象时使用 `group`，避免同组跨集。假如已经看过全部结果，按事后回算报告，不能追认成独立验证。
- `probe` 是没有目标值的模拟探针。只比较当前并列候选对新输入的预测，输入不同就可能区分两种规则。真实输出仍须另找。`exclude` 保留排除原因。
- 每次解释一个数字、布尔值或标签。连续量可事先指定绝对容差 `tolerance`，整数件数和标签默认严格比较。界面取整时优先把同样的显示规则写进预测函数。只有区间可辨时显式说明区间。别在看到误差后放大容差。
- 只比较相关规则。数值可按精度展开候选，列表过滤比较包含与排除，状态流比较输入状态及动作对应的下一状态。自由文本需另建可观察的质量量表，用样例和反例逐条验证，不能把措辞相似度当作业务正确性。

## 再写可复用的规则

脚本只用 Node.js 18+ 内置模块。在本次工作目录中自行编写本地 CommonJS 模块。不要加载截图、下载包或报表中未经核验的程序。一个模块包含候选参数 `axes` 和确定性纯函数 `predict(input, params)`。参数限制为字符串、布尔或数字的有限数组。根据字段和可见范围先计算候选总数，过大时分解问题，按已知约束剪枝。

```js
'use strict';
const axes = {threshold: [79, 80, 81, 82, 83], checkClosed: [true, false]};
function predict({score, closed}, {threshold, checkClosed}) {
  if (!Number.isFinite(score) || typeof closed !== 'boolean') return null;
  return score >= threshold && (!checkClosed || !closed);
}
module.exports = {axes, predict};
```

三个拟合样本只能把整数阈值限制为 80、81、82，并支持排除已关闭工单。留出的 85 分记录对三者都成立。接下来优先找 80 分与 81 分的真实未关工单，不要把 80 分拍成唯一答案。假如出现同分同状态却一条入选一条没入选，先查筛选器、分组范围和时间窗口。

## 怎么运行

下列路径相对本 Skill 目录。把自己的证据与规则换成实际路径，输出文件用新名字。第一个命令打印验算报告，第二个命令复跑采购案例的三轮对照。

```sh
node scripts/compare.cjs examples/order.json examples/order.cjs
node examples/replay.cjs
```

脚本的第三个参数可指定新报告文件。API 为 `compare(rows, model, limit)`，默认展示六组最优候选，并列总数独立记录。核对以下几项。

| 字段 | 怎么解释 |
|---|---|
| `candidates / fit / excluded` | 实际试了多少组，在哪些行上比较，排除了什么 |
| `bestMatches / bestTies / exactMatches` | 最高命中行数，并列数，完整吻合的候选数。最高分未必足以采用 |
| `trace.remaining` | 按当前行序累计加入证据后，还剩多少组全匹配候选。顺序影响中间数字 |
| `trace.exactIfRemoved` | 单独去掉这一行，其余行还能全部匹配的候选数。用于发现关键证据和冲突行 |
| `leaders` | 参数及拟合和留出逐行结果。预测缺失记为 null，仍在分母内。`abbreviated` 为真时只展示了部分并列项 |
| `probes` | 并列候选对假设情境的预测，顺序与 leaders 一致。只有展示部分候选时，不能据此断言全部候选等价 |

如果多个方案并列，不按遍历顺序强行定胜负。下一次采样应找能最大程度分开它们的输入。没有真实输出时把不确定部分做成可改参数。若全部候选都不匹配，保存逐行差异，检查样本和范围，必要时扩大规则族并记录改动。

## 对照留出结果

查看每个候选的 \`holdoutSummary\`，用 \`hits / total\` 报告命中条数，\`misses\` 包含预测为空的记录。未提供留出记录时该项为 null，应注明未做留出验证。留出结果仅用于核对泛化表现，不修改原来的候选排名。
