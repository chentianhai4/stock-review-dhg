# stock-review-dhg

一个面向 **A 股市场复盘** 的可安装工作流发行包。

它不是单独一个“写作 skill”，而是一套尽量保持口径一致的复盘工作流，核心目标是：

- 用 **Tushare** 作为标准化数据层
- 用 **东方财富热点 skill** 作为热点线索层
- 通过统一安装链路，把主 skill、依赖 skill、Python 依赖、配置模板和健康检查一起交付

---

## 适用场景

适合下面这类需求：

- 想把当前这套 A 股复盘 workflow 打包给别人复用
- 希望安装后尽量接近同一套口径，而不是“类似功能但不同链路”
- 希望通过 `install` 一次性装好主 skill、bundled skills、Python 依赖和配置模板

不适合下面这类预期：

- 完全零配置、无账号即可开箱即用
- 不关心复盘口径一致性，只要大致能生成一篇复盘即可

因为本项目依赖：

- `TUSHARE_TOKEN`
- `EM_API_KEY`

这两个都需要用户自己准备。

---

## 当前打包内容

### 主 skill
- `stock-review-dhg`

### bundled skills
- `mx-finance-search`
- `stock-market-hotspot-discovery`

### Python dependencies
- `tushare`
- `pandas`

### 其他交付内容
- `.env` 模板
- `config.json` 模板
- Tushare 健康检查脚本
- Eastmoney 健康检查脚本

---

## 环境要求

- Node.js >= 18
- Python 3.11 / 3.12 推荐
- macOS / Linux 均可，前提是本机 Python 环境正常

> 当前更推荐 `python3.12`。在部分机器上，默认 `python3` 可能指向存在 `venv/pip` 兼容问题的解释器版本，因此建议显式指定：`--python python3.12`。

---

## 获取所需配置

### 1) 获取 Tushare Token

Tushare Token 需要到 Tushare 官网获取：  
<https://tushare.pro/document/1>

安装后会写入：

```env
TUSHARE_TOKEN=...
```

---

### 2) 获取 Eastmoney API Key

东方财富 / 妙想相关 API Key 获取入口：  
<https://ai.eastmoney.com/skills>

安装后会写入：

```env
EM_API_KEY=...
```

---

## 安装方式

## 方式 A：交互式安装（推荐给手工安装用户）

```bash
npx stock-review-dhg install --python python3.12
```

如果当前终端是交互式环境，安装器会提示输入：

- `TUSHARE_TOKEN`
- `EM_API_KEY`

然后自动写入 `.env`。

---

## 方式 B：非交互安装（推荐给自动化 / CI）

```bash
npx stock-review-dhg install \
  --python python3.12 \
  --tushare-token YOUR_TUSHARE_TOKEN \
  --em-api-key YOUR_EM_API_KEY
```

---

## 方式 C：同时复制到指定 skill 目录

如果你希望在安装 bundle 的同时，把主 skill 和 bundled skills 一起复制到某个技能目录：

```bash
npx stock-review-dhg install \
  --python python3.12 \
  --tushare-token YOUR_TUSHARE_TOKEN \
  --em-api-key YOUR_EM_API_KEY \
  --install-skill-dir /path/to/skills
```

这会复制：

- `stock-review-dhg`
- `mx-finance-search`
- `stock-market-hotspot-discovery`

到你指定的目录。

---

## 安全建议：先做隔离验收

如果你担心影响当前正在使用的 `clawd` / agent skill 目录，建议先做 **旁路真实验收**，不要一开始就装到正式 skill 目录。

例如：

```bash
npx stock-review-dhg install \
  --target /tmp/stock-review-dhg-real-check \
  --python python3.12 \
  --tushare-token YOUR_TUSHARE_TOKEN \
  --em-api-key YOUR_EM_API_KEY \
  --install-skill-dir /tmp/stock-review-dhg-skilldir-real-check
```

这样可以验证：

- 安装流程是否成功
- `.venv` 是否创建成功
- `tushare/pandas` 是否安装成功
- `check_tushare.py` 是否通过
- `check_eastmoney.py` 是否通过
- skill 文件是否正确复制

同时**不会直接覆盖你当前正式在用的 skill 目录**。

---

## 安装器当前会做什么

执行 `install` 时，当前安装器会依次完成：

1. 复制主 skill 文件
2. 复制 bundled skills
3. 创建 `.venv`
4. 安装 Python 依赖：
   - `tushare`
   - `pandas`
5. 生成 `.env`
6. 生成 `config.json`
7. 运行健康检查：
   - `check_tushare.py`
   - `check_eastmoney.py`
8. 如果传入 `--install-skill-dir`，再把 skill 复制到指定技能目录

---

## 健康检查说明

### `check_tushare.py`
用于验证：

- `tushare` 能否导入
- `TUSHARE_TOKEN` 是否有效
- 基础查询是否可用

### `check_eastmoney.py`
用于验证：

- `EM_API_KEY` 是否已配置
- 东财热点接口是否真正返回有效 `displayData`
- 不再把 `403` / `密钥不存在` 这种错误 JSON 误判为通过

也就是说，现在 Eastmoney 检查的通过标准是：

- **必须真正拿到有效热点正文**
- 而不是“脚本能跑起来就算成功”

---

## 目录结构

```text
stock-review-dhg/
├── README.md
├── SKILL.md
├── bundled-skills/
│   ├── mx-finance-search/
│   └── stock-market-hotspot-discovery/
├── references/
├── scripts/
│   ├── examples/
│   ├── checks/
│   └── runtime/
├── installer/
│   ├── init.mjs
│   └── install.mjs
├── templates/
├── docs/
├── requirements.txt
└── package.json
```

---

## 当前设计原则

这个项目的核心不是“随便生成一篇复盘”，而是尽量保证：

- 数据层口径一致
- 热点层来源一致
- 安装链路一致
- 交付给别人后，跑出来的结果不要漂得太厉害

所以当前设计上明确绑定：

- **Tushare**：标准化数据层
- **东方财富热点 skills**：热点线索层

这是有意的，不是偶然的实现细节。

---

## 注意事项

1. `EM_API_KEY` 和 `TUSHARE_TOKEN` 都属于用户自备配置，不会内置在仓库里。
2. 如果你要安装到正式 skill 目录，建议先在临时目录完成一次真实验收。
3. 如果目标目录里已经有同名 skill，配合 `--force` 时会覆盖原目录，使用前请确认。
4. 当前更推荐显式指定稳定解释器，例如：

```bash
--python python3.12
```

---

## 后续可继续增强的方向

- 增加默认 skill 目录预设参数
- 增加 README 中的正式发布说明
- 增加更细的错误提示与安装结果摘要
- 增加正式示例：从安装到生成第一篇复盘的完整 walkthrough
