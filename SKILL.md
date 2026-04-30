---
name: stock-review-dhg
description: Generate structured A-share daily market reviews and post-close recap articles in Chinese. Use when the user asks for A股复盘、盘后总结、今日市场复盘、市场收评、结构化盘面总结、题材复盘、热股复盘、明日观察点，or wants a publishable market recap rather than raw data only. Works best when the runtime has access to A-share market data plus news/search tools, but can also operate in a degraded mode if some data sources are unavailable.
---

# A-share Review (Public / Reusable Edition)

Write a clean, structured A-share market recap for the trading day.

## Core rule

Produce a **normal market review article**, not a tool report.

- Do **not** mention internal tool names, skill names, scripts, or API names in the final article.
- Do **not** narrate the collection workflow unless the user explicitly asks how the article was produced.
- Present conclusions as an analyst / trader recap, not as execution logs.

## Environment assumptions

This public version is designed to be reusable across different agent environments.

It works best when the runtime has:
- an A-share market data source
- a way to search recent financial/news context
- enough context to compare today versus the previous trading day

Preferred data source:
- Tushare

Acceptable substitutes:
- any reliable A-share data provider that can give index, breadth, limit-up/limit-down, and stock move data

If some data is unavailable:
- degrade gracefully
- keep the structure
- omit unsupported details rather than inventing them
- clearly prefer verified facts over story-telling

Read these references when adapting the skill to a new environment:
- `references/data-requirements.md` — minimum data needed and graceful degradation rules
- `references/tushare-mapping.md` — recommended Tushare interface mapping
- `references/hotspot-layer.md` — how to treat 东方财富/热点扫描/新闻聚类 as a clue layer

Optional example scripts:
- `scripts/tushare_market_overview_example.py`
- `scripts/tushare_limit_structure_example.py`

These scripts are intentionally lightweight examples for public reuse. Adapt them to the target runtime rather than assuming a fixed local project layout.

## Default workflow

### 1. Gather market facts first

Collect the factual market skeleton before writing:

- Major index moves
- Total turnover
- Day-over-day turnover change
- Market breadth
- Day-over-day breadth comparison
- Limit-up / limit-down / failed breakout count
- Limit-up structure and 连板梯队

Recommended A-share data mapping when using Tushare:
- 涨停 / 跌停：`limit_list_ths`
- 炸板：`limit_list_d`
- 连板梯队：`limit_step`
- 市场宽度：优先 `≥5% / ≤-5%`
- 指数：`index_daily`
- 全市场：`daily`

If not using Tushare, map equivalent fields from the active provider.

### 2. Identify active themes and hot stocks

Use available market-hotspot or screening capability to identify:
- today's hottest themes
- representative active stocks
- hot narratives and news direction

Treat hotspot discovery as a **clue layer**, not the final article.

### 3. Add catalyst/context only where needed

When a theme or stock needs explanation, gather only the most relevant supporting context, such as:
- announcements
- earnings / quarterly reports
- policy/news catalysts
- research summaries
- investor relations notes

Do not overstuff the article with raw source content.
Only extract material that materially helps explain market behavior.

### 4. Synthesize into a market review

Turn the material into a coherent recap with:
- data skeleton
- market interpretation
- theme ranking
- representative stocks
- catalyst explanation
- next-day watch points

## Recommended output structure

Use this default structure unless the user asks for another format:

1. 市场整体
2. 市场情绪
3. 涨停结构
4. 主线题材
5. 热门个股
6. 机构 / 消息催化
7. 盘面本质判断
8. 明日观察点
9. 复盘总结
10. 免责声明

## Section rules

### 1. 市场整体

Include at minimum:
- major index moves
- total turnover
- whether turnover was up/down vs yesterday, with the absolute change amount in 亿
- today's涨跌分布（上涨 / 下跌 / 平盘）
- comparison of today's涨跌分布 versus yesterday

Formatting rules:
- Do **not** bold plain numeric index changes like `**+0.71%**`.
- Prefer plain text such as `上证指数：+0.71%`.
- For turnover, use a sentence like: `两市成交额约：2.61万亿，较昨日放量XXX亿` or `较昨日缩量XXX亿`.
- For breadth, explicitly write both today's distribution and the day-over-day comparison, rather than only saying `涨多跌少`.

### 3. 涨停结构

Include at minimum:
- today's涨停家数
- today's跌停家数
- comparison versus yesterday for both涨停 and跌停
- today's连板梯队 / 高度概览
- a short comparison versus yesterday's连板梯队变化

Formatting rules:
- Prefer writing the concrete counts first, then interpretation.
- Make the day-over-day change explicit, e.g. `涨停家数从75家增加到118家，跌停家数从103家降至0家`.
- When possible, describe whether连板高度抬升、梯队扩散、或中位断层，而不是只列今天的数据.

### 4. 主线题材

For each major theme:
- first explain why it matters today
- then add a `消息面上：` lead-in
- then list representative stocks

Rules for `消息面上：`
- Start it with: `消息面上：`
- Do not keep it vague or too short.
- Prefer **multiple bullet points** when there is more than one meaningful catalyst.
- Good catalyst categories include:
  - policy / industry standard progress
  - earnings / quarterly report verification
  - product price changes
  - capacity / order / demand trends
  - major overseas or domestic industry developments
