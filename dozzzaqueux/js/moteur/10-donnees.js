/* Dozzzaqueux web — base de données de Dozzzaqueux 3.51 (base.equ version 147 du 13/07/2017 19:30:17, atomes.ato).
 * Jean-Marie Biansan, GPL v2 ou ultérieure. FICHIER GÉNÉRÉ par outils/embarquer-base.js : ne pas modifier.
 * Une espèce par ligne : identifiant|synonyme|sous-type ou genre|charge|conductivité|rayon (Å)|
 *   masse molaire (base) ou masse volumique (minéraux)|formule brute|log K à 25 °C|composition.
 * Composition : « coefficient symbole » (base) ou « coefficient rang en base 36 » (rang : base, aqueux, minéral, organique).
 * Gaz non embarqués : 0. */
(function (racine) {
  'use strict';
  var Dozzz = racine.Dozzz;
  Dozzz.donnees = {
    version: 147,
    date: "13/07/2017 19:30:17",
    atomes: `1|H|hydrogène
2|He|hélium
3|Li|lithium
4|Be|béryllium
5|B|bore
6|C|carbone
7|N|azote
8|O|oxygène
9|F|fluor
10|Ne|néon
11|Na|sodium
12|Mg|magnésium
13|Al|aluminium
14|Si|silicium
15|P|phosphore
16|S|soufre
17|Cl|chlore
18|Ar|argon
19|K|potassium
20|Ca|calcium
21|Sc|scandium
22|Ti|titane
23|V|vanadium
24|Cr|chrome
25|Mn|manganèse
26|Fe|fer
27|Co|cobalt
28|Ni|nickel
29|Cu|cuivre
30|Zn|zinc
31|Ga|gallium
32|Ge|germanium
33|As|arsenic
34|Se|sélénium
35|Br|brome
36|Kr|krypton
37|Rb|rubidium
38|Sr|strontium
39|Y|yttrium
40|Zr|zirconium
41|Nb|niobium
42|Mo|molybdène
43|Tc|technétium
44|Ru|ruthénium
45|Rh|rhodium
46|Pd|palladium
47|Ag|argent
48|Cd|cadmium
49|In|indium
50|Sn|étain
51|Sb|antimoine
52|Te|tellure
53|I|iode
54|Xe|xénon
55|Cs|césium
56|Ba|baryum
57|La|lanthane
58|Ce|cérium
59|Pr|praséodyme
60|Nd|néodyme
61|Pm|prométhium
62|Sm|samarium
63|Eu|europium
64|Gd|gadolinium
65|Tb|terbium
66|Dy|dysprosium
67|Ho|holmium
68|Er|erbium
69|Tm|thulium
70|Yb|ytterbium
71|Lu|lutécium
72|Hf|hafnium
73|Ta|tantale
74|W|tungstène
75|Re|rhénium
76|Os|osmium
77|Ir|iridium
78|Pt|platine
79|Au|or
80|Hg|mercure
81|Tl|thallium
82|Pb|plomb
83|Bi|bismuth
84|Po|polonium
85|At|astate
86|Rn|radon
87|Fr|francium
88|Ra|radium
89|Ac|actinium
90|Th|thorium
91|Pa|protactinium
92|U|uranium
93|Np|neptunium
94|Pu|plutonium
95|Am|américium
96|Cm|curium
97|Bk|berkélium
98|Cf|californium
99|Es|einsteinium
100|Fm|fermium
101|Md|mendélévium
102|No|nobélium
103|Lr|lawrencium`,
    base: `Ag[+]||cation_simple|1|61.9|2.5|107.868|||1 Ag
Al[3+]||cation_simple|3|61|9|26.982|||1 Al
Am[3+]||cation_simple|3||5|243|||1 Am
Ar(aq)||molecule||||39.948|||1 Ar
Au[+]||cation_simple|1||4|196.966|||1 Au
B(OH)3(aq)||acide||||61.833|||1 B,3 H,3 O
Ba[2+]||cation_simple|2|63.6|5|137.327|||1 Ba
Be[2+]||cation_simple|2|45|8|9.012|||1 Be
Bi[3+]||cation_simple|3||5|208.98|||1 Bi
Br[-]||anion_simple|-1|78.1|3|79.904|||1 Br
Ca[2+]||cation_simple|2|59.47|6|40.078|||1 Ca
Cd[2+]||cation_simple|2|54|5|112.411|||1 Cd
Ce[3+]||cation_simple|3|69.8|9|140.115|||1 Ce
Cl[-]||anion_simple|-1|76.31|3|35.453|||1 Cl
Co[2+]||cation_simple|2|55|6|58.933|||1 Co
CrO4[2-]||acide|-2|85|4|115.994|||1 Cr,4 O
Cs[+]||cation_simple|1|77.2|2.5|132.905|||1 Cs
Cu[2+]||cation_simple|2|53.6|6|63.546|||1 Cu
Dy[3+]||cation_simple|3|65.6|5|162.5|||1 Dy
Er[3+]||cation_simple|3|65.9|5|167.26|||1 Er
Eu[3+]||cation_simple|3|67.8|5|151.965|||1 Eu
Fe[3+]||cation_simple|3|68|9|55.847|||1 Fe
Fr[+]||cation_simple|1||2.5|223|||1 Fr
F[-]||anion_simple|-1|55.4|3.5|18.998|||1 F
Ga[3+]||cation_simple|3||9|69.723|||1 Ga
Gd[3+]||cation_simple|3|67.3|5|157.25|||1 Gd
H2AsO4[-]||acide|-1|34|4|140.935|||1 As,2 H,4 O
H2GeO3(aq)||complexe||||122.624|||1 Ge,2 H,3 O
H2O||acide||||18.015|||2 H,1 O
HCO3[-]||acide|-1|44.5|4|61.017|||1 C,1 H,3 O
He(aq)||molecule||||4.003|||1 He
Hf[4+]||cation_simple|4||1.1|178.49|||1 Hf
Hg[2+]||cation_simple|2|68.6|5|200.59|||1 Hg
Ho[3+]||cation_simple|3|66.3|5|164.93|||1 Ho
HPO4[2-]||acide|-2|57|4|95.979|||1 P,1 H,4 O
H[+]||acide|1|349.65|9|1.008|||1 H
In[3+]||cation_simple|3||9|114.82|||1 In
I[-]||anion_simple|-1|76.8|3|126.905|||1 I
Kr(aq)||molecule||||83.8|||1 Kr
K[+]||cation_simple|1|73.48|3|39.098|||1 K
La[3+]||cation_simple|3|69.7|9|138.905|||1 La
Li[+]||cation_simple|1|38.66|6|6.941|||1 Li
Lu[3+]||cation_simple|3||5|174.967|||1 Lu
Mg[2+]||cation_simple|2|53|8|24.305|||1 Mg
Mn[2+]||cation_simple|2|53.5|6|54.938|||1 Mn
MoO4[2-]||acide|-2|74.5|4.5|159.938|||1 Mo,4 O
Na[+]||cation_simple|1|50.08|4|22.99|||1 Na
NbO3[-]||acide|-1||4|140.905|||1 Nb,3 O
Nd[3+]||cation_simple|3|69.4|9|144.24|||1 Nd
Ne(aq)||molecule||||20.18|||1 Ne
Ni[2+]||cation_simple|2|49.6|6|58.69|||1 Ni
NO3[-]|ion nitrate|acide|-1|71.42|3|62.005|||1 N,3 O
NpO2[+]||ion|1||4|237.048|||1 Np,2 O
O2(aq)||molecule||||31.999|||2 O
Pb[2+]||cation_simple|2|71|4.5|207.2|||1 Pb
Pd[2+]||cation_simple|2||4.5|106.42|||1 Pd
Pm[3+]||cation_simple|3||9|147|||1 Pm
Pr[3+]||cation_simple|3|69.5|9|140.908|||1 Pr
Pt[2+]||cation_simple|2||4.5|195.08|||1 Pt
PuO2[+]||ion|1||4|275.999|||1 Pu,2 O
Ra[2+]||cation_simple|2|66.8|5|226.025|||1 Ra
Rb[+]||cation_simple|1|77.8|2.5|85.468|||1 Rb
ReO4[-]||ion|-1|54.9|4|250.205|||1 Re,4 O
Rh[3+]||cation_simple|3||9|102.906|||1 Rh
Rn(aq)||molecule||||222|||1 Rn
RuO4[2-]||ion|-2||4|165.068|||1 Ru,4 O
SbO2[-]||ion|-1||4|153.749|||1 Sb,2 O
Sc[3+]||cation_simple|3|64.7|9|44.956|||1 Sc
SeO3[2-]||ion|-2||4|126.958|||1 Se,3 O
SiO2(aq)||molecule||||60.084|||1 Si,2 O
Sm[3+]||cation_simple|3|68.5|9|150.36|||1 Sm
Sn[2+]||cation_simple|2||6|118.71|||1 Sn
SO4[2-]|ion sulfate|acide|-2|80|4|96.064|||1 S,4 O
Sr[2+]||cation_simple|2|59.4|5|87.62|||1 Sr
Tb[3+]||cation_simple|3||9|158.925|||1 Tb
TcO4[-]||ion|-1||4|161.998|||1 Tc,4 O
Th[4+]||cation_simple|4||1.1|232.038|||1 Th
Ti(OH)4(aq)||complexe||||115.909|||1 Ti,4 H,4 O
Tl[+]||cation_simple|1|74.7|2.5|204.383|||1 Tl
Tm[3+]||cation_simple|3|65.4|5|168.934|||1 Tm
UO2[2+]||ion|2|32|4.5|270.028|||1 U,2 O
VO2[+]||ion|1||4|82.94|||1 V,2 O
WO4[2-]||ion|-2|69|5|247.848|||1 W,4 O
Xe(aq)||molecule||||131.29|||1 Xe
Yb[3+]||cation_simple|3|65.6|5|173.04|||1 Yb
Y[3+]||cation_simple|3|62|9|88.906|||1 Y
Zn[2+]||cation_simple|2|52.8|6|65.39|||1 Zn
Zr[4+]||cation_simple|4||1.1|91.224|||1 Zr`,
    aqueux: `Ag(CN)2[-]|||-1||4|||21.1|1 0,2 91
Ag(CN)3[2-]||complexe|-2||4|||21.8|1 0,3 91
Ag(CN)4[3-]||complexe|-3||4|||20.7|1 0,4 91
Ag(CO3)2[3-]|||-3||4|||-18.5062|-2 z,1 0,2 t
Ag(HS)2[-]|||-1||4|||17.6999|1 0,2 kc
Ag(NH3)2[+]|||1||3|||7.2|1 0,2 pj
Ag(OH)2[-]||complexe|-1|||||3.6|2 ro,1 0
Ag(OH)3[2-]||complexe|-2|||||4.8|1 0,3 ro
Ag(S2O3)2[3-]|||-3||3|||13.5|1 0,2 x7
Ag(SCN)2[-]|||-1||3|||9.1|1 0,2 xo
Ag(SCN)4[3-]|||-3||3|||10.1|1 0,4 xo
Ag(SO3)2[3-]|||-3||3|||8.4|1 0,2 yz
AgBr(aq)||||||||4.15|1 0,1 9
AgBr2[-]|||-1||4|||7.1|1 0,2 9
AgBr3[2-]|||-2||4|||7.95|1 0,3 9
AgBr4[3-]|||-3||4|||8.9|1 0,4 9
AgCl(aq)|chloroargent (I)|complexe||||||2.9|1 0,1 d
AgCl2[-]|dichloroargent (I)|complexe|-1||4|||4.7|1 0,2 d
AgCl3[2-]|trichloroargent (I)|complexe|-2||4|||5|1 0,3 d
AgCl4[3-]|tetrachloroargent (I)|complexe|-3||4|||5.9|1 0,4 d
AgCO3[-]|||-1||4|||-7.6416|-1 z,1 0,1 t
AgF(aq)||||||||0.4002|1 0,1 n
AgHS(aq)||complexe||||||13.3|1 0,1 kc
AgI(aq)||||||||6.6|1 0,1 11
AgI2[-]|||-1||3|||10.68|1 0,2 11
AgI3[2-]|||-2||3|||13.37|1 0,3 11
AgI4[3-]|||-3||3|||14.08|1 0,4 11
AgNH3[+]|||1||3|||3.4|1 0,1 pj
AgNO3(aq)||||||||-0.2507|1 0,1 1f
AgOH(aq)||complexe||||||2.3|1 0,1 ro
AgS2O3[-]|||-1||3|||8.9|1 0,1 x7
AgSCN(aq)||complexe||||||7.6|1 0,1 xo
AgS[-]||complexe|-1|||||16.8|1 0,1 zf
Ag[2+]||cation_simple|2||4.5|||-12.1244|-0.5 s,0.25 1h,1 0,1 z
Al(OH)2[+]||complexe|1|||||-10.1|2 s,1 1,-2 z
Al(OH)3(aq)||complexe||||||-16.8|3 s,1 1,-3 z
Al(OH)4[-]||complexe|-1||4|||33.3|1 1,4 ro
Al(SO4)2[-]|||-1||4|||4.9|1 1,2 20
AlF2[+]|Ion difluoroaluminium (III)|complexe|1||4|||11.15|1 1,2 n
AlF3(aq)|Trifluoroaluminium (III)|complexe||||||15.1|1 1,3 n
AlF4[-]|Ion tetrafluoroaluminate (III)|complexe|-1||4|||17.7|1 1,4 n
AlF5[2-]|Ion pentafluoroaluminate (III)|complexe|-2|||||19.4|1 1,5 n
AlF6[3-]|Ion hexafluoroaluminate (III)|complexe|-3|||||19.7|1 1,6 n
AlF[2+]|Ion fluoroaluminium (III)|complexe|2||4.5|||6.1|1 1,1 n
AlH2PO4[2+]|||2||4.5|||3.1|1 1,1 z,1 y
AlHPO4[+]|||1||4|||7.4|1 1,1 y
AlOH[2+]|||2||4.5|||-5.0004|-1 z,1 1,1 s
AlSO4[+]|||1||4|||3.01|1 1,1 20
Am(CO3)2[-]|||-1||4|||-8.35|1 2,2 t,-2 z
Am(CO3)3[3-]|||-3||4|||-15.78|1 2,3 t,-3 z
Am(CO3)5[6-]|||-6||4|||-12.33|1 4b,5 t,-5 z
Am(OH)2[+]|||1||4|||-14.1|1 2,2 s,-2 z
Am(OH)3(aq)||||||||-25.7|1 2,3 s,-3 z
Am(SO4)2[-]|||-1||4|||5.4|1 2,2 20
AmCl[2+]|||2||4.5|||1.05|1 2,1 d
AmCO3[+]|||1||4|||-2.53|1 2,1 t,-1 z
AmF2[+]|||1||4|||5.8|1 2,2 n
AmF[2+]|||2||4.5|||3.4|1 2,1 n
AmH2PO4[2+]|||2||4.5|||10.21|1 2,1 y,1 z
AmN3[2+]|||2||4.5|||1.67|1 2,1 oa
AmNO3[2+]|||2||4.5|||1.33|1 2,1 1f
AmO2[+]|||1||4|||-15.39|1 2,0.5 1h,1 s,-2 z
AmO2[2+]|||2||4.5|||-20.88|1 2,0.75 1h,0.5 s,-1 z
AmOH[2+]|||2||4.5|||-6.4|1 2,1 s,-1 z
AmSCN[2+]|||2|||||1.3|1 2,1 xo
AmSO4[+]|||1||4|||3.85|1 2,1 20
Am[2+]|||2||4.5|||-60.37|1 2,0.5 s,-1 z,-0.25 1h
Am[4+]|||4||5.5|||-22.72|1 2,1 z,0.25 1h,-0.5 s
AsH3(aq)||||||||-155.191|-2 1h,1 z,1 q
AsO2[-]|||-1||4|||-30.5292|-1 s,-0.5 1h,1 q
AsO3F[2-]|||-2||4|||40.2451|-1 s,1 n,1 q
AsO4[3-]||acide|-3||4|||-11.5|-1 z,1 hg
Au(CN)2[-]||complexe|-1||4|||38.3|1 4,2 91
Au(HS)2[-]|||-1||4|||30.9996|1 4,2 kc
Au(NH3)2[+]||complexe|1||4|||27|1 4,2 pj
Au(NH3)4[3+]||complexe|3||4|||30|1 4q,4 pj
Au(SCN)2[+]||complexe|1||4|||42|1 4q,2 xo
Au(SCN)2[-]||complexe|-1||4|||25|1 4,2 xo
AuCl(aq)||||||||7.9201|1 4,1 d
AuCl2[-]|||-1||4|||9.5459|1 4,2 d
AuCl3[2-]|||-2||4|||9.2901|1 4,3 d
AuCl4[-]||complexe|-1||4|||26|1 4q,4 d
Au[3+]||cation_simple|3||5|||-4.3506|-1 s,0.5 1h,1 4,2 z
B2O(OH)5[-]||acide|-1||4|||-18.6851|-1 z,2 5
Ba(Pent)2(aq)|||||||Ba(CH3(CH2)3CO2)2(aq)|-10.4241|-2 z,1 6,2 28o
Ba(Pent)[+]|||1||4||Ba(CH3(CH2)3CO2)+|-5.0673|-1 z,1 6,1 28o
BaB(OH)4[+]|||1||4|||-7.8012|-1 z,1 5,1 6,1 s
BaCl[+]|||1||4|||-0.4977|1 6,1 d
BaCO3(aq)||||||||-7.6834|-1 z,1 6,1 t
BaF[+]|||1||4|||0.3203|1 6,1 n
BaHCO3[+]|||1||4|||1.0174|1 6,1 t
BaNO3[+]|||1||4|||0.9|1 6,1 1f
BaOH[+]||complexe|1|||||0.7|1 6,1 ro
BaS2O3(aq)||complexe||||||2.33|1 6,1 x7
Be(OH)2(aq)||complexe||||||3.1|1 7,2 ro
BeCl2(aq)||||||||-5.7079|1 7,2 d
BeCl[+]|||1||4|||-4.8474|1 7,1 d
BeF2(aq)|difluoroberyllium (II)|complexe||||||8.8|1 7,2 n
BeF3[-]|Ion trifluoroberyllium (II)|complexe|-1||4|||11.8|1 7,3 n
BeF[+]|Ion fluoroberyllium (II)|complexe|1||4|||5.1|1 7,1 n
BeOH[+]||acide|1||4|||-6|1 s,1 7,-1 z
BF2(OH)2[-]|||-1||4|||6.6174|-1 s,1 5,1 z,2 n
BF3OH[-]|||-1||4|||13.1908|-2 s,1 5,2 z,3 n
BF4[-]|||-1||4|||18.0049|-3 s,1 5,3 z,4 n
BH4[-]|||-1||4|||-237.103|-2 1h,-1 z,1 5,1 s
Bi(SCN)2[+]||complexe|1||4|||1.9|1 8,2 xo
Bi(SCN)3(aq)||complexe|||4|||2.7|1 8,3 xo
Bi(SCN)4[-]||complexe|-1||4|||3.4|1 8,4 xo
Bi(SCN)5[2-]||complexe|-2||4|||3.25|1 8,5 xo
Bi(SCN)6[3-]||complexe|-3||4|||3.2|1 8,6 xo
BiBr2[+]||complexe|1|||||4.45|2 9,1 8
BiBr3(aq)||complexe||||||6.3|3 9,1 8
BiBr4[-]||complexe|-1|||||7.7|4 9,1 8
BiBr5[2-]||complexe|-2|||||9.3|5 9,1 8
BiBr6[3-]||complexe|-3|||||9.4|6 9,1 8
BiBr[2+]||complexe|2|||||2.3|1 9,1 8
BiCl2[+]|dichlorobismuth (III)|complexe|1|||||3.5|2 d,1 8
BiCl3|trichlorobismuth (III)|complexe||||||5.4|3 d,1 8
BiCl4[-]|tetrachlorobismuth (III)|complexe|-1|||||6.1|4 d,1 8
BiCl5[2-]|pentachlorobismuth (III)|complexe|-2|||||6.7|5 d,1 8
BiCl6[3-]|hexachlorobismuth (III)|complexe|-3|||||6.6|6 d,1 8
BiCl[2+]|chlorobismuth (III)|complexe|2|||||2.4|1 d,1 8
BiI4[-]||complexe|-1|||||15|4 11,1 8
BiI5[2-]||complexe|-2|||||16.8|5 11,1 8
BiI6[3-]||complexe|-3|||||18.8|6 11,1 8
BiO2[-]|||-1||4|||-21.1072|-4 z,1 8,2 s
BiOH[2+]|||2||4.5|||12.4|1 8,1 ro
BiSCN[2+]||complexe|2||4|||0.8|1 8,1 xo
BO2[-]||acide|-1||4|||-9.235|-1 z,-1 s,1 5
Br2(aq)||molecule||||||5.6834|-1 s,0.5 1h,2 9,2 z
Br3[-]||ion|-1|43|4|||7.0696|-1 s,0.5 1h,2 z,3 9
BrO3[-]|||-1|55.7|3.5|||-17.1443|1 9,1.5 1h
BrO4[-]|||-1||4|||-33.104|1 9,2 1h
BrO[-]||acide|-1||4|||-10.9167|0.5 1h,1 9
Ca(NH3)2[2+]||complexe|2||4|||-0.8|1 a,2 pj
Ca(NH3)3[2+]||complexe|2||4|||-1.6|1 a,3 pj
Ca(NH3)4[2+]||complexe|2||4|||-2.7|1 a,4 pj
Ca(Pent)2(aq)|||||||Ca(CH3(CH2)3CO2)2(aq)|-9.5042|-2 z,1 a,2 28o
Ca(Pent)[+]|||1||4||Ca(CH3(CH2)3CO2)+|-4.5674|-1 z,1 a,1 28o
Ca2UO2(CO3)3(aq)||||||||-1.15|2 a,1 28,3 t,-3 z
CaB(OH)4[+]|||1||4|||-7.4222|-1 z,1 5,1 a,1 s
CaCl2(aq)||||||||-0.6436|1 a,2 d
CaCl[+]|||1||4|||-0.2925|1 a,1 d
CaCO3(aq)||||||||-7.0017|-1 z,1 a,1 t
CaF[+]|||1||4|||0.6817|1 a,1 n
CaHCO3[+]|||1||4|||1.0467|1 a,1 t
CaHP2O7[-]||complexe|-1||4|||2.3|1 a,1 jy
CaHPO4(aq)||||||||1.7|1 a,1 y
CaHSiO3[+]|||1||4|||-8.5752|-1 z,1 a,1 s,1 1x
CaNH3[2+]||complexe|2||4|||-0.2|1 a,1 pj
CaNO3[+]|||1||4|||0.7|1 a,1 1f
CaOH[+]||complexe|1||4|||1.3|1 a,1 ro
CaP2O7[2-]|||-2||4|||5|1 a,1 rp
CaPO4[-]|||-1||4|||-5.8618|-1 z,1 a,1 y
CaS2O3(aq)||complexe||||||1.91|1 x7,1 a
CaSO4(aq)||||||||2.3|1 a,1 20
CaUO2(CO3)3[2-]|||-2||4|||-5.58|1 a,1 28,3 t,-3 z
Cd(CN)2(aq)||||||||10.6|1 b,2 91
Cd(CN)3[-]|||-1||4|||15.3|1 b,3 91
Cd(CN)4[2-]|||-2||4|||18.9|1 b,4 91
Cd(CO3)2[2-]|||-2||4|||-14.2576|-2 z,1 b,2 t
Cd(N3)2(aq)||||||||2.4606|1 b,2 oa
Cd(N3)3[-]|||-1||4|||3.1263|1 b,3 oa
Cd(N3)4[2-]|||-2||4|||3.4942|1 b,4 oa
Cd(NH3)2[2+]|||2||4.5|||4.65|1 b,2 pj
Cd(NH3)3[2+]||complexe|2||4|||6.04|1 b,3 pj
Cd(NH3)4[2+]|||2||4.5|||6.92|1 b,4 pj
Cd(NH3)5[2+]||complexe|2||4|||6.6|1 b,5 pj
Cd(NH3)6[2+]||complexe|2||4|||4.9|1 b,6 pj
Cd(NH3)[2+]|||2||4.5|||2.6|1 b,1 pj
Cd(OH)(P2O7)[3-]||complexe|-3||4|||11.8|1 rp,1 ro,1 b
Cd(OH)2(aq)||complexe||||||7.7|1 b,2 ro
Cd(OH)3[-]||complexe|-1|||||10.3|1 b,3 ro
Cd(OH)4[2-]||complexe|-2|||||12|1 b,4 ro
Cd(OH)Cl(aq)||||||||-7.4328|-1 z,1 b,1 d,1 s
Cd(Pent)2(aq)|||||||Cd(CH3(CH2)3CO2)2(aq)|-7.0742|-2 z,1 b,2 28o
Cd(Pent)[+]|||1||4||Cd(CH3(CH2)3CO2)+|-3.237|-1 z,1 b,1 28o
Cd(SCN)2(aq)||||||||2|1 b,2 xo
Cd(SCN)3[-]|||-1||4|||2.6|1 b,3 xo
CdBr2(aq)||complexe||||||2.1|1 b,2 9
CdBr3[-]||complexe|-1||4|||2.16|1 b,3 9
CdBr4[2-]||complexe|-2|||||2.53|4 9,1 b
CdBr[+]||complexe|1||4|||1.56|1 9,1 b
CdCl2(aq)||complexe||||||2.1|1 b,2 d
CdCl3[-]||complexe|-1||4|||1.5|1 b,3 d
CdCl4[2-]|||-2||4|||0.9|1 b,4 d
CdCl[+]|chlorocadnium (II)|complexe|1||4|||1.6|1 b,1 d
CdCN[+]|||1||4|||5.5|1 91,1 b
CdCO3(aq)||||||||-7.3288|-1 z,1 b,1 t
CdF2(aq)||||||||1.4103|1 b,2 n
CdF[+]|||1||4|||1.0797|1 b,1 n
CdHCO3[+]|||1||4|||1.5|1 b,1 t
CdI2(aq)||||||||3.4|1 b,2 11
CdI3[-]|||-1||4|||5|1 b,3 11
CdI4[2-]|||-2||4|||6.15|1 b,4 11
CdI[+]|||1||4|||2.4|1 b,1 11
CdN3[+]|||1||4|||1.497|1 b,1 oa
CdNO2[+]|||1||4|||2.37|1 b,1 qc
CdOH[+]||complexe|1|||||4.3|1 b,1 ro
CdP2O7[2-]|||-2||4|||8.7|1 b,1 rp
CdS2O3(aq)||complexe||||||3.94|1 b,1 x7
CdSCN[+]|||1||4|||1.4|1 b,1 xo
CdSeO4(aq)||||||||2.27|1 b,1 xr
CdSO4(aq)||||||||0.85|1 b,1 20
Ce(CO3)2[-]|||-1||4|||-8.1576|-2 z,1 c,2 t
Ce(HPO4)2[-]|||-1||4|||8.7|1 c,2 y
Ce(OH)2[2+]|||2||4.5|||27.1|1 8w,2 ro
Ce(PO4)2[3-]|||-3||4|||-6.1437|-2 z,1 c,2 y
Ce(SO4)2(aq)||complexe||||||8|2 20,1 8w
Ce(SO4)3[2-]||complexe|-2|||||10.4|3 20,1 8w
CeBr[2+]|||2||4.5|||0.3797|1 9,1 c
CeCl2[+]|||1||4|||0.0308|1 c,2 d
CeCl3(aq)||||||||-0.3936|1 c,3 d
CeCl4[-]|||-1||4|||-0.7447|1 c,4 d
CeClO4[2+]|||2||4.5|||1.9102|1 c,1 8z
CeCl[2+]|||2||4.5|||0.3086|1 c,1 d
CeCO3[+]|||1||4|||-2.9284|-1 z,1 c,1 t
CeF2[+]|||1||4|||7.2714|1 c,2 n
CeF3(aq)||||||||9.5144|1 c,3 n
CeF4[-]|||-1||4|||11.3909|1 c,4 n
CeF[2+]|||2||4.5|||4.2221|1 c,1 n
CeH2PO4[2+]|||2||4.5|||9.6683|1 c,1 z,1 y
CeHCO3[2+]|||2||4.5|||1.919|1 c,1 t
CeHPO4[+]|||1||4|||5.2|1 c,1 y
CeIO3[2+]|||2||4.5|||1.9|1 c,1 l2
CeNO3[2+]|||2||4.5|||1.3143|1 c,1 1f
CeOH[2+]|||2||4.5|||-9|-1 z,1 c,1 s
CeOH[3+]|||3||5|||13.3|1 8w,1 ro
CePO4(aq)||||||||-0.9718|-1 z,1 c,1 y
CeSO4[+]|||1||4|||-3.687|1 c,1 20
CeSO4[2+]||complexe|2|||||3.5|1 20,1 8w
Ce[2+]|||2||4.5|||-85.0525|-1 z,-0.25 1h,0.5 s,1 c
Ce[4+]||cation_simple|4||11|||-8.0394|-0.5 s,0.25 1h,1 c,1 z
ClO2[-]||ion|-1|52|4|||-23.108|1 d,1 1h
ClO3[-]||ion|-1|64.6|3.5|||-17.2608|1 d,1.5 1h
ClO4[-]||ion|-1|67.3|3.5|||-15.7091|1 d,2 1h
ClO[-]||acide|-1||4|||-15.1014|0.5 1h,1 d
CN[-]||acide|-1|78|3|||-56.0505|-2 s,-0.5 1h,1 t,1 pj
CO(aq)||molecule||||||-41.7002|-1 s,-0.5 1h,1 z,1 t
Co(HS)2(aq)||||||||9.0306|1 e,2 kc
Co(NH3)2[2+]||complexe|2||4|||3.62|1 e,2 pj
Co(NH3)2[3+]||complexe|3||4|||14|1 9x,2 pj
Co(NH3)3[2+]||complexe|2||4|||4.61|1 e,3 pj
Co(NH3)3[3+]||complexe|3||4|||20.1|1 9x,3 pj
Co(NH3)4[2+]||complexe|2||4|||5.31|1 e,4 pj
Co(NH3)4[3+]||complexe|3||4|||25.7|1 9x,4 pj
Co(NH3)5[2+]||complexe|2||4|||5.43|1 e,5 pj
Co(NH3)5[3+]||complexe|3||4|||30.8|1 9x,5 pj
Co(NH3)6[2+]||complexe|2||4|||4.75|1 e,6 pj
Co(NH3)6[3+]||complexe|3||4|||35.2|1 9x,6 pj
Co(OH)3[-]||complexe|-1|||||10.2|1 e,3 ro
Co(Pent)2(aq)|||||||Co(CH3(CH2)3CO2)2(aq)|-6.924|-2 z,1 e,2 28o
Co(Pent)[+]|||1||4||Co(CH3(CH2)3CO2)+|-3.1571|-1 z,1 e,1 28o
CO2(aq)||acide||||||6.35|-1 s,1 z,1 t
CO3[2-]||acide|-2|69.3|4.5|||-10.3|-1 z,1 t
CoBr2(aq)||||||||-0.0358|1 e,2 9
CoCl[+]|||1||4|||0.5703|1 d,1 e
CoF[+]|||1||4|||1.0203|1 e,1 n
CoHS[+]|||1||4|||5.9813|1 e,1 kc
CoI2(aq)||||||||-0.0944|1 e,2 11
CoNH3[2+]||complexe|2||4|||2.05|1 e,1 pj
CoNH3[3+]||complexe|3||4|||7.3|1 9x,1 pj
CoNO3[+]|||1||4|||0.2|1 e,1 1f
CoOH[+]|||1||4|||5.1|1 e,1 ro
CoOH[2+]|||2||4.5|||-1.8|-1 z,1 9x,1 s
CoS2O3(aq)||complexe||||||2.05|1 e,1 x7
CoSCN[+]||complexe|1||4|||1|1 e,1 xo
CoSeO4(aq)||||||||2.7|1 e,1 xr
CoSO4(aq)||||||||2.5|1 e,1 20
Co[3+]||cation_simple|3||9|||-11.4845|-0.5 s,0.25 1h,1 e,1 z
Cr(OH)2[+]||complexe|1|||||18.3|1 ac,2 ro
Cr(SCN)2(aq)||complexe||||||1.9|1 ab,2 xo
Cr2O7[2-]||ion|-2||4|||14.7024|-1 s,2 f,2 z
CrBr[2+]|||2||4.5|||-4.7426|1 9,1 ac
CrCl2[+]|||1||4|||-1.8017|1 ac,2 d
CrCl[2+]|||2||4.5|||-2.1103|1 d,1 ac
CrF2[+]|Ion difluorochrome (III)|complexe|1|||||7.7|2 n,1 ac
CrF3(aq)|Trifluorochrome(III)|complexe||||||10.2|1 ac,3 n
CrF[2+]|Ion fluorochrome (III)|complexe|2|||||4.4|1 n,1 ac
CrO3Cl[-]|||-1||4|||-2.8185|-3 z,0.75 1h,1 d,1 ac,1.5 s
CrO4[3-]||ion|-3||4|||-20.4013|-1 z,-0.25 1h,1 f,0.5 s
CrOH[2+]|||2||4.5|||10.2|1 ac,1 ro
CrSCN[+]||complexe|1||4|||1.1|1 ab,1 xo
Cr[2+]||cation_simple|2||6|||-19.0425|-2 s,-1 1h,1 f,4 z
Cr[3+]||cation_simple|3|67|9|||9.7151|-2.5 s,-0.75 1h,1 f,5 z
CsBr(aq)||||||||0.022|1 9,1 g
CsCl(aq)||||||||-0.1385|1 d,1 g
CsI(aq)||||||||0.9822|1 g,1 11
CsOH(aq)||||||||-15.6847|-1 z,1 g,1 s
Cu(CN)2[-]||complexe|-1||4|||24|1 bp,2 91
Cu(CN)3[2-]||complexe|-2||4|||28.6|1 bp,3 91
Cu(CN)4[3-]||complexe|-3||4|||30.3|1 bp,4 91
Cu(CO3)2[2-]|||-2||4|||-10.4757|-2 z,1 h,2 t
Cu(NH3)2[+]||complexe|1||4|||10.8|1 bp,2 pj
Cu(NH3)2[2+]|||2||4.5|||7.61|1 h,2 pj
Cu(NH3)3[2+]|||2||4.5|||10.48|1 h,3 pj
Cu(NH3)4[2+]||complexe|2||4|||12.59|1 h,4 pj
Cu(NO2)2(aq)||||||||3.03|1 h,2 qc
Cu(OH)2(aq)||complexe||||||14.3|1 h,2 ro
Cu(OH)2[-]||complexe|-1|||||13.2|1 bp,2 ro
Cu(P2O7)2[6-]|||-6||4|||9|1 h,2 rp
Cu(Pent)2(aq)|||||||Cu(CH3(CH2)3CO2)2(aq)|-6.1741|-2 z,1 h,2 28o
Cu(Pent)[+]|||1||4||Cu(CH3(CH2)3CO2)+|-2.7473|-1 z,1 h,1 28o
Cu(S2O3)2[3-]||complexe|-3|||||12.2|1 bp,2 x7
Cu(S2O3)3[5-]||complexe|-5|||||13.8|1 bp,3 x7
Cu(SCN)2(aq)||complexe|||4|||2.5|2 xo,1 h
Cu(SCN)2[-]||complexe|-1||4|||11|1 bp,2 xo
Cu(SCN)3[-]||complexe|-1||4|||2.7|3 xo,1 h
Cu(SCN)4[2-]||complexe|-2||4|||3|4 xo,1 h
Cu(SO4)2[2-]||complexe|-2|||||1.1|2 20,1 h
Cu(SO4)3[4-]||complexe|-4|||||2.3|3 20,1 h
CuCl2(aq)||||||||-0.5|1 h,2 d
CuCl[+]||complexe|1||4|||0.1|1 d,1 h
CuCO3(aq)||||||||-3.3735|-1 z,1 h,1 t
CuCO3(OH)2[2-]|||-2||4|||-23.444|-3 z,1 h,1 t,2 s
CuF[+]|Ion fluorocuivre (II)|complexe|1||4|||0.7|1 h,1 n
CuH2PO4[+]|||1||4|||8.9654|1 h,1 z,1 y
CuHPO4(aq)||||||||4.06|1 h,1 y
CuNH3[+]||complexe|1||4|||5.9|1 bp,1 pj
CuNH3[2+]|||2||4.5|||4.13|1 h,1 pj
CuNO2[+]|||1||4|||2.02|1 h,1 qc
CuOH(aq)||complexe||||||6.1|1 bp,1 ro
CuOH[+]|||1||4|||6|1 h,1 ro
CuP2O7[2-]||complexe|-2||4|||6.7|1 h,1 rp
CuPO4[-]|||-1||4|||-2.4718|-1 z,1 h,1 y
CuS2O3[-]||complexe|-1|||||10.3|1 bp,1 x7
CuSCN[+]||complexe|1||4|||1.7|1 xo,1 h
CuSO4(aq)||||||||1|1 h,1 20
CuTetraglycineH-1||complexe||||||-5.56|1 bo,-1 z
CuTetraglycineH-2[-]||complexe|-1|||||-6.91|-1 z,1 bk
CuTetraglycineH-3[2-]||complexe|-2|||||-9.18|-1 z,1 bl
CuTetraglycineH[2+]||complexe|2|||||4.03|1 bo,1 z
CuTetraglycine[+]||complexe|1|||||5.04|1 h,1 2t0
Cu[+]||cation_simple|1||4|||-18.7704|-1 z,-0.25 1h,0.5 s,1 h
Dy(CO3)2[-]|||-1||4|||-7.4576|-2 z,1 i,2 t
Dy(HPO4)2[-]|||-1||4|||9.8|1 i,2 y
Dy(OH)4[-]|||-1||4|||-33.4803|-4 z,1 i,4 s
Dy(PO4)2[3-]|||-3||4|||-3.4437|-2 z,1 i,2 y
Dy(SO4)2[-]|||-1||4|||5|1 i,2 20
DyCl2[+]|||1||4|||-0.0425|1 i,2 d
DyCl3(aq)||||||||-0.4669|1 i,3 d
DyCl4[-]|||-1||4|||-0.8913|1 i,4 d
DyCl[2+]|||2||4.5|||0.2353|1 d,1 i
DyCO3[+]|||1||4|||-2.3324|-1 z,1 i,1 t
DyF2[+]|||1||4|||8.151|1 i,2 n
DyF3(aq)||||||||10.7605|1 i,3 n
DyF4[-]|||-1||4|||12.8569|1 i,4 n
DyF[2+]|||2||4.5|||4.6619|1 i,1 n
DyH2PO4[2+]|||2||4.5|||9.3751|1 i,1 z,1 y
DyHCO3[2+]|||2||4.5|||1.6991|1 i,1 t
DyHPO4[+]|||1||4|||5.8|1 i,1 y
DyNO3[2+]|||2||4.5|||0.1415|1 i,1 1f
DyO2H(aq)||||||||-24.8309|-3 z,1 i,2 s
DyO2[-]|||-1||4|||-33.4804|-4 z,1 i,2 s
DyOH[2+]|||2||4.5|||-7.8342|-1 z,1 i,1 s
DyO[+]|||1||4|||-16.1171|-2 z,1 i,1 s
DyPO4(aq)||||||||0.1782|-1 z,1 i,1 y
DySO4[+]|||1||4|||3.643|1 i,1 20
Dy[2+]||cation_simple|2||4.5|||-62.4759|-1 z,-0.25 1h,0.5 s,1 i
Dy[4+]|||4||5.5|||-53.9989|-0.5 s,0.25 1h,1 i,1 z
Er(CO3)2[-]|||-1||4|||-7.2576|-2 z,1 j,2 t
Er(HPO4)2[-]|||-1||4|||10|1 j,2 y
Er(OH)4[-]|||-1||4|||-32.5803|-4 z,1 j,4 s
Er(PO4)2[3-]|||-3||4|||-3.2437|-2 z,1 j,2 y
Er(SO4)2[-]|||-1||4|||5|1 j,2 20
ErCl2[+]|||1||4|||-0.0425|1 j,2 d
ErCl3(aq)||||||||-0.4669|1 j,3 d
ErCl4[-]|||-1||4|||-0.8913|1 j,4 d
ErCl[2+]|||2||4.5|||0.3086|1 d,1 j
ErCO3[+]|||1||4|||-2.1858|-1 z,1 j,1 t
ErF2[+]|||1||4|||8.2976|1 j,2 n
ErF3(aq)||||||||10.9071|1 j,3 n
ErF4[-]|||-1||4|||13.0768|1 j,4 n
ErF[2+]|||2||4.5|||4.7352|1 j,1 n
ErH2PO4[2+]|||2||4.5|||9.4484|1 j,1 z,1 y
ErHCO3[2+]|||2||4.5|||1.7724|1 j,1 t
ErHPO4[+]|||1||4|||5.9|1 j,1 y
ErNO3[2+]|||2||4.5|||0.1415|1 j,1 1f
ErO2H(aq)||||||||-24.3178|-3 z,1 j,2 s
ErO2[-]|||-1||4|||-32.6008|-4 z,1 j,2 s
ErOH[2+]|||2||4.5|||-7.7609|-1 z,1 j,1 s
ErO[+]|||1||4|||-15.9705|-2 z,1 j,1 s
ErPO4(aq)||||||||0.3782|-1 z,1 j,1 y
ErSO4[+]|||1||4|||3.5697|1 j,1 20
Er[2+]||cation_simple|2||4.5|||-71.5652|-1 z,-0.25 1h,0.5 s,1 j
Er[4+]||cation_simple|4||5.5|||-75.1095|-0.5 s,0.25 1h,1 j,1 z
Eu(CO3)2[-]|||-1||4|||-8.3993|-2 z,1 k,2 t
Eu(CO3)3[3-]|||-3||4|||-16.8155|-3 z,1 k,3 t
Eu(HPO4)2[-]|||-1||4|||9.6|1 k,2 y
Eu(OH)2CO3[-]|||-1||4|||-17.8462|-3 z,1 k,1 t,2 s
Eu(OH)2[+]|||1||4|||-14.8609|-2 z,1 k,2 s
Eu(OH)3(aq)||||||||-24.1253|-3 z,1 k,3 s
Eu(OH)4[-]|||-1||4|||-36.5958|-4 z,1 k,4 s
Eu(Pent)2[+]|||1||4||Eu(CH3(CH2)3CO2)2+|-4.9441|-2 z,1 k,2 28o
Eu(Pent)[+]|||1||4||Eu(CH3(CH2)3CO2)+|-4.9302|-1 z,1 eg,1 28o
Eu(Pent)[2+]|||2||4.5||Eu(CH3(CH2)3CO2)++|-2.0773|-1 z,1 k,1 28o
Eu(PO4)2[3-]|||-3||4|||-3.9837|-2 z,1 k,2 y
Eu(SO4)2[-]|||-1||4|||5.4693|1 k,2 20
Eu2(OH)2[4+]|||4||5.5|||-6.9182|-2 z,2 k,2 s
EuBr2[+]|||1||4|||0.2145|1 k,2 9
EuBrO3[2+]|||2||4.5|||4.5823|1 63,1 k
EuBr[2+]|||2||4.5|||0.5572|1 9,1 k
EuCl2(aq)||||||||1.2036|1 eg,2 d
EuCl2[+]|||1||4|||-0.0425|1 k,2 d
EuCl3(aq)||||||||-0.4669|1 k,3 d
EuCl3[-]|||-1||4|||1.952|1 eg,3 d
EuCl4[-]|||-1||4|||-0.8913|1 k,4 d
EuCl4[2-]|||-2||4|||2.7737|1 eg,4 d
EuCl[+]|||1||4|||0.3086|1 d,1 eg
EuCl[2+]|||2||4.5|||0.3086|1 d,1 k
EuCO3[+]|||1||4|||-2.4057|-1 z,1 k,1 t
EuF2(aq)||||||||-2.1111|1 eg,2 n
EuF2[+]|||1||4|||7.7112|1 k,2 n
EuF3(aq)||||||||10.1741|1 k,3 n
EuF3[-]|||-1||4|||-2.5802|1 eg,3 n
EuF4[-]|||-1||4|||12.1239|1 k,4 n
EuF4[2-]|||-2||4|||-2.9027|1 eg,4 n
EuF[+]|||1||4|||-1.422|1 eg,1 n
EuF[2+]|||2||4.5|||4.442|1 k,1 n
EuH2PO4[2+]|||2||4.5|||9.4484|1 k,1 z,1 y
EuHCO3[2+]|||2||4.5|||1.6258|1 k,1 t
EuHPO4[+]|||1||4|||5.7|1 k,1 y
EuIO3[2+]|||2||4.5|||2.156|1 k,1 l2
EuNO3[2+]|||2||4.5|||0.8745|1 k,1 1f
EuO2H(aq)||||||||-25.4173|-3 z,1 k,2 s
EuO2[-]|||-1||4|||-34.5066|-4 z,1 k,2 s
EuOH(CO3)2[2-]|||-2||4|||-15.176|-3 z,1 k,1 s,2 t
EuOHCO3(aq)||||||||-8.4941|-2 z,1 k,1 s,1 t
EuOH[2+]|||2||4.5|||-7.9075|-1 z,1 k,1 s
EuO[+]|||1||4|||-16.337|-2 z,1 k,1 s
EuPO4(aq)||||||||-0.1218|-1 z,1 k,1 y
EuSO4[+]|||1||4|||3.643|1 k,1 20
Eu[2+]||cation_simple|2||4.5|||-27.4382|-1 z,-0.25 1h,0.5 s,1 k
Eu[4+]||cation_simple|4||5.5|||-82.806|-0.5 s,0.25 1h,1 k,1 z
Fe(CN)6[3-]|||-3|100.9|4|||31|1 l,6 91
Fe(CN)6[4-]|||-4|110.4|4|||24|1 fm,6 91
Fe(HP2O7)2[3-]||complexe|-3||4|||22.2|1 l,2 jy
Fe(NH3)2[2+]||complexe|2||4|||2.2|1 fm,2 pj
Fe(NH3)4[2+]||complexe|2||4|||3.7|1 fm,4 pj
Fe(OH)2[+]||complexe|1|||||21.7|1 l,2 ro
Fe(Pent)2(aq)|||||||Fe(CH3(CH2)3CO2)2(aq)|-7.1571|-2 z,1 fm,2 28o
Fe(Pent)[+]|||1||4||Fe(CH3(CH2)3CO2)+|-3.2802|-1 z,1 fm,1 28o
Fe(SCN)2[+]||complexe|1||4|||4.2|1 l,2 xo
Fe(SCN)3(aq)||complexe|||4|||5.6|1 l,3 xo
Fe(SCN)4[-]||complexe|-1||4|||6.4|1 l,4 xo
Fe(SCN)5[2-]||complexe|-2||4|||6.4|1 l,5 xo
Fe(SO4)2[-]|||-1||4|||5.4|1 l,2 20
FeBr[2+]||complexe|2|||||-0.3|1 l,1 9
FeCl2[+]|||1||4|||0.7|1 l,2 d
FeCl3(aq)|Trichlorofer (III)|complexe||||||-0.7|3 d,1 l
FeCl4[-]|||-1||4|||-0.79|1 l,4 d
FeCl4[2-]|||-2||4|||-1.9|1 fm,4 d
FeCl[+]|||1||4|||0.4|1 d,1 fm
FeCl[2+]||complexe|2||4.5|||0.6|1 d,1 l
FeCO3(aq)||||||||-5.5988|-1 z,1 fm,1 t
FeCO3[+]|||1||4|||-0.6088|-1 z,1 l,1 t
FeF2[+]|Ion difluorofer (III)|complexe|1||4|||9.2|1 l,2 n
FeF3(aq)|Trifluorofer (III)|complexe||||||11.9|3 n,1 l
FeF[+]|||1||4|||1.4272|1 n,1 fm
FeF[2+]|Ion fluorofer (III)|complexe|2||4.5|||5.2|1 n,1 l
FeHCO3[+]|||1||4|||2.72|1 fm,1 t
FeHPO4[+]|||1||4|||9.35|1 l,1 y
FeNH3[2+]||complexe|2||4|||1.4|1 pj,1 fm
FeNO2[2+]|||2||4.5|||3.15|1 l,1 qc
FeNO3[2+]|||2||4.5|||1|1 l,1 1f
FeOH[+]|||1||4|||4.5|1 fm,1 ro
FeOH[2+]|||2||4.5|||11|1 l,1 ro
FePO4[-]|||-1||4|||-4.3918|-1 z,1 fm,1 y
FeS2O3(aq)||complexe||||||0.9|1 x7,1 fm
FeS2O3[+]||complexe|1|||||2.1|1 l,1 x7
FeSCN[+]||complexe|1||4|||1|1 fm,1 xo
FeSCN[2+]||complexe|2||4|||2.3|1 l,1 xo
FeSO4(aq)||||||||2.2|1 fm,1 20
FeSO4[+]|||1||4|||4|1 l,1 20
Fe[2+]||cation_simple|2|54|6|||-8.4899|0.5 s,-0.25 1h,1 l,-1 z
GaF[2+]|fluorogadolinium (III)|complexe|2|||||5.1|1 n,1 o
GaOH[2+]|||2||4.5|||11.1|1 o,1 ro
Gd(CO3)2[-]|||-1||4|||-7.5576|-2 z,1 p,2 t
Gd(HPO4)2[-]|||-1||4|||9.6|1 p,2 y
Gd(OH)4[-]|||-1||4|||-33.8803|-4 z,1 p,4 s
Gd(Pent)2[+]|||1||4||Gd(CH3(CH2)3CO2)2+|-5.1846|-2 z,1 p,2 28o
Gd(Pent)[2+]|||2||4.5||Gd(CH3(CH2)3CO2)++|-2.2071|-1 z,1 p,1 28o
Gd(PO4)2[3-]|||-3||4|||-3.9437|-2 z,1 p,2 y
Gd(SO4)2[-]|||-1||4|||5.1|1 p,2 20
GdCl2[+]|||1||4|||-0.0425|1 p,2 d
GdCl3(aq)||||||||-0.4669|1 p,3 d
GdCl4[-]|||-1||4|||-0.8913|1 p,4 d
GdCl[2+]|||2||4.5|||0.3086|1 d,1 p
GdCO3[+]|||1||4|||-2.479|-1 z,1 p,1 t
GdF2[+]|||1||4|||7.9311|1 p,2 n
GdF3(aq)||||||||10.4673|1 p,3 n
GdF4[-]|||-1||4|||12.4904|1 p,4 n
GdF[2+]|||2||4.5|||4.5886|1 n,1 p
GdH2PO4[2+]|||2||4.5|||9.4484|1 p,1 z,1 y
GdHCO3[2+]|||2||4.5|||1.6991|1 p,1 t
GdHPO4[+]|||1||4|||-185.109|1 p,1 y
GdNO3[2+]|||2||4.5|||0.4347|1 p,1 1f
GdO2H(aq)||||||||-25.2707|-3 z,1 p,2 s
GdO2[-]|||-1||4|||-34.4333|-4 z,1 p,2 s
GdOH[2+]|||2||4.5|||-7.9075|-1 z,1 p,1 s
GdO[+]|||1||4|||-16.337|-2 z,1 p,1 s
GdPO4(aq)||||||||-0.1218|-1 z,1 p,1 y
GdSO4[+]|||1||4|||-3.687|1 p,1 20
Gd[2+]||cation_simple|2||4.5|||-86.0054|-1 z,-0.25 1h,0.5 s,1 p
Gd[4+]||cation_simple|4||5.5|||-103.99|-0.5 s,0.25 1h,1 p,1 z
H2(aq)||molecule||||||-46.1066|-0.5 1h,1 s
H2AsO3[-]||acide|-1||4|||-30.5349|-0.5 1h,1 q
H2CrO4(aq)||acide||||||4.5446|1 f,2 z
H2F2(aq)||||||||3.18|1 z,1 hu
H2N2O2(aq)||acide||||||7.2|1 z,1 j3
H2O2(aq)||acide||||||1.4492|0.5 1h,1 s
H2P2O7[2-]|||-2||4|||-2.3|-1 z,1 h4
H2PO2[-]|||-1|46|4|||-1.2|-1 z,1 h5
H2PO3F(aq)||||||||12.1047|-1 s,1 n,1 y,3 z
H2PO3[-]||acide|-1||4|||6.7|1 z,1 k0
H2PO4[-]||acide|-1|36|4|||-2.12|-1 z,1 h7
H2S(aq)||acide||||||7|1 z,1 kc
H2S2O3(aq)||||||||0.6|1 z,1 k2
H2S2O4(aq)||acide||||||0.3|1 z,1 k3
H2Se(aq)||||||||3.9|1 z,1 k7
H2SeO3(aq)||||||||2.6|1 z,1 k5
H2SiO4[2-]|||-2||4|||-22.96|-2 z,1 1x,2 s
H2SO3(aq)||acide||||||1.8|1 z,1 k9
H2SO4(aq)||acide||||||-1.0209|1 20,2 z
H2SO5(aq)||acide||||||1|1 kb,1 z
H2VO4[-]|||-1||4|||-2.5221|-3 z,0.25 1h,1 14s,2.5 s
H3AsO3(aq)||acide||||||9.2|1 z,1 gi
H3AsO4(aq)||acide||||||2.2|1 z,1 q
H3P2O7[-]|||-1||4|||-1.5|-1 z,1 ha
H3PO2(aq)||||||||-102.008|-1 1h,1 y,2 z
H3PO3(aq)||acide||||||1.2|1 z,1 gq
H3PO4(aq)||acide||||||9.32|1 y,2 z
H3SiO4[-]||acide|-1||4|||11.9|1 z,1 gx
H3VO4(aq)||||||||-3.2805|-1 z,1 29,2 s
H4P2O7(aq)||||||||15.9559|-1 s,2 y,4 z
H4SiO4(aq)||acide||||||9.7|1 z,1 h8
HAlO2(aq)||||||||-15.6016|-3 z,1 1,2 s
HAsO2(aq)||||||||-21.3007|-1 s,-0.5 1h,1 z,1 q
HAsO3F[-]|||-1||4|||46.1158|-1 s,1 n,1 z,1 q
HAsO3[2-]||acide|-2||4|||-13.5|-1 z,1 gi
HAsO4[2-]||acide|-2||4|||-6.95|-1 z,1 q
HAsS2(aq)||||||||30.4803|-3 s,1 gi,2 kc,3 z
HBr(aq)||acide||||||9|1 9,1 z
HBrO(aq)||acide||||||8.5762|1 65,1 z
HCl(aq)||acide||||||-7|1 d,1 z
HClO(aq)||acide||||||7.55|1 90,1 z
HClO2(aq)||||||||1.95|1 8x,1 z
HClO3(aq)||acide||||||-2.7|1 8y,1 z
HCN(aq)||acide||||||9.22|1 91,1 z
HCNO(aq)||acide||||||3.46|1 rn,1 z
HCNS(aq)||acide||||||-1.5|1 xo,1 z
HCr2O7[-]||acide|-1||4||||1 a0,1 z
HCrO4[-]||acide|-1||4|||6.5|1 f,1 z
HF(aq)||acide||||||3.1681|1 n,1 z
HF2[-]|||-1|75|4|||2.5509|1 z,2 n
HfO2(aq)||||||||-10.6839|-4 z,1 v,2 s
HfOH[3+]|||3||5|||-0.2109|-1 z,1 s,1 v
HfO[2+]|||2||4.5|||-2.4099|-2 z,1 s,1 v
Hg(CN)2|Dicyanomercure (II)|complexe||||||34.7|1 w,2 91
Hg(CN)3[-]|Ion tricyanomercurate (II)|complexe|-1|||||38.5|1 w,3 91
Hg(CN)4[2-]|Ion tetracyanomercurate (II)|complexe|-2|||||41.5|1 w,4 91
Hg(CN)[+]|Ion cyanomercure (II)|complexe|1|||||18|1 w,1 91
Hg(HS)2(aq)||complexe||||||41|1 w,2 kc
Hg(NH3)2[2+]|||2||4|||17.5|2 pj,1 w
Hg(NH3)3[2+]||complexe|2||4|||18.5|1 w,3 pj
Hg(NH3)4[2+]||complexe|2||4|||19.4|1 w,4 pj
Hg(OH)(P2O7)[3-]||complexe|-3||4|||17.45|1 w,1 ro,1 rp
Hg(OH)2[-]|||-1||4|||21.7|-1 s,1 w,3 ro
Hg(S2O3)2[2-]||complexe|-2|||||32.26|1 w,2 x7
Hg(SCN)2(aq)||complexe||||||16.1|1 w,2 xo
Hg(SCN)3[-]||complexe|-1||4|||19|1 w,3 xo
Hg(SCN)4[2-]||complexe|-2||4|||20.9|1 w,4 xo
Hg2(OH)(P2O7)[3-]||complexe|-3||4|||15.6|1 ie,1 ro,1 rp
Hg2OH[+]||complexe|1|||||9|1 ie,1 ro
Hg2[2+]|||2||4|||-12.208|-2 z,-0.5 1h,1 s,2 w
HgBr2(aq)||complexe||||||17.3|2 9,1 w
HgBr3[-]||complexe|-1|||||19.7|3 9,1 w
HgBr4[2-]||complexe|-2|||||21|4 9,1 w
HgBr[+]||complexe|1|||||9.05|1 9,1 w
HgCl2(aq)||||||||13.2|1 w,2 d
HgCl3[-]||complexe|-1||4|||14.1|1 w,3 d
HgCl4[2-]|||-2||4|||15.1|1 w,4 d
HgCl[+]|||1||4|||6.7|1 d,1 w
HgF[+]|fluoromercure (II)|complexe|1||4|||1|1 n,1 w
HgI2(aq)||complexe||||||23.8|2 11,1 w
HgI3[-]||complexe|-1|||||27.6|3 11,1 w
HgI4[2-]||complexe|-2|||||29.8|4 11,1 w
HgI[+]||complexe|1|||||12.9|1 11,1 w
HgNH3[2+]||complexe|2||4|||8.8|1 w,1 pj
HgOH[+]|||1||4|||10.3|1 w,1 ro
HgS2O3(aq)||complexe||||||29.86|1 w,1 x7
HgS2[2-]||complexe|-2|||||53|1 w,2 zf
HHfO2[+]|||1||4|||-5.9926|-3 z,1 v,2 s
HHfO3[-]|||-1||4|||-17.1986|-5 z,1 v,3 s
HI(aq)||acide||||||9.5|1 z,1 11
HIO(aq)||acide||||||10.6|1 z,1 l4
HIO3(aq)||acide||||||0.8063|1 z,1 l2
HMnO4(aq)||acide||||||2.2|1 nv,1 z
HMoO4[-]||acide|-1||4|||4.398|1 z,1 19
HN2O2[-]||acide|-1||4|||11.5|1 z,1 o9
HN3(aq)||acide||||||4.72|1 z,1 oa
HNbO3(aq)||acide||||||7.1102|1 z,1 1b
HNO2(aq)||acide||||||3.2|1 z,1 qc
HNO3(aq)||acide||||||-1.3026|1 z,1 1f
Ho(CO3)2[-]|||-1||4|||-7.3576|-2 z,1 x,2 t
Ho(HPO4)2[-]|||-1||4|||9.9|1 x,2 y
Ho(PO4)2[3-]|||-3||4|||-3.3437|-2 z,1 x,2 y
Ho(SO4)2[-]|||-1||4|||4.9|1 x,2 20
HO2[-]||acide|-1||4|||-11.65|-1 z,1 gm
HoCl2[+]|||1||4|||-0.0425|1 x,2 d
HoCl3(aq)||||||||-0.4669|1 x,3 d
HoCl4[-]|||-1||4|||-0.8913|1 x,4 d
HoCl[2+]|||2||4.5|||0.2353|1 d,1 x
HoCO3[+]|||1||4|||-2.2591|-1 z,1 t,1 x
HoF2[+]|||1||4|||8.2976|1 x,2 n
HoF3(aq)||||||||10.9071|1 x,3 n
HoF4[-]|||-1||4|||13.0035|1 x,4 n
HoF[2+]|||2||4.5|||4.7352|1 n,1 x
HoH2PO4[2+]|||2||4.5|||9.4484|1 z,1 y,1 x
HoHCO3[2+]|||2||4.5|||1.6991|1 t,1 x
HoHPO4[+]|||1||4|||5.8|1 y,1 x
HoNO3[2+]|||2||4.5|||0.2148|1 x,1 1f
HoO2H(aq)||||||||-24.5377|-3 z,1 x,2 s
HoO2[-]|||-1||4|||-33.4804|-4 z,1 x,2 s
HoOH[2+]|||2||4.5|||-7.7609|-1 z,1 s,1 x
HoO[+]|||1||4|||-16.0438|-2 z,1 s,1 x
HoPO4(aq)||||||||0.2782|-1 z,1 y,1 x
HoSO4[+]|||1||4|||3.5697|1 x,1 20
Ho[2+]|||2||4.5|||-68.7798|-1 z,-0.25 1h,0.5 s,1 x
Ho[4+]|||4||5.5|||-74.4498|-0.5 s,0.25 1h,1 z,1 x
HP2O7[3-]|||-3||4|||-6.6|-1 z,1 gn
HPO3F[-]|||-1||4|||11.2988|-1 s,1 n,1 y,2 z
HPO3[2-]||acide|-2||4|||-50.0548|-0.5 1h,1 y
HRuO5[-]|||-1||4|||-11.5244|-1 z,1 s,1 wy
HS2O3[-]|||-1||4|||-131.853|-2 1h,-1 s,2 20,3 z
HS2O4[-]||acide|-1||4|||2.4|1 z,1 x8
HSbO2(aq)||||||||10.9951|1 z,1 1u
HSeO3[-]|||-1||4|||8.3|1 z,1 1w
HSeO4[-]|||-1||4|||1.9058|1 z,1 xr
HSe[-]|||-1||4|||-76.8418|-1.5 1h,1 z,1 1w
HSiO3[-]|||-1||4|||-9.5853|-1 z,1 s,1 1x
HSO3[-]||acide|-1|58|4|||7.2054|1 z,1 yz
HSO4[-]||acide|-1|52|4|||2|1 z,1 20
HSO5[-]|||-1||4|||-17.2865|0.5 1h,1 z,1 20
HS[-]||acide|-1|65|3.5|||-138.317|-2 1h,1 z,1 20
HVO4[2-]|||-2||4|||-10.5779|-4 z,0.25 1h,1 14s,2.5 s
HW6O21[5-]||complexe|-5||4||HW6O21[5-]|60.7|-3 s,7 z,6 2a
HWO4[-]|||-1||3.5|||3.5917|1 z,1 2a
HYO2(aq)||||||||-26.0037|-3 z,1 2d,2 s
I3[-]|||-1||4|||24.7278|-1 s,0.5 1h,2 z,3 11
In(SCN)2[+]||complexe|1||4|||3.6|1 10,2 xo
In(SCN)3(aq)||complexe||||||4.6|1 10,3 xo
In(SO4)2[-]||complexe|-1|||||2.6|2 20,1 10
In(SO4)3[3-]||complexe|-3|||||3|3 20,1 10
InBr2[+]||complexe|1|||||1.8|2 9,1 10
InBr3(aq)||complexe||||||2.5|3 9,1 10
InBr[2+]||complexe|2|||||1.2|1 9,1 10
InCl2[+]|dichloroindium (III)|complexe|1|||||2.2|2 d,1 10
InCl3|trichloroindium (III)|complexe||||||3.2|3 d,1 10
InCl[2+]|||2||4.5|||1.4|1 d,1 10
InF2[+]|Ion difluoroindium (III)|complexe|1|||||6.3|2 n,1 10
InF3|trifluoroindium (III)|complexe||||||8.6|3 n,1 10
InF4[-]|Ion tetrafluoroindium (III)|complexe|-1|||||9.7|4 n,1 10
InF[2+]|fluoroindium (III)|complexe|2||4.5|||3.7|1 n,1 10
InI2[+]||complexe|1|||||2.6|1 10,2 11
InI3(aq)||complexe||||||2.5|1 10,3 11
InI[2+]||complexe|2|||||1.6|1 10,1 11
InOH[2+]|||2||4.5|||7|1 10,1 ro
InSCN[2+]||complexe|2||4|||2.6|1 10,1 xo
InSO4[+]||complexe|1|||||1.85|1 20,1 10
IO3[-]||acide|-1|40.5|4|||17.6809|1 11,1.5 1h
IO4[-]|||-1|54.5|3.5|||6.9621|1 11,2 1h
IO[-]||acide|-1||4|||-0.9038|0.5 1h,1 11
I[+]||acide|1||4|||4.51|-1 s,1 iz,1 z
K(Pent)(aq)|||||||K(CH3(CH2)3CO2)(aq)|-4.8371|-1 z,1 13,1 28o
K(Pent)2[-]|||-1||4||K(CH3(CH2)3CO2)2-|-10.0041|-2 z,1 13,2 28o
KBr(aq)||||||||-1.7372|1 9,1 13
KCl(aq)||||||||-2.5355|1 d,1 13
KHPO4[-]|||-1||4|||0.78|1 y,1 13
KHSO4(aq)||||||||-1.4953|1 z,1 13,1 20
KI(aq)||||||||-1.598|1 11,1 13
KOH(aq)||||||||-14.4386|-1 z,1 s,1 13
KP2O7[3-]|||-3||4|||2.3|1 13,1 rp
KSO4[-]|||-1||4|||0.8796|1 13,1 20
La(CO3)2[-]|||-1||4|||-8.8576|-2 z,1 14,2 t
La(HPO4)2[-]|||-1||4|||8.4|1 14,2 y
La(Pent)2[+]|||1||4||La(CH3(CH2)3CO2)2+|-5.2447|-2 z,1 14,2 28o
La(Pent)[2+]|||2||4.5||La(CH3(CH2)3CO2)++|-2.2371|-1 z,1 14,1 28o
La(PO4)2[3-]|||-3||4|||-7.0437|-2 z,1 14,2 y
LaCl2[+]|||1||4|||-0.0425|1 14,2 d
LaCl3(aq)||||||||-0.3936|1 14,3 d
LaCl4[-]|||-1||4|||-0.818|1 14,4 d
LaCl[2+]|||2||4.5|||0.3086|1 d,1 14
LaCO3[+]|||1||4|||-3.212|-1 z,1 t,1 14
LaF3(aq)||complexe||||||8.7081|1 14,3 n
LaF4[-]||complexe|-1||4|||10.3647|1 14,4 n
LaF[2+]||complexe|2||4.5|||2.7|1 n,1 14
LaH2PO4[2+]|||2||4.5|||9.7417|1 z,1 y,1 14
LaHCO3[2+]|||2||4.5|||1.9923|1 t,1 14
LaHPO4[+]|||1||4|||5.1|1 y,1 14
LaNO3[2+]|||2||4.5|||0.5813|1 14,1 1f
LaOH[2+]|||2||4.5|||3.9|1 14,1 ro
LaPO4(aq)||||||||-1.3618|-1 z,1 y,1 14
LaSO4[+]|||1||4|||1.4|1 14,1 20
La[2+]|||2||4.5|||-84.7593|-1 z,-0.25 1h,0.5 s,1 14
LiCl(aq)||||||||-1.5115|1 d,1 15
LiOH(aq)||||||||0.2|1 15,1 ro
LiP2O7[3-]||complexe|-3||4|||3.1|1 15,1 rp
LiSO4[-]|||-1||4|||0.77|1 15,1 20
Lu(CO3)2[-]|||-1||4|||-6.8576|-2 z,1 16,2 t
Lu(HPO4)2[-]|||-1||4|||10.3|1 16,2 y
Lu(PO4)2[3-]|||-3||4|||-2.7437|-2 z,1 16,2 y
Lu(SO4)2[-]|||-1||4|||5.3|1 16,2 20
LuCl2[+]|||1||4|||-0.6289|1 16,2 d
LuCl3(aq)||||||||-1.1999|1 16,3 d
LuCl4[-]|||-1||4|||-1.771|1 16,4 d
LuCl[2+]|||2||4.5|||-0.0579|1 d,1 16
LuCO3[+]|||1||4|||-2.0392|-1 z,1 t,1 16
LuF2[+]|||1||4|||8.4442|1 16,2 n
LuF3(aq)||||||||11.0999|1 16,3 n
LuF4[-]|||-1||4|||13.2967|1 16,4 n
LuF[2+]|||2||4.5|||4.8085|1 n,1 16
LuH2PO4[2+]|||2||4.5|||9.595|1 z,1 y,1 16
LuHCO3[2+]|||2||4.5|||1.919|1 t,1 16
LuHPO4[+]|||1||4|||6|1 y,1 16
LuNO3[2+]|||2||4.5|||0.5813|1 16,1 1f
LuO2H(aq)||||||||-23.878|-3 z,1 16,2 s
LuO2[-]|||-1||4|||-31.9411|-4 z,1 16,2 s
LuOH[2+]|||2||4.5|||-7.6143|-1 z,1 s,1 16
LuO[+]|||1||4|||-15.3108|-2 z,1 s,1 16
LuPO4(aq)||||||||0.6782|-1 z,1 y,1 16
LuSO4[+]|||1||4|||3.5697|1 16,1 20
Lu[4+]|||4||5.5|||-115.132|-0.5 s,0.25 1h,1 z,1 16
Mg(NH3)2[2+]||complexe|2||4|||0.08|1 17,2 pj
Mg(NH3)3[2+]||complexe|2||4|||-0.36|1 17,3 pj
Mg(NH3)4[2+]||complexe|2||4|||-1.1|1 17,4 pj
Mg(Pent)2(aq)|||||||Mg(CH3(CH2)3CO2)2(aq)|-9.4844|-2 z,1 17,2 28o
Mg(Pent)[+]|||1||4||Mg(CH3(CH2)3CO2)+|-4.5571|-1 z,1 17,1 28o
MgB(OH)4[+]|||1||4|||-7.3467|-1 z,1 5,1 s,1 17
MgCl[+]|||1||4|||-0.1349|1 d,1 17
MgCO3(aq)||||||||-7.3499|-1 z,1 t,1 17
MgF[+]||complexe|1||4|||1.3|1 n,1 17
MgHCO3[+]|||1||4|||1.0357|1 t,1 17
MgHPO4(aq)||||||||1.9|1 y,1 17
MgHSiO3[+]|||1||4|||-8.3253|-1 z,1 s,1 17,1 1x
MgNH3[2+]||complexe|2||4|||0.23|1 17,1 pj
MgOH[+]|||1||4|||2.6|1 17,1 ro
MgP2O7[2-]|||-2||4|||5.7|1 17,1 rp
MgPO4[-]|||-1||4|||-5.7328|-1 z,1 y,1 17
MgS2O3(aq)||complexe||||||1.79|1 17,1 x7
MgSO4(aq)||||||||2.4|1 17,1 20
Mn(NH3)2[2+]||complexe|2||4|||1.3|1 18,2 pj
Mn(NO3)2(aq)||||||||0.6|1 18,2 1f
Mn(Pent)2(aq)|||||||Mn(CH3(CH2)3CO2)2(aq)|-8.4838|-2 z,1 18,2 28o
Mn(Pent)[+]|||1||4||Mn(CH3(CH2)3CO2)+|-4.2067|-1 z,1 18,1 28o
MnCl2(aq)||complexe||||||0.8|2 d,1 18
MnCl3[-]||complexe|-1||4|||0.4|1 18,3 d
MnCl[+]||complexe|1||4|||0.6|1 d,1 18
MnCO3(aq)||||||||-5.8088|-1 z,1 t,1 18
MnF2||complexe||||||9|2 n,1 18
MnF3[-]||complexe|-1|||||11.7|3 n,1 18
MnF4[2-]||complexe|-2|||||13.4|4 n,1 18
MnF5[3-]||complexe|-3|||||14.7|5 n,1 18
MnF6[4-]||complexe|-4|||||15.5|6 n,1 18
MnF[+]||complexe|1||4|||5.5|1 n,1 18
MnHCO3[+]|||1||4|||0.4418|1 t,1 18
MnHPO4(aq)||||||||2.6|1 y,1 18
MnNH3[2+]||complexe|2||4|||0.8|1 18,1 pj
MnNO3[+]|||1||4|||0.2|1 18,1 1f
MnO(aq)||||||||-22.2011|-2 z,1 s,1 18
MnO2[2-]|||-2||4|||-48.2871|-4 z,1 18,2 s
MnO4[-]|||-1|61.3|3.5|||-20.223|-3 z,1 18,1.25 1h,1.5 s
MnO4[2-]|||-2||4|||-32.3413|-4 z,1 18,1 1h,2 s
MnOH[+]|||1||4|||3.4|1 18,1 ro
MnPO4[-]|||-1||4|||-5.1318|-1 z,1 y,1 18
MnS2O3(aq)||complexe||||||1.95|1 x7,1 18
MnSCN[+]||complexe|1||4|||1.2|1 18,1 xo
MnSeO4(aq)||||||||2.43|1 18,1 xr
MnSO4(aq)||||||||2.3|1 18,1 20
Mn[3+]|||3||5|||-4.0078|-0.5 s,0.25 1h,1 z,1 18
Mo7O24[6-]||complexe|-6|||||57.7|-4 s,8 z,7 19
N2(aq)||||||||116.461|-3 s,1.5 1h,2 pj
N2H4(aq)||acide||||||-7.94|1 o7,-1 z
N2H5[+]|||1|59|4|||19.2038|-1 s,0.5 1h,1 z,2 pj
N2H6[2+]|||2||4.5|||0.27|1 z,1 o7
N2O2[2-]||acide|-2||4|||55.2082|-2 z,-2 s,2 pj,2 1h
N3[-]||acide|-1|69|4|||96.968|-4 s,-1 z,2 1h,3 pj
Na(Pent)(aq)|||||||Na(CH3(CH2)3CO2)(aq)|-4.8173|-1 z,1 1a,1 28o
Na(Pent)2[-]|||-1||4||Na(CH3(CH2)3CO2)2-|-9.9645|-2 z,1 1a,2 28o
NaB(OH)4(aq)||||||||-8.974|-1 z,1 5,1 s,1 1a
NaBr(aq)||||||||-1.3568|1 9,1 1a
NaCl(aq)||||||||-0.777|1 d,1 1a
NaCO3[-]|||-1||4|||-9.8144|-1 z,1 t,1 1a
NaF(aq)||||||||-0.9976|1 n,1 1a
NaHCO3(aq)||||||||0.1541|1 t,1 1a
NaHP2O7[2-]|||-2||4|||6.8739|-1 s,1 z,1 1a,2 y
NaHPO4[-]|||-1||4|||0.92|1 y,1 1a
NaHSiO3(aq)||||||||-7.7543|-1 z,1 s,1 1a,1 1x
NaI(aq)||||||||-1.54|1 11,1 1a
NaOH(aq)||||||||-0.8|1 1a,1 ro
NaP2O7[3-]|||-3||4|||2.3|1 1a,1 rp
NaSO4[-]|||-1||4|||0.7|1 1a,1 20
Nd(CO3)2[-]|||-1||4|||-8.0576|-2 z,1 1c,2 t
Nd(HPO4)2[-]|||-1||4|||9.1|1 1c,2 y
Nd(OH)4[-]|||-1||4|||-37.0803|-4 z,1 1c,4 s
Nd(PO4)2[3-]|||-3||4|||-5.1437|-2 z,1 1c,2 y
Nd(SO4)2[-]|||-1||4|||-255.748|1 1c,2 20
Nd2(OH)2[4+]|||4||5.5|||-13.8902|-2 z,2 s,2 1c
NdCl2[+]|||1||4|||0.0308|1 1c,2 d
NdCl3(aq)||||||||-0.3203|1 1c,3 d
NdCl4[-]|||-1||4|||-0.7447|1 1c,4 d
NdCl[2+]|||2||4.5|||0.3086|1 d,1 1c
NdCO3[+]|||1||4|||-2.6256|-1 z,1 t,1 1c
NdF2[+]|||1||4|||7.5646|1 1c,2 n
NdF3(aq)||||||||9.8809|1 1c,3 n
NdF4[-]|||-1||4|||11.8307|1 1c,4 n
NdF[2+]|||2||4.5|||4.3687|1 n,1 1c
NdH2PO4[2+]|||2||4.5|||9.5152|1 z,1 y,1 1c
NdHCO3[2+]|||2||4.5|||1.8457|1 t,1 1c
NdHPO4[+]|||1||4|||5.4|1 y,1 1c
NdNO3[2+]|||2||4.5|||0.7902|1 1f,1 1c
NdO2H(aq)||||||||-26.3702|-3 z,1 1c,2 s
NdO2[-]|||-1||4|||-37.0721|-4 z,1 1c,2 s
NdOH[2+]|||2||4.5|||-8.1274|-1 z,1 s,1 1c
NdO[+]|||1||4|||-17.0701|-2 z,1 s,1 1c
NdPO4(aq)||||||||-0.5218|-1 z,1 y,1 1c
NdSO4[+]|||1||4|||3.643|1 1c,1 20
Nd[2+]|||2||4.5|||-65.7744|-1 z,-0.25 1h,0.5 s,1 1c
Nd[4+]|||4||5.5|||-61.7687|-0.5 s,0.25 1h,1 z,1 1c
NH2OH(aq)||acide||||||-5.96|1 pi,-1 z
NH2OH2[+]||acide|1||4||||1 s,2 z,-1.5 1h,1 1f
NH3(aq)|ammoniac|acide||||||-62.1001|1 z,1 s,1 1f,-2 1h
(NH4)2Sb2S4(aq)||||||||89.6382|-4 s,2 pj,2 1u,4 kc,6 z
NH4SbO2(aq)||||||||8.4148|1 z,1 pj,1 1u
NH4SO4[-]|||-1||4|||0.94|1 z,1 pj,1 20
NH4[+]|ion ammonium|acide|1|73.5|2.5|||9.241|1 z,1 pj
Ni(CN)4[2-]||complexe|-2||4|||31.3|1 1e,4 91
Ni(NH3)2[2+]|||2||4.5|||4.95|1 1e,2 pj
Ni(NH3)3[2+]|||2||4.5|||6.64|1 1e,3 pj
Ni(NH3)4[2+]|||2||4.5|||7.79|1 1e,4 pj
Ni(NH3)5[2+]||complexe|2||4|||8.5|1 1e,5 pj
Ni(NH3)6[2+]|||2||4.5|||8.49|1 1e,6 pj
Ni(NH3)[2+]|||2||4.5|||2.75|1 1e,1 pj
Ni(NO3)2(aq)||||||||0.1899|1 1e,2 1f
Ni(P2O7)2[6-]||complexe|-6||4|||7.2|1 1e,2 rp
Ni(Pent)2(aq)|||||||Ni(CH3(CH2)3CO2)2(aq)|-6.8741|-2 z,1 1e,2 28o
Ni(Pent)[+]|||1||4||Ni(CH3(CH2)3CO2)+|-3.127|-1 z,1 1e,1 28o
Ni(SCN)2(aq)||complexe||||||1.6|1 1e,2 xo
Ni(SCN)3[-]||complexe|-1||4|||1.8|1 1e,3 xo
NiBr[+]|||1||4|||-0.37|1 9,1 1e
NiCl[+]|||1||4|||-0.9962|1 d,1 1e
NiF[+]||complexe|1||4|||0.7|1 n,1 1e
NiHP2O7[-]|||-1||4|||9.268|-1 s,1 z,1 1e,2 y
NiNO3[+]|||1||4|||0.4|1 1f,1 1e
NiOH[+]|||1||4|||4.6|1 1e,1 ro
NiP2O7[2-]|||-2||4|||5.8|1 1e,1 rp
NiS2O3(aq)||complexe||||||2.06|1 1e,1 x7
NiSCN[+]||complexe|1||4|||1.2|1 1e,1 xo
NiSeO4(aq)||||||||2.67|1 1e,1 xr
NiSO4(aq)||||||||2.3|1 1e,1 20
NO2[-]||acide|-1|71.8|3|||46.8653|-1 z,-1 s,1 pj,1.5 1h
Np(CO3)3[3-]|||-3|||||-15.32|1 rl,3 t,-3 z
Np(CO3)4[4-]|||-4|||||-4.62|1 rm,4 t,-4 z
Np(CO3)5[6-]|||-6||4|||-16.02|1 rm,5 t,-5 z
Np(OH)4(aq)||||||||-9.83|1 rm,4 s,-4 z
Np(SCN)2[2+]|||2|||||4.1|1 rm,2 xo
Np(SCN)3[+]|||1|||||4.8|1 rm,3 xo
Np(SCN)[3+]|||3|||||3|1 rm,1 xo
Np(SO4)2(aq)||||||||11.05|1 rm,2 20
NpCl[3+]|||3||5|||1.5|1 rm,1 d
NpF2[2+]|||2||4.5|||15.7|1 rm,2 n
NpF[3+]|||3||5|||8.96|1 rm,1 n
NpI[3+]|||3|||||1.5|1 rm,1 11
NpNO3[3+]|||3|||||1.9|1 rm,1 1f
NpO2(CO3)2OH[4-]|||-4|||||-25.96|1 1g,2 t,1 s,-3 z
NpO2(CO3)2[2-]|||-2||4|||-4.14|1 rh,2 t,-2 z
NpO2(CO3)2[3-]|||-3||4|||-14.12|1 1g,2 t,-2 z
NpO2(CO3)3[4-]|||-4||4|||-11.61|1 rh,3 t,-3 z
NpO2(CO3)3[5-]|||-5||4|||-25.48|1 1g,3 t,-3 z
NpO2(HPO4)2[2-]|||-2|||||9.5|1 rh,2 y
NpO2(OH)2[-]|||-1|||||-23.6|1 1g,2 s,-2 z
NpO2(SO4)2[2-]|||-2|||||4.7|1 rh,2 20
(NpO2)2(OH)2[2+]|||2||4.5|||-6.27|2 rh,2 s,-2 z
(NpO2)2CO3(OH)3[-]|||-1||4|||-13.18|2 rh,1 t,3 s,-4 z
(NpO2)3(CO3)6[6-]|||-6||4|||-12.12|3 rh,6 t,-6 z
(NpO2)3(OH)5[+]|||1||4|||-17.12|3 rh,5 s,-5 z
NpO2Cl[+]|||1||4|||0.4|1 rh,1 d
NpO2CO3(aq)||||||||-1.01|1 rh,1 t,-1 z
NpO2CO3[-]|||-1||4|||-5.36|1 1g,1 t,-1 z
NpO2F(aq)||||||||1.2|1 1g,1 n
NpO2F2(aq)||||||||7.6|1 rh,2 n
NpO2F[+]|||1||4|||4.57|1 rh,1 n
NpO2H2PO4[+]|||1||4|||10.53|1 rh,1 y,1 z
NpO2HPO4(aq)||||||||6.2|1 rh,1 y
NpO2HPO4[-]|||-1||4|||2.95|1 1g,1 y
NpO2IO3(aq)||||||||0.5|1 1g,1 l2
NpO2IO3[+]|||1|||||1.2|1 rh,1 l2
NpO2OH(aq)||||||||-11.3|1 1g,1 s,-1 z
NpO2OH[+]|||1||4|||-5.1|1 rh,1 s,-1 z
NpO2SO4(aq)||||||||3.28|1 rh,1 20
NpO2SO4[-]|||-1||4|||0.44|1 1g,1 20
NpO2[2+]|||2||4|||1.9|1 1g,1 z,0.25 1h,-0.5 s
NpOH[2+]|||2||4.5|||-6.8|1 rl,1 s,-1 z
NpOH[3+]|||3||5|||-0.29|1 rm,1 s,-1 z
NpSO4[2+]|||2||4.5|||6.85|1 rm,1 20
Np[3+]|||3||4|||-29.07|1 1g,2 z,-1 s,-0.5 1h
Np[4+]|||4||4|||-11.28|1 1g,3 z,-1.5 s,-0.25 1h
OCN[-]|||-1|64.6|4|||-7.3371|-2 s,1 t,1 pj
OH[-]|ion hydroxyde|acide|-1|198|3.5|||-13.9951|-1 z,1 s
P2O7[4-]|||-4|96|4|||-9.3|1 jy,-1 z
Pb(BrO3)2(aq)||||||||5.1939|1 1i,2 63
Pb(ClO3)2(aq)||||||||-0.5133|1 1i,2 8y
Pb(CN)4[2-]||complexe|-2||4|||10|1 1i,4 91
Pb(CO3)2[2-]|||-2||4|||-11.2576|-2 z,1 1i,2 t
Pb(HS)2(aq)||||||||14.71|1 1i,2 kc
Pb(HS)3[-]|||-1||4|||16.0096|1 1i,3 kc
Pb(OH)2(aq)||complexe||||||10.3|1 1i,2 ro
Pb(OH)3[-]|||-1||4|||13.3|1 1i,3 ro
Pb(P2O7)2[6-]||complexe|-6||4|||5.3|1 1i,2 rp
Pb(Pent)2(aq)|||||||Pb(CH3(CH2)3CO2)2(aq)|-6.7246|-2 z,1 1i,2 28o
Pb(Pent)[+]|||1||4||Pb(CH3(CH2)3CO2)+|-3.0471|-1 z,1 1i,1 28o
Pb(SCN)2(aq)||||||||0.9|1 1i,2 xo
Pb(SCN)3[-]||complexe|-1||4|||-1|1 1i,3 xo
Pb(SCN)4[2-]||complexe|-2||4|||0.9|1 1i,4 xo
PbBr2(aq)||complexe||||||1.4|1 1i,2 9
PbBr3[-]|||-1||4|||2.2|1 1i,3 9
PbBrO3[+]|||1||4|||1.9373|1 63,1 1i
PbBr[+]||complexe|1||4|||1.1|1 9,1 1i
PbCl2(aq)||||||||0.6|1 1i,2 d
PbCl3[-]||complexe|-1||4|||1.2|1 1i,3 d
PbClO3[+]|||1||4|||-0.2208|1 8y,1 1i
PbCl[+]|||1||4|||1.2|1 d,1 1i
PbCO3(aq)||||||||-3.7488|-1 z,1 t,1 1i
PbF2(aq)||||||||3.4202|1 1i,2 n
PbF[+]|||1||4|||2.0597|1 n,1 1i
PbH2PO4[+]|||1||4|||1.5|1 z,1 y,1 1i
PbHPO4(aq)||||||||3.1|1 y,1 1i
PbI2(aq)||||||||2.8|1 1i,2 11
PbI3[-]|||-1||4|||3.4|1 1i,3 11
PbI4[2-]|||-2||4|||3.9|1 1i,4 11
PbI[+]|||1||4|||1.3|1 11,1 1i
PbNO3[+]|||1||4|||1.2271|1 1f,1 1i
PbO(aq)||||||||-16.8941|-2 z,1 s,1 1i
PbOH[+]|||1||4|||6.2|1 1i,1 ro
PbS2O3(aq)||complexe||||||5.1|1 1i,1 x7
PbSCN[+]|||1||4|||0.5|1 1i,1 xo
Pb[4+]|||4||5.5|||-14.1802|-1 s,0.5 1h,1 1i,2 z
Pd(SO4)2[2-]|||-2||4|||4.3834|1 1j,2 20
Pd(SO4)3[4-]|||-4||4|||6.0913|1 1j,3 20
PdCl2(aq)||||||||10.7034|1 1j,2 d
PdCl3[-]|||-1||4|||13.101|1 1j,3 d
PdCl4[2-]|||-2||4|||15.0882|1 1j,4 d
PdCl[+]|||1||4|||6.0993|1 d,1 1j
PdO(aq)||||||||-2.19|-2 z,1 s,1 1j
PdOH[+]|||1||4|||-0.9952|-1 z,1 s,1 1j
PdSO4(aq)||||||||2.3969|1 1j,1 20
Pentanoate[-]|||-1||4||C4H9COO-|-4.8452|-1 z,1 28o
PH2[-]||acide|-1||4|||-29|1 t2,-1 z
PH3(aq)||acide||||||-14|1 t3,-1 z
PH4[+]|||1||4|||-212.741|-2 1h,1 y,3 z
Pm(CO3)2[-]|||-1||4|||-7.9576|-2 z,1 1k,2 t
Pm(HPO4)2[-]|||-1||4|||9.2|1 1k,2 y
Pm(OH)2[+]|||1||4|||-16.7902|-2 z,1 1k,2 s
Pm(OH)3(aq)||||||||-26.1852|-3 z,1 1k,3 s
Pm(PO4)2[3-]|||-3||4|||-4.6837|-2 z,1 1k,2 y
Pm(SO4)2[-]|||-1||4|||5.2|1 1k,2 20
PmCl[2+]|||2||4.5|||0.34|1 d,1 1k
PmCO3[+]|||1||4|||-2.6288|-1 z,1 t,1 1k
PmF[2+]|||2||4.5|||3.8|1 n,1 1k
PmH2PO4[2+]|||2||4.5|||9.6054|1 z,1 y,1 1k
PmHCO3[2+]|||2||4.5|||2.1|1 t,1 1k
PmHPO4[+]|||1||4|||5.5|1 y,1 1k
PmNO3[2+]|||2||4.5|||1.1|1 1f,1 1k
PmOH[2+]|||2||4.5|||-7.9951|-1 z,1 s,1 1k
PmPO4(aq)||||||||-0.3718|-1 z,1 y,1 1k
PmSO4[+]|||1||4|||3.5|1 1k,1 20
Pm[2+]|||2||4.5|||-69.3662|-1 z,-0.25 1h,0.5 s,1 1k
Pm[4+]|||4||5.5|||-69.2454|-0.5 s,0.25 1h,1 z,1 1k
PO3F[2-]|||-2||4|||7.1993|-1 s,1 n,1 z,1 y
PO4[3-]||acide|-3|92.8|4|||-12.37|-1 z,1 y
Pr(CO3)2[-]|||-1||4|||-8.1076|-2 z,1 1l,2 t
Pr(HPO4)2[-]|||-1||4|||8.9|1 1l,2 y
Pr(PO4)2[3-]|||-3||4|||-5.5637|-2 z,1 1l,2 y
Pr(SO4)2[-]|||-1||4|||4.9|1 1l,2 20
PrCl2[+]|||1||4|||0.0308|1 1l,2 d
PrCl3(aq)||||||||-0.3203|1 1l,3 d
PrCl4[-]|||-1||4|||-0.7447|1 1l,4 d
PrCl[2+]|||2||4.5|||0.3086|1 d,1 1l
PrCO3[+]|||1||4|||-2.7722|-1 z,1 t,1 1l
PrF2[+]|||1||4|||7.3447|1 1l,2 n
PrF3(aq)||||||||9.661|1 1l,3 n
PrF4[-]|||-1||4|||11.5375|1 1l,4 n
PrF[2+]|||2||4.5|||4.2221|1 n,1 1l
PrH2PO4[2+]|||2||4.5|||9.595|1 z,1 y,1 1l
PrHCO3[2+]|||2||4.5|||1.919|1 t,1 1l
PrHPO4[+]|||1||4|||5.4|1 y,1 1l
PrNO3[2+]|||2||4.5|||0.6546|1 1f,1 1l
PrO2H(aq)||||||||-26.5901|-3 z,1 1l,2 s
PrO2[-]|||-1||4|||-37.5852|-4 z,1 1l,2 s
PrOH[2+]|||2||4.5|||-8.274|-1 z,1 s,1 1l
PrO[+]|||1||4|||-17.29|-2 z,1 s,1 1l
PrPO4(aq)||||||||-0.7218|-1 z,1 y,1 1l
PrSO4[+]|||1||4|||-3.687|1 1l,1 20
Pr[2+]|||2||4.5|||-72.738|-1 z,-0.25 1h,0.5 s,1 1l
Pr[4+]|||4||5.5|||-44.3965|-0.5 s,0.25 1h,1 z,1 1l
Pt(SO4)2[2-]|||-2||4|||4.6986|1 1m,2 20
Pt(SO4)3[4-]|||-4||4|||6.0033|1 1m,3 20
PtCl2(aq)||||||||15.4899|1 1m,2 d
PtCl3[-]|||-1||4|||18.4886|1 1m,3 d
PtCl4[2-]|||-2||4|||20.0067|1 1m,4 d
PtCl[+]|||1||4|||8.6795|1 d,1 1m
PtO(aq)||||||||4.429|-2 z,1 s,1 1m
PtOH[+]|||1||4|||2.4573|-1 z,1 s,1 1m
PtSO4(aq)||||||||2.91|1 1m,1 20
Pu(SO4)2(aq)||||||||11.14|1 vj,2 20
Pu(SO4)2[-]|||-1||4|||5.7|1 vi,2 20
PuBr[3+]|||3|||||1.6|1 vj,1 9
PuCl[2+]|||2|||||1.2|1 vi,1 d
PuCl[3+]|||3|||||1.8|1 vj,1 d
PuF2[2+]|||2||4.5|||15.7|1 vj,2 n
PuF[3+]|||3||5|||8.84|1 vj,1 n
PuH3PO4[4+]|||4|||||11.75|1 vj,1 y,2 z
PuI[2+]|||2|||||1.1|1 vi,1 11
PuNO3[3+]|||3|||||1.95|1 vj,1 1f
PuO2(CO3)2[2-]|||-2||4|||-6.15|1 vc,2 t,-2 z
PuO2(CO3)3[4-]|||-4|||||-13.28|1 vc,3 t,-3 z
PuO2(CO3)3[5-]|||-5|||||-25.95|1 1n,3 t,-3 z
PuO2(OH)2(aq)||||||||-13.2|1 vc,2 s,-2 z
PuO2(SO4)2[2-]|||-2|||||4.4|1 vc,2 20
(PuO2)2(OH)2[2+]|||2||4.5|||-7.5|2 vc,2 s,-2 z
(PuO2)3(CO3)6[6-]|||-6||4|||-11.86|3 vc,6 t,-6 z
PuO2Cl2(aq)||||||||-0.6|1 vc,2 d
PuO2Cl[+]|||1||4|||0.7|1 vc,1 d
PuO2CO3(aq)||||||||1.27|1 vc,1 t,-1 z
PuO2CO3[-]|||-1|||||-5.21|1 1n,1 t,-1 z
PuO2F2(aq)||||||||7.25|1 vc,2 n
PuO2F[+]|||1||4|||4.56|1 vc,1 n
PuO2OH(aq)BOUND||||||||-9.73|1 1n,1 s,-1 z
PuO2OH[+]|||1||4|||-5.7|1 vc,1 s,-1 z
PuO2SO4(aq)||||||||3.38|1 vc,1 20
PuO2[2+]|||2||4|||9.71|1 vj,1 s,0.5 1h,-2 z
PuOH[2+]|||2||4.5|||-7.4|1 vi,1 s,-1 z
PuOH[3+]|||3||5|||-0.7|1 vj,1 s,-1 z
PuSCN[2+]|||2|||||1.3|1 vi,1 xo
PuSO4[+]|||1||4|||3.91|1 vi,1 20
PuSO4[2+]|||2||4.5|||6.89|1 vj,1 20
Pu[3+]|||3||4|||-3.8|1 vj,0.5 s,-1 z,-0.25 1h
Pu[4+]|||4||5.5|||-4.04|1 1n,-1.5 s,-0.25 1h,3 z
RbBr(aq)||||||||-1.2168|1 9,1 1p
RbCl(aq)||||||||-0.9595|1 d,1 1p
RbF(aq)||||||||0.9602|1 n,1 1p
RbI(aq)||||||||-0.9602|1 11,1 1p
RbOH(aq)||||||||-14.2113|-1 z,1 s,1 1p
Rh(SO4)2[-]|||-1||4|||1.9718|1 1r,2 20
Rh(SO4)2[2-]|||-2||4|||4.3541|1 w7,2 20
Rh(SO4)3[3-]|||-3||4|||1.7299|1 1r,3 20
Rh(SO4)3[4-]|||-4||4|||5.8714|1 w7,3 20
RhCl2(aq)||||||||-0.7975|1 w7,2 d
RhCl2[+]|||1||4|||3.278|1 1r,2 d
RhCl3(aq)||||||||3.3007|1 1r,3 d
RhCl3[-]|||-1||4|||-2.1309|1 w7,3 d
RhCl4[-]|||-1||4|||3.2501|1 1r,4 d
RhCl4[2-]|||-2||4|||-3.3469|1 w7,4 d
RhCl[+]|||1||4|||-0.2192|1 d,1 w7
RhCl[2+]|||2||4.5|||2.0092|1 d,1 1r
RhO(aq)||||||||-15.9559|-2 z,1 s,1 w7
RhOH[+]|||1||4|||-7.8415|-1 z,1 s,1 w7
RhOH[2+]|||2||4.5|||-3.4|-1 z,1 s,1 1r
RhO[+]|||1||4|||-5.4079|-2 z,1 s,1 1r
RhSO4(aq)||||||||2.3969|1 w7,1 20
RhSO4[+]|||1||4|||1.4807|1 1r,1 20
Rh[2+]|||2||4.5|||-3.3589|-1 z,-0.25 1h,0.5 s,1 1r
Ru(Cl)2[+]|||1||4|||3.7501|1 x6,2 d
Ru(Cl)3(aq)||||||||4.295|1 x6,3 d
Ru(OH)2Cl2(aq)||||||||1.8081|1 wg,2 d
Ru(OH)2Cl3[-]|||-1||4|||1.6172|1 wg,3 d
Ru(OH)2Cl4[2-]|||-2||4|||2.7052|1 wg,4 d
Ru(OH)2Cl[+]|||1||4|||1.3858|1 d,1 wg
Ru(OH)2SO4(aq)||||||||1.7941|1 wg,1 20
Ru(OH)2[+]|||1||4|||-3.5175|-2 z,1 x6,2 s
Ru(OH)2[2+]|||2||4.5|||26.4778|-1 s,-0.5 1h,1 1t,4 z
Ru(OH)4(aq)||||||||18.0156|-2 z,0.5 1h,1 x5,3 s
Ru(SO4)2[-]|||-1||4|||2.5509|1 x6,2 20
Ru(SO4)2[2-]|||-2||4|||3.9876|1 x5,2 20
Ru(SO4)3[3-]|||-3||4|||2.0891|1 x6,3 20
Ru(SO4)3[4-]|||-4||4|||5.0651|1 x5,3 20
Ru4(OH)12[4+]|||4||5.5|||7.196|-4 z,4 s,4 wg
RuCl2(aq)||||||||-1.318|1 x5,2 d
RuCl2[+]|||1||4|||3.7545|1 x6,2 d
RuCl3(aq)||||||||4.2976|1 x6,3 d
RuCl3[-]|||-1||4|||-2.8272|1 x5,3 d
RuCl4[-]|||-1||4|||4.1444|1 x6,4 d
RuCl4[2-]|||-2||4|||-4.1899|1 x5,4 d
RuCl5[2-]|||-2||4|||3.8446|1 x6,5 d
RuCl6[3-]|||-3||4|||3.4495|1 x6,6 d
RuCl[+]|||1||4|||-0.505|1 d,1 x5
RuCl[2+]|||2||4.5|||2.1704|1 d,1 x6
RuO(aq)||||||||-15.4061|-2 z,1 s,1 x5
RuO4(aq)||||||||17.498|-1 s,0.5 1h,1 1t,2 z
RuO4[-]|||-1||4|||12.8333|-0.5 s,0.25 1h,1 z,1 1t
RuOH[+]|||1||4|||-7.5629|-1 z,1 s,1 x5
RuOH[2+]|||2||4.5|||-2.2413|-1 z,1 s,1 x6
RuO[+]|||1||4|||-3.5168|-2 z,1 s,1 x6
RuSO4(aq)||||||||2.3236|1 x5,1 20
RuSO4[+]|||1||4|||1.9864|1 x6,1 20
Ru[2+]|||2||4.5|||1.4084|-2 s,-1 1h,1 1t,4 z
Ru[3+]|||3||5|||18.8484|-2.5 s,-0.75 1h,1 1t,5 z
S2O3[2-]|||-2|85|4|||-1.7|-1 z,1 k2
S2O4[2-]||acide|-2|66.5|5|||-118.456|-1.5 1h,2 z,-1 s,2 20
S2O5[2-]|||-2||4|||49.884|1 1h,1 x7
S2O6[2-]|||-2|93|4|||-51.4199|2 z,-1 s,-0.5 1h,2 20
S2O8[2-]|||-2|86|4|||-22.4999|2 z,-1 s,0.5 1h,2 20
S2[2-]|||-2||4|||-243.367|-1 s,-3.5 1h,2 z,2 20
S3O6[2-]|||-2||4|||-146.105|-2 s,4 z,-2 1h,3 20
S3[2-]|||-2||4|||-335.559|-2 s,-5 1h,4 z,3 20
S4O6[2-]|||-2||4|||-224.883|-3 s,-3.5 1h,6 z,4 20
S4[2-]|||-2||4|||-427.972|-3 s,-6.5 1h,6 z,4 20
S5O6[2-]|||-2||4|||-332.543|-4 s,8 z,-5 1h,5 20
S5[2-]|||-2||4|||-520.604|-4 s,8 z,5 20,-8 1h
SbCl4[-]|||-1||4|||14.0666|-2 s,1 1u,4 d,4 z
Sc(OH)2[+]||complexe|1||4|||18.2|1 1v,2 ro
ScF2[+]|Difluoroscandium (III)|complexe|1|||||11.5|2 n,1 1v
ScF3(aq)|Trifluoroscandium (III)|complexe||||||15.5|3 n,1 1v
ScF[2+]|Fluoroscandium (III)|complexe|2|||||6.2|1 n,1 1v
SCN[-]|||-1|66|3.5|||-135.313|-3 s,2 z,1 t,-2 1h,1 20,1 pj
ScOH[2+]|||2||4.5|||9.1|1 1v,1 ro
SeCN[-]|||-1|64.7|4|||-66.2879|-3 s,-1.5 1h,1 t,1 pj,1 1w,2 z
SeO4[2-]|||-2|75.7|4|||13.9836|0.5 1h,1 1w
Se[2-]|||-2||4|||-11|-1 z,1 k7
SiF6[2-]|||-2||4|||26.2749|-2 s,1 1x,4 z,6 n
Sm(CO3)2[-]|||-1||4|||-7.8576|-2 z,1 1y,2 t
Sm(HPO4)2[-]|||-1||4|||9.4|1 1y,2 y
Sm(OH)4[-]|||-1||4|||-36.8803|-4 z,1 1y,4 s
Sm(PO4)2[3-]|||-3||4|||-4.2437|-2 z,1 1y,2 y
Sm(SO4)2[-]|||-1||4|||5.2|1 1y,2 20
SmCl2[+]|||1||4|||-0.0425|1 1y,2 d
SmCl3(aq)||||||||-0.3936|1 1y,3 d
SmCl4[-]|||-1||4|||-0.818|1 1y,4 d
SmCl[2+]|||2||4.5|||0.3086|1 d,1 1y
SmCO3[+]|||1||4|||-2.479|-1 z,1 t,1 1y
SmF2[+]|||1||4|||7.6379|1 1y,2 n
SmF3(aq)||||||||10.0275|1 1y,3 n
SmF4[-]|||-1||4|||11.9773|1 1y,4 n
SmF[2+]|||2||4.5|||4.3687|1 n,1 1y
SmH2PO4[2+]|||2||4.5|||9.4484|1 z,1 y,1 1y
SmHCO3[2+]|||2||4.5|||1.7724|1 t,1 1y
SmHPO4[+]|||1||4|||5.6|1 y,1 1y
SmNO3[2+]|||2||4.5|||0.8012|1 1f,1 1y
SmO2H(aq)||||||||-25.9304|-3 z,1 1y,2 s
SmO2[-]|||-1||4|||-35.0197|-4 z,1 1y,2 s
SmOH[2+]|||2||4.5|||-7.9808|-1 z,1 s,1 1y
SmO[+]|||1||4|||-16.4837|-2 z,1 s,1 1y
SmPO4(aq)||||||||-0.2218|-1 z,1 y,1 1y
SmSO4[+]|||1||4|||3.643|1 20,1 1y
Sm[2+]|||2||4.5|||-47.9624|-1 z,-0.25 1h,0.5 s,1 1y
Sm[4+]|||4||5.5|||-65.8736|-0.5 s,0.25 1h,1 z,1 1y
Sn(SO4)2(aq)||||||||-0.8072|1 yx,2 20
SnBr2(aq)||complexe||||||1.1|2 9,1 1z
SnBr3[-]||complexe|-1|||||1.3|3 9,1 1z
SnBr[+]||complexe|1|||||0.7|1 9,1 1z
SnCl2(aq)||||||||1.7|1 1z,2 d
SnCl3[-]||complexe|-1||4|||1.7|1 1z,3 d
SnCl[+]||complexe|1||4|||1.15|1 d,1 1z
SnF2(aq)||complexe||||||6.68|1 1z,2 n
SnF3[-]|||-1||4|||9.46|1 1z,3 n
SnF5[-]|Pentafluoroétainate (IV)|complexe|-1|||||25|5 n,1 yx
SnF[+]||complexe|1||4|||4.08|1 n,1 1z
SnOH[+]|||1||4|||10.1|1 1z,1 ro
SnSO4[2+]|||2||4.5|||-3.1094|1 20,1 yx
Sn[4+]|||4||1.1|||37.746|-1 s,0.5 1h,1 1z,2 z
SO2(aq)||||||||9.0656|-1 s,1 yz,2 z
SO3[2-]||acide|-2|72|4.5|||-46.6244|-0.5 1h,1 20
SO5[2-]||acide|-2||4|||-9.3|1 kb,-1 z
Sr(Pent)2(aq)|||||||Sr(CH3(CH2)3CO2)2(aq)|-10.3845|-2 z,1 21,2 28o
Sr(Pent)[+]|||1||4||Sr(CH3(CH2)3CO2)+|-5.0475|-1 z,1 28o,1 21
SrCl[+]|||1||4|||-0.2485|1 d,1 21
SrCO3(aq)||||||||-7.4635|-1 z,1 t,1 21
SrF[+]|||1||4|||0.1393|1 n,1 21
SrH2PO4[+]|||1||4|||0.25|1 21,1 gr
SrHCO3[+]|||1||4|||1.23|1 t,1 21
SrHPO4(aq)||||||||1.2|1 y,1 21
SrNO3[+]|||1||4|||0.8|1 1f,1 21
SrOH[+]|||1||4|||0.8|1 21,1 ro
SrP2O7[2-]|||-2||4|||3.3|1 21,1 rp
SrPO4[-]||complexe|-1||4|||4.2|1 21,1 tn
SrS2O3(aq)||complexe||||||2.04|1 21,1 x7
SrSO4(aq)||||||||2.3|1 20,1 21
S[2-]|ion sulfure|acide|-2||5|||-12.9|-1 z,1 kc
Tb(CO3)2[-]|||-1||4|||-7.5576|-2 z,1 22,2 t
Tb(HPO4)2[-]|||-1||4|||9.7|1 22,2 y
Tb(PO4)2[3-]|||-3||4|||-3.6437|-2 z,1 22,2 y
Tb(SO4)2[-]|||-1||4|||5|1 22,2 20
TbCl2[+]|||1||4|||-0.0425|1 22,2 d
TbCl3(aq)||||||||-0.4669|1 22,3 d
TbCl4[-]|||-1||4|||-0.8913|1 22,4 d
TbCl[2+]|||2||4.5|||0.2353|1 d,1 22
TbCO3[+]|||1||4|||-2.4057|-1 z,1 t,1 22
TbF2[+]|||1||4|||8.151|1 22,2 n
TbF3(aq)||||||||10.6872|1 22,3 n
TbF4[-]|||-1||4|||12.7836|1 22,4 n
TbF[2+]|||2||4.5|||4.6619|1 n,1 22
TbH2PO4[2+]|||2||4.5|||9.3751|1 z,1 y,1 22
TbHCO3[2+]|||2||4.5|||1.6991|1 t,1 22
TbHPO4[+]|||1||4|||5.8|1 y,1 22
TbNO3[2+]|||2||4.5|||0.508|1 1f,1 22
TbO2H(aq)||||||||-25.0508|-3 z,1 22,2 s
TbO2[-]|||-1||4|||-34.2134|-4 z,1 22,2 s
TbOH[2+]|||2||4.5|||-7.8342|-1 z,1 s,1 22
TbO[+]|||1||4|||-16.1904|-2 z,1 s,1 22
TbPO4(aq)||||||||0.0782|-1 z,1 y,1 22
TbSO4[+]|||1||4|||3.643|1 20,1 22
Tb[2+]|||2||4.5|||-80.2147|-1 z,-0.25 1h,0.5 s,1 22
Tb[4+]|||4||5.5|||-30.7626|-0.5 s,0.25 1h,1 z,1 22
TcCO3(OH)2(aq)||||||||4.93|1 10b,1 s,1 t,-1 z
TcCO3(OH)3[-]|||-1|||||-3.38|1 10b,2 s,1 t,-2 z
TcO(OH)2(aq)||||||||-4|1 10b,2 s,-2 z
TcO(OH)3[-]|||-1|||||-14.9|1 10b,3 s,-3 z
TcO(OH)[+]|||1|||||-1.5|1 10b,1 s,-1 z
TcO4[2-]|||-2||4|||-32.29|1 23,0.5 s,-1 z,-0.25 1h
TcO[2+]|||2||4.5|||-31.04|1 23,3 z,-0.75 1h,-1.5 s
Th(CO3)5[6-]|||-6||4|||-19.314|-5 z,1 24,5 t
Th(OH)2[2+]||acide|2||4|||-4.2|1 s,1 10q,-1 z
Th(OH)3CO3[-]|||-1||4|||-10.8588|-4 z,1 t,1 24,3 s
Th(OH)4PO4[3-]|||-3||4|||-27.2218|-5 z,1 y,1 24,4 s
Th(SO4)2(aq)||||||||9.705|1 24,2 20
Th(SO4)3[2-]|||-2||4|||10.4893|1 24,3 20
Th(SO4)4[4-]|||-4||4|||8.4882|1 24,4 20
ThCl2[2+]|||2||4.5|||-0.9|1 24,2 d
ThCl3[+]|||1||4|||-1.4|1 24,3 d
ThCl4(aq)||||||||-1.85|1 24,4 d
ThCl[3+]|||3||5|||0.1|1 d,1 24
ThF2[2+]||complexe|2||4.5|||13.5|1 24,2 n
ThF3[+]||complexe|1||4|||18|1 24,3 n
ThF[3+]|||3||5|||7.7|1 n,1 24
ThOH[3+]|||3||5|||9.7|1 24,1 ro
ThSO4[2+]|||2||4.5|||5.4022|1 20,1 24
TiOF2(aq)||complexe||||||9.8|1 10x,2 n
TiOF3[-]||complexe|-1||4|||13.7|1 10x,3 n
TiOF4[2-]||complexe|-2||4|||17.4|1 10x,4 n
TiOF[+]||complexe|1||4|||5.4|1 n,1 10x
TiOH[2+]||complexe|2||4|||11.8|1 10z,1 ro
TiO[2+]||ion|2|||||19.2|0.5 s,1 10z,-1 z,0.25 1h
Ti[2+]||cation_simple|2|||||-36.1|0.5 s,1 10z,-0.25 1h,-1 z
Ti[3+]||cation_simple|3|||||124.07|-1.5 s,1 1zz,3 z,0.75 1h
Tl(NH3)4[3+]||complexe|3||4|||17|1 11l,4 pj
Tl(OH)2[+]||complexe|1||4|||25.4|1 11l,2 ro
Tl(P2O7)2[7-]||complexe|-7||4|||1.9|1 26,2 rp
TlBr2[+]||complexe|1|||||16.4|1 11l,2 9
TlBr3(aq)||complexe||||||22.1|3 9,1 11l
TlBr4[-]||complexe|-1|||||26.1|4 9,1 11l
TlBr5[2-]||complexe|-2|||||29.2|5 9,1 11l
TlBr6[3-]||complexe|-3|||||31.6|6 9,1 11l
TlBr[2+]||complexe|2|||||8.9|1 9,1 11l
TlCl(aq)||||||||0.5102|1 d,1 26
TlCl2[+]||complexe|1|||||13.6|2 d,1 11l
TlCl3(aq)||complexe||||||15.8|1 11l,3 d
TlCl4[-]||complexe|-1|||||18|1 11l,4 d
TlCl[2+]||complexe|2||4.5|||8.1|1 d,1 11l
TlF(aq)||||||||0.0997|1 n,1 26
TlNH3[+]||complexe|1||4|||-0.9|1 26,1 pj
TlOH(aq)||||||||0.8|1 26,1 ro
TlOH[2+]|||2||4.5|||12.9|1 11l,1 ro
TlP2O7[3-]||complexe|-3||4|||1.7|1 26,1 rp
TlS2O3[-]||complexe|-1|||||1.9|1 26,1 x7
TlSCN(aq)||complexe||||||0.4|1 26,1 xo
Tl[3+]|||3||9|||-0.2751|-1 s,0.5 1h,1 26,2 z
Tm(CO3)2[-]|||-1||4|||-7.1576|-2 z,1 27,2 t
Tm(HPO4)2[-]|||-1||4|||10.1|1 27,2 y
Tm(PO4)2[3-]|||-3||4|||-3.0437|-2 z,1 27,2 y
Tm(SO4)2[-]|||-1||4|||5.1|1 27,2 20
TmCl2[+]|||1||4|||-0.0425|1 27,2 d
TmCl3(aq)||||||||-0.4669|1 27,3 d
TmCl4[-]|||-1||4|||-0.8913|1 27,4 d
TmCl[2+]|||2||4.5|||0.2353|1 d,1 27
TmCO3[+]|||1||4|||-2.1125|-1 z,1 t,1 27
TmF2[+]|||1||4|||8.3709|1 27,2 n
TmF3(aq)||||||||10.9804|1 27,3 n
TmF4[-]|||-1||4|||13.1501|1 27,4 n
TmF[2+]|||2||4.5|||4.8085|1 n,1 27
TmH2PO4[2+]|||2||4.5|||9.4484|1 z,1 y,1 27
TmHCO3[2+]|||2||4.5|||1.7724|1 t,1 27
TmHPO4[+]|||1||4|||5.9|1 y,1 27
TmNO3[2+]|||2||4.5|||0.2148|1 1f,1 27
TmO2H(aq)||||||||-24.1712|-3 z,1 27,2 s
TmO2[-]|||-1||4|||-32.6741|-4 z,1 27,2 s
TmOH[2+]|||2||4.5|||-7.6876|-1 z,1 s,1 27
TmO[+]|||1||4|||-15.8972|-2 z,1 s,1 27
TmPO4(aq)||||||||0.4782|-1 z,1 y,1 27
TmSO4[+]|||1||4|||3.5697|1 20,1 27
Tm[2+]|||2||4.5|||-59.8371|-1 z,-0.25 1h,0.5 s,1 27
Tm[4+]|||4||5.5|||-73.6435|-0.5 s,0.25 1h,1 z,1 27
U(CO3)4[4-]|||-4||4|||-6.19|1 148,4 t,-4 z
U(CO3)5[6-]|||-6||4|||-17.63|1 148,5 t,-5 z
U(NO3)2[2+]|||2||4.5|||2.3|1 148,2 1f
U(OH)4(aq)||||||||-4.54|1 148,4 s,-4 z
U(OH)5[-]|||-1|||||-16.54|1 148,5 s,-5 z
U(SCN)2[2+]|||2||4.5|||4.26|1 148,2 xo
U(SO4)2(aq)||||||||10.51|1 148,2 20
UBr[3+]|||3||5|||1.46|1 148,1 9
UCl[3+]|||3||5|||1.72|1 148,1 d
UF2[2+]|||2||4.5|||16.23|1 148,2 n
UF3[+]|||1||4|||21.6|1 148,3 n
UF4(aq)||||||||25.6|1 148,4 n
UF5[-]|||-1||4|||27.01|1 148,5 n
UF6[2-]|||-2||4|||29.08|1 148,6 n
UF[3+]|||3||5|||9.28|1 148,1 n
UI[3+]|||3||5|||1.25|1 148,1 11
UNO3[3+]|||3||5|||1.47|1 148,1 1f
UO2(CO3)2[2-]|||-2||4|||-3.71|1 28,2 t,-2 z
UO2(CO3)3[4-]|||-4||4|||-9.38|1 28,3 t,-3 z
UO2(CO3)3[5-]|||-5||4|||-23.57|1 142,3 t,-3 z
UO2(H2PO4)(H3PO4)[+]|||1||4|||20.35|1 28,2 y,3 z
UO2(H2PO4)2(aq)||||||||20.2|1 28,2 y,2 z
UO2(IO3)2(aq)||||||||3.59|1 28,2 l2
UO2(N3)2(aq)||||||||4.33|1 28,2 oa
UO2(N3)3[-]|||-1||4|||5.74|1 28,3 oa
UO2(N3)4[2-]|||-2||4|||4.92|1 28,4 oa
UO2(OH)2(aq)||||||||-11.75|1 28,2 s,-2 z
UO2(OH)3[-]|||-1||4|||-19.6|1 28,3 s,-3 z
UO2(OH)4[2-]|||-2||4|||-34.23|1 28,4 s,-4 z
UO2(SCN)2(aq)||||||||1.24|1 28,2 xo
UO2(SCN)3[-]|||-1||4|||2.1|1 28,3 xo
UO2(SO4)2[2-]|||-2||4|||4.14|1 28,2 20
UO2(SO4)3[4-]|||-4||4|||2.62|1 28,3 20
(UO2)11(CO3)6(OH)12[2-]|||-2||4|||-25.54|11 28,6 t,12 s,-18 z
(UO2)2(OH)2(SO4)2[2-]|||-2||4|||-0.69|2 28,2 s,2 20,-2 z
(UO2)2(PuO2)(CO3)6[6-]|||-6|||||-9.26|2 28,1 vc,6 t,-6 z
(UO2)2CO3(OH)3[-]|||-1||4|||-11.18|2 28,1 t,3 s,-4 z
(UO2)2NpO2(CO3)6[6-]|||-6|||||-8.37|2 28,1 rh,6 t,-6 z
(UO2)3(CO3)6[6-]|||-6||4|||-7.96|3 28,6 t,-6 z
(UO2)3(OH)4(SO4)4[6-]|||-6||4|||-6|3 28,4 s,4 20,-4 z
(UO2)3O(OH)2(HCO3)[+]|||1||4|||-9.67|3 28,1 t,3 s,-4 z
(UO2)4(OH)7(SO4)4[7-]|||-7||4|||-19.01|4 28,7 s,4 20,-7 z
UO2BrO3[+]|||1||4|||0.63|1 28,1 63
UO2Br[+]|||1||4|||0.22|1 28,1 9
UO2ClO3[+]|||1||4|||0.5|1 28,1 8y
UO2Cl[+]||complexe|1||4|||1.6|1 28,1 d
UO2CO3(aq)||||||||-0.65|1 28,1 t,-1 z
UO2F2(aq)||complexe||||||7.9|1 28,2 n
UO2F3[-]||complexe|-1||4|||10.5|1 28,3 n
UO2F4[2-]|||-2||4|||11.8|1 28,4 n
UO2F[+]||complexe|1||4|||4.5|1 28,1 n
UO2H2PO4[+]|||1||4|||10.43|1 28,1 y,1 z
UO2H3PO4[2+]|||2||4.5|||10.11|1 28,1 y,2 z
UO2HPO4(aq)||||||||7.3|1 28,1 y
UO2IO3[+]|||1||4|||2|1 28,1 l2
UO2N3[+]|||1||4|||2.58|1 28,1 oa
UO2NO3[+]|||1||4|||0.3|1 28,1 1f
UO2OH[+]|||1||4|||-5.8|1 28,1 s,-1 z
UO2PO4[-]|||-1||4|||0.88|1 28,1 y,-1 z
UO2S2O3(aq)||||||||2.8|1 28,1 x7
UO2SCN[+]|||1||4|||1.4|1 28,1 xo
UO2SO3(aq)||||||||6.6|1 28,1 yz
UO2SO4(aq)||||||||3.15|1 28,1 20
UO2[+]|||1||4|||-20.01|1 28,0.5 s,-1 z,-0.25 1h
UOH[3+]|||3||5|||-0.7|1 148,1 s,-1 z
Urea(aq)||||||||6.6318|-2 s,1 z,1 t,2 pj
USCN[3+]|||3||5|||2.97|1 148,1 xo
USO4[2+]|||2||4.5|||6.58|1 148,1 20
U[3+]|||3||5|||-64.78|1 28,1 z,-0.75 1h,-0.5 s
U[4+]|||4||5.5|||-33.94|1 28,2 z,-1 s,-0.5 1h
V(OH)2[+]|||1||4|||-3.5|1 s,-1 z,1 14o
V2(OH)2[4+]|||4||5.5|||-3.8|-2 z,2 s,2 14v
VO(OH)3(aq)||||||||-3.3|-1 z,1 29,2 s
(VO)2(OH)2[2+]|||2||4.5|||-6.67|-2 z,2 s,2 14s
VO2(HPO4)2[3-]|||-3||4|||8.6|1 29,2 y
VO2F(aq)||||||||3.35|1 n,1 29
VO2F2[-]|||-1||4|||5.81|1 29,2 n
VO2H2PO4(aq)||||||||1.68|1 z,1 y,1 29
VO2HPO4[-]|||-1||4|||5.83|1 y,1 29
VO2SO4[-]|||-1||4|||1.58|1 20,1 29
VO3[-]||acide|-1||4|||8|-1 s,1 kd,1 z
VO4[3-]|||-3||4|||-8.1262|-6 z,0.5 1h,1 14v,3 s
VOF2(aq)||||||||6.78|1 14s,2 n
VOF[+]|||1||4|||4|1 n,1 14s
VOH[+]|||1||4|||-6.5147|-1 z,1 s,1 14u
VOH[2+]|||2||4.5|||-2.9|-1 z,1 s,1 14v
VOOH[+]|||1||4|||8|1 14s,1 ro
VOSO4(aq)||||||||2.48|1 20,1 14s
VO[+]|||1||4|||-26.518|-0.5 1h,1 29
VO[2+]|||2||4.5|||-4.5774|-0.5 s,-0.25 1h,1 z,1 29
VSO4[+]|||1||4|||3.33|1 20,1 14v
V[2+]|||2||6|||-46.122|-0.75 1h,-0.5 s,1 z,1 29
V[3+]|||3||9|||-20.2964|-1 s,-0.5 1h,1 29,2 z
Y(CO3)2[-]|||-1||4|||-7.3576|-2 z,1 2d,2 t
Y(HPO4)2[-]|||-1||4|||9.9|1 2d,2 y
Y(PO4)2[3-]|||-3||4|||-3.2437|-2 z,1 2d,2 y
Y(SO4)2[-]|||-1||4|||4.9|1 2d,2 20
Y2(OH)2[4+]|||4||5.5|||-14.1902|-2 z,2 s,2 2d
Yb(CO3)2[-]|||-1||4|||-7.0576|-2 z,1 2c,2 t
Yb(HPO4)2[-]|||-1||4|||10.2|1 2c,2 y
Yb(OH)4[-]|||-1||4|||-32.6803|-4 z,1 2c,4 s
Yb(Pent)2[+]|||1||4||Yb(CH3(CH2)3CO2)2+|-5.1142|-2 z,1 2c,2 28o
Yb(Pent)[2+]|||2||4.5||Yb(CH3(CH2)3CO2)++|-2.1675|-1 z,1 28o,1 2c
Yb(PO4)2[3-]|||-3||4|||-2.7437|-2 z,1 2c,2 y
Yb(SO4)2[-]|||-1||4|||5.1|1 2c,2 20
YbCl2[+]|||1||4|||-0.2624|1 2c,2 d
YbCl3(aq)||||||||-0.7601|1 2c,3 d
YbCl4[-]|||-1||4|||-1.1845|1 2c,4 d
YbCl[2+]|||2||4.5|||0.162|1 d,1 2c
YbCO3[+]|||1||4|||-2.0392|-1 z,1 t,1 2c
YbF2[+]|||1||4|||8.3709|1 2c,2 n
YbF3(aq)||||||||11.0537|1 2c,3 n
YbF4[-]|||-1||4|||13.2234|1 2c,4 n
YbF[2+]|||2||4.5|||4.8085|1 n,1 2c
YbH2PO4[2+]|||2||4.5|||9.5217|1 z,1 y,1 2c
YbHCO3[2+]|||2||4.5|||1.8398|1 t,1 2c
YbHPO4[+]|||1||4|||6|1 y,1 2c
YbNO3[2+]|||2||4.5|||0.2148|1 1f,1 2c
YbO2H(aq)||||||||-23.878|-3 z,1 2c,2 s
YbO2[-]|||-1||4|||-32.6741|-4 z,1 2c,2 s
YbOH[2+]|||2||4.5|||-8|-1 z,1 s,1 2c
YbO[+]|||1||4|||-15.7506|-2 z,1 s,1 2c
YbPO4(aq)||||||||9.5782|-1 z,1 y,1 2c
YbSO4[+]|||1||4|||3.5697|1 20,1 2c
Yb[2+]|||2||4.5|||-39.4595|-1 z,-0.25 1h,0.5 s,1 2c
Yb[4+]|||4||5.5|||-93.4346|-0.5 s,0.25 1h,1 z,1 2c
YCl[2+]|||2||4.5|||0.3|1 d,1 2d
YCO3[+]|||1||4|||-2.2788|-1 z,1 t,1 2d
YF2[+]|||1||4|||7.8|1 2d,2 n
YF3(aq)||||||||11.2|1 2d,3 n
YF[2+]|||2||4.5|||4.3|1 n,1 2d
YH2PO4[2+]|||2||4.5|||9.6054|1 z,1 y,1 2d
YHCO3[2+]|||2||4.5|||2.3|1 t,1 2d
YHPO4[+]|||1||4|||5.9|1 y,1 2d
YNO3[2+]|||2||4.5|||0.4|1 1f,1 2d
YO2[-]|||-1||4|||-36.4857|-4 z,1 2d,2 s
YOH[2+]|||2||4.5|||-9|-1 z,1 s,1 2d
YO[+]|||1||4|||-16.4103|-2 z,1 s,1 2d
YPO4(aq)||||||||0.2782|-1 z,1 y,1 2d
YSO4[+]|||1||4|||3.4|1 20,1 2d
Zn(CN)4[2-]|||-2||4|||16.704|1 2e,4 91
Zn(N3)2(aq)||||||||1.1954|1 2e,2 oa
Zn(NH3)2[2+]|||2||4.5|||4.61|1 2e,2 pj
Zn(NH3)3[2+]|||2||4.5|||7.01|1 2e,3 pj
Zn(NH3)4[2+]|||2||4.5|||9.06|1 2e,4 pj
Zn(NH3)[2+]|||2||4.5|||2.27|1 pj,1 2e
Zn(OH)(P2O7)[3-]||complexe|-3||4|||13.1|1 2e,1 rp,1 ro
Zn(OH)3[-]||complexe|-1||4|||14.4|1 2e,3 ro
Zn(OH)4[2-]||complexe|-2||4|||15.5|1 2e,4 ro
Zn(OH)Cl(aq)||||||||-7.5417|-1 z,1 d,1 s,1 2e
Zn(P2O7)2[6-]||complexe|-6||4|||11|1 2e,2 rp
Zn(Pent)2(aq)|||||||Zn(CH3(CH2)3CO2)2(aq)|-7.5243|-2 z,1 2e,2 28o
Zn(Pent)[+]|||1||4||Zn(CH3(CH2)3CO2)+|-3.4869|-1 z,1 28o,1 2e
Zn(SCN)2(aq)||||||||0.8|1 2e,2 xo
Zn(SCN)3[-]||complexe|-1||4||||1 2e,3 xo
Zn(SCN)4[2-]|||-2||4|||1.3|1 2e,4 xo
ZnBr2(aq)||||||||-1.0492|1 2e,2 9
ZnBr3[-]|||-1||4|||-1.8474|1 2e,3 9
ZnBr[+]|||1||4|||-0.6365|1 9,1 2e
ZnCl2(aq)||||||||-0.6|1 2e,2 d
ZnCl3[-]||complexe|-1||4|||0.15|1 2e,3 d
ZnClO4[+]|||1||4|||1.2768|1 8z,1 2e
ZnCl[+]|||1||4|||-0.2|1 d,1 2e
ZnCO3(aq)||||||||-6.4288|-1 z,1 t,1 2e
ZnF[+]|||1||4|||0.7|1 n,1 2e
ZnH2PO4[+]|||1||4|||0.43|1 z,1 y,1 2e
ZnHCO3[+]|||1||4|||1.42|1 t,1 2e
ZnHPO4(aq)||||||||3.26|1 y,1 2e
ZnI2(aq)||||||||-1.8437|1 2e,2 11
ZnI3[-]|||-1||4|||-2.0054|1 2e,3 11
ZnI4[2-]|||-2||4|||-2.6052|1 2e,4 11
ZnI[+]|||1||4|||-3.0134|1 11,1 2e
ZnN3[+]|||1||4|||0.442|1 oa,1 2e
ZnOH[+]||complexe|1||4|||4.4|1 2e,1 ro
ZnP2O7[2-]||complexe|-2||4|||8.7|1 2e,1 rp
ZnPO4[-]|||-1||4|||-4.3018|-1 z,1 y,1 2e
ZnS2O3(aq)||complexe||||||2.29|1 2e,1 x7
ZnSCN[+]||complexe|1||4|||0.5|1 2e,1 xo
ZnSeO4(aq)||||||||2.19|1 xr,1 2e
ZnSO4(aq)||||||||2.3062|1 20,1 2e
Zr(OH)2[2+]||complexe|2||4|||27.2|1 2f,2 ro
Zr(OH)3[+]||complexe|1||4|||40.2|1 2f,3 ro
Zr(OH)4(aq)||complexe||||||53|1 2f,4 ro
Zr(SO4)2(aq)||||||||6.5|1 2f,2 20
Zr(SO4)3[2-]|||-2||4|||7.6|1 2f,3 20
ZrF2[2+]|||2||4.5|||16.1|1 2f,2 n
ZrF3[+]||complexe|1||4|||21.9|1 2f,3 n
ZrF[3+]|||3||5|||8.8|1 n,1 2f
ZrOH[3+]||complexe|3||4|||13.8|1 2f,1 ro
ZrSO4[2+]|||2||4.5|||3.7|1 20,1 2f
Acide sulfamique|Acide aminosulfonique|molecule|||||HOSO2NH2||3 z,-2 1h,1 1f,1 20
Ion sulfamate||ion|-1||||–OSO2NH2|-1.05|1 17l,-1 z
 [Zn(Cit)(OH)] 2- ||complexe|-2|||| [Zn(Cit)(OH)] 2- |8.1|1 2v6,1 ro`,
    mineral: `Acide borique(s)||||||1434.97|B(OH)3|0.1583|1 5
Ag(s)||||||10501.2||-7.9937|-1 z,-0.25 1h,0.5 s,1 0
Ag2(C2O4)(s)||||||||11|2 0,1 2q7
Ag2CO3(s)||||||||11.09|2 0,1 9i
Ag2Cr2O7(s)||||||||6.7|2 0,1 a0
Ag2CrO4(s)||||||||11.949|2 0,1 f
Ag2MoO4(s)||||||||11.55|2 0,1 19
Ag2S(s)||||||||49.2|2 0,1 zf
Ag2SO3(s)||||||||13.8|2 0,1 yz
Ag2SO4(s)||||||||4.82|2 0,1 20
Ag2WO4(s)||||||||11.26|2 0,1 2a
Ag3AsO4(s)||||||||19.95|3 0,1 4f
Ag3PO4(s)||||||||15.84|3 0,1 tn
Ag4[Fe(CN)6](s)||||||||40.8|4 0,1 ej
AgBr(s)||||||||12.305|1 0,1 9
AgBrO3(s)||||||||4.28|1 0,1 63
AgCH3COO(s)||||||||2.7|1 0,1 2gj
AgCl(s)||||||5570.84|AgCl|9.752|1 0,1 d
AgCN(s)||||||||15.3|1 0,1 91
AgI(s)||||||||16.08|1 0,1 11
AgIO3(s)||||||||7.51|1 0,1 l2
AgN3(s)||||||||8.54|1 0,1 oa
AgOCN(s)||||||||6.64|1 0,1 rn
AgOH(s)||||||||7.6|1 0,1 ro
AgSCN(s)||||||||11.97|1 0,1 xo
AgTcO4(s)||||||3000||3.27|1 0,1 23
Ag[Ag(CN)2](s)||||||||11.3|1 0,1 2g
Ahlfeldite(s)||||||3509.8|NiSeO3:2H2O|4.4894|1 1e,1 1w,2 s
Akermanite(s)||||||2937.48|Ca2MgSi2O7|-45.319|-6 z,1 17,2 a,2 1x,3 s
Al(OH)3(s)(alpha)||||||||33.45|1 1,3 ro
Al(OH)3(s)(amorphe)||||||||32.34|1 1,3 ro
Al(s)||||||2698.42||-149.245|-3 z,-0.75 1h,1 1,1.5 s
Al2(C2O4)3(s)||||||||29|2 1,3 2q7
Al2(SO4)3(s)||||||2710.13||-17.6842|2 1,3 20
Al2(SO4)3:6H2O(s)||||||3000||-0.3156|2 1,3 20,6 s
Alamosite(s)||||||6489.89|PbSiO3|-5.6733|-2 z,1 s,1 1i,1 1x
AlAsO4(s)||||||||15.8|1 1,1 4f
Albite(s)||||||2615.69|NaAlSi3O8|-2.0799|-4 z,1 1,1 1a,2 s,3 1x
Albite_high(s)||||||2611|NaAlSi3O8|-3.3985|-4 z,1 1,1 1a,2 s,3 1x
Albite_low(s)||||||2620.4|NaAlSi3O8|-2.0799|-4 z,1 1,1 1a,2 s,3 1x
AlF3(s)||||||3000||17.8935|1 1,3 n
AlPO4(s)||||||||18.2|1 1,1 tn
Alstonite(s)||||||3690.12|BaCa(CO3)2|-2.5843|-2 z,1 6,1 a,2 t
Alum-K(s)||||||1757.07|KAl(SO4)2:12H2O|5.5664|1 1,1 13,2 20,12 s
Alunite(s)||||||1410.81|KAl3(OH)6(SO4)2|2.4018|-6 z,1 13,2 20,3 1,6 s
Am(OH)3(am)(s)||||||3000||-17|1 2,3 s,-3 z
Am(OH)3(s)||||||3000||-15.2|1 2,3 s,-3 z
Am(s)||||||13721||-169.35|1 2,1.5 s,-3 z,-0.75 1h
Am2(CO3)3(s)||||||3000||2.42|2 2,3 t,-3 z
Am2C3(s)||||||3000||-503.76|2 2,3 t,-4.5 1h,-3 z
Am2O3(s)||||||3000||-51.77|2 2,3 s,-6 z
AmBr3(s)||||||3000||-21.67|1 2,3 9
AmCl3(s)||||||3000||-14.31|1 2,3 d
AmCO3OH(s)||||||3000||-3.13|1 2,1 t,1 s,-2 z
Amesite-14A(s)||||||2713.58|Mg4Al4Si2O10(OH)8|-72.7186|-20 z,2 1x,4 1,4 17,14 s
AmF3(s)||||||3000||13.24|1 2,3 n
AmF4(s)||||||3000||25.29|1 4b,4 n
AmH2(s)||||||3000||-128.37|1 4a,2 s,-1 1h,-2 z
AmI3(s)||||||3000||-24.62|1 2,3 11
AmO2(s)||||||3000||9.43|1 4b,2 s,-4 z
AmOBr(s)||||||3000||-13.72|1 2,1 9,1 s,-2 z
AmOCl(s)||||||3000||-11.3|1 2,1 d,1 s,-2 z
Analcime(s)||||||2265.27|Na0.96Al0.96Si2.04O6:H2O|-5.4823|-3.84 z,0.96 1,0.96 1a,2.04 1x,2.92 s
Analcime-dehy(s)||||||2258.85|Na0.96Al0.96Si2.04O6|-11.8451|-3.84 z,0.96 1,0.96 1a,1.92 s,2.04 1x
Andalusite(s)||||||3144.68|Al2SiO5|-14.5752|-6 z,1 1x,2 1,3 s
Andradite(s)||||||3854.21|Ca3Fe2(SiO4)3|-33.3352|-12 z,2 l,3 a,3 1x,6 s
Annite(s)||||||3317.04|KFe3AlSi3O10(OH)2|-28.7847|-10 z,1 1,1 13,3 fm,3 1x,6 s
Anorthite(s)||||||2760.27|CaAl2(SiO4)2|-25.2087|-8 z,1 a,2 1,2 1x,4 s
Antarcticite(s)||||||1709.92|CaCl2:6H2O|-4.0933|1 a,2 d,6 s
Anthophyllite(s)||||||2953.18|Mg7Si8O22(OH)2|-66.7965|-14 z,7 17,8 s,8 1x
Antigorite(s)||||||2593.26|Mg48Si24O85(OH)62|-477.194|-96 z,34 1x,48 17,79 s
Antlerite(s)||||||3899.86|Cu3(SO4)(OH)4|-8.7302|-4 z,1 20,3 h,4 s
Aphthitalite(s)||||||1350.01|NaK3(SO4)2|3.8878|1 1a,2 20,3 13
Arsenopyrite(s)||||||6163.31|FeAsS|14.4453|-1.5 s,-0.5 z,0.5 4c,0.5 gi,1 fm,1 kc
Artinite(s)||||||2029.72|Mg2CO3(OH)2:3H2O|-19.656|-3 z,1 t,2 17,5 s
As(s)||||||5779.65||-42.7079|-1.5 s,-0.75 1h,1 z,1 gi
As2O3(s)||||||3000|As2O3|19.8365|-3 s,2 z,2 gi
As2O3(s)||||||3000|As2O3|19.8365|-3 s,2 z,2 gi
As2O5(s)||||||4320.3||-2.1602|-3 s,2 z,2 q
As4O6(cubi)(s)||||||3000||39.7636|-6 s,4 z,4 gi
As4O6(mono)(s)||||||3000||40.0375|-6 s,4 z,4 gi
Atacamite(s)||||||7519.95|Cu4Cl2(OH)6|-14.2836|-6 z,2 d,4 h,6 s
Au(OH)3(s)||||||||45.6|1 4q,3 ro
Au(s)||||||19282.1||7.0864|-1 z,-0.25 1h,0.5 s,1 4
Azurite(s)||||||3787.18|Cu3(CO3)2(OH)2|-9.1607|-4 z,2 s,2 t,3 h
B(s)||||||2464.89||-109.565|-1.5 s,-0.75 1h,1 5
B2O3(s)||||||3000||-5.5464|-3 s,2 5
Ba(IO3)2(s)||||||||8.82|1 6,2 l2
Ba(OH)2(s)||||||||2.3|1 6,2 ro
Ba(oxinate)2(s)||||||||8.3|1 6,2 2q8
Ba(s)||||||3594.01||-141.246|-2 z,-0.5 1h,1 6,1 s
Ba2Si3O8(s)||||||3966||-23.3284|-4 z,2 6,2 s,3 1x
Ba2SiO4(s)||||||5499.96||-44.593|-4 z,1 1x,2 6,2 s
Ba2U2O7(s)||||||3000||-35.35|2 6,2 142,3 s,-6 z
Ba3(AsO4)2(s)||||||||50.1|3 6,2 4f
Ba3(PO4)2(s)||||||||22.5|3 6,2 tn
Ba3UO6(s)||||||3000||-92.7|3 6,1 28,4 s,-8 z
BaBr2(s)||||||4780.93||-5.6226|1 6,2 9
BaBr2:2H2O(s)||||||3580.12||-2.2523|1 6,2 9,2 s
BaC2O4(s)||||||||6.79|1 6,1 2q7
BaCl2(s)||||||3000||-2.2707|1 6,2 d
BaCl2:2H2O(s)||||||2983.91||-0.2459|1 6,2 d,2 s
BaCl2:H2O(s)||||||3138.84||-0.8606|1 6,1 s,2 d
BaCO3(s)||||||||8.31|1 6,1 9i
BaCrO4(s)||||||4497.88||9.93|1 6,1 f
BaHPO4(s)||||||4164.7||7.4|1 6,1 y
BaI2(s)||||||5149.91||-11.0759|1 6,2 11
BaMnO4(s)||||||4849.79||9.5769|1 6,1 nw
Barytocalcite(s)||||||3651.16|BaCa(CO3)2|-2.742|-2 z,1 6,1 a,2 t
BaS(s)||||||4249.7||-16.2606|-1 z,1 6,1 kc
BaSeO3(s)||||||3000||6.5615|1 6,1 1w
BaSeO4(s)||||||4749.78||7.4468|1 6,1 xr
BaSiF6(s)||||||4427.24||32.1771|-2 s,1 6,1 1x,4 z,6 n
BaSO3(s)||||||||8|1 6,1 yz
BaSO4(s)||||||4479.67|BaSO4|9.9711|1 6,1 20
Bassanite(s)||||||2774.79|CaSO4:1/2H2O|3.6615|0.5 s,1 a,1 20
BaU2O7(s)||||||3000||-21.39|1 6,2 28,3 s,-6 z
BaUO4(s)||||||3000||-17.64|1 6,1 28,2 s,-4 z
Bayerite(s)|||||||Al(OH)3(s)|35.56|1 1,3 ro
BaZrO3(s)||||||6092.73||88.4277|-6 z,1 6,1 2f,3 s
Be(OH)2(s)||||||||17.7|1 7,2 ro
Be(s)||||||1846.76||-109.375|-2 z,-0.5 1h,1 7,1 s
Beidellite-Ca(s)||||||2829.94|Ca0.165Al2.33Si3.67O10(OH)2|-3.9962|-7.32 z,0.165 a,2.33 1,3.67 1x,4.66 s
Beidellite-Cs(s)||||||3000|Cs0.33Si3.67Al2.33O10(OH)2|-3.559|-7.32 z,0.33 g,2.33 1,3.67 1x,4.66 s
Beidellite-H(s)||||||2756.56|H0.33Al2.33Si3.67O10(OH)2|-3.0383|-6.99 z,2.33 1,3.67 1x,4.66 s
Beidellite-K(s)||||||2788.72|K0.33Al2.33Si3.67O10(OH)2|-3.7136|-7.32 z,0.33 13,2.33 1,3.67 1x,4.66 s
Beidellite-Mg(s)||||||2954.46|Mg0.165Al2.33Si3.67O10(OH)2|-3.9585|-7.32 z,0.165 17,2.33 1,3.67 1x,4.66 s
Beidellite-Na(s)||||||2815.51|Na0.33Al2.33Si3.67O10(OH)2|-4.0521|-7.32 z,0.33 1a,2.33 1,3.67 1x,4.66 s
Berndtite(s)||||||4463.92|SnS2|34.5832|1 xc,1 1z
Bi(OH)2Cl(s)||||||||30.75|1 8,1 d,2 ro
Bieberite(s)||||||1948.05|CoSO4:7H2O|2.5051|1 e,1 20,7 s
BiI3(s)||||||||18.1|1 8,3 11
BiPO4(s)||||||||22.4|1 8,1 tn
Bischofite(s)||||||1569.05|MgCl2:6H2O|-4.3923|1 17,2 d,6 s
Bixbyite(s)||||||3000|Mn2O3|-0.0607|-6 z,2 o3,3 s
Bloedite(s)||||||2230.12|Na2Mg(SO4)2:4H2O|2.4777|1 17,2 1a,2 20,4 s
Boehmite(s)|||||||Al(OH)3(s)|34.02|1 1,3 ro
Borax(s)||||||1712.8|Na2[B4O5(OH)4]:8H2O|-12.0395|-2 z,2 1a,4 5,5 s
Bornite(s)||||||5089.67|Cu5FeS4|102.437|-4 z,1 h,1 fm,4 bp,4 kc
Br2(l)(s)||||||3000||6.5419|-1 s,0.5 1h,2 9,2 z
Brezinaite(s)||||||4110.07|Cr3S4|-9.9361|-4 z,1 ab,2 ac,4 kc
Brochantite(s)||||||3981.44|Cu4(SO4)(OH)6|-15.4363|-6 z,1 20,4 h,6 s
Burkeite(s)||||||2580.03|Na6CO3(SO4)2|-9.4866|-1 z,1 t,2 20,6 1a
C(s)||||||2267.08||-64.1735|-1 s,-1 1h,1 z,1 t
Ca(HPO4)(s)||||||||7|1 a,1 y
Ca(IO3)2(s)||||||||6.15|1 a,2 l2
Ca(MoO4)(s)||||||||7.38|1 a,1 19
Ca(OH)2(s)||||||||5.26|1 a,2 ro
Ca(oxinate)2(s)||||||||11|1 a,2 2q8
Ca(s)||||||1530.28||-139.846|-2 z,-0.5 1h,1 a,1 s
Ca-Al_Pyroxene(s)||||||3435.01|CaAl2SiO6|-34.6066|-8 z,1 a,1 1x,2 1,4 s
Ca2Al2O5:8H2O(s)||||||1699.99||-58.1994|-10 z,2 1,2 a,13 s
Ca2Cl2(OH)2:H2O(s)||||||3000||-26.2901|-2 z,2 a,2 d,3 s
Ca2V2O7(s)||||||3000||-17.182|-6 z,2 a,2 29,3 s
Ca3(AsO4)2(s)||||||||18.2|3 a,2 4f
Ca3(PO4)2(s)||||||||26|3 a,2 tn
Ca3Al2O6(s)||||||3037.93||-111.677|-12 z,2 1,3 a,6 s
Ca3Si2O4(OH)6(s)||||||2649.9|Ca3Si2O4(OH)6|-60.0452|-6 z,2 1x,3 a,6 s
Ca3V2O8(s)||||||4009.07||-38.5715|-8 z,2 29,3 a,4 s
Ca4Al2Fe2O10(s)||||||3730.14||-139.136|-20 z,2 1,2 l,4 a,10 s
Ca4Al2O7:13H2O(s)||||||2081.98||-105.884|-14 z,2 1,4 a,20 s
Ca4Al2O7:19H2O(s)||||||1802.49||-102.312|-14 z,2 1,4 a,26 s
Ca4Cl2(OH)6:13H2O(s)||||||3000||-68.3283|-6 z,2 d,4 a,19 s
CaAl2O4(s)||||||2980.74||-45.5848|-8 z,1 a,2 1,4 s
CaAl2O4:10H2O(s)||||||3000||-36.6254|-8 z,1 a,2 1,14 s
CaAl4O7(s)||||||2909.9||-65.8753|-14 z,1 a,4 1,7 s
CaC2O4(s)||||||||8.64|1 a,1 2q7
CaCO3(s)||||||||8.42|1 a,1 9i
CaCrO4(s)||||||||4.9|1 a,1 f
CaF2(s)||||||||10.47|1 a,2 n
CaHfO3(s)||||||3000||-15.8915|-6 z,1 a,1 v,3 s
Carnallite(s)||||||1610|KMgCl3:6H2O|-4.2721|1 13,1 17,3 d,6 s
CaSeO3:2H2O(s)||||||3000||4.6213|1 a,1 1w,2 s
CaSeO4(s)||||||2879.73||3.09|1 a,1 xr
CaSO3(s)||||||||6.51|1 a,1 yz
CaSO4(s)||||||||4.62|1 a,1 20
CaSO4:0.5H2O(beta)(s)||||||3000||3.4934|0.5 s,1 a,1 20
CaUO4(s)||||||3000||-15.93|1 a,1 28,2 s,-4 z
CaV2O6(s)||||||3000||-5.5332|-4 z,1 a,2 s,2 29
CaZrO3(s)||||||4780.06||-24.681|-6 z,1 a,1 2f,3 s
Cd(BO2)2(s)||||||3000||-9.8299|-2 z,-2 s,1 b,2 5
Cd(IO3)2(s)||||||3000||7.5848|1 b,2 l2
Cd(OH)2(s)(frais)||||||||13.6|1 b,2 ro
Cd(OH)2(s)(âgé)||||||||14.23|1 b,2 ro
Cd(OH)Cl(s)||||||3000||-3.5435|-1 z,1 b,1 d,1 s
Cd(oxinate)2(s)||||||||22|1 b,2 2q8
Cd(s)||||||8643.68||-56.6062|-2 z,-0.5 1h,1 b,1 s
Cd2[Fe(CN)6](s)||||||||16.5|2 b,1 ej
Cd3(AsO4)2(s)||||||||32.7|3 b,2 4f
Cd3(PO4)2(s)||||||||32.6|3 b,2 tn
Cd3(SO4)(OH)4(s)||||||3000||-22.5735|-4 z,1 20,3 b,4 s
Cd3(SO4)2(OH)2(s)||||||3000||-6.718|-2 z,2 s,2 20,3 b
CdBr2(s)||||||3000||1.847|1 b,2 9
CdBr2:4H2O(s)||||||3000||2.3378|1 b,2 9,4 s
CdC2O4(s)||||||||7.82|1 b,1 2q7
CdCl2(NH3)2(s)||||||3000||8.7864|1 b,2 d,2 pj
CdCl2(NH3)4(s)||||||3000||6.8044|1 b,2 d,4 pj
CdCl2(NH3)6(s)||||||3000||4.7524|1 b,2 d,6 pj
CdCl2(s)||||||3000||0.6474|1 b,2 d
CdCl2:H2O(s)||||||3000||1.6747|1 b,1 s,2 d
CdCO3(s)||||||||13.6|1 b,1 9i
CdCr2O4(s)||||||5789.82||-18.9195|-8 z,1 b,2 ac,4 s
CdF2(s)||||||3000||1.1464|1 b,2 n
CdI2(s)||||||3000||3.4825|1 b,2 11
CdS(s)||||||||26.1|1 b,1 zf
CdSe(s)||||||5674.12|CdSe|33.8428|1 b,1 xs
CdSeO3(s)||||||3000||8.8086|1 b,1 1w
CdSeO4(s)||||||3000||2.2132|1 b,1 xr
CdSiO3(s)||||||3000||-7.5136|-2 z,1 b,1 s,1 1x
CdSO4(s)||||||3000||0.1061|1 b,1 20
CdSO4:2.667H2O(s)||||||3089.87||1.8015|1 b,1 20,2.667 s
CdSO4:H2O(s)||||||3000||1.6529|1 b,1 s,1 20
Ce(IO3)4(s)||||||||9.5|1 8w,4 l2
Ce(OH)3(s)||||||||20.2|1 c,3 ro
Ce(OH)4(s)||||||||50.4|1 8w,4 ro
Ce(s)||||||6746.03||-182.956|-3 z,-0.75 1h,1 c,1.5 s
Ce2(C2O4)3(s)||||||||25.4|2 c,3 2q7
Ce2(CO3)3:8H2O(s)||||||3000||4.1136|-3 z,2 c,3 t,8 s
Ce3(PO4)4(s)||||||3000||40.8127|-4 z,3 8w,4 y
CeF3:.5H2O(s)||||||3000||18.8|0.5 s,1 c,3 n
Celadonite(s)||||||2525.37|KMgAlSi4O10(OH)2|-6.7729|-6 z,1 1,1 13,1 17,4 s,4 1x
CePO4:10H2O(s)||||||3000||12.2782|-1 z,1 c,1 y,10 s
Chalcopyrite(s)||||||4284.96|CuFeS2|32.5638|-2 z,1 h,1 fm,2 kc
Chamosite-7A(s)||||||3218.16|Fe2Al2SiO5(OH)4|-31.4724|-10 z,1 1x,2 1,2 fm,7 s
Chrysocolla(s)||||||2400.06|CuSiH4O5|-6.2142|-2 z,1 h,1 1x,3 s
Chrysotile(s)||||||2554.03|Mg3Si2O5(OH)4|-31.1254|-6 z,2 1x,3 17,5 s
Clinochalcomenite(s)||||||3309.98|CuSeO3:2H2O|6.7873|1 h,1 1w,2 s
Clinochlore-14A(s)||||||2683.59|Mg5Al2Si3O10(OH)8|-65.8699|-16 z,2 1,3 1x,5 17,12 s
Clinochlore-7A(s)||||||2627.88|Mg5Al2Si3O10(OH)8|-69.2432|-16 z,2 1,3 1x,5 17,12 s
Clinoptilolite(s)||||||3000|Na0.954K0.543Ca0.761Mg0.124Sr0.036Ba0.062Mn0.002Al3.45F|12.1472|-13.868 z,0.002 18,0.017 l,0.036 21,0.062 6,0.124 17,0.543 13,0.761 a,0.954 1a,3.45 1,14.533 1x,17.856 s
Clinoptilolite-Ca(s)||||||3000|Ca1.7335Al3.45Fe0.017Si14.533O36:10.922H2O|9.3714|-13.868 z,0.017 l,1.7335 a,3.45 1,14.533 1x,17.856 s
Clinoptilolite-Cs(s)||||||3000|Cs3.467Al3.45Fe0.017Si14.533O36:10.922H2O|15.4198|-13.868 z,0.017 l,3.45 1,3.467 g,14.533 1x,17.856 s
Clinoptilolite-dehy(s)||||||2141.79|Sr0.036Mg0.124Ca0.761Mn0.002Ba0.062K0.543Na0.954Al3.45F|-23.4879|-13.868 z,0.002 18,0.017 l,0.036 21,0.062 6,0.124 17,0.543 13,0.761 a,0.954 1a,3.45 1,6.934 s,14.533 1x
Clinoptilolite-dehy-Ca(s)||||||2106.95|Ca1.7335Al3.45Fe0.017Si14.533O36|-26.2636|-13.868 z,0.017 l,1.7335 a,3.45 1,6.934 s,14.533 1x
Clinoptilolite-dehy-Cs(s)||||||2825.34|Cs3.467Al3.45Fe0.017Si14.533O36|-20.2152|-13.868 z,0.017 l,3.45 1,3.467 g,6.934 s,14.533 1x
Clinoptilolite-dehy-K(s)||||||2228.26|K3.467Al3.45Fe0.017Si14.533O36|-22.3245|-13.868 z,0.017 l,3.45 1,3.467 13,6.934 s,14.533 1x
Clinoptilolite-dehy-Na(s)||||||2125.73|Na3.467Al3.45Fe0.017Si14.533O36|-26.1367|-13.868 z,0.017 l,3.45 1,3.467 1a,6.934 s,14.533 1x
Clinoptilolite-dehy-NH4(s)||||||3000|(NH4)3.467Al3.45Fe0.017Si14.533O36|9.206|-10.401 z,0.017 l,3.45 1,3.467 pj,6.934 s,14.533 1x
Clinoptilolite-dehy-Sr(s)||||||2258.25|Sr1.7335Al3.45Fe0.017Si14.533O36|-26.1239|-13.868 z,0.017 l,1.7335 21,3.45 1,6.934 s,14.533 1x
Clinoptilolite-hy-Ca(s)||||||3000|Ca1.7335Al3.45Fe0.017Si14.533036|9.3727|-13.868 z,0.017 l,1.7335 a,3.45 1,14.533 1x,18.579 s
Clinoptilolite-hy-Cs(s)||||||3000|Cs3.467Al3.45Fe0.017Si14.533036|15.4241|-13.868 z,0.017 l,3.45 1,3.467 g,13.164 s,14.533 1x
Clinoptilolite-hy-K(s)||||||3000|K3.467Al3.45Fe0.017Si14.533036|13.3142|-13.868 z,0.017 l,3.45 1,3.467 13,14.433 s,14.533 1x
Clinoptilolite-hy-Na(s)||||||3000|Na3.467Al3.45Fe0.017Si14.533036|9.5004|-13.868 z,0.017 l,3.45 1,3.467 1a,14.533 1x,17.811 s
Clinoptilolite-hy-Sr(s)||||||3000|Sr1.7335Al3.45Fe0.017Si14.533036|9.5118|-13.868 z,0.017 l,1.7335 21,3.45 1,14.533 1x,20.827 s
Clinoptilolite-K(s)||||||3000|K3.467Al3.45Fe0.017Si14.533O36:10.922H2O|13.3105|-13.868 z,0.017 l,3.45 1,3.467 13,14.533 1x,17.856 s
Clinoptilolite-Na(s)||||||3000|Na3.467Al3.45Fe0.017Si14.533O36:10.922H2O|9.4983|-13.868 z,0.017 l,3.45 1,3.467 1a,14.533 1x,17.856 s
Clinoptilolite-NH4(s)||||||3000|(NH4)3.467Al3.45Fe0.017Si14.533O36:10.922H2O|44.841|-10.401 z,0.017 l,3.45 1,3.467 pj,14.533 1x,17.856 s
Clinoptilolite-Sr(s)||||||3000|Sr1.7335Al3.45Fe0.017Si14.533O36:10.922H2O|9.5111|-13.868 z,0.017 l,1.7335 21,3.45 1,14.533 1x,17.856 s
Clinozoisite(s)||||||3335.96|Ca2Al3Si3O12(OH)|-41.2031|-13 z,2 a,3 1,3 1x,7 s
Co(NO3)2(s)||||||2985.85||-8|1 e,2 1f
Co(OH)2(s)(bleu)||||||||14.2|1 e,2 ro
Co(OH)2(s)(rose frais)||||||||14.8|1 e,2 ro
Co(OH)2(s)(rose âgé)||||||||15.7|1 e,2 ro
Co(OH)3(s)||||||||44.5|1 9x,3 ro
Co(oxinate)2(s)||||||||24.8|1 e,2 2q8
Co(s)||||||8835.56||-52.5307|-2 z,-0.5 1h,1 e,1 s
Co2SiO4(s)||||||4715.85||-6.6808|-4 z,1 1x,2 e,2 s
Co2[Fe(CN)6](s)||||||||14.7|2 e,1 ej
Co3(AsO4)2(s)||||||||28.1|3 e,2 4f
Co3(PO4)2(s)||||||2587.06||10.0123|-2 z,2 y,3 e
CoC2O4(s)||||||||5.4|1 e,1 2q7
CoCl2(s)||||||3355.87||-8.2641|1 e,2 d
CoCl2:2H2O(s)||||||2490.15||-4.6661|1 e,2 d,2 s
CoCl2:6H2O(s)||||||1924.07||-2.6033|1 e,2 d,6 s
CoCO3(s)||||||||12.84|1 e,1 9i
Coesite(s)||||||2910.92|SiO2|3.1893|1 1x
CoF2(s)||||||4460.65||5.1343|1 e,2 n
CoF3(s)||||||3879.8||4.9558|1 9x,3 n
CoFe2O4(s)||||||5332.38||-0.8729|-8 z,1 e,2 l,4 s
Coffinite(s)||||||7158|USiO4|8.06|1 148,1 1x,-4 z
CoHPO4(s)||||||3000||6.7223|1 e,1 y
Colemanite(s)||||||2419.47|Ca2B6O11:5H2O|-21.5148|-4 z,-2 s,2 a,6 5
Cordierite_anhyd(s)||||||2508.16|Mg2Al4Si5O18|-49.565|-16 z,2 17,4 1,5 1x,8 s
Cordierite_hydr(s)||||||2499.66|Mg2Al4Si5O18:H2O|-47.085|-16 z,2 17,4 1,5 1x,9 s
Corkite(s)||||||4420.01|PbFe3(PO4)(SO4)(OH)6|9.7951|-7 z,1 y,1 1i,1 20,3 l,6 s
Corundum(s)||||||3986.76|Al2O3|-19.3933|-6 z,2 1,3 s
CoS(s)(alpha)||||||||20.4|1 e,1 zf
CoS(s)(bêta)||||||||24.7|1 e,1 zf
CoS2(s)||||||4820.42|CoS2|29.9067|1 e,1 xc
CoSeO3(s)||||||3000||7.08|1 e,1 1w
CoSO4(s)||||||3709.83||-2.8996|1 e,1 20
CoSO4:3Co(OH)2(s)||||||3000||-33.2193|-6 z,1 20,4 e,6 s
CoSO4:6H2O(s)||||||2019.1||2.3512|1 e,1 20,6 s
CoSO4:H2O(s)||||||3075.22||1.2111|1 e,1 s,1 20
CoWO4(s)||||||8421.1||12.7543|1 e,1 2a
Cr(OH)2(s)||||||||17|1 ab,2 ro
Cr(OH)3(s)||||||||31|1 ac,3 ro
Cr(s)||||||7190.72||-100.64|-3 z,-0.75 1h,1 ac,1.5 s
CrAsO4(s)||||||||20.1|1 ac,1 4f
CrCl3(s)||||||2759.75||-19.9341|1 ac,3 d
CrF3(s)||||||3800.25||6.61|1 ac,3 n
CrF4(s)||||||3000||10.3854|-2 s,0.5 ab,0.5 f,4 n,4 z
CrI3(s)||||||4914.92||-27.5725|1 ac,3 11
Cristobalite(alpha)(s)||||||2334.28|SiO2|3.4488|1 1x
Cristobalite(beta)(s)||||||2194.46|SiO2|3.0053|1 1x
CrO2(s)||||||4955.45||17.2054|0.5 ab,0.5 f
CrO3(s)||||||2845.6||2.8917|-1 s,1 f,2 z
Cronstedtite-7A(s)||||||3000|Fe2Fe2SiO5(OH)4|-16.2603|-10 z,1 1x,2 fm,2 l,7 s
CrPO4(s)||||||||19|1 ac,1 tn
CrS(s)||||||4850.67||-2.5948|-1 z,1 ab,1 kc
Cs(s)||||||1906||-72.5987|-1 z,-0.25 1h,0.5 s,1 g
Cs2NaAmCl6(s)||||||3000||-11.57|1 2,2 g,1 1a,6 d
Cs2NaPuCl6(s)||||||3000||-11.85|2 g,1 1a,1 vi,6 d
Cs2NpBr6(s)||||||3000||-13.61|2 g,1 rm,6 9
Cs2NpCl6(s)||||||3000||-5.07|2 g,1 rm,6 d
Cs2PuBr6(s)||||||3000||-8.7|2 g,1 vj,6 9
Cs2PuCl6(s)||||||3000||-1.75|2 g,1 vj,6 d
Cs2U2O7(s)||||||3000||-30.93|2 g,3 s,2 28,-6 z
Cs2U4O12(s)||||||3000||-18.84|2 g,2 142,2 28,4 s,-8 z
Cs2UO4(s)||||||3000||-35.8|2 g,1 28,2 s,-4 z
Cs3PuCl6(s)||||||3000||-5.71|3 g,1 vi,6 d
CsPu2Cl7(s)||||||3000||-23.27|1 g,2 vi,7 d
CsTcO4(s)||||||3000||3.65|1 g,1 23
Cu(IO3)2(s)||||||||7.13|1 h,2 l2
Cu(OH)2(s)||||||||18.5|1 h,2 ro
Cu(oxinate)2(s)||||||||29.7|1 h,2 2q8
Cu(s)||||||8933.78||-31.5118|-2 z,-0.5 1h,1 h,1 s
Cu2CrO4(s)||||||||5.4|2 bp,1 f
Cu2P2O7(s)||||||||15.1|2 h,1 rp
Cu2S(s)||||||||48.3|2 bp,1 zf
Cu2[Fe(CN)6](s)||||||||15.9|2 h,1 ej
Cu3(AsO4)2(s)||||||||35.1|3 h,2 4f
Cu3(PO4)2(s)||||||||37|3 h,2 tn
Cu3(PO4)2:3H2O(s)||||||3000||10.4763|-2 z,2 y,3 h,3 s
CuBr(s)||||||||8.3|1 bp,1 9
CuCl(s)||||||4138.74|CuCl|6.73|1 d,1 bp
CuCl2(s)||||||3385.83||-3.7308|1 h,2 d
CuCN(s)||||||||19.5|1 bp,1 91
CuCO3(s)||||||||9.63|1 h,1 9i
CuCr2O4(s)||||||5417.31||-20.14|-8 z,1 h,2 ac,4 s
CuCrO4(s)||||||||5.44|1 h,1 f
CuF(s)||||||7073.21||-7.08|1 bp,1 n
CuF2(s)||||||4230.95||0.62|1 h,2 n
CuF2:2H2O(s)||||||2930.21||4.55|1 h,2 n,2 s
CuI(s)||||||||12|1 bp,1 11
CuOH(s)||||||||15|1 bp,1 ro
Cuprite(s)||||||6105.36|Cu2O|1.9031|-2 z,1 s,2 bp
CuS(s)||||||||35.2|1 h,1 zf
CuSCN(s)||||||||14|1 bp,1 xo
CuSeO3(s)||||||3000||7.6767|1 h,1 1w
CUSO4(s)||||||3904.34|CuSO4|-2.9239|1 h,1 20
CuSO4:5H2O(s)||||||2291.33|CuSO4:5H2O|2.6215|1 h,1 20,5 s
Daphnite-14A(s)||||||3343.21|Fe5AlAlSi3O10(OH)8|-50.9128|-16 z,2 1,3 1x,5 fm,12 s
Daphnite-7A(s)||||||3225.62|Fe5AlAlSi3O10(OH)8|-54.2861|-16 z,2 1,3 1x,5 fm,12 s
Dawsonite(s)||||||3000|NaAlCO3(OH)2|-3.6618|-3 z,1 1,1 t,1 1a,2 s
Delafossite(s)||||||5501.16|CuFeO2|6.4172|-4 z,1 bp,1 l,2 s
Dicalcium_silicate(s)||||||2913.87|Ca2SiO4|-37.1725|-4 z,1 1x,2 a,2 s
Diopside(s)||||||3276.6|CaMgSi2O6|-20.9643|-4 z,1 a,1 17,2 s,2 1x
Dioptase(s)||||||3267.93|CuSiO2(OH)2|-6.0773|-2 z,1 h,1 1x,2 s
Dolomite(s)||||||2864.93|CaMg(CO3)2|-2.5135|-2 z,1 a,1 17,2 t
Dolomite-dis(s)||||||2863.82|CaMg(CO3)2|-4.0579|-2 z,1 a,1 17,2 t
Dolomite-ord(s)||||||2866.05|CaMg(CO3)2|-2.5135|-2 z,1 a,1 17,2 t
Downeyite(s)||||||3950.12|SeO2|6.7503|-1 s,1 1w,2 z
Dy(OH)3(am)(s)||||||3000||-17.4852|-3 z,1 i,3 s
Dy(OH)3(s)||||||3000||-15.8852|-3 z,1 i,3 s
Dy(s)||||||8548.13||-180.831|-3 z,-0.75 1h,1 i,1.5 s
Dy2(CO3)3(s)||||||3000||3.0136|-3 z,2 i,3 t
Dy2O3(s)||||||3000||-47|-6 z,2 i,3 s
DyF3:.5H2O(s)||||||3000||16.5|0.5 s,1 i,3 n
DyPO4:10H2O(s)||||||3000||11.9782|-1 z,1 i,1 y,10 s
Enstatite(s)||||||3209.77|MgSiO3|-11.3269|-2 z,1 s,1 17,1 1x
Epidote(s)||||||3471.43|Ca2FeAl2Si3O12OH|-31.5604|-13 z,1 l,2 1,2 a,3 1x,7 s
Epidote-ord(s)||||||3471.43|FeCa2Al2(OH)(SiO4)3|-31.5604|-13 z,1 l,2 1,2 a,3 1x,7 s
Epsomite(s)||||||1678.99|MgSO4:7H2O|1.9623|1 17,1 20,7 s
Er(OH)3(am)(s)||||||3000||-18.9852|-3 z,1 j,3 s
Er(OH)3(s)||||||3000||-14.9852|-3 z,1 j,3 s
Er(s)||||||9065.58||-181.71|-3 z,-0.75 1h,1 j,1.5 s
Er2(CO3)3(s)||||||3000||2.6136|-3 z,2 j,3 t
Er2O3(s)||||||3000||-42.1|-6 z,2 j,3 s
ErF3:.5H2O(s)||||||3000||16.3|0.5 s,1 j,3 n
ErPO4:10H2O(s)||||||3000||11.8782|-1 z,1 j,1 y,10 s
Erythrite(s)||||||3177.96|Co3(AsO4)2:8H2O|-6.393|-4 z,2 q,3 e,8 s
Ettringite(s)||||||3000|Ca6Al2(SO4)3(OH)12:26H2O|-61.1669|-12 z,2 1,3 20,6 a,38 s
Eu(IO3)3:2H2O(s)||||||4640||11.6999|1 k,2 s,3 l2
Eu(NO3)3:6H2O(s)||||||3000||-1.3082|1 k,3 1f,6 s
Eu(OH)2.5Cl.5(s)||||||3000||-12.5546|-2.5 z,0.5 d,1 k,2.5 s
Eu(OH)2Cl(s)||||||5065.94||-8.7974|-2 z,1 d,1 k,2 s
Eu(OH)3(s)||||||5280.62||-15.3482|-3 z,1 k,3 s
Eu(s)||||||5245.6||-165.144|-3 z,-0.75 1h,1 k,1.5 s
Eu2(CO3)3:3H2O(s)||||||3000||5.8707|-3 z,2 k,3 s,3 t
Eu2(SO4)3:8H2O(s)||||||3000.05||10.8524|2 k,3 20,8 s
Eu2O3(cubic)(s)||||||7287.81||-51.7818|-6 z,2 k,3 s
Eu2O3(monoclinic)(s)||||||7994.73||-53.3936|-6 z,2 k,3 s
Eu3O4(s)||||||8104.33||-87.1102|-8 z,1 eg,2 k,4 s
EuBr3(s)||||||5400.21||-29.8934|1 k,3 9
EuCl2(s)||||||4899.33||-5.9963|1 eg,2 d
EuCl3(s)||||||4889.7||-19.7149|1 k,3 d
EuCl3:6H2O(s)||||||2423.06||-4.909|1 k,3 d,6 s
Eucryptite(s)||||||2349.54|LiAlSiO4|-12.926|-4 z,1 1,1 15,1 1x,2 s
EuF3:0.5H2O(s)||||||3000||16.4847|0.5 s,1 k,3 n
EuO(s)||||||3000||-37.5533|-2 z,1 eg,1 s
EuOCl(s)||||||6420.99||-15.6683|-2 z,1 d,1 k,1 s
EuOHCO3(s)||||||3000||-2.5239|-2 z,1 k,1 s,1 t
EuPO4:10H2O(s)||||||3000||12.0782|-1 z,1 k,1 y,10 s
EuS(s)||||||5745.58||-14.9801|-1 z,1 eg,1 kc
EuSO4(s)||||||4989.51||8.7716|1 eg,1 20
Fayalite(s)||||||4392.69|Fe2SiO4|-19.1113|-4 z,1 1x,2 fm,2 s
Fe(OH)2(s)||||||||15.1|1 fm,2 ro
Fe(OH)3(s)||||||||38.6|1 l,3 ro
Fe(oxinate)2(s)||||||||18.8|1 fm,2 2q8
Fe(s)||||||7874.65||-59.0325|-2 z,-0.5 1h,1 fm,1 s
Fe2(SO4)3(s)||||||3057.92||-3.2058|2 l,3 20
Fe2S3(s)||||||||85|2 l,3 zf
Fe4(P2O7)3(s)||||||||22.6|4 l,3 rp
Fe4[Fe(CN)6]3(s)||||||||40.5|4 l,3 ej
FeAsO4(s)||||||||20|1 l,1 4f
FeC2O4(s)||||||||6.7|1 fm,1 2q7
FeCO3(s)||||||||10.5|1 fm,1 9i
FeCr2O4(s)||||||5086.04|FeCr2O4|-19.0911|-8 z,1 fm,2 ac,4 s
FeCrO4(s)||||||||5.6|1 fm,1 f
FeF2(s)||||||4090.84||2.3817|1 fm,2 n
FeF3(s)|trifluorofer (III)|||||3519.72||19.2|1 l,3 n
FePO4(s)||||||||21.9|1 l,1 tn
Ferrite-Ca(s)||||||4797.01|CaFe2O4|-21.5217|-8 z,1 a,2 l,4 s
Ferrite-Cu(s)||||||5372.5|CuFe2O4|-10.316|-8 z,1 h,2 l,4 s
Ferrite-Dicalcium(s)||||||4046.55|Ca2Fe2O5|-56.8331|-10 z,2 a,2 l,5 s
Ferrite-Mg(s)||||||4487.25|MgFe2O4|-21.0551|-8 z,1 17,2 l,4 s
Ferrite-Zn(s)||||||5330.13|ZnFe2O4|-11.7342|-8 z,1 2e,2 l,4 s
Ferroselite(s)||||||7135.08|FeSe2|80.7998|-0.5 s,0.25 1h,1 l,1 z,2 xs
Ferrosilite(s)||||||4003.72|FeSiO3|-7.4471|-2 z,1 fm,1 s,1 1x
FeS(s)||||||||17.2|1 fm,1 zf
FeSO4(s)||||||3653.45||-2.6565|1 fm,1 20
FeV2O4(s)||||||4986||-280.553|-8 z,1 fm,2 14v,4 s
Fluorapatite(s)||||||3000|Ca5(PO4)3F|24.994|-3 z,1 n,3 y,5 a
Forsterite(s)||||||3212.9|Mg2SiO4|-27.8626|-4 z,1 1x,2 s,2 17
Foshagite(s)||||||2798.32|Ca4Si3O9(OH)2:0.5H2O|-65.921|-8 z,3 1x,4 a,5.5 s
Frankdicksonite(s)||||||4894.03|BaF2|5.98|1 6,2 n
Freboldite(s)||||||7652.23|CoSe|24.3358|1 e,1 xs
Ga(OH)3(s)||||||||36.5|1 o,3 ro
Ga(s)||||||5913.74||-92.3567|-3 z,-0.75 1h,1 o,1.5 s
Ga4[Fe(CN)6]3(s)||||||||33.8|4 o,3 ej
Gaylussite(s)||||||1999|CaNa2(CO3)2:5H2O|-11.1641|-2 z,1 a,2 t,2 1a,5 s
Gd(OH)3(am)(s)||||||3000||-17.9852|-3 z,1 p,3 s
Gd(OH)3(s)||||||3000||-15.5852|-3 z,1 p,3 s
Gd(s)||||||7905.98||-180.757|-3 z,-0.75 1h,1 p,1.5 s
Gd2(CO3)3(s)||||||3000||3.7136|-3 z,2 p,3 t
Gd2O3(s)||||||3000||-53.8|-6 z,2 p,3 s
GdF3:.5H2O(s)||||||3000||16.9|0.5 s,1 p,3 n
GdPO4:10H2O(s)||||||3000||11.9782|-1 z,1 p,1 y,10 s
Gehlenite(s)||||||3038.57|Ca2Al2SiO7|-54.9305|-10 z,1 1x,2 1,2 a,5 s
Gismondine(s)||||||3000|Ca2Al4Si4O16:9H2O|-38.9785|-16 z,2 a,4 1,4 1x,17 s
Glauberite(s)||||||2751.04|Na2Ca(SO4)2|5.469|1 a,2 1a,2 20
Greenalite(s)||||||3232.51|Fe3Si2O5(OH)4|-22.6701|-6 z,2 1x,3 fm,5 s
Grossular(s)||||||3594.94|Ca3Al2(SiO4)3|-50.5535|-12 z,2 1,3 a,3 1x,6 s
Gypsum(s)||||||2305.16|CaSO4:2H2O|4.4823|1 a,1 20,2 s
Gyrolite(s)||||||2465.81|Ca2Si3O7(OH)2:1.5H2O|-22.9099|-4 z,2 a,3 1x,4.5 s
Halite(s)||||||2163.34|NaCl|-1.5855|1 d,1 1a
Hatrurite(s)||||||3020.06|Ca3SiO5|-73.4056|-6 z,1 1x,3 a,3 s
Hausmannite(s)||||||3000|Mn3O4|-11.6259|-8 z,1 18,2 o3,4 s
Heazlewoodite(s)||||||5865.74|Ni3S2|-28.2477|-4 z,-0.5 1h,1 s,2 kc,3 1e
Hedenbergite(s)||||||3633.99|CaFe(SiO3)2|-19.606|-4 z,1 a,1 fm,2 s,2 1x
Hercynite(s)||||||4265.22|FeAl2O4|-27.4791|-8 z,1 fm,2 1,4 s
Heulandite(s)||||||2274.76|Ba0.065Sr0.175Ca0.585K0.132Na0.383Al2.165Si6.835O18:6|-1.8684|-8.66 z,0.065 6,0.132 13,0.175 21,0.383 1a,0.585 a,2.165 1,6.835 1x,10.33 s
Hexahydrite(s)||||||1723.19|MgSO4:6H2O|1.7268|1 17,1 20,6 s
Hf(s)||||||13242.1||-183.2|-4 z,-1 1h,1 v,2 s
HfB2(s)||||||3000||-48.9895|-2.75 z,-2.25 s,0.75 5,1 v,1.25 5c
HfBr2(s)||||||3000||-108.165|-2 z,-0.5 1h,1 s,1 v,2 9
HfBr4(s)||||||3000||-41.5126|1 v,4 9
HfC(s)||||||3000||-208.303|-3 z,-2 1h,1 s,1 t,1 v
HfCl2(s)||||||3000||-102.383|-2 z,-0.5 1h,1 s,1 v,2 d
HfCl4(s)||||||3000||-31.3124|1 v,4 d
HfF2(s)||||||3000||-74.9852|-2 z,-0.5 1h,1 s,1 v,2 n
HfF4(s)||||||3000||26.0103|1 v,4 n
HfI2(s)||||||3000||-110.718|-2 z,-0.5 1h,1 s,1 v,2 11
HfI4(s)||||||3000||-47.4003|1 v,4 11
HfN(s)||||||3000||-62.685|-4 z,-0.25 1h,0.5 s,1 v,1 pj
HfO2(s)||||||10108.5||5.5966|-4 z,1 v,2 s
HfS2(s)||||||3000||8.3641|-2 z,1 v,2 kc
HfS3(s)||||||3000||25.7732|-1 z,1 kc,1 v,1 xc
Hg(IO3)2(s)||||||||18.7|1 w,2 l2
Hg(l)(s)||||||13533.3||-14.1505|-2 z,-0.5 1h,1 s,1 w
Hg(OH)2(s)||||||||25.4|1 w,2 ro
Hg(SCN)2(s)||||||||19.7|1 w,2 xo
Hg2(CH3COO)2(s)||||||||16|1 ie,2 2gj
Hg2(CN)2(s)||||||||39.3|1 ie,2 91
Hg2(HPO4)(s)||||||||12.4|1 ie,1 y
Hg2(IO3)2(s)||||||||17.9|1 ie,2 l2
Hg2(N3)2(s)||||||||9.15|1 ie,2 oa
Hg2(OH)2(s)||||||||23.7|1 ie,2 ro
Hg2(SCN)2(s)||||||||19.52|1 ie,2 xo
Hg2Br2(s)||||||||22.24|1 ie,2 9
Hg2C2O4(s)||||||||13|1 ie,1 2q7
Hg2Cl2(s)|Calomel|||||7150.64|Hg2Cl2|17.88|1 ie,2 d
Hg2CO3(s)||||||||16.5|1 ie,1 9i
Hg2CrO4(s)||||||||8.7|1 ie,1 f
Hg2I2(s)||||||||28.35|1 ie,2 11
Hg2S(s)||||||||35|1 ie,1 zf
Hg2SeO3(s)||||||3000||14.2132|1 ie,1 1w
Hg2SO4(s)||||||||6.13|1 ie,1 20
Hg2WO4(s)||||||||17|1 ie,1 2a
HgCrO4(s)||||||||8.7|1 w,1 f
HgI2(s)||||||||28.3|1 w,2 11
HgS(s)(noir)||||||||51.8|1 w,1 zf
HgS(s)(rouge)||||||||52.4|1 w,1 zf
HgSeO3(s)||||||3000||13.8957|1 w,1 1w
Hillebrandite(s)||||||2692.81|Ca2SiO3(OH)2:0.17H2O|-36.819|-4 z,1 1x,2 a,3.17 s
Hinsdalite(s)||||||4070.19|Al3PPbSO8(OH)6|-9.8218|-7 z,1 y,1 1i,1 20,3 1,6 s
Ho(OH)3(am)(s)||||||3000||-17.7852|-3 z,1 x,3 s
Ho(OH)3(s)||||||3000||-15.3852|-3 z,1 x,3 s
Ho(s)||||||8800.98||-182.81|-3 z,-0.75 1h,1 x,1.5 s
Ho2(CO3)3(s)||||||3000||2.8136|-3 z,2 x,3 t
Ho2O3(s)||||||3000||-47.3|-6 z,2 x,3 s
HoF3:.5H2O(s)||||||3000||16.4|0.5 s,1 x,3 n
Hopeite(s)||||||3040.3|Zn3(PO4)2:4H2O|10.6563|-2 z,2 y,3 2e,4 s
HoPO4:10H2O(s)||||||3000||11.8782|-1 z,1 y,1 x,10 s
Huntite(s)||||||2872.5|CaMg3(CO3)4|-10.301|-4 z,1 a,3 17,4 t
Hydrargillite(s)|||||||Al(OH)3(s)|36.3|1 1,3 ro
Hydroboracite(s)||||||2197.07|MgCaB6O11:6H2O|-20.3631|-4 z,-1 s,1 a,1 17,6 5
Hydrocerussite(s)||||||6140.22|Pb3(CO3)2(OH)2|-1.8477|-4 z,2 s,2 t,3 1i
Hydromagnesite(s)||||||2239.64|Mg5(CO3)4(OH)2:4H2O|-30.8539|-6 z,4 t,5 17,6 s
Hydrophilite(s)||||||3000|CaCl2|-11.7916|1 a,2 d
Hydrozincite(s)||||||3000|Zn5(OH)6(CO3)2|-30.3076|-8 z,2 t,5 2e,6 s
I2(s)||||||4948.51||24.8084|-1 s,0.5 1h,2 z,2 11
Illite(s)||||||3000|K0.6Mg0.25Al1.8Al0.5Si3.5O10(OH)2|-7.4514|-8 z,0.25 17,0.6 13,2.3 1,3.5 1x,5 s
Ilmenite(s)||||||3000|FeTiO3|-0.9046|-2 z,-1 s,1 fm,1 25
In(OH)3(s)(frais)||||||||33.3|1 10,3 ro
In(OH)3(s)(âgé)||||||||35|1 10,3 ro
In(s)||||||7288.77||-81.6548|-3 z,-0.75 1h,1 10,1.5 s
In4[Fe(CN)6]3(s)||||||||43.7|4 10,3 ej
Jadeite(s)||||||3346.67|NaAl(SiO3)2|-7.7042|-4 z,1 1,1 1a,2 s,2 1x
Jarosite(s)||||||3194.96|KFe3(SO4)2(OH)6|9.3706|-6 z,1 13,2 20,3 l,6 s
Jarosite-Na(s)||||||2877.94|NaFe3(SO4)2(OH)6|5.4482|-6 z,1 1a,2 20,3 l,6 s
K(s)||||||861.955||-70.9861|-1 z,-0.25 1h,0.5 s,1 13
K-Feldspar(s)||||||2556.55|KAlSi3O8|0.9599|-4 z,1 1,1 13,2 s,3 1x
K2CO3:1.5H2O(s)||||||2042.89||-13.3785|-1 z,1 t,1.5 s,2 13
K2O(s)||||||2332.74||-84.0405|-2 z,1 s,2 13
K2Se(s)||||||2289.91||-11.2925|1 xs,2 13
K2SO4(s)||||||2660.46|K2SO4|1.8008|1 20,2 13
K2UO4(s)||||||3000||-33.87|2 13,1 28,2 s,-4 z
K3H(SO4)2(s)||||||3000||3.6233|1 z,2 20,3 13
K4NpO2(CO3)3(s)||||||3000||-4.57|4 13,1 rh,3 t,-3 z
K8H4(CO3)6:3H2O(s)||||||3000||-27.7099|-2 z,3 s,6 t,8 13
Kainite(s)||||||2159.28|KMgClSO4:3H2O|0.3114|1 d,1 13,1 17,1 20,3 s
KAl(SO4)2(s)||||||3000||-2.6801|1 1,1 13,2 20
Kalicinite(s)||||||2169.82|KHCO3|-0.2837|1 t,1 13
Kalsilite(s)||||||2640.89|KAlSiO4|-10.214|-4 z,1 1,1 13,1 1x,2 s
Kaolinite(s)||||||2594.06|Al2Si2O5(OH)4|-5.4408|-6 z,2 1,2 1x,5 s
Karelianite(s)||||||5021.15|V2O3|-9.9424|-6 z,2 14v,3 s
Katoite(s)||||||2530|Ca3Al2H12O12|-77.5745|-12 z,2 1,3 a,12 s
KBr(s)||||||2749.59||-1.0691|1 9,1 13
Kieserite(s)||||||2444.95|MgSO4:H2O|0.267|1 s,1 17,1 20
Klockmannite(s)||||||6121.39|CuSe|41.6172|1 h,1 xs
KMgCl3(s)||||||3000||-21.2618|1 13,1 17,3 d
KMgCl3:2H2O(s)||||||3000||-13.9755|1 13,1 17,2 s,3 d
KNaCO3:6H2O(s)||||||3000||-10.2593|-1 z,1 t,1 13,1 1a,6 s
Krutaite(s)||||||6160.39|CuSe2|107.69|-1 s,0.5 1h,1 h,2 z,2 xs
KTcO4(s)||||||3000||2.28|1 13,1 23
Kyanite(s)||||||3675.34|Al2SiO5|-14.3047|-6 z,1 1x,2 1,3 s
La(IO3)3(s)||||||||11.21|1 14,3 l2
La(OH)3(s)(frais)||||||||18.8|1 14,3 ro
La(OH)3(s)(âgé)||||||||20|1 14,3 ro
La(s)||||||6181.82||-184.715|-3 z,-0.75 1h,1 14,1.5 s
La2(C2O4)2(s)||||||||27.7|2 m0,2 2q7
La2(CO3)3:8H2O(s)||||||3000||4.3136|-3 z,2 14,3 t,8 s
LaCl3(s)||||||3000||-14.4|1 14,3 d
LaCl3:7H2O(s)||||||3000||-4.7|1 14,3 d,7 s
LaF3:.5H2O(s)||||||3000||18.7|0.5 s,1 14,3 n
Lanarkite(s)||||||6919.86|Pb2(SO4)O|0.4692|-2 z,1 s,1 20,2 1i
Lansfordite(s)||||||1730.07|MgCO3:5H2O|-4.8409|-1 z,1 t,1 17,5 s
LaPO4:10H2O(s)||||||3000||12.3782|-1 z,1 y,1 14,10 s
Larnite(s)||||||3337.97|Ca2SiO4|-38.4665|-4 z,1 1x,2 a,2 s
Laumontite(s)||||||2266.62|CaAl2Si4O12:4H2O|-12.2975|-8 z,1 a,2 1,4 1x,8 s
Laurite(s)||||||6463.3|RuS2|73.2494|1 x5,1 xc
Lawrencite(s)||||||3000|FeCl2|-9.0945|1 fm,2 d
Lawsonite(s)||||||3101.44|CaAl2Si2O7(OH)2:H2O|-20.844|-8 z,1 a,2 1,2 1x,6 s
Leonite(s)||||||2204.99|K2Mg(SO4)2:4H2O|4.1123|1 17,2 13,2 20,4 s
Li(s)||||||533.226||-72.7622|-1 z,-0.25 1h,0.5 s,1 15
Li2Se(s)||||||2684.85||-102.834|-1.5 1h,1 1w,2 15
Li2UO4(s)||||||3000||-27.94|2 15,1 28,2 s,-4 z
Linnaeite(s)||||||3000|Co3S4|106.902|-4 z,1 e,2 9x,4 kc
Litharge(s)||||||9334.98|PbO|-12.5914|-2 z,1 s,1 1i
Lopezite(s)||||||2676.11|K2Cr2O7|16.1758|-1 s,2 f,2 z,2 13
Lu(OH)3(am)(s)||||||3000||-18.9852|-3 z,1 16,3 s
Lu(OH)3(s)||||||3000||-14.4852|-3 z,1 16,3 s
Lu(s)||||||9846.2||-181.344|-3 z,-0.75 1h,1 16,1.5 s
Lu2(CO3)3(s)||||||3000||2.0136|-3 z,2 16,3 t
Lu2O3(s)||||||3000||-45|-6 z,2 16,3 s
LuF3:.5H2O(s)||||||3000||15.9|0.5 s,1 16,3 n
LuPO4:10H2O(s)||||||3000||11.6782|-1 z,1 y,1 16,10 s
Magnesiochromite(s)||||||4414.08|MgCr2O4|-25.6153|-8 z,1 17,2 ac,4 s
Malachite(s)||||||4030.55|Cu2CO3(OH)2|-5.9399|-3 z,1 t,2 h,2 s
Manganosite(s)||||||5365.51|MnO|-18.3638|-2 z,1 s,1 18
Margarite(s)||||||3077.15|CaAl4Si2O10(OH)2|-38.3273|-14 z,1 a,2 1x,4 1,8 s
Massicot(s)||||||9641.44|PbO|-12.821|-2 z,1 s,1 1i
Matlockite(s)||||||7129.46|PbFCl|9.43|1 d,1 n,1 1i
Maximum_Microcline(s)||||||2559.58|KAlSi3O8|0.9599|-4 z,1 1,1 13,2 s,3 1x
Mayenite(s)||||||2680|Ca12Al14O33|-484.635|-66 z,12 a,14 1,33 s
Melanterite(s)||||||1897.73|FeSO4:7H2O|2.349|1 fm,1 20,7 s
Mercallite(s)||||||2324.11|KHSO4|1.4389|1 z,1 13,1 20
Merwinite(s)||||||3148.52|MgCa3(SiO4)2|-68.514|-8 z,1 17,2 1x,3 a,4 s
Mesolite(s)||||||2265.09|Na0.676Ca0.657Al1.99Si3.01O10:2.647H2O|-12.2567|-7.96 z,0.657 a,0.676 1a,1.99 1,3.01 1x,6.627 s
Mg(NH4)(PO4)(s)||||||||12.6|1 17,1 pn,1 tn
Mg(OH)2(s)||||||||10.74|1 17,2 ro
Mg(oxinate)2(s)||||||||15.4|1 17,2 2q8
Mg(s)||||||1736.57||-122.537|-2 z,-0.5 1h,1 s,1 17
Mg1.25SO4(OH)0.5:0.5H2O(s)||||||3000||-5.26|-0.5 z,1 s,1 20,1.25 17
Mg1.5SO4(OH)(s)||||||3000||-9.2551|-1 z,1 s,1 20,1.5 17
Mg2V2O7(s)||||||3000||-25.9924|-6 z,2 17,2 29,3 s
Mg3(AsO4)2(s)||||||||19.7|3 17,2 4f
Mg3(PO4)2(s)||||||||25|3 17,2 tn
MgBr2(s)||||||3720.21||-28.5302|1 17,2 9
MgBr2:6H2O(s)||||||2000.03||-5.1656|1 17,2 9,6 s
MgC2O4(s)||||||||4.07|1 17,1 2q7
MgCl2(s)||||||3000|MgCl2|-21.8604|1 17,2 d
MgCl2:2H2O(s)||||||3000||-12.7763|1 17,2 d,2 s
MgCl2:4H2O(s)||||||3000||-7.3581|1 17,2 d,4 s
MgCl2:H2O(s)||||||3000||-16.1187|1 s,1 17,2 d
MgCO3(s)|Magnésite|||||||5|1 17,1 9i
MgF2(s)||||||||8.15|2 n,1 17
MgOHCl(s)||||||2310.11||-15.9138|-1 z,1 d,1 s,1 17
MgSeO3(s)||||||3000||-1.7191|1 17,1 1w
MgSeO3:6H2O(s)||||||2090.05||3.4222|1 17,1 1w,6 s
MgSO4(s)||||||2660.08||2.2|1 17,1 20
MgUO4(s)||||||3000||-23.23|1 17,1 28,2 s,-4 z
MgV2O6(s)||||||3000||-11.0491|-4 z,1 17,2 s,2 29
Minium(s)||||||8925.89|Pb3O4|-16.2585|-8 z,1 sq,2 1i,4 s
Minnesotaite(s)||||||3205|Fe3Si4O10(OH)2|-13.9805|-6 z,3 fm,4 s,4 1x
Mirabilite(s)||||||1465.86|Na2SO4:10H2O|1.1398|1 20,2 1a,10 s
Misenite(s)||||||3000|K8H6(SO4)7|11.0757|6 z,7 20,8 13
Mn(IO3)2(s)||||||||6.3|1 18,2 l2
Mn(OH)2(s)||||||||12.72|1 18,2 ro
Mn(OH)3(s)||||||3000||-6.3412|-3 z,1 o3,3 s
Mn(oxinate)2(s)||||||||21.7|1 18,2 2q8
Mn(s)||||||7470.49||-83.3903|-2 z,-0.5 1h,1 s,1 18
Mn2[Fe(CN)6](s)||||||||28.7|2 18,1 ej
Mn3(Aso4)2(s)||||||||12.1|3 18,2 4f
Mn3(PO4)2(s)||||||||22|3 18,2 tn
MnC2O4(s)||||||||15|1 18,1 2q7
MnCl2:2H2O(s)||||||2276.07||-4.4465|1 18,2 d,2 s
MnCl2:4H2O(s)||||||2010||-3.1961|1 18,2 d,4 s
MnCl2:H2O(s)||||||3000||-5.9915|1 s,1 18,2 d
MnCO3(s)||||||||9.3|1 18,1 9i
MnHPO4(s)||||||3000||12.947|1 y,1 18
MnO2(gamma)(s)||||||4859.52||15.6497|0.5 18,0.5 nw
MnS(s)(rose)||||||||9.6|1 18,1 zf
MnS(s)(vert)||||||||12.6|1 18,1 zf
MnSe(s)||||||5549.03||10.245|1 18,1 xs
MnSeO3(s)||||||3000||7.27|1 18,1 1w
MnSeO3:2H2O(s)||||||3000||5.8821|1 18,1 1w,2 s
MnSO4(s)||||||3000||-3.0959|1 18,1 20
MnV2O6(s)||||||3000||-5.2596|-4 z,1 18,2 s,2 29
Mo(s)||||||10220.5||-109.689|-1.5 1h,-1 s,1 19,2 z
Modderite(s)||||||8283.09|CoAs|49.5512|-3 z,1 4c,1 9x
Molysite(s)||||||3000|FeCl3|-13.5517|1 l,3 d
Monohydrocalcite(s)||||||3000|CaCO3:H2O|-2.6824|-1 z,1 a,1 s,1 t
Monticellite(s)||||||3039.95|CaMgSiO4|-29.5852|-4 z,1 a,1 17,1 1x,2 s
Montmor-Ca(s)||||||3000|Ca0.165Mg0.33Al1.67Si4O10(OH)2|-1.3519|-6 z,0.165 a,0.33 17,1.67 1,4 s,4 1x
Montmor-Cs(s)||||||3000|Cs0.33Mg0.33Al1.67Si4O10(OH)2|-0.8479|-6 z,0.33 g,0.33 17,1.67 1,4 s,4 1x
Montmor-K(s)||||||3000|K0.33Mg0.33Al1.67Si4O10(OH)2|-0.9989|-6 z,0.33 13,0.33 17,1.67 1,4 s,4 1x
Montmor-Mg(s)||||||3000|Mg0.495Al1.67Si4O10(OH)2|-1.2445|-6 z,0.495 17,1.67 1,4 s,4 1x
Montmor-Na(s)||||||3000|Na0.33Mg0.33Al1.67Si4O10(OH)2|-1.3411|-6 z,0.33 17,0.33 1a,1.67 1,4 s,4 1x
Mordenite(s)||||||2105.04|Ca0.2895Na0.361Al0.94Si5.06O12:3.468H2O|5.8405|-3.76 z,0.2895 a,0.361 1a,0.94 1,5.06 1x,5.348 s
Mordenite-dehy(s)||||||3000|Ca0.2895Na0.361Al0.94Si5.06O12|-9.2883|-3.76 z,0.2895 a,0.361 1a,0.94 1,1.88 s,5.06 1x
Morenosite(s)||||||1948.12|NiSO4:7H2O|2.014|1 1e,1 20,7 s
MoSe2(s)||||||6970.35||54.7414|-3 s,-0.5 1h,1 19,2 xs,6 z
Muscovite(s)||||||2830.7|KAl3Si3O10(OH)2|-11.5319|-10 z,1 13,3 1,3 1x,6 s
Na(s)||||||965.471||-67.3804|-1 z,-0.25 1h,0.5 s,1 1a
Na2CO3(s)||||||2531.98||-11.1822|-1 z,1 t,2 1a
Na2CO3:7H2O(s)||||||1509.96||-9.9459|-1 z,1 t,2 1a,7 s
Na2Cr2O7(s)||||||3000||8.8989|-1 s,2 f,2 z,2 1a
Na2CrO4(s)||||||2723.15||-3.5407|1 f,2 1a
Na2O(s)||||||2479.16||-67.4269|-2 z,1 s,2 1a
Na2Se(s)||||||2624.78||-11.8352|1 xs,2 1a
Na2Se2(s)||||||3000||61.3466|-1 s,0.5 1h,2 z,2 1a,2 xs
Na2SiO3(s)||||||2399.98||-22.2418|-2 z,1 s,1 1x,2 1a
Na2U2O7(s)||||||6650||-22.6|2 1a,2 28,3 s,-6 z
Na2UO4(alpha)(s)||||||3000||-30.03|2 1a,1 28,2 s,-4 z
Na3H(SO4)2(s)||||||3000||0.8906|1 z,2 20,3 1a
Na3NpF8(s)||||||3000||8.71|3 1a,1 1g,8 n,4 z,-2 s
Na3NpO2(CO3)2(s)||||||3000||-5.95|3 1a,2 t,1 1g,-2 z
Na3UO4(s)||||||3000||-56.28|3 1a,1 142,2 s,-4 z
Na4Ca(SO4)3:2H2O(s)||||||3000||5.8938|1 a,2 s,3 20,4 1a
Na4SiO4(s)||||||3000||-70.6449|-4 z,1 1x,2 s,4 1a
Na4UO2(CO3)3(s)||||||3000||-4.04|4 1a,1 28,3 t,-3 z
Na6Si2O7(s)||||||3000||-101.62|-6 z,2 1x,3 s,6 1a
NaBr(s)||||||3203.42||-2.9739|1 9,1 1a
NaBr:2H2O(s)||||||2206.2||-2.104|1 9,1 1a,2 s
NaFeO2(s)||||||3310.5||-19.8899|-4 z,1 l,1 1a,2 s
Nahcolite(s)||||||2175.22|NaHCO3|0.1118|1 t,1 1a
NaNpO2CO3(s:aged)(s)||||||3000||1.33|1 1a,1 1g,1 t,-1 z
NaNpO2CO3.3.5H2O(s:fresh)(s)||||||3000||0.83|1 1a,1 1g,1 t,3.5 s,-1 z
NaTcO4.4H2O(s)||||||3000||-0.79|1 1a,1 23,4 s
Natrolite(s)||||||2246.92|Na2Al2Si3O10:2H2O|-17.1511|-8 z,2 1,2 1a,3 1x,6 s
Natron(s)||||||1459.98|Na2CO3:10H2O|-9.6102|-1 z,1 t,2 1a,10 s
Natrosilite(s)||||||2509.96|Na2Si2O5|-18.1337|-2 z,1 s,2 1a,2 1x
Naumannite(s)||||||7999.36|Ag2Se|57.4427|1 xs,2 0
NaUO3(s)||||||3000||-8.34|1 142,1 1a,1 s,-2 z
Nd(OH)3(am)(s)||||||3000||-20.4852|-3 z,1 1c,3 s
Nd(OH)3(s)||||||3000||-15.7852|-3 z,1 1c,3 s
Nd(s)||||||7012.15||-182.223|-3 z,-0.75 1h,1 1c,1.5 s
Nd2(CO3)3(s)||||||3000||3.6636|-3 z,2 1c,3 t
Nd2O3(s)||||||3000||-58.6|-6 z,2 1c,3 s
NdF3:.5H2O(s)||||||3000||18.6|0.5 s,1 1c,3 n
NdOHCO3(s)||||||3000||-2.8239|-2 z,1 s,1 t,1 1c
NdPO4:10H2O(s)||||||3000||12.1782|-1 z,1 y,1 1c,10 s
Nepheline(s)||||||2622.87|NaAlSiO4|-13.116|-4 z,1 1,1 1a,1 1x,2 s
Nesquehonite(s)||||||1849.98|MgCO3:3H2O|-4.9955|-1 z,1 t,1 17,3 s
(NH4)4NpO2(CO3)3(s)||||||3000||32.78|4 pj,1 rh,3 t,1 z
NH4HSe(s)||||||3000||22.0531|1 pj,1 xs,2 z
NH4TcO4(s)||||||3000||10.15|1 z,1 pj,1 23
Ni(OH)2(s)(frais)||||||||14.7|1 1e,2 ro
Ni(OH)2(s)(âgé)||||||||17.2|1 1e,2 ro
Ni(oxinate)2(s)||||||||26.1|1 1e,2 2q8
Ni(s)||||||8908.62||-50.9914|-2 z,-0.5 1h,1 s,1 1e
Ni2P2O7(s)||||||4118.81||8.8991|-1 s,2 y,2 1e
Ni2SiO4(s)||||||4915.82||-14.3416|-4 z,1 1x,2 s,2 1e
Ni2[Fe(CN)6](s)||||||||14.9|2 1e,1 ej
Ni3(AsO4)2(s)||||||||25.5|3 1e,2 4f
Ni3(PO4)2(s)||||||3000||6.6414|-2 z,2 y,3 1e
NiC2O4(s)||||||||7|1 1e,1 2q7
Nickelbischofite(s)||||||1930.06|NiCl2:6H2O|-3.1681|1 1e,2 d,6 s
NiCl2(s)||||||3531.21||-8.6113|1 1e,2 d
NiCl2:2H2O(s)||||||2585.08||-3.9327|1 1e,2 d,2 s
NiCl2:4H2O(s)||||||3000||-3.8561|1 1e,2 d,4 s
NiCO3(s)||||||||8.2|1 1e,1 9i
NiF2(s)||||||4630.59||-0.8772|1 1e,2 n
NiF2:4H2O(s)||||||3000||4.0588|1 1e,2 n,4 s
NiS(s)(alpha)||||||||18.5|1 1e,1 zf
NiS(s)(beta)||||||||24|1 1e,1 zf
NiS(s)(gamma)||||||||25.7|1 1e,1 zf
NiSO4(s)||||||3680.23||-5.3197|1 1e,1 20
NiSO4:6H2O(alpha)(s)||||||2076.19||2.0072|1 1e,1 20,6 s
Niter(s)||||||3000|KNO3|0.2061|1 13,1 1f
Nitrobarite(s)||||||3243.2|Ba(NO3)2|2.4523|1 6,2 1f
Nontronite-Ca(s)||||||3236.41|Ca0.165Fe2Al0.33Si3.67H2O12|11.8082|-7.32 z,0.165 a,0.33 1,2 l,3.67 1x,4.66 s
Nontronite-Cs(s)||||||3000|Cs0.33Si4Fe1.67Mg0.33H2O12|-5.7975|-6 z,0.33 g,0.33 17,1.67 l,4 s,4 1x
Nontronite-H(s)||||||3000|H0.33Fe2Al0.33Si3.67H2O12|12.766|-6.99 z,0.33 1,2 l,3.67 1x,4.66 s
Nontronite-K(s)||||||3183.14|K0.33Fe2Al0.33Si3.67H2O12|12.0907|-7.32 z,0.33 1,0.33 13,2 l,3.67 1x,4.66 s
Nontronite-Mg(s)||||||3249.77|Mg0.165Fe2Al0.33Si3.67H2O12|11.8459|-7.32 z,0.165 17,0.33 1,2 l,3.67 1x,4.66 s
Nontronite-Na(s)||||||3219.04|Na0.33Fe2Al0.33Si3.67H2O12|11.7523|-7.32 z,0.33 1,0.33 1a,2 l,3.67 1x,4.66 s
Np(s)||||||3000||-154.32|1 rl,1.5 s,-3 z,-0.75 1h
Np2C3(s)||||||3000||-467.32|2 rl,3 t,-3 z,-4.5 1h
Np2O5(s)||||||3000||-3.7|2 1g,1 s,-2 z
NpBr3(s)||||||3000||-20.83|1 rl,3 9
NpBr4(s)||||||3000||-29.67|1 rm,4 9
NpC0.91(s)||||||3000||-199.36|1 rl,0.91 t,0.59 s,-2.09 z,-1.66 1h
NpCl3(s)||||||3000||-13.44|1 rl,3 d
NpCl4(s)||||||3000||-21.21|1 rm,4 d
NpF3(s)||||||3000||18.06|1 rl,3 n
NpF4(s)||||||3000||29.07|1 rm,4 n
NpF5(s)||||||3000||-1.17|1 1g,5 n,4 z,-2 s
NpF6(s)||||||3000||-29.59|1 rh,6 n,4 z,-2 s
NpI3(s)||||||3000||-27.25|1 rl,3 11
NpN(s)||||||3000||-47.21|1 rl,1 pj,-3 z
NpO2(am:hyd)(s)||||||3000||-1.53|1 rm,2 s,-4 z
NpO2(NO3)2.6H2O(s)||||||3000||-2.15|1 rh,2 1f,6 s
NpO2(OH)2(s)||||||3000||-5.47|1 rh,2 s,-2 z
NpO2(s)||||||3000||9.75|1 rm,2 s,-4 z
NpO2CO3(s)||||||3000||4.27|1 rh,1 t,-1 z
NpO2OH(am:aged)(s)||||||3000||-4.7|1 1g,1 s,-1 z
NpO2OH(am:fresh)(s)||||||3000||-5.3|1 1g,1 s,-1 z
NpO3:H2O(s)||||||3000||-5.47|1 rh,2 s,-2 z
NpOBr2(s)||||||3000||-5.2|1 rm,2 9,1 s,-2 z
NpOCl2(s)||||||3000||-5.38|1 rm,2 d,1 s,-2 z
Okenite(s)||||||2239.91|CaSi2O4(OH)2:H2O|-10.3816|-2 z,1 a,2 1x,3 s
Orpiment(s)||||||3489.45|As2S3|79.4159|-6 s,2 gi,3 kc,5 z
Ottemannite(s)||||||4759.85|Sn2S3|46.3119|-3 z,1 1z,1 yx,3 kc
Oxychloride-Mg(s)||||||3000|Mg2Cl(OH)3:4H2O|-25.8319|-3 z,1 d,2 17,7 s
P(s)||||||1800.8||-132.103|-1.5 s,-1.25 1h,1 y,2 z
Paragonite(s)||||||2883.87|NaAl3Si3O10(OH)2|-15.4681|-10 z,1 1a,3 1,3 1x,6 s
Paralaurionite(s)||||||6279.56|PbClOH|-0.2035|-1 z,1 d,1 s,1 1i
Pargasite(s)||||||3056.03|NaCa2Al3Mg4Si6O22(OH)2|-99.94|-22 z,1 1a,2 a,3 1,4 17,6 1x,12 s
Pb(H2PO4)2(s)||||||3000||9.84|1 1i,2 z,2 y
Pb(IO3)2(s)||||||3000||12.58|1 1i,2 l2
Pb(N3)2(s)||||||||8.59|1 1i,2 oa
Pb(OH)2(s)||||||||16.09|1 1i,2 ro
Pb(OH)4(s)||||||||65.5|1 sq,4 ro
Pb(oxinate)2(s)||||||||22|1 1i,2 2q8
Pb(s)||||||11342.9||-47.1871|-2 z,-0.5 1h,1 s,1 1i
Pb(SCN)2(s)||||||3000||4.7|1 1i,2 xo
Pb2Cl2CO3(s)||||||3000||9.618|-1 z,1 t,2 d,2 1i
Pb2Cl5NH4(s)||||||3000||19.61|1 z,1 pj,2 1i,5 d
Pb2O(N3)2(s)||||||3000||13.7066|-2 z,1 s,2 oa,2 1i
Pb2SiO4(s)||||||3000||-18.037|-4 z,1 1x,2 s,2 1i
Pb2[Fe(CN)6](s)||||||||16.9|2 1i,1 ej
Pb3(AsO4)2(s)||||||||35.4|3 1i,2 4f
Pb3(PO4)2(s)||||||||43.5|3 1i,2 tn
Pb3SO6(s)||||||3000||-10.5981|-4 z,1 20,2 s,3 1i
Pb4Cl2(OH)6(s)||||||3000||-17.2793|-6 z,2 d,4 1i,6 s
Pb4O(PO4)2(s)||||||3000||12.5727|-4 z,1 s,2 y,4 1i
Pb4SO7(s)||||||3000||-21.7354|-6 z,1 20,3 s,4 1i
PbBr2(s)||||||3000||4.41|1 1i,2 9
PbBrF(s)||||||3000||8.0418|1 9,1 n,1 1i
PbC2O4(s)||||||||10.5|1 1i,1 2q7
PbCl2(s)||||||||4.79|1 1i,2 d
PbCO3(s)||||||||13.1|1 1i,1 9i
PbCO3.PbO(s)||||||3000||-9.6711|-3 z,1 s,1 t,2 1i
PbCrO4(s)||||||||13.75|1 1i,1 f
PbF2(s)||||||8239.14||7.57|1 1i,2 n
PbFCl(s)||||||3000||8.982|1 d,1 n,1 1i
PbHPO4(s)||||||5660.55||11.36|1 y,1 1i
PbI2(s)||||||3000||8.19|1 1i,2 11
PbMoO4(s)||||||||13|1 1i,1 19
PbS(s)||||||||26.6|1 1i,1 zf
PbSe(s)||||||8268.13|PbSe|36.2531|1 1i,1 xs
PbSeO4(s)||||||6630.52||6.9372|1 1i,1 xr
PbSO4(NH3)2(s)||||||3000||2.0213|1 1i,1 20,2 pj
PbSO4(NH3)4(s)||||||3000||-1.5024|1 1i,1 20,4 pj
PbSO4(s)||||||6324.58|PbSO4|7.78|1 1i,1 20
Pd(OH)2(s)||||||4948.37||0.6044|-2 z,1 1j,2 s
Pd(s)||||||12009.9||-12.0687|-2 z,-0.5 1h,1 s,1 1j
Pd4S(s)||||||10396.2||-129.546|-6 z,-3.5 1h,1 20,3 s,4 1j
PdO(s)||||||8339.2||-0.1156|-2 z,1 s,1 1j
PdS(s)||||||6706.34||-93.5595|-2 1h,1 1j,1 20
PdS2(s)||||||4972.36||-185.532|-3.5 1h,-1 s,1 1j,2 z,2 20
Penroseite(s)||||||6699.97|NiSe2|98.8004|-1 s,0.5 1h,1 1e,2 z,2 xs
Pentahydrite(s)||||||1900.01|MgSO4:5H2O|1.3872|1 17,1 20,5 s
Perovskite(s)||||||4043.19|CaTiO3|-8.8233|-2 z,-1 s,1 a,1 25
Petalite(s)||||||2385.19|LiAlSi4O10|4.5|-4 z,1 1,1 15,2 s,4 1x
Phlogopite(s)||||||2788.05|KAlMg3Si3O10(OH)2|-36.7554|-10 z,1 1,1 13,3 17,3 1x,6 s
Phosgenite(s)||||||6133.33|Pb2(CO3)Cl2|9.6355|-1 z,1 t,2 d,2 1i
Picromerite(s)||||||2039.09|K2Mg(SO4)2:6H2O|4.4396|1 17,2 13,2 20,6 s
Pirssonite(s)||||||2366.63|Na2Ca(CO3)2:2H2O|-11.323|-2 z,1 a,2 s,2 t,2 1a
Plattnerite(s)||||||9564.13|PbO2|7.9661|-4 z,1 sq,2 s
Plumbogummite(s)||||||4069.89|PbAl3(PO4)2(OH)5:H2O|8.1463|-7 z,1 1i,2 y,3 1,6 s
Pm(OH)3(am)(s)||||||3000||-18.2852|-3 z,1 1k,3 s
Pm(OH)3(s)||||||3000||-17.4852|-3 z,1 1k,3 s
Pm(s)||||||3000||-180.674|-3 z,-0.75 1h,1 1k,1.5 s
Pm2(CO3)3(s)||||||3000||3.5636|-3 z,2 1k,3 t
Pm2O3(s)||||||3000||-48.8|-6 z,2 1k,3 s
PmF3:.5H2O(s)||||||3000||18.1|0.5 s,1 1k,3 n
PmPO4:10H2O(s)||||||3000||12.1782|-1 z,1 y,1 1k,10 s
Polydymite(s)||||||4744.84|Ni3S4|48.9062|-2 z,1 xc,2 kc,3 1e
Polyhalite(s)||||||2764.52|K2MgCa2(SO4)4:2H2O|14.3124|1 17,2 a,2 s,2 13,4 20
Pr(OH)3(am)(s)||||||3000||-21.0852|-3 z,1 1l,3 s
Pr(OH)3(s)||||||3000||-19.5852|-3 z,1 1l,3 s
Pr(s)||||||6774.4||-183.689|-3 z,-0.75 1h,1 1l,1.5 s
Pr2(CO3)3(s)||||||3000||3.8136|-3 z,2 1l,3 t
Pr2O3(s)||||||3000||-61.4|-6 z,2 1l,3 s
Prehnite(s)||||||2938.68|Ca2Al2Si3O10(OH)2|-31.5613|-10 z,2 1,2 a,3 1x,6 s
PrF3:.5H2O(s)||||||3000||18.7|0.5 s,1 1l,3 n
PrPO4:10H2O(s)||||||3000||12.2782|-1 z,1 y,1 1l,10 s
Pseudowollastonite(s)||||||2898.25|CaSiO3|-13.9997|-2 z,1 a,1 s,1 1x
Pt(s)||||||21460.9||2.1516|-2 z,-0.5 1h,1 s,1 1m
PtS(s)||||||10254.9||-77.4334|-2 1h,1 1m,1 20
PtS2(s)||||||7915.84||-166.547|-3.5 1h,-1 s,1 1m,2 z,2 20
Pu(HPO4)2(am:hyd)(s)||||||3000||30.45|1 vj,2 y
Pu(OH)3(s)||||||3000||-15.8|1 vi,3 s,-3 z
Pu(s)||||||3000||-165.9|1 vi,1.5 s,-3 z,-0.75 1h
Pu2C3(s)||||||3000||-496.77|2 vi,3 t,-3 z,-4.5 1h
Pu2O3(s)||||||3000||-50.63|2 vi,3 s,-6 z
Pu3C2(s)||||||3000||-604.33|3 vi,2 t,2.5 s,-7 z,-4.25 1h
PuAs(s)||||||3000||-166.29|1 vi,1 gi,-2 z,-1.5 1h
PuBr3(s)||||||3000||-21.59|1 vi,3 9
PuC0.84(s)||||||3000||-211.04|1 vi,0.84 t,0.66 s,-2.16 z,-1.59 1h
PuCl3(s)||||||3000||-14.16|1 vi,3 d
PuCl3:6H2O(s)||||||3000||-5.28|1 vi,3 d,6 s
PuCl4(s)||||||3000||-21.63|1 vj,4 d
PuF3(s)||||||3000||16.44|1 vi,3 n
PuF4(s)||||||3000||26.74|1 vj,4 n
PuF6(s)||||||3000||-43.33|1 vc,6 n,4 z,-2 s
PuI3(s)||||||3000||-27.18|1 vi,3 11
PuN(s)||||||3000||-58.15|1 vi,1 pj,-3 z
PuO1.61(bcc)(s)||||||3000||-18.18|0.78 vi,0.22 vj,1.61 s,-3.22 z
PuO2(hyd:aged)(s)||||||3000||1.99|1 vj,2 s,-4 z
PuO2(NO3)2:6H2O(s)||||||3000||-2.36|1 vc,2 1f,6 s
PuO2(OH)2:H2O(s)||||||3000||-5.5|1 vc,3 s,-2 z
PuO2(s)||||||3000||8.03|1 vj,2 s,-4 z
PuO2CO3(s)||||||3000||3.87|1 vc,1 t,-1 z
PuO2OH(am)(s)||||||3000||-5|1 1n,1 s,-1 z
PuOBr(s)||||||3000||-14.3|1 vi,1 9,1 s,-2 z
PuOCl(s)||||||3000||-11.38|1 vi,1 d,1 s,-2 z
PuOF(s)||||||3000||-1.06|1 vi,1 n,1 s,-2 z
PuOI(s)||||||3000||-15.98|1 vi,1 11,1 s,-2 z
PuP(s)||||||3000||-244.21|1 vi,1 y,-1 z,-2 1h
PuPO4(s:hyd)(s)||||||3000||12.25|1 vi,1 y,-1 z
Pyrite(s)||||||5011.65|FeS2|24.6534|-1 s,0.25 z,0.25 20,1 fm,1.75 kc
Pyrolusite(s)||||||3000|MnO2|17.1675|0.5 18,0.5 nw
Pyromorphite(s)||||||7040.21|Pb5(PO4)3Cl|47.8954|-3 z,1 d,3 y,5 1i
Pyromorphite-OH(s)||||||7140.15|Pb5(OH)(PO4)3|26.2653|-4 z,1 s,3 y,5 1i
Pyrophyllite(s)||||||2846.08|Al2Si4O10(OH)2|0.9295|-6 z,2 1,4 s,4 1x
Quartz(s)||||||2648.29|SiO2|3.9993|1 1x
Ra(NO3)2(s)||||||3000||2.2419|1 1o,2 1f
Ra(s)||||||5000.55||-141.371|-2 z,-0.5 1h,1 s,1 1o
RaCl2:2H2O(s)||||||3000||0.7647|1 1o,2 d,2 s
Rankinite(s)||||||3000.11|Ca3Si2O7|-51.9078|-6 z,2 1x,3 a,3 s
RaSO4(s)||||||3000||10.37|1 1o,1 20
Rb(s)||||||1530.31||-71.1987|-1 z,-0.25 1h,0.5 s,1 1p
Rb2UO4(s)||||||3000||-34.11|2 1p,1 28,2 s,-4 z
Re(s)||||||21016.6||-105.975|-1.75 1h,-0.5 s,1 z,1 1q
Realgar(s)||||||3000|AsS|60.2768|-2 s,0.5 x8,1 4c,1 z
Rh(s)||||||12426.7||-26.0562|-3 z,-0.75 1h,1 1r,1.5 s
Rh2O3(s)||||||8090.83||-12.3608|-6 z,2 1r,3 s
Rhodonite(s)||||||3000|MnSiO3|-10.1699|-2 z,1 s,1 18,1 1x
Ripidolite-14A(s)||||||2952.4|Mg3Fe2Al2Si3O10(OH)8|-59.5946|-16 z,2 1,2 fm,3 17,3 1x,12 s
Ripidolite-7A(s)||||||2873.44|Mg3Fe2Al2Si3O10(OH)8|-62.9679|-16 z,2 1,2 fm,3 17,3 1x,12 s
Ru(OH)3:H2O(am)(s)||||||3000||-1.6364|-3 z,1 x6,4 s
Ru(s)||||||12363.3||-16.6867|-2 z,-0.5 1h,1 s,1 x5
RuBr3(s)||||||5330.55||-3.1505|1 x6,3 9
RuCl3(s)||||||3109.87||-10.8242|1 x6,3 d
RuI3(s)||||||6080.82||12.4588|1 x6,3 11
RuO2(s)||||||6985.24||30.5512|-2 z,0.5 1h,1 s,1 x5
RuO2:2H2O(am)(s)||||||3000||-0.9045|-2 z,1 wg,2 s
RuO4(s)||||||3290.17||0.9636|1 wy
RuSe2(s)||||||3000||113.724|-2 s,1 wg,2 z,2 xs
Rutherfordine(s)||||||3000|UO2CO3|4.16|1 28,1 t,-1 z
S(s)||||||2054.2||45.098|-1 s,0.5 1h,1 z,1 kc
Safflorite(s)||||||7516.7|CoAs2|3.6419|-2 s,-1 z,-0.5 1h,1 4c,1 e,1 gi
Sanbornite(s)||||||3769.75|BaSi2O5|-9.4753|-2 z,1 6,1 s,2 1x
Sanidine_high(s)||||||2553.31|KAlSi3O8|-0.2393|-4 z,1 1,1 13,2 s,3 1x
Saponite-Ca(s)||||||2841.35|Ca0.165Mg3Al0.33Si3.67O10(OH)2|-26.0641|-7.32 z,0.165 a,0.33 1,3 17,3.67 1x,4.66 s
Saponite-Cs(s)||||||3000|Cs0.33Si3.67Al0.33Mg3O10(OH)2|-25.6269|-7.32 z,0.33 1,0.33 g,3 17,3.67 1x,4.66 s
Saponite-H(s)||||||2771.17|H0.33Mg3Al0.33Si3.67O10(OH)2|-25.1062|-6.99 z,0.33 1,3 17,3.67 1x,4.66 s
Saponite-K(s)||||||2801.6|K0.33Mg3Al0.33Si3.67O10(OH)2|-25.7815|-7.32 z,0.33 1,0.33 13,3 17,3.67 1x,4.66 s
Saponite-Mg(s)||||||2864.82|Mg3.165Al0.33Si3.67O10(OH)2|-26.0264|-7.32 z,0.33 1,3.165 17,3.67 1x,4.66 s
Saponite-Na(s)||||||2827.48|Na0.33Mg3Al0.33Si3.67O10(OH)2|-26.12|-7.32 z,0.33 1,0.33 1a,3 17,3.67 1x,4.66 s
Sb(OH)3(s)||||||3000||18.0899|1 z,1 s,1 1u
Sb(s)||||||3000||-41.7973|-0.75 1h,-0.5 s,1 z,1 1u
Sb2O4(s)||||||3000||61.603|-1 s,0.5 1h,2 z,2 1u
Sb2O5(s)||||||3000||68.9211|-1 s,1 1h,2 z,2 1u
Sb4O6(cubic)(s)||||||3000||63.6679|-2 s,4 z,4 1u
Sb4O6(orthorhombic)(s)||||||3000||61.0225|-2 s,4 z,4 1u
SbBr3(s)||||||3000||9.9392|-2 s,1 1u,3 9,4 z
SbCl3(s)||||||3000||10.4068|-2 s,1 1u,3 d,4 z
Sc(OH)3(s)||||||||30.1|1 1v,3 ro
Sc(s)||||||2989.49||-167.27|-3 z,-0.75 1h,1 1v,1.5 s
Scacchite(s)||||||3000|MnCl2|-9.2183|1 18,2 d
Schoepite(s)||||||4874|UO3:2H2O|-4.81|1 28,3 s,-2 z
Scolecite(s)||||||2277.19|CaAl2Si3O10:3H2O|-14.5075|-8 z,1 a,2 1,3 1x,7 s
Se(s)||||||4808.77||-26.1436|-1 s,-1 1h,1 1w,2 z
Se2O5(s)||||||3000||-9.5047|-2 s,1 1w,1 xr,4 z
SeCl4(s)||||||2690.03||-14.4361|-3 s,1 1w,4 d,6 z
SeO3(s)||||||3599.61||-19.2015|-1 s,1 xr,2 z
Sepiolite(s)||||||2268.31|Mg4Si6O15(OH)2:6H2O|-30.4439|-8 z,4 17,6 1x,11 s
Shcherbinaite(s)||||||3371.89|V2O5|1.452|-2 z,1 s,2 29
Si(s)||||||2329.59||-148.906|-1 1h,1 1x
Sillimanite(s)||||||3247.41|Al2SiO5|-14.9388|-6 z,1 1x,2 1,3 s
SiO2(am)(s)||||||2071.87||2.7136|1 1x
SiO2(s)||||||2648.29|SiO2|3.7281|1 1x
Sm(OH)3(am)(s)||||||3000||-18.5852|-3 z,1 1y,3 s
Sm(OH)3(s)||||||3000||-16.4852|-3 z,1 1y,3 s
Sm(s)||||||7525.53||-133.161|-2 z,-0.5 1h,1 s,1 yi
Sm2(CO3)3(s)||||||3000||3.5136|-3 z,2 1y,3 t
Sm2(SO4)3(s)||||||3000||9.8|2 1y,3 20
Sm2O3(s)||||||3000||-42.9|-6 z,2 1y,3 s
Smectite-high-Fe-Mg(s)||||||2906.44|Ca0.025Na0.1K0.2Fe++.5Fe+++.2Mg1.15Al1.25Si3.5H2O12|-16.5642|-8 z,0.025 a,0.1 1a,0.2 l,0.2 13,0.5 fm,1.15 17,1.25 1,3.5 1x,5 s
Smectite-low-Fe-Mg(s)||||||2813.2|Ca0.02Na0.15K0.2Fe++.29Fe+++.16Mg0.9Al1.25Si3.75H2O1|-10.1847|-7 z,0.02 a,0.15 1a,0.16 l,0.2 13,0.29 fm,0.9 17,1.25 1,3.75 1x,4.5 s
SmF3:.5H2O(s)||||||3000||17.5|0.5 s,1 1y,3 n
SmPO4:10H2O(s)||||||3000||12.1782|-1 z,1 y,1 1y,10 s
Sn(OH)2(s)||||||||28.1|1 1z,2 ro
Sn(OH)4(s)||||||||56|1 yx,4 ro
Sn(s)||||||7287.74||-47.8175|-2 z,-0.5 1h,1 s,1 1z
Sn(SO4)2(s)||||||3000||-16.0365|1 yx,2 20
Sn3S4(s)||||||3000||62.067|-4 z,1 yx,2 1z,4 kc
SnBr2(s)||||||5116.99||1.4809|1 1z,2 9
SnBr4(s)||||||3736.16||-11.1272|1 yx,4 9
SnCl2(s)||||||3950.32||-0.2785|1 1z,2 d
SnS(s)||||||||25|1 1z,1 zf
SnSe(s)||||||6179.12||32.9946|1 xs,1 1z
SnSe2(s)||||||3000||66.657|1 yx,2 xs
SnSO4(s)||||||4233.66||23.9733|1 20,1 1z
Spinel(s)||||||3582.62|Al2MgO4|-36.2603|-8 z,1 17,2 1,4 s
Spodumene(s)||||||3188.11|LiAlSi2O6|-6.3126|-4 z,1 1,1 15,2 s,2 1x
Sr(IO3)2(s)||||||||6.48|1 21,2 l2
Sr(NO3)2(s)||||||3000||-1.1493|1 21,2 1f
Sr(NO3)2:4H2O(s)||||||2200.01||-0.6976|1 21,2 1f,4 s
Sr(OH)2(s)||||||3625.48||-27.5229|-2 z,1 21,2 s
Sr(oxinate)2(s)||||||||9.3|1 21,2 2q8
Sr(s)||||||2583.06||-141.782|-2 z,-0.5 1h,1 s,1 21
Sr2SiO4(s)||||||4520.17||-42.8076|-4 z,1 1x,2 s,2 21
Sr3(AsO4)2(s)||||||||17.8|3 21,2 4f
SrBr2(s)||||||4243.32||-13.1128|1 21,2 9
SrBr2:6H2O(s)||||||2386.04||-3.6678|1 21,2 9,6 s
SrBr2:H2O(s)||||||3930.16||-9.6057|1 s,1 21,2 9
SrC2O4(s)||||||||7.25|1 21,1 2q7
SrCl2(s)||||||3052.09||-7.9389|1 21,2 d
SrCl2:2H2O(s)||||||2671.37||-3.3248|1 21,2 d,2 s
SrCl2:6H2O(s)||||||1930.05||-1.5038|1 21,2 d,6 s
SrCl2:H2O(s)||||||3000||-4.7822|1 s,1 21,2 d
SrCO3(s)||||||||9.03|1 21,1 9i
SrCrO4(s)||||||3895.42||4.65|1 f,1 21
SrF2(s)||||||4239.51||8.61|1 21,2 n
SrHPO4(s)||||||3543.7||6.2416|1 y,1 21
SrI2(s)||||||4548.75||-19.2678|1 21,2 11
SrS(s)||||||3699.72||-14.7284|-1 z,1 kc,1 21
SrSeO4(s)||||||4230.01||4.4|1 xr,1 21
SrSiO3(s)||||||3000||-14.8438|-2 z,1 s,1 1x,1 21
SrSO4(s)||||||3971.54|SrSO4|6.6|1 20,1 21
SrUO4(alpha)(s)||||||3000||-19.15|1 21,1 28,2 s,-4 z
SrZrO3(s)||||||5456.87||125.423|-6 z,1 21,1 2f,3 s
Starkeyite(s)||||||2009.92|MgSO4:4H2O|0.9999|1 17,1 20,4 s
Stilbite(s)||||||2142.74|Ca1.019Na0.136K0.006Al2.18Si6.82O18:7.33H2O|0.4379|-8.72 z,0.006 13,0.136 1a,1.019 a,2.18 1,6.82 1x,11.69 s
Stilleite(s)||||||3000|ZnSe|23.9693|1 xs,1 2e
Sylvite(s)||||||1986.76|KCl|-0.8459|1 d,1 13
Syngenite(s)||||||2644.26|K2Ca(SO4)2:H2O|7.6001|1 a,1 s,2 13,2 20
Tachyhydrite(s)||||||2539.93|Mg2CaCl6:12H2O|-17.1439|1 a,2 17,6 d,12 s
Talc(s)||||||2783.6|Mg3Si4O10(OH)2|-21.1383|-6 z,3 17,4 s,4 1x
Tarapacaite(s)||||||2796.92|K2CrO4|-0.2267|1 f,2 13
Tb(OH)3(am)(s)||||||3000||-18.7852|-3 z,1 22,3 s
Tb(OH)3(s)||||||3000||-15.6852|-3 z,1 22,3 s
Tb(s)||||||8238.74||-181.417|-3 z,-0.75 1h,1 22,1.5 s
Tb2(CO3)3(s)||||||3000||3.2136|-3 z,2 22,3 t
Tb2O3(s)||||||3000||-47.1|-6 z,2 22,3 s
TbF3:.5H2O(s)||||||3000||16.7|0.5 s,1 22,3 n
TbPO4:10H2O(s)||||||3000||11.9782|-1 z,1 y,1 22,10 s
Tc(s)||||||3000||-95.91|1 23,1 z,-0.5 s,-1.75 1h
Tc2O7(s)||||||3000||-15.31|2 23,2 z,-1 s
Tc2O7.H2O(s)||||||3000||-14.11|2 23,2 z
TcO2(s)||||||3000||8.39|1 10b,1 s,-2 z
TcO2.1.6H2O(s)||||||3000||4.4|1 10b,2.6 s,-2 z
Tephroite(s)||||||3000|Mn2SiO4|-23.9577|-4 z,1 1x,2 s,2 18
Th(C2O4)2(s)||||||||22|1 24,2 2q7
Th(NO3)4:5H2O(s)||||||2799.99||-1.691|1 24,4 1f,5 s
Th(OH)4(s)||||||||44.9|1 24,4 ro
Th(s)||||||11701.4||-209.515|-4 z,-1 1h,1 24,2 s
Th(SO4)2(s)||||||4225.17||20.3885|1 24,2 20
Th.75PO4(s)||||||3000||15.6782|-1 z,0.75 24,1 y
Th2S3(s)||||||7870.13||-95.053|-5 z,-0.5 1h,1 s,2 24,3 kc
Th2Se3(s)||||||8316.01||-58.9896|-2 z,-0.5 1h,1 s,2 24,3 xs
Th7S12(s)||||||8100.39||-203.458|-16 z,-1 1h,2 s,7 24,12 kc
ThBr4(s)||||||5670.2||-33.9924|1 24,4 9
ThCl4(s)||||||4589.92||-23.7611|1 24,4 d
Thenardite(s)||||||2663.47|Na2SO4|0.3091|1 20,2 1a
Thermonatrite(s)||||||2257.9|Na2CO3:H2O|-10.9623|-1 z,1 s,1 t,2 1a
ThF4(s)||||||6319.9||30.0826|1 24,4 n
ThF4:2.5H2O(s)||||||3000||31.9447|1 24,2.5 s,4 n
ThI4(s)||||||5998.83||-45.1117|1 24,4 11
ThS(s)||||||3000||-95.9515|-3 z,-0.5 1h,1 s,1 kc,1 24
ThS2(s)||||||7300.22||-10.6993|-2 z,1 24,2 kc
Ti(s)||||||4503.81||-149.298|-2 s,-1 1h,1 25
TiB2(s)||||||3000||-312.419|-5 s,-2.5 1h,1 25,2 5
TiBr3(s)||||||3000||-47.719|-3.5 s,-0.25 1h,1 25,3 9,3 z
TiBr4(s)||||||3000||-32.9379|-4 s,1 25,4 9,4 z
TiC(s)||||||3000||-181.814|-3 s,-2 1h,1 z,1 t,1 25
TiCl2(s)||||||3000||-70.9386|-3 s,-0.5 1h,1 25,2 d,2 z
TiCl3(s)||||||3000||-39.3099|-3.5 s,-0.25 1h,1 25,3 d,3 z
Tiemannite(s)||||||8239.51|HgSe|58.2188|1 w,1 xs
TiF4(am)(s)||||||3000||12.4409|-4 s,1 25,4 n,4 z
TiI4(s)||||||3000||-34.5968|-4 s,1 25,4 z,4 11
TiN(s)||||||3000||-35.2344|-3.5 s,-0.25 1h,1 pj,1 25
TiO(OH)2(s)||||||||29|1 10x,2 ro
Titanite(s)||||||3522.74|CaTiSiO5|-0.4349|-2 z,-1 s,1 a,1 1x,1 25
Tl(OH)3(s)||||||||45.2|3 ro,1 11l
Tl(oxinate)3(s)||||||||37|1 11l,3 2q8
Tl(s)||||||11875.8||-27.1743|-1 z,-0.25 1h,0.5 s,1 26
Tl2CrO4(s)||||||||12.01|2 26,1 f
Tl2S(s)||||||||20.3|2 26,1 zf
TlBr(s)||||||||5.47|1 9,1 26
TlBrO3(s)||||||||4.1|1 26,1 63
TlCl(s)||||||||3.73|1 26,1 d
TlI(s)||||||||7.19|1 11,1 26
TlIO3(s)||||||||5.51|1 26,1 l2
TlSCN(s)||||||||3.77|1 26,1 xo
TlTcO4(s)||||||3000||5.32|1 26,1 23
Tm(OH)3(am)(s)||||||3000||-17.2852|-3 z,1 27,3 s
Tm(OH)3(s)||||||3000||-14.9852|-3 z,1 27,3 s
Tm(s)||||||9319.99||-181.71|-3 z,-0.75 1h,1 27,1.5 s
Tm2(CO3)3(s)||||||3000||2.4136|-3 z,2 27,3 t
Tm2O3(s)||||||3000||-44.7|-6 z,2 27,3 s
TmF3:.5H2O(s)||||||3000||16.2|0.5 s,1 27,3 n
TmPO4:10H2O(s)||||||3000||11.8782|-1 z,1 y,1 27,10 s
Tobermorite-11A(s)||||||2580.02|Ca5Si6H11O22.5|-65.6121|-10 z,5 a,6 1x,10.5 s
Tobermorite-14A(s)||||||3000|Ca5Si6H21O27.5|-63.8445|-10 z,5 a,6 1x,15.5 s
Tobermorite-9A(s)||||||3000|Ca5Si6H6O20|-69.0798|-10 z,5 a,6 1x,8 s
Tremolite(s)||||||2976.57|Ca2Mg5Si8O22(OH)2|-61.2367|-14 z,2 a,5 17,8 s,8 1x
Trevorite(s)||||||3000|NiFe2O4|-9.7876|-8 z,1 1e,2 l,4 s
Tridymite(s)||||||3000|SiO2|3.8278|1 1x
Trona-K(s)||||||3000|K2NaH(CO3)2:2H2O|-11.5891|-1 z,1 1a,2 s,2 t,2 13
Tsumebite(s)||||||3000|Pb2Cu(PO4)(OH)3:3H2O|-2.5318|-4 z,1 h,1 y,2 1i,6 s
U(HPO4)2:4H2O(s)||||||3000||30.49|1 148,2 y,4 s
U(OH)2SO4(s)||||||3000||3.17|1 148,1 20,2 s,-2 z
U(s)||||||3000||-212.72|1 28,1 s,-2 z,-1.5 1h
U(SO3)2(s)||||||3000||36.44|1 148,2 yz
U(SO4)2(s)||||||3000||11.68|1 148,2 20
U(SO4)2:4H2O(s)||||||3000||11.72|1 148,2 20,4 s
U(SO4)2:8H2O(s)||||||3000||12.77|1 148,2 20,8 s
U2C3(s)||||||3000||-455.11|2 147,3 t,-3 z,-4.5 1h
U2F9(s)||||||3000||45.85|1 148,1 142,9 n,4 z,-2 s
U2O2Cl5(s)||||||3000||-19.21|1 148,1 142,5 d
U2O3F6(s)||||||3000||2.74|2 28,6 n,2 z,-1 s
U2S3(s)||||||3000||-6.38|2 147,3 kc,-3 z
U2Se3(s)||||||3000||-243.54|2 147,3 1w,-4.5 1h
U3As4(s)||||||3000||-487.47|3 147,4 gi,-5 z,-1.5 s,-5.25 1h
U3O5F8(s)||||||3000||3.05|3 28,8 n,2 z,-1 s
U3O8(s)||||||3000||3.61|2 142,1 28,2 s,-4 z
U3P4(s)||||||3000||-832.13|3 147,4 y,-1 z,-1.5 s,-7.25 1h
U3S5(s)||||||3000||0.61|2 147,1 148,5 kc,-5 z
U3Se4(s)||||||3000||-369.28|3 147,4 1w,0.5 s,-1 z,-6.25 1h
U3Se5(s)||||||3000||-369.1|3 147,5 1w,1 z,-0.5 s,-7.25 1h
U4F17(s)||||||3000||105.43|1 142,3 148,17 n,4 z,-2 s
U5O12Cl(s)||||||3000||18.81|5 142,1 d,2 s,-4 z
UAs(s)||||||3000||-148.94|1 147,1 gi,-2 z,-1.5 1h
UAs2(s)||||||3000||-189.02|1 147,2 gi,-1 z,-1.5 s,-2.25 1h
UBr2Cl(s)||||||3000||-17.69|1 147,2 9,1 d
UBr2Cl2(s)||||||3000||-26.12|1 148,2 9,2 d
UBr3(s)||||||3000||-20.12|1 147,3 9
UBr3Cl(s)||||||3000||-29|1 148,1 d,3 9
UBr4(s)||||||3000||-31.15|1 148,4 9
UBr5(s)||||||3000||-41.47|1 142,5 9,4 z,-2 s
UBrCl2(s)||||||3000||-14.44|1 147,1 9,2 d
UBrCl3(s)||||||3000||-23.45|1 148,1 9,3 d
UC(s)||||||3000||-194.75|1 147,1 t,0.5 s,-2 z,-1.75 1h
UC1.94(alpha)(s)||||||3000||-257.04|1 147,1.94 t,-1.06 z,-0.44 s,-2.69 1h
UCl2F2(s)||||||3000||3.61|1 148,2 d,2 n
UCl2I2(s)||||||3000||-30.2|1 148,2 d,2 11
UCl3(s)||||||3000||-12.97|1 147,3 d
UCl3F(s)||||||3000||-10.24|1 148,3 d,1 n
UCl3I(s)||||||3000||-25.47|1 148,3 d,1 11
UCl4(s)||||||3000||-21.93|1 148,4 d
UCl5(s)||||||3000||-37.27|1 142,5 d,4 z,-2 s
UCl6(s)||||||3000||-57.53|1 28,6 d,4 z,-2 s
UClF3(s)||||||3000||17.64|1 148,1 d,3 n
UClI3(s)||||||3000||-35.12|1 148,1 d,3 11
UF3(s)||||||3000||19.53|1 147,3 n
UF4(s)||||||6698||29.36|1 148,4 n
UF4:2.5H2O(s)||||||3000||33.55|1 148,4 n,2.5 s
UF5(alpha)(s)||||||3000||13.02|1 142,5 n,4 z,-2 s
UF5(beta)(s)||||||3000||13.36|1 142,5 n,4 z,-2 s
UF6(s)||||||3000||-17.2|1 28,6 n,4 z,-2 s
UH3(beta)(s)||||||3000||-199.7|1 147,3 s,-3 z,-1.5 1h
UI3(s)||||||3000||-28.91|1 147,3 11
UI4(s)||||||3000||-39.17|1 148,4 11
Umangite(s)||||||6601.48|Cu3Se2|93.8412|1 h,2 bp,2 xs
UN(s)||||||3000||-41.71|1 147,1 pj,-3 z
UN1.59(alpha)(s)||||||3000||-38.39|1 142,1.59 pj,-1 z,-1.885 s,-0.0575 1h
UN1.73(alpha)(s)||||||3000||-27.3|1 142,1.73 pj,0.0475 1h,-1 z,-2.095 s
UO2(AsO3)2(s)||||||3000||-6.97|1 28,2 q,-2 s
UO2(IO3)2(s)||||||3000||7.88|1 28,2 l2
UO2(NO3)2(s)||||||3000||-11.92|1 28,2 1f
UO2(NO3)2:2H2O(s)||||||3000||-4.89|1 28,2 1f,2 s
UO2(NO3)2:3H2O(s)||||||3000||-3.66|1 28,2 1f,3 s
UO2(NO3)2:6H2O(s)||||||2807||-2.24|1 28,2 1f,6 s
UO2(NO3)2:H2O(s)||||||3000||-8.46|1 28,2 1f,1 s
UO2(OH)2(s)||||||5926||22|1 28,2 ro
(UO2)2As2O7(s)||||||3000||-7.73|2 28,2 q,-1 s,-2 z
(UO2)2Cl3(s)||||||3000||-12.69|1 28,1 142,3 d
(UO2)2P2O7(s)||||||3000||12.27|2 28,2 y,-1 s
(UO2)2[Fe(CN)6](s)||||||||13.2|2 28,1 ej
(UO2)3(AsO4)2(s)||||||3000||-9.33|3 28,2 q,-4 z
(UO2)3(PO4)2(s)||||||3000||11.62|3 28,2 y,-2 z
(UO2)3(PO4)2:4H2O(s)||||||3000||24.66|3 28,2 y,4 s,-2 z
(UO2)3(PO4)2:6H2O(s)||||||3000||25.5|3 28,2 y,6 s,-2 z
UO2.25(beta)(s)||||||3000||4.77|0.5 148,0.5 142,1.25 s,-2.5 z
UO2.25(s)||||||3000||4.78|0.5 148,0.5 142,1.25 s,-2.5 z
UO2.3333(beta)(s)||||||3000||4.58|0.3334 148,0.6666 142,1.0001 s,-2.0002 z
UO2.6667(s)||||||3000||1.2|0.6666 142,0.3334 28,0.6667 s,-1.3334 z
UO2Br2(s)||||||3000||-16.44|1 28,2 9
UO2Br2:3H2O(s)||||||3000||-9.32|1 28,2 9,3 s
UO2Br2:H2O(s)||||||3000||-12.04|1 28,2 9,1 s
UO2BrOH:2H2O(s)||||||3000||-4.15|1 28,1 9,3 s,-1 z
UO2Cl(s)||||||3000||0.53|1 142,1 d
UO2Cl2(s)||||||3000||-12.11|1 28,2 d
UO2Cl2:3H2O(s)||||||3000||-5.57|1 28,2 d,3 s
UO2Cl2:H2O(s)||||||3000||-8.26|1 28,2 d,1 s
UO2ClOH:2H2O(s)||||||3000||-2.27|1 28,1 d,3 s,-1 z
UO2F2(s)||||||3000||7.31|1 28,2 n
UO2F2:3H2O(s)||||||3000||7.47|1 28,2 n,3 s
UO2FOH:2H2O(s)||||||3000||2.72|1 28,1 n,3 s,-1 z
UO2FOH:H2O(s)||||||3000||2.34|1 28,1 n,2 s,-1 z
UO2HPO4:4H2O(s)||||||3000||11.85|1 28,1 y,4 s
UO2SO3(s)||||||3000||15.83|1 28,1 yz
UO2SO4(s)||||||3000||-1.89|1 28,1 20
UO2SO4:2.5H2O(s)||||||3000||1.59|1 28,1 20,2.5 s
UO2SO4:3.5H2O(s)||||||3000||1.59|1 28,1 20,3.5 s
UO2SO4:3H2O(s)||||||3878||1.5|1 28,1 20,3 s
UO3(alpha)(s)||||||3000||-8.63|1 28,1 s,-2 z
UO3(beta)(s)||||||8300||-8.3|1 28,1 s,-2 z
UO3(gamma)(s)||||||3000||-7.7|1 28,1 s,-2 z
UOBr2(s)||||||3000||-7.89|1 148,2 9,1 s,-2 z
UOBr3(s)||||||3000||-23.46|1 142,3 9,2 z,-1 s
UOCl(s)||||||3000||-10.37|1 147,1 d,1 s,-2 z
UOCl2(s)||||||3000||-5.42|1 148,2 d,1 s,-2 z
UOCl3(s)||||||3000||-12.61|1 142,3 d,2 z,-1 s
UOF2(s)||||||3000||18.23|1 148,2 n,1 s,-2 z
UOF2:H2O(s)||||||3000||18.8|1 148,2 n,2 s,-2 z
UOF4(s)||||||3000||-4.42|1 28,4 n,2 z,-1 s
UOFOH(s)||||||3000||8.98|1 148,1 n,2 s,-3 z
UOFOH:0.5H2O(s)||||||3000||9.44|1 148,1 n,2.5 s,-3 z
UP(s)||||||3000||-234.63|1 147,1 y,-1 z,-2 1h
UP2(s)||||||3000||-362.88|1 147,2 y,1 z,-1.5 s,-3.25 1h
UP2O7(s)||||||3000||30.58|1 148,2 y,-1 s
UPO5(s)||||||3000||18.37|1 142,1 y,1 z,-1 s
Uraninite(s)||||||3000|UO2|4.85|1 148,2 s,-4 z
US(s)||||||3000||-46.59|1 147,1 kc,0.5 s,-2 z,-0.25 1h
US1.90(s)||||||3000||2.37|0.2 147,0.8 148,1.9 kc,-1.9 z
US2(s)||||||3000||2.43|1 148,2 kc,-2 z
US3(s)||||||3000||16.77|1 28,3 kc,1 z,-2 s
USe(s)||||||3000||-124.1|1 147,1 1w,0.5 s,-1 z,-1.75 1h
USe2(alpha)(s)||||||3000||-122.46|1 147,2 1w,1 z,-0.5 s,-2.75 1h
USe2(beta)(s)||||||3000||-122.3|1 147,2 1w,1 z,-0.5 s,-2.75 1h
USe3(s)||||||3000||-142.76|1 147,3 1w,3 z,-1.5 s,-3.75 1h
V(s)||||||6100.78||-106.944|-3 z,-0.75 1h,1 14v,1.5 s
V2O4(s)||||||4339.02||-8.5719|-4 z,2 s,2 14s
V3O5(s)||||||4750.49||-13.4313|-8 z,1 14s,2 14v,4 s
V4O7(s)||||||3000||-18.7946|-10 z,2 14v,2 14s,5 s
Vaesite(s)||||||4434.49|NiS2|26.7622|-1 s,0.25 z,0.25 20,1 1e,1.75 kc
(VO)3(PO4)2(s)||||||3000||-48.7864|-2 z,2 y,3 14s
W(s)||||||19261.4||-122.957|-1.5 1h,-1 s,1 2a,2 z
Wairakite(s)||||||2324.64|CaAl2Si4O10(OH)4|-16.7069|-8 z,1 a,2 1,4 1x,6 s
Wilkmanite(s)||||||6879.86|Ni3Se4|152.879|-1 s,0.5 1h,2 z,3 1e,4 xs
Wollastonite(s)||||||2909.13|CaSiO3|-13.7605|-2 z,1 a,1 s,1 1x
Xonotlite(s)||||||2699.99|Ca6Si6O17(OH)2|-91.8267|-12 z,6 a,6 1x,7 s
Y(OH)3(s)||||||||22.8|1 2d,3 ro
Y(s)||||||5912.08||-184.569|-3 z,-0.75 1h,1 2d,1.5 s
Y2(C2O4)3(s)||||||||28.3|2 2d,3 2q7
Yb(OH)3(am)(s)||||||3000||-18.9852|-3 z,1 2c,3 s
Yb(OH)3(s)||||||3000||-14.6852|-3 z,1 2c,3 s
Yb(s)||||||6968.99||-137.193|-2 z,-0.5 1h,1 s,1 15r
Yb2(CO3)3(s)||||||3000||2.3136|-3 z,2 2c,3 t
Yb2O3(s)||||||3000||-47.8|-6 z,2 2c,3 s
YbF3:.5H2O(s)||||||3000||16|0.5 s,1 2c,3 n
YbPO4:10H2O(s)||||||3000||11.7782|-1 z,1 y,1 2c,10 s
Zircon(s)||||||3000|ZrSiO4|9.3754|-4 z,2 s,1 1x,1 2f
Zirconolite(s)||||||3000|CaZrTi2O7|3.8073|-6 z,-1 s,1 a,1 2f,2 25
Zn(BO2)2(s)||||||3000||-8.313|-2 z,-2 s,1 2e,2 5
Zn(ClO4)2:6H2O(s)||||||3000||-5.6474|1 2e,2 8z,6 s
Zn(CN)2(s)||||||||22.6|1 2e,2 91
Zn(IO3)2(s)||||||3000||5.3193|1 2e,2 l2
Zn(NO3)2:6H2O(s)||||||3000||-3.4102|1 2e,2 1f,6 s
Zn(OH)2(s)(amorphe évolué)||||||||15.95|1 2e,2 ro
Zn(OH)2(s)(amorphe)||||||||15.68|1 2e,2 ro
Zn(OH)2(s)(crist.évolué)||||||||16.92|1 2e,2 ro
Zn(oxinate)2(s)||||||||24.3|1 2e,2 2q8
Zn(s)||||||7137.09||-68.8035|-2 z,-0.5 1h,1 s,1 2e
Zn2(OH)3Cl(s)||||||3000||-15.2921|-3 z,1 d,2 2e,3 s
Zn2SiO4(s)||||||3000||-13.8695|-4 z,1 1x,2 s,2 2e
Zn2SO4(OH)2(s)||||||3000||-7.5816|-2 z,1 20,2 s,2 2e
Zn2TiO4(s)||||||3000||-12.3273|-4 z,1 25,2 2e
Zn2[Fe(CN)6](s)||||||||15.4|2 2e,1 ej
Zn3(AsO4)2(s)||||||4278.05||27.8|3 2e,2 4f
Zn3(PO4)2(s)||||||||32|3 2e,2 tn
Zn3O(SO4)2(s)||||||3000||-19.1188|-2 z,1 s,2 20,3 2e
Zn5(NO3)2(OH)8(s)||||||3000||-42.6674|-8 z,2 1f,5 2e,8 s
ZnBr2(s)||||||3000||-7.5787|1 2e,2 9
ZnBr2:2H2O(s)||||||3000||-5.2999|1 2e,2 9,2 s
ZnC2O4(s)||||||||8.89|1 2e,1 2q7
ZnCl2(NH3)2(s)||||||3000||6.9956|1 2e,2 d,2 pj
ZnCl2(NH3)4(s)||||||3000||6.6955|1 2e,2 d,4 pj
ZnCl2(NH3)6(s)||||||3000||4.7311|1 2e,2 d,6 pj
ZnCl2(s)||||||3000||-7.088|1 2e,2 d
ZnCO3(s)||||||4434.98|ZnCO3|10.78|1 2e,1 9i
ZnCO3:H2O(s)||||||3000||-0.1398|-1 z,1 s,1 t,1 2e
ZnCr2O4(s)||||||5300.47||-11.8387|-8 z,1 2e,2 ac,4 s
ZnF2(s)||||||4951.48||0.4418|1 2e,2 n
ZnI2(s)||||||3000||-7.3885|1 2e,2 11
ZnS(s)(blende)||||||4089.63|ZnS|23.8|1 2e,1 zf
ZnS(s)(wurtzite)||||||4086.89|ZnS|24.3|1 2e,1 zf
ZnSeO3:H2O(s)||||||3000||6.7408|1 s,1 1w,1 2e
ZnSO4(s)||||||3000||-3.5452|1 20,1 2e
ZnSO4:6H2O(s)||||||3000||1.6846|1 20,1 2e,6 s
ZnSO4:7H2O(s)||||||3000||1.8683|1 20,1 2e,7 s
ZnSO4:H2O(s)||||||3000||0.5383|1 s,1 20,1 2e
Zoisite(s)||||||3343.32|Ca2Al3(SiO4)3OH|-41.2478|-13 z,2 a,3 1,3 1x,7 s
Zr(s)||||||6508.56||-183.691|-4 z,-1 1h,2 s,1 2f
ZrB2(s)||||||3000||-109.272|-3 z,-2 s,-0.5 1h,1 5,1 5c,1 2f
ZrC(s)||||||3000||-212.896|-3 z,-2 1h,1 s,1 t,1 2f
ZrCl(s)||||||3000||-136.75|-3 z,-0.75 1h,1 d,1 2f,1.5 s
ZrCl2(s)||||||3000||-102.126|-2 z,-0.5 1h,1 s,1 2f,2 d
ZrCl3(s)||||||3000||-68.2547|-1 z,-0.25 1h,0.5 s,1 2f,3 d
ZrCl4(s)||||||3000||-33.7878|1 2f,4 d
ZrF4(beta)(s)||||||3000||21.951|1 2f,4 n
ZrH2(s)||||||3000||-204.128|-4 z,-1.5 1h,1 2f,3 s
ZrN(s)||||||3000||-64.9325|-4 z,-0.25 1h,0.5 s,1 pj,1 2f`,
    organique: `1-Butanamine(aq)||amid_amin|||||C4H9NH2|-440.2769|-6 1h,4 z,4 t,1 pj
1-Butanol(aq)||alcool|||||C4H9OH|6.5001|-1 s,2 2gk
1-Butene(aq)||alc|||||C4H8|13.6266|2 2gm
1-Butyne(aq)||alc|||||C4H6|-3.6025|-0.5 1h,1 s,2 2go
1-Heptanamine(aq)||amid_amin|||||C7H15NH2|15.4646|-2.5 pj,3.5 2gh
1-Heptanol(aq)||alcool|||||C7H15OH|17.7089|-2.5 s,3.5 2gk
1-Heptene(aq)||alc|||||C7H14|30.5114|3.5 2gm
1-Heptyne(aq)||alc|||||C7H12|-15.9625|-1.25 1h,2.5 s,3.5 2go
1-Hexanamine(aq)||amid_amin|||||C6H13NH2|12.3189|-2 pj,3 2gh
1-Hexanol(aq)||alcool|||||C6H13OH|14.9866|-2 s,3 2gk
1-Hexene(aq)||alc|||||C6H12|24.9076|3 2gm
1-Hexyne(aq)||alc|||||C6H10|-11.7863|-1 1h,2 s,3 2go
1-Octanamine(aq)||amid_amin|||||C8H17NH2|18.6103|-3 pj,4 2gh
1-Octanol(aq)||alcool|||||C8H12OH|19.7862|-3 s,4 2gk
1-Octene(aq)||alc|||||C8H16|35.976|4 2gm
1-Octyne(aq)||alc|||||C8H14|-20.0068|-1.5 1h,3 s,4 2go
1-Pentanamine(aq)||amid_amin|||||C5H11NH2|9.1805|-1.5 pj,2.5 2gh
1-Pentanol(aq)||alcool|||||C5H11OH|11.1245|-1.5 s,2.5 2gk
1-Pentene(aq)||alc|||||C5H10|19.1718|2.5 2gm
1-Pentyne(aq)||alc|||||C5H8|-7.6468|-0.75 1h,1.5 s,2.5 2go
1-Propanamine(aq)||amid_amin|||||C3H7NH2|4.1279|-0.5 pj,1.5 2gh
1-Propanol(aq)||alcool|||||C3H7OH|3.8548|-0.5 s,1.5 2gk
1-Propene(aq)||alc|||||C3H6|8.2573|1.5 2gm
1-Propyne(aq)||alc|||||C3H4|0.4564|-0.25 1h,0.5 s,1.5 2go
2,2' dipyridine||benzene|||||C5H4N-C5H4N||-7 s,12 z,-14.5 1h,10 t,2 1f
2-3Dimethylphenol(aq)||alcool|||||C8H10O(aq)|39.2662|-1 s,0.5 1h,1 2gi,1 2ra
2-4Dimethylphenol(aq)||alcool|||||C8H10O(aq)|40.788|-1 s,0.5 1h,1 2gi,1 2ra
2-5Dimethylphenol(aq)||alcool|||||C8H10O(aq)|39.9039|-1 s,0.5 1h,1 2gi,1 2ra
2-6Dimethylphenol(aq)||alcool|||||C8H10O|39.2428|-1 s,0.5 1h,1 2gi,1 2ra
2-Butanone(aq)||aldehyd_cetone|||||C4H8O|-33.5622|-0.5 1h,4 27o
2-Heptanone(aq)||aldehyd_cetone|||||C7H14O|-136.426|-2 1h,7 27o
2-Hexanone(aq)||aldehyd_cetone|||||C6H12O|-102.248|-1.5 1h,6 27o
2-Hydroxybutanoate[-]||acide|-1||4||C4H7O3-|-3.8116|-1 z,1 27p
2-Hydroxydecanoate[-]||acide|-1||4||C10H19O3-|-3.738|-1 z,1 27q
2-Hydroxyheptanoate[-]||acide|-1||4||C7H13O3-|-3.738|-1 z,1 27r
2-Hydroxyhexanoate[-]||acide|-1||4||C6H11O3-|-3.739|-1 z,1 27s
2-Hydroxynonanoate[-]||acide|-1||4||C9H17O3-|-3.738|-1 z,1 27t
2-Hydroxyoctanoate[-]||acide|-1||4||C8H15O3-|-3.738|-1 z,1 27u
2-Hydroxypentanoate[-]||acide|-1||4||C5H9O3-|-3.5918|-1 z,1 27v
2-Octanone(aq)||aldehyd_cetone|||||C8H16O|-170.604|-2.5 1h,8 27o
2-Pentanone(aq)||aldehyd_cetone|||||C5H10O|-68.3778|-1 1h,5 27o
3-4Dimethylphenol(aq)||alcool|||||C8H10O(aq)|40.1891|-1 s,0.5 1h,1 2gi,1 2ra
3-5Dimethylphenol(aq)||alcool|||||C8H10O(aq)|40.332|-1 s,0.5 1h,1 2gi,1 2ra
Acetone(aq)||aldehyd_cetone|||||CH3COCH3|-291.855|-4 1h,3 z,3 t
Acide 2-hydroxybutanoïque(aq)||acide|||||C4H8O3|26.7672|0.5 1h,1 282
Acide 2-hydroxydécanoïque(aq)||acide|||||C10H20O3|-274.261|-3.5 1h,5 28z
Acide 2-hydroxyheptanoïque(aq)||acide|||||C7H14O3|-161.238|-2 1h,3.5 28z
Acide 2-hydroxyhexanoïque(aq)||acide|||||C6H12O3|-123.556|-1.5 1h,3 28z
Acide 2-hydroxynonanoïque(aq)||acide|||||C9H18O3|-236.587|-3 1h,4.5 28z
Acide 2-hydroxyoctanoïque(aq)||acide|||||C8H16O3|-198.92|-2.5 1h,4 28z
Acide 2-hydroxypentanoïque(aq)||acide|||||C5H10O3|26.7086|0.5 1h,1 28o
Acide a-aminobutyrique(aq)||aminoacide|||||C4H9NO2|-107.277|-1.5 1h,-1 pj,1 s,2 2je
Acide adipique(aq)|Acide hexanedioïque|acide|||||HOOC(CH2)4COOH|-41.6196|-1 s,-0.5 1h,3 28z
Acide ascorbique|2-(1,2-dihydroxyéthyl)-4,5-dihydroxyfuran-3-one|aldehyd_cetone|||||||-2 s,6 z,-5 1h,6 t
Acide aspartique(aq)|Zwiterrion (HOOC)-(CH2)-(CH)-(NH3+) (COO-)|aminoacide|||||C4H7NO4|-215.208|-2 s,-3 1h,4 z,4 t,1 pj
Acide azélaïque(aq)|Acide nonanedioïque|acide|||||HOOC(CH2)7COOH|-156.849|-2 1h,-1 s,4.5 28z
Acide benzoïque(aq)||acide|||||C6H5COOH|-37.2046|-4 s,-0.5 1h,3.5 28z
Acide butanoïque(aq)||acide|||||C3H7COOH|-358.945|-5 1h,4 z,4 t
Acide chloroéthanoïque(aq)||acide|||||ClCH2COOH|-141.992|-1.5 1h,-1 s,3 z,2 t,1 d
Acide citrique(aq)||acide|||||(HOOCCH2)2C(OH)COOH|-533.38|6 z,6 t,-4.5 1h,-2 s
Acide dichloroéthanoïque(aq)||acide|||||Cl2CHCOOH|-141.992|-1 1h,-2 s,4 z,2 t,2 d
Acide dodécanoïque(aq)|Acide laurique|acide|||||CH3(CH2)10COOH|-376.216|-5 1h,6 28z
Acide décanoïque(aq)||acide|||||CH3(CH2)8COOH|-300.86|-4 1h,5 28z
Acide fumarique|Acide E-butènedioïque|acide|||||||-2 s,4 z,-3 1h,4 t
Acide glutamique(aq)||aminoacide|||||C5H9NO4|-51.5156|-1.5 pj,-0.75 1h,0.5 s,2.5 2je
Acide glutarique(aq)|Acide pentanedioïque|acide|||||HOOC(CH2)3COOH|-712.4759|-1 s,-5 1h,5 z,5 t
Acide glycolique(aq)|Acide hydroxyéthanoïque|acide|||||HOCH2COOH|-117.351|-1.5 1h,2 z,2 t
Acide heptanoïque(aq)|Acide oenanthique|acide|||||CH3(CH2)5COOH|-187.903|-2.5 1h,3.5 28z
Acide hexanoïque(aq)|Acide caproïque|acide|||||CH3(CH2)4COOH|-150.316|-2 1h,3 28z
Acide lactique(aq)||acide|||||C3H6O3|-223.5|3 z,3 t,-3 1h
Acide m-toluique(aq)|Acide 3-méthylbenzoïque|acide|||||3-(CH3)C6H4COOH|-72.0422|-4 s,-1 1h,4 28z
Acide malonique(aq)|Acide propanedioïque|acide|||||HOOCCH2COOH|-144.143|-1 s,-2 1h,3 z,3 t
Acide maléique|Acide Z-butènedioïque|acide|||||||-2 s,4 z,-3 1h,4 t
Acide méthanoïque(aq)||acide|||||HCOOH|-39.0524|1 z,1 t,-0.5 1h
Acide méthyl-4-benzoïque(aq)||benzene|||||C8H8O2|-71.6904|-4 s,-1 1h,4 28z
Acide nonanoïque(aq)|Acide pélargonique|acide|||||CH3(CH2)7COOH|-263.178|-3.5 1h,4.5 28z
Acide o-toluique(aq)|Acide 2-méthylbenzoïque|acide|||||2-(CH3)C6H4COOH|-74.3805|-4 s,-1 1h,4 28z
Acide octanoïque(aq)|Acide caprylique|acide|||||CH3(CH2)6COOH|-225.364|-3 1h,4 28z
Acide oxalique(aq)|Acide éthanedioïque|acide|||||HOOCCOOH|-41.9377|-1 s,2 z,2 t,-0.5 1h
Acide pentanoïque(aq)||acide|||||C4H9COOH|-467.564|-6.5 1h,5 z,5 t
Acide phtalique(aq)|Acide benzéne-1,2-dioïque|acide|||||C6H4(COOH)2|8.358|1 2q2,2 z
Acide pimélique(aq)|Acide heptanedioïque|acide|||||HOOC(CH2)5COOH|-78.0991|-1 s,-1 1h,3.5 28z
Acide propanoïque(aq)||acide|||||C2H5COOH|-250.128|-3.5 1h,3 z,3 t
Acide salicylique|Acide 2-hydroxybenzoïque|acide|||||C6H4(OH)(COOH)||-4 s,7 z,-7 1h,7 t
Acide subérique(aq)|Acide octanedioïque|acide|||||HOOC(CH2)6COOH|-117.129|-1.5 1h,-1 s,4 28z
Acide succinique(aq)|Acide butanedioïque|acide|||||HOOC(CH2)2COOH|-249.574|-1 s,-3.5 1h,4 z,4 t
Acide sébacique(aq)|Acide décanedioïque|acide|||||HOOC(CH2)8COOH|-194.802|-2.5 1h,-1 s,5 28z
Acide tartrique|Acide 2,3dihydroxybutan1,4dioïque|acide|||||HO2C-CHOH-CHOH-CO2H||-1 s,4 z,-2.5 1h,4 t
Acide trichloroéthanoïque||acide|||||Cl3C-COOH||-3 s,5 z,-0.5 1h,2 t,3 d
Acide undécanoïque(aq)||acide|||||C11H22O2|-338.534|-4.5 1h,5.5 28z
Acide éthanoïque(aq)|Acide acétique|acide|||||CH3COOH|-141.992|-2 1h,2 z,2 t
Acétylacétonate[-]|Acac[-]; ou encore: 4-oxopent-2-ene-2-olate|acide|-1||4||CH3-CO[-]=CH-CO-CH3||-1 s,4 z,-6 1h,5 t
Acétylacétone|Pentan-2,4-dione|acide|||||CH3-CO-CH2-CO-CH3|9|1 290,1 z
Adipate[2-]||acide|-2||4||C6H8O4--|-5.4096|-1 z,1 2ji
Ag(CH3COO)2[-]|||-1||4|||-8.8716|-2 z,1 0,2 28z
Ag(dipyridine)2[+]||complexe|1||4|||6.8|1 0,2 275
Ag(EDTA)[3-]|||-3||3||Ag((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[3-]|7.3|1 0,1 2g8
AgCH3COO(aq)||||||||0.8|1 0,1 2gj
AgEn2[+]|||1||3||Ag(NH2CH2CH2NH2)2[+]|7.7|1 0,2 2g9
AgEn[+]||complexe|1||4|||4.7|1 0,1 2g9
AgGly(aq)|||||||Ag(NH2CH2COO)|3.5|1 0,1 2jg
AgGly2[-]|||-1||3||Ag(NH2CH2COO)2[-]|8.4|1 0,2 2jg
Al(Acac)2[+]||complexe|1||4|||15.7|1 1,2 290
Al(Acac)3(aq)||complexe||||||21.2|1 1,3 290
Al(Acac)[2+]||complexe|2||4|||8.1|1 1,1 290
Al(C2O4)2[-]|||-1||4|||11|1 1,2 2q7
Al(C2O4)3[3-]|||-3||4|||14.6|1 1,3 2q7
Al(CH3COO)2[+]|||1||4|||-4.9104|-2 z,1 1,2 28z
Al(Citrate)(aq)||complexe||||||20|1 1,1 2d7
Al(EDTA)[-]|||-1||3||Al((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[-]|16.4|1 1,1 2g8
Al(HCitrate)[+]|||1||4|||7|1 1,1 2jz
Al(OH)(Citrate)[-]||complexe|-1||4|||30.6|1 1,1 ro,1 2d7
Al(salicylate)[2+]||complexe|2||4|||14|1 1,1 2ry
Alanate[-]||acide|-1||4||C3H6NO2-|-10.3647|-1 z,1 29n
Alanine(aq)||acide|||||C3H7NO2|-215.213|1 pj,-1 s,3 z,3 t,-3 1h
Alanylglycine(aq)||aminoacide|||||C5H10N2O3|-55.8882|-0.75 1h,-0.5 s,-0.5 pj,2.5 2je
AlCH3COO[2+]|||2||4.5|||-2.0077|-1 z,1 28z,1 1
AlMal2[-]|||-1||3||Al(O2CCH2CH2CO2)2[-]|15.8|1 1,2 2lw
AlMal[+]|||1||3||Al(O2CCH2CH2CO2)[+]|4.1|1 1,1 2lw
Aniline||amid_amin|||||PhNH2|-4.63|1 29t,-1 z
Anilinium[+]||amid_amin|1||4||PhNH3[+]||-3 s,8 z,-9 1h,6 t,1 1f
Asparagine(aq)||aminoacide|||||C4H8N2O3|-210.4034|-3 s,-3 1h,4 z,4 t,2 pj
Au(CH3COO)2[-]|||-1||4|||-9.0013|-2 z,1 4,2 28z
AuCH3COO(aq)||||||||-4.3174|-1 z,1 28z,1 4
Azelate[2-]||acide|-2|40.6|4||C9H14O4--|-5.395|-1 z,1 2jj
Ba(Ala)2(aq)|||||||Ba(C3H6NO2)2(aq)|-19.3096|-2 z,1 6,2 29n
Ba(Ala)[+]|||1||4||Ba(C3H6NO2)+|-9.3949|-1 z,1 29n,1 6
Ba(Alan)2(aq)|||||||Ba(C3H6NO2)2(aq)|-19.3096|-2 z,1 6,2 29n
Ba(Alan)[+]|||1||4||Ba(C3H6NO2)+|-9.3949|-1 z,1 29n,1 6
Ba(But)2(aq)|||||||Ba(CH3(CH2)2CO2)2(aq)|-9.9857|-2 z,1 6,2 282
Ba(But)[+]|||1||4||Ba(CH3(CH2)2CO2)+|-4.8378|-1 z,1 6,1 282
Ba(EDTA)[2-]|||-2||3||Ba((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[2-]|7.8|1 6,1 2g8
Ba(For)2(aq)|||||||Ba(CHO2)2(aq)|-5.296|-2 z,1 6,2 28i
Ba(For)[+]|||1||4||Ba(CHO2)+|-2.3727|-1 z,1 6,1 28i
Ba(Gly)2(aq)|||||||Ba(C2H4NO2)2(aq)|-17.1868|-2 z,1 6,2 2je
Ba(Gly)[+]|||1||4||Ba(C2H4NO2)+|-8.2881|-1 z,1 6,1 2je
Ba(Glyc)2(aq)|||||||Ba(CH3OCO2)2(aq)|-5.9674|-2 z,1 6,2 28b
Ba(Glyc)[+]|||1||4||Ba(CH3OCO2)+|-2.8338|-1 z,1 6,1 28b
Ba(HCitrate)(aq)||complexe||||||2.4|1 6,1 2jz
Ba(Htartrate)[+]||complexe|1||4|||4.65|1 6,1 z,1 2su
Ba(Lac)2(aq)|||||||Ba(CH3CH2OCO2)2(aq)|-6.6762|-2 z,1 6,2 28e
Ba(Lac)[+]|||1||4||Ba(CH3CH2OCO2)+|-3.223|-1 z,1 6,1 28e
Ba(Nta)[-]||complexe|-1||4|||4.8|1 6,1 2q0
Ba(o-Phtalate)(aq)||||||||1.5|1 6,1 2q2
Ba(Prop)2(aq)|||||||Ba(CH3CH2CO2)2(aq)|-9.823|-2 z,1 6,2 28r
Ba(Prop)[+]|||1||4||Ba(CH3CH2CO2)+|-4.7462|-1 z,1 6,1 28r
Ba(tartrate)(aq)||complexe||||||1.5|1 6,1 2su
BaCH3COO[+]|||1||4|||0.4|1 6,1 2gj
Be(Acac)2(aq)||complexe||||||13.9|1 7,2 290
Be(Acac)[+]||complexe|1||4|||7.4|1 7,1 290
Be(CH3COO)2(aq)||||||||-11.97|-2 z,1 7,2 28z
Be(EDTA)[2-]||complexe|-2|||||10.8|1 7,1 2g8
Be(H2Citrate)[+]||complexe|1||4|||8|1 7,1 z,1 2jz
Be(H3Citrate)[2+]||complexe|2||4|||11.7|1 7,2 z,1 2jz
Be(HCitrate)(aq)||complexe||||||4.3|1 7,1 2jz
Be(Hsalicylate)[2+]||complexe|2||4|||17.4|1 7,1 z,1 2ry
BeCH3COO[+]|||1||4|||-8.2756|-1 z,1 28z,1 7
Benzene(aq)||benzene|||||C6H6|-537.502|-3 s,-7.5 1h,6 z,6 t
Benzoate[-]||acide|-1|32.4|6||C7H5O2-|-4.2001|-1 z,1 281
Bi(EDTA)[-]||complexe|-1|||||28|1 8,1 2g8
Butanal(aq)||aldehyd_cetone|||||CH3(CH2)2CHO|-35.5999|-0.5 1h,1 28z,1 2gm
Butanoate[-]||acide|-1||4||C3H7COO-|-4.8085|-1 z,1 282
Ca(Ala)2(aq)|||||||Ca(C3H6NO2)2(aq)|-18.8192|-2 z,1 a,2 29n
Ca(Ala)[+]|||1||4||Ca(C3H6NO2)+|-9.1245|-1 z,1 29n,1 a
Ca(Alan)2(aq)|||||||Ca(C3H6NO2)2(aq)|-18.8192|-2 z,1 a,2 29n
Ca(Alan)[+]|||1||4||Ca(C3H6NO2)+|-9.1245|-1 z,1 29n,1 a
Ca(But)2(aq)|||||||Ca(CH3(CH2)2CO2)2(aq)|-8.9955|-2 z,1 a,2 282
Ca(But)[+]|||1||4||Ca(CH3(CH2)2CO2)+|-4.2976|-1 z,1 282,1 a
Ca(EDTA)[2-]||complexe|-2|||||10.7|1 a,1 2g8
Ca(For)2(aq)|||||||Ca(CHO2)2(aq)|-5.2058|-2 z,1 a,2 28i
Ca(For)[+]|||1||4||Ca(CHO2)+|-2.3229|-1 z,1 a,1 28i
Ca(Gly)2(aq)|||||||Ca(C2H4NO2)2(aq)|-17.4463|-2 z,1 a,2 2je
Ca(Gly)[+]|||1||4||Ca(C2H4NO2)+|-8.4281|-1 z,1 a,1 2je
Ca(Glyc)2(aq)|||||||Ca(CH3OCO2)2(aq)|-4.777|-2 z,1 a,2 28b
Ca(Glyc)[+]|||1||4||Ca(CH3OCO2)+|-2.1836|-1 z,1 a,1 28b
Ca(H2Citrate)[+]||complexe|1||4|||8.4|1 a,1 z,1 2jz
Ca(H3Citrate)[2+]||complexe|2||4|||10.9|1 a,2 z,1 2jz
Ca(HCitrate)(aq)||complexe||||||3.5|1 a,1 2jz
Ca(Htartrate)[+]||complexe|1||4|||4.85|1 a,1 z,1 2su
Ca(Lac)2(aq)|||||||Ca(CH3CH2OCO2)2(aq)|-5.2461|-2 z,1 a,2 28e
Ca(Lac)[+]|||1||4||Ca(CH3CH2OCO2)+|-2.4431|-1 z,1 a,1 28e
Ca(Nta)[-]||complexe|-1||4|||6.4|1 a,1 2q0
Ca(o-Phtalate)(aq)||||||||1.6|1 a,1 2q2
Ca(o-phénantroline)[2+]||complexe|2||4|||0.5|1 2q3,1 a
Ca(Prop)2(aq)|||||||Ca(CH3CH2CO2)2(aq)|-8.8533|-2 z,1 a,2 28r
Ca(Prop)[+]|||1||4||Ca(CH3CH2CO2)+|-4.2163|-1 z,1 a,1 28r
Ca(tartrate)(aq)||complexe||||||1.7|1 a,1 2su
CaC2O4(aq)||||||||3|1 a,1 2q7
CaCH3COO[+]|||1||4|||0.5|1 a,1 2gj
Cd(Acac)2(aq)||complexe||||||6|1 b,2 290
Cd(Acac)[+]||complexe|1||4|||4.4|1 b,1 290
Cd(Ala)2(aq)|||||||Cd(C3H6NO2)2(aq)|-11.8894|-2 z,1 b,2 29n
Cd(Ala)[+]|||1||4||Cd(C3H6NO2)+|-5.3348|-1 z,1 29n,1 b
Cd(Alan)2(aq)|||||||Cd(C3H6NO2)2(aq)|-11.8894|-2 z,1 b,2 29n
Cd(Alan)[+]|||1||4||Cd(C3H6NO2)+|-5.3348|-1 z,1 29n,1 b
Cd(But)2(aq)|||||||Cd(CH3(CH2)2CO2)2(aq)|-6.976|-2 z,1 b,2 282
Cd(But)[+]|||1||4||Cd(CH3(CH2)2CO2)+|-3.2875|-1 z,1 282,1 b
Cd(C2O4)2[2-]|||-2||3|||4.7|1 b,2 2q7
Cd(CH3COO)2(aq)||||||||1.9|1 b,2 2gj
Cd(CH3COO)3[-]|||-1||4|||1.8|1 b,3 2gj
Cd(CH3COO)4[2-]|||-2||4|||1.3|1 b,4 2gj
Cd(Citrate)[-]||complexe|-1||4|||11.3|1 b,1 2d7
Cd(dipyridine)2[2+]||complexe|2||4|||8|1 b,2 275
Cd(dipyridine)3[2+]||complexe|2||4|||10.5|1 b,3 275
Cd(dipyridine)[2+]||complexe|2||4|||4.5|1 b,1 275
Cd(EDTA)[2-]|||-2||3||Cd((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[2-]|16.6|1 b,1 2g8
Cd(For)2(aq)|||||||Cd(CHO2)2(aq)|-3.6658|-2 z,1 b,2 28i
Cd(For)3[-]|||-1||4||Cd(CHO2)3-|-9.3478|-3 z,1 b,3 28i
Cd(For)4[2-]|||-2||4||Cd(CHO2)4--|-13.6401|-4 z,1 b,4 28i
Cd(For)[+]|||1||4||Cd(CHO2)+|-1.9131|-1 z,1 b,1 28i
Cd(Gly)2(aq)|||||||Cd(C2H4NO2)2(aq)|-11.1564|-2 z,1 b,2 2je
Cd(Gly)[+]|||1||4||Cd(C2H4NO2)+|-5.0885|-1 z,1 b,1 2je
Cd(Glyc)2(aq)|||||||Cd(CH3OCO2)2(aq)|-4.3775|-2 z,1 b,2 28b
Cd(Glyc)[+]|||1||4||Cd(CH3OCO2)+|-1.9637|-1 z,1 b,1 28b
Cd(H2Citrate)[+]||complexe|1||4|||7.9|1 b,1 z,1 2jz
Cd(HCitrate)(aq)||complexe||||||4|1 b,1 2jz
Cd(Lac)2(aq)|||||||Cd(CH3CH2OCO2)2(aq)|-4.736|-2 z,1 b,2 28e
Cd(Lac)[+]|||1||4||Cd(CH3CH2OCO2)+|-2.1631|-1 z,1 b,1 28e
Cd(Nta)[-]||complexe|-1||4|||10|1 b,1 2q0
Cd(o-phénantroline)2[2+]||complexe|2||4|||11.6|2 2q3,1 b
Cd(o-phénantroline)3[2+]||complexe|2||4|||15.8|3 2q3,1 b
Cd(o-phénantroline)[2+]||complexe|2||4|||6.4|1 2q3,1 b
Cd(Prop)2(aq)|||||||Cd(CH3CH2CO2)2(aq)|-6.5531|-2 z,1 b,2 28r
Cd(Prop)[+]|||1||4||Cd(CH3CH2CO2)+|-3.0068|-1 z,1 b,1 28r
Cd(salicylate)[+]|||1||4|||5.6|1 b,1 2ry
Cd(tartrate)(aq)||complexe||||||2.8|1 b,1 2su
CdC2O4(aq)||||||||2.9|1 b,1 2q7
CdCH3COO[+]|||1||4|||1|1 b,1 2gj
CdEn2[2+]|||2||3||Cd(NH2CH2CH2NH2)2[2+]|10.02|1 b,2 2g9
CdEn3[2+]||complexe|2||4|||12.09|1 b,3 2g9
CdEn[2+]|||2||3||Cd(NH2CH2CH2NH2)[2+]|5.47|1 b,2 2g9
Ce(Acac)2[+]||complexe|1||4|||8.4|1 c,2 290
Ce(Acac)3(aq)||complexe||||||11.5|1 c,3 290
Ce(Acac)[2+]||complexe|2||4|||4.8|1 c,1 290
Ce(C2O4)2[-]|||-1||3|||8.6|1 c,2 2q7
Ce(C2O4)3[3-]|||-3||3|||9.6|1 c,3 2q7
Ce(CH3COO)2[+]|||1||4|||3.5|1 c,2 2gj
Ce(EDTA)[-]||complexe|-1|||||15.9|1 c,1 2g8
Ce(Nta)(aq)||complexe||||||10.6|1 c,1 2q0
CeC2O4[+]|||1||3|||5.1|1 c,1 2q7
CeCH3COO[2+]|||2||4.5|||2.1|1 c,1 2gj
Chloroéthanoate(aq)||acide|-1|39.8|4.5||ClCH2COO-|-2.9|-1 z,1 283
Citrate[3-]||acide|-3|70.2|4|||-6.4|-1 z,1 2jz
Co(Acac)2(aq)||complexe||||||8.9|1 e,2 290
Co(Acac)[+]||complexe|1||4|||5|1 e,1 290
Co(Ala)2(aq)|||||||Co(C3H6NO2)2(aq)|-12.3196|-2 z,1 e,2 29n
Co(Ala)[+]|||1||4||Co(C3H6NO2)+|-5.6449|-1 z,1 29n,1 e
Co(Alan)2(aq)|||||||Co(C3H6NO2)2(aq)|-12.3196|-2 z,1 e,2 29n
Co(Alan)[+]|||1||4||Co(C3H6NO2)+|-5.6449|-1 z,1 29n,1 e
Co(But)2(aq)|||||||Co(CH3(CH2)2CO2)2(aq)|-6.806|-2 z,1 e,2 282
Co(But)[+]|||1||4||Co(CH3(CH2)2CO2)+|-3.0977|-1 z,1 282,1 e
Co(C2O4)2[2-]|||-2||3|||5.8|1 e,2 2q7
Co(CH3COO)2(aq)||||||||1.5|1 e,2 2gj
Co(Citrate)[-]||complexe|-1||4|||12.5|1 e,1 2d7
Co(dipyridine)2[2+]||complexe|2||4|||11.3|1 e,2 275
Co(dipyridine)3[2+]||complexe|2||4|||16.1|1 e,3 275
Co(dipyridine)[2+]||complexe|2||4|||5.7|1 e,1 275
Co(EDTA)[-]||complexe|-1|||||40|1 9x,1 2g8
Co(EDTA)[2-]|||-2||3||Co((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[2-]|16.3|1 e,1 2g8
Co(For)2(aq)|||||||Co(CHO2)2(aq)|-4.4259|-2 z,1 e,2 28i
Co(For)[+]|||1||4||Co(CHO2)+|-1.8934|-1 z,1 e,1 28i
Co(Gly)2(aq)|||||||Co(C2H4NO2)2(aq)|-10.4666|-2 z,1 e,2 2je
Co(Gly)[+]|||1||4||Co(C2H4NO2)+|-4.7081|-1 z,1 e,1 2je
Co(Glyc)2(aq)|||||||Co(CH3OCO2)2(aq)|-4.1774|-2 z,1 e,2 28b
Co(Glyc)[+]|||1||4||Co(CH3OCO2)+|-1.8538|-1 z,1 e,1 28b
Co(H2Citrate)[+]||complexe|1||4|||8.9|1 e,1 z,1 2jz
Co(HC2O4)2(aq)||complexe||||||10.6|1 e,2 z,2 2q7
Co(HCitrate)(aq)||complexe||||||4.4|1 e,1 2jz
Co(Lac)2(aq)|||||||Co(CH3CH2OCO2)2(aq)|-5.2359|-2 z,1 e,2 28e
Co(Lac)[+]|||1||4||Co(CH3CH2OCO2)+|-2.5032|-1 z,1 e,1 28e
Co(Nta)[-]||complexe|-1||4|||10.6|1 e,1 2q0
Co(o-Phtalate)2[2-]||complexe|-2||4|||4|1 e,2 2q2
Co(o-phénantroline)2[2+]||complexe|2||4|||13.7|2 2q3,1 e
Co(o-phénantroline)3[2+]||complexe|2||4|||20.1|3 2q3,1 e
Co(o-phénantroline)[2+]||complexe|2||4|||7|1 2q3,1 e
Co(Prop)2(aq)|||||||Co(CH3CH2CO2)2(aq)|-7.6929|-2 z,1 e,2 28r
Co(Prop)[+]|||1||4||Co(CH3CH2CO2)+|-3.5866|-1 z,1 e,1 28r
Co(salicylate)2(aq)|||||4|||11.5|1 e,2 2ry
Co(salicylate)[+]|||1||4|||6.8|1 e,1 2ry
Co(tartrate)(aq)||complexe||||||2.1|1 e,1 2su
CoC2O4(aq)||||||||3.5|1 e,1 2q7
CoCH3COO[+]|||1||4|||1.1|1 e,1 2gj
CoEn2[2+]|||2||3||Co(NH2CH2CH2NH2)2[2+]|10.72|1 e,2 2g9
CoEn3[2+]|||2||3||Co(NH2CH2CH2NH2)3[2+]|13.82|1 e,3 2g9
CoEn[2+]|||2||3||Co(NH2CH2CH2NH2)[2+]|5.89|1 e,2 2g9
CoEn[3+]||complexe|3||4|||46.89|1 9x,1 2g9
CoHC2O4[+]||complexe|1||4|||5.5|1 e,1 z,1 2q7
Cr(EDTA)[-]||complexe|-1|||||24|1 ac,1 2g8
Cr(EDTA)[2-]||complexe|-2|||||13.6|1 ab,1 2g8
Cs(CH3COO)2[-]|||-1||4|||-9.771|-2 z,1 g,2 28z
CsCH3COO(aq)||||||||-4.7352|-1 z,1 28z,1 g
Cu(Acac)2(aq)||complexe||||||14.3|1 h,2 290
Cu(Acac)[+]||complexe|1||4|||7.8|1 h,1 290
Cu(Ala)2(aq)|||||||Cu(C3H6NO2)2(aq)|-5.3297|-2 z,1 h,2 29n
Cu(Ala)[+]|||1||4||Cu(C3H6NO2)+|-1.8545|-1 z,1 29n,1 h
Cu(Alan)2(aq)|||||||Cu(C3H6NO2)2(aq)|-5.3297|-2 z,1 h,2 29n
Cu(Alan)[+]|||1||4||Cu(C3H6NO2)+|-1.8545|-1 z,1 29n,1 h
Cu(But)2(aq)|||||||Cu(CH3(CH2)2CO2)2(aq)|-6.0656|-2 z,1 h,2 282
Cu(But)[+]|||1||4||Cu(CH3(CH2)2CO2)+|-2.6982|-1 z,1 282,1 h
Cu(C2O4)2[2-]|||-2||3|||8.9|1 h,2 2q7
Cu(CH3COO)2(aq)||||||||2.7|1 h,2 2gj
Cu(CH3COO)2[-]|||-1||4|||-9.2139|-2 z,1 bp,2 28z
Cu(CH3COO)3[-]|||-1||4|||3.1|1 h,3 2gj
Cu(CH3COO)4[2-]||complexe|-2||4|||2.9|1 h,4 2gj
Cu(Citrate)[-]||complexe|-1||4|||18|1 h,1 2d7
Cu(dipyridine)2[+]||complexe|1||4|||14.2|1 bp,2 275
Cu(dipyridine)2[2+]||complexe|2||4|||13.5|1 h,2 275
Cu(dipyridine)3[2+]||complexe|2||4|||17|1 h,3 275
Cu(dipyridine)[2+]||complexe|2||4|||8.1|1 h,1 275
Cu(EDTA)[2-]|||-2||3||Cu((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[2-]|18.8|1 h,1 2g8
Cu(For)2(aq)|||||||Cu(CHO2)2(aq)|-4.206|-2 z,1 h,2 28i
Cu(For)[+]|||1||4||CuCHO2+|-1.7731|-1 z,1 h,1 28i
Cu(Gly)2(aq)|||||||Cu(C2H4NO2)2(aq)|-3.7266|-2 z,1 h,2 2je
Cu(Gly)[+]|||1||4||Cu(C2H4NO2)+|-1.208|-1 z,1 h,1 2je
Cu(Glyc)2(aq)|||||||Cu(CH3OCO2)2(aq)|-3.0075|-2 z,1 h,2 28b
Cu(Glyc)[+]|||1||4||Cu(CH3OCO2)+|-0.9434|-1 z,1 h,1 28b
Cu(H3Citrate)[2+]||complexe|2||4|||12|1 h,2 z,1 2jz
Cu(HCitrate)(aq)||complexe||||||6.1|1 h,1 2jz
Cu(Lac)2(aq)|||||||Cu(CH3CH2OCO2)2(aq)|-3.5756|-2 z,1 h,2 28e
Cu(Lac)[+]|||1||4||Cu(CH3CH2OCO2)+|-1.3033|-1 z,1 h,1 28e
Cu(Nta)[-]||complexe|-1||4|||12.6|1 h,1 2q0
Cu(o-Phtalate)(aq)||complexe||||||3.1|1 h,1 2q2
Cu(o-Phtalate)2[2-]||complexe|-2||4|||4.4|1 h,2 2q2
Cu(o-phénantroline)2[2+]||complexe|2||4|||15.8|2 2q3,1 h
Cu(o-phénantroline)3[2+]||complexe|2||4|||21|3 2q3,1 h
Cu(o-phénantroline)[2+]||complexe|2||4|||9.1|1 2q3,1 h
Cu(Prop)2(aq)|||||||Cu(CH3CH2CO2)2(aq)|-6.0326|-2 z,1 h,2 28r
Cu(Prop)[+]|||1||4||Cu(CH3CH2CO2)+|-2.6762|-1 z,1 h,1 28r
Cu(salicylate)2(aq)|||||4|||18.5|1 h,2 2ry
Cu(salicylate)[+]|||1||4|||10.6|1 h,1 2ry
Cu(tartrate)(aq)||complexe||||||3.2|1 h,1 2su
Cu(tartrate)2[2-]||complexe|-2||4|||5.1|1 h,2 2su
Cu(tartrate)3[4-]||complexe|-4||4|||4.8|1 h,3 2su
Cu(tartrate)4[6-]||complexe|-6||4|||6.5|1 h,4 2su
CuC2O4(aq)||||||||4.5|1 h,1 2q7
CuCH3COO(aq)||||||||-4.4274|-1 z,1 28z,1 bp
CuCH3COO[+]|||1||4|||1.7|1 h,1 2gj
CuEn2[2+]|||2||3||Cu(NH2CH2CH2NH2)2[2+]|19.6|1 h,2 2g9
CuEn[2+]|||2||3||Cu(NH2CH2CH2NH2)[2+]|10.55|1 h,2 2g9
CuHC2O4[+]||complexe|1||4|||6.25|1 h,1 z,1 2q7
Decanal(aq)||aldehyd_cetone|||||CH3(CH2)8CHO|-1.713|-0.5 1h,1 28z,4 2gm
Decanoate[-]||acide|-1||4||C10H19O2-|-4.918|-1 z,1 287
Dichloroéthanoate(aq)||acide|-1|38.3|4.5||Cl2CHCOO-|-1.48|-1 z,1 285
Diglycine(aq)||aminoacide|||||C4H8N2O3|-218.9283|-3 s,-3 1h,4 z,4 t,2 pj
Diketopiperazine(aq)||aminoacide|||||C4H6N2O2|-221.0483|-4 s,-3 1h,4 z,4 t,2 pj
Dodecanoate[-]||acide|-1||4||C12H23O2-|-4.918|-1 z,1 286
Dy(CH3COO)2[+]|||1||4|||-4.9625|-2 z,1 i,2 28z
Dy(CH3COO)3(aq)||||||||-8.3489|-3 z,1 i,3 28z
DyCH3COO[2+]|||2||4.5|||-2.1037|-1 z,1 28z,1 i
E-C4O4H2[2-]||acide|-2|||||-4.44|1 2g7,-1 z
E-C4O4H3[-]||acide|-1|||||-3.03|1 288,-1 z
EDTA[4-]|éthylènediaminetétraacétate|acide|-4||4||[(CO2CH2)2NCH2CH2N(CH2CO2)2][4-]|-10.3|-1 z,1 2k0
En|Ethylènediamine(aq)|amid_amin|||||NH2(CH2)2NH2|-223.647|-2.5 1h,-1 s,2 z,2 t,2 pj
EnH2[2+]||amid_amin|||||NH3(CH2)2NH3[2+]|7.35|1 z,1 2gb
EnH[+]||amid_amin|||||NH2(CH2)2NH3[+]|10.6|1 z,1 2g9
Er(CH3COO)2[+]|||1||4|||-4.9844|-2 z,1 j,2 28z
Er(CH3COO)3(aq)||||||||-8.3783|-3 z,1 j,3 28z
ErCH3COO[2+]|||2||4.5|||-2.1184|-1 z,1 28z,1 j
Ethanal(aq)||alc|||||CH3CHO|-46.3751|-0.5 1h,1 28z
Ethanamide(aq)||amid_amin|||||CH3CONH2|-137.2973|-1 s,-2 1h,2 z,2 t,1 pj
Ethanamine(aq)||amid_amin|||||C2H5NH2|-223.647|-3 1h,2 z,2 t,1 pj
Ethane(aq)||alc|||||C2H6|-254.503|-3.5 1h,2 z,2 t,1 s
Ethanoate(aq)|Acétate|acide|-1|40.9|4.5||CH3COO-|-4.7572|-1 z,1 28z
Ethanol(aq)||alcool|||||C2H5OH|-224.142|-3 1h,2 z,2 t,1 s
Ethylbenzene(aq)||benzene|||||C6H5C2H5|-106.516|-1.5 1h,3 s,4 2au
Ethylene(aq)||alc|||||C2H4|-228.607|-3 1h,2 z,2 t
Ethyléthanoate(aq)|||||||CH3COOCH2CH3|2.9247|1 28z,1 2gm
Ethyne(aq)||alc|||||C2H2|-209.384|-1 s,-2.5 1h,2 z,2 t
Eu(Ala)2(aq)|||||||Eu(C3H6NO2)2(aq)|-18.8236|-2 z,1 eg,2 29n
Eu(Ala)[+]|||1||4||Eu(C3H6NO2)+|-9.2872|-1 z,1 29n,1 eg
Eu(Alan)2(aq)|||||||Eu(C3H6NO2)2(aq)|-18.8229|-2 z,1 eg,2 29n
Eu(Alan)[+]|||1||4||Eu(C3H6NO2)+|-9.2879|-1 z,1 29n,1 eg
Eu(But)2(aq)|||||||Eu(CH3(CH2)2CO2)2(aq)|-9.5987|-2 z,1 eg,2 282
Eu(But)2[+]|||1||4||Eu(CH3(CH2)2CO2)2+|-4.876|-2 z,1 k,2 282
Eu(But)[+]|||1||4||Eu(CH3(CH2)2CO2)+|-4.6113|-1 z,1 282,1 eg
Eu(But)[2+]|||2||4.5||Eu(CH3(CH2)2CO2)++|-2.048|-1 z,1 282,1 k
Eu(CH3COO)2[+]|||1||4|||-4.6912|-2 z,1 k,2 28z
Eu(CH3COO)3(aq)||||||||-7.9824|-3 z,1 k,3 28z
Eu(EDTA)[-]||complexe|-1|||||17.4|1 k,1 2g8
Eu(EDTA)[2-]||complexe|-2|||||7.7|1 eg,1 2g8
Eu(For)2(aq)|||||||Eu(CHO2)2(aq)|-4.8694|-2 z,1 eg,2 28i
Eu(For)2[+]|||1||4||Eu(CHO2)2+|-2.7158|-2 z,1 k,2 28i
Eu(For)[+]|||1||4||EuCHO2+|-2.4263|-1 z,1 eg,1 28i
Eu(For)[2+]|||2||4.5||EuCHO2++|-0.9632|-1 z,1 k,1 28i
Eu(Gly)2(aq)|||||||Eu(C2H4NO2)2(aq)|-16.5799|-2 z,1 eg,2 2je
Eu(Gly)[+]|||1||4||Eu(C2H4NO2)+|-8.2016|-1 z,1 eg,1 2je
Eu(Glyc)2(aq)|||||||Eu(CH3OCO2)2(aq)|-5.8303|-2 z,1 eg,2 28b
Eu(Glyc)[+]|||1||4||Eu(CH3OCO2)+|-2.6066|-1 z,1 eg,1 28b
Eu(Lac)2(aq)|||||||Eu(CH3CH2OCO2)2(aq)|-6.1389|-2 z,1 eg,2 28e
Eu(Lac)[+]|||1||4||Eu(CH3CH2OCO2)+|-3.0061|-1 z,1 eg,1 28e
Eu(Prop)2(aq)|||||||Eu(CH3CH2CO2)2(aq)|-9.4661|-2 z,1 eg,2 28r
Eu(Prop)2[+]|||1||4||Eu(CH3CH2CO2)2+|-4.8628|-2 z,1 k,2 28r
Eu(Prop)[+]|||1||4||Eu(CH3CH2CO2)+|-4.3995|-1 z,1 eg,1 28r
Eu(Prop)[2+]|||2||4.5||Eu(CH3CH2CO2)++|-2.0363|-1 z,1 k,1 28r
EuCH3COO[2+]|||2||4.5|||-1.9571|-1 z,1 28z,1 k
Fe(Acac)2(aq)||complexe||||||8|1 fm,2 290
Fe(Acac)2[+]||complexe|1||4|||17.9|1 l,2 290
Fe(Acac)3(aq)||complexe||||||25.1|1 l,3 290
Fe(Acac)[+]||complexe|1||4|||4.7|1 fm,1 290
Fe(Acac)[2+]||complexe|2||4|||9.3|1 l,1 290
Fe(Ala)2(aq)|||||||Fe(C3H6NO2)2(aq)|-12.0822|-2 z,1 fm,2 29n
Fe(Ala)[+]|||1||4||Fe(C3H6NO2)+|-5.4374|-1 z,1 29n,1 fm
Fe(Alan)2(aq)|||||||Fe(C3H6NO2)2(aq)|-12.0822|-2 z,1 fm,2 29n
Fe(Alan)[+]|||1||4||Fe(C3H6NO2)+|-5.4374|-1 z,1 29n,1 fm
Fe(But)2(aq)|||||||Fe(CH3(CH2)2CO2)2(aq)|-6.998|-2 z,1 fm,2 282
Fe(But)[+]|||1||4||Fe(CH3(CH2)2CO2)+|-3.2003|-1 z,1 282,1 fm
Fe(C2O4)2[-]||complexe|-1||4|||14.3|1 l,2 2q7
Fe(C2O4)3[3-]|||-3||3|||18.5|1 l,3 2q7
Fe(CH3COO)2(aq)||||||||-7.0295|-2 z,1 fm,2 28z
Fe(CH3COO)2[+]|||1||3|||6.1|1 l,2 2gj
Fe(CH3COO)3(aq)||complexe||||||8.7|1 l,3 2gj
Fe(Citrate)(aq)||complexe||||||25|1 l,1 2d7
Fe(Citrate)[-]||complexe|-1||4|||15.5|1 fm,1 2d7
Fe(dipyridine)2[2+]||complexe|2||4|||8|1 fm,2 275
Fe(dipyridine)3[2+]||complexe|2||4|||17.6|1 fm,3 275
Fe(dipyridine)[2+]||complexe|2||4|||4.4|1 fm,1 275
Fe(EDTA)[-]||complexe|-1||4|||25.1|1 l,1 2g8
Fe(EDTA)[2-]||complexe|-2||4|||14.3|1 fm,1 2g8
Fe(For)2(aq)|||||||Fe(CHO2)2(aq)|-4.4889|-2 z,1 fm,2 28i
Fe(For)[+]|||1||4||FeCHO2+|-1.9256|-1 z,1 fm,1 28i
Fe(Gly)2(aq)|||||||Fe(C2H4NO2)2(aq)|-12.0191|-2 z,1 fm,2 2je
Fe(Gly)[+]|||1||4||Fe(C2H4NO2)+|-5.4609|-1 z,1 fm,1 2je
Fe(Glyc)2(aq)|||||||Fe(CH3OCO2)2(aq)|-3.8197|-2 z,1 fm,2 28b
Fe(Glyc)[+]|||1||4||Fe(CH3OCO2)+|-1.6566|-1 z,1 fm,1 28b
Fe(H2Citrate)[+]||complexe|1||4|||7.3|1 fm,1 z,1 2jz
Fe(H2Citrate)[2+]||complexe|2||4|||12.2|1 l,1 z,1 2jz
Fe(HCitrate)(aq)||complexe||||||3.1|1 fm,1 2jz
Fe(HCitrate)[+]||complexe|2||4|||10.9|1 l,1 2jz
Fe(Lac)2(aq)|||||||Fe(CH3CH2OCO2)2(aq)|-3.9788|-2 z,1 fm,2 28e
Fe(Lac)[+]|||1||4||Fe(CH3CH2OCO2)+|-1.7453|-1 z,1 fm,1 28e
Fe(Nta)(aq)||complexe||||||15.8|1 l,1 2q0
Fe(Nta)[-]||complexe|-1||4|||8.8|1 fm,1 2q0
Fe(o-phénantroline)2[2+]||complexe|2||4|||11.1|2 2q3,1 fm
Fe(o-phénantroline)3[2+]||complexe|2||4|||21.3|3 2q3,1 fm
Fe(o-phénantroline)3[3+]||complexe|3||4|||14.1|3 2q3,1 l
Fe(o-phénantroline)[2+]||complexe|2||4|||5.9|1 2q3,1 fm
Fe(Prop)2(aq)|||||||Fe(CH3CH2CO2)2(aq)|-7.1556|-2 z,1 fm,2 28r
Fe(Prop)[+]|||1||4||Fe(CH3CH2CO2)+|-3.289|-1 z,1 fm,1 28r
Fe(salicylate)2(aq)|||||4|||11.3|1 fm,2 2ry
Fe(salicylate)2[+]|||1||4|||27.5|1 l,2 2ry
Fe(salicylate)3(aq)|||||4|||35.3|1 l,3 2ry
Fe(salicylate)[+]|||1||4|||6.6|1 fm,1 2ry
Fe(salicylate)[2+]|||2||4|||15.8|1 l,1 2ry
FeC2O4[+]|||1||3|||8|1 l,1 2q7
FeCH3COO[+]|||1||4|||-3.4671|-1 z,1 28z,1 fm
FeCH3COO[2+]|||2||3|||3.4|1 l,1 2gj
FeEn2[2+]|||2||3||Fe(NH2CH2CH2NH2)2[2+]|7.53|1 fm,2 2g9
FeEn3[2+]|||2||3||Fe(NH2CH2CH2NH2)3[2+]|9.52|1 fm,3 2g9
FeEn[2+]|||2||3||Fe(NH2CH2CH2NH2)[2+]|4.28|1 fm,1 2g9
Ga(Acac)2[+]||complexe|1||4|||17|1 o,2 290
Ga(Acac)3(aq)||complexe||||||22.5|1 o,3 290
Ga(Acac)[2+]||complexe|2||4|||9|1 o,1 290
Ga(EDTA)[-]||complexe|-1||4|||20.5|1 o,1 2g8
Gd(But)2[+]|||1||4||Gd(CH3(CH2)2CO2)2+|-5.1157|-2 z,1 p,2 282
Gd(But)[2+]|||2||4.5||Gd(CH3(CH2)2CO2)++|-2.1778|-1 z,1 282,1 p
Gd(CH3COO)2[+]|||1||4|||-4.9625|-2 z,1 p,2 28z
Gd(CH3COO)3(aq)||||||||-8.3489|-3 z,1 p,3 28z
Gd(For)2[+]|||1||4||Gd(CHO2)2+|-2.9562|-2 z,1 p,2 28i
Gd(For)[2+]|||2||4.5||GdCHO2++|-1.0929|-1 z,1 28i,1 p
Gd(Prop)2[+]|||1||4||Gd(CH3CH2CO2)2+|-5.1127|-2 z,1 p,2 28r
Gd(Prop)[2+]|||2||4.5||GdCH3CH2CO2++|-2.1763|-1 z,1 p,1 28r
GdCH3COO[2+]|||2||4.5|||-2.1037|-1 z,1 28z,1 p
Glutamine(aq)||amid_amin|||||C5H10N2O3|-48.6534|-0.75 1h,-0.5 s,-0.5 pj,2.5 2je
Glutarate[2-]||acide|-2|52.6|4||C5H6O4--|-5.4169|-1 z,1 2jk
GlycH[+]||aminoacide|-1|34.3|||C2H6NO2[+]|2.4|1 2je,1 z
Glycine(aq)||aminoacide|||||C2H5NO2|-108.171|-1 s,-1.5 1h,2 z,2 t,1 pj
Glycolate[-]||acide|-1||4||C2H3O3-|-3.8336|-1 z,1 28b
Glyc[-]||aminoacide|-1|15|||C2H4NO2[-]|-9.7|-1 z,1 2je
H(o-Phtalate)[-]||acide|-1||4|||5.408|1 z,1 2q2
H-Adipate[-]||acide|-1||4||C6H9O4-|-4.4127|-1 z,1 27x
H-Azelate[-]||acide|-1||4||C9H15O4-|-4.523|-1 z,1 280
H-Glutarate[-]||acide|-1||4||C5H7O4-|-4.3394|-1 z,1 28a
H-Malonate[-]||acide|-1||4||C3H3O4-|-2.8511|-1 z,1 28g
H-Oxalate[-]||acide|-1|40.2|4||C2HO4-|-1.2701|-1 z,1 28n
H-Pimelate[-]||acide|-1||4||C7H11O4-|-4.486|-1 z,1 28q
H-Sebacate[-]||acide|-1||4||C10H17O4-|-4.544|-1 z,1 28v
H-Suberate[-]||acide|-1||4||C8H13O4-|-4.509|-1 z,1 28t
H-Succinate[-]||acide|-1||4||C4H504-|-4.2067|-1 z,1 28u
H2Citrate[-]||acide|-1|30|4|||-3.1|1 284,-1 z
H2EDTA[2-]||acide|-2||4|||-2.7|-1 z,1 2ju
H2Nta[-]||acide|-1||4|||-3|-1 z,1 2jv
H3EDTA[-]||acide|-1||4|||-2|1 2jw,-1 z
H3Nta(aq)|Acide nitrilotriacétique|acide|||||N(CH2-COOH)(CH2-COOH)(CH2-COOH)||-2 s,7 z,-6.5 1h,6 t,1 1f
H4EDTA(aq)||acide|||||C10H16N2O8|-956.96|12 z,10 t,2 1f,-12.5 1h,-3 s
H5EDTA[+]||acide|1||4|||1.5|1 2jw,1 z
H6EDTA[2+]||acide|2||4|||1|1 z,1 2jx
HCitrate[2-]||acide|-2||4|||-4.8|-1 z,1 2jr
HEDTA[3-]||acide|-3||4|||-6.2|-1 z,1 2js
Heptanal(aq)||aldehyd_cetone|||||CH3(CH2)5CHO|-19.5141|-0.5 1h,1 28z,2.5 2gm
Heptanoate[-]||acide|-1||4||C6H13COO-|-4.892|-1 z,1 28c
Hexanal(aq)||aldehyd_cetone|||||CH3(CH2)4CHO|-24.1797|-0.5 1h,1 28z,2 2gm
Hexanoate[-]||acide|-1||4||C5H11COO-|-4.86|-1 z,1 28d
Hf(Acac)2[2+]||complexe|2||4|||15.4|1 v,2 290
Hf(Acac)3[+]||complexe|1||4|||21.8|1 v,3 290
Hf(Acac)4(aq)||complexe||||||28.1|1 v,4 290
Hf(Acac)[3+]||complexe|3||4|||8.7|1 v,1 290
Hg(CH3COO)2(aq)||||||||-2.6242|-2 z,1 w,2 28z
Hg(CH3COO)3[-]|||-1||4|||-4.3247|-3 z,1 w,3 28z
Hg(EDTA)[2-]|||-2||3||Hg((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[2-]|21.9|1 w,1 2g8
Hg(Gly)2(aq)|||||||Hg(C2H4NO2)2(aq)|18.4|1 w,2 2jg
Hg(Nta)[-]||complexe|-1||4|||12.6|1 w,1 2q0
HgCH3COO[+]|||1||4|||-0.4691|-1 z,1 28z,1 w
HgEn2[2+]|||2||3||Hg(NH2CH2CH2NH2)2[2+]|23.42|1 w,2 2g9
HNta[2-]||acide|-2||4|||-3.1|1 2jt,-1 z
Ho(CH3COO)2[+]|||1||4|||-4.9844|-2 z,1 x,2 28z
Ho(CH3COO)3(aq)||||||||-8.3783|-3 z,1 x,3 28z
HoCH3COO[2+]|||2||4.5|||-2.1184|-1 z,1 28z,1 x
Hydrogénotartrate[-]||acide|-1||4||HO2C-CHOH-CHOH-COO[-]|-2.98|1 28w,-1 z
In(Acac)2[+]||complexe|1||4|||14.2|1 10,2 290
In(Acac)[2+]||complexe|2||4|||7.5|1 10,1 290
Ion ascorbate||aldehyd_cetone|-1|||||-4.1|1 27y,-1 z
Ion ascorbate [2-]||aldehyd_cetone|-2|||||-11.6|1 2kn,-1 z
Isoleucine(aq)||aminoacide|||||C6H13NO2|-217.062|-3 1h,-2 pj,2 s,3 2je
K(But)(aq)|||||||K(CH3(CH2)2CO2)(aq)|-4.8078|-1 z,1 282,1 13
K(But)2[-]|||-1||4||K(CH3(CH2)2CO2)2-|-9.9359|-2 z,1 13,2 282
K(CH3COO)2[-]|||-1||4|||-10.2914|-2 z,1 13,2 28z
K(EDTA)[3-]||complexe|-3||4|||1|1 13,1 2g8
K(For)(aq)|||||||K(CHO2)(aq)|-3.7229|-1 z,1 28i,1 13
K(For)2[-]|||-1||4||K(CHO2)2-|-7.7757|-2 z,1 13,2 28i
K(Glyc)(aq)|||||||K(CH3OCO2)(aq)|-3.8036|-1 z,1 28b,1 13
K(Glyc)2[-]|||-1||4||K(CH3OCO2)2-|-7.7471|-2 z,1 13,2 28b
K(Lac)(aq)|||||||K(CH3CH2OCO2)(aq)|-3.8329|-1 z,1 13,1 28e
K(Lac)2[-]|||-1||4||K(CH3CH2OCO2)2-|-7.7955|-2 z,1 13,2 28e
K(Prop)(aq)|||||||KCH3CH2CO2(aq)|-4.8664|-1 z,1 13,1 28r
K(Prop)2[-]|||-1||4||K(CH3CH2CO2)2-|-10.0429|-2 z,1 13,2 28r
KCH3COO(aq)||||||||-5.0211|-1 z,1 28z,1 13
La(Acac)2[+]||complexe|1||4|||8|1 14,2 290
La(Acac)3(aq)||complexe||||||10.8|1 14,3 290
La(Acac)[2+]||complexe|2||4|||4.6|1 14,1 290
La(But)2[+]|||1||4||La(CH3(CH2)2CO2)2+|-5.1758|-2 z,1 14,2 282
La(But)[2+]|||2||4.5||La(CH3(CH2)2CO2)++|-2.2078|-1 z,1 282,1 14
La(CH3COO)2[+]|||1||4|||3.3|1 14,2 2gj
La(CH3COO)3(aq)||||||||3|1 14,3 2gj
La(CH3COO)4[-]||complexe|-1||4|||2.9|1 14,4 2gj
La(EDTA)[-]||complexe|-1||4|||15.7|1 14,1 2g8
La(For)2[+]|||1||4||La(CHO2)2+|-3.0163|-2 z,1 14,2 28i
La(For)[2+]|||2||4.5||La(CHO2)++|-1.123|-1 z,1 28i,1 14
La(Lac)[2+]|||2||4.5|||-0.5226|-1 z,1 14,1 28e
La(o-Phtalate)2[-]||complexe|-1||4|||3.9|1 14,2 2q2
La(Prop)2[+]|||1||4||La(CH3CH2CO2)2+|-5.4829|-2 z,1 14,2 28r
La(Prop)[2+]|||2||4.5||La(CH3CH2CO2)++|-2.3764|-1 z,1 14,1 28r
LaCH3COO[2+]|||2||4.5|||2|1 14,1 2gj
Lactate[-]||acide|-1|38.8|4||C3H5O3-|-3.8629|-1 z,1 28e
Leucine(aq)||aminoacide|||||C6H13NO2|-217.208|-3 1h,-2 pj,2 s,3 2je
Leucylglycine(aq)||aminoacide|||||C8H16N2O3|-219.635|-3 1h,-2 pj,1 s,4 2je
Li(CH3COO)2[-]|||-1||4|||-9.2674|-2 z,1 15,2 28z
Li(EDTA)[3-]||complexe|-3||4|||2.8|1 15,1 2g8
Li(Lac)(aq)||||||||-3.6628|-1 z,1 28e,1 15
LiCH3COO(aq)||||||||-4.4589|-1 z,1 28z,1 15
Lu(CH3COO)2[+]|||1||4|||-4.9625|-2 z,1 16,2 28z
Lu(CH3COO)3(aq)||||||||-8.3489|-3 z,1 16,3 28z
Lu(Lac)[2+]|||2||4.5||LuCH3CH2OCO2++|-0.0132|-1 z,1 28e,1 16
LuCH3COO[2+]|||2||4.5|||-2.1037|-1 z,1 28z,1 16
m-Cresol(aq)||alcool|||||C7H8O(aq)|8.3563|0.5 2gm,1 2ra
m-Toluate[-]||acide|-1||4||C8H7O2-|-4.2588|-1 z,1 28f
Malonate[2-]||acide|-2|63.5|4||C3H2O4--|-5.6955|-1 z,1 2jl
Methanamine(aq)||amid_amin|||||CH3NH2|-115.5483|-1.5 1h,1 z,1 t,1 pj
Methane(aq)||alc|||||CH4|-144.141|-2 1h,1 z,1 t,1 s
Methanol(aq)||alcool|||||CH3OH|-5.8339|0.5 2gk,0.5 s
Methionine(aq)||aminoacide|||||C5H11NO2S|-91.0203|-1.75 1h,-1.5 pj,0.5 s,1 z,1 kc,2.5 2je
Mg(Acac)2(aq)||complexe||||||5.5|1 17,2 290
Mg(Acac)[+]||complexe|1||4|||3.2|1 17,1 290
Mg(Ala)2(aq)|||||||Mg(C3H6NO2)2(aq)|-17.4998|-2 z,1 17,2 29n
Mg(Ala)[+]|||1||4||Mg(C3H6NO2)+|-8.4047|-1 z,1 29n,1 17
Mg(Alan)2(aq)|||||||Mg(C3H6NO2)2(aq)|-17.4998|-2 z,1 17,2 29n
Mg(Alan)[+]|||1||4||Mg(C3H6NO2)+|-8.4047|-1 z,1 29n,1 17
Mg(But)2(aq)|||||||Mg(CH3(CH2)2CO2)2(aq)|-8.9654|-2 z,1 17,2 282
Mg(But)[+]|||1||4||Mg(CH3(CH2)2CO2)+|-4.2778|-1 z,1 282,1 17
Mg(dipyridine)[2+]||complexe|2||4|||0.5|1 17,1 275
Mg(EDTA)[2-]||complexe|-2||4|||8.7|1 17,1 2g8
Mg(For)2(aq)|||||||Mg(CHO2)2(aq)|-5.2058|-2 z,1 17,2 28i
Mg(For)[+]|||1||4||Mg(CHO2)+|-2.3229|-1 z,1 28i,1 17
Mg(Gly)2(aq)|||||||Mg(C2H4NO2)2(aq)|-13.0966|-2 z,1 17,2 2je
Mg(Gly)[+]|||1||4||Mg(C2H4NO2)+|-6.328|-1 z,1 2je,1 17
Mg(Glyc)2(aq)|||||||Mg(CH3OCO2)2(aq)|-5.3671|-2 z,1 17,2 28b
Mg(Glyc)[+]|||1||4||Mg(CH3OCO2)+|-2.5039|-1 z,1 28b,1 17
Mg(H2Citrate)[+]||complexe|1||4|||7.1|1 17,1 z,1 2jz
Mg(HCitrate)(aq)||complexe||||||2.8|1 17,1 2jz
Mg(Htartrate)[+]||complexe|1||4|||4.65|1 17,1 z,1 2su
Mg(Lac)2(aq)|||||||Mg(CH3CH2OCO2)2(aq)|-5.3356|-2 z,1 17,2 28e
Mg(Lac)[+]|||1||4||Mg(CH3CH2OCO2)+|-2.493|-1 z,1 28e,1 17
Mg(Nta)[-]||complexe|-1||4|||5.4|1 17,1 2q0
Mg(o-phénantroline)[2+]||complexe|2||4|||1.5|1 2q3,1 17
Mg(Prop)2(aq)|||||||Mg(CH3CH2CO2)2(aq)|-8.7726|-2 z,1 17,2 28r
Mg(Prop)[+]|||1||4||Mg(CH3CH2CO2)+|-4.1767|-1 z,1 17,1 28r
Mg(tartrate)(aq)||complexe||||||1.2|1 17,1 2su
MgC2O4(aq)||||||||4.1|1 17,1 2q7
MgCH3COO[+]|||1||4|||0.5|1 17,1 2gj
Mn(Acac)2(aq)||complexe||||||6.6|1 18,2 290
Mn(Acac)[+]||complexe|1||4|||3.8|1 18,1 290
Mn(Ala)2(aq)|||||||Mn(C3H6NO2)2(aq)|-15.119|-2 z,1 18,2 29n
Mn(Ala)[+]|||1||4||Mn(C3H6NO2)+|-7.5646|-1 z,1 29n,1 18
Mn(Alan)2(aq)|||||||Mn(C3H6NO2)2(aq)|-15.119|-2 z,1 18,2 29n
Mn(Alan)[+]|||1||4||Mn(C3H6NO2)+|-105.48|-1 z,1 29n,1 18
Mn(But)2(aq)|||||||Mn(CH3(CH2)2CO2)2(aq)|-8.1752|-2 z,1 18,2 282
Mn(But)[+]|||1||4||Mn(CH3(CH2)2CO2)+|-4.0477|-1 z,1 282,1 18
Mn(C2O4)2[-]||complexe|-1||4|||16.6|1 o3,2 2q7
Mn(C2O4)2[2-]|||-2||3|||5.6|1 18,2 2q7
Mn(C2O4)3[3-]||complexe|-3||4|||19.4|1 o3,3 2q7
Mn(CH3COO)2(aq)||||||||1.4|1 18,2 2gj
Mn(dipyridine)2[2+]||complexe|2||4|||4.6|1 18,2 275
Mn(dipyridine)3[2+]||complexe|2||4|||6.3|1 18,3 275
Mn(dipyridine)[2+]||complexe|2||4|||2.5|1 18,1 275
Mn(EDTA)[-]||complexe|-1||4|||24.9|1 o3,1 2g8
Mn(EDTA)[2-]|||-2||3||Mn((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[2-]|13.8|1 18,1 2g8
Mn(For)2(aq)|||||||Mn(CHO2)2(aq)|-5.156|-2 z,1 18,2 28i
Mn(For)[+]|||1||4||Mn(CHO2)+|-2.493|-1 z,1 28i,1 18
Mn(Gly)2(aq)|||||||Mn(C2H4NO2)2(aq)|-13.3664|-2 z,1 18,2 2je
Mn(Gly)[+]|||1||4||Mn(C2H4NO2)+|-6.5582|-1 z,1 2je,1 18
Mn(Glyc)2(aq)|||||||Mn(CH3OCO2)2(aq)|-5.6771|-2 z,1 18,2 28b
Mn(Glyc)[+]|||1||4||Mn(CH3OCO2)+|-2.6916|-1 z,1 28b,1 18
Mn(H2Citrate)[+]||complexe|1||4|||8|1 18,1 z,1 2jz
Mn(HCitrate)(aq)||complexe||||||3.4|1 18,1 2jz
Mn(Lac)2(aq)|||||||Mn(CH3CH2OCO2)2(aq)|-5.6654|-2 z,1 18,2 28e
Mn(Lac)[+]|||1||4||Mn(CH3CH2OCO2)+|-2.8727|-1 z,1 28e,1 18
Mn(Nta)[-]||complexe|-1||4|||7.4|1 18,1 2q0
Mn(o-phénantroline)2[2+]||complexe|2||4|||7.2|2 2q3,1 18
Mn(o-phénantroline)3[2+]||complexe|2||4|||10.4|3 2q3,1 18
Mn(o-phénantroline)[2+]||complexe|2||4|||4.1|1 2q3,1 18
Mn(Prop)2(aq)|||||||Mn(CH3CH2CO2)2(aq)|-8.1928|-2 z,1 18,2 28r
Mn(Prop)[+]|||1||4||Mn(CH3CH2CO2)+|-4.0565|-1 z,1 18,1 28r
Mn(salicylate)2(aq)|||||4|||9.8|1 18,2 2ry
Mn(salicylate)[+]|||1||4|||5.9|1 18,1 2ry
MnC2O4(aq)||||||||2.7|1 18,1 2q7
MnC2O4[+]||complexe|1||4|||10|1 o3,1 2q7
MnCH3COO[+]|||1||4|||0.5|1 18,1 2gj
MnEn2[2+]||complexe|2||4|||4.79|1 18,2 2g9
MnEn3[2+]||complexe|2||4|||5.67|1 18,3 2g9
MnEn[2+]||complexe|2||4|||2.73|1 18,1 2g9
Méthanal(aq)||aldehyd_cetone|||||HCHO|-58.8839|-0.5 2gm,-0.5 1h,1 28z
Méthanoate[-]||acide|-1|54.6|3.5||HCOO-|-3.753|-1 z,1 28i
n-Butane(aq)||alc|||||C4H10|37.2783|-1 s,0.5 1h,2 2gi
n-Butylbenzene(aq)||benzene|||||C6H5C4H9|-220.135|-3 1h,5 2au,6 s
n-Heptane(aq)||alc|||||C7H16|92.7919|-2.5 s,1.25 1h,3.5 2gi
n-Heptylbenzene(aq)||benzene|||||C6H5C7H15|-392.818|-5.25 1h,6.5 2au,10.5 s
n-Hexane(aq)||alc|||||C6H14|74.218|-2 s,1 1h,3 2gi
n-Hexylbenzene(aq)||benzene|||||C6H5C6H13|-111.699|-1.5 1h,2 2au,3 s
n-Octane(aq)||alc|||||C8H18|111.322|-3 s,1.5 1h,4 2gi
n-Octylbenzene(aq)||benzene|||||C6H5C8H17|-450.1|-6 1h,7 2au,12 s
n-Pentane(aq)||alc|||||C5H12|55.82|-1.5 s,0.75 1h,2.5 2gi
n-Pentylbenzene(aq)||benzene|||||C6H5C5H11|-277.528|-3.75 1h,5.5 2au,7.5 s
n-Propylbenzene(aq)||benzene|||||C6H5C3H7|-54.365|-0.75 1h,1.5 2au,1.5 s
Na(But)(aq)|||||||Na(CH3(CH2)2CO2)(aq)|-4.788|-1 z,1 282,1 1a
Na(But)2[-]|||-1||4||Na(CH3(CH2)2CO2)2-|-9.8956|-2 z,1 1a,2 282
Na(CH3COO)2[-]|||-1||4|||-9.9989|-2 z,1 1a,2 28z
Na(EDTA)[3-]||complexe|-3||4|||1.7|1 1a,1 2g8
Na(For)(aq)|||||||Na(CHO2)(aq)|-3.7031|-1 z,1 28i,1 1a
Na(For)2[-]|||-1||4||Na(CHO2)2-|-7.7362|-2 z,1 1a,2 28i
Na(Glyc)(aq)|||||||Na(CH3OCO2)(aq)|-3.7838|-1 z,1 28b,1 1a
Na(Glyc)2[-]|||-1||4||Na(CH3OCO2)2-|-7.7076|-2 z,1 1a,2 28b
Na(Lac)(aq)|||||||Na(CH3CH2OCO2)(aq)|-3.8131|-1 z,1 28e,1 1a
Na(Lac)2[-]|||-1||4||Na(CH3CH2OCO2)2-|-7.7559|-2 z,1 1a,2 28e
Na(o-Phtalate)[-]|||-1||4|||0.7|1 1a,1 2q2
Na(Prop)(aq)|||||||Na(CH3CH2CO2)(aq)|-4.8466|-1 z,1 1a,1 28r
Na(Prop)2[-]|||-1||4||Na(CH3CH2CO2)2-|-10.0026|-2 z,1 1a,2 28r
NaCH3COO(aq)||||||||-4.8606|-1 z,1 28z,1 1a
Nd(CH3COO)2[+]|||1||4|||-4.9771|-2 z,1 1c,2 28z
Nd(CH3COO)3(aq)||||||||-8.2976|-3 z,1 1c,3 28z
NdCH3COO[2+]|||2||4.5|||-2.0891|-1 z,1 28z,1 1c
NH4(CH3COO)2[-]|||-1||4|||-0.1928|-1 z,1 pj,2 28z
NH4CH3COO(aq)||||||||4.6964|1 28z,1 pj
Ni(Acac)2(aq)||complexe||||||9.8|1 1e,2 290
Ni(Acac)3[-]||complexe|-1||4|||11.9|1 1e,3 290
Ni(Acac)[+]||complexe|1||4|||5.5|1 1e,1 290
Ni(Ala)2(aq)|||||||Ni(C3H6NO2)2(aq)|-10.2291|-2 z,1 1e,2 29n
Ni(Ala)[+]|||1||4||Ni(C3H6NO2)+|-4.5249|-1 z,1 29n,1 1e
Ni(Alan)2(aq)|||||||Ni(C3H6NO2)2(aq)|-10.2291|-2 z,1 1e,2 29n
Ni(Alan)[+]|||1||4||Ni(C3H6NO2)+|-4.5249|-1 z,1 29n,1 1e
Ni(But)2(aq)|||||||Ni(CH3(CH2)2CO2)2(aq)|-6.7459|-2 z,1 1e,2 282
Ni(But)[+]|||1||4||Ni(CH3(CH2)2CO2)+|-3.0676|-1 z,1 282,1 1e
Ni(C2O4)2[2-]|||-2||3|||7.2|1 1e,2 2q7
Ni(C2O4)3[4-]||complexe|-4||4|||8.5|1 1e,3 2q7
Ni(CH3COO)2(aq)||||||||1.25|1 1e,2 2gj
Ni(Citrate)[-]||complexe|-1||4|||14.3|1 1e,1 2d7
Ni(dipyridine)2[2+]||complexe|2||4|||13.9|1 1e,2 275
Ni(dipyridine)3[2+]||complexe|2||4|||20.1|1 1e,3 275
Ni(dipyridine)[2+]||complexe|2||4|||7.1|1 1e,1 275
Ni(EDTA)[2-]|||-2||3||Ni((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[2-]|18.6|1 1e,1 2g8
Ni(For)2(aq)|||||||Ni(CHO2)2(aq)|-4.4061|-2 z,1 1e,2 28i
Ni(For)[+]|||1||4||Ni(CHO2)+|-1.8831|-1 z,1 28i,1 1e
Ni(Gly)2(aq)|||||||Ni(C2H4NO2)2(aq)|-8.5065|-2 z,1 1e,2 2je
Ni(Gly)[+]|||1||4||Ni(C2H4NO2)+|-3.6482|-1 z,1 2je,1 1e
Ni(Glyc)2(aq)|||||||Ni(CH3OCO2)2(aq)|-3.657|-2 z,1 1e,2 28b
Ni(Glyc)[+]|||1||4||Ni(CH3OCO2)+|-1.5738|-1 z,1 28b,1 1e
Ni(H2Citrate)[+]||complexe|1||4|||9|1 1e,1 z,1 2jz
Ni(HCitrate)(aq)||complexe||||||4.8|1 1e,1 2jz
Ni(Lac)2(aq)|||||||Ni(CH3CH2OCO2)2(aq)|-4.7961|-2 z,1 1e,2 28e
Ni(Lac)[+]|||1||4||Ni(CH3CH2OCO2)+|-2.2731|-1 z,1 28e,1 1e
Ni(Nta)[-]||complexe|-1||4|||11.2|1 1e,1 2q0
Ni(o-phénantroline)2[2+]||complexe|2||4|||17.1|2 2q3,1 1e
Ni(o-phénantroline)3[2+]||complexe|2||4|||24.8|3 2q3,1 1e
Ni(o-phénantroline)[2+]||complexe|2||4|||8.8|1 2q3,1 1e
Ni(Prop)2(aq)|||||||Ni(CH3CH2CO2)2(aq)|-7.4532|-2 z,1 1e,2 28r
Ni(Prop)[+]|||1||4||Ni(CH3CH2CO2)+|-3.4561|-1 z,1 1e,1 28r
Ni(salicylate)2(aq)|||||4|||11.8|1 1e,2 2ry
Ni(salicylate)[+]|||1||4|||7|1 1e,1 2ry
NiC2O4(aq)||||||||4.1|1 1e,1 2q7
NiCH3COO[+]|||1||4|||0.7|1 1e,1 2gj
NiEn2[2+]|||2||3||Ni(NH2CH2CH2NH2)2[2+]|14.06|1 1e,2 2g9
NiEn3[2+]|||2||3||Ni(NH2CH2CH2NH2)3[2+]|18.59|1 1e,3 2g9
NiEn[2+]|||2||3||Ni(NH2CH2CH2NH2)[2+]|7.66|1 1e,1 2g9
Nonanal(aq)||aldehyd_cetone|||||CH3(CH2)7CHO|-7.742|-0.5 1h,1 28z,3.5 2gm
Nonanoate[-]||acide|-1||4||C9H17O2-|-4.728|-1 z,1 28k
Nta[3-]||acide|-3||4|||-10.7|1 2kg,-1 z
o-Cresol(aq)||alcool|||||C7H8O(aq)|7.5023|0.5 2gm,1 2ra
o-Phtalate[2-]||acide|-2||4||C8O4H4|-542.834|-5 s,8 t,-7.5 1h,6 z
o-phénantroline||benzene|||||||-9 s,14 z,-16.5 1h,12 t,2 1f
o-Toluate[-]||acide|-1||4||C8H7O2-|-3.9069|-1 z,1 28l
Octanal(aq)||aldehyd_cetone|||||CH3(CH2)6CHO|-13.2506|-0.5 1h,1 28z,3 2gm
Octanoate[-]||acide|-1||4||C7H15COO-|-4.897|-1 z,1 28m
Oxalate[2-]||acide|-2|74.11|4||C2O4--|-4.2566|-1 z,1 2jm
Oxinate||acide|-1|||||-9.9|1 2q9,-1 z
Oxine|8-hydroxyquinoléine|acide|||||||-6 s,10 z,-11.5 1h,9 t,1 1f
OxineH[+]||acide|1|||||5|1 2q9,1 z
p-Cresol(aq)||alcool|||||C7H8O(aq)|6.696|0.5 2gm,1 2ra
Pb(Acac)2(aq)||complexe||||||6.6|1 1i,2 290
Pb(Acac)[+]||complexe|1||4|||4.2|1 1i,1 290
Pb(Ala)2(aq)|||||||Pb(C3H6NO2)2(aq)|-12.4897|-2 z,1 1i,2 29n
Pb(Ala)[+]|||1||4||Pb(C3H6NO2)+|-5.3649|-1 z,1 29n,1 1i
Pb(Alan)2(aq)|||||||Pb(C3H6NO2)2(aq)|-12.4904|-2 z,1 1i,2 29n
Pb(Alan)[+]|||1||4||Pb(C3H6NO2)+|-5.3649|-1 z,1 29n,1 1i
Pb(But)2(aq)|||||||Pb(CH3(CH2)2CO2)2(aq)|-6.6359|-2 z,1 1i,2 282
Pb(But)[+]|||1||4||Pb(CH3(CH2)2CO2)+|-3.0075|-1 z,1 282,1 1i
Pb(CH3COO)2(aq)||||||||3.3|1 1i,2 2gj
Pb(Citrate)[-]||complexe|-1||4|||12.3|1 1i,1 2d7
Pb(dipyridine)[2+]||complexe|2||4|||3|1 1i,1 275
Pb(EDTA)[2-]|||-2||3||Pb((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[2-]|18|1 1i,1 2g8
Pb(For)2(aq)|||||||Pb(CHO2)2(aq)|-4.3658|-2 z,1 1i,2 28i
Pb(For)[+]|||1||4||Pb(CHO2)+|-1.8633|-1 z,1 28i,1 1i
Pb(Gly)2(aq)|||||||Pb(C2H4NO2)2(aq)|-10.6968|-2 z,1 1i,2 2je
Pb(Gly)[+]|||1||4||Pb(C2H4NO2)+|-4.3086|-1 z,1 2je,1 1i
Pb(Glyc)2(aq)|||||||Pb(CH3OCO2)2(aq)|-3.5873|-2 z,1 1i,2 28b
Pb(Glyc)[+]|||1||4||Pb(CH3OCO2)+|-1.5335|-1 z,1 28b,1 1i
Pb(H2Citrate)[+]||complexe|1||4|||11.2|1 1i,1 z,1 2jz
Pb(HCitrate)(aq)||complexe||||||5.2|1 1i,1 2jz
Pb(Lac)2(aq)|||||||Pb(CH3CH2OCO2)2(aq)|-3.676|-2 z,1 1i,2 28e
Pb(Lac)[+]|||1||4||Pb(CH3CH2OCO2)+|-1.5833|-1 z,1 28e,1 1i
Pb(Nta)[-]||complexe|-1||4|||11.8|1 1i,1 2q0
Pb(o-Phtalate)(aq)||complexe||||||3.4|1 1i,1 2q2
Pb(o-Phtalate)2[2-]||complexe|-2||4|||3.4|1 1i,2 2q2
Pb(o-phénantroline)2[2+]||complexe|2||4|||7.5|2 2q3,1 1i
Pb(o-phénantroline)3[2+]||complexe|2||4|||9|3 2q3,1 1i
Pb(o-phénantroline)[2+]||complexe|2||4|||5.1|1 2q3,1 1i
Pb(Prop)2(aq)|||||||Pb(CH3CH2CO2)2(aq)|-6.1631|-2 z,1 1i,2 28r
Pb(Prop)[+]|||1||4||Pb(CH3CH2CO2)+|-2.5567|-1 z,1 1i,1 28r
Pb(tartrate)(aq)||complexe||||||3.8|1 1i,1 2su
PbCH3COO[+]|||1||4|||1.9|1 1i,1 2gj
Pd(EDTA)[2-]||complexe|-2||4|||18.5|1 1j,1 2g8
Pentanal(aq)||aldehyd_cetone|||||CH3(CH2)3CHO|-29.7176|-0.5 1h,1 28z,1.5 2gm
Phenol(aq)||alcool|||||C6H5OH|-503.643|-7 1h,6 z,6 t,-3 s
Phenolate||benzene|-1||||C6H5O[-]|-9.9|1 2ra,-1 z
Phenylalanine(aq)||aminoacide|||||C9H11NO2|-228.293|-3.5 pj,-3.25 1h,-0.5 s,4.5 2je
Pimelate[2-]||acide|-2||4||C7H10O4--|-5.4243|-1 z,1 2jn
Pr(CH3COO)2[+]|||1||4|||-4.8525|-2 z,1 1l,2 28z
Pr(CH3COO)3(aq)||||||||-8.2023|-3 z,1 1l,3 28z
PrCH3COO[2+]|||2||4.5|||-2.0451|-1 z,1 28z,1 1l
Propanal(aq)||aldehyd_cetone|||||CH3CH2CHO|-39.7891|-0.5 1h,0.5 2gm,1 28z
Propane(aq)||alc|||||C3H8|18.667|-0.5 s,0.25 1h,1.5 2gi
Propanoate[-]||acide|-1||4||C2H5COO-|-4.8892|-1 z,1 28r
Pu(Acac)2[2+]||complexe|2||4|||19.7|1 vj,2 290
Pu(Acac)3[+]||complexe|1||4|||28.1|1 vj,3 290
Pu(Acac)4(aq)||complexe||||||34.1|1 vj,4 290
Pu(Acac)[3+]||complexe|3||4|||10.6|1 vj,1 290
Pu(EDTA)||complexe||||||26|1 vj,1 2g8
Pu(EDTA)[-]||complexe|-1||4|||26|1 vi,1 2g8
PuO2(EDTA)[3-]||complexe|-3||4|||12.9|1 1n,1 2g8
Ra(CH3COO)2(aq)||||||||-7.9018|-2 z,1 1o,2 28z
Ra(HCitrate)(aq)||complexe||||||2.1|1 1o,1 2jz
Ra(tartrate)(aq)||complexe||||||1|1 1o,1 2su
RaCH3COO[+]|||1||4|||-3.709|-1 z,1 28z,1 1o
Rb(CH3COO)2[-]|||-1||4|||-9.7636|-2 z,1 1p,2 28z
Rb(EDTA)[3-]||complexe|-3||4|||0.6|1 1p,1 2g8
RbCH3COO(aq)||||||||-4.7279|-1 z,1 28z,1 1p
Salicylate[-]||acide|-1||4||C6H4(OH)(COO-)|-3|1 28s,-1 z
Sc(CH3COO)2[+]|||1||4|||-3.7237|-2 z,1 1v,2 28z
Sc(CH3COO)3(aq)||||||||-6.6777|-3 z,1 1v,3 28z
Sc(EDTA)[-]||complexe|-1||4|||23.1|1 1v,1 2g8
ScCH3COO[2+]|||2||4.5|||-1.4294|-1 z,1 28z,1 1v
Sebacate[2-]||acide|-2||4||C10H16O4--|-5.425|-1 z,1 2jo
Serine(aq)||aminoacide|||||C3H7NO3|-27.0977|-0.5 pj,-0.25 1h,0.5 s,1.5 2je
Sm(CH3COO)2[+]|||1||4|||-4.7132|-2 z,1 1y,2 28z
Sm(CH3COO)3(aq)||||||||-7.8798|-3 z,1 1y,3 28z
SmCH3COO[2+]|||2||4.5|||-1.9205|-1 z,1 28z,1 1y
Sn(EDTA)[2-]||complexe|-2||4|||18.3|1 1z,1 2g8
Sr(Ala)2(aq)|||||||Sr(C3H6NO2)2(aq)|-19.7391|-2 z,1 21,2 29n
Sr(Ala)[+]|||1||4||Sr(C3H6NO2)+|-9.6244|-1 z,1 29n,1 21
Sr(Alan)2(aq)|||||||Sr(C3H6NO2)2(aq)|-19.7391|-2 z,1 21,2 29n
Sr(Alan)[+]|||1||4||Sr(C3H6NO2)+|-9.6244|-1 z,1 29n,1 21
Sr(But)2(aq)|||||||Sr(CH3(CH2)2CO2)2(aq)|-9.716|-2 z,1 21,2 282
Sr(But)[+]|||1||4||Sr(CH3(CH2)2CO2)+|-4.6876|-1 z,1 282,1 21
Sr(EDTA)[2-]||complexe|-2||4|||8.6|1 21,1 2g8
Sr(For)2(aq)|||||||Sr(CHO2)2(aq)|-5.2857|-2 z,1 21,2 28i
Sr(For)[+]|||1||4||Sr(CHO2)+|-2.3632|-1 z,1 28i,1 21
Sr(Gly)2(aq)|||||||Sr(C2H4NO2)2(aq)|-18.1764|-2 z,1 21,2 2je
Sr(Gly)[+]|||1||4||Sr(C2H4NO2)+|-8.8283|-1 z,1 2je,1 21
Sr(Glyc)2(aq)|||||||Sr(CH3OCO2)2(aq)|-5.3971|-2 z,1 21,2 28b
Sr(Glyc)[+]|||1||4||Sr(CH3OCO2)+|-2.5237|-1 z,1 28b,1 21
Sr(HCitrate)(aq)||complexe||||||2.8|1 21,1 2jz
Sr(Lac)2(aq)|||||||Sr(CH3CH2OCO2)2(aq)|-6.0561|-2 z,1 21,2 28e
Sr(Lac)[+]|||1||4||Sr(CH3CH2OCO2)+|-2.8829|-1 z,1 28e,1 21
Sr(Prop)2(aq)|||||||Sr(CH3CH2CO2)2(aq)|-9.653|-2 z,1 21,2 28r
Sr(Prop)[+]|||1||4||Sr(CH3CH2CO2)+|-4.6568|-1 z,1 28r,1 21
SrCH3COO[+]|||1||4|||0.4|1 21,1 2gj
Suberate[2-]||acide|-2|36|4||C8H12O4--|-5.402|-1 z,1 2jp
Succinate[2-]||acide|-2|58.8|4||C4H4O4--|-5.6295|-1 z,1 2jq
Tartrate[2-]||acide|-2||4||-OOC-CHOH-CHOH-COO-|-4.34|-1 z,1 2kk
Tb(CH3COO)2[+]|||1||4|||-4.9625|-2 z,1 22,2 28z
Tb(CH3COO)3(aq)||||||||-8.3489|-3 z,1 22,3 28z
TbCH3COO[2+]|||2||4.5|||-2.1037|-1 z,1 28z,1 22
TetraglycineH|GLY-GLY-GLY-GLY|aminoacide|||||-OOC-CH2-NH-CO-CH2-NH-CO-CH2-NH-CO-CH2-NH3+|1|-3 s,12 z,-14 1h,8 t,4 1f
TetraglycineH2[+]||aminoacide|-2||||HOOC-CH2-NH-CO-CH2-NH-CO-CH2-NH-CO-CH2-NH3+|3.24|1 2sy,1 z
Tetraglycine[-]||aminoacide|-1||||-OOC-CH2-NH-CO-CH2-NH-CO-CH2-NH-CO-CH2-NH2|-7.97|1 2sy,-1 z
Th(Acac)2[2+]||complexe|2||4|||15.3|1 24,2 290
Th(Acac)3[+]||complexe|1||4|||21.2|1 24,3 290
Th(Acac)4(aq)||complexe||||||25.1|1 24,4 290
Th(Acac)[3+]||complexe|3||4|||8.3|1 24,1 290
Th(C2O4)4[4-]||complexe|-4||4|||24.5|1 24,4 2q7
Th(EDTA)||complexe||||||23.2|1 2g8,1 24
Threonine(aq)||aminoacide|||||C4H9NO3|-79.7692|-1 pj,-1 1h,1 s,2 2je
Ti(EDTA)[-]||complexe|-1||4|||21.3|1 10z,1 2g8
TiO(C2O4)2[2-]||complexe|-2||4|||9.9|1 10x,2 2q7
TiO(EDTA)[2-]||complexe|-2||4|||27.3|1 10x,1 2g8
TiOC2O4(aq)||complexe||||||6.6|1 10x,1 2q7
Tl(CH3COO)4[-]||complexe|-1||4|||15.4|1 11l,4 2gj
Tl(EDTA)[-]||complexe|-1||4|||38|1 11l,1 2g8
Tl(EDTA)[3-]||complexe|-3||4|||6.5|1 26,1 2g8
Tm(CH3COO)2[+]|||1||4|||-4.9844|-2 z,1 27,2 28z
Tm(CH3COO)3(aq)||||||||-8.3783|-3 z,1 27,3 28z
TmCH3COO[2+]|||2||4.5|||-2.1184|-1 z,1 28z,1 27
Toluene(aq)||benzene|||||C6H5CH3|-643.402|-9 1h,7 z,7 t,-3 s
Trichloroéthanoate||acide|-1||4||Cl3C-COO[-]|-0.7|1 28x,-1 z
Tryptophan(aq)||aminoacide|||||C11H12N2O2|-226.712|-3.5 pj,-3.25 1h,-2.5 s,5.5 2je
Tyrosine(aq)||aminoacide|||||C9H11NO3|-199.136|-3.5 pj,-2.75 1h,-0.5 s,4.5 2je
U(Acac)2[2+]||complexe|2||4|||17|1 148,2 290
U(Acac)3[+]||complexe|1||4|||23.4|1 148,3 290
U(Acac)4(aq)||complexe||||||29.5|1 148,4 290
U(Acac)[3+]||complexe|3||4|||8.6|1 148,1 290
U(EDTA)||complexe||||||25.8|1 148,1 2g8
Undecanoate[-]||acide|-1||4||C11H21O2-|-4.926|-1 z,1 28y
UO2(Acac)2(aq)||complexe||||||13.6|1 28,2 290
UO2(Acac)[+]||complexe|1||4|||7.4|1 28,1 290
UO2(CH3COO)2(aq)||complexe||||||4.4|1 28,2 2gj
UO2(CH3COO)3[-]||complexe|-1||4|||6.3|1 28,3 2gj
UO2(EDTA)[2-]||complexe|-2||4|||10.4|1 28,1 2g8
UO2(HC2O4)2(aq)||complexe||||||9.5|1 28,2 z,2 2q7
UO2(HCitrate)(aq)||complexe||||||8.2|1 28,1 2jz
UO2(HCitrate)2[2-]||complexe|-2||4|||10.8|1 28,2 2jz
UO2(salicylate)[+]|||1||4|||13.4|1 28,1 2ry
UO2CH3COO[+]||complexe|1||4|||2.4|1 28,1 2gj
UO2HC2O4[+]||complexe|1||4|||6.65|1 28,1 z,1 2q7
V(EDTA)[-]||complexe|-1||4|||25.9|1 14v,1 2g8
V(EDTA)[2-]||complexe|-2||4|||12.7|1 14u,1 2g8
Valine(aq)||aminoacide|||||C5H11NO2|-161.7|-2.25 1h,-1.5 pj,1.5 s,2.5 2je
VO(C2O4)2[2-]||complexe|-2||4|||12.5|1 14s,2 2q7
VO(EDTA)[2-]||complexe|-2||4|||18.8|1 2g8,1 14s
VO(o-phénantroline)2[2+]||complexe|2||4|||9.7|2 2q3,1 14s
VO(o-phénantroline)[2+]||complexe|2||4|||5.5|1 2q3,1 14s
VO2(EDTA)[3-]||complexe|-3||4|||15.5|1 2g8,1 29
Y(Acac)2[+]||complexe|1||4|||10.2|1 2d,2 290
Y(Acac)3(aq)||complexe||||||12.8|1 2d,3 290
Y(Acac)[2+]||complexe|2||4|||5.9|1 2d,1 290
Y(C2O4)2[-]||complexe|-1||4|||8.2|1 2d,2 2q7
Y(C2O4)3[3-]||complexe|-3||4|||9.8|1 2d,3 2q7
Y(CH3COO)2[+]|||1||4|||-4.9844|-2 z,1 2d,2 28z
Y(CH3COO)3(aq)||||||||-8.3783|-3 z,1 2d,3 28z
Y(EDTA)[-]||complexe|-1||4|||18.2|1 2g8,1 2d
Yb(But)2[+]|||1||4||Yb(CH3(CH2)2CO2)2+|-5.046|-2 z,1 2c,2 282
Yb(But)[2+]|||2||4.5||Yb(CH3(CH2)2CO2)++|-2.1382|-1 z,1 282,1 2c
Yb(CH3COO)2[+]|||1||4|||-5.131|-2 z,1 2c,2 28z
Yb(CH3COO)3(aq)||||||||-8.5688|-3 z,1 2c,3 28z
Yb(For)2[+]|||1||4||Yb(CHO2)2+|-2.8858|-2 z,1 2c,2 28i
Yb(For)[2+]|||2||4.5||Yb(CHO2)++|-1.0533|-1 z,1 28i,1 2c
Yb(Prop)2[+]|||1||4||Yb(CH3CH2CO2)2+|-5.3927|-2 z,1 2c,2 28r
Yb(Prop)[2+]|||2||4.5||Yb(CH3CH2CO2)++|-2.3266|-1 z,1 28r,1 2c
YbCH3COO[2+]|||2||4.5|||-2.199|-1 z,1 28z,1 2c
YC2O4[+]||complexe|1||4|||5.1|1 2d,1 2q7
YCH3COO[2+]|||2||4.5|||-2.1184|-1 z,1 28z,1 2d
Z-C4O4H2[2-]||acide|-2|||||-6.59|1 2uv,-1 z
Z-C4O4H3[-]||acide|-1|||||-1.83|1 28h,-1 z
Zn(Acac)2(aq)||complexe||||||8.2|1 2e,2 290
Zn(Acac)[+]||complexe|1||4|||4.6|1 2e,1 290
Zn(Ala)2(aq)|||||||Zn(C3H6NO2)2(aq)|-11.4994|-2 z,1 2e,2 29n
Zn(Ala)[+]|||1||4||Zn(C3H6NO2)+|-5.4147|-1 z,1 29n,1 2e
Zn(Alan)2(aq)|||||||Zn(C3H6NO3)2(aq)|-11.4994|-2 z,1 2e,2 29n
Zn(Alan)[+]|||1||4||Zn(C3H6NO2)+|-5.4147|-1 z,1 29n,1 2e
Zn(But)2(aq)|||||||Zn(CH3(CH2)2CO2)2(aq)|-7.2956|-2 z,1 2e,2 282
Zn(But)[+]|||1||4||Zn(CH3(CH2)2CO2)+|-3.3682|-1 z,1 282,1 2e
Zn(C2O4)2[2-]|||-2||3|||6|1 2e,2 2q7
Zn(CH3COO)2(aq)||||||||2.1|1 2e,2 2gj
Zn(Citrate)[-]||complexe|-1||4|||11.4|1 2e,1 2d7
Zn(dipyridine)2[2+]||complexe|2||4|||9.8|1 2e,2 275
Zn(dipyridine)3[2+]||complexe|2||4|||13.5|1 2e,3 275
Zn(dipyridine)[2+]||complexe|2||4|||5.4|1 2e,1 275
Zn(EDTA)[2-]|||-2||3||Zn((O2CCH2)(O2CCH2)NCH2CH2N(CH2CO2)(CH2CO2))[2-]|16.7|1 2e,1 2g8
Zn(For)2(aq)|||||||Zn(CHO2)2(aq)|-4.5857|-2 z,1 2e,2 28i
Zn(For)3[-]|||-1||4||Zn(CHO2)3-|-10.7706|-3 z,1 2e,3 28i
Zn(For)4[2-]|||-2||4||Zn(CHO2)4--|-14.2746|-4 z,1 2e,4 28i
Zn(For)[+]|||1||4||Zn(CHO2)+|-1.9828|-1 z,1 28i,1 2e
Zn(Gly)2(aq)|||||||Zn(C2H4NO2)2(aq)|-9.7468|-2 z,1 2e,2 2je
Zn(Gly)[+]|||1||4||Zn(C2H4NO2)+|-4.398|-1 z,1 2je,1 2e
Zn(Glyc)2(aq)|||||||Zn(CH3OCO2)2(aq)|-3.4371|-2 z,1 2e,2 28b
Zn(Glyc)[+]|||1||4||Zn(CH3OCO2)+|-1.4536|-1 z,1 28b,1 2e
Zn(H2Citrate)[+]||complexe|1||4|||8.7|1 2e,1 z,1 2jz
Zn(HC2O4)2(aq)||complexe||||||10.8|2 z,1 2e,2 2q7
Zn(HCitrate)(aq)||complexe||||||4.5|1 2e,1 2jz
Zn(Htartrate)[+]||complexe|1||4|||4.5|1 2e,1 z,1 2su
Zn(Lac)2(aq)|||||||Zn(CH3CH2OCO2)2(aq)|-3.9758|-2 z,1 2e,2 28e
Zn(Lac)[+]|||1||4||Zn(CH3CH2OCO2)+|-1.6632|-1 z,1 28e,1 2e
Zn(Nta)[-]||complexe|-1||4|||10.6|1 2e,1 2q0
Zn(o-phénantroline)2[2+]||complexe|2||4|||12.5|2 2q3,1 2e
Zn(o-phénantroline)3[2+]||complexe|2||4|||17|3 2q3,1 2e
Zn(o-phénantroline)[2+]||complexe|2||4|||6.4|1 2q3,1 2e
Zn(Prop)2(aq)|||||||Zn(CH3CH2CO2)2(aq)|-7.8029|-2 z,1 2e,2 28r
Zn(Prop)[+]|||1||4||Zn(CH3CH2CO2)+|-3.6467|-1 z,1 28r,1 2e
Zn(salicylate)[+]|||1||4|||6.9|1 2e,1 2ry
Zn(tartrate)(aq)||complexe||||||2.4|1 2e,1 2su
ZnC2O4(aq)||||||||3.7|1 2e,1 2q7
ZnCH3COO[+]|||1||4|||1.3|1 2e,1 2gj
ZnEn2[2+]|||2||3||Zn(NH2CH2CH2NH2)2[2+]|10.37|1 2e,2 2g9
ZnEn3[2+]|||2||3||Zn(NH2CH2CH2NH2)3[2+]|12.08|1 2e,3 2g9
ZnEn[2+]|||2||3||Zn(NH2CH2CH2NH2)[2+]|5.71|1 2e,2 2g9
ZnHC2O4[+]||complexe|1||4|||5.6|1 z,1 2e,1 2q7
Zr(Acac)2[2+]||complexe|2||4|||16|1 2f,2 290
Zr(Acac)3[+]||complexe|1||4|||23.2|1 2f,3 290
Zr(Acac)4(aq)||complexe||||||30.1|1 2f,4 290
Zr(Acac)[3+]||complexe|3||4|||8.4|1 2f,1 290
Zr(EDTA)||complexe||||||29|1 2g8,1 2f
(HOOC)-(CH2)-(CH)-(NH3+)(COOH)|Acide conjugué acide aspartique pour COOH|aminoacide|1|||||1.88|1 27z,1 z
(COO-)-(CH2)-(CH)-(NH3+)(COO-)|Base conjuguée de l'acide aspartique pour COOH|aminoacide|-1|||||-3.65|1 27z,-1 z
(COO-)-(CH2)-(CH)-(NH2)(COO-)|Base conjugué par NH3+ de la base conjuguée de l'acide aspartique pour COOH|aminoacide|-2|||||-9.6|1 2w9,-1 z
Co(o-phénantroline)3[3+]||complexe|3|||||44.4|3 2q3,1 9x
Acide gluconique|Acide 2,3,4,5,6-pentahydroxyhexanoïque|acide|||||HOCH2(CHOH)4COOH||6 z,-5.5 1h,6 t
Ion gluconate||acide|-1||||HOCH2(CHOH)4COO-|-3.86|1 2wc,-1 z
Mannitol|hexane-1,2,3,4,5,6-hexol|alcool|||||C6H14O6||1 s,6 z,-6.5 1h,6 t
BMa2[-]|Complexe borate mannitol|complexe|-1|||||4.7|-2 s,1 60,2 2we
Glycérol||alcool||||| HOH2C–CHOH–CH2OH||1 s,3 z,-3.5 1h,3 t
Butylammonium||amid_amin|1||||CH3(CH2)3NH3[+]|10.6|1 26h,1 z`
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
