# stock-review-dhg · install 方案

## 目标

通过下面的命令完成接近“一键可用”的安装：

```bash
npx stock-review-dhg install --python python3.12
```

安装后应尽量具备以下条件：

- `stock-review-dhg` 主 skill 已安装
- bundled 东财相关 skills 已安装
- Python venv 已创建
- `tushare` / `pandas` 已安装
- `.env` / `config.json` 已生成
- 已提供 Tushare / 东方财富健康检查脚本

---

## 项目定位

`stock-review-dhg` 不是单独一个“写作 skill”，而是一个 **A 股复盘工作流发行包**。

当前目标不是“给别人一个大致类似的复盘器”，而是尽量保证：

- 数据层口径一致
- 热点层来源一致
- 安装链路一致
- 别人装完之后，跑出来的结果不要漂得太厉害

因此当前设计上明确绑定：

- **Tushare**：标准化数据层
- **东方财富热点 skills**：热点线索层

---

## 本次 install 绑定的依赖

### 主 skill
- `stock-review-dhg`

### bundled skills
- `mx-finance-search`
- `stock-market-hotspot-discovery`

### Python dependencies
- `tushare`
- `pandas`

---

## 用户仍需自行提供的配置

以下配置无法代替用户生成：

- `TUSHARE_TOKEN`
- `EM_API_KEY`

安装器可以：

- 生成 `.env`
- 若命令行环境可交互，则提示用户输入并写入 `.env`
- 若用户跳过输入，则保留空值并提示后续补齐
- 若用于自动化环境，也支持通过命令行参数直接传入

### 获取方式

#### Tushare Token
Tushare Token 获取入口：  
<https://tushare.pro/document/1>

#### Eastmoney API Key
东方财富 / 妙想 API Key 获取入口：  
<https://ai.eastmoney.com/skills>

---

## 推荐环境

- Node.js >= 18
- Python 3.11 / 3.12 推荐
- 当前优先推荐：`python3.12`

原因：部分机器的默认 `python3` 可能指向存在 `venv / pip` 兼容问题的解释器版本，因此建议显式指定：

```bash
--python python3.12
```

---

## install 主要步骤

当前安装器会依次执行：

1. 复制主 skill
2. 复制 bundled skills
3. 创建 `.venv`
4. 执行 `pip install -r requirements.txt`
5. 生成 `.env` 和 `config.json`
6. 运行基础健康检查：
   - `check_tushare.py`
   - `check_eastmoney.py`
7. 如果传入 `--install-skill-dir`，再把主 skill 和 bundled skills 复制到指定技能目录

---

## 安装方式

### 1) 交互式安装

```bash
npx stock-review-dhg install --python python3.12
```

如果当前终端是交互式环境，安装器会提示输入：

- `TUSHARE_TOKEN`
- `EM_API_KEY`

并自动写入 `.env`。

### 2) 非交互安装

```bash
npx stock-review-dhg install \
  --python python3.12 \
  --tushare-token YOUR_TUSHARE_TOKEN \
  --em-api-key YOUR_EM_API_KEY
```

### 3) 同时复制到指定 skill 目录

```bash
npx stock-review-dhg install \
  --python python3.12 \
  --tushare-token YOUR_TUSHARE_TOKEN \
  --em-api-key YOUR_EM_API_KEY \
  --install-skill-dir /path/to/skills
```

---

## 安全建议：先做隔离验收

如果担心影响当前正在使用的 `clawd` / agent skill 目录，建议先做旁路真实验收，不要一开始就装到正式 skill 目录。

推荐方式：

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

同时不会直接覆盖当前正式在用的 skill 目录。

---

## 健康检查口径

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

也就是说，Eastmoney 检查当前的通过标准是：

- **必须真正拿到有效热点正文**
- 不是“脚本能跑起来就算通过”

---

## 当前目录结构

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

## 当前状态

当前 install 已经具备：

- 交互式写入 token / key
- 非交互参数传入 token / key
- 指定 Python 解释器
- 自动复制主 skill 与 bundled skills 到指定技能目录
- Tushare / Eastmoney 健康检查

因此它已经不再只是概念原型，而是一个可以跑的 install MVP。
