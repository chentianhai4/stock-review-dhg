#!/usr/bin/env python3
import os
import sys
import json
import asyncio
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HOTSPOT_SKILL = ROOT / 'bundled-skills' / 'stock-market-hotspot-discovery' / 'scripts'
if str(HOTSPOT_SKILL) not in sys.path:
    sys.path.insert(0, str(HOTSPOT_SKILL))

try:
    from get_data import discover_hotspot, _has_valid_display_data  # type: ignore
except Exception as exc:
    print(f"FAIL: cannot load eastmoney hotspot script: {exc}")
    sys.exit(2)

if not os.environ.get('EM_API_KEY', '').strip():
    print('FAIL: EM_API_KEY not configured')
    sys.exit(3)


def _looks_like_error_payload(content: str) -> bool:
    content = (content or '').strip()
    if not content:
        return True
    try:
        parsed = json.loads(content)
    except Exception:
        return False
    if not isinstance(parsed, dict):
        return False
    code = parsed.get('code')
    status = parsed.get('status')
    message = str(parsed.get('message') or parsed.get('msg') or '').strip()
    if code not in (None, 200):
        return True
    if isinstance(status, int) and status < 0:
        return True
    if message and any(token in message for token in ['密钥不存在', '失败', '错误', '无效', 'forbidden', 'denied']):
        return True
    return False


async def main():
    result = await discover_hotspot(question='今日热点', save_to_file=False)
    if 'error' in result:
        print(f"FAIL: eastmoney hotspot query error: {result['error']}")
        raise SystemExit(4)

    raw = result.get('raw')
    content = (result.get('content') or '').strip()

    if not isinstance(raw, dict):
        print('FAIL: eastmoney hotspot raw response missing or invalid')
        raise SystemExit(5)

    if not _has_valid_display_data(raw):
        print('FAIL: eastmoney hotspot response does not contain valid displayData')
        print(json.dumps(raw, ensure_ascii=False, indent=2)[:600])
        raise SystemExit(6)

    if _looks_like_error_payload(content):
        print('FAIL: eastmoney hotspot content looks like an error payload')
        print(content[:600])
        raise SystemExit(7)

    print('OK: eastmoney hotspot ready')
    print(content[:300])


asyncio.run(main())
