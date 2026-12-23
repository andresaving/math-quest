"""Soren Days 12-15. Every answer is computed, so a typo can't make a wrong key. Run from the repo root."""
import json,random
R=random.Random(1222)
B=lambda n:{"t":"blocks","n":n}
TW=lambda n:f"{n} tower"+("" if n==1 else "s")
def pool(make,args,first,k=10):
    seen={first};out=[]
    args=list(args);R.shuffle(args)
    for a in args:
        if a in seen:continue
        seen.add(a);x=make(*a);out.append(x)
        if len(out)==k:break
    return out
def Q(make,first,args,hint=True):
    x=make(*first);alts=pool(make,args,tuple(first))
    if not hint:
        for y in [x]+alts:y.pop("hint",None)
    x["alt"]=alts;return x
def count(n):
    return {"q":"Count the towers by tens, then count on the loose bricks. How many bricks?","a":str(n),"show":"? 🧱","pic":B(n),
            "sol":f"{TW(n//10)} and {n%10} loose is {n}.","hint":"Count the towers by tens. Then don't forget the loose bricks!"}
def loose(n,k):
    return {"q":f"What is {n} plus {k}?","a":str(n+k),"show":f"{n} + {k} = ?","pic":B(n),
            "sol":f"{k} means {k} loose. {n%10} + {k} = {n%10+k} loose. The towers stay. {n} + {k} = {n+k}.",
            "hint":f"{k} is loose bricks, not towers. Count on {k} more from {n}."}
def tow(n,t):
    k=t*10
    return {"q":f"What is {n} plus {k}?","a":str(n+k),"show":f"{n} + {k} = ?","pic":B(n),
            "sol":f"{k} is {TW(t)}. {n//10} + {t} = {n//10+t} towers. The loose bricks stay. {n} + {k} = {n+k}.",
            "hint":f"{k} is {TW(t)}. Count on by tens from {n}."}
def both(n,m):
    a,b,c,d=n//10,n%10,m//10,m%10
    return {"q":f"What is {n} plus {m}?","a":str(n+m),"show":f"{n} + {m} = ?","pic":B(n),
            "sol":f"Towers: {a} + {c} = {a+c}. Loose: {b} + {d} = {b+d}. {TW(a+c)} and {b+d} loose is {n+m}.",
            "hint":f"{m} is {TW(c)} and {d} loose. Add the towers first, then the loose bricks."}
def awayL(n,k):
    return {"q":f"What is {n} take away {k}?","a":str(n-k),"show":f"{n} - {k} = ?","pic":B(n),
            "sol":f"Take {k} loose bricks. {n%10} - {k} = {n%10-k} loose. The towers stay. {n} - {k} = {n-k}.",
            "hint":f"{k} is loose bricks. Cover {k} loose bricks and count what is left."}
def awayT(n,t):
    k=t*10
    return {"q":f"What is {n} take away {k}?","a":str(n-k),"show":f"{n} - {k} = ?","pic":B(n),
            "sol":f"{k} is {TW(t)}. {n//10} - {t} = {n//10-t}. The loose bricks stay. {n} - {k} = {n-k}.",
            "hint":f"{k} is {TW(t)}. Cover {TW(t)} and count what is left."}
def ten(a):
    return {"q":f"{a} and how many more make 10?","a":str(10-a),"show":f"{a} + ? = 10","pic":{"t":"dots","n":a,"e":"🍪"},
            "sol":f"{a} + {10-a} = 10.","hint":"Count the empty spaces in the ten frame."}
