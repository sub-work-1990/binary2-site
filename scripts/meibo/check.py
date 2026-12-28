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
from build import FIRST, LAST, NATIONS, ROOT, SAMPLE, SERVICE_URL, build  # noqa: E402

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
    ("書きもれを知らせる", (2026, 6), person("2026-06-01", "2026-06-02", F="") + person("2026-06-01", "2026-06-02", "なし", "") + person("2026-06-01", "2026-06-02", "なし", "米国", H="", M="") + person("2026-06-03", "2026-06-03") + person("6/1", "6/2") + person("2026-06-01", "2026-06-02", N="") + person("2026-06-01", "2026-06-02", L=""), (1, 4, 4, {"日本": 3, "米国": 1}, 7)),
]


# 選択肢に無い書き方・打ちまちがい（2026-12-29 のレビューで見つけた、黙って数え落とす例）
CASES += [
    ("日本の住所が「あり・なし」以外なら知らせる", (2027, 2), person("2027-02-10", "2027-02-12", "有") + person("2027-02-10", "2027-02-12", "あり ") + person("2027-02-10", "2027-02-12", "無", "韓国") + person("2027-02-20", "2027-02-21"), (1, 1, 1, {"日本": 1}, 3)),
    ("旅券番号は写しがあれば空でよい", (2027, 2), person("2027-02-10", "2027-02-12", "なし", "韓国", H=""), (2, 1, 2, {"韓国": 1}, 0)),
    ("英語・「人」つきの国籍", (2027, 2), [p for n in ("Korea", "AUSTRALIA", "アメリカ人", "Hong Kong") for p in person("2027-02-10", "2027-02-11", "なし", n)], (1, 4, 4, {"韓国": 1, "オーストラリア": 1, "米国": 1, "香港": 1}, 0)),
    ("年の打ちまちがい（180泊を超える）", (2027, 2), person("2027-02-10", "2028-02-12"), (50, 1, 50, {"日本": 1}, 1)),
    ("8桁の数字は日付ではない", (2027, 2), person(20270210, 20270213, N="2027-02-10"), (0, 0, 0, {}, 1)),
    ("名簿を作った日が日付でない", (2027, 2), person("2027-02-10", "2027-02-12", N="2027.2.10"), (2, 1, 2, {"日本": 1}, 1)),
    ("空白だけの氏名・選択肢に無い本人確認", (2027, 2), person("2027-02-10", "2027-02-12", C="　") + person("2027-02-10", "2027-02-12", L="未"), (2, 2, 4, {"日本": 2}, 2)),
    ("国籍の ?? は日本に数えない", (2027, 2), person("2027-02-10", "2027-02-12", "なし", "??"), (2, 1, 2, {"その他": 1}, 0)),
]
# 数字は出るが「確かめて」と色で知らせる行の数（A9 と、この期間に数えた人の数 A7）
NOTES = [
    ("年を両方まちがえた", (2026, 12), person("2026-12-20", "2026-12-22", C="A") + person("2026-01-03", "2026-01-05", C="B", N="2026-12-28"), 1, "2 人のうち、この期間に数えたのは 1 人"),
    ("同じ人の連泊を2行に分けた", (2027, 2), person("2027-02-10", "2027-02-12") + person("2027-02-12", "2027-02-14"), 2, "2 人のうち、この期間に数えたのは 2 人"),
    ("間をあけた2回は知らせない", (2027, 2), person("2027-02-10", "2027-02-12") + person("2027-02-20", "2027-02-21"), 0, "数えたのは 2 人"),
    ("旅行者を日本の住所「あり」にした", (2027, 2), person("2027-02-10", "2027-02-12", "あり", "米国"), 1, "数えたのは 1 人"),
    ("30泊を超える", (2027, 2), person("2027-02-10", "2027-03-13"), 1, "数えたのは 1 人"),
]


def value(col, v):
    if col in "IJN" and isinstance(v, str) and len(v) == 10:
        return dt.datetime.fromisoformat(v)
    return v or None


# 数えられる行を超えて書いたとき（500人ちょうどは数え、501人目は知らせる）
CASES.append(("500人ちょうど", (2026, 6), person("2026-06-01", "2026-06-02", n=500), (1, 500, 500, {"日本": 500}, 0)))
CASES.append(("501人目は知らせる", (2026, 6), person("2026-06-01", "2026-06-02", n=501), (1, 500, 500, {"日本": 500}, 0)))


