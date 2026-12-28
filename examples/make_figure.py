"""Draws derivative-graph.svg from the formula, so that the curve is exact."""
from pathlib import Path
X = lambda x: 60 + 90 * x
Y = lambda y: 130 - 26 * y
f = lambda x: (x - 1) ** 2 * (x - 3)
pts = " ".join(f"{X(k/50):.1f},{Y(f(k/50)):.1f}" for k in range(-1, 180))
ticks = "".join(f'<path d="M{X(k)} 126v8"/><text x="{X(k)-5}" y="152">{k}</text>' for k in (1, 2, 3))
Path(__file__).with_name("derivative-graph.svg").write_text(
 f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 240" width="420" height="240"><rect width="420" height="240" fill="#fff"/>'
 f'<g fill="none" stroke="#171a24" stroke-width="1.5"><path d="M20 130H405M60 225V12"/><g>{ticks.replace("<text", "<text stroke=\"none\" fill=\"#171a24\" font-family=\"serif\" font-size=\"16\"")}</g>'
 f'<polyline points="{pts}" stroke="#2743b8" stroke-width="3"/></g><g font-family="serif" font-size="17" font-style="italic" fill="#171a24"><text x="396" y="122">x</text><text x="68" y="24">y</text></g></svg>\n')
