"""民泊の宿泊者名簿の Excel（無料で配る）を作る。記事 /guides/minpaku-shukuhakusha-meibo/ から配る。

  python3 scripts/meibo/build.py public/downloads/minpaku-shukuhakusha-meibo.xlsx
  python3 scripts/meibo/build.py <出力先> booth   … BOOTH に0円で置く分（案内の URL の印だけが違う。置き場は tools の templates/minpaku-meibo/）
  python3 scripts/meibo/check.py        … 作り直して、例を入れたときの数字を LibreOffice で確かめる

名簿の項目は住宅宿泊事業法8条1項・施行規則7条。定期報告の数え方は観光庁「定期報告に係る留意事項」と「よくあるご質問」
（期間をまたいで泊まった人は両方の期間で1人ずつ）。国籍の区分は観光庁の定期報告データの22区分で、日本に住所のある外国人は「日本」に分ける。
マクロは使わない。数字はすべて数式で出す。
"""
import re
import sys
from datetime import date
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Protection, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parents[2]
BRAND = re.search(r"name: '([^']+)'", (ROOT / "src/site.ts").read_text(encoding="utf-8")).group(1)
VERSION = "2026.12"
# 配る場所ごとの、サービスへの案内の URL（GA4 でどこから来たかを分ける）
SERVICE_URL = {
    "site": "https://meru-soft.com/lab/minpaku-report/?utm_source=xlsx&utm_medium=referral&utm_campaign=minpaku-meibo",
    "booth": "https://meru-soft.com/lab/minpaku-report/?utm_source=booth&utm_medium=xlsx&utm_campaign=minpaku-meibo",
}
PAGE = "https://meru-soft.com/guides/minpaku-shukuhakusha-meibo/"

FONT = "游ゴシック"
ACCENT, SKY, HEAD, WARN = "0F7FB3", "E6F4FB", "D4ECF7", "FBE3D6"
LINE = Side(style="thin", color="B7D7E8")
BORDER = Border(left=LINE, right=LINE, top=LINE, bottom=LINE)
FIRST, LAST = 4, 503  # 名簿の行（500人分）
NATIONS = ["日本", "韓国", "台湾", "香港", "中国", "タイ", "シンガポール", "マレーシア", "インドネシア", "フィリピン", "ベトナム",
           "インド", "英国", "ドイツ", "フランス", "イタリア", "スペイン", "ロシア", "米国", "カナダ", "オーストラリア", "その他"]
# よくある別の書き方（計算ツール src/pages/tools/minpaku-teiki-keisan.astro の ALIAS を含む）
ALIAS = {"アメリカ": "米国", "アメリカ合衆国": "米国", "USA": "米国", "イギリス": "英国", "UK": "英国", "大韓民国": "韓国", "日本人": "日本",
         "豪州": "オーストラリア", "中華人民共和国": "中国", "中華民国": "台湾", "ヴェトナム": "ベトナム",
         # 旅券を見て英語で書いたとき（大文字・小文字は区別しない）
         "Japan": "日本", "Korea": "韓国", "South Korea": "韓国", "Republic of Korea": "韓国", "Taiwan": "台湾", "Hong Kong": "香港",
         "China": "中国", "Thailand": "タイ", "Singapore": "シンガポール", "Malaysia": "マレーシア", "Indonesia": "インドネシア",
         "Philippines": "フィリピン", "Vietnam": "ベトナム", "Viet Nam": "ベトナム", "India": "インド", "United Kingdom": "英国",
         "Germany": "ドイツ", "France": "フランス", "Italy": "イタリア", "Spain": "スペイン", "Russia": "ロシア",
         "United States": "米国", "United States of America": "米国", "Canada": "カナダ", "Australia": "オーストラリア"}
MIN_DAY, MAX_DAY = 43266, 73050  # 2018/6/15（住宅宿泊事業法の施行日）〜2099/12/31
DATES = "チェックイン日・チェックアウト日を日付で入れてください"
LOOKUP_LAST = 16 + len(NATIONS) + len(ALIAS)

