# -*- coding: utf-8 -*-
import json, sys, os, shutil
unit=int(sys.argv[1]); title=sys.argv[2]; audp=sys.argv[3]; labels=sys.argv[4].split('|')
aud=json.load(open(audp))
assert len(aud)==len(labels), (len(aud),len(labels))
shutil.copy('/downloads/geovid/unit%d_slides.mp4'%unit, 'video/unit%d.mp4'%unit)
t=0.0; ch=[]
for (p,d),lab in zip(aud,labels):
    ch.append({"t":round(t,2),"label":lab}); t+=d
def ar(n): return str(n).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))
mm=int(t//60); ss=int(round(t%60))
lens=ar(mm)+':'+(ar(ss) if ss>=10 else '٠'+ar(ss))
man='data/videos_manifest.json'
entries=json.load(open(man,encoding='utf-8'))
entries=[e for e in entries if e["unit"]!=unit]
entries.append({"id":unit,"unit":unit,"ar":title,"src":"video/unit%d.mp4"%unit,"len":lens,"chapters":ch})
entries.sort(key=lambda e:e["unit"])
json.dump(entries, open(man,'w',encoding='utf-8'), ensure_ascii=False, indent=1)
lines=["window.GEO = window.GEO || {};","window.GEO.videos = ["]
for i,e in enumerate(entries):
    lines.append(" {")
    lines.append("  id:%d, unit:%d,"%(e["id"],e["unit"]))
    lines.append("  ar:'%s',"%e["ar"])
    lines.append("  src:'%s',"%e["src"])
    lines.append("  len:'%s',"%e["len"])
    lines.append("  chapters:[")
    lines.append(",\n".join("   {t:%s,label:'%s'}"%(c["t"],c["label"]) for c in e["chapters"]))
    lines.append("  ]")
    lines.append(" }" + ("," if i<len(entries)-1 else ""))
lines.append("];")
open('data/videos.js','w',encoding='utf-8').write("\n".join(lines)+"\n")
print("unit",unit,"len",lens,"total_s",round(t,1),"units",[e["unit"] for e in entries])