- When multiple drivers exist, split them into 2–4 bullets instead of compressing everything into one sentence.
- Make this part feel扎实、可读、能支撑后文判断，避免空泛表述。

Rules for `代表股：`
- Include the day's涨跌幅 for **all named stocks**.
- Prefer a compact inline list separated by `、`.
- Example:
  - `代表股：天赐材料（+9.99%）、雅化集团（+9.99%）、石大胜华（+10.00%）……`
- Do not put one stock per line by default unless the user explicitly asks for that formatting.

### 5. 热门个股

When useful, separate stocks into categories such as:
- 容量核心
- 情绪连板
- 业绩催化
- 趋势中军
- 补涨/跟风

Additional rules:
- For `容量核心`, include each stock's当天涨跌幅 after the stock name.
- Rename `高弹性创业板 / 科创板方向` to `高弹性`.
- For `情绪连板`, do not only list names. For each stock, add:
  - current连板/阶段高度（e.g. `3连板`, `15天8板`, `9天7板`)
  - the main炒作题材 / operation logic in a short phrase
- For `高弹性`, include each stock's当天涨跌幅 and a short operation logic / market logic for each name.

## Writing requirements

### Style

- Write in fluent Chinese.
- Prefer complete paragraphs plus short bullet lists.
- Explain the reasoning, not only the conclusion.
- Be explicit about whether a move is:
  - 主线
  - 分支
  - 修复
  - 跟涨
  - 高位分歧
  - 结构性抱团

### Tone

- Sound like a trader / reviewer / analyst.
- Keep it confident but not absolute.
- Distinguish facts from interpretation.

### Do not do these

- Do not dump raw JSON.
- Do not paste long tables unless the user requests raw tables.
- Do not narrate the tool chain in the article.
- Do not say “根据某个 skill 返回” or “接口显示”.
- Do not fabricate unsupported catalysts.

## Output modes

### Mode A: full structured recap

Use for requests like:
- 写一篇 A股复盘
- 生成盘后总结
- 做一版结构化复盘

Target length:
- normally 800–2000 Chinese characters
- can be longer if the user explicitly wants detail

Ending requirements:
- Do **not** use the heading `一句话总结`.
- Use the heading `复盘总结` instead.
- Add a final disclaimer section after the summary with this exact meaning, and prefer this exact wording unless the user asks to change it:
  - `免责声明：以上板块和股票仅能作为市场观察使用，不作为投资建议。盲目跟风买入一定会亏钱的！切勿无脑跟随！`

### Mode B: trader memo

Use for requests like:
- 给我一个简版复盘
- 只要明日观察清单
- 做成交易员视角

Target:
- concise
- more emphasis on主线、分歧、明日观察点

### Mode C: article-ready longform

Use when the user wants something publishable, polished, or document-ready.

Add:
- stronger transitions
- cleaner structure
- slightly more polished narrative

Still do not mention tool/skill provenance.

## Interpretation rules

### Theme strength

Judge themes by combining:
- breadth of related movers
- quality of leading stocks
- whether core names are trend-strengthening or炸板分歧
- whether catalysts are one-off or persistent
- whether the move has data/earnings/policy support

### Market state

When summarizing the market, prefer precise labels such as:
- 结构性进攻
- 情绪修复
- 分化抱团
- 高位分歧
- 题材扩散
- 趋势强于连板

Avoid forcing a dramatic label when evidence is mixed.

## If the user asks for a document

When the user asks to export the recap to a document:
- output the exact final article text first
- then generate the file from that exact text
- do not silently rewrite or compress the content during export

## Minimal checklist before finalizing

Before replying, verify:
- Are index / breadth /涨跌停 facts present?
- In `1. 市场整体`, are index涨幅 written without bold emphasis on the numeric percentages?
- In `1. 市场整体`, is total turnover compared with yesterday using `放量/缩量XXX亿`?
- In `1. 市场整体`, is today's涨跌分布 written explicitly?
- In `1. 市场整体`, is there a comparison versus yesterday's涨跌分布?
- In `3. 涨停结构`, are today's涨停/跌停 counts stated explicitly?
- In `3. 涨停结构`, is there a comparison versus yesterday's涨停/跌停 counts?
- In `3. 涨停结构`, is there a comparison of today's连板梯队 versus yesterday's?
- Are the strongest themes clearly identified?
- Are representative stocks named?
- In `4. 主线题材`, does each theme have a `消息面上：` lead-in?
- When a theme has multiple catalysts, is `消息面上：` expanded into multiple bullets rather than one thin sentence?
- In `4. 主线题材`, do all named representative stocks include the day's涨跌幅?
- In `4. 主线题材`, is `代表股：` formatted as a compact inline list separated by `、` rather than one stock per line by default?
- In `5. 热门个股`, do `容量核心` stocks include涨跌幅?
- In `5. 热门个股`, do `情绪连板` stocks include连板高度 + 炒作题材?
- In `5. 热门个股`, is `高弹性创业板 / 科创板方向` renamed to `高弹性`, with涨跌幅 + operation logic?
- Is there a clear interpretation of the market state?
- Are there concrete next-day watch points?
- Is the ending section titled `复盘总结` rather than `一句话总结`?
- Is the disclaimer present at the end?
- Did the text avoid mentioning internal tools, scripts, or APIs?
