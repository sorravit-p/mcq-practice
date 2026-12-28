# คลังข้อสอบตัวอย่าง: ข้อเดียวกับ sample-calculus-long-th.py และเพิ่มข้อมูลที่คลังต้องมี ระดับความยากเป็นค่าประมาณ
import copy, runpy
from pathlib import Path

E, M, H = "easy", "moderate", "hard"
EXTRA = [("lim-graph-01", E, 1), ("lim-infinity-01", H, 2.5), ("cont-piecewise-01", E, 2), ("cont-ivt-01", M, 2),
         ("der-tangent-01", E, 1.5), ("der-implicit-01", M, 3), ("der-graph-01", M, 2), ("app-speed-01", H, 2.5),
         ("app-ladder-01", M, 3.5), ("der-log-01", E, 1.5), ("app-maximum-01", M, 3), ("app-inflection-01", H, 2),
         ("app-fence-01", M, 3), ("app-lhopital-01", M, 2.5), ("int-graph-01", M, 2.5), ("int-riemann-01", M, 2),
         ("int-substitution-01", M, 2.5), ("int-average-01", E, 2), ("int-area-01", M, 2.5), ("int-meaning-01", E, 1.5)]

PAPER = copy.deepcopy(runpy.run_path(str(Path(__file__).parent / "sample-calculus-long-th.py"))["PAPER"])
del PAPER["minutes"]
PAPER.update(title="คลังข้อสอบแคลคูลัส 1 (ตัวอย่าง)", bank=True, header=PAPER["header"][1:],
             topics=["ลิมิตและความต่อเนื่อง", "อนุพันธ์", "การประยุกต์อนุพันธ์", "ปริพันธ์"])
for item, (name, difficulty, minutes) in zip(PAPER["items"], EXTRA, strict=True):
    item.update(id=name, difficulty=difficulty, minutes=minutes)