# 名簿の列：見出し・幅・入力の仕方
COLUMNS = [
    ("予約の番号", 13, "同じ予約の人は同じ番号"),
    ("代表・同行", 11, "選ぶ"),
    ("氏名", 22, "全員分"),
    ("日本の住所", 11, "あり・なしを選ぶ"),
    ("住所", 30, "全員分"),
    ("職業", 14, "全員分"),
    ("国籍", 15, "日本の住所が「なし」の人は必ず"),
    ("旅券番号", 15, "日本の住所が「なし」の外国人"),
    ("チェックイン日", 14, "例 2027/2/10"),
    ("チェックアウト日", 15, "例 2027/2/13"),
    ("連絡先（任意）", 20, "電話かメール"),
    ("本人確認", 13, "選ぶ"),
    ("旅券の写し", 13, "保存したら「済」"),
    ("名簿を作った日", 14, "保存の起点"),
    ("保存する期限", 14, "自動（3年）"),
    ("書きもれ・確認", 34, "自動"),
    ("報告の国籍", 13, "自動"),
    ("国籍の区分", 13, "自動"),
]


def font(size=10, bold=False, color="1F2933"):
    return Font(name=FONT, size=size, bold=bold, color=color)


def fill(color):
    return PatternFill("solid", fgColor=color)


def put(ws, ref, value, *, size=10, bold=False, color="1F2933", bg=None, border=False, fmt=None, wrap=False, center=False):
    c = ws[ref]
    c.value = value
    c.font = font(size, bold, color)
    c.alignment = Alignment(wrap_text=wrap, vertical="center", horizontal="center" if center else None)
    if bg:
        c.fill = fill(bg)
    if border:
        c.border = BORDER
    if fmt:
        c.number_format = fmt
    return c


def fit_page(ws, orientation="portrait"):
    """A4 の1枚に収めて印刷する"""
    ws.page_setup.orientation, ws.page_setup.paperSize = orientation, 9
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 1
    ws.sheet_properties.pageSetUpPr.fitToPage = True


def protect(ws, inputs):
    """書く欄のほかを保護する（パスワードなし）。行の挿入や数式の上書きで、人数が黙って減るのを防ぐ"""
    for ref in inputs:
        ws[ref].protection = Protection(locked=False)
    ws.protection.sheet = True
    ws.protection.formatColumns = ws.protection.formatRows = ws.protection.formatCells = False


