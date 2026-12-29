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

# ข้อท้าทาย: "challenge: ..." ใน needs_taught เป็นบันทึกของผู้สอน ไม่ถูกคัดลอกไปยังหน้าเว็บ
PAPER["items"] += [
 {"id": "int-symmetry-01", "topic": "ปริพันธ์", "difficulty": H, "minutes": 4, "key": 2, "needs_taught": "challenge: ใช้สมมาตรของช่วง",
  "stem": r"ให้ $f$ เป็นฟังก์ชันต่อเนื่องบน $[0,2]$ ที่มีสมบัติ $f(x)+f(2-x)=6$ ทุก $x$ ใน $[0,2]$ แล้ว $\displaystyle\int_0^2f(x)\,dx$ มีค่าเท่าใด",
  "hint": r"ลองเปลี่ยนตัวแปรในปริพันธ์ด้วย $u=2-x$ แล้วเทียบกับปริพันธ์เดิม",
  "options": [r"$3$", r"$6$", r"$12$", "หาค่าไม่ได้ เพราะไม่ทราบสูตรของ $f$"],
  "feedback": [r"คุณอาจหาค่าของ $f(1)$ ลองดูว่าโจทย์ถามค่าของฟังก์ชันหรือปริพันธ์ตลอดช่วง",
               r"คุณเห็นหรือไม่ว่าทำไมปริพันธ์ของ $f(x)$ และของ $f(2-x)$ บนช่วงนี้จึงเท่ากัน",
               r"ค่านี้เป็นปริพันธ์ของ $f(x)+f(2-x)$ ทั้งสองพจน์ ลองดูว่าแต่ละพจน์มีส่วนเท่าใด",
               r"จริงที่หาสูตรของ $f$ ไม่ได้ แต่ลองหาปริพันธ์ของทั้งสองข้างของสมการที่โจทย์ให้"],
  "solution": r"ให้ $I=\int_0^2f(x)\,dx$ แทน $u=2-x$ จะได้ $\int_0^2f(2-x)\,dx=I$ ด้วย ดังนั้น $2I=\int_0^2 6\,dx=12$ และ $I=6$"},
 {"id": "der-factors-01", "topic": "อนุพันธ์", "difficulty": H, "minutes": 3, "key": 1, "needs_taught": "challenge: เลือกพจน์ที่ไม่เป็นศูนย์แทนการกระจาย",
  "stem": r"ให้ $f(x)=(x-1)(x-2)(x-3)(x-4)(x-5)$ แล้ว $f'(3)$ มีค่าเท่าใด",
  "hint": r"เมื่อใช้กฎผลคูณ จะได้ผลบวกของห้าพจน์ พจน์ใดบ้างที่เป็น $0$ เมื่อ $x=3$",
  "options": [r"$4$", r"$0$", r"$-4$", r"$1$"],
  "feedback": [r"คุณเห็นหรือไม่ว่าทำไมจึงเหลือเพียงพจน์เดียว โดยไม่ต้องกระจายวงเล็บ",
               r"ค่านี้คือ $f(3)$ ลองดูว่าในอนุพันธ์มีพจน์ที่ไม่มีวงเล็บ $(x-3)$ เหลืออยู่หรือไม่",
               r"ลองนับอีกครั้งว่ามีตัวประกอบที่เป็นจำนวนลบกี่ตัว",
               r"คุณอาจคูณอนุพันธ์ของแต่ละวงเล็บเข้าด้วยกัน ลองทบทวนกฎผลคูณ"],
  "solution": r"พจน์อื่นมีตัวประกอบ $(x-3)$ จึงเป็น $0$ เหลือ $f'(3)=(3-1)(3-2)(3-4)(3-5)=(2)(1)(-1)(-2)=4$"}]
