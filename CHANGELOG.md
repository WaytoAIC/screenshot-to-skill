# 更新记录 | Changelog

## Unreleased

## v1.1.2 · 2026-12-28

- 先用看图复刻工具时自动检查联合更新，确认后核对整批版本和备份，再继续原来的复刻任务。转交前会核对工作台的五个更新组件。
- Starting in the skill checks both products. The skill verifies five local updater files before forwarding the request and asks the assistant to confirm the batch receipt before resuming work.

## v1.1.1 · 2026-12-28

- 规则比较结果按候选列出留出命中和未命中数，未提供留出数据时为空。排序仍只取决于拟合样本。
- Added holdout totals, hits and misses per candidate without changing fit-based ranking. The summary is null when no holdout records exist.

## v1.1.0 · 2026-12-28

- Mac 上可与 VOC 工作台共用每日检查、整批确认和备份。独立使用无需安装工作台。
- Optional shared updates with VOC on macOS. Standalone use remains available.

## v1.0.0

- 从产品截图提取输入、结果和操作，生成可处理新数据的业务 Skill 与交互工作台。
- 默认逐项对照原图和复刻版，每项说明依据、实现、试用方法和未验证的部分。
- 附合成采购案例、离线实验、规则比较脚本和工单分流测试。

- Rebuild a workflow from screenshots as a reusable skill and an interactive workbench.
- Compare each feature with its source image and document its implementation, trial steps and limits.
- Include synthetic purchasing data, an offline experiment, a rule comparison script and routing tests.
