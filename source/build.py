"""Joins the source files into one index.html and updates the security headers. Run: python3 source/build.py"""
import base64,hashlib,json,pathlib,re
S=pathlib.Path(__file__).parent;R=S.parent;rd=lambda n:(S/n).read_text()
css=re.sub(r'url\(fonts/(\w+)\.woff2\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode((S/f'fonts/{m[1]}.woff2').read_bytes()).decode()+')',rd('style.css'))
js='\n'+rd('figure.js')+'\n'+rd('engine.js')+'\n'+rd('app.js')
assert '</script' not in js
h=rd('page.html').replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script src="figure.js"></script><script src="engine.js"></script><script src="app.js"></script>','<script>'+js+'</script>')
st=S/'static.json'
if st.exists():
    for i,x in json.loads(st.read_text()).items():h=re.sub(rf'(<div [^>]*id="{i}"[^>]*>)</div>',lambda m:m[1]+x+'</div>',h,count=1)
(R/'index.html').write_text(h)
k='sha256-'+base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()
for n in ('_headers','vercel.json'):
    p=R/n;p.write_text(re.sub(r"script-src [^;]*;",f"script-src 'self' '{k}';",re.sub(r"style-src [^;]*;( font-src [^;]*;)?","style-src 'self' 'unsafe-inline'; font-src 'self' data:;",p.read_text())))
