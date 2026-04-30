# Data Requirements

This skill can operate in different environments, but it works best when the runtime can provide a reliable A-share market data layer plus a lightweight news/search layer.

## Minimum required data

To produce a usable daily recap, the environment should provide:

1. **Major index moves**
   - Shanghai Composite
   - Shenzhen Component
   - ChiNext
   - Optional: SSE 50, CSI 500, small-cap proxy

2. **Turnover**
   - Total A-share market turnover for the day
   - Previous trading day's turnover for comparison

3. **Breadth**
   - Number of stocks up / down / flat
   - Preferably also `>=5%` and `<=-5%` distribution

4. **Limit structure**
   - Number of limit-up stocks
   - Number of limit-down stocks
   - Failed breakout / 炸板 count if available
   - 连板梯队 / stage-height structure if available

5. **Stock-level moves for representative names**
   - Day's percentage move for named stocks

## Recommended enhancement layers

### A. Hotspot discovery layer
Use this to identify:
- hottest themes of the day
- active branches
- representative stocks

Examples of acceptable hotspot sources:
- 东方财富热点/新闻能力
- a custom sector/plate scanner
- market heat ranking tools
- news clustering or market commentary tools

Important: hotspot output is only a **clue layer**, not the final conclusion.

### B. Catalyst / explanation layer
Use this only when needed to explain a theme or stock:
- announcements
- earnings / quarterly reports
- policy catalysts
- industry developments
- research summaries

## Graceful degradation rules

If some data is missing:
- keep the article structure
- omit unsupported subsections rather than inventing facts
- prefer verified market facts over narrative completion
- if yesterday comparison is unavailable, do not fabricate day-over-day commentary

## Ideal runtime stack

A strong setup usually includes:
- one structured A-share data source (recommended: Tushare)
- one hotspot discovery capability
- one general finance/news search capability

The skill does **not** require a specific proprietary tool name, as long as the above capability layers exist.
