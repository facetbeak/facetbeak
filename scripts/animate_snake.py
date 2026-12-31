import re, sys, pathlib, html
for name in sys.argv[1:]:
 p=pathlib.Path(name); s=p.read_text(); s=re.sub(r'^.*?(?=<svg\b)', '', s, flags=re.S)
 m=re.search(r'viewBox="([^"]+)"',s)
 if not m: raise ValueError('Missing viewBox')
 x,y,w,h=map(float,m.group(1).split()); W=880; H=h*W/w; top=42
 cmd='./snake --contributions'; prefix='facetbeak@earth:~$ '; start=4.7; step=.075; end=start+len(cmd)*step+.2
 # Keep the source animation intact; delay its animation clock with CSS on its descendants.
 s=re.sub(r'<svg\b[^>]*>',f'<svg x="0" y="{top}" width="{W}" height="{H}" viewBox="{x} {y} {w} {h}">',s,count=1)
 chars=''.join(f'<text x="{12+(len(prefix)+i)*10.2:.2f}" y="26" opacity="0">{html.escape(c)}<set attributeName="opacity" to="1" begin="{start+i*step:.3f}s" fill="freeze"/></text>' for i,c in enumerate(cmd))
 cursor=f'<rect x="{12+len(prefix)*10.2}" y="11" width="9" height="18" fill="#81e7bd" opacity="0"><set attributeName="opacity" to="1" begin="4.5s"/><animate attributeName="x" from="{12+len(prefix)*10.2}" to="{12+(len(prefix)+len(cmd))*10.2}" begin="{start}s" dur="{len(cmd)*step}s" calcMode="discrete" fill="freeze"/><set attributeName="opacity" to="0" begin="{end}s" fill="freeze"/></rect>'
 p.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H+top}" viewBox="0 0 {W} {H+top}"><style>.snake-output * {{animation-delay:{end}s !important}}</style><rect width="880" height="42" fill="#0c1117" rx="7"/><g font-family="monospace" font-size="17" fill="#e2e9f1"><text x="12" y="26" opacity="0">{prefix}<set attributeName="opacity" to="1" begin="4.5s" fill="freeze"/></text>{chars}{cursor}</g><g class="snake-output" opacity="0"><set attributeName="opacity" to="1" begin="{end}s" fill="freeze"/>{s}</g></svg>')
