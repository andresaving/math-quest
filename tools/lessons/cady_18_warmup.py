"""Cady Day 18 warm-up: aims at her Dec 21 mix-up (same top number, she picked the bigger bottom)."""
import json
from fractions import Fraction as Fr
f="data/math-cady.json";raw=open(f).read();j=json.loads(raw);d=j["days"]["18"]
def cmp(t,b1,b2):
    big=min(b1,b2);assert Fr(t,big)==max(Fr(t,b1),Fr(t,b2))
    return {"q":f"Which is bigger: {t}/{b1} or {t}/{b2}?","a":f"{t}/{big}","show":f"{t}/{b1} or {t}/{b2}","pic":{"t":"pizza","op":"cmp","n":b1,"a":t,"m":b2,"b":t},
      "hint":f"Both have {t} slices. Which pizza has the bigger slices: the one cut into {min(b1,b2)} or the one cut into {max(b1,b2)}?",
      "sol":f"Both have {t} slices. Cut into fewer pieces, each slice is bigger. So {t}/{big} is bigger."}
def half(a,n):
    return {"q":f"Is {a}/{n} more or less than 1/2? Type more or less.","a":"more" if 2*a>n else "less","show":f"{a}/{n} and 1/2","pic":{"t":"pizza","op":"one","n":n,"a":a,"lab":1},
      "hint":f"Half of {n} slices is {n//2} slices.","sol":f"Half of {n} is {n//2}. {a} is {'more' if 2*a>n else 'less'} than {n//2}, so {a}/{n} is {'more' if 2*a>n else 'less'} than 1/2."}
a=cmp(2,3,5);a["alt"]=[cmp(2,6,4),cmp(3,4,8),cmp(4,10,5)]
b=cmp(3,8,4);b["alt"]=[cmp(5,6,8),cmp(3,5,10),cmp(2,8,3)]
c=half(3,8);c["alt"]=[half(5,6),half(2,6),half(7,10)]
d["warmup"]=[a,b,c,d["warmup"][0] if "[]" in d["warmup"][0]["q"] else d["warmup"][-1]]
d["parentNote"]="Day 18. The warm-up goes back to one mix-up from Monday: when the top numbers match, Cady picked the bigger bottom (2/5 over 2/3). Fewer cuts make bigger slices. Passing is 80%; the warm-up does not count toward it. Typed fractions use a slash, like 3/8. An equal fraction (6/16 for 3/8) counts as right."
json.dump(j,open(f,"w"),ensure_ascii=not any(ord(x)>127 for x in raw),separators=(",",":") if '": ' not in raw[:300] else None)
