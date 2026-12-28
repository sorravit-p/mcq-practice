"""Draws the pictures of the sample quizzes from their formulas, so that every curve is exact.  python3 examples/make_figures.py"""
from pathlib import Path

INK, BLUE = "#171a24", "#2743b8"


class Fig:
    def __init__(self, x, y, unit=(60, 40), names=("x", "y"), xt=(), yt=()):
        self.x0, self.x1, self.y0, self.y1, (self.u, self.v) = *x, *y, unit
        self.w, self.h, self.out = int((x[1] - x[0]) * self.u) + 60, int((y[1] - y[0]) * self.v) + 60, []
        self.words = []   # drawn last, with a white edge, so that no curve crosses a label
        X, Y = self.X, self.Y
        self.line((x[0], 0), (x[1], 0), INK, 1.5); self.line((0, y[0]), (0, y[1]), INK, 1.5)
        self.out += [f'<path d="M{X(x[1])+9} {Y(0)}l-10 -4.5v9z" fill="{INK}"/>', f'<path d="M{X(0)} {Y(y[1])-9}l-4.5 10h9z" fill="{INK}"/>']
        self.text(x[1], 0, names[0], 2, -10, True); self.text(0, y[1], names[1], 10, 2, True)
        for t in xt:
            self.out.append(f'<path d="M{X(t)} {Y(0)-4}v8" stroke="{INK}"/>'); self.text(t, 0, t, 0, 20, anchor="middle")
        for t in yt:
            self.out.append(f'<path d="M{X(0)-4} {Y(t)}h8" stroke="{INK}"/>'); self.text(0, t, t, -9, 5, anchor="end")

    def X(self, x): return round(30 + (x - self.x0) * self.u, 1)
    def Y(self, y): return round(30 + (self.y1 - y) * self.v, 1)

    def text(self, x, y, s, dx=0, dy=0, italic=False, anchor="start"):
        s = str(s).replace("-", "\u2212")
        self.words.append(f'<text paint-order="stroke" stroke="#fff" stroke-width="4" x="{self.X(x)+dx}" y="{self.Y(y)+dy}" text-anchor="{anchor}"{" font-style=\"italic\"" if italic else ""}>{s}</text>')

    def line(self, a, b, color=BLUE, w=3, dash=""):
        self.out.append(f'<path d="M{self.X(a[0])} {self.Y(a[1])}L{self.X(b[0])} {self.Y(b[1])}" stroke="{color}" stroke-width="{w}"{f" stroke-dasharray=\"{dash}\"" if dash else ""}/>')

    def pts(self, f, a, b, n=160): return " ".join(f"{self.X(t)},{self.Y(f(t))}" for t in (a + (b - a) * k / n for k in range(n + 1)))
    def curve(self, f, a, b, color=BLUE): self.out.append(f'<polyline points="{self.pts(f, a, b)}" fill="none" stroke="{color}" stroke-width="3"/>')
    def fill(self, f, g, a, b): self.out.append(f'<polygon points="{self.pts(f, a, b)} {self.pts(g, b, a)}" fill="#c9d3ff"/>')
    def dot(self, x, y, full=True): self.out.append(f'<circle cx="{self.X(x)}" cy="{self.Y(y)}" r="5.5" fill="{BLUE if full else "#fff"}" stroke="{BLUE}" stroke-width="2.5"/>')
    def save(self, name): save(name, self.w, self.h, "".join(self.out + self.words))


def save(name, w, h, body):
    Path(__file__).with_name(name + ".svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="serif" font-size="17" fill="{INK}">'
        f'<rect width="{w}" height="{h}" fill="#fff"/>{body}</svg>\n', encoding="utf-8")


F = Fig((-.4, 3.8), (-3.4, 3.4), (90, 28), xt=(1, 2, 3)); F.curve(lambda x: (x - 1)**2 * (x - 3), 0, 3.65); F.save("derivative-graph")