def save(base, out, rows, y, m, clear=()):
    wb = load_workbook(base)
    for r, row in enumerate(rows, start=FIRST):
        for col, v in zip("ABCDEFGHIJKLMN", row):
            wb["名簿"][f"{col}{r}"] = value(col, v)
    for ref in clear:
        wb["名簿"][ref] = None
    wb["定期報告の数字"]["B3"], wb["定期報告の数字"]["B4"] = y, m
    wb.save(out)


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
        # BOOTH に置く分は、案内の URL の1か所だけが違う（リンク先も同じ印）
        build(tmp / "booth.xlsx", "booth")
        c = load_workbook(tmp / "booth.xlsx")
        diff = [(x, y) for sa, sc in zip(cells(a), cells(c)) for x, y in zip(sa, sc) if x != y]
        if [y[1] for _, y in diff] != [SERVICE_URL["booth"]] or c["はじめに"][diff[0][1][0]].hyperlink.target != SERVICE_URL["booth"]:
            failed += 1
            print("NG BOOTH に置く分の中身が、案内の URL のほかにも違います")
        for i, (_, (y, m), rows, _) in enumerate(CASES):
            save(base, tmp / f"case{i}.xlsx", rows, y, m)
        subprocess.run(["soffice", "--headless", "--convert-to", "xlsx", "--outdir", str(tmp / "out"), *map(str, sorted(tmp.glob("case*.xlsx")))], check=True, capture_output=True)
        for i, (name, _, _, want) in enumerate(CASES):
            wb = load_workbook(tmp / "out" / f"case{i}.xlsx", data_only=True)
            ws = wb["定期報告の数字"]
            nations = {n: ws[f"B{r}"].value for r, n in enumerate(NATIONS, start=17) if ws[f"B{r}"].value}
            bad = sum(1 for r in range(FIRST, LAST + 1) if wb["名簿"][f"P{r}"].value not in (None, "") and not str(wb["名簿"][f"P{r}"].value).startswith("OK"))
            got = (ws["B11"].value, ws["B12"].value, ws["B13"].value, nations, bad)
            errors = [c.coordinate for s in wb for row in s.iter_rows() for c in row if isinstance(c.value, str) and c.value.startswith(("#", "Err:")) and not (s.title == "名簿" and c.column_letter in "IJN")]  # 日付の欄に入れた 8桁の数字は、openpyxl が読むときに #VALUE! にする
            ok = got == want and not errors and ("直すまで" in ws["A8"].value) == (want[4] > 0 or "501" in name)
            failed += not ok
            print("OK" if ok else "NG", name, "" if ok else f"期待 {want} 実際 {got} {errors} {ws['A8'].value}")
        extra = tmp / "extra"
        extra.mkdir()
        for i, (_, (y, m), rows, _, _) in enumerate(NOTES):
            save(base, extra / f"note{i}.xlsx", rows, y, m)
        save(base, extra / "zero.xlsx", person("2027-02-10", "2027-02-12"), 2026, 2)
        save(base, extra / "month.xlsx", person("2027-02-10", "2027-02-12"), 2027, 3)
        # 数式の消えた行（保護を外して行を足したとき）
        save(base, extra / "lost.xlsx", person("2027-02-10", "2027-02-12", C="A") + person("2027-02-10", "2027-02-12", C="B"), 2027, 2, clear=("P5", "Q5", "R5"))
        subprocess.run(["soffice", "--headless", "--convert-to", "xlsx", "--outdir", str(tmp / "out"), *map(str, sorted(extra.glob("*.xlsx")))], check=True, capture_output=True)
        read = lambda n, c: str(load_workbook(tmp / "out" / f"{n}.xlsx", data_only=True)["定期報告の数字"][c].value or "")
        for i, (name, _, _, n, people) in enumerate(NOTES):
            a7, a9 = read(f"note{i}", "A7"), read(f"note{i}", "A9")
            ok = people in a7 and (f" {n} 行" in a9 if n else a9 == "")
            failed += not ok
            print("OK" if ok else "NG", name, "" if ok else f"{a7} / {a9}")
        for n, want in (("zero", "年と月が合っているか"), ("month", "始まりの月が違います"), ("lost", "数えられない行が 1 行")):
            ok = want in read(n, "A8")
            failed += not ok
            print("OK" if ok else "NG", want, "" if ok else read(n, "A8"))
    print(f"{len(CASES) + len(NOTES) + 3}件、だめだったもの {failed}件")
    sys.exit(1 if failed else 0)


main()
