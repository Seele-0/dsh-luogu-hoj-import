#!/usr/bin/env python3
"""Build the HOJ import package for Luogu official training list 100.

The source statements and limits are read from the HTML snapshots in luogu_html/.
Expected outputs are computed independently in Python and are later checked
against the reference C++ solutions in solutions/.
"""

from __future__ import annotations

import csv
import hashlib
import json
import re
import shutil
import zipfile
from decimal import Decimal, ROUND_HALF_UP, getcontext
from pathlib import Path

getcontext().prec = 60

ROOT = Path(__file__).resolve().parent
HTML_DIR = ROOT / "luogu_html"
IMPORT_DIR = ROOT / "hoj_import"
TESTDATA_DIR = ROOT / "testdata"
ZIP_PATH = ROOT / "hoj_luogu_rukou1.zip"

ORDER = [
    "B2002",
    "B2025",
    "P1000",
    "P1001",
    "B2005",
    "P5703",
    "P5704",
    "P5705",
    "P5706",
    "P5708",
    "P5707",
    "B2029",
    "P1425",
    "P1421",
    "P3954",
]

PROBLEM_ID_PREFIX = "LUOGU-"
AUTHOR = "彭老师"
AUTH_PUBLIC = 1
LANGUAGES = ["C", "C++", "Python3"]
TAGS = ["洛谷", "顺序结构"]
STACK_LIMIT = 128
DIFFICULTY_EASY = 0  # This HOJ version maps 0=简单, 1=中等, 2=困难.


def load_problem(pid: str) -> dict:
    html = (HTML_DIR / f"{pid}.html").read_text(encoding="utf-8")
    m = re.search(
        r'<script id="lentille-context" type="application/json">(.*?)</script>',
        html,
        re.S,
    )
    if not m:
        raise RuntimeError(f"lentille-context not found in {pid}")
    return json.loads(m.group(1))["data"]["problem"]


RAW = {pid: load_problem(pid) for pid in ORDER}

# ---------------------------------------------------------------------------
# Statement fields. Most fields come straight from the Luogu snapshot.
# Only missing fields and Luogu's promotional material are replaced.
# ---------------------------------------------------------------------------

FIELD_OVERRIDES = {
    "B2002": {
        "input": "无输入。",
        "output": "输出一行 `Hello,World!`。",
    },
    "P1000": {
        "input": "无输入。",
        "output": "输出题目描述中的字符画。",
        "hint": "输出必须与题目中的字符画严格一致（包括每行的前导空格），不要输出任何多余内容。",
    },
    "P1001": {
        "hint": (
            "**数据范围**\n\n"
            "对于所有测试数据，$-10^9 \\le a,b \\le 10^9$。\n\n"
            "不能输出任何多余内容（包括提示输入的语句）。评测时会忽略每行末尾的空格以及最后一行之后多余的换行符。"
        ),
    },
    "P5703": {
        "hint": "**数据范围**\n\n两个输入均为不超过 $10^9$ 的正整数，保证答案在 int 范围内。",
    },
    "P5704": {
        "input": "输入一个小写字母。",
        "output": "输出对应的大写字母。",
    },
    "P5705": {
        "hint": "把输入的数字看作字符串，连同小数点一起反转；反转后开头出现的 0 要原样输出。",
    },
}


def statement_fields(pid: str) -> dict:
    c = RAW[pid]["contenu"] or RAW[pid]["content"]
    fields = {
        "description": (c.get("description") or "").strip(),
        "input": (c.get("formatI") or "").strip(),
        "output": (c.get("formatO") or "").strip(),
        "hint": (c.get("hint") or "").strip(),
    }
    fields.update(FIELD_OVERRIDES.get(pid, {}))
    return fields


# ---------------------------------------------------------------------------
# The ten judge cases for each problem. Case 1 (or 1 and 2 for P3954) is
# Luogu's original sample and is part of the ten-test-point allowance.
# ---------------------------------------------------------------------------

