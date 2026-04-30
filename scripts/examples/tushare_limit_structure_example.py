#!/usr/bin/env python3
"""
Example script for public stock-review-dhg users.

Goal:
- fetch a minimal limit structure view from Tushare
- print a compact JSON object suitable for recap generation

This is a reference script, not a production workflow.
"""

import json
import sys
from datetime import datetime

try:
    import tushare as ts
except ImportError:
    print("Please install tushare first: pip install tushare", file=sys.stderr)
    sys.exit(1)


def safe_len(df):
    return 0 if df is None else len(df)


def main():
    trade_date = sys.argv[1] if len(sys.argv) > 1 else datetime.now().strftime("%Y%m%d")
    token = ts.get_token()
    if not token:
        print("No Tushare token found. Configure it first.", file=sys.stderr)
        sys.exit(1)

    pro = ts.pro_api(token)

    limit_up = pro.limit_list_ths(trade_date=trade_date)
    failed = pro.limit_list_d(trade_date=trade_date)
    steps = pro.limit_step(trade_date=trade_date)

    step_summary = {}
    if steps is not None and not steps.empty and "nums" in steps.columns:
        counts = steps["nums"].value_counts().sort_index(ascending=False)
        step_summary = {str(int(k)): int(v) for k, v in counts.items()}

    result = {
        "trade_date": trade_date,
        "limit_up_count": safe_len(limit_up),
        "failed_breakout_count": safe_len(failed),
        "step_summary": step_summary,
    }

    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
