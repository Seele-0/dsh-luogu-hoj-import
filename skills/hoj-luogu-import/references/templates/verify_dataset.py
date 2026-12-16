#!/usr/bin/env python3
"""Compile the reference C++ solutions and check all 150 cases + the ZIP."""

from __future__ import annotations

import json
import subprocess
import zipfile
from pathlib import Path

from build_dataset import ORDER, IMPORT_DIR, TESTDATA_DIR, ZIP_PATH, CASE_INPUTS

ROOT = Path(__file__).resolve().parent
SOLUTIONS = ROOT / "solutions"
BUILD = ROOT / "build"


def first_difference(a: str, b: str) -> str:
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            return f"first diff at {i}: expected {x!r}, got {y!r}"
    return f"length differs: expected {len(a)}, got {len(b)}"


def main() -> None:
    BUILD.mkdir(exist_ok=True)
    total = 0
    failures = 0

    for pid in ORDER:
        src = SOLUTIONS / f"{pid}.cpp"
        exe = BUILD / pid
        subprocess.run(
            ["g++", "-std=c++17", "-O2", "-Wall", "-Wextra", "-Werror", str(src), "-o", str(exe)],
            check=True,
        )

        for i in range(1, 11):
            infile = TESTDATA_DIR / pid / f"{i}.in"
            expected_file = TESTDATA_DIR / pid / f"{i}.out"
            got_file = IMPORT_DIR / f"problem_{pid}" / f"{i}.out"
            assert expected_file.read_bytes() == got_file.read_bytes()

            inp = infile.read_bytes()
            expected = expected_file.read_text(encoding="utf-8")
            result = subprocess.run([str(exe)], input=inp, capture_output=True)
            got = result.stdout.decode("utf-8")
            total += 1
            if result.returncode != 0 or got != expected:
                failures += 1
                print(f"FAIL {pid} case {i}: returncode={result.returncode}")
                print(" ", first_difference(expected, got))
                print(" stderr:", result.stderr.decode("utf-8", errors="replace")[:500])

        print(f"checked {pid}: 10 cases")

    # Check the import JSON structure and the ZIP root layout.
    assert len(ORDER) == 15
    json_files = sorted(IMPORT_DIR.glob("*.json"))
    assert [p.stem for p in json_files] == sorted(f"problem_{pid}" for pid in ORDER)
    hashes = set()
    for pid in ORDER:
        data = json.loads((IMPORT_DIR / f"problem_{pid}.json").read_text(encoding="utf-8"))
        assert data["judgeMode"] == "default"
        assert data["languages"] == ["C", "C++", "Python3"]
        assert data["tags"] == ["洛谷", "顺序结构"]
        assert len(data["samples"]) == 10
        assert [x["input"] for x in data["samples"]] == [f"{i}.in" for i in range(1, 11)]
        assert [x["output"] for x in data["samples"]] == [f"{i}.out" for i in range(1, 11)]
        p = data["problem"]
        assert p["problemId"] == f"LUOGU-{pid}"
        assert "author" not in p  # HOJ fills the author from the uploading account
        assert p["auth"] == 1
        assert p["type"] == 0
        assert p["difficulty"] == 0
        assert p["timeLimit"] == 1000
        assert p["stackLimit"] == 128
        assert p["isRemote"] is False
        assert p["codeShare"] is True
        assert p["openCaseResult"] is True
        assert p["isRemoveEndBlank"] is True
        assert p["isFileIO"] is False
        assert p["judgeCaseMode"] == "default"
        assert p["ioScore"] == 100
        assert p["examples"].count("<input>") == (2 if pid == "P3954" else 1)
        assert p["examples"].count("</output>") == (2 if pid == "P3954" else 1)
        hashes.add(p["problemId"].upper())

    assert len(hashes) == 15

    with zipfile.ZipFile(ZIP_PATH) as z:
        names = z.namelist()
        assert len(names) == 15 + 15 * 20, len(names)
        assert all(not n.startswith("/") and ".." not in n.split("/") for n in names)
        assert all(n == n.split("/")[0] or n.startswith(tuple(f"problem_{pid}/" for pid in ORDER)) for n in names)
        for name in names:
            assert (IMPORT_DIR / name).read_bytes() == z.read(name)
        roots = sorted({n.split("/")[0] for n in names})
        assert roots == sorted([f"problem_{pid}.json" for pid in ORDER] + [f"problem_{pid}" for pid in ORDER])

    print(f"TOTAL: {total} cases, {failures} failures")
    if failures:
        raise SystemExit(1)
    print("ZIP layout and JSON structure: OK")


if __name__ == "__main__":
    main()
