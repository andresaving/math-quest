/* Ortiz Academy hub: pick a child -> that child's school -> subjects. Rewards ledger in oak.js. */
(function(){
'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const KIDS={cady:{name:'Cady',color:'#17b3a1',pre:0,age:'big'},ada:{name:'Ada',color:'#ff6b4a',pre:0,age:'mid'},soren:{name:'Soren',color:'#2f6fb3',pre:1,age:'small'},agatha:{name:'Agatha',color:'#c2477a',pre:1,age:'small'}};
const SCHOOL='Ortiz Academy of Knowledge', SCHOOL_MARK='OAK TREE';   // working name: rename here
const CFG_KEY='oakSchool.cfg';
let C;try{C=JSON.parse(localStorage.getItem(CFG_KEY))||{};}catch(e){C={};}
C.verse=C.verse||{ref:'Psalm 119:105',text:'Thy word is a lamp unto my feet, and a light unto my path.'};
C.kids=C.kids||{};if(C.grove&&C.grove.goal===300){C.grove.goal=3000;try{localStorage.setItem('oakSchool.cfg',JSON.stringify(C));}catch(e){}}C.grove=C.grove||{goal:3000,prize:'Friday ice cream night'};   // was 300, far too cheap (Andres 2026-12-24)
const saveC=()=>{try{localStorage.setItem(CFG_KEY,JSON.stringify(C));}catch(e){}};
const WSC_PLAN={cady:{base:107,from:'2026-12-21',per:0},ada:{base:53,from:'2026-12-21',per:5}}; // Cady knows all 107 (Andres 12/20): she reviews, she isn't taught new ones // Ada knew Q1-53 on 2026-12-20; +5 a week from the week of Dec 21
const monday=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const planN=(p,now=new Date())=>{const[y,m,d]=p.from.split('-').map(Number),days=Math.round((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(y,m-1,d))/864e5);return p.base+Math.max(0,Math.floor(days/7))*p.per;}; // calendar days, DST-safe
const KC=k=>{const c=C.kids[k]=C.kids[k]||{learned:k==='agatha'?1:k==='soren'?3:k==='ada'?6:10,reading:'',science:'',box:{}};if(!c.plan&&WSC_PLAN[k])c.plan=WSC_PLAN[k];if(c.plan)c.learned=planN(c.plan);c.learned=Math.max(1,Math.min(WSC.length,Math.round(+c.learned)||1));c.box=c.box||{};return c;};

/* Westminster Shorter Catechism (public domain), all 107 questions. Parent sets how many each child has learned. */
const WSC=[
['What is the chief end of man?','Man\'s chief end is to glorify God, and to enjoy him for ever.'],
['What rule hath God given to direct us how we may glorify and enjoy him?','The Word of God, which is contained in the Scriptures of the Old and New Testaments, is the only rule to direct us how we may glorify and enjoy him.'],
['What do the Scriptures principally teach?','The Scriptures principally teach what man is to believe concerning God, and what duty God requires of man.'],
['What is God?','God is a Spirit, infinite, eternal, and unchangeable, in his being, wisdom, power, holiness, justice, goodness, and truth.'],
['Are there more Gods than one?','There is but one only, the living and true God.'],
['How many persons are there in the Godhead?','There are three persons in the Godhead; the Father, the Son, and the Holy Ghost; and these three are one God, the same in substance, equal in power and glory.'],
['What are the decrees of God?','The decrees of God are his eternal purpose, according to the counsel of his will, whereby, for his own glory, he hath foreordained whatsoever comes to pass.'],
['How doth God execute his decrees?','God executeth his decrees in the works of creation and providence.'],
['What is the work of creation?','The work of creation is God\'s making all things of nothing, by the word of his power, in the space of six days, and all very good.'],
['How did God create man?','God created man male and female, after his own image, in knowledge, righteousness, and holiness, with dominion over the creatures.'],
['What are God\'s works of providence?','God\'s works of providence are his most holy, wise, and powerful preserving and governing all his creatures, and all their actions.'],
['What special act of providence did God exercise toward man in the estate wherein he was created?','When God had created man, he entered into a covenant of life with him, upon condition of perfect obedience; forbidding him to eat of the tree of the knowledge of good and evil, upon the pain of death.'],
['Did our first parents continue in the estate wherein they were created?','Our first parents, being left to the freedom of their own will, fell from the estate wherein they were created, by sinning against God.'],
['What is sin?','Sin is any want of conformity unto, or transgression of, the law of God.'],
['What was the sin whereby our first parents fell from the estate wherein they were created?','The sin whereby our first parents fell from the estate wherein they were created was their eating the forbidden fruit.'],
['Did all mankind fall in Adam\'s first transgression?','The covenant being made with Adam, not only for himself, but for his posterity; all mankind, descending from him by ordinary generation, sinned in him, and fell with him, in his first transgression.'],
['Into what estate did the fall bring mankind?','The fall brought mankind into an estate of sin and misery.'],
['Wherein consists the sinfulness of that estate whereinto man fell?','The sinfulness of that estate whereinto man fell consists in the guilt of Adam\'s first sin, the want of original righteousness, and the corruption of his whole nature, which is commonly called original sin; together with all actual transgressions which proceed from it.'],
['What is the misery of that estate whereinto man fell?','All mankind by their fall lost communion with God, are under his wrath and curse, and so made liable to all miseries in this life, to death itself, and to the pains of hell for ever.'],
['Did God leave all mankind to perish in the estate of sin and misery?','God having, out of his mere good pleasure, from all eternity, elected some to everlasting life, did enter into a covenant of grace, to deliver them out of the estate of sin and misery, and to bring them into an estate of salvation by a Redeemer.'],
["Who is the Redeemer of God's elect?", "The only Redeemer of God's elect is the Lord Jesus Christ, who, being the eternal Son of God, became man, and so was, and continueth to be, God and man in two distinct natures, and one person, for ever."],
["How did Christ, being the Son of God, become man?", "Christ, the Son of God, became man, by taking to himself a true body, and a reasonable soul, being conceived by the power of the Holy Ghost, in the womb of the virgin Mary, and born of her, yet without sin."],
["What offices doth Christ execute as our Redeemer?", "Christ, as our Redeemer, executeth the offices of a prophet, of a priest, and of a king, both in his estate of humiliation and exaltation."],
["How doth Christ execute the office of a prophet?", "Christ executeth the office of a prophet, in revealing to us, by his word and Spirit, the will of God for our salvation."],
["How doth Christ execute the office of a priest?", "Christ executeth the office of a priest, in his once offering up of himself a sacrifice to satisfy divine justice, and reconcile us to God; and in making continual intercession for us."],
["How doth Christ execute the office of a king?", "Christ executeth the office of a king, in subduing us to himself, in ruling and defending us, and in restraining and conquering all his and our enemies."],
["Wherein did Christ's humiliation consist?", "Christ's humiliation consisted in his being born, and that in a low condition, made under the law, undergoing the miseries of this life, the wrath of God, and the cursed death of the cross; in being buried, and continuing under the power of death for a time."],
["Wherein consisteth Christ's exaltation?", "Christ's exaltation consisteth in his rising again from the dead on the third day, in ascending up into heaven, in sitting at the right hand of God the Father, and in coming to judge the world at the last day."],
["How are we made partakers of the redemption purchased by Christ?", "We are made partakers of the redemption purchased by Christ, by the effectual application of it to us by his Holy Spirit."],
["How doth the Spirit apply to us the redemption purchased by Christ?", "The Spirit applieth to us the redemption purchased by Christ, by working faith in us, and thereby uniting us to Christ in our effectual calling."],
["What is effectual calling?", "Effectual calling is the work of God's Spirit, whereby, convincing us of our sin and misery, enlightening our minds in the knowledge of Christ, and renewing our wills, he doth persuade and enable us to embrace Jesus Christ, freely offered to us in the gospel."],
["What benefits do they that are effectually called partake of in this life?", "They that are effectually called do in this life partake of justification, adoption, and sanctification, and the several benefits which in this life do either accompany or flow from them."],
["What is justification?", "Justification is an act of God's free grace, wherein he pardoneth all our sins, and accepteth us as righteous in his sight, only for the righteousness of Christ imputed to us, and received by faith alone."],
["What is adoption?", "Adoption is an act of God's free grace, whereby we are received into the number, and have a right to all the privileges of the sons of God."],
["What is sanctification?", "Sanctification is the work of God's free grace, whereby we are renewed in the whole man after the image of God, and are enabled more and more to die unto sin, and live unto righteousness."],
["What are the benefits which in this life do accompany or flow from justification, adoption, and sanctification?", "The benefits which in this life do accompany or flow from justification, adoption, and sanctification, are, assurance of God's love, peace of conscience, joy in the Holy Ghost, increase of grace, and perseverance therein to the end."],
["What benefits do believers receive from Christ at death?", "The souls of believers are at their death made perfect in holiness, and do immediately pass into glory; and their bodies, being still united to Christ, do rest in their graves till the resurrection."],
["What benefits do believers receive from Christ at the resurrection?", "At the resurrection, believers being raised up in glory, shall be openly acknowledged and acquitted in the day of judgment, and made perfectly blessed in the full enjoying of God to all eternity."],
["What is the duty which God requireth of man?", "The duty which God requireth of man is obedience to his revealed will."],
["What did God at first reveal to man for the rule of his obedience?", "The rule which God at first revealed to man for his obedience was the moral law."],
["Where is the moral law summarily comprehended?", "The moral law is summarily comprehended in the ten commandments."],
["What is the sum of the ten commandments?", "The sum of the ten commandments is, to love the Lord our God with all our heart, with all our soul, with all our strength, and with all our mind; and our neighbour as ourselves."],
["What is the preface to the ten commandments?", "The preface to the ten commandments is in these words, I am the Lord thy God, which have brought thee out of the land of Egypt, out of the house of bondage."],
["What doth the preface to the ten commandments teach us?", "The preface to the ten commandments teacheth us, That because God is the Lord, and our God, and Redeemer, therefore we are bound to keep all his commandments."],
["Which is the first commandment?", "The first commandment is, Thou shalt have no other gods before me."],
["What is required in the first commandment?", "The first commandment requireth us to know and acknowledge God to be the only true God, and our God; and to worship and glorify him accordingly."],
["What is forbidden in the first commandment?", "The first commandment forbiddeth the denying, or not worshipping and glorifying the true God as God, and our God; and the giving of that worship and glory to any other, which is due to him alone."],
["What are we specially taught by these words, before me, in the first commandment?", "These words, before me, in the first commandment teach us, That God, who seeth all things, taketh notice of, and is much displeased with, the sin of having any other god."],
["Which is the second commandment?", "The second commandment is, Thou shalt not make unto thee any graven image, or any likeness of any thing that is in heaven above, or that is in the earth beneath, or that is in the water under the earth: thou shalt not bow down thyself to them, nor serve them: for I the Lord thy God am a jealous God, visiting the iniquity of the fathers upon the children unto the third and fourth generation of them that hate me; and showing mercy unto thousands of them that love me, and keep my commandments."],
["What is required in the second commandment?", "The second commandment requireth the receiving, observing, and keeping pure and entire, all such religious worship and ordinances as God hath appointed in his word."],
["What is forbidden in the second commandment?", "The second commandment forbiddeth the worshipping of God by images, or any other way not appointed in his word."],
["What are the reasons annexed to the second commandment?", "The reasons annexed to the second commandment are, God's sovereignty over us, his propriety in us, and the zeal he hath to his own worship."],
["Which is the third commandment?", "The third commandment is, Thou shalt not take the name of the Lord thy God in vain: for the Lord will not hold him guiltless that taketh his name in vain."],
["What is required in the third commandment?", "The third commandment requireth the holy and reverent use of God's names, titles, attributes, ordinances, word, and works."],
["What is forbidden in the third commandment?", "The third commandment forbiddeth all profaning or abusing of any thing whereby God maketh himself known."],
["What is the reason annexed to the third commandment?", "The reason annexed to the third commandment is, That however the breakers of this commandment may escape punishment from men, yet the Lord our God will not suffer them to escape his righteous judgment."],
["Which is the fourth commandment?", "The fourth commandment is, Remember the sabbath day, to keep it holy. Six days shalt thou labour, and do all thy work: but the seventh day is the sabbath of the Lord thy God: in it thou shalt not do any work, thou, nor thy son, nor thy daughter, thy manservant, nor thy maidservant, nor thy cattle, nor thy stranger that is within thy gates: for in six days the Lord made heaven and earth, the sea, and all that in them is, and rested the seventh day: wherefore the Lord blessed the sabbath day, and hallowed it."],
["What is required in the fourth commandment?", "The fourth commandment requireth the keeping holy to God such set times as he hath appointed in his word; expressly one whole day in seven, to be a holy sabbath to himself."],
["Which day of the seven hath God appointed to be the weekly sabbath?", "From the beginning of the world to the resurrection of Christ, God appointed the seventh day of the week to be the weekly sabbath; and the first day of the week ever since, to continue to the end of the world, which is the Christian sabbath."],
["How is the sabbath to be sanctified?", "The sabbath is to be sanctified by a holy resting all that day, even from such worldly employments and recreations as are lawful on other days; and spending the whole time in the public and private exercises of God's worship, except so much as is to be taken up in the works of necessity and mercy."],
["What is forbidden in the fourth commandment?", "The fourth commandment forbiddeth the omission or careless performance of the duties required, and the profaning the day by idleness, or doing that which is in itself sinful, or by unnecessary thoughts, words, or works, about our worldly employments or recreations."],
["What are the reasons annexed to the fourth commandment?", "The reasons annexed to the fourth commandment are, God's allowing us six days of the week for our own employments, his challenging a special propriety in the seventh, his own example, and his blessing the sabbath day."],
["Which is the fifth commandment?", "The fifth commandment is, Honour thy father and thy mother: that thy days may be long upon the land which the Lord thy God giveth thee."],
["What is required in the fifth commandment?", "The fifth commandment requireth the preserving the honour, and performing the duties, belonging to every one in their several places and relations, as superiors, inferiors, or equals."],
["What is forbidden in the fifth commandment?", "The fifth commandment forbiddeth the neglecting of, or doing any thing against, the honour and duty which belongeth to every one in their several places and relations."],
["What is the reason annexed to the fifth commandment?", "The reason annexed to the fifth commandment is, a promise of long life and prosperity (as far as it shall serve for God's glory and their own good) to all such as keep this commandment."],
["Which is the sixth commandment?", "The sixth commandment is, Thou shalt not kill."],
["What is required in the sixth commandment?", "The sixth commandment requireth all lawful endeavours to preserve our own life, and the life of others."],
["What is forbidden in the sixth commandment?", "The sixth commandment forbiddeth the taking away of our own life, or the life of our neighbour unjustly, or whatsoever tendeth thereunto."],
["Which is the seventh commandment?", "The seventh commandment is, Thou shalt not commit adultery."],
["What is required in the seventh commandment?", "The seventh commandment requireth the preservation of our own and our neighbour's chastity, in heart, speech, and behaviour."],
["What is forbidden in the seventh commandment?", "The seventh commandment forbiddeth all unchaste thoughts, words, and actions."],
["Which is the eighth commandment?", "The eighth commandment is, Thou shalt not steal."],
["What is required in the eighth commandment?", "The eighth commandment requireth the lawful procuring and furthering the wealth and outward estate of ourselves and others."],
["What is forbidden in the eighth commandment?", "The eighth commandment forbiddeth whatsoever doth or may unjustly hinder our own, or our neighbour's, wealth or outward estate."],
["Which is the ninth commandment?", "The ninth commandment is, Thou shalt not bear false witness against thy neighbour."],
["What is required in the ninth commandment?", "The ninth commandment requireth the maintaining and promoting of truth between man and man, and of our own and our neighbour's good name, especially in witness-bearing."],
["What is forbidden in the ninth commandment?", "The ninth commandment forbiddeth whatsoever is prejudicial to truth, or injurious to our own, or our neighbour's, good name."],
["Which is the tenth commandment?", "The tenth commandment is, Thou shalt not covet thy neighbour's house, thou shalt not covet thy neighbour's wife, nor his manservant, nor his maidservant, nor his ox, nor his ass, nor any thing that is thy neighbour's."],
["What is required in the tenth commandment?", "The tenth commandment requireth full contentment with our own condition, with a right and charitable frame of spirit toward our neighbour, and all that is his."],
["What is forbidden in the tenth commandment?", "The tenth commandment forbiddeth all discontentment with our own estate, envying or grieving at the good of our neighbour, and all inordinate motions and affections to any thing that is his."],
["Is any man able perfectly to keep the commandments of God?", "No mere man, since the fall, is able in this life perfectly to keep the commandments of God, but doth daily break them in thought, word, and deed."],
["Are all transgressions of the law equally heinous?", "Some sins in themselves, and by reason of several aggravations, are more heinous in the sight of God than others."],
["What doth every sin deserve?", "Every sin deserveth God's wrath and curse, both in this life, and that which is to come."],
["What doth God require of us, that we may escape his wrath and curse due to us for sin?", "To escape the wrath and curse of God due to us for sin, God requireth of us faith in Jesus Christ, repentance unto life, with the diligent use of all the outward means whereby Christ communicateth to us the benefits of redemption."],
["What is faith in Jesus Christ?", "Faith in Jesus Christ is a saving grace, whereby we receive and rest upon him alone for salvation, as he is offered to us in the gospel."],
["What is repentance unto life?", "Repentance unto life is a saving grace, whereby a sinner, out of a true sense of his sin, and apprehension of the mercy of God in Christ, doth, with grief and hatred of his sin, turn from it unto God, with full purpose of, and endeavour after, new obedience."],
["What are the outward and ordinary means whereby Christ communicateth to us the benefits of redemption?", "The outward and ordinary means whereby Christ communicateth to us the benefits of redemption, are his ordinances, especially the word, sacraments, and prayer; all which are made effectual to the elect for salvation."],
["How is the word made effectual to salvation?", "The Spirit of God maketh the reading, but especially the preaching of the word, an effectual means of convincing and converting sinners, and of building them up in holiness and comfort, through faith, unto salvation."],
["How is the word to be read and heard, that it may become effectual to salvation?", "That the word may become effectual to salvation, we must attend thereunto with diligence, preparation, and prayer; receive it with faith and love, lay it up in our hearts, and practise it in our lives."],
["How do the sacraments become effectual means of salvation?", "The sacraments become effectual means of salvation, not from any virtue in them, or in him that doth administer them; but only by the blessing of Christ, and the working of his Spirit in them that by faith receive them."],
["What is a sacrament?", "A sacrament is a holy ordinance instituted by Christ; wherein, by sensible signs, Christ, and the benefits of the new covenant, are represented, sealed, and applied to believers."],
["Which are the sacraments of the New Testament?", "The sacraments of the New Testament are, Baptism, and the Lord's supper."],
["What is baptism?", "Baptism is a sacrament, wherein the washing with water in the name of the Father, and of the Son, and of the Holy Ghost, doth signify and seal our ingrafting into Christ, and partaking of the benefits of the covenant of grace, and our engagement to be the Lord's."],
["To whom is baptism to be administered?", "Baptism is not to be administered to any that are out of the visible church, till they profess their faith in Christ, and obedience to him; but the infants of such as are members of the visible church are to be baptized."],
["What is the Lord's supper?", "The Lord's supper is a sacrament, wherein, by giving and receiving bread and wine, according to Christ's appointment, his death is showed forth; and the worthy receivers are, not after a corporal and carnal manner, but by faith, made partakers of his body and blood, with all his benefits, to their spiritual nourishment, and growth in grace."],
["What is required to the worthy receiving of the Lord's supper?", "It is required of them that would worthily partake of the Lord's supper, that they examine themselves of their knowledge to discern the Lord's body, of their faith to feed upon him, of their repentance, love, and new obedience; lest, coming unworthily, they eat and drink judgment to themselves."],
["What is prayer?", "Prayer is an offering up of our desires unto God, for things agreeable to his will, in the name of Christ, with confession of our sins, and thankful acknowledgment of his mercies."],
["What rule hath God given for our direction in prayer?", "The whole word of God is of use to direct us in prayer; but the special rule of direction is that form of prayer which Christ taught his disciples, commonly called The Lord's prayer."],
["What doth the preface of the Lord's prayer teach us?", "The preface of the Lord's prayer, which is, Our Father which art in heaven, teacheth us to draw near to God with all holy reverence and confidence, as children to a father, able and ready to help us; and that we should pray with and for others."],
["What do we pray for in the first petition?", "In the first petition, which is, Hallowed be thy name, we pray, That God would enable us and others to glorify him in all that whereby he maketh himself known; and that he would dispose all things to his own glory."],
["What do we pray for in the second petition?", "In the second petition, which is, Thy kingdom come, we pray, That Satan's kingdom may be destroyed; and that the kingdom of grace may be advanced, ourselves and others brought into it, and kept in it; and that the kingdom of glory may be hastened."],
["What do we pray for in the third petition?", "In the third petition, which is, Thy will be done in earth, as it is in heaven, we pray, That God, by his grace, would make us able and willing to know, obey, and submit to his will in all things, as the angels do in heaven."],
["What do we pray for in the fourth petition?", "In the fourth petition, which is, Give us this day our daily bread, we pray, That of God's free gift we may receive a competent portion of the good things of this life, and enjoy his blessing with them."],
["What do we pray for in the fifth petition?", "In the fifth petition, which is, And forgive us our debts, as we forgive our debtors, we pray, That God, for Christ's sake, would freely pardon all our sins; which we are the rather encouraged to ask, because by his grace we are enabled from the heart to forgive others."],
["What do we pray for in the sixth petition?", "In the sixth petition, which is, And lead us not into temptation, but deliver us from evil, we pray, That God would either keep us from being tempted to sin, or support and deliver us when we are tempted."],
["What doth the conclusion of the Lord's prayer teach us?", "The conclusion of the Lord's prayer, which is, For thine is the kingdom, and the power, and the glory, for ever, Amen, teacheth us to take our encouragement in prayer from God only, and in our prayers to praise him, ascribing kingdom, power, and glory to him; and, in testimony of our desire, and assurance to be heard, we say, Amen."]];

const PROMPTS=['Tell about your favorite animal and why God made it special.','Write about a time you helped someone in our family.','If you could visit any place in God\'s creation, where would you go and what would you see?','Describe your favorite meal. How does it look, smell and taste?','Write a thank-you note to someone who helped you this week.','What is something new you learned this week? Explain it like you are the teacher.','Tell about the best day you can remember.','Write about the season outside your window right now.','What would you build if you had a giant box of LEGO bricks?','Describe your best friend without saying their name.'];

/* ---------- tiny DOM helper ---------- */
function h(tag,a={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(a)){if(k==='on')Object.entries(v).forEach(([ev,fn])=>e.addEventListener(ev,fn));else if(k==='html')e.innerHTML=v;else if(v!==false&&v!=null)e.setAttribute(k,v);}kids.flat().forEach(c=>{if(c==null||c===false)return;e.append(typeof c==='string'?document.createTextNode(c):c);});return e;}
const ICO={next:'<path d="M5 12h14M13 6l6 6-6 6"/>',spk:'<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/>',lock:'<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',print:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',back:'<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',bag:'<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.1 6h17.8"/><path d="M3.4 5.5 5.5 2.9A2 2 0 0 1 7.1 2h9.8a2 2 0 0 1 1.6.9l2.1 2.6a2 2 0 0 1 .4 1.2V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.7a2 2 0 0 1 .4-1.2z"/>'};
const ico=n=>h('span',{class:'ico',html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[n]+'</svg>'});
const svg=(w,hh,inner,cls='')=>h('span',{class:'svgw '+cls,html:`<svg viewBox="0 0 ${w} ${hh}" aria-hidden="true">${inner}</svg>`});
function appendAll(...k){app.append(...k.flat().filter(c=>c!=null&&c!==false));}
let GEN=0,cleanup=[];function clear(){GEN++;app.className='';cleanup.forEach(f=>{try{f();}catch(e){}});cleanup=[];app.innerHTML='';window.scrollTo(0,0);}
function say(k,t){if(!KIDS[k]||!KIDS[k].pre||!window.OAKVOICE)return;OAKVOICE.speak(String(t).replace(/\bAda\b/g,'Aid uh'));}
function holdBtn(label,ms,fn,cls='big ghost'){ // press-and-hold (grown-up confirmations)
  const b=h('button',{class:cls+' hold'},h('i',{class:'fill'}),h('span',{},label));let t=null,st=0;
  const down=e=>{e.preventDefault();st=Date.now();b.classList.add('on');b.querySelector('.fill').style.transition=`width ${ms}ms linear`;b.querySelector('.fill').style.width='100%';t=setTimeout(()=>{up();fn();},ms);};
  const up=()=>{clearTimeout(t);b.classList.remove('on');const f=b.querySelector('.fill');f.style.transition='none';f.style.width='0';};
  b.addEventListener('pointerdown',down);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,up));return b;}

/* ---------- the oak (Gemini's 280×220 scene: sky, sun, hill, 5 stages, today's acorns, charm, friends, season) ---------- */
const SLOTS=[[[96,176],[118,190],[140,194],[162,190],[184,176],[140,160]],   // on the hill (acorn / sprout)
             [[112,96],[168,96],[140,70],[124,118],[156,118],[140,100]],      // sapling canopy
             [[96,98],[184,98],[140,58],[116,124],[164,124],[140,92]],        // young oak
             [[78,96],[202,96],[140,44],[108,120],[172,120],[140,82]]];       // mighty oak
function nut(x,y,c='#d9822b',r=1){return`<g transform="translate(${x} ${y}) scale(${r})"><ellipse cx="0" cy="3" rx="6" ry="7.5" fill="${c}"/><ellipse cx="-2" cy="1" rx="1.8" ry="3" fill="#ffcb69" opacity=".6"/><path d="M-7 -1.5 Q0 -9 7 -1.5 Q7 1 0 1 Q-7 1 -7 -1.5z" fill="#57331a"/><path d="M0 -7v-3" stroke="#57331a" stroke-width="2" stroke-linecap="round"/></g>`;}
function scene(k,acorns,doneToday=0,opt={}){const el=sceneArt(k,acorns,doneToday,opt);el.className='scene tree-scene'+(opt.cls?' '+opt.cls:'');return el;}
/* tree art by ChatGPT (Astra), 2026-12-19 */
function sceneArt(k,acorns,doneToday,opt) {
  opt=opt||{};
  const uid='astra'+Math.random().toString(36).slice(2);
  const kid=KIDS[k]||{}, name=kid.name||String(k);
  const n=Math.max(0,+acorns||0), cuts=[0,50,250,750,1750];
  const s=cuts.reduce((a,v,i)=>n>=v?i:a,0);
  const p=Math.min(1,(n-cuts[s])/((cuts[s+1]||4500)-cuts[s]));
  const stage=['Acorn','Sprout','Sapling','Young Oak','Mighty Oak'][s];
  const slots=Math.max(1,Math.min(10,opt.total||6)),count=Math.min(slots,Math.max(0,Array.isArray(doneToday)?doneToday.length:+doneToday||0));
  const season=opt.season||['winter','spring','summer','fall'][Math.floor((new Date().getMonth()+1)%12/3)];
  const winter=season==='winter', fall=season==='fall'||season==='autumn';
  const spring=season==='spring';
  const sky=winter?'#dcebf8':fall?'#ffe4bc':spring?'#d8f2ed':'#cdeefe';
  const grass=winter?'#edf6fc':fall?'#d7d98b':'#b9de8b';
  const green=winter?['#35786b','#559b7c','#91c5a1']:fall?['#ba6337','#e88b39','#ffc452']:['#39845c','#61ae60','#a0d765'];
  const [dark,mid,light]=green, ink='#14204a', cream='#fff6e3', gold='#ffb72b';
  const bark='#995735', wood='#bc7642', honey='#df9b58';
  const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const E=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const P=(d,f)=>`<path d="${d}" fill="${f}"/>`;
  const L=(d,c,w=1.5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const G=(x,y,z,v,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})">${v}</g>`;
  const R=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const many=(a,f)=>a.map(f).join('');
  const leaf=(x,y,z,r,f)=>G(x,y,z,P('M0 0Q-15-3-13-17Q2-18 0 0',f)+L('M0 0L-8-11',dark,1),r);
  const cloud=(x,y,z)=>G(x,y,z,C(-12,0,8,'white')+C(0,-5,12,'white')+C(13,0,8,'white')+R(-15,0,31,8,4,'white'));
  const sparkle=(x,y,z,f)=>G(x,y,z,P('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6',f));
  const nut=(x,y,z,on)=>G(x,y,z,
    L('M0-6Q-1-11 3-12',on?'#a65e28':'#9ba875',2.3)+
    P('M-8-3Q-9 7 0 11Q9 7 8-3Z',on?gold:'#f1edcb')+
    P('M-10-3Q-10-9 0-9Q10-9 10-3Q10 0 7 0H-7Q-10 0-10-3',on?'#a9602e':'#b2bd8a')+
    (on?L('M-5 2Q-5 5-2 6','#ffe89c',2)+L('M-5-6L-3-4M0-6L2-4','#e6a454',1.3):''));
  const tuft=(x,y,z)=>G(x,y,z,P('M-7 0Q-9-7-2-3Q-3-12 1-5Q8-10 6 0',winter?'#b3cfd4':'#76b75d'));
  const bird=(x,y,z,red)=>G(x,y,z,`<g class="astra-bird">`+
    P('M-5 3L-15 8L-9-2',red?'#ae3f36':'#427db0')+
    E(0,0,9,7,red?'#e9523f':'#65afd2')+
    C(4,-5,6,red?'#f05d40':'#75bde2')+
    (red?P('M0-9L2-15L8-9','#e9523f'):'')+
    P('M9-6L15-3L9-2',gold)+C(6,-6,1.5,ink)+
    E(-3,1,5,3.5,red?'#be4235':'#397dae')+
    L('M0 6V8M4 5V8',bark,1.3)+'</g>');
  const cluster=(x,y,z,i)=>G(x,y,z,
    E(0,5,27,18,dark)+C(-17,1,12,dark)+C(16,1,13,dark)+
    C(-15,-5,13,mid)+C(3,-10,17,mid)+C(17,-4,12,mid)+E(0,1,23,13,mid)+
    C(8,-17,9,light)+C(19,-10,7,light)+E(-5,-15,7,4,light)+
    L('M-19 2q4 4 8 0M1 5q4 4 8 0',dark,1.7)+
    (spring?C(-11,-8,2.1,'#ffe8cc')+C(13,0,1.8,'#fff3da'):'')+
    (winter?P('M-16-14Q-5-29 8-25Q20-24 24-13Q17-10 12-15Q7-10 2-15Q-6-10-16-14','#f8fcff'):''),
    i%2?5:-5);
  let art=`<defs><clipPath id="${uid}">${R(0,0,280,220,18,'white')}</clipPath></defs><g clip-path="url(#${uid})">`;
  art+=R(0,0,280,220,0,sky)+C(236,32,24,'#fff0bd')+C(236,32,17,'#ffd566');
  art+=`<g opacity=".79">${cloud(40,34,.92)}${cloud(192,22,.55)}${cloud(259,77,.68)}</g>`;
  art+=P('M0 149Q48 112 111 146Q199 107 280 144V220H0',winter?'#c6e0eb':'#a4ce85');
  art+=P('M0 154Q79 133 145 153Q227 131 280 151V220H0',grass);
  art+=P('M0 178Q77 162 144 174Q219 162 280 176V220H0',winter?'#fff9ee':'#d4e8a2');
  art+=many([[17,162,1],[43,176,.8],[235,169,1],[261,157,.8],[79,161,.65],[203,182,.7]],a=>tuft(...a));
  art+=`<g opacity=".13">${E(135,174,38+s*10,8,ink)}${E(138,174,24+s*6,5,ink)}</g>`;
  const height=[0,32,61,87,105][s]+p*[0,20,19,13,7][s];
  const top=171-height, w=[0,2.5,5,10,15][s]+p*2;
  if(!s){
    art+=G(140,153,1.65+p*.3,
      L('M0-5Q-5-14 3-16',bark,2.4)+
      P('M-11-4Q-13 9 0 14Q13 9 11-4',wood)+
      P('M1-4Q8 3 0 13Q12 9 11-4',honey)+
      P('M-14-4Q-14-12 0-12Q14-12 14-4Q14 0 10 0H-10Q-14 0-14-4',bark)+
      L('M-9-7l3 3 3-3 3 3 3-3 3 3 3-3',honey,1.4)+
      C(-4,4,1,ink)+C(4,4,1,ink)+L('M-2 7q2 2 4 0',ink,1),-10);
    if(p>.12) art+=leaf(141,128,.45+p*.65,65,mid);
    if(p>.55) art+=leaf(139,128,p*.8,-12,light);
    art+=sparkle(110,133,.9,gold)+sparkle(168,141,.7,cream);
  }else{
    if(s>=2){
      const span=[0,0,30,54,67][s]+p*5;
      art+=L(`M140 145Q133 ${top+31} ${140-span} ${top+17}M140 137Q154 ${top+24} ${140+span} ${top+12}`,bark,w*1.12);
      art+=L(`M142 139Q155 ${top+23} ${140+span} ${top+11}`,honey,w*.35);
      art+=L(`M138 133Q120 ${top+22} 125 ${top-1}`,wood,w*.65);
    }
    art+=P(`M${140-w*1.8} 175Q${140-w*.6} 162 ${140-w} 138L${140-w*.42} ${top}H${140+w*.42}Q${140+w*.4} 149 ${140+w*1.8} 175Z`,s===1?dark:bark);
    art+=P(`M140 173Q${140+w*.45} 147 140 ${top}H${140+w*.36}Q${140+w*.45} 150 ${140+w*1.25} 173`,s===1?mid:wood);
    if(s>=2){
      art+=L(`M${140+w*.4} 163q-3-13 0-25M${140-w*.5} 151l1-12`,honey,1.6);
      art+=L(`M138 170q-3-7-1-12M143 131l-1-9`,'#79472e',1.4);
      art+=E(139,148,w*.28,w*.48,bark)+E(139,148,w*.13,w*.27,honey);
    }
    art+='<g class="astra-leaves">';
    if(s===1){
      art+=leaf(140,top+10,1.75+p*.35,-16,dark)+leaf(140,top+10,1.58+p*.35,81,mid);
      art+=leaf(140,top+5,1.25+p*.5,27,light);
      for(let i=0;i<Math.floor(p*5);i++) art+=leaf(140,top+16+i*4,.8,i%2?83:-21,i%2?light:mid);
    }else{
      const layout=s===2?[[-26,12,.77],[25,8,.82],[0,-7,.96],[0,18,.68]]:
        s===3?[[-49,15,1.02],[48,14,1.05],[-25,-5,1.1],[25,-8,1.1],[0,-20,1.07],[0,13,1.06]]:
        [[-69,20,1.12],[69,19,1.1],[-49,-2,1.24],[48,-3,1.24],[0,-22,1.32],[-23,16,1.24],[24,15,1.25],[0,0,1.18]];
      art+=many(layout,([x,y,z],i)=>cluster(140+x*(1+p*.09),top+y,z*(1+p*.11),i));
      for(let i=0;i<Math.floor(p*8);i++){
        const a=layout[i%layout.length];
        art+=leaf(140+a[0]+(i%2?13:-13),top+a[1]-11,.68,i%2?70:5,light);
      }
    }
    art+='</g>';
  }
  if(n>=1000){
    art+=L('M179 102Q195 109 211 102',bark,5);
    art+=L('M196 105V143M202 105V143','#ad7844',1.8);
    art+=`<circle cx="199" cy="151" r="12" fill="none" stroke="#34425b" stroke-width="7"/>`;
    art+=L('M190 144Q194 138 201 140','#77839a',2.2);
  }
  if(n>=2500){
    art+=G(111,90,1,R(-19,-15,38,28,3,'#e6a45c')+L('M-17-6H17M-17 3H17',wood,1.5)+
      P('M-25-14L0-34L25-14L21-10L0-26L-21-10','#c84f40')+
      R(-12,-10,11,12,2,cream)+R(5,-6,9,19,3,bark)+C(11,4,1.2,gold)+
      L('M-6-10V2M-12-4H-1',wood,1.3)+R(-23,12,46,5,2,bark));
    art+=L('M101 107L94 158M113 107L106 158M100 118H111M98 129H110M97 140H108M95 151H107',wood,2.5);
  }
  if(n>=150) art+=bird(s===1?161:s===2?174:205,s===1?top+5:s===2?top-7:top-8,.93,true);
  if(n>=500) art+=G(73,159,1,
    P('M-3 12C-32 13-32-22-15-21C0-20-4-5-13-8Q-19-4-6 1','#b95f32')+
    L('M-12 6C-23 1-23-13-15-14','#f2b169',4)+E(0,5,9,12,'#cb723a')+
    E(3,7,5,8,'#ffe0ae')+P('M-6-8L-5-19L2-11','#b95f32')+
    C(2,-7,9,'#db8444')+E(8,-4,5,3,cream)+C(5,-9,1.6,ink)+C(12,-5,1.5,ink)+
    nut(11,6,.49,true)+L('M1 2L7 5','#ad5529',3));
  if(n>=4000) art+=many([[29,103],[55,126],[225,123],[249,96],[169,163]],([x,y])=>
    `<g opacity=".4">${C(x,y,7,'#fff9a8')}</g>`+C(x,y,2.7,'#fff9ae')+sparkle(x,y,.7,'#fff'));
  const who=name.toLowerCase();
  if(who.includes('ada')) art+=bird(35,151,1.05,false);
  else if(who.includes('soren')||who.includes('søren')) art+=G(34,157,1,
    P('M-8 5L-21-2Q-23 10-8 12',dark)+E(0,6,12,9,mid)+
    P('M-9 0L-6-8L-1-2L4-10L8-1',dark)+R(5,-13,8,21,4,mid)+
    R(5,-17,18,12,6,mid)+C(16,-13,1.5,ink)+L('M16-8q3 1 5-1',ink,1.1)+
    R(-7,9,5,8,2,dark)+R(5,9,5,8,2,dark)+C(-3,4,2,light));
  else art+=G(35,151,1,P('M0-15L5-5L16-4L8 4L10 15L0 10L-10 15L-8 4L-16-4L-5-5',gold)+
    C(-4,0,1.4,ink)+C(4,0,1.4,ink)+L('M-2 4Q0 6 2 4',ink,1.3)+sparkle(14,-13,.65,cream));
  art+=R(29,184,222,31,15,cream);
  const gap=slots>1?180/(slots-1):0,sz=Math.min(1,6.5/slots);
  for(let i=0;i<slots;i++){
    const x=slots>1?50+i*gap:140;
    const slot=C(x,199,13.2*sz,i<count?'#ffebaf':'#efefd7')+nut(x,200,.91*sz,i<count)+(i<count?sparkle(x+9*sz,191,.57*sz,'#e89818'):'');
    art+=i<count?`<g class="slot-ac" style="--i:${i}">${slot}</g>`:slot;
  }
  art+='</g>';
  const label=`${name}'s ${stage}, ${n} acorns, ${count} of ${slots} subjects done today`;
  const el=h('div',{class:'tree-scene'});
  el.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 220" width="100%" role="img" aria-label="" style="display:block">${art}</svg>`;
  el.firstElementChild.setAttribute('aria-label',label);
  return el;
}

function sceneOld(k,acorns,doneToday=0,opt={}){
  const st=OAK.stage(acorns).i,fr=OAK.friends(acorns),m=new Date().getMonth(),id='s'+Math.random().toString(36).slice(2,7);
  const season=m===11||m<=1?'winter':m<=4?'spring':m<=7?'summer':'fall';
  const L=season==='fall'?['#c2671c','#e8942a','#f2b450']:['#1e6640','#2f8f5b','#4eb878'];
  let s=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${season==='winter'?'#e3eefb':'#eaf5ff'}"/><stop offset="1" stop-color="#fff6e3"/></linearGradient></defs>
  <rect width="280" height="220" rx="18" fill="url(#${id})"/>
  <g class="sun"><circle cx="236" cy="40" r="20" fill="#ffd970" opacity=".85"/>${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return`<line x1="${236+Math.cos(r)*26}" y1="${40+Math.sin(r)*26}" x2="${236+Math.cos(r)*33}" y2="${40+Math.sin(r)*33}" stroke="#ffb72b" stroke-width="3" stroke-linecap="round"/>`;}).join('')}</g>`;
  if(fr.includes('flies'))s+=[[40,60],[70,40],[210,90],[250,120],[30,110]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4" fill="#ffe27a" class="fly"/>`).join('');
  s+=`<path d="M0,188 Q140,162 280,188 L280,220 L0,220 Z" fill="${season==='winter'?'#a9d8b4':'#8fd19e'}"/><path d="M0,202 Q140,184 280,202 L280,220 L0,220 Z" fill="${season==='winter'?'#86c296':'#63b579'}"/>`;
  if(season==='winter')s+=`<path d="M0,188 Q140,162 280,188 L280,194 Q140,170 0,194Z" fill="#fff" opacity=".9"/>`;
  s+=`<ellipse cx="140" cy="184" rx="34" ry="8" fill="#7c4d2b" opacity=".28"/><g class="oak">`;
  if(st===0){s+=nut(140,170,'#d9822b',2.1)+`<path d="M136 186 q-6 4 -2 8" stroke="#7c4d2b" stroke-width="2" fill="none" stroke-linecap="round"/>`;}
  else if(st===1){s+=`<path d="M128 182 q12 -8 24 0" fill="#d9822b"/><path d="M140,180 Q137,150 140,128" stroke="#2f8f5b" stroke-width="6" stroke-linecap="round" fill="none"/>
    <ellipse cx="124" cy="134" rx="18" ry="10" fill="${L[2]}" transform="rotate(-28 124 134)"/><ellipse cx="156" cy="130" rx="18" ry="10" fill="${L[1]}" transform="rotate(28 156 130)"/><circle cx="140" cy="126" r="5" fill="#ffb72b"/>`;}
  else{
    const T=[0,0,[14,8,108,[[116,104,26,1],[164,104,26,0],[140,84,30,2]]],[26,14,96,[[100,108,32,0],[180,108,32,0],[118,80,34,1],[162,80,34,1],[140,62,36,2]]],[38,20,90,[[72,104,34,0],[208,104,34,0],[100,72,38,1],[180,72,38,1],[140,92,40,1],[120,46,34,2],[162,46,34,2]]]][st];
    const[b0,b1,top,blobs]=T;
    s+=`<path d="M${140-b0/2} 184 Q${140-b1/2} 150 ${140-b1/2} ${top} L${140+b1/2} ${top} Q${140+b1/2} 150 ${140+b0/2} 184Z" fill="#7c4d2b"/><path d="M${140-b0/2} 184 Q${140-b1/2} 150 ${140-b1/2} ${top} L${140-b1/2+4} ${top} Q${140-b1/2+4} 150 ${140-b0/2+5} 184Z" fill="#57331a" opacity=".7"/>`;
    if(st>=3)s+=`<path d="M140 ${top+40} L${st===4?92:108} ${top+4}" stroke="#7c4d2b" stroke-width="${st===4?9:7}" stroke-linecap="round"/><path d="M140 ${top+34} L${st===4?190:172} ${top}" stroke="#7c4d2b" stroke-width="${st===4?9:7}" stroke-linecap="round"/><ellipse cx="138" cy="150" rx="4" ry="6" fill="#3e2210"/>`;
    if(fr.includes('swing')&&st>=3)s+=`<path d="M${st===4?190:178} 110 V150 M${st===4?206:194} 110 V150" stroke="#57331a" stroke-width="1.6"/><ellipse cx="${st===4?198:186}" cy="154" rx="11" ry="5" fill="none" stroke="#3a3a3a" stroke-width="4"/>`;
    blobs.forEach(([x,y,r,c])=>{s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${L[c]}"/>`;});
    if(st===4)s+=`<circle cx="160" cy="36" r="10" fill="${season==='fall'?'#f7c97a':'#7ad48f'}" opacity=".8"/><circle cx="104" cy="62" r="8" fill="${season==='fall'?'#f7c97a':'#7ad48f'}" opacity=".7"/>`;
    if(season==='spring')blobs.forEach(([x,y,r],i)=>{s+=`<circle cx="${x+r*.4}" cy="${y-r*.3}" r="3" fill="#ffb3c6"/><circle cx="${x-r*.5}" cy="${y+r*.2}" r="2.6" fill="#ffd1dc"/>`;});
    if(season==='winter')blobs.forEach(([x,y,r])=>{s+=`<path d="M${x-r*.7} ${y-r*.6} Q${x} ${y-r*1.15} ${x+r*.7} ${y-r*.6} Q${x} ${y-r*.8} ${x-r*.7} ${y-r*.6}Z" fill="#fff" opacity=".9"/>`;});
    if(fr.includes('house')&&st>=3)s+=`<g transform="translate(${st===4?84:92} ${top+6})"><rect x="0" y="6" width="26" height="20" rx="2" fill="#a86a3c"/><path d="M-3 7 L13 -6 L29 7Z" fill="#7a3f22"/><rect x="9" y="12" width="8" height="8" fill="#ffe27a"/></g>`;
  }
  s+='</g>';
  // today's golden acorns
  const slots=SLOTS[Math.max(0,st-1)]||SLOTS[0];
  slots.forEach(([x,y],i)=>{s+=i<doneToday?`<g class="gold-ac" style="animation-delay:${i*90}ms">${nut(x,y,'#ffb72b',1.05)}</g>`:`<circle cx="${x}" cy="${y+3}" r="4" fill="#fff" opacity="${st<2?.55:.35}"/>`;});
  // friends
  if(fr.includes('cardinal'))s+=`<g transform="translate(${st>=3?206:214} ${st>=3?88:150})"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#d62f2f"/><circle cx="7" cy="-5" r="4.5" fill="#d62f2f"/><path d="M10 -5 l5 1.5 -5 1.5z" fill="#ffb72b"/><path d="M5 -10 l2 -5 2 5z" fill="#d62f2f"/><path d="M-8 0 l-7 -3 1 6z" fill="#a81f1f"/></g>`;
  if(fr.includes('squirrel'))s+=`<g transform="translate(230 182)"><path d="M-8 4 q-14 -6 -8 -24 q10 4 6 22z" fill="#b5652c"/><ellipse cx="0" cy="2" rx="7" ry="9" fill="#c77a3a"/><circle cx="3" cy="-9" r="5" fill="#c77a3a"/><circle cx="5" cy="-10" r="1.1" fill="#222"/>${nut(8,-1,'#d9822b',.45)}</g>`;
  // the child's own charm
  if(k==='cady')s+=`<g class="charm" transform="translate(40 40)"><path d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4Z" fill="#17b3a1"/><circle r="3" fill="#fff"/></g>`;
  if(k==='ada')s+=`<g class="charm" transform="translate(56 172)"><ellipse cx="0" cy="0" rx="9" ry="7" fill="#ff6b4a"/><circle cx="8" cy="-6" r="5" fill="#ff6b4a"/><circle cx="9.5" cy="-7" r="1.2" fill="#18213d"/><path d="M12.5 -6 l5 1.5 -5 1.5z" fill="#ffb72b"/><path d="M-3 -2 q-6 -8 -12 -2 q6 4 12 2z" fill="#e2502f"/></g>`;
  if(k==='soren')s+=`<g class="charm" transform="translate(52 170)"><path d="M-14 8 Q-16 -6 -2 -8 L6 -20 Q14 -22 16 -16 Q16 -10 9 -10 L8 -4 Q10 8 4 10Z" fill="#4c8fd6"/><circle cx="11" cy="-16" r="1.4" fill="#18213d"/><path d="M-6 -8 l2 -5 2 4 M0 -10 l2 -5 2 4" fill="#ffb72b"/><rect x="-8" y="8" width="4" height="6" rx="2" fill="#3a78bf"/><rect x="0" y="8" width="4" height="6" rx="2" fill="#3a78bf"/></g>`;
  return h('span',{class:'scene'+(opt.cls?' '+opt.cls:''),html:`<svg viewBox="0 0 280 220" role="img" aria-label="${KIDS[k].name}'s oak tree, ${OAK.stage(acorns).name}">${s}</svg>`});
}
const ACORN='<svg viewBox="0 0 24 24" aria-hidden="true" class="ac"><ellipse cx="12" cy="14.5" rx="6.5" ry="7.5" fill="#d9822b"/><ellipse cx="10" cy="13" rx="1.8" ry="3" fill="#ffcb69" opacity=".6"/><path d="M4.5 10 Q12 3 19.5 10 Q19.5 13 12 13 Q4.5 13 4.5 10z" fill="#57331a"/><path d="M12 5V2.5" stroke="#57331a" stroke-width="2" stroke-linecap="round"/></svg>';
const FLAME='<svg viewBox="0 0 24 24" aria-hidden="true" class="ac"><path d="M12 2 C13 7 19 9 19 15 a7 7 0 0 1 -14 0 C5 11 8 9 9 6 C10 9 11 9 12 2z" fill="#ff6b4a"/><path d="M12 11 C13 14 16 15 16 17.5 a4 4 0 0 1 -8 0 C8 15.5 10 14.5 12 11z" fill="#ffb72b"/></svg>';
const acornPill=n=>h('span',{class:'pill acorns'+(n<0?' owed':''),'aria-label':n+' acorns'},h('span',{html:ACORN}),h('b',{},n.toLocaleString()));
const streakPill=n=>h('span',{class:'pill streak','aria-label':n+' school days in a row'},h('span',{html:FLAME}),h('b',{},String(n)));

/* ---------- subject icons and colours (Gemini) ---------- */
const ICON={
 sprout:'<circle cx="15" cy="16" r="9" fill="#c2477a"/><rect x="26" y="7" width="17" height="17" rx="3" fill="#fff" stroke="#c2477a" stroke-width="2.5"/><path d="M24 43 L33 27 L42 43 Z" fill="#f2c230" stroke="#b8742f" stroke-width="2" stroke-linejoin="round"/><path d="M6 42 Q9 30 15 30 Q21 30 21 42" fill="#fff" stroke="#c2477a" stroke-width="2.5"/>',
 phonics:'<rect x="5" y="9" width="17" height="17" rx="4" fill="#fff" stroke="#c2410c" stroke-width="2.5"/><rect x="26" y="22" width="17" height="17" rx="4" fill="#c2410c"/><text x="13.5" y="22.5" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#c2410c">a</text><text x="34.5" y="35.5" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#fff">b</text>',
 math:'<rect x="5" y="5" width="38" height="38" rx="10" fill="#fff" stroke="#2563eb" stroke-width="2.5"/><path d="M24 7v34M7 24h34" stroke="#cfdcf7" stroke-width="2"/><path d="M15.5 11v9M11 15.5h9M28 15.5h9M12 29l7 7M19 29l-7 7" stroke="#2563eb" stroke-width="2.8" stroke-linecap="round"/><path d="M28 30h9M28 35h9" stroke="#ffb72b" stroke-width="2.8" stroke-linecap="round"/>',
 reading:'<path d="M5 13 Q14 9 24 14 V40 Q14 35 5 39Z" fill="#fff" stroke="#17b3a1" stroke-width="2.5" stroke-linejoin="round"/><path d="M43 13 Q34 9 24 14 V40 Q34 35 43 39Z" fill="#fff" stroke="#17b3a1" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 19q6-2 11 1M9 25q6-2 11 1M9 31q6-2 11 1M28 20q5-3 11-1M28 26q5-3 11-1" stroke="#17b3a1" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M33 9v10l2.5-2 2.5 2V8" fill="#ffb72b"/>',
 writing:'<rect x="7" y="8" width="28" height="34" rx="4" fill="#fff" stroke="#ecdfc2" stroke-width="2.5" transform="rotate(-6 21 25)"/><path d="M12 18h18M12 25h18M12 32h11" stroke="#ecdfc2" stroke-width="2" stroke-linecap="round" transform="rotate(-6 21 25)"/><g transform="rotate(40 33 26)"><rect x="29" y="6" width="8" height="28" rx="2" fill="#ff6b4a"/><rect x="29" y="6" width="8" height="5" fill="#ffb72b"/><path d="M29 34 L33 42 L37 34Z" fill="#f7d8b5"/><path d="M32 40 L33 42 L34 40Z" fill="#14204a"/></g>',
 bible:'<path d="M5 15 Q14 11 24 16 V40 Q14 36 5 40Z" fill="#7c3aed"/><path d="M43 15 Q34 11 24 16 V40 Q34 36 43 40Z" fill="#9b67f2"/><path d="M24 4v18M18 10h12" stroke="#ffb72b" stroke-width="3.4" stroke-linecap="round"/><path d="M14 6l2 3M34 6l-2 3" stroke="#ffb72b" stroke-width="2" stroke-linecap="round"/>',
 science:'<path d="M20 6 C10 10 8 20 11 30 C14 36 20 38 22 38 C30 34 34 24 30 14 C28 10 24 7 20 6Z" fill="#17a34a"/><path d="M21 9 V36" stroke="#4eb878" stroke-width="2.2" stroke-linecap="round"/><circle cx="31" cy="30" r="8" fill="#eaf5ff" stroke="#14204a" stroke-width="3"/><path d="M37 36 L43 42" stroke="#14204a" stroke-width="4" stroke-linecap="round"/>',
 worldview:'<circle cx="14" cy="28" r="9" fill="#cdeefe" stroke="#0e7490" stroke-width="3.5"/><circle cx="34" cy="28" r="9" fill="#cdeefe" stroke="#0e7490" stroke-width="3.5"/><path d="M23 27q1-3 2 0M5 26l-3-6M43 26l3-6" stroke="#0e7490" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M10 25l3-3M30 25l3-3" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M24 4v10M19 9h10" stroke="#ffb72b" stroke-width="3.5" stroke-linecap="round"/>',
 history:'<path d="M8 40V16l5 4 5-8 6 8 6-8 5 8 5-4v24Z" fill="#b45309"/><path d="M8 40V16l5 4 5-8 6 8 6-8 5 8 5-4v24Z" fill="none" stroke="#7c3a0a" stroke-width="2" stroke-linejoin="round"/><path d="M20 40v-9a4 4 0 0 1 8 0v9" fill="#fff6e3"/><rect x="13" y="24" width="4" height="5" rx="1" fill="#fff6e3"/><rect x="31" y="24" width="4" height="5" rx="1" fill="#fff6e3"/><path d="M24 12V4l6 2-6 2" fill="#ffb72b" stroke="#7c3a0a" stroke-width="1.5"/>',
 piano:'<rect x="4" y="18" width="34" height="24" rx="4" fill="#fff" stroke="#14204a" stroke-width="2.5"/><path d="M12.5 18v24M21 18v24M29.5 18v24" stroke="#14204a" stroke-width="2"/><rect x="9.5" y="18" width="6" height="13" rx="1.5" fill="#14204a"/><rect x="26.5" y="18" width="6" height="13" rx="1.5" fill="#14204a"/><path d="M40 4 V16" stroke="#ffb72b" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="37" cy="16.5" rx="4" ry="3" fill="#ffb72b"/><path d="M40 4 q5 2 4 7" stroke="#ffb72b" stroke-width="2.6" fill="none" stroke-linecap="round"/>'};
const SUBART={math:'svg',piano:'svg',writing:'svg',reading:'svg',bible:'jpg',worldview:'jpg',science:'jpg',history:'jpg'};const CHECK=()=>h('span',{class:'check',html:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#17a34a"/><path d="M6.5 12.5l3.5 3.5 7-8" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'});
const SUBCOL={sprout:['#c2477a','#fcebf2'],phonics:['#c2410c','#fdf0e6'],math:['#2563eb','#eaf2ff'],reading:['#17b3a1','#e6f9f6'],writing:['#ff6b4a','#fff0ec'],bible:['#7c3aed','#f3ecff'],worldview:['#0e7490','#e3f4f8'],science:['#17a34a','#e8f8ee'],history:['#b45309','#fdf0e1'],piano:['#14204a','#eef1f8']};
const BLURB={sprout:'Colors, shapes, numbers and letters',phonics:'Sounds, words and sentences',math:'Math Quest',reading:'Read and tell back',writing:'Print your worksheet',bible:'Verse and catechism',worldview:'Seeing life through God\'s Word',science:'Explore God\'s world',history:'Long ago and far away',piano:'Psalter Piano'};
const SAY={sprout:'Little lessons! Let\'s learn.',phonics:'Learn to read! Let\'s learn our sounds.',math:'Math! Tap to play.',reading:'Reading time!',writing:'Writing! Print your worksheet.',bible:'Bible and catechism!',worldview:'Worldview! Let\'s see the world through God\'s Word.',science:'Science! Let\'s explore.',history:'History! Let\'s go back in time.',piano:'Piano! Let\'s play.'};

/* ---------- screens ---------- */
function greeting(){const h_=new Date().getHours();return h_<12?'Good morning':h_<17?'Good afternoon':'Good evening';}
function vt(fn,from,toSel){return window.OakMotion?OakMotion.run(fn,fn===picker,from,toSel):fn();}
function picker(){
  clear();history.replaceState(null,'',location.pathname);document.title='Oak Tree';
  const wk=OAK.weekAcorns(),g=C.grove,gp=Math.max(0,Math.min(100,Math.round(wk/g.goal*100)));
  app.append(
    h('header',{class:'brand'},h('span',{class:'badge',html:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#14204a"/><path d="M22 40 L23 28 L25 28 L26 40Z" fill="#c98a5a"/><circle cx="17" cy="22" r="8" fill="#2f8f5b"/><circle cx="31" cy="22" r="8" fill="#2f8f5b"/><circle cx="24" cy="15" r="9" fill="#4eb878"/>'+nut(24,30,'#ffb72b',.8)+'</svg>'}),
      h('div',{},h('h1',{},SCHOOL_MARK),h('p',{},SCHOOL))),
    (window.SALE&&SALE.board())||'',
    h('p',{class:'who'},greeting()+'. Who\'s at school today?'),
    h('div',{class:'kids'},...Object.entries(KIDS).map(([k,v])=>{const K=OAK.kidOf(OAK.load(),k),st=OAK.stage(OAK.grown(k,K)),D=OAK.today(k),plan=OAK.needs(k,D),done=plan.filter(s=>D[s]&&D[s].done).length;
      return h('button',{class:'kid','data-k':k,style:'--kc:'+v.color,on:{click:e=>vt(()=>school(k),e.currentTarget.querySelector('.scene'),'.hero-scene')}},h('span',{class:'sr-only'},done+' of '+plan.length+' done today, '),
        scene(k,OAK.grown(k,K),done),
        h('span',{class:'kname'},v.name),
        h('span',{class:'kmeta'},acornPill(OAK.balance(K)),streakPill(OAK.streak(k)),h('span',{class:'stage'},st.name)),
        h('span',{class:'seg'},...plan.map(s=>h('i',{class:D[s]&&D[s].done?'on':''}))));})),
    h('section',{class:'grove'},h('div',{class:'grove-top'},h('b',{},'Family Grove'),h('span',{},h('b',{class:wk<0?'owed':''},wk.toLocaleString()),' / '+g.goal.toLocaleString()+' acorns this week')),
      h('div',{class:'bar'},h('i',{style:'width:'+gp+'%'})),h('p',{},wk>=g.goal?'You did it together: '+g.prize+'!':'Together toward: '+g.prize)),
    h('p',{class:'verse-foot'},'"Oaks of righteousness, the planting of the LORD." Isaiah 61:3'),
    h('button',{class:'gear',on:{click:momDad}},ico('lock'),'For Mom & Dad'+(n=>n?' ('+n+' receipt'+(n>1?'s':'')+' to check)':'')(OAK.requests().length)));
}
let lastSeen={};try{lastSeen=JSON.parse(sessionStorage.getItem('oakSeen'))||{};}catch(e){}
// red badge on Math until she has opened Beanstalk once (Andres 12/25); math.html has the matching one on the game
const unseen=(p,k)=>{try{const s=JSON.parse(localStorage.getItem(p+k))||{};return !s.seen&&!Object.keys(s.best||{}).length;}catch(e){return false;}};
const newGame=k=>!OAK.rest(k,'stalk')&&unseen('oakStalk:',k),newHeist=k=>k==='cady'&&!OAK.rest(k,'heist')&&unseen('oakHeist:',k),newTiles=k=>k==='ada'&&!OAK.focus(k)&&unseen('oakTiles:',k);
const newGames=k=>newGame(k)+newHeist(k)+newTiles(k)+OAK.newArcade(k)+OAK.newNewton(k);
// Agatha has no Math menu, so her games sit under her lessons (Andres 12/27). They are for fun: not counted in her school day
function gameTiles(k){const A=OAK.arcade(),z=OAK.nap(k),r=OAK.rest(k,'arcade'),go=u=>()=>{location.href=u+'?kid='+k;};
  return [['newton','Newton Jr.',z?'Napping. He wakes up '+z.at:'He needs you! Make his wishes come true',OAK.newNewton(k),go('newton.html'),z?'Newton Junior is napping. Come back later.':'Newton Junior! He needs you.'],[A.id,A.name,r?'Resting. Opens '+r.at:'Today\u2019s game',OAK.newArcade(k),go('arcade.html'),r?A.name+' is resting. Come back later.':A.name+'! Tap to play.']].map(([id,name,blurb,fresh,open_,line])=>{
    const sp=h('span',{class:'speak',role:'button','aria-label':'Hear '+name,html:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'});
    sp.addEventListener('click',e=>{e.stopPropagation();say(k,line);});
    return h('button',{class:'subj game'+((id==='newton'?z:r)?' asleep':''),'data-game':id,style:'--sc:#c2477a;--st:#fcebf2',on:{click:open_}},fresh?h('span',{class:'newdot'},'1',h('span',{class:'sr-only'},' new game')):null,
      h('span',{class:'ic',html:`<svg viewBox="0 0 64 64" aria-hidden="true">${OAK.ART[id]}</svg>`}),h('span',{class:'tx'},h('b',{},name),h('span',{class:'blurb'},blurb)),sp);});}
let homeDay=OAK.day();document.addEventListener('visibilitychange',()=>{const d=OAK.day(),k=new URLSearchParams(location.search).get('kid');if(document.hidden||d===homeDay)return;homeDay=d;if(k&&KIDS[k]&&app.querySelector('.subjects'))school(k);});   // left open overnight: show today
function school(k){
  clear();history.replaceState(null,'','?kid='+k);OAK.catchUp(k);
  const v=KIDS[k],K=OAK.kidOf(OAK.load(),k),st=OAK.stage(OAK.grown(k,K)),D=OAK.today(k),plan=OAK.subjectsFor(k);
  const need=OAK.needs(k),done=need.filter(s=>D[s]&&D[s].done).length,left=need.length-done,todayA=plan.reduce((a,s)=>a+((D[s]&&D[s].acorns)||0),0)+(D._bonus||0),W=OAK.waiting(k),wLes=W.filter(x=>!x.all).length,wSum=W.reduce((n,x)=>n+x.n,0),toCheck=()=>SCHOOL_APP.basketPage(k);
  const pct=st.next?Math.round((OAK.grown(k,K)-st.from)/(st.next-st.from)*100):100;
  const next=need.find(s=>!(D[s]&&D[s].done)),path=OAK.focus(k),shut=s=>!!path&&s!==path&&!(D[s]&&D[s].done);
  document.title=v.name+'\'s School';
  const R=D._round||1,R2=R>1,X=OAK.times(R),NTH=['','First','Second','Third','Fourth'],TIMES={2:'double',4:'four times the',8:'eight times the'};
  const hello=left===0?(R2?NTH[R]+' day done, '+v.name+'!':'School\'s done, '+v.name+'!'):R2&&!done?NTH[R]+' day, '+TIMES[X]+' acorns!':done?'Keep going, '+v.name+'!':greeting()+', '+v.name+'!';
  const tr=scene(k,OAK.grown(k,K),done,{cls:'hero-scene',total:need.length});
  tr.addEventListener('click',()=>{tr.classList.remove('shake');void tr.offsetWidth;tr.classList.add('shake');chirp(k);});
  app.className=v.pre?'pre-reader':'';
  appendAll(
    h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Switch child',on:{click:()=>vt(picker,document.querySelector('.hero-scene'),'.kid[data-k="'+k+'"] .scene')}},ico('back')),h('h1',{},v.name+'\'s day'),h('button',{class:'bal-btn'+(path?' off':''),on:{click:()=>path?first(k,path):SCHOOL_APP.shop&&SCHOOL_APP.shop(k)}},acornPill(OAK.balance(K)),h('span',{class:'sr-only'},path?' acorns, the shop opens when school is done':' acorns, open the shop')),streakPill(OAK.streak(k))),
    window.SALE?SALE.board(k):null,
    h('section',{class:'hero',style:'--kc:'+v.color},tr,h('div',{class:'hero-tx'},
      h('p',{class:'hello'},hello.replace(/!$/,''),v.pre?h('button',{class:'hello-say','aria-label':'Hear it again',on:{click:()=>say(k,hello+(next?' Next up: '+OAK.SUBJ[next].name+'.':''))}},ico('spk')):null),
      h('p',{class:'sub'},st.next?'Earn '+(st.next-OAK.grown(k,K))+' more acorns to grow a '+st.nextName:'Your oak is fully grown'),
      h('div',{class:'grow',role:'progressbar','aria-label':'Tree growth','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':String(Math.round(pct))},h('i',{style:'width:'+pct+'%'})),
      h('p',{class:'today'},h('span',{},done+' of '+need.length+' done'),h('span',{class:'dot'},'·'),h('span',{html:ACORN}),h('b',{},'+'+todayA+(R2?' on day '+R:' today')),wSum?h('button',{class:'wait-link',on:{click:toCheck}},wSum+' waiting for Mom or Dad'):null,
        R2?h('span',{class:'pill gold-soft'},'×'+X+' acorns'):null,left===1?h('span',{class:'pill gold-soft'},'1 left for +'+OAK.PAY.allDone*X+'!'):null),
      next?h('button',{class:'big hero-go',on:{click:()=>open(k,next)}},'Start '+OAK.SUBJ[next].name,ico('next')):wLes?h('button',{class:'big hero-go',on:{click:toCheck}},'Mom or Dad: check '+wLes+' lesson'+(wLes>1?'s':'')):null)),
    window.SCHOOL_APP&&SCHOOL_APP.inboxCard?SCHOOL_APP.inboxCard(k):null,
    OAK.mathFirst(k)?h('div',{class:'card day2'},h('p',{class:'q sm'},'Pass math to open Day '+(R+1)),h('p',{class:'hint'},'Get 80% on the math lesson you are up to. Then the next day of school opens, with '+(R<2?'double acorns':TIMES[X*2].replace(' the','')+' the acorns')+'.'),
      h('button',{class:'big gold',on:{click:()=>open(k,'math')}},'Go to math')):null,
    OAK.canNextRound(k)?h('div',{class:'card day2'},h('p',{class:'q sm'},'Want to keep going?'),h('p',{class:'hint'},'Do a whole '+NTH[R+1].toLowerCase()+' day of school today and every acorn counts '+(R<2?'double':TIMES[X*2].replace(' the',''))+'.'+(OAK.sale()&&plan.includes('piano')?' Piano is excused.':'')),
      h('button',{class:'big gold',on:{click:()=>{if(OAK.nextRound(k)){school(k);}}}},'Start Day '+(R+1)+': '+(R<2?'double':X*2+' times the')+' acorns')):null,
    h('div',{class:'subjects'},...plan.map(s=>{const r=D[s]||{},fin=!!r.done,no=shut(s),[col,tint]=SUBCOL[s],t=OAK.tgt(k,s);
      const tile=h('button',{class:'subj'+(fin?' done':'')+(s===next?' next':'')+(no?' shut':''),'aria-disabled':no?'true':null,style:`--sc:${col};--st:${tint}`,on:{click:()=>no?first(k,path):open(k,s)}},
        !v.pre&&s===next?h('span',{class:'nextup'},'Next'):null,
        s==='math'&&newGames(k)?h('span',{class:'newdot'},String(newGames(k)),h('span',{class:'sr-only'},newGames(k)>1?' new games':' new game')):null,
        (SUBART[s]?h('span',{class:'ic art'},h('img',{src:'art/sub_'+s+'.'+SUBART[s],alt:'',width:'56',height:'56',decoding:'async'}),fin?CHECK():null):h('span',{class:'ic',html:`<svg viewBox="0 0 48 48" aria-hidden="true">${ICON[s]}</svg>`},fin?h('span',{class:'check',html:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#17a34a"/><path d="M6.5 12.5l3.5 3.5 7-8" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'}):null)),
        h('span',{class:'tx'},h('b',{},OAK.SUBJ[s].name),h('span',{class:'blurb'},fin?(r.hold?'Done · Mom or Dad will check it':r.passed?'Done'+(r.prompt?' · right on time':''):'Done · try again for +'+OAK.PAY.pass*X):no?(need.includes(s)?'Opens after '+OAK.SUBJ[need.slice(0,need.indexOf(s)).reverse().find(x=>!(D[x]&&D[x].done))||path].name:'Opens when school is done'):BLURB[s]+' · about '+t.target+' min')),
        v.pre?null:no?h('span',{class:'shut-ic'},ico('lock')):h('span',{class:'pay'+(fin&&!r.hold?' got':'')},r.hold?r.hold.n+' waiting':fin?'✓ +'+(r.acorns||0):R2&&OAK.sale()?h('s',{},'+'+(OAK.PAY.done+OAK.PAY.pass+OAK.PAY.prompt)):null,r.hold||fin?null:'+'+(OAK.PAY.done+OAK.PAY.pass+OAK.PAY.prompt)*X));
      if(v.pre){const sp=h('span',{class:'speak',role:'button','aria-label':'Hear '+OAK.SUBJ[s].name,html:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'});
        sp.addEventListener('click',e=>{e.stopPropagation();say(k,SAY[s]);});tile.append(sp);}
      return tile;}),...(k==='agatha'?gameTiles(k):[])),
    path?h('p',{class:'note path-note'},'One step at a time. Games and the shop open when school is done.'):window.SCHOOL_APP&&window.SCHOOL_APP.shopBtn?window.SCHOOL_APP.shopBtn(k):null,
    h('p',{class:'note'},'Each subject: finish +'+OAK.PAY.done+', done well +'+OAK.PAY.pass+', right the first time and on time +'+OAK.PAY.prompt+'. Finish '+(OAK.sale()&&plan.includes('piano')?'everything but piano':'every subject')+' for a +'+OAK.PAY.allDone+' bonus.'+(R2?' Day '+R+': every acorn counts '+(X>2?X+' times':'double')+'.':(OAK.sale()&&plan.includes('piano')?' Finish everything but piano':' Finish every subject')+(k==='cady'?' and pass math':'')+' to unlock a second day at double acorns.')+(OAK.sale()&&plan.includes('piano')?' Piano is extra credit today.':'')+' Weekends never break a streak.'));
  if(window.OakMotion){OakMotion.rows(k);OakMotion.counter(k,OAK.balance(K),app.querySelector('.top .acorns b'));}
  // acorns earned since this screen was last shown (math and piano finish on their own pages)
  const prev=lastSeen[k];lastSeen[k]=K.acorns;try{sessionStorage.setItem('oakSeen',JSON.stringify(lastSeen));}catch(e){}
  if(prev!=null&&K.acorns>prev)setTimeout(()=>floatGain(K.acorns-prev),350);
  if(prev!=null&&K.acorns>prev&&done){tr.classList.add('grew');const sa=tr.querySelectorAll('.slot-ac');if(sa.length)sa[sa.length-1].classList.add('land');}
  if(left===0&&!D._seen){const s=OAK.load(),dd=OAK.kidOf(s,k).days[OAK.day()];dd._seen=1;OAK.save(s);setTimeout(()=>celebrate(k),prev!=null&&K.acorns>prev?900:250);}
  say(k,hello+(next?' Next up: '+OAK.SUBJ[next].name+'.':''));
  warm(plan.filter(s=>!(D[s]&&D[s].done)));
}
/* fetch today's lessons while the home screen is up, so they open at once and survive a Wi-Fi drop */
function warm(subs){setTimeout(async()=>{for(const s of subs)if(window.OAK_SUBJECTS&&['science','history','worldview'].includes(s)&&!OAK_SUBJECTS.has(s))try{await OAK_SUBJECTS.ensure(s);}catch(e){return;}},1200);}
function floatGain(n){const p=$('.top .acorns');if(!p)return;p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop');
  const f=h('span',{class:'float'},'+'+n);p.append(f);setTimeout(()=>f.remove(),1400);}
let AC=null;function tone(f,t0,d=.18,type='sine',g=.12){if(S_MUTE())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(0,AC.currentTime+t0);v.gain.linearRampToValueAtTime(g,AC.currentTime+t0+.01);v.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t0+d);o.connect(v).connect(AC.destination);o.start(AC.currentTime+t0);o.stop(AC.currentTime+t0+d+.05);}catch(e){}}
const S_MUTE=()=>!!C.mute;
function chirp(k){if(k==='ada'){tone(2200,0,.08,'sine',.06);tone(2700,.1,.1,'sine',.06);}else if(k==='soren'){tone(180,0,.15,'triangle',.12);tone(140,.16,.2,'triangle',.12);}else{tone(1320,0,.12,'sine',.07);tone(1760,.12,.18,'sine',.07);}}
function marimba(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,i*.12,.35,'triangle',.14));}
function celebrate(k){
  const v=KIDS[k],K=OAK.kidOf(OAK.load(),k),D=OAK.today(k),plan=OAK.subjectsFor(k),R=D._round||1,X=OAK.times(R);
  const rows=[['Subjects finished',plan.reduce((a,s)=>a+((D[s]&&D[s].done)?OAK.PAY.done*X:0),0)],['Done well',plan.reduce((a,s)=>a+((D[s]&&D[s].passed)?OAK.PAY.pass*X:0),0)],['Right on time',plan.reduce((a,s)=>a+((D[s]&&D[s].prompt)?OAK.PAY.prompt*X:0),0)],['All-done bonus',D._allB!=null?D._allB:(D._all?(D._bonus||0):0)],['Challenges and jobs',plan.reduce((a,s)=>a+(D[s]?D[s].b||(D[s].hold||{}).b||0:0),0)+(D._allB!=null?(D._bonus||0)-(D._hold?0:D._allB):(D._all?0:(D._bonus||0)))]].filter(r=>r[1]);
  const total=rows.reduce((a,r)=>a+r[1],0),wait=(D._hold||0)+plan.reduce((a,s)=>a+((D[s]&&D[s].hold)||{n:0}).n,0);
  const shower=h('div',{class:'shower','aria-hidden':'true'},...Array.from({length:18},(_,i)=>h('span',{style:`left:${(i*53)%100}%;animation-delay:${(i%6)*.12}s;animation-duration:${2+(i%4)*.3}s`,html:i%3?ACORN:'<svg viewBox="0 0 24 24"><path d="M12 2c-5 3-7 9-4 15 2 3 5 4 6 5 2-6 4-13-2-20z" fill="#4eb878"/></svg>'})));
  const close=()=>OakMotion.close(m);
  const m=h('div',{class:'modal',role:'dialog','aria-label':'School is done'},shower,h('div',{class:'cele'},
    scene(k,OAK.grown(k,K),plan.length,{cls:'halo'}),
    h('h2',{},(R>1?'Day '+R+' Done, ':'School\'s Done, ')+v.name+'!'),h('p',{class:'sub'},'You stood tall like a mighty oak today.'),
    h('div',{class:'tally'},...rows.map(([a,b])=>h('div',{},h('span',{},a),h('b',{},'+'+b))),h('div',{class:'sum'},h('span',{},R>1?'Day '+R+' total':'Total today'),h('b',{},'+'+total+' acorns'))),
    wait?h('p',{class:'sub'},(wait<total?wait+' of them wait':'They wait')+' for Mom or Dad to check your work.'):null,
    OAK.streak(k)>1?h('p',{class:'streakline',html:FLAME+' '+OAK.streak(k)+' school days in a row!'}):null,
    h('p',{class:'ribbon'},'"Oaks of righteousness, the planting of the LORD." Isaiah 61:3'),
    h('button',{class:'big gold',on:{click:close}},'Admire My Tree'),
    h('button',{class:'big ghost',on:{click:()=>{close();picker();}}},'Switch to Another Child')));
  document.body.append(m);marimba();say(k,'School is done, '+v.name+'! '+(wait?'Your acorns are waiting for Mom or Dad.':'You earned '+total+' acorns today.'));
}
/* a locked tile: point at the step she is on */
function first(k,s){const go=app.querySelector('.hero-go');say(k,'First, '+OAK.SUBJ[s].name+'.');if(!go)return;go.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});go.focus({preventScroll:true});}
function open(k,s){
  const p=OAK.focus(k),was=OAK.today(k)[s];if(p&&s!==p&&!(was&&was.done))return school(k);
  OAK.start(k,s);
  if(s==='math')return location.href='math.html?kid='+k;
  if(s==='piano')return location.href='piano/?kid='+k;
  const X=window.SCHOOL_APP,render={phonics:(k,s)=>X.phonics?X.phonics(k):timed(k,s),sprout:(k,s)=>X.sprout?X.sprout(k):timed(k,s),bible,writing,reading:X.reading||timed,science:X.lesson||timed,history:X.lesson||timed,worldview:X.lesson||timed}[s];
  window.OakMotion?OakMotion.run(()=>render(k,s)):render(k,s);
}
function sheet(k){return h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back to school',on:{click:()=>school(k)}},ico('back')),h('h1',{},''));}
function finished(k,s,o){
  const time=window.OAK_TIME&&OAK_TIME.take(k,s);if(time)o={...o,time,...(time.why!=null&&!o.pin?{hold:1}:{})};   // stopped early: it always waits for a parent, with the child's answer (unless a parent just finished it with the PIN)
  const r=OAK.finish(k,s,o);clear();
  // straight on to the next subject; a lesson that needs another try, or a finished day, goes home first
  const plan=OAK.needs(k),D=OAK.today(k),next=r.pass?plan.find(x=>!(D[x]&&D[x].done)):null;
  const X=r.mult||1,lines=[];if(r.done)lines.push('Finished +'+OAK.PAY.done*X);if(r.passed)lines.push('Done well +'+OAK.PAY.pass*X);if(r.prompt)lines.push('Right on time +'+OAK.PAY.prompt*X);
  app.append(h('div',{class:'card done-card'},h('div',{class:'stamp',html:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#17a34a"/><path d="M6.5 12.5l3.5 3.5 7-8" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'}),
    h('h2',{},r.pass?'Great work!':'Good try! Practice and go again'),
    r.acorns?h('p',{class:'gain',html:ACORN+' +'+r.acorns+' acorns'}):null,r.held?h('p',{class:'gain',html:ACORN+' '+r.held+' acorns waiting'}):null,r.held?h('p',{class:'sub'},'Mom or Dad will check it with the rest of today\'s work.'):null,r.acorns||r.held?null:h('p',{class:'sub'},'No new acorns this time. You already earned them today.'),
    lines.length?h('p',{class:'sub'},lines.join(' · ')):null,
    r.grew?h('p',{class:'grew'},'Your tree grew into a '+r.grew.name+'!'):null,
    r.friend?h('p',{class:'grew'},'A '+r.friend[2]+' moved into your tree!'):null,
    ...(next?[h('button',{class:'big gold',on:{click:()=>open(k,next)}},'Next: '+OAK.SUBJ[next].name,ico('next')),h('button',{class:'big ghost',style:'margin-top:10px',on:{click:()=>school(k)}},'Back to my school')]
      :[h('button',{class:'big gold',on:{click:()=>school(k)}},'Back to my school')])));
  if(r.acorns||r.held){tone(880,0,.12,'triangle',.1);tone(1320,.1,.2,'triangle',.1);}
  say(k,r.pass?(r.held?'Great work! '+r.held+' acorns are waiting for Mom or Dad.':'Great work! You earned '+r.acorns+' acorns.')+(next?' Next up: '+OAK.SUBJ[next].name+'.':''):'Good try. Let\'s practice and go again.');
  try{lastSeen[k]=OAK.kidOf(OAK.load(),k).acorns;sessionStorage.setItem('oakSeen',JSON.stringify(lastSeen));}catch(e){}
}

/* ---------- Bible & Catechism review (5 minutes) ---------- */
function bible(k){
  clear();const kc=KC(k),n=Math.min(kc.learned,WSC.length);
  // spaced review: box 1 every day, box 2 every 2 days, box 3 every 4 days; newest learned question always included
  const dayN=OAK.dayNum(), box=kc.box;
  let due=[];for(let i=0;i<n;i++){const b=box[i]||1;if(dayN%[1,1,2,4][b]===0)due.push(i);}
  const newest=n-1;due=due.filter(i=>i!==newest).sort(()=>Math.random()-.5).slice(0,8);if(n)due.unshift(newest);
  // at least 10 items: top up with other learned questions
  for(const i of [...Array(n).keys()].sort(()=>Math.random()-.5)){if(due.length>=9)break;if(!due.includes(i))due.push(i);}
  const items=[{t:'verse'},...due.map(i=>({t:'q',i}))];
  let idx=0;const res=items.map(()=>null); // the child's own result per item; a parent confirms each one at the end
  const body=h('div');app.append(sheet(k),body);app.querySelector('.top h1').textContent='Bible & Catechism';
  const learn=oks=>{items.forEach((x,j)=>{if(x.t==='q')box[x.i]=oks[j]?Math.min(3,(box[x.i]||1)+1):1;});kc.box=box;saveC();};
  const parentCheck=()=>{ // a grown-up heard them; their marks are the grade
    body.innerHTML='';
    body.append(gradeSheet({title:'Bible & Catechism, '+KIDS[k].name,editable:'Tap any line to change it. Mark right only what '+KIDS[k].name+' said correctly from memory.',
      rows:items.map((x,j)=>({q:x.t==='verse'?'Verse, '+C.verse.ref:'Q'+(x.i+1)+'. '+WSC[x.i][0],ok:!!res[j],note:x.t==='verse'?C.verse.text:WSC[x.i][1]})),
      onPass:rows=>{learn(rows.map(r=>r.ok));finished(k,'bible',{pass:true});},
      onRetry:rows=>{items.forEach((x,j)=>{if(x.t==='q'&&!rows[j].ok)box[x.i]=1;});kc.box=box;saveC();bible(k);}}));
  };
  const step=()=>{const previous=OakMotion.widths(body);const render=()=>{drawStep();OakMotion.progress(previous,body);};return body.childElementCount?OakMotion.soft(render,body):render();};
  const drawStep=()=>{body.innerHTML='';if(idx>=items.length){const got=res.filter(x=>x).length;
      body.append(h('div',{class:'card qa'},h('p',{class:'tag'},'Bible & Catechism'),h('p',{class:'q sm'},KIDS[k].pre?'You said them all.':got+' of '+items.length+' built with no mistakes.'),
        ...(KIDS[k].pre||got>=Math.ceil(items.length*.8)?[h('p',{class:'hint'},'Keep them in your memory. Mom or Dad will ask you to say them.'),h('button',{class:'big gold',on:{click:()=>{learn(KIDS[k].pre?items.map(()=>true):res);finished(k,'bible',KIDS[k].pre?{pass:true,hold:1}:{pass:true,hold:1,pct:got/items.length});}}},'Finish')]
          :[h('p',{class:'hint'},'You need '+Math.ceil(items.length*.8)+' to finish. Go through them once more.'),h('button',{class:'big gold',on:{click:()=>{items.forEach((x,j)=>{if(x.t==='q'&&!res[j])box[x.i]=1;});kc.box=box;saveC();bible(k);}}},'Try again'),h('div',{style:'height:10px'}),pwBtn('Say them to Mom or Dad instead',()=>parentCheck(),'big ghost')])));return;}
    const it=items[idx];const prog=h('div',{class:'steps'},...items.map((x,j)=>h('span',{class:'st'+(j<idx?' did':j===idx?' now':'')},h('i',{},j<idx?'\u2713':String(j+1)),h('span',{},x.t==='verse'?'Verse':'Question'))));
    if(it.t==='verse'){
      const words=C.verse.text.split(/\s+/);
      if(KIDS[k].pre||!words.some(w=>w.replace(/\W/g,'').length>3)){body.append(prog,h('div',{class:'card qa'},h('p',{class:'tag'},'Memory verse, '+C.verse.ref),h('p',{class:'q'},'Say the verse with Mom or Dad.'),
          h('button',{class:'big ghost',on:{click:()=>say(k,C.verse.text+'. '+C.verse.ref)}},ico('spk'),'Hear it'),
          h('button',{class:'big gold',on:{click:()=>{idx++;step();}}},'Next')));
        say(k,'Memory verse. '+C.verse.text+'. '+C.verse.ref);return;}
      // readers: fill the missing words
      const blanks=[...words.keys()].filter(i=>words[i].replace(/\W/g,'').length>3).sort(()=>Math.random()-.5).slice(0,Math.min(k==='cady'?4:3,words.length));
      const filled={};let miss=0;
      const line=h('p',{class:'verse'}),chips=h('div',{class:'chips'});
      const draw=()=>{line.innerHTML='';const nxt=blanks.slice().sort((a,b)=>a-b).find(b=>!filled[b]);words.forEach((w,i)=>{line.append(blanks.includes(i)?h('span',{class:'blank'+(filled[i]?' ok':'')+(i===nxt?' cur':'')},filled[i]?w:'\u00a0'):w,' ');});
        if(blanks.every(i=>filled[i]))setTimeout(()=>{res[idx]=!miss;idx++;step();},900);};
      (()=>{const W=x=>words[x].replace(/[^\w']/g,'').toLowerCase(),ord=blanks.slice().sort((a,b)=>a-b).map(W),same=a=>a.every((v,j)=>W(v)===ord[j]);let sh=blanks.slice().sort(()=>Math.random()-.5);for(let t=0;t<12&&sh.length>1&&same(sh);t++)sh.sort(()=>Math.random()-.5);if(sh.length>1&&same(sh)){const r=sh.slice().reverse();if(!same(r))sh=r;}return sh;})().forEach(i=>chips.append(h('button',{class:'chip',on:{click:e=>{const nx=blanks.filter(j=>!filled[j]).sort((a,b)=>a-b)[0];const norm=x=>words[x].replace(/[^\w']/g,'').toLowerCase();if(nx!=null&&norm(nx)===norm(i)){filled[nx]=1;e.target.disabled=true;e.target.classList.add('ok');draw();}else{miss++;e.target.classList.add('bad');setTimeout(()=>e.target.classList.remove('bad'),400);}}}},words[i].replace(/[^\w']/g,''))));
      body.append(prog,h('div',{class:'card qa'},h('p',{class:'tag'},'Memory verse, '+C.verse.ref),h('p',{class:'q'},'Tap the missing words in order.'),line,chips),h('button',{class:'big ghost',style:'margin-top:12px',on:{click:()=>window.OAKVOICE&&OAKVOICE.speak(C.verse.text+'. '+C.verse.ref)}},ico('spk'),'Hear the verse'));draw();return;}
    const[q,a]=WSC[it.i];
    if(KIDS[k].pre){ // can't read yet: hear it, say it to a grown-up, who marks it at the end
      body.append(prog,h('div',{class:'card qa'},h('p',{class:'tag'},'Catechism question '+(it.i+1)),h('p',{class:'q'},q),h('p',{class:'hint'},'Say the answer to Mom or Dad.'),
        h('button',{class:'big ghost',on:{click:()=>say(k,'Question '+(it.i+1)+'. '+q)}},ico('spk'),'Hear the question'),
        h('button',{class:'big gold',style:'margin-top:12px',on:{click:()=>{idx++;step();}}},'Next')));
      say(k,'Question '+(it.i+1)+'. '+q);return;}
    // readers: the answer stays hidden; rebuild it from memory, key words in order, with decoys
    const norm=w=>w.toLowerCase().replace(/[^a-z'-]/g,'').replace(/^-+|-+$/g,'').replace(/'s$/,'');
    const qw=new Set(q.split(/\s+/).map(norm));
    const words=a.split(/\s+/),want=k==='cady'?6:5;
    let keys=[...words.keys()].filter(i=>norm(words[i]).length>2&&!qw.has(norm(words[i])));
    if(keys.length<3)keys=[...words.keys()].filter(i=>norm(words[i]).length>3);
    const seen=new Set(),blanks=[];
    keys.sort((x,y)=>norm(words[y]).length-norm(words[x]).length).forEach(i=>{const w=norm(words[i]);if(blanks.length<want&&!seen.has(w)){seen.add(w);blanks.push(i);}});
    blanks.sort((x,y)=>x-y);
    const mine=new Set(words.map(norm)),pool=[];
    WSC.forEach(([,b],j)=>{if(j!==it.i)b.split(/\s+/).forEach(w=>{const n=norm(w);if(n.length>3&&!mine.has(n)&&!pool.includes(n))pool.push(n);});});
    const decoys=pool.sort(()=>Math.random()-.5).slice(0,k==='cady'?3:2);
    const filled={};let miss=0;
    const line=h('p',{class:'verse'}),chips=h('div',{class:'chips'});
    const draw=()=>{line.innerHTML='';const nxt=blanks.find(b=>!filled[b]);words.forEach((w,i)=>{line.append(blanks.includes(i)?h('span',{class:'blank'+(filled[i]?' ok':'')+(i===nxt?' cur':'')},filled[i]?w:' '):w,' ');});
      if(blanks.every(i=>filled[i]))setTimeout(()=>{res[idx]=!miss;if(miss)say(k,a);idx++;step();},miss?2200:900);};
    [...blanks.map(i=>norm(words[i])),...decoys].sort(()=>Math.random()-.5).forEach(w=>chips.append(h('button',{class:'chip',on:{click:e=>{
      const nx=blanks.find(b=>!filled[b]);
      if(nx!=null&&norm(words[nx])===w){filled[nx]=1;e.target.disabled=true;e.target.classList.add('ok');draw();}
      else{miss++;e.target.classList.add('bad');setTimeout(()=>e.target.classList.remove('bad'),400);}}}},w)));
    body.append(prog,h('div',{class:'card qa'},h('p',{class:'tag'},'Catechism question '+(it.i+1)),h('p',{class:'q'},q),h('p',{class:'hint'},'Say the answer out loud first. Then tap the missing words in order.'),line,chips),
      h('button',{class:'big ghost',style:'margin-top:12px',on:{click:()=>say(k,'Question '+(it.i+1)+'. '+q)}},ico('spk'),'Hear the question'));
    draw();say(k,'Question '+(it.i+1)+'. '+q);
  };step();
}

/* ---------- Writing: a printable sheet, then a grown-up checks it off ---------- */
function writing(k){
  clear();const kc=KC(k),n=Math.max(1,Math.min(kc.learned,WSC.length));
  const dayN=OAK.dayNum(), letter='ABCDEFGHIJKLMNOPQRSTUVWXYZ'[dayN%26];
  const vWords=C.verse.text.split(/\s+/), vShort=vWords.slice(0,k==='ada'?8:vWords.length).join(' ')+(k==='ada'&&vWords.length>8?' …':'');
  const qa=WSC[n-1], prompt=PROMPTS[dayN%PROMPTS.length], name=KIDS[k].name;
  const lines=(nL,cls='')=>h('div',{class:'lines '+cls},...Array.from({length:nL},()=>h('div',{class:'hl'})));
  const trace=(t,cls='')=>h('div',{class:'trace '+cls},h('span',{},t),h('div',{class:'hl'}));
  const page=h('article',{class:'ws ws-'+k},
    h('header',{},h('b',{},SCHOOL+' · Writing'),h('span',{},'Name: '+name+'     Date: '+new Date().toLocaleDateString())),
    k==='soren'?[h('h3',{},'Trace your name'),trace(name),trace(name),lines(1,'tall'),
        h('h3',{},'Letter of the day: '+letter+' '+letter.toLowerCase()),trace((letter+' ').repeat(5)+'  '+(letter.toLowerCase()+' ').repeat(5)),lines(1,'tall'),
        h('h3',{},'Draw something that starts with '+letter),h('div',{class:'draw'})]
    :k==='ada'?[h('h3',{},'Copy the verse ('+C.verse.ref+')'),trace(vShort,'mid'),lines(2,'mid'),
        h('h3',{},'Catechism '+n+': copy the answer'),h('p',{class:'src'},qa[1]),lines(3,'mid'),
        h('h3',{},'Write one sentence about your day'),lines(2,'mid')]
    :[h('h3',{},'Copywork: '+C.verse.ref),h('p',{class:'src'},C.verse.text),lines(3),
        h('h3',{},'Catechism '+n),h('p',{class:'src'},qa[0]+' '+qa[1]),lines(3),
        h('h3',{},'Write 3 to 5 sentences'),h('p',{class:'src'},prompt),lines(8)]);
  // the sheet takes real minutes; Cady (Andres 2026-12-28) also types her best sentence from it before it counts
  const R=window.OAK_RIGOR&&OAK_RIGOR.on(k)?OAK_RIGOR:null,done=R?(()=>{const box=R.sayBox({ask:'Type your best sentence from the sheet',min:8,button:'I finished my sheet',go:text=>finished(k,'writing',{pass:true,hold:1,say:text})});box[0].rows=2;const next=h('div',{class:'card qa'},h('p',{class:'q sm'},'Type your best sentence from the sheet.'),...box);next.hidden=true;return next;})():null;
  const T=OAK_TIME.card(k,'writing',{noun:'Writing',hint:'Get your sheet and a pencil first. The clock starts when you tap Start.',ready:'I finished my sheet',go:()=>{if(!done)return finished(k,'writing',{pass:true,hold:1});done.hidden=false;done.querySelector('textarea').focus({preventScroll:true});done.scrollIntoView({block:'center'});}});
  const tip=h('p',{class:'note',role:'status'},'Now tap Print in the menu.');tip.hidden=true;
  app.append(sheet(k),h('div',{class:'card'},h('p',{class:'q'},KIDS[k].pre?'Ask Mom or Dad to print your sheet.':'Print your writing sheet and write on it.'),
      h('button',{class:'big gold',on:{click:()=>{if(window.printSheet(page,name+' writing')){tip.hidden=false;say(k,'Now tap Print.');}}}},ico('print'),'Print my sheet'),tip,
      h('p',{class:'note'},'Neat and complete counts. Keep your sheet: Mom or Dad will look at it.')),h('div',{class:'card'},...T.clock),...T.finish,...(done?[done]:[]),
    h('div',{class:'preview'},page));
  app.querySelector('.top h1').textContent='Writing';say(k,'Ask Mom or Dad to print your writing sheet.');
}

/* ---------- Reading / Science: today's assignment with a timer, a grown-up checks it off ---------- */
function timed(k,s){
  clear();const kc=KC(k),tgt=OAK.tgt(k,s).target;
  const def=({reading:{cady:'Read your chapter book for '+tgt+' minutes, then tell Mom or Dad what happened.',ada:'Read your reader out loud to Mom or Dad for '+tgt+' minutes.',soren:'Read a picture book with Mom or Dad. Point to the words as they read.'},
    science:{cady:'Today\'s science reading or experiment. Draw and label one thing you learned.',ada:'Science time: look closely at something God made. Draw it and say three things about it.',soren:'Science time with Mom or Dad: go outside and find 3 things God made.'}}[s]||{})[k]||('Do today\'s '+OAK.SUBJ[s].name+' lesson with Mom or Dad.');
  const task=kc[s]||def;
  const r=OAK.today(k)[s]||{};const t0=r.start||Date.now();
  const clock=h('div',{class:'clock'},'0:00'),bar=h('div',{class:'grow'},h('i'));
  const tick=()=>{const sec=Math.floor((Date.now()-t0)/1000);clock.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');bar.firstChild.style.width=Math.min(100,sec/60/tgt*100)+'%';};
  const iv=setInterval(tick,1000);cleanup.push(()=>clearInterval(iv));tick();
  app.append(sheet(k),h('div',{class:'card'},h('p',{class:'tag'},'TODAY\'S '+s.toUpperCase()),h('p',{class:'q'},task),clock,bar,h('p',{class:'note'},'Goal: about '+tgt+' minutes.'),
    h('button',{class:'big gold',on:{click:()=>finished(k,s,{pass:true,hold:1})}},'I finished')));
  app.querySelector('.top h1').textContent=OAK.SUBJ[s].name;say(k,task);
}

/* ---------- grown-ups ---------- */
/* Parent PIN: chosen by Mom and Dad on first use, stored only as a salted SHA-256 hash on this device. */
const PWK='oakSchool.pw';
async function pwHash(pw,salt){const d=new TextEncoder().encode(salt+'|'+pw);const b=await crypto.subtle.digest('SHA-256',d);return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');}
async function pwSlow(pw,salt,it){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pw),'PBKDF2',false,['deriveBits']);
  return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode(salt),iterations:it},k,256))).map(x=>x.toString(16).padStart(2,'0')).join('');}
async function pwMake(pin){const salt=Array.from(crypto.getRandomValues(new Uint8Array(12))).map(x=>x.toString(16).padStart(2,'0')).join('');return JSON.stringify({pin:1,salt,hash:await pwHash(pin,salt)});}
/* Andres 12/23, again 12/28: replace the PIN already on a device, once, with the one Andres picked. Only a slow hash ships here (this file is public);
   the first correct entry swaps it for this device's own salted record. A PIN changed later in Settings stays. */
const PWSET={id:'2026-12-28-reset',it:1500000,salt:'f76b12766c77474a77369d8f6feeb84b',hash:'43ef5f7e8ec033be6b145cfd8b96a51c8191a79a145e3bf873481ae99a314a71'};
(function(){try{if(localStorage.getItem('oakSchool.pwSet')===PWSET.id)return;const r=pwRec();if(r&&r.pin)localStorage.setItem(PWK,JSON.stringify({pin:1,it:PWSET.it,salt:PWSET.salt,hash:PWSET.hash}));localStorage.setItem('oakSchool.pwSet',PWSET.id);}catch(e){}})();
function pwRec(){try{return JSON.parse(localStorage.getItem(PWK)||'null');}catch(e){return null;}}
/* PIN pad: 4-12 digits, on-screen keys only (no phone keyboard). */
function pinPad(title,onOk){let pin='',busy=false,doneOnce=false,gone=false;const ov=h('div',{class:'pw-ov',role:'dialog','aria-modal':'true','aria-label':title});
  const ttl=h('p',{class:'q'},title),dots=h('div',{class:'pin-dots','aria-live':'polite'}),msg=h('p',{class:'pw-msg','aria-live':'polite'});
  const draw=()=>{dots.textContent='';for(let i=0;i<Math.max(4,pin.length);i++)dots.append(h('i',{class:i<pin.length?'on':''}));dots.setAttribute('aria-label',pin.length+' digits');};
  const api={title:t=>{ttl.textContent=t;},err:m=>{msg.textContent=m;pin='';draw();},clear:()=>{msg.textContent='';pin='';draw();}};
  const close=()=>{gone=true;document.removeEventListener('keydown',kd);OakMotion.close(ov);};
  const ok=async()=>{if(busy||doneOnce)return;if(pin.length<4){msg.textContent='Use 4 to 12 digits.';return;}busy=true;let r=false;
    try{if(!(window.crypto&&crypto.subtle))throw new Error('nocrypto');r=await onOk(pin,api,()=>gone);}catch(e){msg.textContent='This browser cannot check PINs here. Open the school at its https address.';}
    busy=false;if(r&&!gone){doneOnce=true;close();}};
  const press=d=>{msg.textContent='';if(pin.length<12){pin+=d;draw();}};const back=()=>{pin=pin.slice(0,-1);draw();};
  const kd=e=>{let hit=true;if(/^[0-9]$/.test(e.key))press(e.key);else if(e.key==='Backspace')back();else if(e.key==='Enter')ok();else if(e.key==='Escape')close();else hit=false;if(hit){e.preventDefault();e.stopPropagation();}};
  document.addEventListener('keydown',kd);
  const key=(lab,fn,cls='')=>h('button',{class:'pin-k '+cls,'aria-label':lab==='⌫'?'Delete':lab,on:{click:fn}},lab);
  const pad=h('div',{class:'pin-pad'},...'123456789'.split('').map(d=>key(d,()=>press(d))),key('⌫',back,'pin-fn'),key('0',()=>press('0')),key('OK',ok,'pin-ok'));
  draw();ov.append(h('div',{class:'pw-box'},ttl,dots,msg,pad,h('button',{class:'big ghost',style:'margin-top:10px',on:{click:close}},'Cancel')));document.body.append(ov);}
function setPw(then){let first=null;pinPad('Choose a parent PIN (4 to 12 digits)',async(pin,ui,cancelled)=>{
  if(first===null){first=pin;ui.clear();ui.title('Type the same PIN again');return false;}
  if(pin!==first){first=null;ui.title('Choose a parent PIN (4 to 12 digits)');ui.err('Those did not match. Start again.');return false;}
  const salt=Array.from(crypto.getRandomValues(new Uint8Array(12))).map(x=>x.toString(16).padStart(2,'0')).join('');
  const hash=await pwHash(pin,salt);if(cancelled())return false;localStorage.setItem(PWK,JSON.stringify({pin:1,salt,hash}));if(then)then();return true;});}
/* an empty device that was never connected (new, or its icon was rebuilt): connect it first. It needs the family code, and nothing here can be changed without a PIN. */
function momDad(){const rec=pwRec();if((rec&&rec.pin)||!window.OAKSYNC||OAKSYNC.on())return parentGate(settings);
  clear();app.append(h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back',on:{click:picker}},ico('back')),h('h1',{},'Connect this iPad')),OAKSYNC.card(),
    h('button',{class:'big ghost',style:'margin-top:12px',on:{click:()=>parentGate(settings)}},'Open For Mom & Dad without connecting'));}
function parentGate(fn,title){let rec=pwRec();
  if((!rec||!rec.pin)&&window.OAKSYNC&&OAKSYNC.on()){localStorage.setItem(PWK,JSON.stringify({pin:1,it:PWSET.it,salt:PWSET.salt,hash:PWSET.hash}));rec=pwRec();}   // a wiped iPad that is connected to the family never lets a child choose the PIN
  if(!rec||!rec.pin)return setPw(fn); // records without pin:1 came from the short-lived letter password: ask for a PIN instead
  pinPad(title||'Parent PIN',async(pin,ui,cancelled)=>{const hv=rec.it?await pwSlow(pin,rec.salt,rec.it):await pwHash(pin,rec.salt);if(cancelled())return false;if(hv===rec.hash){if(rec.it){const own=await pwMake(pin);if(cancelled())return false;localStorage.setItem(PWK,own);}fn();return true;}ui.err('That is not the PIN.');return false;});}
/* Graded sheet: big score, a mark on every question; Finish only at 80%+, otherwise start over.
   rows:[{q,ok,note}]  editable: a grown-up taps a row to flip it (oral answers) */
function gradeSheet(o){
  const rows=o.rows.map(r=>Object.assign({},r)),wrap=h('div',{class:'card grade'});
  const draw=()=>{wrap.innerHTML='';const n=rows.filter(r=>r.ok).length,N=rows.length,pct=N?Math.round(100*n/N):0,pass=pct>=80;
    wrap.append(h('p',{class:'tag'},o.title||'Graded sheet'),
      h('div',{class:'g-score'+(pass?' pass':' fail')},h('b',{},n+' of '+N),h('span',{},pct+'%')),
      h('p',{class:'g-verdict'},pass?'Passed. 80% or more.':'Not yet. It takes 80% ('+Math.ceil(N*.8)+' of '+N+') to pass.'),
      ...(o.editable?[h('p',{class:'hint'},o.editable)]:[]),
      h('ol',{class:'g-list'},...rows.map((r,j)=>{const li=h('li',{class:r.ok?'ok':'no'},h('span',{class:'g-mark','aria-hidden':'true'},r.ok?'✓':'✗'),h('span',{class:'g-q'},r.q,r.note&&!r.ok?h('small',{},r.note):null),h('span',{class:'sr-only'},r.ok?'right':'wrong'));
        if(o.editable){li.setAttribute('role','button');li.tabIndex=0;const flip=()=>{rows[j].ok=!rows[j].ok;draw();};li.addEventListener('click',flip);li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}});}
        return li;})),
      pass?h('button',{class:'big gold',style:'margin-top:16px',on:{click:()=>o.onPass(rows)}},o.passLabel||'Finish'):
        h('button',{class:'big gold',style:'margin-top:16px',on:{click:()=>o.onRetry(rows)}},ico('back'),'Start over'));};
  draw();return wrap;}
function pwBtn(label,fn,cls='big gold'){return h('button',{class:cls+' pw-btn',on:{click:()=>parentGate(fn,label)}},ico('lock'),label.startsWith('Parent PIN')?'Ask Mom or Dad':label);}
function changePw(){const rec=pwRec();if(!rec||!rec.pin)return setPw(()=>alert('PIN saved.'));parentGate(()=>setPw(()=>alert('PIN changed.')),'Current PIN');}
/* Dark is the default. The switch is saved on this device and used by every page (each page's <head> reads it). */
function isDark(){try{return localStorage.getItem('oakSchool.theme')!=='light';}catch(e){return true;}}
function setTheme(on){try{localStorage.setItem('oakSchool.theme',on?'dark':'light');}catch(e){}const l=document.getElementById('dark');if(l)l.media=on?'screen':'not all';const t=document.querySelector('meta[name="theme-color"]');if(t)t.content=on?'#131614':'#fff6e3';}
function settings(){
  clear();
  const f=(label,el)=>h('label',{class:'fld'},h('span',{},label),el);
  const gg=h('input',{type:'number',min:50,value:C.grove.goal}),gz=h('input',{value:C.grove.prize}),mu=h('input',{type:'checkbox'}),dk=h('input',{type:'checkbox',on:{change:()=>setTheme(dk.checked)}});mu.checked=!C.mute;dk.checked=isDark();
  const vr=h('input',{value:C.verse.ref}),vt=h('textarea',{rows:3},C.verse.text);
  const per=Object.entries(KIDS).map(([k,v])=>{const kc=KC(k);const ln=h('input',{type:'number',min:1,max:WSC.length,value:kc.learned}),X=window.SCHOOL_APP,P=(OAK.kidOf(OAK.load(),k).prog)||{},PR=P.reading||{b:0,c:1},books=(X.READING&&X.READING[k]&&X.READING[k].books)||[],L=window.LESSONS||{};
    const bk=h('select',{},...books.map((b,i)=>{const o=h('option',{value:String(i)},b.t);if(i===PR.b)o.selected=true;return o;})),ch=h('input',{type:'number',min:1,value:PR.c||1}),
      sl=h('input',{type:'number',min:1,max:(L.science||[]).length||1,value:(P.science||0)+1}),hl=h('input',{type:'number',min:1,max:(L.history||[]).length||1,value:(P.history||0)+1}),wl=h('input',{type:'number',min:1,max:(L.worldview||[]).length||1,value:(P.worldview||0)+1});
    const fo=OAK.FOCUS[k]?h('input',{type:'checkbox'}):null;if(fo)fo.checked=!OAK.kidOf(OAK.load(),k).free;
    const tm=OAK.subjectsFor(k).filter(s=>OAK.SUBJ[s]&&OAK.SUBJ[s].timed).map(s=>({s,i:h('input',{type:'number',min:3,max:90,value:OAK.tgt(k,s).target})}));
    return{k,b0:PR.b||0,ln,bk,ch,sl,hl,wl,fo,tm,el:h('div',{class:'card'},h('h3',{},v.name),fo?h('label',{class:'fld row'},fo,h('span',{},'One step at a time: on school days, games and the shop stay closed until school is done')):null,f(kc.plan?'Catechism learned through question # (goes up '+kc.plan.per+' every Monday)':'Catechism learned through question #',ln),...tm.map(t=>f(OAK.SUBJ[t.s].name+' minutes (the clock stays locked until then)',t.i)),...(books.length?[f('Reading book',bk),f('Chapter',ch),f('Science lesson #',sl),f('History lesson #',hl),f('Worldview lesson #',wl)]:[]))};});
  app.append(h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back',on:{click:picker}},ico('back')),h('h1',{},'For Mom & Dad')),
    h('div',{class:'card'},h('h3',{},'Family Grove (weekly goal for all the kids together)'),f('Acorn goal',gg),f('Prize',gz),h('label',{class:'fld row'},mu,h('span',{},'Sounds on')),h('label',{class:'fld row'},dk,h('span',{},'Dark mode (easier on the eyes)'))),
    SCHOOL_APP.requestsCard?SCHOOL_APP.requestsCard():'',
    window.OAKSYNC?OAKSYNC.card():'',
    (()=>{const vi=window.OAKVOICE?OAKVOICE.info():{name:'none',quality:'none'};return h('div',{class:'card'},h('h3',{},'Reading voice'),h('p',{class:'hint'},'Using: '+vi.name+(vi.quality==='premium'?' (Premium, best)':vi.quality==='enhanced'?' (Enhanced)':'')),vi.quality==='premium'?null:h('p',{class:'hint'},'For a voice that sounds like a person: on the iPad open Settings, Accessibility, Spoken Content, Voices, English, and download Ava (Premium) or Zoe (Premium). Then reopen this page.'),h('button',{class:'big ghost',style:'margin-top:12px',on:{click:()=>OAKVOICE.speak('Good morning, Soren. Today we are going to learn about how God made the birds. Are you ready?')}},ico('spk'),'Test the voice'));})(),h('div',{class:'card'},h('h3',{},'Memory verse this week'),f('Reference',vr),f('Text (any translation you like)',vt)),...per.map(p=>p.el),window.SCHOOL_APP.shopSettings?window.SCHOOL_APP.shopSettings():null,window.SCHOOL_APP.levelSettings?window.SCHOOL_APP.levelSettings():null,
    h('button',{class:'big gold',on:{click:()=>{C.verse={ref:vr.value.trim(),text:vt.value.trim()};C.grove={goal:Math.max(50,+gg.value||3000),prize:gz.value.trim()||'a family treat'};C.mute=!mu.checked;per.forEach(p=>{const st=OAK.load(),KK=OAK.kidOf(st,p.k);KK.prog=KK.prog||{};if((+p.bk.value||0)!==p.b0){KK.prog.started=Object.assign(KK.prog.started||{},{'holmes-2027-01-04':1});if(KK.prog.reading)delete KK.prog.reading.resume;}KK.prog.reading=Object.assign(KK.prog.reading||{},{b:+p.bk.value||0,c:Math.max(1,Math.round(+p.ch.value)||1)});KK.prog.science=Math.max(0,(Math.round(+p.sl.value)||1)-1);KK.prog.history=Math.max(0,(Math.round(+p.hl.value)||1)-1);KK.prog.worldview=Math.max(0,(Math.round(+p.wl.value)||1)-1);if(p.fo)KK.free=!p.fo.checked;p.tm.forEach(t=>{const v=Math.max(3,Math.min(90,Math.round(+t.i.value)||0));if(+t.i.value&&v!==OAK.tgt(p.k,t.s).target)(KK.mins=KK.mins||{})[t.s]=v;});OAK.save(st);});per.forEach(p=>{const kc=KC(p.k),v=Math.max(1,Math.min(WSC.length,Math.round(+p.ln.value)||1));if(kc.plan&&v!==kc.learned)kc.plan={base:v,from:monday(),per:kc.plan.per};kc.learned=v;});saveC();picker();}}},'Save'),
    h('button',{class:'big ghost',style:'margin-top:10px',on:{click:changePw}},'Change parent PIN'),h('p',{class:'note'},'Math Quest and Psalter Piano keep their own progress; this page only sets the school day.'));
}

if(window.OakMotion){school=OakMotion.wrap(school,true);picker=OakMotion.wrap(picker,true);settings=OakMotion.wrap(settings);finished=OakMotion.wrap(finished);}
window.SCHOOL_APP={scene,gradeSheet,SUBART,ico,ICON,SUBCOL,pwBtn,changePw,picker,school,open,KIDS,WSC,C,acornPill,ACORN,parentGate,saveC,h,clear,sheet,say,holdBtn,finished,tone,app,onClean:f=>cleanup.push(f)};
const qk=new URLSearchParams(location.search).get('kid');
const boot=()=>{
  if(qk&&KIDS[qk])school(qk);else picker();
  if(window.OakMotion)OakMotion.intro();};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.addEventListener('pageshow',e=>{if(e.persisted){const k=new URLSearchParams(location.search).get('kid');if(k&&KIDS[k])school(k);}});
})();