CASE_INPUTS = {
    "B2002": [""] * 10,
    "B2025": [""] * 10,
    "P1000": [""] * 10,
    "P1001": [
        "20 30",
        "-1 -2",
        "-1000000000 1000000000",
        "-1000000000 -1000000000",
        "1000000000 1000000000",
        "1000000000 -1",
        "-999999999 1",
        "0 0",
        "0 1000000000",
        "123456789 -987654321",
    ],
    "B2005": ["*", "#", "@", "A", "z", "0", "?", "!", "~", "+"],
    "P5703": [
        "5 3",
        "1 1",
        "1 1000000000",
        "1000000000 1",
        "2 1000000000",
        "1000000000 2",
        "46340 46340",
        "46341 46340",
        "100000 10000",
        "12345 6789",
    ],
    "P5704": ["q", "a", "z", "m", "b", "y", "h", "p", "w", "t"],
    "P5705": [
        "123.4",
        "100.0",
        "999.9",
        "101.0",
        "120.5",
        "200.1",
        "870.3",
        "456.7",
        "305.2",
        "990.0",
    ],
    "P5706": [
        "500.0 3",
        "0.0 1",
        "10000.0 1",
        "1.0 3",
        "2.0 3",
        "1.0 8",
        "123.456 7",
        "999.999 1000",
        "7.777 3",
        "10000.0 999",
    ],
    "P5708": [
        "3 4 5",
        "5 5 5",
        "6 8 10",
        "0.01 0.01 0.01",
        "1000 1000 1000",
        "5 5 7",
        "2.5 6.75 8.25",
        "7.25 8.5 9.75",
        "1 1 1.99",
        "100 1 100",
    ],
    "P5707": [
        "100 99",
        "1 1",
        "10 2",
        "100 10",
        "100 3",
        "470 1",
        "469 1",
        "471 1",
        "1000 1",
        "10000 10000",
    ],
    "B2029": [
        "23 11",
        "1 1",
        "500 100",
        "500 1",
        "1 100",
        "8 20",
        "10 10",
        "80 5",
        "5 5",
        "1 10",
    ],
    "P1425": [
        "12 50 19 10",
        "0 0 0 1",
        "0 0 23 59",
        "8 30 9 0",
        "10 59 11 0",
        "1 15 23 45",
        "0 0 12 0",
        "13 7 14 6",
        "3 45 15 20",
        "23 0 23 59",
    ],
    "P1421": [
        "10 3",
        "0 0",
        "1 8",
        "1 9",
        "0 9",
        "19 0",
        "3 8",
        "123 4",
        "10000 0",
        "10000 9",
    ],
    "P3954": [
        "100 100 80",
        "60 90 80",
        "100 100 100",
        "0 0 0",
        "0 0 100",
        "100 0 0",
        "0 100 0",
        "50 50 50",
        "90 80 70",
        "100 50 0",
    ],
}


SAMPLE_COUNTS = {
    "P3954": 2,
}


def fixed_text(pid: str) -> str:
    s = RAW[pid]["samples"][0][1]
    if pid == "B2002":
        s = "Hello,World!"
    return s.rstrip("\n") + "\n"