def intro(ws, service):
    ws.title = "はじめに"
    ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width = 3
    ws.column_dimensions["B"].width = 104
    lines = [
        ("民泊の宿泊者名簿（定期報告の数字つき）", 16, True, ACCENT),
        ("住宅宿泊事業法で届け出た民泊のための名簿です。書いた名簿から、2か月ごとの定期報告に入れる数字も出ます。", 11, False, None),
        ("数字が出ないときは、Excel の上に出る「編集を有効にする」を押してください。", 10, False, None),
        ("", 10, False, None),
        ("使い方", 12, True, ACCENT),
        ("1. ファイルは届出住宅ごとに1つ作ります（報告は届出住宅ごとに出すため）。", 10, False, None),
        ("2. 「名簿」の水色の欄に、泊まる人を1人1行で書きます。代表者だけでなく、同行者も全員分です。書き方は「記入例」を見てください。", 10, False, None),
        ("3. 「書きもれ・確認」に文が出た行を直します。", 10, False, None),
        ("4. 「定期報告の数字」で期間の始まりの年と月を選ぶと、宿泊日数・宿泊者数・延べ宿泊者数・国籍別の人数が出ます。", 10, False, None),
        ("5. 行の順番は自由です。あとから足す人は、空いている下の行に書きます。行を動かすときは、切り取りではなくコピーして、元の行を消してください。", 10, False, None),
        ("6. 1つのファイルに書けるのは500人までです。近づいたら、報告の期間の始まり（2・4・6・8・10・12月の1日）から新しいファイルに替えます。期間の途中で替えると、宿泊日数が正しく出ません。", 10, False, None),
        ("", 10, False, None),
        ("数え方で気をつけること", 12, True, ACCENT),
        ("・同じ人が続けて泊まったら、予約が2つに分かれていても1行にまとめます。間をあけて2回泊まったら2行に分けます。", 10, False, None),
        ("・宿泊日数は、泊まった夜の数で数えます。正午より前のチェックインや、正午を過ぎたチェックアウトがあると、1日増えることがあります。", 10, False, None),
        ("・名簿には、実際に泊まった人だけを書きます。来なかった予約（ノーショー）を宿泊日数に数えなくてよいかは、自治体の窓口に確かめてください。", 10, False, None),
        ("・期間をまたいで泊まった人は、替えたあとのファイルにも同じ行を書きます。", 10, False, None),
        ("・日本に住所のある外国人は、報告の国籍では「日本」に分けます（観光庁「電子宿泊者名簿・定期報告方法」）。", 10, False, None),
        ("", 10, False, None),
        ("保存と個人情報", 12, True, ACCENT),
        ("・名簿は作った日から3年間保存します。日本に住所のない外国人は、旅券の写しも名簿と一緒に保存します（写しがあれば、旅券番号の欄は空でもかまいません）。", 10, False, None),
        ("・名簿は、届出住宅か、自分の営業所・事務所に備えます。", 10, False, None),
        ("・ビデオ通話での本人確認には条件があります（顔と旅券がはっきり見える、届出住宅やその近くからの映像だと分かる、など）。始める前に自治体の窓口に確かめてください。", 10, False, None),
        ("・氏名や旅券番号が入るので、ファイルにパスワードを付け、清掃の方などと共有するフォルダには置かないでください。", 10, False, None),
        ("・求められたときに、すぐ紙に印刷できるようにしておきます。「名簿」は A4 横で、書いた行のページまでを指定して印刷します。", 10, False, None),
        ("", 10, False, None),
        ("予約の一覧から数えたいとき", 12, True, ACCENT),
        ("予約サイトの一覧から日付と人数をAIで読み取り、締切の前にメールで知らせる「民泊の定期報告アシスト」もあります（届出住宅1件まで無料）。", 10, False, None),
        (service, 10, False, ACCENT),
        ("", 10, False, None),
        ("ご注意", 12, True, ACCENT),
        ("旅館業の許可や特区民泊の施設は、名簿の項目が違うので使えません。自治体の条例や案内で項目が足されていることがあります。", 10, False, None),
        ("この表は自分で確かめるためのもので、法的な助言ではありません。迷うときは、届出先の自治体の窓口に確かめてください。", 10, False, None),
        ("内容は2026年12月時点の法令・観光庁の案内にもとづきます。根拠とくわしい書き方：", 10, False, None),
        (PAGE, 10, False, ACCENT),
        ("", 10, False, None),
        (f"{BRAND}　版：{VERSION}　自分の事業の中では、自由に直して使えます（数式の欄の保護は「校閲」の「シート保護の解除」で外せます。パスワードなし）。", 9, False, "6B7C8A"),
    ]
    for i, (text, size, bold, color) in enumerate(lines, start=2):
        c = put(ws, f"B{i}", text, size=size, bold=bold, color=color or "1F2933", wrap=True)
        if text == PAGE:
            c.hyperlink = PAGE
        if text == service:
            c.hyperlink = service
    fit_page(ws, "landscape")


