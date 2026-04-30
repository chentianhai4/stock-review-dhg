#!/usr/bin/env python3
import sys

try:
    import tushare as ts
except Exception as exc:
    print(f"FAIL: cannot import tushare: {exc}")
    sys.exit(2)

token = ts.get_token()
if not token:
    print("FAIL: Tushare token not configured")
    sys.exit(3)

try:
    pro = ts.pro_api(token)
    df = pro.trade_cal(exchange='SSE', start_date='20260429', end_date='20260429', fields='cal_date,is_open')
    print("OK: tushare import/token/query ready")
    print(df.to_string(index=False))
except Exception as exc:
    print(f"FAIL: tushare query error: {exc}")
    sys.exit(4)
