# Tushare Mapping

This file explains a practical Tushare mapping for the public `stock-review-dhg` skill.

## Recommended interfaces

### 1. Index layer
Use:
- `index_daily`

Typical examples:
- `000001.SH` 上证指数
- `399001.SZ` 深证成指
- `399006.SZ` 创业板指
- optional: `000016.SH`, `000905.SH`, `399303.SZ`

Used for:
- index percentage change
- market style interpretation
- optional amount comparison by index

### 2. Full-market daily layer
Use:
- `daily`

Used for:
- up / down / flat counts
- `>=5%` / `<=-5%` market width
- representative stock day moves
- rough total turnover calculation if using full-market aggregation

### 3. Limit-up / limit-down layer
Use:
- `limit_list_ths` for 涨停 / 跌停口径
- `limit_list_d` for 炸板 / failed breakout
- `limit_step` for 连板梯队

Used for:
- limit-up count
- limit-down count
- failed breakout count
- stage height / 连板 structure

## Suggested article mapping

### 市场整体
- `index_daily` → indices
- `daily` → breadth and turnover aggregation

### 涨停结构
- `limit_list_ths` → 今日涨停 / 跌停
- `limit_list_d` → 炸板
- `limit_step` → 连板梯队

### 主线题材 / 热门个股
- `daily` → named stock day move
- combine with hotspot/news layer for thematic grouping and catalyst explanation

## Important cautions

1. Do not replace official limit interfaces with naive percentage thresholds when official data exists.
2. Verify availability and field names in the active Tushare environment before assuming exact schema.
3. If `limit_step` or `limit_list_d` is delayed or unavailable for the session, omit that detail or explicitly downgrade the article structure internally.
4. Keep the article itself clean — do not mention `Tushare`, interface names, or provider details unless the user explicitly asks.

## Minimal fallback if only partial Tushare data is available

If you only have:
- `index_daily`
- `daily`

Then you can still write:
- 市场整体
- 市场情绪
- 主线题材
- 热门个股
- 明日观察点

But you should avoid pretending to have a fully verified limit-up / 连板 structure if those specific datasets are missing.