def register(wb):
    ws = wb.create_sheet("名簿")
    ws.sheet_view.showGridLines = False
    put(ws, "A1", "宿泊者名簿", size=14, bold=True, color=ACCENT)
    put(ws, "C1", "届出番号", bold=True)
    put(ws, "E1", "届出住宅の名前・住所", bold=True)
    for ref in ("D1", "F1"):
        put(ws, ref, None, bg=SKY)
    ws["D1"].alignment = Alignment(shrink_to_fit=True, vertical="center")  # 届出番号（第M…号）は列の幅より長い
    ws.merge_cells("F1:J1")
    for i, (name, width, hint) in enumerate(COLUMNS):
        col = chr(65 + i)
        ws.column_dimensions[col].width = width
        put(ws, f"{col}2", name, bold=True, bg=HEAD, border=True, center=True, wrap=True)
        put(ws, f"{col}3", hint, size=8, color="6B7C8A", border=True, center=True, wrap=True)
    ws.row_dimensions[1].height = 26
    ws.row_dimensions[3].height = 28
    for r in range(FIRST, LAST + 1):
        for i in range(len(COLUMNS)):
            col = chr(65 + i)
            c = ws[f"{col}{r}"]
            c.font, c.border = font(), BORDER
            if i < 14:
                c.fill = fill(SKY)
            if col in "IJNO":
                c.number_format = "yyyy/m/d"
            if col in "HK":
                c.number_format = "@"  # 旅券番号・電話の先頭の 0 を落とさない
        ws[f"O{r}"] = f'=IF(ISNUMBER(N{r}),IFERROR(EDATE(N{r},36),""),"")'
        # 上から順に見て、最初に当てはまった文を出す。「OK」で始まらない行は直すまで数字を写さない。「確かめて」のある行は色だけ付ける
        blank = lambda c: f'TRIM(SUBSTITUTE({c}{r},"　",""))=""'
        abroad = f'D{r}="なし",R{r}<>"日本"'
        col = lambda c: f"${c}${FIRST}:${c}${LAST}"
        checks = [
            (blank("C"), "氏名がありません"),
            (blank("E"), "住所がありません"),
            (blank("F"), "職業がありません"),
            (f'AND(D{r}<>"あり",D{r}<>"なし")', "日本の住所は「あり」か「なし」を選んでください"),
            (f"NOT(AND(ISNUMBER(I{r}),ISNUMBER(J{r})))", DATES),
            (f"OR(I{r}<{MIN_DAY},J{r}<{MIN_DAY},I{r}>{MAX_DAY},J{r}>{MAX_DAY})", DATES),
            (f"INT(J{r})<=INT(I{r})", "チェックアウト日がチェックイン日より後になっていません"),
            (f"INT(J{r})-INT(I{r})>180", "180泊を超えています。日付の年を確かめてください"),
            (f'AND(D{r}="なし",{blank("G")})', "国籍がありません"),
            (f'AND({abroad},M{r}<>"済")', "旅券の写しを保存したら「済」にしてください"),
            (f'AND(L{r}<>"対面",L{r}<>"ビデオ通話")', "本人確認の方法を選んでください"),
            (f"NOT(ISNUMBER(N{r}))", "名簿を作った日を日付で入れてください"),
            (f"OR(N{r}<{MIN_DAY},N{r}>{MAX_DAY})", "名簿を作った日を日付で入れてください"),
            (f"ABS(N{r}-I{r})>60", "OK（宿泊日と名簿を作った日が離れています。年を確かめてください）"),
            (f"INT(J{r})-INT(I{r})>30", "OK（30泊を超えています。日付を確かめてください）"),
            (f'COUNTIFS({col("C")},C{r},{col("I")},"<="&J{r},{col("J")},">="&I{r})>1', "OK（同じ名前で続く宿泊があります。同じ人なら1行にまとめるので、確かめてください）"),
            (f'AND(D{r}="あり",G{r}<>"",R{r}<>"日本")', "OK（日本に住む人として数えます。旅行者なら「なし」なので、確かめてください）"),
            (f'AND(D{r}="なし",R{r}="その他")', "OK（国籍は「その他」に数えます。書き方を確かめてください）"),
            (f'AND({abroad},H{r}="")', "OK（旅券番号は写しで代えます）"),
        ]
        ws[f"P{r}"] = f'=IF(COUNTA(A{r}:N{r})=0,"",' + "".join(f'IF({cond},"{text}",' for cond, text in checks) + '"OK"' + ")" * (len(checks) + 1)
        ws[f"R{r}"] = f'=IF(G{r}="","",IF(ISNUMBER(FIND("?",G{r}))+ISNUMBER(FIND("*",G{r}))>0,"その他",IFERROR(VLOOKUP(TRIM(SUBSTITUTE(SUBSTITUTE(G{r},"　",""),"人","")),定期報告の数字!$H$17:$I${LOOKUP_LAST},2,FALSE),"その他")))'
        # 日数と人数を数えられる行だけに、報告の国籍を出す。空の行は数えない
        ws[f"Q{r}"] = (
            f'=IF(AND(ISNUMBER(I{r}),ISNUMBER(J{r}),OR(D{r}="あり",D{r}="なし")),IF(INT(J{r})>INT(I{r}),'
            f'IF(D{r}="あり","日本",R{r}),""),"")'
        )
        ws[f"P{r}"].alignment = Alignment(wrap_text=True, vertical="center")
    rows = f"{FIRST}:{{c}}{LAST}"
    for col, items in (("B", "代表,同行"), ("D", "あり,なし"), ("L", "対面,ビデオ通話"), ("M", "済,対象外")):
        dv = DataValidation(type="list", formula1=f'"{items}"', allow_blank=True, showErrorMessage=True, errorTitle="選んでください", error=f"「{items.replace(',', '」か「')}」から選んでください。")
        dv.add(f"{col}{rows.format(c=col)}")
        ws.add_data_validation(dv)
    # 区分に無い国は、国の名前をそのまま書ける（報告では「その他」に数える）
    dv = DataValidation(type="list", formula1="定期報告の数字!$A$17:$A$38", allow_blank=True, showErrorMessage=False)
    dv.add(f"G{rows.format(c='G')}")
    ws.add_data_validation(dv)
    dv = DataValidation(type="date", operator="between", formula1=str(MIN_DAY), formula2=str(MAX_DAY), allow_blank=True,
                        showErrorMessage=True, errorTitle="日付を入れてください", error="2027/2/10 のように、年から入れてください。")
    for c in "IJN":
        dv.add(f"{c}{rows.format(c=c)}")
    ws.add_data_validation(dv)
    protect(ws, ["D1", "F1", *(f"{chr(65 + i)}{r}" for r in range(FIRST, LAST + 1) for i in range(14))])
    ws.conditional_formatting.add(f"P{FIRST}:P{LAST}", FormulaRule(formula=[f'OR(AND($P{FIRST}<>"",LEFT($P{FIRST},2)<>"OK"),ISNUMBER(SEARCH("確かめて",$P{FIRST})))'], fill=fill(WARN)))
    ws.freeze_panes = "D4"
    ws.print_title_rows = "1:3"
    ws.page_setup.orientation, ws.page_setup.paperSize = "landscape", 9
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_area = f"A1:P{LAST}"


