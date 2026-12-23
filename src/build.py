# Gabungkan semua gambar + kod jadi satu fail HTML
import base64,json,glob,os
d=os.path.dirname(os.path.abspath(__file__))
img={os.path.basename(f).split('.')[0]:'data:image/%s;base64,'%('webp' if f.endswith('webp') else 'jpeg')+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(d+'/img/*'))}
t=open(d+'/index.html').read().replace('/*IMG*/','const IMG='+json.dumps(img)).replace('/*APP*/',open(d+'/app.js').read())
open(d+'/../index.html','w').write(t);print(len(t))