A_count=[(n,) for n in range(21,99) if n%10]
A_loose=[(n,k) for n in range(12,97) for k in range(2,8) if n%10 and n%10+k<=9]
A_tow=[(n,t) for n in range(12,80) for t in range(1,6) if n%10 and n//10+t<=9 and n//10!=t]
A_both=[(n,m) for n in range(12,80) for m in range(11,50) if n%10 and m%10 and n%10+m%10<=9 and n//10+m//10<=9 and n!=m]
A_awl=[(n,k) for n in range(23,99) for k in range(2,8) if n%10>k]
A_awt=[(n,t) for n in range(32,99) for t in range(1,6) if n%10 and n//10>t]
A_ten=[(a,) for a in range(1,10)]
def story(t,make,args,first):
    def m(*a):
        q=make(*a);return {"story":t(*a),"a":q["a"],"twoStep":False,"solution":q["sol"],"pic":q["pic"],"show":q["show"]}
    x=m(*first);x["alt"]=pool(m,args,tuple(first));return x
def ex(q,steps):return {"problem":q["q"],"show":q["show"].replace(" = ?",""),"pic":q["pic"],"steps":[{"say":a,"show":b} for a,b in steps],"answer":q["a"]}
def day(n,title,goal,note,warm,script,steps,examples,guided,practice,words,exit):
    nh=lambda L:[Q(m,f,a,hint=False) for m,f,a in L]
    return {"student":"Soren","day":n,"rev":1,"cv":2,"title":title,"icon":"🧱","minutes":10,"goal":goal,
      "warmup":[Q(m,f,a) for m,f,a in warm],"explain":{"script":script,"steps":[{"say":a,"show":b,"pic":B(p) if p else None} for a,b,p in steps]},
      "examples":examples,"memoryTricks":[],"guided":[Q(m,f,a) for m,f,a in guided],"practice":nh(practice),
      "wordProblems":words,"exitTicket":nh(exit),"parentNote":note}
C,L,T,D=(lambda n:(count,(n,),A_count)),(lambda n,k:(loose,(n,k),A_loose)),(lambda n,t:(tow,(n,t),A_tow)),(lambda n,m:(both,(n,m),A_both))
W,V,N=(lambda n,k:(awayL,(n,k),A_awl)),(lambda n,t:(awayT,(n,t),A_awt)),(lambda a:(ten,(a,),A_ten))
days={
12:day(12,"Add Whole Towers","Add whole towers to a number: 23 + 20 = 43. The loose bricks stay; only the towers change.",
 "Soren finished Day 11 on paper Dec 22. On the iPad he had answered 23 + 4 with 33: he added a tower instead of loose bricks. Day 12 adds whole towers, and mixes in loose-brick questions so he has to look at which kind it is. Passing is 13 of 16; a miss repeats this same day with new numbers.",
 [C(36),L(42,3),N(6)],
 "Today we add whole towers. The loose bricks stay. Only the towers change.",
 [("Twenty-three: two towers and three loose bricks.","23",23),("Twenty is two towers. Two towers and two towers make four towers.","2 + 2 = 4",43),
  ("The three loose bricks stay. Four towers and three loose: forty-three.","23 + 20 = 43",43),("Look first! Twenty is towers. Two is loose bricks. They are not the same.","20 or 2",None)],
 [ex(tow(35,1),[("Ten is one tower. Three towers and one more make 4.","3 + 1 = 4"),("Four towers, and 5 loose stay: forty-five.","35 + 10 = 45")]),
  ex(tow(41,3),[("Thirty is three towers. Four and three make 7 towers.","4 + 3 = 7"),("Seven towers, and 1 loose stays: seventy-one.","41 + 30 = 71")])],
 [T(23,1),T(34,2),L(34,2),T(52,3)],
 [T(16,2),T(45,3),L(45,3),T(27,4),C(58),T(61,2)],
 [story(lambda n,t:f"Soren has {n} blocks. Dad gives him {TW(t)} of 10. How many blocks now?",tow,A_tow,(24,3)),
  story(lambda n,k:f"Soren has {n} cars. He finds {k} more under the couch. How many cars now?",loose,A_loose,(53,4))],
 [T(32,4),L(63,5),T(18,1),C(74)]),
13:day(13,"Towers and Bricks Together","Add two numbers: towers with towers, loose with loose. 23 + 14 = 37.",
 "Day 13 puts Days 11 and 12 together: towers first, then loose bricks. No regrouping yet; the loose bricks never go past 9. Passing is 13 of 16.",
 [L(25,3),T(25,3),C(47)],
 "Now we add towers and loose bricks together. Towers go with towers. Loose goes with loose.",
 [("Twenty-three plus fourteen. Fourteen is one tower and four loose.","23 + 14",23),("Towers first. Two towers and one tower make three towers.","2 + 1 = 3",33),
  ("Now the loose bricks. Three and four make seven.","3 + 4 = 7",37),("Three towers and seven loose: thirty-seven.","23 + 14 = 37",37)],
 [ex(both(31,25),[("Towers: 3 and 2 make 5.","3 + 2 = 5"),("Loose: 1 and 5 make 6.","1 + 5 = 6"),("Five towers and six loose: fifty-six.","31 + 25 = 56")]),
  ex(both(42,13),[("Towers: 4 and 1 make 5.","4 + 1 = 5"),("Loose: 2 and 3 make 5.","2 + 3 = 5"),("Five towers and five loose: fifty-five.","42 + 13 = 55")])],
 [D(21,13),D(32,24),T(44,2),D(53,15)],
 [D(12,16),D(24,31),L(61,6),D(45,22),D(33,33),D(62,17)],
 [story(lambda n,m:f"Ada has {n} beads. Cady has {m} beads. How many beads together?",both,A_both,(34,25)),
  story(lambda n,m:f"Soren reads {n} pages, then {m} more pages. How many pages?",both,A_both,(21,17))],
 [D(26,12),D(41,38),T(37,5),C(83)]),
14:day(14,"Take Some Away","Take away loose bricks or whole towers: 47 - 3 = 44 and 47 - 20 = 27.",
 "Day 14 turns adding around: take away loose bricks, or take away whole towers. Watch that he takes the right kind. Passing is 13 of 16.",
 [D(32,15),C(65),N(3)],
 "Today we take away. Look first: are we taking loose bricks, or whole towers?",
 [("Forty-seven: four towers and seven loose.","47",47),("Take away three loose. Seven take away three is four. The towers stay.","47 - 3 = 44",44),
  ("Go back to forty-seven: four towers and seven loose.","47",47),("Twenty is two towers. Four towers take away two towers is two towers.","4 - 2 = 2",27),("Two towers are left, and seven loose stay: twenty-seven.","47 - 20 = 27",27)],
 [ex(awayL(58,5),[("Take 5 loose. 8 take away 5 is 3.","8 - 5 = 3"),("Five towers and three loose: fifty-three.","58 - 5 = 53")]),
  ex(awayT(64,3),[("Thirty is three towers. 6 take away 3 is 3.","6 - 3 = 3"),("Three towers and four loose: thirty-four.","64 - 30 = 34")])],
 [W(36,4),V(36,2),W(49,6),V(72,1)],
 [W(28,5),V(55,3),W(67,4),V(81,5),D(23,43),V(94,2)],
 [story(lambda n,k:f"Soren has {n} grapes. He eats {k}. How many are left?",awayL,A_awl,(38,6)),
  story(lambda n,t:f"There are {n} chairs. Dad puts away {t*10}. How many chairs are left?",awayT,A_awt,(75,4))],
 [W(79,3),V(63,2),D(51,26),V(48,1)]),
15:day(15,"Checkpoint: Towers and Bricks","Show Days 11 to 14: add and take away loose bricks and whole towers.",
 "Checkpoint for Days 11 to 14. No new idea. If he misses mostly one kind, that is the day to do again.",
 [C(92),N(8),L(71,4)],
 "Today you show what you know. Look first: towers, loose bricks, or both?",
 [("Three is loose bricks. Thirty is towers.","3 or 30",None),("Towers go with towers. Loose goes with loose.","25 + 13 = 38",38)],
 [ex(both(43,26),[("Towers: 4 and 2 make 6.","4 + 2 = 6"),("Loose: 3 and 6 make 9.","3 + 6 = 9"),("Six towers and nine loose: sixty-nine.","43 + 26 = 69")])],
 [L(33,5),T(33,5),D(33,55),W(86,2)],
 [T(29,6),D(14,52),V(77,3),L(82,7),W(95,3),D(35,24)],
 [story(lambda n,m:f"Agatha picks {n} flowers. Ada picks {m}. How many flowers?",both,A_both,(42,27)),
  story(lambda n,t:f"The shop has {n} apples. It sells {t*10}. How many are left?",awayT,A_awt,(68,4))],
 [D(36,41),L(54,3),V(89,5),T(12,7)]),
}
# checks: every displayed sum is true, 16 graded questions, no repeats inside a day, nothing carries
import re
for n,d in days.items():
    main=[*d["warmup"],*d["guided"],*d["practice"],*d["wordProblems"],*d["exitTicket"]]
    assert len(main)-3==16,(n,len(main))
    k=[x["show"]+str(x["pic"]) for x in main];assert len(set(k))==len(k),(n,[x for x in k if k.count(x)>1])
    for x in main:
        assert len(x["alt"])>=5
        for y in [x]+x["alt"]:
            m=re.match(r"(\d+) ([+-]) (\d+|\?) = (\?|10)$",y["show"])
            if m and m[3]!="?":assert eval(m[1]+m[2]+m[3])==int(y["a"]),y
            assert 0<int(y["a"])<100
    for s in [*d["explain"]["steps"],*[t for e in d["examples"] for t in e["steps"]]]:
        m=re.match(r"(\d+) ([+-]) (\d+) = (\d+)$",s["show"])
        if m:assert eval(m[1]+m[2]+m[3])==int(m[4]),s
f="data/math-soren.json";raw=open(f).read();j=json.loads(raw)
j["days"].update({str(n):d for n,d in days.items()})
w=j["roadmap"]["weeks"][-1];w["dates"]="Dec 17 - Dec 29";w["goal"]="Days 11-15, ending in a checkpoint.";w["checkpoint"]="Day 15"
w["days"]=[w["days"][0]]+[f"Day {n}: {d['title']}. {d['goal']}" for n,d in days.items()]
json.dump(j,open(f,"w"),ensure_ascii=not any(ord(c)>127 for c in raw),separators=(",",":") if '": ' not in raw[:300] else None)
print({n:d["title"] for n,d in days.items()})