F = Fig((-.6, 4.6), (-.5, 4.8), (75, 48), xt=(1, 2, 3, 4), yt=(1, 3, 4))
F.curve(lambda x: x / 2 + 2, -.5, 4.4); F.dot(2, 3, False); F.dot(2, 1); F.save("long-limit")

F = Fig((-.8, 4), (-1.4, 6), (80, 40), xt=(1, 2, 3), yt=(1, 3, 5))
F.line((-.1, -1.2), (3.4, 5.8), INK, 2, "7 5"); F.curve(lambda x: 1 + 2 * (x - 1) + (x - 1)**2 / 2, -.4, 2.7)
F.dot(1, 1); F.dot(3, 5); F.text(1, 1, "(1, 1)", 12, 14); F.text(3, 5, "(3, 5)", 12, 14); F.save("long-tangent")

cubic = lambda x: x**3 / 3 - x
F = Fig((-2.5, 2.5), (-1.6, 1.8), (62, 52), xt=(-2, -1, 1, 2)); F.curve(cubic, -2.25, 2.25); F.save("long-f")
for n, f, a in (("a", lambda x: x * x - 1, 1.75), ("b", lambda x: 1 - x * x, 1.75), ("c", lambda x: (x * x - 3) / 2, 2.3), ("d", cubic, 2.25)):
    F = Fig((-2.5, 2.5), (-2.1, 2.1), (48, 32), xt=(-2, -1, 1, 2)); F.curve(f, -a, a); F.save("long-df-" + n)

F = Fig((0, 6.6), (-2.4, 3), (58, 42), ("t", "v"), (1, 2, 3, 4, 5, 6)); F.curve(lambda t: (t - 1) * (t - 5) / 2, 0, 6); F.save("long-velocity")

F = Fig((0, 6.6), (-2.6, 4.6), (58, 36), xt=(1, 2, 3, 4, 5, 6), yt=(-2, 2, 4))
F.line((0, 0), (2, 4)); F.line((2, 4), (4, 0)); F.line((4, 0), (6, -2)); F.save("long-signed-area")

F = Fig((0, 4.7), (0, 4.6), (75, 44), xt=(1, 2, 3, 4)); F.curve(lambda x: 4 - x * x / 5, 0, 4); F.save("long-decreasing")

F = Fig((-.4, 4.6), (-.6, 4.6), (75, 46))
F.fill(lambda x: 4 * x - x * x, lambda x: x, 0, 3); F.curve(lambda x: 4 * x - x * x, -.12, 4.12); F.line((-.4, -.4), (4.3, 4.3), INK, 2.5)
F.text(4.3, 4.3, "y = x", -52, -8, True); F.text(3.4, 2.04, "y = 4x − x²", 10, 0, True); F.save("long-region")

save("long-ladder", 330, 260, f'<g stroke="{INK}" stroke-width="2.5" fill="none"><path d="M60 20V220H310"/><path d="M60 204h16v16" stroke-width="1.5"/></g>'
     f'<path d="M60 60L180 220" stroke="{BLUE}" stroke-width="6"/><text x="132" y="132">5 m</text><text x="112" y="244" font-style="italic">x</text><text x="38" y="146" font-style="italic">y</text>'
     f'<path d="M196 206h62" stroke="{INK}" stroke-width="2"/><path d="M268 206l-12 -5v10z"/><text x="198" y="196">2 m/s</text>')
waves = "".join(f'<path d="M10 {y}' + "q10 -8 20 0t20 0" * 9 + '" fill="none" stroke="#5b8def" stroke-width="2"/>' for y in (24, 42))
save("long-fence", 380, 230, f'{waves}<path d="M70 62V190H310V62" fill="#eef4e4" stroke="{INK}" stroke-width="4"/><text x="50" y="132" font-style="italic">x</text><text x="322" y="132" font-style="italic">x</text><text x="186" y="214" font-style="italic">y</text>')