def report(wb):
    ws = wb.create_sheet("定期報告の数字")
    ws.sheet_view.showGridLines = False
    for col, w in zip("ABCDEF", (24, 16, 44, 4, 14, 14)):
        ws.column_dimensions[col].width = w
    ref = lambda c: f"名簿!${c}${FIRST}:${c}${LAST}"
    put(ws, "A1", "定期報告に入れる数字", size=14, bold=True, color=ACCENT)
    put(ws, "A3", "期間の始まりの年", border=True, bg=HEAD)
    put(ws, "B3", 2026, border=True, bg=SKY, bold=True)
    put(ws, "C3", "水色の2つを選びます。12月・1月分なら、12月のほうの年", size=9, color="6B7C8A")
    put(ws, "A4", "期間の始まりの月", border=True, bg=HEAD)
    put(ws, "B4", 12, border=True, bg=SKY, bold=True)
    put(ws, "C4", "12・2・4・6・8・10 のどれか", size=9, color="6B7C8A")
    put(ws, "A5", "報告する期間", border=True, bg=HEAD)
    put(ws, "B5", "=DATE(B3,B4,1)", border=True, fmt="yyyy/m/d")
    put(ws, "C5", "=EDATE(B5,2)-1", fmt='"から "yyyy/m/d" の夜まで"')
    ws["C5"].alignment = Alignment(horizontal="left")
    put(ws, "A6", "締切", border=True, bg=HEAD)
    put(ws, "B6", "=EDATE(B5,2)+14", border=True, fmt="yyyy/m/d")
    dv = DataValidation(type="list", formula1='"12,2,4,6,8,10"', allow_blank=False, showErrorMessage=True, errorTitle="月を選んでください", error="報告の期間は 12・2・4・6・8・10 月から始まります。")
    dv.add("B4")
    ws.add_data_validation(dv)
    dv = DataValidation(type="whole", operator="between", formula1="2018", formula2="2099", allow_blank=False, showErrorMessage=True, errorTitle="年を入れてください", error="西暦4桁で入れてください（例 2027）。")
    dv.add("B3")
    ws.add_data_validation(dv)

    # 名簿に直すところが残っているとき・数えていない行があるときは、少ない数字を写さないように知らせる
    todo = f'SUMPRODUCT(({ref("P")}<>"")*(LEFT({ref("P")},2)<>"OK"))'
    # 見出しの行から見る（いちばん上に行を足しても範囲に入るように）
    wide = lambda c: f"名簿!${c}${FIRST - 1}:${c}${LAST}"
    lost = f'SUMPRODUCT(((({wide("C")}<>"")+({wide("E")}<>"")+({wide("I")}<>"")+({wide("J")}<>""))>0)*({wide("P")}=""))'
    people = f'SUMPRODUCT(--({ref("C")}<>""))'
    stop = "直すまで、下の数字は写さないでください"
    status = [
        ("ISNA(MATCH($B$4,{2,4,6,8,10,12},0))", f'"期間の始まりの月が違います（12・2・4・6・8・10 のどれか）。{stop}。"'),
        ("NOT(ISNUMBER($B$3))", f'"期間の始まりの年を数字で入れてください。{stop}。"'),
        (f"COUNTA(名簿!$A${LAST + 1}:$N${LAST + 1500})>0", f'"名簿の{LAST + 1}行目から下は数えていません。{stop}（報告の期間の始まりから、新しいファイルに分けます）。"'),
        (f"{lost}>0", f'"名簿に、数式が消えていて数えられない行が "&{lost}&" 行あります。その人を空いた行に書き直してください。{stop}。"'),
        (f"{todo}>0", f'"名簿に直すところが "&{todo}&" 行あります。{stop}。"'),
        ("ISERROR($B$11+$B$12+$B$13)", f'"計算できない行があります。{stop}。"'),
        (f'COUNTIF({ref("P")},"OK*")=0', '"名簿がまだ空です。"'),
        ("$B$12=0", '"この期間に泊まった人が、名簿にいません。上の年と月が合っているか確かめてください。"'),
    ]
    put(ws, "A8", "=IFERROR(" + "".join(f"IF({cond},{text}," for cond, text in status) + '"名簿の書きもれは見つかりませんでした。"' + ")" * len(status)
        + f',"名簿の数式がこわれています。{stop}。新しいファイルに写し直してください。")', bold=True)
    put(ws, "A7", f'=IFERROR("名簿に書いた "&{people}&" 人のうち、この期間に数えたのは "&$B$12&" 人です。","")', size=9)
    note = f'SUMPRODUCT((LEFT({ref("P")},2)="OK")*ISNUMBER(SEARCH("確かめて",{ref("P")})))'
    put(ws, "A9", f'=IFERROR(IF({note}>0,"名簿に、確かめてほしい行が "&{note}&" 行あります（色のついた行）。",""),"")', size=9)
    ws.conditional_formatting.add("A8:C8", FormulaRule(formula=[f'ISNUMBER(SEARCH("直すまで",$A$8))'], fill=fill(WARN)))

    put(ws, "A10", "項目", bold=True, bg=HEAD, border=True)
    put(ws, "B10", "数字", bold=True, bg=HEAD, border=True)
    put(ws, "C10", "数え方", bold=True, bg=HEAD, border=True)
    items = [
        ("宿泊日数", '=COUNTIF(F4:F65,">0")', '0"日"', "だれかが泊まった夜の数（同じ夜に2組でも1日）。正午より前のチェックイン・正午を過ぎたチェックアウトがあると、1日増えることがあります"),
        ("宿泊者数", "=SUM(B17:B38)", '0"人"', "期間中に泊まった人の数。期間をまたいだ人は、もう一方の期間でも1人"),
        ("延べ宿泊者数", "=SUM(F4:F65)", '0"人"', "夜ごとの宿泊者数を足した数"),
    ]
    for r, (name, formula, fmt, how) in enumerate(items, start=11):
        put(ws, f"A{r}", name, bold=True, border=True)
        put(ws, f"B{r}", formula, size=13, bold=True, color=ACCENT, border=True, fmt=fmt)
        put(ws, f"C{r}", how, size=9, border=True, wrap=True)
        ws.row_dimensions[r].height = 42 if r == 11 else 30
    put(ws, "A14", "宿泊が1件もない期間も、0日・0人で報告します。", size=9, color="6B7C8A")

    put(ws, "A16", "国籍別の人数", bold=True, bg=HEAD, border=True)
    put(ws, "B16", "人数", bold=True, bg=HEAD, border=True)
    for r, n in enumerate(NATIONS, start=17):
        put(ws, f"A{r}", n, border=True)
        put(ws, f"B{r}", f'=COUNTIFS({ref("Q")},A{r},{ref("I")},"<"&EDATE($B$5,2),{ref("J")},">="&($B$5+1))', border=True, fmt='0"人"')
    put(ws, "C17", "日本に住所のある外国人も、ここに入ります", size=9, color="6B7C8A")
    put(ws, "C38", "上に無い国。報告の画面に従って入れます", size=9, color="6B7C8A")

    # 国籍の書き方 → 報告の区分（名簿の「国籍の区分」が見る）
    put(ws, "H16", "国籍の書き方", bold=True, bg=HEAD, border=True)
    put(ws, "I16", "報告の区分", bold=True, bg=HEAD, border=True)
    for r, (name, group) in enumerate([*((n, n) for n in NATIONS), *ALIAS.items()], start=17):
        put(ws, f"H{r}", name, border=True)
        put(ws, f"I{r}", group, border=True)
    ws.column_dimensions["H"].width = ws.column_dimensions["I"].width = 16
    ws.print_area = "A1:F65"
    protect(ws, ["B3", "B4"])

    put(ws, "E3", "夜の日付", bold=True, bg=HEAD, border=True)
    put(ws, "F3", "泊まった人", bold=True, bg=HEAD, border=True)
    for i in range(62):
        r = 4 + i
        put(ws, f"E{r}", f'=IF($B$5+{i}<EDATE($B$5,2),$B$5+{i},"")', border=True, fmt="yyyy/m/d")
        put(ws, f"F{r}", f'=IF(E{r}="",0,COUNTIFS({ref("Q")},"?*",{ref("I")},"<"&(E{r}+1),{ref("J")},">="&(E{r}+1)))', border=True, fmt='0"人";;""')
    fit_page(ws)