def compute_expected(pid: str, raw_input: str) -> str:
    text = raw_input.strip()

    if pid in {"B2002", "B2025", "P1000"}:
        return fixed_text(pid)

    if pid == "P1001":
        a, b = map(int, text.split())
        assert -10**9 <= a <= 10**9 and -10**9 <= b <= 10**9
        return f"{a + b}\n"

    if pid == "B2005":
        assert len(text) == 1 and 33 <= ord(text) <= 126
        c = text
        return f"  {c}\n {c}{c}{c}\n{c}{c}{c}{c}{c}\n"

    if pid == "P5703":
        a, b = map(int, text.split())
        assert 1 <= a <= 10**9 and 1 <= b <= 10**9
        assert a * b <= 2**31 - 1
        return f"{a * b}\n"

    if pid == "P5704":
        assert len(text) == 1 and "a" <= text <= "z"
        return text.upper() + "\n"

    if pid == "P5705":
        assert re.fullmatch(r"[1-9]\d{2}\.\d", text)
        assert 100 <= float(text) < 1000
        return text[::-1] + "\n"

    if pid == "P5706":
        t_s, n_s = text.split()
        t = Decimal(t_s)
        n = int(n_s)
        assert Decimal(0) <= t <= Decimal(10000)
        assert 1 <= n <= 1000
        assert len(t_s.split(".")[1]) <= 3 if "." in t_s else True
        q = (t / n).quantize(Decimal("0.001"), rounding=ROUND_HALF_UP)
        return f"{q:.3f}\n{2 * n}\n"

    if pid == "P5708":
        a_s, b_s, c_s = text.split()
        a, b, c = Decimal(a_s), Decimal(b_s), Decimal(c_s)
        assert all(Decimal(0) <= x <= Decimal(1000) for x in (a, b, c))
        assert a + b > c and a + c > b and b + c > a
        s = (a + b + c) / 2
        area = (s * (s - a) * (s - b) * (s - c)).sqrt()
        q = area.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
        return f"{q:.1f}\n"

    if pid == "P5707":
        s, v = map(int, text.split())
        assert 1 <= s <= 10000 and 1 <= v <= 10000
        latest = 480 - 10 - (s + v - 1) // v
        # The statement guarantees the early start is at most one day.
        assert latest >= 480 - 1440
        latest %= 1440
        return f"{latest // 60:02d}:{latest % 60:02d}\n"

    if pid == "B2029":
        h, r = map(int, text.split())
        assert 1 <= h <= 500 and 1 <= r <= 100
        # Volume in cm^3 = 3.14 * r^2 * h = (314*r^2*h)/100.
        # Need k*(314*r^2*h) >= 20000*100 = 2,000,000.
        denom = 314 * r * r * h
        k = (2_000_000 + denom - 1) // denom
        return f"{k}\n"

    if pid == "P1425":
        a, b, c, d = map(int, text.split())
        assert 0 <= a <= 24 and 0 <= c <= 24
        assert 0 <= b <= 60 and 0 <= d <= 60
        start = a * 60 + b
        end = c * 60 + d
        assert end > start
        delta = end - start
        return f"{delta // 60} {delta % 60}\n"

    if pid == "P1421":
        a, b = map(int, text.split())
        assert 0 <= a <= 10000 and 0 <= b <= 9
        return f"{(10 * a + b) // 19}\n"

    if pid == "P3954":
        a, b, c = map(int, text.split())
        assert all(0 <= x <= 100 and x % 10 == 0 for x in (a, b, c))
        assert (2 * a + 3 * b + 5 * c) % 10 == 0
        return f"{(2 * a + 3 * b + 5 * c) // 10}\n"

    raise KeyError(pid)


def examples_html(pid: str, outputs: list[str]) -> str:
    n = SAMPLE_COUNTS.get(pid, 1)
    parts = []
    for i in range(n):
        inp = CASE_INPUTS[pid][i]
        out = outputs[i].rstrip("\n")
        parts.append(f"<input>{inp}</input><output>{out}</output>")
    return "".join(parts)


