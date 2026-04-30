#!/usr/bin/env python3
"""
Example script for public stock-review-dhg users.

Goal:
- fetch a minimal A-share market overview from Tushare
- print a compact JSON object that can feed a recap workflow

This script is intentionally simple and does not assume a local project layout.
Users should adapt it to their own environment.
"""

import json
import sys
from datetime import datetime

try:
    import tushare as ts
except ImportError:
    print("Please install tushare first: pip install tushare", file=sys.stderr)
    sys.exit(1)


def main():
    trade_date = sys.argv[1] if len(sys.argv) > 1 else datetime.now().strftime("%Y%m%d")
    token = ts.get_token()
    if not token:
        print("No Tushare token found. Configure it first.", file=sys.stderr)
        sys.exit(1)

    pro = ts.pro_api(token)

    index_codes = [
        "000001.SH",  # 上证指数
        "399001.SZ",  # 深证成指
        "399006.SZ",  # 创业板指
    ]

    indices = {}
    for code in index_codes:
        df = pro.index_daily(ts_code=code, trade_date=trade_date)
        if not df.empty:
            row = df.iloc[0]
            indices[code] = {
                "close": float(row["close"]),
                "pct_chg": float(row["pct_chg"]),
                "amount": float(row["amount"]),
            }

    daily = pro.daily(trade_date=trade_date)
    if daily.empty:
        print(json.dumps({"trade_date": trade_date, "error": "no daily data"}, ensure_ascii=False, indent=2))
        return

    result = {
        "trade_date": trade_date,
        "indices": indices,
        "breadth": {
            "up": int((daily["pct_chg"] > 0).sum()),
            "down": int((daily["pct_chg"] < 0).sum()),
            "flat": int((daily["pct_chg"] == 0).sum()),
            "ge_5": int((daily["pct_chg"] >= 5).sum()),
            "le_minus_5": int((daily["pct_chg"] <= -5).sum()),
        },
        "turnover_amount_yi": round(float(daily["amount"].sum()) / 1e5, 2),
    }

    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
