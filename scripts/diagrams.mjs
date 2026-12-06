// Build-time SVG diagram library. Every function returns a self-contained inline SVG.
let uid = 0;

const C = {
  ink: 'var(--diagram-ink)',
  accent: 'var(--diagram-accent)',
  muted: 'var(--diagram-muted)',
  fill: 'var(--diagram-fill)',
  warm: 'var(--diagram-warm)',
  paper: 'var(--diagram-paper)'
};

const esc = (s='') => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function wrap(inner, label, vb='0 0 640 340') {
  const id = `ar${++uid}`;
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(label)}">
  <defs>
    <marker id="${id}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="${C.muted}"/>
    </marker>
  </defs>
  <style>
    .d-ink{fill:none;stroke:${C.ink};stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    .d-thin{fill:none;stroke:${C.muted};stroke-width:1.35;stroke-linecap:round;stroke-linejoin:round}
    .d-accent{fill:none;stroke:${C.accent};stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
    .d-fill{fill:${C.fill};stroke:${C.ink};stroke-width:2}
    .d-soft{fill:${C.paper};stroke:${C.muted};stroke-width:1.5}
    .d-warmfill{fill:${C.warm};stroke:${C.accent};stroke-width:1.5}
    .d-text{fill:${C.ink};font-family:var(--font-mono),monospace;font-size:14px;font-weight:500}
    .d-small{fill:${C.muted};font-family:var(--font-sans),sans-serif;font-size:12px}
    .d-title{fill:${C.ink};font-family:var(--font-serif),serif;font-size:17px;font-weight:700}
    .d-wire{fill:none;stroke:${C.muted};stroke-width:2;stroke-linecap:round;marker-end:url(#${id})}
    .d-line{fill:none;stroke:${C.ink};stroke-width:2;stroke-linecap:round}
    .d-dash{fill:none;stroke:${C.muted};stroke-width:1.4;stroke-dasharray:5 5}
  </style>
  ${inner}
</svg>`;
}

const T = (x,y,s,cls='d-text',extra='') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${s}</text>`;
const L = (x1,y1,x2,y2,cls='d-line',extra='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" ${extra}/>`;
const R = (x,y,w,h,rx=8,cls='d-fill') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}"/>`;
const Ci = (x,y,r=18,cls='d-fill') => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const P = (d,cls='d-line',extra='') => `<path d="${d}" class="${cls}" ${extra}/>`;
const A = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="d-wire"/>`;

function andGate(x,y,label='AND',w=66,h=54) {
  return `<path d="M${x} ${y} H${x+w*0.42} A${h/2} ${h/2} 0 0 1 ${x+w*0.42} ${y+h} H${x} Z" class="d-fill"/>
  ${T(x+w*0.2,y+h+19,label,'d-small')}`;
}
function orGate(x,y,label='OR',w=66,h=54) {
  return `<path d="M${x} ${y} Q${x+w*0.44} ${y+h/2} ${x} ${y+h} Q${x+w*0.72} ${y+h} ${x+w} ${y+h/2} Q${x+w*0.72} ${y} ${x} ${y} Z" class="d-fill"/>
  ${T(x+w*0.23,y+h+19,label,'d-small')}`;
}
function xorGate(x,y,label='XOR',w=66,h=54) {
  return `<path d="M${x} ${y} Q${x+w*0.44} ${y+h/2} ${x} ${y+h} Q${x+w*0.72} ${y+h} ${x+w} ${y+h/2} Q${x+w*0.72} ${y} ${x} ${y} Z" class="d-fill"/>
  <path d="M${x-8} ${y} Q${x+w*0.44-8} ${y+h/2} ${x-8} ${y+h}" class="d-ink"/>
  ${T(x+w*0.23,y+h+19,label,'d-small')}`;
}
function notGate(x,y,label='NOT') {
  return `<path d="M${x} ${y} L${x} ${y+46} L${x+54} ${y+23} Z" class="d-fill"/><circle cx="${x+60}" cy="${y+23}" r="5" class="d-fill"/>
  ${T(x+2,y+66,label,'d-small')}`;
}
function nandGate(x,y,label='NAND') {
  return andGate(x,y,label) + `<circle cx="${x+78}" cy="${y+27}" r="5" class="d-fill"/>`;
}
function norGate(x,y,label='NOR') {
  return orGate(x,y,label) + `<circle cx="${x+72}" cy="${y+27}" r="5" class="d-fill"/>`;
}
function ffBox(x,y,w=92,h=90,title='D',clk='edge',q='Q') {
  const tri = clk==='edge' ? `<path d="M${x} ${y+h-28} l13 10 l-13 10" class="d-thin"/>` : '';
  return `${R(x,y,w,h,7,'d-fill')}${T(x+14,y+25,title,'d-text')}${T(x+14,y+h-12,q,'d-small')}${tri}`;
}
function panel(x,y,w,h,title) {
  return `${R(x,y,w,h,10,'d-soft')}${title?T(x+16,y+26,title,'d-small'):''}`;
}

const D = {};

D['computer-block'] = () => wrap(`
  ${T(24,32,'Digital computer — functional blocks','d-title')}
  ${panel(26,58,588,240,'')}
  ${R(58,104,132,58,8,'d-warmfill')}${T(92,139,'INPUT UNIT')}
  ${R(450,104,132,58,8,'d-warmfill')}${T(478,139,'OUTPUT UNIT')}
  ${R(246,92,148,104,8,'d-fill')}${T(278,122,'CPU')}${T(266,146,'ALU + Control')}${T(276,168,'Registers')}
  ${R(248,238,144,42,7,'d-soft')}${T(283,265,'MEMORY')}
  ${A(190,133,246,133)}${A(394,133,450,133)}${A(320,196,320,238)}
  ${T(205,121,'DATA / ADDRESS / CONTROL','d-small')}${T(398,121,'RESULT','d-small')}
  ${A(320,280,320,304)}${T(274,326,'SYSTEM BUSES','d-small')}
  ${T(70,292,'Keyboard, mouse, sensors','d-small')}${T(470,292,'Display, printer, actuators','d-small')}
`, 'Block diagram of a digital computer with input unit, CPU, memory, output unit and buses');

D['positional-values'] = () => wrap(`
  ${T(24,32,'Positional weights of an 8-bit binary number','d-title')}
  ${Array.from({length:8},(_,i)=>{
    const x=38+i*72, p=7-i, bit=[1,0,1,1,0,1,0,1][i];
    return `${R(x,93,58,56,5,'d-fill')}${T(x+23,128,String(bit),'d-text','font-size="22"')}
    ${T(x+13,181,'2^'+p,'d-small')}${T(x+13,199,String(2**p),'d-small')}`;
  }).join('')}
  ${L(38,214,590,214,'d-dash')}
  ${T(38,246,'1×128 + 0×64 + 1×32 + 1×16 + 0×8 + 1×4 + 0×2 + 1×1 = 181','d-text')}
  ${T(38,274,'MSB','d-small')}${T(560,274,'LSB','d-small')}
  ${T(38,304,'The leftmost bit has the greatest weight; the rightmost bit has weight 1.','d-small')}
`, 'Eight bit positions with powers of two and an example binary number');

D['base-conversion'] = () => wrap(`
  ${T(24,32,'Decimal to binary by repeated division','d-title')}
  ${R(44,64,150,42,7,'d-warmfill')}${T(84,91,'Start N = 45')}
  ${R(250,64,194,42,7)}${T(278,91,'N ÷ 2 → quotient, rem')}
  ${R(500,64,102,42,7)}${T(524,91,'Record rem')}
  ${A(194,85,250,85)}${A(444,85,500,85)}
  ${[45,22,11,5,2,1].map((n,i)=>{
    const y=136+i*30;
    return `${R(250,y,194,26,4,'d-soft')}${T(286,y+18,`${n} ÷ 2 = ${Math.floor(n/2)}, remainder ${n%2}`,'d-small')}
    ${T(530,y+18,String(n%2),'d-text')}`;
  }).join('')}
  ${A(350,106,350,132)}
  ${T(42,236,'Read remainders upward:','d-small')}
  ${R(48,252,176,40,7,'d-warmfill')}${T(93,278,'101101₂','d-text')}
  ${T(252,278,'= 45₁₀','d-text')}
  ${T(44,322,'Stop when the quotient becomes zero.','d-small')}
`, 'Flow of repeated division by two to convert decimal 45 to binary');

D['base-table'] = () => {
  const rows = Array.from({length:16},(_,i)=>`${R(48+i*34,72,32,208,0,'d-soft')}${T(58+i*34,92,String(i),'d-small','text-anchor="middle"')}${T(58+i*34,128,i.toString(2).padStart(4,'0'),'d-small','text-anchor="middle" font-size="10"')}${T(58+i*34,172,i.toString(8),'d-small','text-anchor="middle"')}${T(58+i*34,216,i.toString(16).toUpperCase(),'d-small','text-anchor="middle"')}`).join('');
  return wrap(`${T(24,32,'Decimal, binary, octal and hexadecimal equivalents','d-title')}
  ${T(48,60,'DEC','d-small')}${T(48,102,'BIN','d-small')}${T(48,146,'OCT','d-small')}${T(48,190,'HEX','d-small')}
  ${rows}${T(48,308,'One hexadecimal digit = four binary bits = one nibble.','d-small')}`, 'Table of decimal, binary, octal and hexadecimal values from zero to fifteen');
};

D['complements'] = () => wrap(`
  ${T(24,32,'Forming the 2′s complement of 101100','d-title')}
  ${R(50,74,170,54,7,'d-fill')}${T(75,106,'101100','d-text','font-size="23"')}
  ${T(240,107,'→ invert every bit →','d-small')}
  ${R(366,74,170,54,7,'d-warmfill')}${T(397,106,'010011','d-text','font-size="23"')}
  ${T(555,107,'1′s','d-small')}
  ${A(220,101,360,101)}${T(376,62,'1′s complement','d-small')}
  ${R(366,177,170,54,7,'d-fill')}${T(403,209,'+ 1','d-text','font-size="21"')}
  ${R(366,269,170,54,7,'d-warmfill')}${T(397,301,'010100','d-text','font-size="23"')}
  ${A(451,231,451,269)}
  ${T(50,210,'Check: 44 + 20 = 64 = 2⁶.','d-text')}
  ${T(50,240,'The 2′s complement is the','d-small')}
  ${T(50,260,'negative of the original','d-small')}
  ${T(50,280,'number in an n-bit field.','d-small')}
`, 'Inverting bits and adding one to form a two’s complement');

D['codes'] = () => {
  const rows=[0,1,2,3,4,5,6,7,8,9];
  const gray=['0000','0001','0011','0010','0110','0111','0101','0100','1100','1101'];
  return wrap(`${T(24,32,'Common codes for decimal digits','d-title')}
  ${T(50,58,'DEC','d-small')}${T(160,58,'BCD','d-small')}${T(300,58,'EXCESS-3','d-small')}${T(450,58,'GRAY','d-small')}
  ${rows.map((d,i)=>{const y=84+i*23;return `${R(40,y-15,500,22,2,i%2?'d-soft':'')}${T(52,y,String(d),'d-text')}${T(162,y,d.toString(2).padStart(4,'0'),'d-text')}${T(304,y,(d+3).toString(2).padStart(4,'0'),'d-text')}${T(454,y,gray[i],'d-text')}`}).join('')}
  ${T(40,334,'BCD is weighted; Excess-3 is self-complementing; Gray changes one bit at a time.','d-small')}`, 'Table of BCD, Excess-3 and Gray codes for decimal digits');
};

D['boolean-basics'] = () => wrap(`
  ${T(24,32,'Variables, literals and a Boolean expression','d-title')}
  ${T(48,84,'A','d-text')}${L(68,78,118,78)}
  ${notGate(142,55,'NOT')}${L(208,78,260,78)}${T(270,84,'A′','d-text')}
  ${T(48,178,'B','d-text')}${L(68,172,118,172)}
  ${andGate(156,145,'AND')}${L(222,172,292,172)}${T(305,178,'F = A′ · B','d-text')}
  ${L(260,78,260,145)}${L(260,145,156,145)}
  ${L(120,172,120,199)}${L(120,199,156,199)}
  ${R(320,238,276,64,8,'d-warmfill')}${T(338,264,'A literal is a variable or its complement.','d-small')}${T(338,286,'AND is 1 only when every literal is 1.','d-small')}
`, 'Diagram showing an inverter and an AND gate implementing F equals A prime B');

D['boolean-axioms'] = () => wrap(`
  ${T(24,32,'The Huntington postulates at a glance','d-title')}
  ${[
    ['Closure','A+B and A·B are in {0,1}'],
    ['Identity','A+0=A; A·1=A'],
    ['Commutative','A+B=B+A; AB=BA'],
    ['Associative','(A+B)+C=A+(B+C)'],
    ['Distributive','A(B+C)=AB+AC'],
    ['Complement','A+A′=1; A·A′=0']
  ].map(([h,t],i)=>{const x=40+(i%3)*194,y=64+Math.floor(i/3)*116;return `${R(x,y,174,92,9,'d-soft')}${T(x+16,y+28,h,'d-text')}${T(x+16,y+54,t,'d-small')}${R(x+16,y+68,142,2,0,'d-warmfill')}`}).join('')}
  ${T(40,314,'Duality: swap + with · and 0 with 1 to obtain another valid law.','d-small')}
`, 'Six groups of Boolean postulates displayed as study cards');

D['boolean-laws'] = () => wrap(`
  ${T(24,32,'Working laws of Boolean algebra','d-title')}
  ${[
    ['Identity','A+0=A','A·1=A'],
    ['Idempotent','A+A=A','A·A=A'],
    ['Dominance','A+1=1','A·0=0'],
    ['Absorption','A+AB=A','A(A+B)=A'],
    ['Involution','(A′)′=A',''],
    ['De Morgan','(A+B)′=A′B′','(AB)′=A′+B′'],
    ['Consensus','AB+A′C+BC','= AB+A′C']
  ].map((r,i)=>{const y=72+i*36;return `${R(40,y-22,540,30,4,i%2?'d-soft':'')}${T(54,y,r[0],'d-small')}${T(200,y,r[1],'d-text')}${T(392,y,r[2],'d-text')}`}).join('')}
`, 'Study card listing Boolean identities including absorption and De Morgan’s laws');

D['boolean-function'] = () => wrap(`
  ${T(24,32,'Three equivalent descriptions of F = A′B + AB′','d-title')}
  ${panel(40,60,160,240,'TRUTH TABLE')}
  ${['A B | F','0 0 | 0','0 1 | 1','1 0 | 1','1 1 | 0'].map((s,i)=>T(70,104+i*34,s,'d-text')).join('')}
  ${panel(228,60,150,240,'EXPRESSION')}
  ${T(250,124,'F = A′B + AB′','d-text')}${T(250,158,'= A ⊕ B','d-text')}${T(250,206,'XOR function','d-small')}
  ${panel(408,60,196,240,'LOGIC DIAGRAM')}
  ${T(430,102,'A','d-text')}${T(430,192,'B','d-text')}
  ${xorGate(490,113,'XOR')}${L(452,96,490,96)}${L(452,186,490,186)}${L(556,140,586,140)}${T(574,132,'F','d-text')}
  ${T(430,252,'Same behaviour, different views.','d-small')}
`, 'Truth table, expression and logic diagram for the XOR function');

D['canonical-forms'] = () => wrap(`
  ${T(24,32,'Minterms, maxterms and the two canonical forms','d-title')}
  ${panel(34,60,270,236,'ONES → SOP')}
  ${['m1 = A′B','m2 = AB′','m3 = AB'].map((s,i)=>`${R(58,92+i*48,222,36,6,'d-warmfill')}${T(74,116+i*48,s,'d-text')}`).join('')}
  ${T(58,270,'F = Σm(1,2,3) = A′B + AB′ + AB','d-small')}
  ${panel(336,60,270,236,'ZEROES → POS')}
  ${['M0 = A+B'].map((s,i)=>`${R(360,92,222,36,6,'d-warmfill')}${T(376,116,s,'d-text')}`).join('')}
  ${T(360,160,'F = ΠM(0) = A+B','d-text')}
  ${T(360,220,'Select 1s for SOP;','d-small')}${T(360,242,'select 0s for POS.','d-small')}
  ${T(34,322,'Canonical forms contain every variable in every term.','d-small')}
`, 'Diagram comparing minterms for sum of products and maxterms for product of sums');

D['other-gates'] = () => wrap(`
  ${T(24,32,'NAND, NOR, XOR, XNOR and buffer','d-title')}
  ${nandGate(70,72)}${T(82,160,'NAND','d-small')}
  ${norGate(255,72)}${T(268,160,'NOR','d-small')}
  ${xorGate(440,72)}${T(452,160,'XOR','d-small')}
  ${`<path d="M75 225 H125" class="d-line"/><path d="M75 225 Q130 252 75 279 Q145 279 188 252 Q145 225 75 225 Z" class="d-fill"/><path d="M67 225 Q122 252 67 279" class="d-ink"/><circle cx="194" cy="252" r="5" class="d-fill"/>`}${T(92,308,'XNOR','d-small')}
  ${`<path d="M272 252 L313 225 L313 279 Z" class="d-fill"/><circle cx="319" cy="252" r="5" class="d-fill"/>`}${T(269,308,'BUFFER','d-small')}
  ${R(400,188,200,118,9,'d-warmfill')}
  ${T(420,218,'NAND and NOR are universal.','d-small')}
  ${T(420,244,'XOR detects difference.','d-small')}
  ${T(420,270,'XNOR detects equality.','d-small')}
`, 'Symbols for NAND, NOR, XOR, XNOR and buffer gates');

D['logic-gates'] = () => wrap(`
  ${T(24,32,'The seven standard logic gates','d-title')}
  ${andGate(62,64,'AND')}${orGate(214,64,'OR')}${notGate(390,64,'NOT')}
  ${nandGate(62,174,'NAND')}${norGate(214,174,'NOR')}${xorGate(390,174,'XOR')}
  ${T(80,270,'All gates have two inputs except NOT,','d-small')}${T(80,290,'which has one input and one output.','d-small')}
  ${R(410,236,176,82,9,'d-warmfill')}${T(428,264,'XNOR: equality','d-text')}${T(428,290,'XOR: inequality','d-text')}
  ${T(62,330,'Inputs enter from the left; the output leaves from the right.','d-small')}
`, 'Symbols for AND, OR, NOT, NAND, NOR, XOR and XNOR gates');

D['kmap'] = () => wrap(`
  ${T(24,32,'Three-variable K-map: a group of four','d-title')}
  ${R(120,64,320,200,8,'d-soft')}
  ${T(152,88,'BC=00','d-small')}${T(232,88,'01','d-small')}${T(312,88,'11','d-small')}${T(392,88,'10','d-small')}
  ${T(84,132,'A=0','d-small')}${T(84,226,'A=1','d-small')}
  ${[0,1,3,2,4,5,7,6].map((m,i)=>{const col=i%4,row=Math.floor(i/4),x=136+col*78,y=104+row*76,one=[0,1,2,3,5].includes(m);return `${R(x,y,64,58,4,one?'d-warmfill':'d-fill')}${T(x+10,y+22,'m'+m,'d-small')}${T(x+30,y+47,one?'1':'0','d-text')}`}).join('')}
  ${`<rect x="132" y="100" width="244" height="132" rx="10" fill="none" stroke="${C.accent}" stroke-width="5" opacity=".8"/>`}
  ${T(126,296,'Group 0,1,2,3 = A′','d-text')}${T(330,296,'Group 1,5 = B′C','d-text')}
  ${T(120,324,'F = A′ + B′C','d-text')}
`, 'A three-variable Karnaugh map highlighting the group of ones that gives A prime');

D['sop-pos'] = () => wrap(`
  ${T(24,32,'SOP groups ones; POS groups zeroes','d-title')}
  ${R(52,64,244,228,8,'d-soft')}${T(70,90,'SOP view: group the 1s','d-small')}
  ${T(104,116,'B=0','d-small')}${T(196,116,'B=1','d-small')}
  ${T(60,150,'A=0','d-small')}${T(60,228,'A=1','d-small')}
  ${[0,1,2,3].map((m,i)=>{const col=i%2,row=Math.floor(i/2),x=96+col*92,y=128+row*78,one=m!==0;return `${R(x,y,72,58,4,one?'d-warmfill':'d-fill')}${T(x+10,y+20,'m'+m,'d-small')}${T(x+38,y+47,one?'1':'0','d-text')}`}).join('')}
  ${`<rect x="184" y="124" width="88" height="140" rx="8" fill="none" stroke="${C.accent}" stroke-width="4" opacity=".75"/>`}
  ${`<rect x="92" y="202" width="180" height="68" rx="8" fill="none" stroke="${C.accent}" stroke-width="4" opacity=".35"/>`}
  ${T(68,302,'Pair m1,m3 = B; pair m2,m3 = A','d-small')}
  ${T(68,320,'F = A + B','d-text')}
  ${R(344,64,244,228,8,'d-soft')}${T(362,90,'POS view: group the 0s','d-small')}
  ${T(396,116,'B=0','d-small')}${T(488,116,'B=1','d-small')}
  ${T(352,150,'A=0','d-small')}${T(352,228,'A=1','d-small')}
  ${[0,1,2,3].map((m,i)=>{const col=i%2,row=Math.floor(i/2),x=388+col*92,y=128+row*78;return `${R(x,y,72,58,4,m===0?'d-warmfill':'d-fill')}${T(x+10,y+20,'M'+m,'d-small')}${T(x+38,y+47,m===0?'0':'1','d-text')}`}).join('')}
  ${`<rect x="384" y="124" width="80" height="66" rx="8" fill="none" stroke="${C.accent}" stroke-width="4" opacity=".75"/>`}
  ${T(360,302,'Only 0 is m0 → maxterm (A+B)','d-small')}
  ${T(360,320,'F = (A + B)','d-text')}
  ${T(52,338,'Both forms realise the same function; use whichever needs fewer gates.','d-small')}
`, 'Two Karnaugh maps showing SOP grouping of ones and POS grouping of zeroes');

D['nand-nor'] = () => wrap(`
  ${T(24,32,'Two-level universal-gate implementations','d-title')}
  ${panel(34,60,272,230,'NAND–NAND = SOP')}
  ${T(58,122,'A','d-text')}${T(58,158,'B','d-text')}${nandGate(112,110,'NAND')}${L(84,116,112,116)}${L(84,152,112,152)}${T(196,146,'(AB)′','d-small')}
  ${T(58,212,'C','d-text')}${T(58,248,'D','d-text')}${nandGate(112,200,'NAND')}${L(84,206,112,206)}${L(84,242,112,242)}${T(196,236,'(CD)′','d-small')}
  ${L(190,136,236,136)}${L(190,226,236,226)}${nandGate(236,158,'NAND')}${L(310,185,354,185)}${T(352,178,'F','d-text')}
  ${panel(350,60,256,230,'NOR–NOR = POS')}
  ${T(372,122,'A','d-text')}${T(372,158,'B','d-text')}${norGate(424,110,'NOR')}${L(398,116,424,116)}${L(398,152,424,152)}
  ${T(372,212,'C','d-text')}${T(372,248,'D','d-text')}${norGate(424,200,'NOR')}${L(398,206,424,206)}${L(398,242,424,242)}
  ${L(500,136,520,136)}${L(500,226,520,226)}${norGate(520,158,'NOR')}${L(584,185,596,185)}
  ${T(34,318,'NAND-NAND realises SOP; NOR-NOR realises POS.','d-small')}
`, 'NAND-NAND circuit for SOP and NOR-NOR circuit for POS');

D['two-level'] = () => wrap(`
  ${T(24,32,'Four standard two-level forms','d-title')}
  ${[
    ['AND–OR','AND gates → OR gate','Y = AB + CD'],
    ['OR–AND','OR gates → AND gate','Y = (A+B)(C+D)'],
    ['NAND–NAND','NAND → NAND','Y = AB + CD'],
    ['NOR–NOR','NOR → NOR','Y = (A+B)(C+D)']
  ].map((r,i)=>{const x=40+(i%2)*288,y=64+Math.floor(i/2)*126;return `${R(x,y,264,106,9,'d-soft')}${T(x+18,y+28,r[0],'d-text')}${T(x+18,y+56,r[1],'d-small')}${T(x+18,y+82,r[2],'d-small')}`}).join('')}
  ${T(40,320,'AOI and OAI are the inverted versions of the first two forms.','d-small')}
`, 'Four two-level circuit forms: AND-OR, OR-AND, NAND-NAND and NOR-NOR');

D['dont-care'] = () => wrap(`
  ${T(24,32,'Using a don′t-care cell to enlarge a group','d-title')}
  ${R(120,64,320,208,8,'d-soft')}
  ${T(152,88,'BC=00','d-small')}${T(232,88,'01','d-small')}${T(312,88,'11','d-small')}${T(392,88,'10','d-small')}
  ${T(84,132,'A=0','d-small')}${T(84,228,'A=1','d-small')}
  ${[0,1,3,2,4,5,7,6].map((m,i)=>{const col=i%4,row=Math.floor(i/4),x=136+col*78,y=106+row*78,val=m===1?'1':m===3?'1':m===5?'X':m===7?'X':'0';return `${R(x,y,64,58,4,(m===1||m===3||m===5||m===7)?'d-warmfill':'d-fill')}${T(x+10,y+22,'m'+m,'d-small')}${T(x+30,y+48,val,'d-text')}`}).join('')}
  ${`<rect x="212" y="102" width="244" height="132" rx="10" fill="none" stroke="${C.accent}" stroke-width="5" opacity=".8"/>`}
  ${T(100,306,'Group m1,m3,m5,m7 → C','d-text')}
  ${T(100,330,'The X cells are used as 1s; they need not be covered.','d-small')}
`, 'Karnaugh map where X cells enlarge a group of ones to produce the term C');

D['quine-mccluskey'] = () => wrap(`
  ${T(24,32,'Quine–McCluskey tabulation','d-title')}
  ${panel(34,62,250,220,'COMBINE TERMS')}
  ${['000 + 001 → 00−','010 + 011 → 01−','001 + 011 → 0−1','001 + 101 → −01','00− + 01− → 0−−'].map((s,i)=>T(56,104+i*34,s,'d-text')).join('')}
  ${panel(310,62,296,220,'PRIME IMPLICANT CHART')}
  ${T(330,94,'PI      m0 m1 m2 m3 m5','d-small')}
  ${[['A′    ✓  ✓  ✓  ✓  '],['B′C      ✓        ✓']].map((s,i)=>T(330,130+i*40,s[0],'d-text')).join('')}
  ${T(330,236,'Both PIs are essential: A′ covers m0–m3;','d-small')}
  ${T(330,254,'B′C is the only cover for m5.','d-small')}
  ${T(34,318,'F = A′ + B′C. Repeat until no term can combine further.','d-small')}
`, 'Tabulation of minterms and a prime implicant coverage chart');

D['prime-chart'] = () => wrap(`
  ${T(24,32,'Prime implicant coverage chart','d-title')}
  ${R(42,72,556,200,9,'d-soft')}
  ${T(62,104,'PI','d-small')}${['0','1','2','5','6','7'].map((m,i)=>T(210+i*54,104,'m'+m,'d-small')).join('')}
  ${[['A′B′','✓','✓','','','',''],['B′C','','✓','','✓','',''],['BC′','','','✓','','✓',''],['AC','','','','✓','','✓'],['AB','','','','','✓','✓']].map((r,i)=>{const y=142+i*26;return `${T(62,y,r[0],'d-text')}${r.slice(1).map((c,j)=>T(210+j*54,y,c,'d-text')).join('')}`}).join('')}
  ${`<rect x="196" y="126" width="54" height="134" rx="6" fill="${C.warm}" opacity=".55"/>`}
  ${`<rect x="304" y="126" width="54" height="134" rx="6" fill="${C.warm}" opacity=".55"/>`}
  ${T(42,300,'m0 and m2 each have a single cross, so A′B′ and BC′ are essential.','d-small')}
  ${T(42,326,'The remaining m5 and m7 are both covered by AC: F = A′B′ + BC′ + AC.','d-small')}
`, 'Prime implicant chart with no essential prime implicants');

D['design-procedure'] = () => wrap(`
  ${T(24,32,'Combinational design flow','d-title')}
  ${[
    ['1','SPECIFICATION','Inputs, outputs, constraints'],
    ['2','TRUTH TABLE','Every valid input combination'],
    ['3','SIMPLIFY','Boolean algebra or K-map'],
    ['4','LOGIC DIAGRAM','Gates and connections'],
    ['5','VERIFY','Simulation and testing']
  ].map((r,i)=>{const x=42+i*116;return `${R(x,96,96,116,9,'d-warmfill')}${T(x+12,126,r[0],'d-title')}${T(x+12,152,r[1],'d-small')}${T(x+12,176,r[2],'d-small')}`}).join('')}
  ${[0,1,2,3].map(i=>A(138+i*116,154,158+i*116,154)).join('')}
  ${T(42,262,'If verification fails, return to the specification or simplification step.','d-small')}
  ${R(42,286,556,32,6,'d-soft')}${T(62,307,'Document every assumption, especially don′t-care conditions.','d-small')}
`, 'Flowchart of the combinational design procedure');

D['full-adder'] = () => wrap(`
  ${T(24,32,'Full adder from two half adders','d-title')}
  ${T(70,100,'A','d-text')}${T(70,200,'B','d-text')}${T(70,280,'Cin','d-text')}
  ${xorGate(140,90,'HA 1')}${andGate(140,180,'HA 1')}
  ${L(98,94,140,94)}${L(98,194,140,194)}
  ${L(206,117,270,117)}${T(222,106,'S1','d-small')}
  ${xorGate(290,88,'HA 2')}${andGate(290,178,'HA 2')}
  ${L(270,117,290,117)}${L(270,140,270,160)}
  ${L(98,274,270,274)}${L(270,274,270,205)}
  ${L(356,115,470,115)}${T(390,104,'SUM','d-small')}
  ${T(480,121,'S = A ⊕ B ⊕ Cin','d-text')}
  ${L(220,207,250,207)}${L(250,207,250,232)}${L(356,205,400,205)}
  ${orGate(410,190,'OR')}${L(476,217,514,217)}${T(514,224,'Cout','d-small')}
  ${T(410,300,'Cout = AB + Cin(A ⊕ B)','d-text')}
`, 'Full adder built from two half adders and an OR gate');

D['full-subtractor'] = () => wrap(`
  ${T(24,32,'Full subtractor logic','d-title')}
  ${T(60,100,'A','d-text')}${T(60,180,'B','d-text')}${T(60,260,'Bin','d-text')}
  ${xorGate(130,84,'XOR')}${xorGate(260,130,'XOR')}
  ${L(88,100,130,100)}${L(88,180,220,180)}${L(220,180,220,155)}${L(220,155,260,155)}
  ${L(88,260,220,260)}${L(220,260,220,205)}${L(220,205,260,205)}
  ${L(196,111,260,111)}${L(326,157,430,157)}${T(430,164,'DIFF','d-small')}
  ${T(150,242,'A′B','d-small')}${T(300,300,'Bout = A′B + A′Bin + BBin','d-text')}
  ${R(120,300,260,26,4,'d-soft')}${T(136,318,'Borrow-out logic combines the three cases.','d-small')}
`, 'Full subtractor with XOR difference logic and borrow logic');

D['code-converter'] = () => wrap(`
  ${T(24,32,'BCD to Excess-3 code converter','d-title')}
  ${R(44,82,150,180,10,'d-soft')}${T(66,110,'BCD','d-small')}${T(66,138,'A B C D','d-text')}
  ${R(276,82,170,180,10,'d-warmfill')}${T(298,110,'EXCESS-3','d-small')}${T(298,138,'W X Y Z','d-text')}
  ${A(194,160,276,160)}
  ${T(222,150,'logic','d-small')}
  ${T(470,104,'Rules','d-small')}
  ${T(470,132,'W = A + BC + BD','d-small')}${T(470,158,'X = B′C + B′D + BC′D′','d-small')}
  ${T(470,184,'Y = C′D′ + CD','d-small')}${T(470,210,'Z = D′','d-small')}
  ${T(44,300,'Invalid BCD codes 1010–1111 are treated as don′t cares.','d-small')}
`, 'Block diagram of a BCD to Excess-3 converter with its output equations');

D['analysis-circuit'] = () => wrap(`
  ${T(24,32,'Analysing a multigate circuit','d-title')}
  ${T(54,96,'A','d-text')}${T(54,196,'B','d-text')}${T(54,286,'C','d-text')}
  ${orGate(130,92,'OR')}${L(82,96,130,96)}${L(82,192,130,192)}
  ${notGate(224,74,'NOT')}${L(196,119,224,119)}
  ${andGate(280,150,'AND')}${L(284,84,280,84)}${L(280,84,280,150)}${L(82,282,280,282)}${L(280,282,280,204)}
  ${L(346,177,430,177)}${T(376,166,'F','d-text')}
  ${R(410,228,196,64,8,'d-warmfill')}${T(428,254,'F = (A+B)′C + AB','d-small')}${T(428,278,'Label every intermediate node.','d-small')}
`, 'A circuit with an OR gate, inverter, AND gate and output F for analysis');

D['multilevel'] = () => wrap(`
  ${T(24,32,'Multilevel NAND conversion','d-title')}
  ${T(50,104,'A','d-text')}${T(50,210,'B','d-text')}${T(50,286,'C','d-text')}
  ${andGate(132,100,'AND')}${T(140,182,'CD','d-small')}
  ${orGate(250,178,'OR')}${L(82,104,132,104)}${L(82,206,250,206)}${L(198,206,250,206)}
  ${andGate(370,128,'AND')}${L(82,286,300,286)}${L(300,286,300,250)}${L(300,250,370,250)}
  ${L(198,127,300,127)}${L(300,127,300,155)}${L(300,155,370,155)}
  ${L(316,205,370,205)}${L(436,155,500,155)}${T(504,162,'F','d-text')}
  ${T(40,318,'Replace each gate by its NAND equivalent and push the bubbles using De Morgan.','d-small')}
`, 'A multilevel AND-OR circuit converted to NAND form');

D['xor-equivalence'] = () => wrap(`
  ${T(24,32,'XOR and XNOR at a glance','d-title')}
  ${xorGate(80,76,'XOR')}${T(88,164,'XOR: A ≠ B','d-small')}
  ${`<path d="M360 102 H410" class="d-line"/><path d="M360 102 Q415 129 360 156 Q430 156 474 129 Q430 102 360 102 Z" class="d-fill"/><path d="M352 102 Q407 129 352 156" class="d-ink"/><circle cx="480" cy="129" r="5" class="d-fill"/>`}
  ${T(370,180,'XNOR: A = B','d-small')}
  ${R(70,230,500,52,7,'d-warmfill')}
  ${T(92,254,'A ⊕ 0 = A     A ⊕ 1 = A′     A ⊕ A = 0','d-text')}
  ${T(92,276,'XNOR is the complement of XOR.','d-small')}
`, 'XOR and XNOR gate symbols and their identities');

D['parallel-adder'] = () => wrap(`
  ${T(24,32,'Four-bit ripple-carry parallel adder','d-title')}
  ${[0,1,2,3].map(i=>{const x=58+i*124;return `${R(x,82,96,138,8,'d-soft')}${T(x+12,106,'FA '+(4-i),'d-small')}
  ${T(x+10,136,'A'+(3-i),'d-small')}${T(x+10,158,'B'+(3-i),'d-small')}
  ${T(x+10,190,'S'+(3-i),'d-small')}${L(x+28,206,x+28,220)}
  ${i<3?A(x+96,151,x+124,151):''}
  ${i===0?'':L(x-28,151,x,151)}`}).join('')}
  ${T(58,72,'Cout','d-small')}${T(414,72,'C4','d-small')}
  ${T(58,310,'Carry ripples from LSB to MSB.','d-small')}
  ${T(58,332,'The final sum is valid only after the last carry settles.','d-small')}
`, 'Four full adders cascaded into a four-bit ripple-carry parallel adder');

D['decimal-adder'] = () => wrap(`
  ${T(24,32,'One-digit BCD adder with correction','d-title')}
  ${R(46,84,170,58,8,'d-soft')}${T(66,108,'A (BCD)','d-small')}${T(66,130,'4 bits','d-small')}
  ${R(46,206,170,58,8,'d-soft')}${T(66,230,'B (BCD)','d-small')}${T(66,252,'4 bits','d-small')}
  ${R(260,138,150,86,8,'d-warmfill')}${T(280,170,'4-bit','d-small')}${T(280,190,'binary adder','d-small')}
  ${A(216,113,260,160)}${A(216,235,260,202)}
  ${R(460,90,140,58,8,'d-soft')}${T(478,114,'Correction','d-small')}${T(478,136,'detect > 9','d-small')}
  ${A(410,160,460,120)}
  ${R(460,210,140,58,8,'d-soft')}${T(478,234,'Add 0110','d-small')}${T(478,256,'if needed','d-small')}
  ${A(410,184,460,239)}
  ${T(260,290,'Output: BCD sum + decimal carry','d-text')}
  ${T(46,310,'The first adder produces a binary sum; correction maps it back to BCD.','d-small')}
`, 'Block diagram of a BCD adder with a correction detector and add-six stage');

D['comparator'] = () => wrap(`
  ${T(24,32,'Four-bit magnitude comparator','d-title')}
  ${R(54,112,138,56,8,'d-soft')}${T(70,136,'A3 A2 A1 A0','d-text')}
  ${R(54,206,138,56,8,'d-soft')}${T(70,230,'B3 B2 B1 B0','d-text')}
  ${R(280,104,164,164,12,'d-warmfill')}${T(310,136,'COMPARE','d-text')}${T(306,168,'MSB first','d-small')}${T(306,194,'A ? B','d-text')}${T(306,226,'4 bits','d-small')}
  ${A(192,140,280,154)}${A(192,234,280,218)}
  ${R(500,94,104,42,7,'d-soft')}${T(520,120,'A > B','d-text')}
  ${R(500,160,104,42,7,'d-soft')}${T(520,186,'A = B','d-text')}
  ${R(500,226,104,42,7,'d-soft')}${T(520,252,'A < B','d-text')}
  ${A(444,150,500,115)}${A(444,186,500,181)}${A(444,222,500,247)}
  ${T(54,310,'Exactly one output is active for unsigned operands.','d-small')}
`, 'Four-bit magnitude comparator with greater, equal and less outputs');

D['decoder'] = () => wrap(`
  ${T(24,32,'3-to-8 decoder','d-title')}
  ${T(50,100,'A','d-text')}${T(50,140,'B','d-text')}${T(50,180,'C','d-text')}
  ${R(96,84,104,118,8,'d-fill')}${T(112,128,'3-to-8','d-small')}${T(112,150,'DECODER','d-small')}
  ${L(68,96,96,96)}${L(68,136,96,136)}${L(68,176,96,176)}
  ${[0,1,2,3,4,5,6,7].map(i=>{const y=72+i*32;return `${L(200,y,300,y)}${R(300,y-13,54,26,4,i===5?'d-warmfill':'d-soft')}${T(318,y+5,'Y'+i,'d-small')}`}).join('')}
  ${T(370,84,'Only Y5 is active','d-small')}${T(370,108,'for input ABC = 101.','d-small')}
  ${T(370,154,'Each output is one','d-small')}${T(370,176,'minterm of the input.','d-small')}
  ${T(370,222,'OR selected outputs','d-small')}${T(370,244,'to implement F.','d-small')}
`, 'Three-to-eight decoder with one active output for each input code');

D['multiplexer'] = () => wrap(`
  ${T(24,32,'4-to-1 multiplexer','d-title')}
  ${[0,1,2,3].map(i=>{const y=76+i*56;return `${T(52,y+5,'I'+i,'d-text')}${L(76,y,150,y)}${R(150,y-16,132,32,5,i===2?'d-warmfill':'d-soft')}${T(166,y+5,'DATA '+i,'d-small')}`}).join('')}
  ${R(222,122,96,126,10,'d-fill')}${T(236,158,'MUX','d-text')}${T(236,184,'4 : 1','d-small')}
  ${L(304,184,428,184)}${T(434,191,'Y','d-text')}
  ${T(222,296,'S1 S0','d-small')}${L(250,280,250,248)}${L(286,280,286,248)}
  ${R(192,296,146,28,5,'d-warmfill')}${T(206,315,'select lines','d-small')}
  ${T(390,120,'S1 S0  Y','d-small')}${T(390,148,'0  0   I0','d-small')}${T(390,172,'0  1   I1','d-small')}${T(390,196,'1  0   I2','d-small')}${T(390,220,'1  1   I3','d-small')}
`, 'Four-to-one multiplexer selecting one of four data inputs');

D['flipflops'] = () => wrap(`
  ${T(24,32,'SR, JK, D and T flip-flop symbols','d-title')}
  ${ffBox(54,84,112,104,'SR','edge','Q')}${T(70,120,'S','d-small')}${T(70,170,'R','d-small')}
  ${ffBox(212,84,112,104,'JK','edge','Q')}${T(226,120,'J','d-small')}${T(226,170,'K','d-small')}
  ${ffBox(370,84,112,104,'D','edge','Q')}${T(384,120,'D','d-small')}
  ${ffBox(528,84,82,104,'T','edge','Q')}${T(542,120,'T','d-small')}
  ${T(70,224,'Set / reset','d-small')}${T(222,224,'Hold / toggle','d-small')}${T(384,224,'Data / delay','d-small')}${T(536,224,'Toggle','d-small')}
  ${T(54,286,'All four store one bit. Edge-triggered versions update only at the clock transition.','d-small')}
`, 'Block symbols for SR, JK, D and T flip-flops');

D['triggering'] = () => wrap(`
  ${T(24,32,'Level and edge triggering','d-title')}
  ${T(44,82,'CLOCK','d-small')}
  ${`<path d="M80 110 H150 V70 H250 V110 H360 V70 H470 V110 H570" class="d-accent"/>`}
  ${L(150,60,150,260,'d-dash')}${L(250,60,250,260,'d-dash')}${L(360,60,360,260,'d-dash')}${L(470,60,470,260,'d-dash')}
  ${T(98,294,'high level','d-small')}${T(172,294,'falling edge','d-small')}${T(282,294,'rising edge','d-small')}${T(390,294,'falling edge','d-small')}
  ${R(44,302,552,24,4,'d-soft')}${T(62,319,'Edge-triggered flip-flops update once per selected transition; level-triggered latches can be transparent.','d-small')}
`, 'Clock waveform marking high levels, rising edges and falling edges');

D['state-diagram'] = () => wrap(`
  ${T(24,32,'State diagram and state table','d-title')}
  ${Ci(140,150,42,'d-warmfill')}${T(128,156,'S0','d-text')}
  ${Ci(320,150,42,'d-fill')}${T(308,156,'S1','d-text')}
  ${Ci(500,150,42,'d-fill')}${T(488,156,'S2','d-text')}
  ${P('M180 130 Q230 92 278 130','d-wire')}${T(214,94,'1/0','d-small')}
  ${P('M182 170 Q230 208 278 170','d-wire')}${T(214,228,'0/0','d-small')}
  ${P('M360 130 Q410 92 458 130','d-wire')}${T(396,94,'1/1','d-small')}
  ${P('M362 170 Q410 208 458 170','d-wire')}${T(396,228,'0/0','d-small')}
  ${P('M540 130 Q600 150 540 170','d-wire')}
  ${P('M500 192 Q430 282 320 230','d-wire')}
  ${R(60,236,230,92,8,'d-soft')}${T(78,262,'Present   Next','d-small')}${T(78,286,'S0   →   S1','d-small')}${T(78,310,'S1   →   S2','d-small')}
  ${T(370,286,'Each arrow is labelled','d-small')}${T(370,308,'input / output.','d-small')}
`, 'State diagram with three states and a state table');

D['state-reduction'] = () => wrap(`
  ${T(24,32,'State reduction with an implication table','d-title')}
  ${R(44,70,236,214,8,'d-soft')}${T(64,98,'Present','d-small')}${T(164,98,'Next / out','d-small')}
  ${['A   B/0   C/1','B   B/0   C/1','C   D/0   A/1'].map((s,i)=>T(64,136+i*44,s,'d-text')).join('')}
  ${R(330,70,260,214,8,'d-soft')}
  ${T(350,100,'A ↔ B','d-small')}${T(350,130,'same outputs','d-small')}${T(350,154,'same next states','d-small')}
  ${R(350,176,210,34,5,'d-warmfill')}${T(366,198,'A ≡ B → merge','d-small')}
  ${T(350,246,'Equivalent states are','d-small')}${T(350,268,'indistinguishable.','d-small')}
  ${T(44,318,'Merging equivalent states reduces the number of flip-flops.','d-small')}
`, 'Implication table and state table for merging equivalent states');

D['excitation'] = () => wrap(`
  ${T(24,32,'Flip-flop excitation table','d-title')}
  ${R(40,64,560,216,9,'d-soft')}
  ${['Q → Qnext','SR','JK','D','T'].map((s,i)=>T(64+i*108,96,s,'d-small')).join('')}
  ${[['0 → 0','0 X','0 X','0','0'],['0 → 1','1 0','1 X','1','1'],['1 → 0','0 1','X 1','0','1'],['1 → 1','X 0','X 0','1','0']].map((r,i)=>r.map((s,j)=>T(64+j*108,136+i*36,s,'d-text')).join('')).join('')}
  ${T(40,310,'X denotes a don′t-care input. D = Qnext; T = Q ⊕ Qnext.','d-small')}
`, 'Excitation table showing required SR, JK, D and T inputs for each transition');

D['design-procedure-seq'] = () => wrap(`
  ${T(24,32,'Sequential design flow','d-title')}
  ${[
    ['1','STATE DIAGRAM','describe behaviour'],
    ['2','STATE TABLE','reduce + assign'],
    ['3','EXCITATION','choose flip-flop'],
    ['4','K-MAPS','derive inputs'],
    ['5','CIRCUIT','draw + verify']
  ].map((r,i)=>{const x=38+i*118;return `${R(x,94,100,120,9,'d-warmfill')}${T(x+12,124,r[0],'d-title')}${T(x+12,150,r[1],'d-small')}${T(x+12,176,r[2],'d-small')}`}).join('')}
  ${[0,1,2,3].map(i=>A(138+i*118,154,156+i*118,154)).join('')}
  ${T(38,274,'Verification compares the implemented state table with the specification.','d-small')}
  ${T(38,304,'Unused states must be checked for lock-up and safe recovery.','d-small')}
`, 'Sequential design flowchart from state diagram to verified circuit');

D['counter-design'] = () => wrap(`
  ${T(24,32,'Mod-6 synchronous counter state diagram','d-title')}
  ${[0,1,2,3,4,5].map(i=>{const ang=-Math.PI/2+i*Math.PI/3;const x=320+Math.cos(ang)*150,y=165+Math.sin(ang)*105;return `${Ci(x,y,28,'d-warmfill')}${T(x-12,y+5,['000','001','010','011','100','101'][i],'d-small')}`}).join('')}
  ${P('M348 138 Q390 118 420 132','d-wire')}${P('M445 175 Q430 220 380 235','d-wire')}${P('M330 250 Q280 250 245 220','d-wire')}${P('M215 185 Q210 130 260 112','d-wire')}${T(250,90,'110, 111 → 000','d-small')}
  ${T(430,286,'Three flip-flops, six used states.','d-small')}
  ${T(64,300,'Unused states must be directed back into the loop.','d-small')}
`, 'State diagram of a mod-6 counter with six states and unused-state recovery');

D['state-equations'] = () => wrap(`
  ${T(24,32,'From state table to next-state equations','d-title')}
  ${R(36,70,250,190,9,'d-soft')}${T(54,98,'Present → Next','d-small')}
  ${['00 → 01','01 → 10','10 → 11','11 → 00'].map((s,i)=>T(54,134+i*30,s,'d-text')).join('')}
  ${R(322,70,282,190,9,'d-soft')}${T(342,98,'Derived equations','d-small')}
  ${T(342,138,'Q0⁺ = Q0′','d-text')}${T(342,172,'Q1⁺ = Q1 ⊕ Q0','d-text')}${T(342,206,'D0 = Q0′, D1 = Q1 ⊕ Q0','d-text')}
  ${A(286,162,322,162)}
  ${T(36,302,'With D flip-flops, each next-state equation is also a D input.','d-small')}
`, 'State table and derived next-state equations for a two-bit counter');

D['register'] = () => wrap(`
  ${T(24,32,'Four-bit parallel-load register','d-title')}
  ${[0,1,2,3].map(i=>{const x=66+i*128;return `${T(x+18,92,'D'+(3-i),'d-small')}${L(x+36,96,x+36,124)}${R(x,124,80,104,8,'d-fill')}${T(x+16,164,'DFF','d-small')}${T(x+16,190,'Q'+(3-i),'d-small')}${L(x+40,228,x+40,252)}${T(x+32,270,'Q'+(3-i),'d-small')}`}).join('')}
  ${L(66,210,578,210,'d-accent')}${T(280,234,'common CLOCK','d-small')}
  ${R(190,286,260,30,6,'d-warmfill')}${T(220,306,'LOAD enables all bits together','d-small')}
`, 'Four D flip-flops sharing a clock to form a parallel-load register');

D['shift-register'] = () => wrap(`
  ${T(24,32,'Four-bit serial-in, parallel-out shift register','d-title')}
  ${T(42,118,'SER','d-small')}${L(74,112,100,112)}
  ${[0,1,2,3].map(i=>{const x=100+i*120;return `${R(x,80,84,92,7,'d-fill')}${T(x+14,112,'DFF','d-small')}${T(x+14,140,'Q'+(3-i),'d-small')}${i<3?L(x+84,126,x+120,126,'d-accent'):''}${L(x+42,172,x+42,200)}${T(x+34,218,'Q'+(3-i),'d-small')}`}).join('')}
  ${T(42,260,'SERIAL IN →','d-small')}${T(500,260,'→ SERIAL OUT','d-small')}
  ${T(120,286,'Each clock shifts every bit one position to the right.','d-small')}
  ${T(120,308,'All four outputs are available in parallel.','d-small')}
`, 'Four D flip-flops chained as a serial-in parallel-out shift register');

D['ripple-counter'] = () => wrap(`
  ${T(24,32,'Four-bit asynchronous ripple counter','d-title')}
  ${T(40,112,'CLOCK','d-small')}${L(96,106,122,106)}
  ${[0,1,2,3].map(i=>{const x=122+i*126;return `${R(x,72,88,100,7,'d-fill')}${T(x+12,102,'T FF','d-small')}${T(x+12,132,'Q'+(3-i),'d-small')}${i<3?`${L(x+88,122,x+126,122,'d-accent')}${T(x+92,112,'clk','d-small')}`:''}${L(x+44,172,x+44,200)}${T(x+34,220,'Q'+(3-i),'d-small')}`}).join('')}
  ${T(40,276,'Each stage divides frequency by two; the last stage is the slowest.','d-small')}
  ${T(40,300,'The count ripples through the chain, so decoded outputs may glitch.','d-small')}
`, 'Four toggle flip-flops chained as an asynchronous ripple counter');

D['sync-counter'] = () => wrap(`
  ${T(24,32,'Four-bit synchronous binary counter','d-title')}
  ${T(38,126,'T0','d-small')}${T(164,126,'T1','d-small')}${T(290,126,'T2','d-small')}${T(416,126,'T3','d-small')}
  ${[0,1,2,3].map(i=>{const x=54+i*126;return `${R(x,78,84,104,7,'d-fill')}${T(x+14,110,'T FF','d-small')}${T(x+14,140,'Q'+i,'d-small')}${L(x+42,182,x+42,212)}${T(x+34,232,'Q'+i,'d-small')}`}).join('')}
  ${L(54,62,486,62,'d-accent')}${[0,1,2,3].map(i=>L(96+i*126,62,96+i*126,78,'d-accent')).join('')}${T(220,52,'COMMON CLOCK','d-small')}
  ${R(60,264,500,34,6,'d-soft')}${T(78,286,'T0=1   T1=Q0   T2=Q1Q0   T3=Q2Q1Q0','d-text')}
  ${T(38,322,'All outputs change together on the active clock edge.','d-small')}
`, 'Four flip-flops sharing a common clock in a synchronous binary counter');

D['timing'] = () => wrap(`
  ${T(24,32,'Timing diagram: setup and hold windows','d-title')}
  ${T(40,82,'CLK','d-small')}${`<path d="M86 106 H154 V78 H222 V106 H290 V78 H358 V106 H426 V78 H494 V106 H562" class="d-accent"/>`}
  ${T(40,158,'DATA','d-small')}${`<path d="M86 182 H246 V150 H338 V182 H562" class="d-accent"/>`}
  ${`<rect x="246" y="126" width="92" height="82" fill="${C.warm}" opacity=".55"/>`}
  ${L(246,118,246,216,'d-dash')}${L(338,118,338,216,'d-dash')}
  ${T(218,238,'t_su','d-small')}${T(348,238,'t_h','d-small')}
  ${T(40,292,'Data must be stable around the active edge.','d-small')}
  ${T(40,316,'The output changes after t_pd; clock skew reduces the margin.','d-small')}
`, 'Timing diagram showing setup and hold windows around a clock edge');

export function diagramFor(type) {
  const fn = D[type];
  if (fn) return fn();
  return wrap(`${T(24,32,'Concept diagram','d-title')}${R(50,70,540,210,10,'d-soft')}${T(84,170,'Diagram placeholder','d-text')}`, 'Concept diagram');
}

export const diagramTypes = Object.keys(D);