# 記入例（架空）。check.py はこの行を名簿に入れて数字を確かめる
SAMPLE = [
    ("A-101", "代表", "Emily Brown", "なし", "Sydney, Australia", "会社員", "オーストラリア", "PA1234567", "2027-02-10", "2027-02-13", "メール", "ビデオ通話", "済", "2027-02-10"),
    ("A-101", "同行", "Jack Brown", "なし", "Sydney, Australia", "教員", "オーストラリア", "PA7654321", "2027-02-10", "2027-02-13", "", "ビデオ通話", "済", "2027-02-10"),
    ("A-102", "代表", "山田 花子", "あり", "大阪府大阪市…", "自営業", "", "", "2027-02-14", "2027-02-15", "電話", "対面", "対象外", "2027-02-14"),
    ("A-103", "代表", "Nguyen Van An", "あり", "東京都新宿区…", "会社員", "", "", "2027-02-16", "2027-02-18", "電話", "対面", "対象外", "2027-02-16"),
]


def example(wb):
    ws = wb.create_sheet("記入例")
    ws.sheet_view.showGridLines = False
    put(ws, "A1", "記入例（名前・番号は架空）", size=14, bold=True, color=ACCENT)
    for i, (name, width, _) in enumerate(COLUMNS[:14]):
        col = chr(65 + i)
        ws.column_dimensions[col].width = width
        put(ws, f"{col}2", name, bold=True, bg=HEAD, border=True, center=True, wrap=True)
        for r, row in enumerate(SAMPLE, start=3):
            is_date = i in (8, 9, 13)
            put(ws, f"{col}{r}", date.fromisoformat(row[i]) if is_date else row[i] or None, border=True, fmt="yyyy/m/d" if is_date else None)
    notes = [
        "・この4人を名簿に書き、期間を2027年2月・3月にすると：宿泊日数 6日、宿泊者数 4人、延べ宿泊者数 9人、国籍別はオーストラリア 2人・日本 2人。",
        "・A-103 は日本に住んでいる外国人なので、住所を書き、国籍・旅券番号は書きません（報告では「日本」に入ります）。",
        "・国籍に無い国は、国の名前をそのまま書きます（報告では「その他」に入ります）。",
    ]
    for r, t in enumerate(notes, start=3 + len(SAMPLE) + 1):
        put(ws, f"A{r}", t)
    fit_page(ws, "landscape")


def build(out, place="site"):
    wb = Workbook()
    intro(wb.active, SERVICE_URL[place])
    register(wb)
    report(wb)
    example(wb)
    wb.properties.creator = BRAND
    wb.properties.title = "民泊の宿泊者名簿（定期報告の数字つき）"
    wb.save(out)


if __name__ == "__main__":
    build(*sys.argv[1:3])
