# stock-review-dhg · npx init 方案设计

## 目标

让别人拿到 `stock-review-dhg` 后，可以通过一条命令完成**最小可用初始化**：

```bash
npx stock-review-dhg init
```

该命令的目标不是“一键跑通所有私有依赖”，而是：
- 安装 / 拷贝 skill 文件
- 生成配置模板
- 检查最关键依赖
- 给出下一步操作提示

## 设计原则

1. **skill 本体保持清晰**
   - `SKILL.md`
   - `references/`
   - `scripts/`

2. **安装逻辑外置**
   - 通过 `installer/init.mjs` 完成
   - 不把安装说明硬塞进 `SKILL.md`

3. **主依赖明确，增强层可替换**
   - 主数据源：Tushare
   - 热点层：provider 抽象，不绑定唯一东方财富 skill

4. **先做 MVP，再做增强**
   - 第一版只做 `init`
   - 后续再做 `doctor` / `test`

## MVP 范围

### 命令形态

```bash
npx stock-review-dhg init
```

可选参数：

```bash
npx stock-review-dhg init --target ./skills/stock-review-dhg
npx stock-review-dhg init --force
```

### MVP 初始化动作

1. 创建目标目录（默认 `./stock-review-dhg`）
2. 复制以下内容到目标目录：
   - `SKILL.md`
   - `references/`
   - `scripts/`
3. 生成：
   - `.env.example`
   - `CONFIG.example.json`
4. 做基础依赖检查：
   - `python3` 是否存在
   - 是否能 import `tushare`
5. 输出下一步提示：
   - 如何安装 `tushare`
   - 如何配置 token
   - 如何选择热点 provider
   - 如何测试示例脚本

## 运行时配置设计

### `.env.example`

```env
TUSHARE_TOKEN=
HOTSPOT_PROVIDER=search
```

### `CONFIG.example.json`

```json
{
  "dataProvider": "tushare",
  "hotspotProvider": "search",
  "notes": {
    "hotspotProviderOptions": ["search", "eastmoney", "manual"]
  }
}
```

## 热点层策略

不要把东方财富热点 skill 绑成强依赖。

统一抽象为：
- `search`
- `eastmoney`
- `manual`

这样别人即便没有东方财富 skill，也可以用：
- 通用搜索
- 手工热点输入

## 当前阶段不做的事

以下能力不进入第一版 MVP：
- 自动 pip 安装 tushare
- 自动写入 token
- 自动验证东财热点 skill 是否存在
- 自动跑完整复盘
- 自动发布任何外部内容

## 第二阶段可扩展项

后续可以增加：

```bash
npx stock-review-dhg doctor
npx stock-review-dhg test
```

### `doctor`
用于检查：
- Python 环境
- tushare 是否安装
- token 是否可读
- 示例脚本是否可运行

### `test`
用于执行：
- 一次最小市场概览取数
- 一次最小涨停结构取数
- 输出结构化样例 JSON

## 为什么这样设计

相比“把所有依赖硬打包进一个 skill”，这种设计更适合公开复用：
- 依赖更透明
- 可替换性更强
- 维护成本更低
- 不会把某个私有 provider 变成唯一入口

## 当前目录建议

```text
stock-review-dhg/
├── SKILL.md
├── references/
├── scripts/
├── docs/
│   └── npx-init-plan.md
├── installer/
│   └── init.mjs
├── templates/
│   ├── env.example
│   └── config.example.json
└── package.json
```
