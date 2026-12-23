"""Run after changing data/math-*.json: updates the revision in math.html, so open tabs know to reload."""
import hashlib,re,glob
s=open("math.html").read()
h=hashlib.sha1(b"".join(open(f,"rb").read() for f in sorted(glob.glob("data/math-*.json")))).hexdigest()[:20]
open("math.html","w").write(re.sub(r'("revision":")[0-9a-f]+',lambda m:m.group(1)+h,s))