def build() -> None:
    if IMPORT_DIR.exists():
        shutil.rmtree(IMPORT_DIR)
    if TESTDATA_DIR.exists():
        shutil.rmtree(TESTDATA_DIR)
    IMPORT_DIR.mkdir(parents=True)
    TESTDATA_DIR.mkdir(parents=True)

    manifest = []
    for pid in ORDER:
        raw = RAW[pid]
        fields = statement_fields(pid)
        inputs = CASE_INPUTS[pid]
        assert len(inputs) == 10, (pid, len(inputs))
        outputs = [compute_expected(pid, x) for x in inputs]

        # Verify that the official sample is exactly the beginning of the cases.
        if pid != "B2002":
            for i, (si, so) in enumerate(raw["samples"]):
                assert inputs[i].strip() == si.strip(), (pid, i, inputs[i], si)
                assert outputs[i].strip() == so.strip(), (pid, i, outputs[i], so)
        else:
            assert outputs[0].strip() == raw["samples"][0][1].strip()

        # Check every input is newline-terminated unless it is intentionally empty.
        inputs = [x if (not x or x.endswith("\n")) else x + "\n" for x in inputs]
        outputs = [x if x.endswith("\n") else x + "\n" for x in outputs]

        # Store readable copy + files in the HOJ import layout.
        test_dir = TESTDATA_DIR / pid
        test_dir.mkdir()
        pair_dir = IMPORT_DIR / f"problem_{pid}"
        pair_dir.mkdir()
        for i, (inp, out) in enumerate(zip(inputs, outputs), start=1):
            (test_dir / f"{i}.in").write_text(inp, encoding="utf-8", newline="")
            (test_dir / f"{i}.out").write_text(out, encoding="utf-8", newline="")
            (pair_dir / f"{i}.in").write_text(inp, encoding="utf-8", newline="")
            (pair_dir / f"{i}.out").write_text(out, encoding="utf-8", newline="")

        time_limit = raw["limits"]["time"][0]
        memory_kb = raw["limits"]["memory"][0]
        assert len(set(raw["limits"]["time"])) == 1
        assert len(set(raw["limits"]["memory"])) == 1
        assert memory_kb % 1024 == 0, (pid, memory_kb)
        memory_limit = memory_kb // 1024
        assert time_limit == 1000

        problem = {
            "auth": AUTH_PUBLIC,
            "author": AUTHOR,
            "isRemote": False,
            "problemId": f"{PROBLEM_ID_PREFIX}{pid}",
            "description": fields["description"],
            "source": f"https://www.luogu.com.cn/problem/{pid}",
            "title": raw["name"],
            "type": 0,
            "timeLimit": time_limit,
            "memoryLimit": memory_limit,
            "stackLimit": STACK_LIMIT,
            "input": fields["input"],
            "output": fields["output"],
            "difficulty": DIFFICULTY_EASY,
            "examples": examples_html(pid, outputs),
            "ioScore": 100,
            "codeShare": True,
            "hint": fields["hint"],
            "isRemoveEndBlank": True,
            "openCaseResult": True,
            "judgeCaseMode": "default",
            "isFileIO": False,
            "ioReadFileName": None,
            "ioWriteFileName": None,
        }
        payload = {
            "judgeMode": "default",
            "languages": LANGUAGES,
            "samples": [
                {"input": f"{i}.in", "output": f"{i}.out"} for i in range(1, 11)
            ],
            "tags": TAGS,
            "problem": problem,
            "codeTemplates": [],
        }
        (IMPORT_DIR / f"problem_{pid}.json").write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

        manifest.append(
            {
                "luogu_pid": pid,
                "hoj_problem_id": problem["problemId"],
                "title": problem["title"],
                "time_limit_ms": time_limit,
                "memory_limit_mb": memory_limit,
                "test_cases": 10,
                "auth": AUTH_PUBLIC,
                "author": AUTHOR,
                "languages": ",".join(LANGUAGES),
                "tags": ",".join(TAGS),
                "source": problem["source"],
                "input_sha256": hashlib.sha256("\x00".join(inputs).encode()).hexdigest(),
                "output_sha256": hashlib.sha256("\x00".join(outputs).encode()).hexdigest(),
            }
        )

    with (ROOT / "manifest.csv").open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(manifest[0].keys()))
        writer.writeheader()
        writer.writerows(manifest)

    with zipfile.ZipFile(ZIP_PATH, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for pid in ORDER:
            z.write(
                IMPORT_DIR / f"problem_{pid}.json",
                f"problem_{pid}.json",
            )
            for name in [f"{i}.{ext}" for i in range(1, 11) for ext in ("in", "out")]:
                z.write(
                    IMPORT_DIR / f"problem_{pid}" / name,
                    f"problem_{pid}/{name}",
                )

    print(f"Built {len(ORDER)} problems, {len(ORDER) * 10} cases")
    print(ZIP_PATH)


if __name__ == "__main__":
    build()
