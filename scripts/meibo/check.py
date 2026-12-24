"""配っている宿泊者名簿の Excel を確かめる（openpyxl と LibreOffice が要る）。

  python3 scripts/meibo/check.py

例の名簿を入れて LibreOffice で計算し、定期報告の数字が一次情報の数え方と合うかを見る。
"""
import datetime as dt
import subprocess
import sys
import tempfile
from pathlib import Path

from openpyxl import load_workbook

sys.path.insert(0, str(Path(__file__).parent))
from build import FIRST, LAST, NATIONS, ROOT, SAMPLE, build  # noqa: E402

PUBLISHED = ROOT / "public/downloads/minpaku-shukuhakusha-meibo.xlsx"


def person(start, end, home="あり", nation="", n=1, **over):
    row = ["X", "代表", "名前", home, "住所", "職業", nation, "P1" if home == "なし" else "", start, end, "", "対面", "済", start]
    for k, v in over.items():
        row["ABCDEFGHIJKLMN".index(k)] = v
    return [row] * n


# （名前, 期間の始まり, 名簿, 期待する 日数・人数・延べ・国籍別・直す行）
CASES = [
    ("記入例", (2027, 2), SAMPLE, (6, 4, 9, {"オーストラリア": 2, "日本": 2}, 0)),
    ("観光庁の例：3人が2泊、5人が6泊", (2026, 6), person("2026-06-01", "2026-06-03", n=3) + person("2026-06-10", "2026-06-16", n=5), (8, 8, 36, {"日本": 8}, 0)),
    ("6月20日から24日は4日", (2026, 6), person("2026-06-20", "2026-06-24"), (4, 1, 4, {"日本": 1}, 0)),
    ("期間をまたぐ（前の期間）", (2026, 12), person("2027-01-30", "2027-02-02", n=3), (2, 3, 6, {"日本": 3}, 0)),
    ("期間をまたぐ（後の期間）", (2027, 2), person("2027-01-30", "2027-02-02", n=3), (1, 3, 3, {"日本": 3}, 0)),
    ("期間の初日にチェックアウトした人は入れない", (2027, 2), person("2027-01-30", "2027-02-01"), (0, 0, 0, {}, 0)),
    ("期間の最後の夜だけ", (2027, 2), person("2027-03-31", "2027-04-01"), (1, 1, 1, {"日本": 1}, 0)),
    ("うるう年の2月29日", (2028, 2), person("2028-02-28", "2028-03-01"), (2, 1, 2, {"日本": 1}, 0)),
    ("62日の期間の全部", (2026, 12), person("2026-11-20", "2027-02-10"), (62, 1, 62, {"日本": 1}, 0)),
    ("同じ夜に2組は1日", (2026, 6), person("2026-06-01", "2026-06-02", n=2), (1, 2, 2, {"日本": 2}, 0)),
    ("区分に無い国はその他・日本に住む外国人は日本", (2026, 6), person("2026-06-01", "2026-06-02", "なし", "ブラジル") + person("2026-06-01", "2026-06-02", "あり", "ベトナム"), (1, 2, 2, {"その他": 1, "日本": 1}, 0)),
    ("国籍の別の書き方（アメリカ・イギリス・空白つき）", (2026, 6), [p for n in ("アメリカ", "イギリス", "韓国 ", "usa", "大韓民国") for p in person("2026-06-01", "2026-06-02", "なし", n)] + person("2026-06-01", "2026-06-02", "なし", "日本人", H="", M=""), (1, 6, 6, {"日本": 1, "韓国": 2, "英国": 1, "米国": 2}, 0)),
    ("海外に住む日本人は旅券番号なしでよい", (2026, 6), person("2026-06-01", "2026-06-02", "なし", "日本", H="", M=""), (1, 1, 1, {"日本": 1}, 0)),
    ("時刻つきの日付でも夜の数は同じ", (2027, 2), person(dt.datetime(2027, 1, 30, 17), dt.datetime(2027, 2, 1, 10)) + person(dt.datetime(2027, 3, 31, 17), dt.datetime(2027, 4, 1, 10)), (1, 1, 1, {"日本": 1}, 0)),
    ("書きもれを知らせる", (2026, 6), person("2026-06-01", "2026-06-02", F="") + person("2026-06-01", "2026-06-02", "なし", "") + person("2026-06-01", "2026-06-02", "なし", "米国", H="") + person("2026-06-03", "2026-06-03") + person("6/1", "6/2") + person("2026-06-01", "2026-06-02", N="") + person("2026-06-01", "2026-06-02", L=""), (1, 4, 4, {"日本": 3, "米国": 1}, 7)),
]


def value(col, v):
    if col in "IJN" and isinstance(v, str) and len(v) == 10:
        return dt.datetime.fromisoformat(v)
    return v or None


# 数えられる行を超えて書いたとき（500人ちょうどは数え、501人目は知らせる）
CASES.append(("500人ちょうど", (2026, 6), person("2026-06-01", "2026-06-02", n=500), (1, 500, 500, {"日本": 500}, 0)))
CASES.append(("501人目は知らせる", (2026, 6), person("2026-06-01", "2026-06-02", n=501), (1, 500, 500, {"日本": 500}, 0)))


def main():
    failed = 0
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        base = tmp / "base.xlsx"
        build(base)
        # 配っているファイルが、今の build.py の出力と同じ中身か
        a, b = load_workbook(base), load_workbook(PUBLISHED)
        cells = lambda wb: [[(c.coordinate, c.value) for row in ws.iter_rows() for c in row if c.value is not None] for ws in wb]
        if cells(a) != cells(b):
            failed += 1
            print("NG 配っているファイルが古い：build.py で作り直してください")
        for i, (_, (y, m), rows, _) in enumerate(CASES):
            wb = load_workbook(base)
            for r, row in enumerate(rows, start=FIRST):
                for col, v in zip("ABCDEFGHIJKLMN", row):
                    wb["名簿"][f"{col}{r}"] = value(col, v)
            wb["定期報告の数字"]["B3"], wb["定期報告の数字"]["B4"] = y, m
            wb.save(tmp / f"case{i}.xlsx")
        subprocess.run(["soffice", "--headless", "--convert-to", "xlsx", "--outdir", str(tmp / "out"), *map(str, sorted(tmp.glob("case*.xlsx")))], check=True, capture_output=True)
        for i, (name, _, _, want) in enumerate(CASES):
            wb = load_workbook(tmp / "out" / f"case{i}.xlsx", data_only=True)
            ws = wb["定期報告の数字"]
            nations = {n: ws[f"B{r}"].value for r, n in enumerate(NATIONS, start=17) if ws[f"B{r}"].value}
            bad = sum(1 for r in range(FIRST, LAST + 1) if wb["名簿"][f"P{r}"].value not in (None, "") and not str(wb["名簿"][f"P{r}"].value).startswith("OK"))
            got = (ws["B11"].value, ws["B12"].value, ws["B13"].value, nations, bad)
            errors = [c.coordinate for s in wb for row in s.iter_rows() for c in row if isinstance(c.value, str) and c.value.startswith(("#", "Err:"))]
            ok = got == want and not errors and ("直すまで" in ws["A8"].value) == (want[4] > 0 or "501" in name)
            failed += not ok
            print("OK" if ok else "NG", name, "" if ok else f"期待 {want} 実際 {got} {errors} {ws['A8'].value}")
    print(f"{len(CASES)}件、だめだったもの {failed}件")
    sys.exit(1 if failed else 0)


main()
