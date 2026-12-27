// veidivatn.js
// Gagnvirka vatnið á veiðisíðunni: þversnið af vatninu, þriggja daga spá og sumarið í heild.
//
// Spáin sjálf er reiknuð í forecast-engine.js eftir stillingum í forecast-config.js. Hér er
// hún keyrð fyrir hvern hálftíma og teiknuð. Hliðrun mýsins er reiknuð í aetisdagatal.js.
// Notar líka formatFetchedNote, fetchBlikaForecast, fetchHistoricalCloud og merkiToCloud úr script.js.
// Til að prófa aðra dagsetningu: settu window.VEIDI_NOW = "2027-05-10T21:00Z" á undan þessari skrá.

(function () {
  if (!document.getElementById("lv-stage")) return;
  if (typeof SunCalc === "undefined") {
    document.getElementById("lv-stage").hidden = true;
    const fail = document.getElementById("lv-fail");
    fail.textContent = "Ekki tókst að hlaða spánni. Reyndu að endurhlaða síðuna.";
    fail.hidden = false;
    return;
  }
  const GLSL = `precision highp float;
uniform vec2 R,C;uniform float Z,HH,WW,SF,t,E,SN,DP,SX,SY,CL,WI,NI;uniform vec4 MN;uniform sampler2D B;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+3.7));}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=h2(i+g);float d=length(g+o*.8+.1-f);if(d<a){b=a;a=d;id=h1(i+g+9.);}else if(d<b)b=d;}return vec3(a,b-a,id);}
float bed(float x){vec4 c=texture2D(B,vec2(clamp(x/WW,.001,.999),.5));return((c.r*255.+c.g)/256.*1.5-.25)*HH;}
float ca(vec2 p){float a=n2(p+vec2(t*.35,t*.12)),b=n2(p*1.3-vec2(t*.28,-t*.2)+7.);return pow(1.-abs(a-b),9.);}
void main(){
 vec2 q=gl_FragCoord.xy/R;q.y=1.-q.y;vec2 s=q*R/DP;vec2 p=s/Z+C;
 float k=HH/680.,sf=SF+k*(1.+WI*2.6)*(sin(p.x*.022/k+t*1.1)*1.9+sin(p.x*.009/k-t*.7)*2.2+sin(p.x*.051/k+t*1.9)*.7);
 float by=bed(p.x),ev=E;vec3 c;
 float sy=clamp(p.y/SF,0.,1.),px=p.x-C.x*.55;
 vec3 sk=mix(mix(vec3(.36,.58,.74),vec3(.86,.92,.92),pow(sy,1.25)),mix(vec3(.17,.23,.40),mix(vec3(.80,.43,.40),vec3(1.,.76,.42),smoothstep(.55,1.,sy)),smoothstep(.05,.85,sy)),ev);
 float cl=fb(vec2(px*.0032/k+t*.006,p.y*.017/k+2.));cl=smoothstep(.46,.78,cl)*(1.-.35*sy);sk=mix(sk,mix(vec3(.98),mix(vec3(.98,.60,.45),vec3(.45,.36,.50),1.-sy),ev),cl*.6);
 vec2 sp=vec2(C.x*.45+R.x/DP/Z*SX,SY*SF);float sd=length((p-vec2(C.x*.55,0.))-sp+vec2(C.x*.0,0.))/HH;
 sk+=mix(vec3(.25,.25,.2),vec3(1.,.55,.22),ev)*exp(-sd*mix(3.5,7.,ev))*.75*(1.-.75*CL);sk=mix(sk,mix(vec3(.50,.56,.60),vec3(.70,.74,.76),sy)*(.82+.4*fb(vec2(px*.004/k,p.y*.012/k))),CL*(1.-.35*ev));vec3 hz=sk;sk=mix(sk,vec3(1.,.93,.74),min(1.,ev*1.6)*(1.-CL)*(1.-NI)*smoothstep(.034,.028,sd));
 if(p.y<sf){c=sk;
  for(int i=0;i<3;i++){float fi=float(i),x=(p.x-C.x*(.5-.17*fi))/k;float r=fb(vec2(x*(.0042+.002*fi)+fi*31.7,fi*5.))*1.25-.16;float hh=SF*(1.-(.50-.15*fi)*r-.03);
   if(p.y>hh-1.2/Z){float aa=smoothstep(-1.2/Z,.8/Z,p.y-hh);float up=(p.y-hh)/SF;vec3 m=mix(mix(vec3(.42,.52,.60),vec3(.37,.42,.36),fi*.5),mix(vec3(.46,.33,.42),vec3(.20,.20,.22),fi*.5),ev);float rk=fb(vec2(x*.03,p.y*.07/k+x*.012)+fi*9.);m*=.84+.36*rk;
    if(i<2){float sn=smoothstep(.02,-.03,up-(.16*SN-.03)+(rk-.5)*.16)*step(.02,SN);m=mix(m,mix(vec3(.95,.97,.98),vec3(.98,.72,.66),ev),sn*.9);}
    c=mix(c,mix(m,hz,.30-.13*fi),aa);}}
  vec3 sc=mix(vec3(.80,.94,.93),vec3(1.,.74,.48),ev);c=mix(c,sc,smoothstep(-1.6/Z,0.,p.y-sf)*.8);
 }else{
  float d=(p.y-sf)/(HH-SF),l=mix(1.,.50,ev);
  c=mix(mix(vec3(.43,.80,.80),vec3(.10,.46,.56),smoothstep(0.,.36,d)),vec3(.012,.115,.19),smoothstep(.22,1.05,d));
  c=mix(c,c*vec3(.50,.52,.72)+vec3(.16,.07,.02)*exp(-d*7.),ev);
  float sl=mix(.32,1.1,ev),rx=(p.x+(p.y-sf)*sl)/k;float ry=pow(n2(vec2(rx*.016,t*.16)),2.6)*.8+pow(n2(vec2(rx*.045+9.,t*.25)),4.)*.6;
  c+=mix(vec3(.55,.80,.72),vec3(.95,.52,.25),ev)*ry*exp(-d*mix(2.3,4.2,ev))*mix(.42,.34,ev);
  float sh=exp(-(p.y-sf)/(5.*k));c+=mix(vec3(.5,.66,.64),vec3(1.,.66,.38),ev)*sh*(.22+.4*n2(vec2(p.x*.05/k-t,t*.8)));
 }
 if(p.y>by){float e=p.y-by;vec2 wp=vec2(n2(p*.021/k),n2(p*.021/k+40.))*34.*k;vec2 g=(vec2(p.x,e*1.25)+wp)/(46.*k);vec3 v=vor(g),w=vor(g*2.7+wp*.05/k);
  float f1=fb(p*.10/k),f2=fb(p*.034/k+30.);float o=smoothstep(.02,.42,v.y);
  float lit=.55+.75*(fb(p*.06/k)-fb((p+vec2(3.,7.)*k)*.06/k))*3.;
  vec3 st=mix(vec3(.20,.22,.21),vec3(.44,.42,.35),clamp(v.z*.6+f2*.5,0.,1.))*(.6+1.2*f1);st*=mix(.55,1.,o)*(.74+.4*clamp(lit,0.,1.3));st*=mix(.86,1.,smoothstep(0.,.25,w.y));
  vec3 ms=mix(vec3(.29,.33,.12),vec3(.52,.46,.20),n2(p*.09/k))*(.55+.8*f1);
  float ab=smoothstep(8.*k,-16.*k,by-SF+e*.15);st=mix(st,ms,ab*smoothstep(34.*k,4.*k,e)*.95);
  st*=mix(vec3(1.),vec3(.82,.58,.50),ev);
  if(p.y>sf){float d=(p.y-sf)/(HH-SF);st+=mix(vec3(.5,.62,.5),vec3(.6,.34,.16),ev)*ca(p*.034/k)*exp(-e/(34.*k))*exp(-d*2.6)*.75;
   vec3 wc=mix(vec3(.06,.40,.50),vec3(.012,.10,.17),smoothstep(0.,.9,d))*mix(1.,.5,ev);st=mix(st,wc,clamp(.16+d*.86,0.,.88));}
  st*=mix(.20,1.,exp(-e/(80.*k)));
  c=mix(c,st,smoothstep(0.,1.5,e*Z));}
 if(NI>0.){float g=dot(c,vec3(.3,.5,.2));vec3 nc=mix(c,vec3(g),.45)*vec3(.20,.29,.46);vec2 mp=vec2(C.x*.55+R.x/DP*MN.x,SF*MN.y);float md=length(p-mp)/HH,ml=MN.w*smoothstep(.15,1.,abs(MN.z));
  if(p.y<SF*.97){nc+=vec3(.16,.2,.28)*exp(-md*9.)*1.7*ml;float mr=.034,mn=smoothstep(mr+.002,mr-.002,md)*MN.w;vec2 mu=(p-mp)/HH/mr;float wx=sign(MN.z);float fr=abs(MN.z);
   float lit=smoothstep(-.12,.12,mu.x*wx-(1.-2.*fr)*sqrt(max(0.,1.-mu.y*mu.y)));float sr=step(.9975,h1(floor(p/1.6)))*step(p.y,SF*.62)*(1.-CL);nc+=vec3(.6)*sr*(1.-mn);nc=mix(nc,mix(vec3(.10,.13,.19),vec3(.93,.92,.85)*(.8+.3*fb(p*.12)),lit),mn);}
  else if(p.y<by)nc+=vec3(.10,.14,.2)*ml*exp(-abs(p.x-mp.x)/(90.*k))*exp(-(p.y-SF)/(120.*k));c=mix(c,nc,NI);}
 c*=1.-.22*pow(abs(q.x-.5)*2.,3.);c+=(h1(gl_FragCoord.xy+fract(t))-.5)*.012;
 gl_FragColor=vec4(c,1.);
}
`;
  {
    const $ = (i) => document.getElementById(i),
      TODAY = new Date(window.VEIDI_NOW || Date.now()),
      YEAR = TODAY.getUTCFullYear(),
      N = 148,
      D0 = Date.UTC(YEAR, 3, 20),
      day = (m, d) => (Date.UTC(YEAR, m - 1, d) - D0) / 864e5;
    const MON = IS_MONTHS_LONG;
    const ip = (p, t) => {
      if (t <= p[0][0]) return p[0][1];
      for (let i = 1; i < p.length; i++)
        if (t <= p[i][0]) {
          const [a, x] = p[i - 1],
            [b, y] = p[i];
          return x + ((y - x) * (t - a)) / (b - a);
        }
      return p.at(-1)[1];
    };
    const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
      ez = (v) => v * v * (3 - 2 * v),
      lerp = (a, b, k) => a + (b - a) * k;
    const MY = [
        [0, 0.28],
        [day(4, 27), 0.36],
        [day(5, 7), 1],
        [day(6, 7), 1],
        [day(6, 30), 0.33],
        [N, 0.28],
      ],
      VOR = [
        [day(4, 30), 0],
        [day(5, 8), 0.3],
        [day(6, 24), 0.33],
        [day(7, 8), 0.66],
        [day(8, 24), 0.66],
        [day(9, 8), 0.3],
        [N, 0.3],
      ],
      BOB = [
        [0, 0.66],
        [day(6, 8), 0.66],
        [day(6, 24), 1],
        [N, 1],
      ],
      URR = [
        [0, 1],
        [day(5, 20), 1],
        [day(6, 16), 0.2],
        [day(8, 14), 0.2],
        [day(9, 2), 1],
        [N, 1],
      ];
    let shift = 0;
    const my = (t) => ip(MY, t + shift),
      myG = (t) => t + shift < day(5, 1) || t + shift > day(6, 30);
    const deg = (v) => v.toFixed(1).replace(".", ",") + " °C";
    const INFO = {
      my: ["Mýfluga", "Á vorin sækir bleikjan í púpur á leið upp í yfirborðið. Mest er af þeim í maí og byrjun júní."],
      vor: ["Vorfluga", "Lirfan lifir á botninum og er æti fyrir bleikju. Mest er af flugunni í júlí og ágúst."],
      bobbi: ["Vatnabobbi", "Aðalfæða kuðungableikju allt árið. Mest á 0–10 metra dýpi í grýttum botni."],
      bleikja: [
        "Kuðungableikja",
        "Lifir mest á vatnabobba og heldur sig í grýttum botni á 0–10 metra dýpi. Kemur nær landi þegar vatnið hlýnar og er þar mest í júlí og ágúst.",
      ],
      urridi: [
        "Urriði",
        "Á grynningum snemma á vorin og aftur á haustin. Um mitt sumar sést hann lítið við land en veiðist þó eitthvað. Fer af stað um sólsetur og er á ferð fram á morgun.",
      ],
      murta: [
        "Murta",
        "Aðalfæða urriðans mestallt líf hans og í boði allt tímabilið. Leitar ofar í vatnið þegar sól er lágt á lofti.",
      ],
      sili: [
        "Hornsíli",
        "Aðalfæða sílableikjunnar og líka æti fyrir smærri urriða. Mest í gróðri á 10–20 metra dýpi. Hrygnir í júní og júlí.",
      ],
    };
    /* ── Teikningar: dýrin eru teiknuð einu sinni á falinn striga ── */
    const mk = (w, h, f) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      g.lineCap = "round";
      f(g);
      return c;
    };
    const ghost = (s, col) =>
      mk(s.width, s.height, (g) => {
        g.drawImage(s, 0, 0);
        g.globalCompositeOperation = "source-in";
        g.fillStyle = col;
        g.fillRect(0, 0, s.width, s.height);
      });
    const el = (g, x, y, a, b, r, f) => {
      g.fillStyle = f;
      g.beginPath();
      g.ellipse(x, y, a, b, r, 0, 7);
      g.fill();
    };
    const gr = (g, x0, y0, x1, y1, ...c) => {
      const q = g.createLinearGradient(x0, y0, x1, y1);
      c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v));
      return q;
    };
    const pupa = mk(120, 190, (g) => {
      const at = (t) => [52 + 26 * Math.sin(t * 2.5) + t * 6, 64 + t * 112];
      for (let i = 8; i >= 0; i--) {
        const [a, b] = at(i / 8),
          [c, d] = at(i / 8 + 0.04),
          r = Math.atan2(d - b, c - a) - Math.PI / 2,
          w = 17 - i * 1.35;
        el(g, a, b, w, 10.5, r, gr(g, a - w, b, a + w, b, "#5d4426", "#b98f55", "#e0c48c", "#8a6738"));
        g.strokeStyle = "rgba(58,38,18,.65)";
        g.lineWidth = 1.6;
        g.beginPath();
        g.ellipse(a, b + 1, w * 0.95, 9.5, r, 0.35, 2.8);
        g.stroke();
      }
      const [fx, fy] = at(1.02);
      g.strokeStyle = "rgba(235,225,200,.9)";
      g.lineWidth = 1.3;
      for (let i = -4; i <= 4; i++) {
        g.beginPath();
        g.moveTo(fx, fy);
        g.lineTo(fx + i * 2.6, fy + 13);
        g.stroke();
      }
      el(g, 50, 42, 24, 28, 0.12, gr(g, 26, 20, 76, 64, "#2e1d10", "#6d4724", "#a1713c", "#3f2915"));
      el(g, 58, 60, 11, 23, -0.28, gr(g, 48, 40, 70, 80, "#8a5f31", "#3d2714"));
      el(g, 40, 26, 9, 10, 0, "#24160c");
      el(g, 38, 24, 2.6, 2.6, 0, "#c99d62");
      g.strokeStyle = "rgba(250,252,250,.92)";
      g.lineWidth = 1.3;
      for (const s of [-1, 1])
        for (let i = 0; i < 9; i++) {
          const a = -1.57 + s * (0.35 + i * 0.13);
          g.beginPath();
          g.moveTo(50 + s * 9, 18);
          g.quadraticCurveTo(
            50 + s * 9 + Math.cos(a) * 9,
            18 + Math.sin(a) * 12,
            50 + s * 9 + Math.cos(a) * 19,
            18 + Math.sin(a) * (15 + (i % 3) * 2),
          );
          g.stroke();
        }
      g.strokeStyle = "rgba(255,255,255,.4)";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(40, 34);
      g.quadraticCurveTo(34, 46, 40, 58);
      g.stroke();
    });
    const midge = mk(220, 150, (g) => {
      g.strokeStyle = "#2a211a";
      g.lineWidth = 2;
      for (const [a, b, c, d, e, f] of [
        [76, 74, 48, 52, 22, 62],
        [80, 76, 58, 108, 40, 136],
        [86, 78, 84, 112, 70, 142],
        [90, 78, 116, 108, 118, 140],
        [94, 76, 140, 98, 158, 130],
      ]) {
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(c, d);
        g.lineTo(e, f);
        g.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = 96 + i * 11.5,
          b = 72 + i * 2.2;
        el(g, a, b, 7.6, 6.6 - i * 0.42, 0.18, gr(g, a, b - 7, a, b + 7, "#5a4a33", "#2b2118"));
        g.strokeStyle = "rgba(190,165,120,.55)";
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(a + 5, b - 5);
        g.lineTo(a + 5, b + 5);
        g.stroke();
      }
      el(g, 84, 64, 17, 14, 0.1, gr(g, 70, 50, 98, 80, "#75603f", "#2a1f15"));
      el(g, 64, 66, 7, 7, 0, "#1d1510");
      g.strokeStyle = "rgba(70,55,38,.85)";
      g.lineWidth = 1;
      for (const s of [0, 1]) {
        const x = 58,
          y = 62 + s * 3,
          ex = 26,
          ey = 40 + s * 13;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(ex, ey);
        g.stroke();
        for (let i = 1; i < 11; i++) {
          const px = x + ((ex - x) * i) / 11,
            py = y + ((ey - y) * i) / 11,
            l = 9 * Math.sin((i / 11) * 3.1);
          g.beginPath();
          g.moveTo(px - l * 0.6, py - l);
          g.lineTo(px, py);
          g.lineTo(px - l * 0.8, py + l * 0.8);
          g.stroke();
        }
      }
      g.save();
      g.translate(88, 55);
      g.rotate(-0.2);
      el(g, 48, -2, 52, 12, 0, "rgba(236,243,244,.62)");
      g.strokeStyle = "rgba(90,80,62,.65)";
      g.lineWidth = 1.1;
      g.beginPath();
      g.ellipse(48, -2, 52, 12, 0, 0, 7);
      g.moveTo(0, -1);
      g.lineTo(96, -4);
      g.moveTo(8, 0);
      g.quadraticCurveTo(50, 8, 88, 4);
      g.stroke();
      g.restore();
    });
    const caddis = mk(260, 150, (g) => {
      g.strokeStyle = "#4a371f";
      g.lineWidth = 2.4;
      for (const [a, b, c, d, e, f] of [
        [92, 88, 70, 108, 52, 130],
        [104, 90, 98, 116, 84, 138],
        [118, 90, 134, 114, 132, 138],
      ]) {
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(c, d);
        g.lineTo(e, f);
        g.stroke();
      }
      g.lineWidth = 1.8;
      for (const [e, f] of [
        [6, 24],
        [2, 44],
      ]) {
        g.beginPath();
        g.moveTo(74, 74);
        g.quadraticCurveTo(44, f + 12, e, f);
        g.stroke();
      }
      el(g, 112, 82, 36, 11, 0.04, "#5a4426");
      el(g, 78, 79, 11, 10, 0, "#3d2c18");
      el(g, 73, 77, 3.4, 3.4, 0, "#0f0a06");
      g.beginPath();
      g.moveTo(84, 74);
      g.bezierCurveTo(118, 38, 196, 38, 242, 62);
      g.bezierCurveTo(252, 74, 248, 88, 236, 94);
      g.bezierCurveTo(186, 96, 128, 98, 88, 86);
      g.closePath();
      g.fillStyle = gr(g, 90, 40, 230, 96, "#a98450", "#c8a66e", "#7d5d33");
      g.fill();
      g.save();
      g.clip();
      for (let i = 0; i < 70; i++) {
        const q = Math.abs(Math.sin(i * 91.7) * 437.5) % 1,
          w = Math.abs(Math.sin(i * 37.3) * 918.1) % 1;
        el(
          g,
          90 + q * 155,
          45 + w * 48,
          3 + w * 5,
          1.6 + q * 2,
          0.1,
          i % 3 ? "rgba(84,58,28,.35)" : "rgba(238,214,168,.4)",
        );
      }
      g.strokeStyle = "rgba(70,48,22,.6)";
      g.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(88, 80);
        g.quadraticCurveTo(150, 50 + i * 9, 248, 58 + i * 8);
        g.stroke();
      }
      g.restore();
    });

    const img = {};
    const tint = {};
    for (const k of ["bleikja", "urridi", "murta", "sili", "bobbi"]) {
      const m = (img[k] = new Image());
      m.onload = () => {
        tint[k] = mk(m.naturalWidth, m.naturalHeight, (g) => {
          g.drawImage(m, 0, 0);
          g.globalCompositeOperation = "source-atop";
          g.fillStyle = "rgba(4,42,62,.86)";
          g.fillRect(0, 0, m.naturalWidth, m.naturalHeight);
        });
        if (still) frame(0);
      };
      m.src = `${window.ASSET_BASE ?? ""}assets/illustrations/vatn/${k}.webp`;
    }
    const SP = { pupa, midge, caddis };
    /* ── Heimurinn ── */
    const st = $("lv-stage"),
      c2 = $("lv-2d"),
      x = c2.getContext("2d"),
      cg = $("lv-gl"),
      still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let W = 0,
      H = 0,
      WW = 0,
      SF = 0,
      DP = 1,
      GP = 1,
      T = 0,
      tgt = 0,
      eve = 0,
      mor = 0,
      sel = null,
      play = false,
      vis = true,
      last = 0,
      now = 2;
    const EN = {};
    const cam = { x: 0, y: 0, z: 1 },
      rnd = (i) => {
        const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
        return s - Math.floor(s);
      };
    // Dýpi: grynningar fá mest pláss, 0–22 m í einni heild
    const Y = (d) => (d <= 0 ? SF + d * H * 0.05 : SF + (H * 1.0 - SF) * Math.pow(d / 22, 0.54));
    const bedD = (u) =>
      ip(
        [
          [0, -3.4],
          [0.04, -2.3],
          [0.085, -0.7],
          [0.11, 0],
          [0.14, 0.5],
          [0.2, 1.9],
          [0.3, 3.9],
          [0.42, 6.6],
          [0.54, 9.8],
          [0.66, 13.4],
          [0.8, 18],
          [1, 21.8],
        ],
        u,
      );
    const bedY = (u) =>
      Y(bedD(u)) + H * (0.01 * Math.sin(u * 43) + 0.007 * Math.sin(u * 97 + 1) + 0.004 * Math.sin(u * 211 + 2));
    /* WebGL */
    const gl = cg.getContext("webgl", { antialias: false, alpha: false });
    let U = null,
      bt = null;
    if (gl) {
      const sh = (t, s) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
        return o;
      };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, GLSL));
      gl.linkProgram(p);
      if (gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(p, "a");
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        U = {};
        for (const k of [
          "R",
          "C",
          "Z",
          "HH",
          "WW",
          "SF",
          "t",
          "E",
          "SN",
          "DP",
          "SX",
          "SY",
          "CL",
          "WI",
          "NI",
          "MN",
          "B",
        ])
          U[k] = gl.getUniformLocation(p, k);
        bt = gl.createTexture();
      }
    }
    function bedTex() {
      const n = 1024,
        d = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) {
        const v = cl((bedY((i + 0.5) / n) / H + 0.25) / 1.5) * 256;
        d[i * 4] = Math.floor(v);
        d[i * 4 + 1] = Math.floor((v % 1) * 255);
        d[i * 4 + 3] = 255;
      }
      gl.bindTexture(gl.TEXTURE_2D, bt);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
      for (const [a, b] of [
        [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
        [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, a, b);
    }
    function back() {
      if (U) {
        gl.viewport(0, 0, cg.width, cg.height);
        gl.uniform2f(U.R, cg.width, cg.height);
        gl.uniform2f(U.C, cam.x, cam.y);
        gl.uniform1f(U.Z, cam.z);
        gl.uniform1f(U.HH, H);
        gl.uniform1f(U.WW, WW);
        gl.uniform1f(U.SF, SF);
        gl.uniform1f(U.t, now % 600);
        gl.uniform1f(U.E, EN.e);
        gl.uniform1f(U.SX, EN.sx);
        gl.uniform1f(U.SY, EN.sy);
        gl.uniform1f(U.SN, EN.sn);
        gl.uniform1f(U.DP, GP);
        gl.uniform1i(U.B, 0);
        gl.uniform1f(U.CL, EN.cl);
        gl.uniform1f(U.WI, EN.wi);
        gl.uniform1f(U.NI, EN.ni);
        gl.uniform4f(U.MN, EN.mx, EN.my, EN.mi, EN.mv);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return;
      }
      // Varaleið án WebGL
      x.save();
      x.setTransform(DP, 0, 0, DP, 0, 0);
      x.fillStyle = gr(x, 0, 0, 0, H, "#a9c8d4", "#dfeaea", "#3fa0ac", "#0b3a50");
      x.fillRect(0, 0, W, H);
      x.restore();
      x.fillStyle = "#2c332f";
      x.beginPath();
      x.moveTo(0, H * 2);
      for (let i = 0; i <= 200; i++) x.lineTo((WW * i) / 200, bedY(i / 200));
      x.lineTo(WW, H * 2);
      x.fill();
    }
    /* Fiskur: teiknaður í sneiðum svo sporðurinn hreyfist. dir 1 = snýr til hægri. nat = hvert myndin snýr */
    function fish(k, cx, cy, w, dir, nat, rot, sp, n, dark) {
      const m = img[k],
        d = tint[k];
      if (!m.naturalWidth) return;
      const iw = m.naturalWidth,
        ih = m.naturalHeight,
        h = (w * ih) / iw;
      x.save();
      x.translate(cx, cy);
      x.rotate(rot * Math.sign(dir || 1));
      x.scale(dir * nat, 1);
      const sc = w / iw,
        sw = iw / n;
      let X = nat > 0 ? w / 2 : -w / 2;
      for (let i = 0; i < n; i++) {
        const q = (i + 0.5) / n,
          b = q * q,
          f = 1 - 0.24 * b * (0.5 + 0.5 * Math.sin(now * sp - q * 3)),
          dw = sw * sc * f,
          dy = Math.sin(now * sp - q * 3.2) * h * 0.035 * b;
        const s0 = nat > 0 ? iw - sw * (i + 1) : sw * i;
        if (nat > 0) X -= dw;
        x.globalAlpha = 1;
        x.drawImage(m, s0, 0, sw, ih, X - 0.3, -h / 2 + dy, dw + 0.6, h);
        if (d && dark > 0.02) {
          x.globalAlpha = dark;
          x.drawImage(d, s0, 0, sw, ih, X - 0.3, -h / 2 + dy, dw + 0.6, h);
        }
        if (nat < 0) X += dw;
      }
      x.restore();
      x.globalAlpha = 1;
    }
    const put = (m, cx, cy, w, rot, al, fx = 1) => {
      const nw = m.naturalWidth || m.width;
      if (!nw || al <= 0.01) return;
      const h = (w * (m.naturalHeight || m.height)) / nw;
      x.save();
      x.globalAlpha = al;
      x.translate(cx, cy);
      x.rotate(rot);
      x.scale(fx, 1);
      x.drawImage(m, -w / 2, -h / 2, w, h);
      x.restore();
    };
    const dk = (y) => cl(((y - SF) / (H - SF)) * 0.62 + eve * 0.26 + mor * 0.06 + EN.ni * 0.14, 0, 0.8);
    const F = { bl: { d: -1 }, ur: { d: -1 } };
    const POS = {};
    function turn(f, v, dt) {
      const to = v < 0 ? -1 : 1;
      f.d = still ? to : f.d + cl(to - f.d, -dt * 4, dt * 4);
      return Math.abs(f.d) < 0.15 ? 0.15 * Math.sign(f.d || 1) : f.d;
    }
    function scene(dt) {
      const ev = ez(eve),
        mo = ez(mor);
      const s = (H / 680) * (W < 600 ? 0.6 : 0.8),
        si = s * (W < 600 ? 1.45 : 1.3),
        m = my(T) * EN.lf,
        v = ip(VOR, T) * EN.lf,
        b = ip(BOB, T),
        te = ez(cl((ip(URR, T) - 0.2) / 0.8)) * (0.9 + 0.1 * ev),
        up = ez(cl((m - 0.4) / 0.6));
      x.setTransform(DP, 0, 0, DP, 0, 0);
      x.clearRect(0, 0, W, H);
      x.setTransform(DP * cam.z, 0, 0, DP * cam.z, -cam.x * cam.z * DP, -cam.y * cam.z * DP);
      back();
      const pn = Math.round((W < 600 ? 70 : 150) * (m > 0.5 ? m * m : m * 0.25)),
        pupae = (fr) => {
          for (let i = 0; i < pn; i++) {
            if ((i % 4 === 0 ? 1 : 0) !== fr) continue;
            const u = 0.15 + Math.pow(rnd(i + 700), 0.85) * 0.42,
              X = u * WW + Math.sin(now * 1.1 + i) * 6;
            if (X < cam.x - 40 || X > cam.x + W / cam.z + 40) continue;
            const ph = (rnd(i + 800) + (still ? 0 : now * (0.016 + rnd(i) * 0.02))) % 1,
              y = lerp(bedY(u) - 4, SF + 5, ph);
            if (Math.hypot(X - (F.bl.x + F.bl.d * 100 * s), y - F.bl.y) < 24 * s) continue;
            put(
              SP.pupa,
              X,
              y,
              (fr ? 15 + rnd(i + 3) * 9 : 10 + rnd(i + 3) * 7) * si,
              Math.sin(now * 4 + i) * 0.24,
              (fr ? 1 : 0.85) * cl(Math.min(ph * 6, (1 - ph) * 16 + 0.25)),
            );
          }
        };
      const vx0 = cam.x - 120,
        vx1 = cam.x + W / cam.z + 120,
        see = (X) => X > vx0 && X < vx1;
      // svifagnir
      x.fillStyle = eve > 0.5 ? "#ffd9a8" : "#e9fbf6";
      for (let i = 0; i < 90; i++) {
        const X = (0.12 + 0.88 * rnd(i + 11)) * WW + Math.sin(now * 0.2 + i) * 22,
          q = rnd(i + 12),
          y = SF + 12 + q * (bedY(cl(X / WW)) - SF - 20);
        if (!see(X) || y < SF) continue;
        x.globalAlpha = 0.1 + 0.28 * rnd(i + 13) * (1 - q * 0.6);
        x.beginPath();
        x.arc(X, y + Math.sin(now * 0.4 + i) * 6, (0.7 + 1.3 * rnd(i + 14)) * s, 0, 7);
        x.fill();
      }
      x.globalAlpha = 1;
      // gróður á dýpi
      for (let i = 0; i < 210; i++) {
        const u = 0.575 + rnd(i + 500) * 0.36,
          X = u * WW;
        if (!see(X)) continue;
        const y = bedY(u),
          h = (20 + rnd(i + 600) * 46) * s * (1 - Math.abs(u - 0.73) * 1.5);
        x.strokeStyle = ["#3f7a48", "#2c5d40", "#588f4e", "#234a3a"][i % 4];
        x.globalAlpha = 1 - 0.45 * dk(y);
        x.lineWidth = 2.5 * s;
        x.beginPath();
        x.moveTo(X, y + 6);
        x.bezierCurveTo(
          X + Math.sin(now * 0.8 + i) * 3,
          y - h * 0.35,
          X + Math.sin(now * 0.8 + i * 0.7) * 9 * s,
          y - h * 0.7,
          X + Math.sin(now * 0.8 + i * 0.7 - 0.6) * 15 * s,
          y - h,
        );
        x.stroke();
      }
      x.globalAlpha = 1;
      // bobbar
      [0.165, 0.205, 0.25, 0.295, 0.335, 0.38, 0.425, 0.47, 0.51, 0.55].forEach((u, i) => {
        const a = 1,
          X = u * WW,
          w = (66 - i * 2.2) * s * (i % 2 ? ez(cl((b - 0.66) / 0.34)) : 1),
          y = bedY(u) - w * 0.17;
        if (w > 3 && see(X)) {
          put(img.bobbi, X, y, w, (rnd(i + 5) - 0.35) * 0.35, a);
          if (tint.bobbi) put(tint.bobbi, X, y, w, (rnd(i + 5) - 0.35) * 0.35, a * dk(y) * 0.8);
        }
      });
      POS.bobbi = [(W < 600 ? 0.27 : 0.33) * WW, bedY(W < 600 ? 0.27 : 0.33) + (W < 600 ? 30 : 26)];
      // hornsíli
      for (let i = 0; i < 7; i++) {
        const a = now * (0.18 + rnd(i + 60) * 0.15) + i * 2.1,
          X = WW * (0.655 + 0.085 * rnd(i + 61)) + Math.sin(a) * 26 * s,
          y = bedY(X / WW) - (26 + rnd(i + 66) * 52) * s + Math.sin(now * 0.9 + i) * 3;
        if (see(X)) fish("sili", X, y, (34 + rnd(i) * 12) * s, Math.cos(a) < 0 ? -1 : 1, -1, 0, 7, 7, dk(y) * 0.75);
      }
      POS.sili = [0.655 * WW, Math.min(bedY(0.655) + 18, H - 16)];
      // murta: upp undir yfirborð á kvöldin
      const md = lerp(lerp(8, 5.2, ev), 2.6, mo);
      for (let i = 0; i < 17; i++) {
        const q = rnd(i + 42),
          a = now * 0.16,
          X = WW * (0.765 + 0.2 * (rnd(i + 50) - 0.5)) + Math.sin(a) * 46 * s + Math.sin(now * 0.5 + i) * 7,
          y = Y(md * (0.5 + q * 0.6)) + Math.sin(now * 0.7 + i * 2) * 4;
        if (see(X))
          fish("murta", X, y, (50 + q * 20) * s, 1, 1, Math.sin(now * 0.5 + i) * 0.03, 6 + q * 2, 9, dk(y) * 0.8);
      }
      POS.murta = [(W < 600 ? 0.8 : 0.83) * WW, Y(md * 0.5) - 22];
      pupae(0);
      // bleikja
      {
        const a = now * 0.21,
          cx = WW * (lerp(0.37, W < 600 ? 0.5 : 0.46, te) - (W < 600 ? 0 : 0.05) * mo),
          X = cx + Math.sin(a) * (W < 600 ? 50 : 90) * s,
          dp = Math.max(1, bedD(X / WW) - 1.3 - mo * 1.1 - ev * 0.5 - up * lerp(2.6, 1.9, te)),
          y = Math.min(Y(dp), bedY(X / WW) - 42 * s) + Math.sin(now * 0.5) * 5,
          d = turn(F.bl, Math.cos(a), dt);
        fish(
          "bleikja",
          X,
          y,
          (W < 600 ? 185 : 195) * s,
          d,
          -1,
          (up * 0.16 + Math.sin(now * 0.6) * 0.02) * -1,
          4.4,
          34,
          dk(y) * 0.62,
        );
        F.bl.x = X;
        F.bl.y = y;
        F.te = te;
        POS.bleikja = [X, y + (W < 600 ? 44 : 40) * s + 13];
      }
      // urriði: grynningar vor og haust, dýpið á sumrin, upp á eftir murtunni á kvöldin
      {
        const a = now * 0.17 + 2,
          X = WW * lerp(0.82, 0.225, te) + Math.sin(a) * lerp(85, 52, te) * s,
          y = lerp(Y(lerp(12.5, 6, ev)), Math.min(Y(1.1), bedY(0.225) - 34 * s), te) + Math.sin(now * 0.45) * 5,
          d = turn(F.ur, Math.cos(a), dt);
        fish(
          "urridi",
          X,
          y,
          (W < 600 ? 225 : 235) * s,
          d,
          1,
          -0.02 + Math.sin(now * 0.5) * 0.02 - (1 - te) * ev * 0.12,
          3.6,
          36,
          dk(y) * 0.6,
        );
        F.ur.x = X;
        F.ur.y = y;
        POS.urridi = [X, te > 0.5 ? y - (W < 600 ? 52 : 48) * s - 12 : y + (W < 600 ? 50 : 46) * s + 13];
      }
      pupae(1);
      // mýsverir yfir vatninu
      const fn = Math.round((W < 600 ? 80 : 170) * (m > 0.5 ? m * m : m * 0.2));
      for (let i = 0; i < fn; i++) {
        const k = i % 4,
          cx = WW * [0.15, 0.235, 0.33, 0.45][k],
          r1 = rnd(i + 900) + rnd(i + 901) + rnd(i + 902) - 1.5,
          X = cx + r1 * (W < 600 ? 46 : 80) * si + Math.sin(now * (1 + rnd(i)) + i * 3) * 16 * s;
        if (!see(X)) continue;
        const y =
          SF - (10 + Math.abs(rnd(i + 950) + rnd(i + 951) - 0.6) * 80) * si + Math.sin(now * 2.1 + i * 1.7) * 9 * s;
        put(
          SP.midge,
          X,
          Math.min(y, bedY(cl(X / WW)) - 8 * s),
          (13 + rnd(i + 4) * 12) * si,
          Math.sin(now * 3 + i) * 0.2,
          0.95,
          i % 2 ? 1 : -1,
        );
      }
      POS.my = [(W < 600 ? 0.6 : 0.54) * WW, SF - 18];
      // vorflugur
      const vn = Math.round(v * 12);
      for (let i = 0; i < vn; i++) {
        const X = WW * (0.1 + rnd(i + 20) * 0.12) + Math.sin(now * 0.8 + i * 2) * 16 * s;
        put(
          SP.caddis,
          X,
          SF - (14 + rnd(i + 30) * 60) * si + Math.sin(now * 1.6 + i) * 6,
          (32 + rnd(i) * 12) * si,
          -0.25 + Math.sin(now * 5 + i) * 0.12,
          1,
          i % 2 ? 1 : -1,
        );
      }
      POS.vor = [(W < 600 ? 0.12 : 0.085) * WW, SF + (W < 600 ? 30 : 16)];
      if (EN.rn > 0.04) {
        const sn = cl(EN.sw);
        x.globalAlpha = cl(EN.rn * 1.4);
        if (sn < 0.5) {
          x.strokeStyle = "rgba(225,238,245,.5)";
          x.lineWidth = 1.1;
          x.beginPath();
          for (let i = 0; i < 220; i++) {
            const q = (rnd(i + 3300) + now * (1.1 + rnd(i + 7) * 0.5)) % 1,
              X = ((rnd(i + 3000) * 1.1 - q * 0.12) * W + W) % W,
              y = q * (SF + 6),
              l = 9 + rnd(i) * 9;
            x.moveTo(X, y);
            x.lineTo(X - l * 0.35, y + l);
          }
          x.stroke();
        } else {
          x.fillStyle = "rgba(244,249,252,.85)";
          for (let i = 0; i < 170; i++) {
            const q = (rnd(i + 3300) + now * (0.07 + rnd(i + 7) * 0.06)) % 1,
              X = ((rnd(i + 3000) + Math.sin(now * 0.6 + i) * 0.012) * W + W) % W;
            x.beginPath();
            x.arc(X, q * SF, 0.9 + rnd(i + 9) * 1.5, 0, 7);
            x.fill();
          }
        }
        x.globalAlpha = 1;
      }
      // smellifletir yfir dýrunum, heitið birtist við snertingu eða fókus
      const z = cam.z,
        S2 = s * z,
        HB = {
          urridi: [F.ur.x, F.ur.y, 250 * S2, 90 * S2],
          bleikja: [F.bl.x, F.bl.y, 205 * S2, 80 * S2],
          murta: [WW * 0.765, Y(md * 0.8), (W < 600 ? 120 : 260) * z, (90 * z * H) / 440],
          sili: [0.69 * WW, bedY(0.69) - 34 * s, 130 * S2, 90 * S2],
          bobbi: [POS.bobbi[0], bedY(POS.bobbi[0] / WW) - 10 * s, 90 * S2, 60 * S2],
          my: [(W < 600 ? 0.5 : 0.47) * WW, lerp(SF, bedY(0.47), 0.3), WW * 0.14 * z, (bedY(0.47) - SF) * 0.5 * z],
          vor: [0.16 * WW, SF - 38 * si, 120 * S2, 90 * S2],
        };
      for (const e of tags) {
        const k = e.dataset.k,
          [a, c, w, h] = HB[k],
          bw = Math.max(44, w),
          bh = Math.max(44, h),
          off = (k === "vor" && v < 0.05) || (k === "my" && m < 0.3) || !!sel;
        e.style.visibility = off ? "hidden" : "";
        e.style.width = bw + "px";
        e.style.height = bh + "px";
        e.style.transform = `translate(${(a - cam.x) * z - bw / 2}px,${(c - cam.y) * z - bh / 2}px)`;
      }
    }
    $("lv-tags").innerHTML = ["my", "vor", "murta", "sili", "bobbi", "bleikja", "urridi"]
      .map((k) => `<button class="lv-tag" data-k="${k}"><span>${INFO[k][0]}</span></button>`)
      .join("");
    const tags = [...document.querySelectorAll(".lv-tag")];
    // Myndavélin fylgir lífinu, eða dýrinu sem er valið
    function camT() {
      let z = 1,
        cx = W / 2,
        cy = H / 2;
      if (sel) {
        const a =
          sel === "urridi"
            ? [F.ur.x, F.ur.y]
            : sel === "bleikja"
              ? [F.bl.x, F.bl.y]
              : sel === "murta"
                ? [POS.murta[0], POS.murta[1] + (50 * H) / 680]
                : sel === "my"
                  ? [0.31 * WW, SF - 5]
                  : sel === "vor"
                    ? [0.15 * WW, SF - 30]
                    : [POS[sel][0], POS[sel][1] - (40 * H) / 680];
        z = W < 600 ? 2.1 : 2.3;
        cx = a[0] + (W >= 900 ? 90 / z : 0);
        cy = a[1] + (W < 600 ? 70 / z : 0);
      }
      return { z, x: cl(cx - W / 2 / z, 0, WW - W / z), y: cl(cy - H / 2 / z, 0, H - H / z) };
    }
    /* ── Tími og himinn ── */
    const LAT = 64.2559,
      LON = -21.1179,
      HR = 36e5,
      DAY = 864e5,
      RAD = Math.PI / 180,
      sst = (a, b, v) => ez(cl((v - a) / (b - a)));
    // D = dagurinn í dag talið frá 20. apríl. Utan 0–148 er veiðitímabilið lokað.
    const D = Math.floor((+TODAY - D0) / DAY),
      OFF = D < 0 || D > N,
      now0 = TODAY.getUTCHours();
    let tau = now0,
      tauT = now0,
      S = cl(D, 0, N),
      ST = S,
      hr = now0,
      season = false,
      SC = null,
      FC = null,
      CLOUDS = null,
      WATER = null;
    const ms = (d, h) => D0 + d * DAY + h * HR,
      key = (t) => new Date(D0 + t * DAY).toISOString().slice(5, 10);
    const at = (a, h) => {
      const i = cl(h, 0, a.length - 1),
        j = Math.floor(i);
      return j >= a.length - 1 ? a.at(-1) : lerp(a[j], a[j + 1], i - j);
    };
    const weather = (h) =>
      season || !SC
        ? { w: 3, dir: "na", c: 15, t: null, r: 0 }
        : { w: at(SC.w, h), dir: SC.d[cl(Math.round(h), 0, 72)], c: at(SC.c, h), t: at(SC.t, h), r: at(SC.r, h) };
    const alt = (t) => SunCalc.getPosition(new Date(t), LAT, LON);
    // Þegar sumarið er skoðað helst klukkan föst og blandað er milli heilla daga.
    // Annars snýst klukkan heilan hring á hverjum degi og allt titrar þegar sumarið er spilað.
    function env() {
      if (!season) return envAt(D, tau);
      const d0 = Math.floor(S),
        f = S - d0,
        g0 = envAt(d0, hr);
      if (f < 1e-3) return g0;
      const g1 = envAt(d0 + 1, hr);
      for (const k in g0) if (k !== "mi" || Math.sign(g0.mi) === Math.sign(g1.mi)) g0[k] += (g1[k] - g0[k]) * f;
      return g0;
    }
    function envAt(d, h) {
      const t = ms(d, h),
        s = alt(t),
        m = SunCalc.getMoonPosition(new Date(t), LAT, LON),
        il = SunCalc.getMoonIllumination(new Date(t)),
        a = s.altitude / RAD,
        ma = m.altitude / RAD,
        wx = weather(h),
        H24 = ((h % 24) + 24) % 24;
      const e = 1 - sst(2, 14, a),
        ni = sst(-2.5, -10, a) || 0;
      return {
        e,
        ni: a < -2.5 ? ez(cl((-2.5 - a) / 7.5)) : 0,
        sx: 0.5 + (s.azimuth / RAD / 150) * 0.36,
        sy: cl(0.88 - a * 0.047, -0.4, 1.3),
        cl: sst(40, 100, wx.c) * 0.92,
        wi: cl((wx.w - 2) / 9, 0, 1.25),
        rn: sst(0.1, 0.7, wx.r),
        sw: wx.t !== null && wx.t < 0.5 ? 1 : 0,
        lf: OFF && !season ? 0 : 1,
        sn: OFF && !season ? (D > N && D < N + 25 ? 0 : 1) : cl(1 - T / 52),
        mx: 0.5 + (m.azimuth / RAD / 150) * 0.36,
        my: cl(0.5 - ma * 0.012, 0.1, 0.5),
        mi: il.fraction * (il.phase < 0.5 ? 1 : -1),
        mv: sst(0, 3, ma) * (1 - sst(45, 92, wx.c)),
        ev: H24 >= 12 || H24 < 3 ? Math.max(e, 0) : e * (1 - sst(3, 5, H24)),
        mo: sst(2.5, 5, H24) * (1 - sst(9, 12, H24)),
      };
    }
    /* ── Spáin: keyrir veiðispárvélina klukkutíma fyrir klukkutíma ── */
    const iso = (t) => new Date(D0 + t * DAY).toISOString().slice(0, 10);
    let BASE = null,
      TEMPS = {};
    const MEAS = (t) => (t <= D ? (TEMPS[iso(t)] ?? null) : null);
    const NAMES = {
      n: "Norðan",
      na: "Norðaustan",
      a: "Austan",
      sa: "Suðaustan",
      s: "Sunnan",
      sv: "Suðvestan",
      v: "Vestan",
      nv: "Norðvestan",
    };
    function forecast() {
      if (!SC) return;
      const raw = [];
      for (let i = 0; i <= 144; i++) {
        const h = i / 2,
          w = weather(h),
          o = runForecast(
            { cloudCover: w.c, windSpeedMs: w.w, windDirText: w.dir, waterTemp: WATER, historicalHourlyCloud: CLOUDS },
            new Date(ms(D, Math.min(h, 71.9))),
          );
        raw.push({
          tr: o.trout ? o.trout.score : 0,
          ch: o.char?.largeFinalScore ?? 0,
          w: w.w,
          bad: w.w > (["s", "sa", "sv"].includes(w.dir) ? 8 : 10) ? 1 : 0,
        });
      }
      const sm = (k) =>
        raw.map((_, i) => {
          let s = 0,
            n = 0;
          for (let j = -2; j <= 2; j++) {
            const q = raw[cl(i + j, 0, 144)][k],
              f = 3 - Math.abs(j);
            s += (q ?? 0) * f;
            n += f;
          }
          return s / n;
        });
      FC = {
        tr: sm("tr"),
        ch: sm("ch"),
        w: raw.filter((_, i) => i % 2 === 0).map((q) => q.w),
        bad: sm("bad").filter((_, i) => i % 2 === 0),
        raw,
      };
    }
    /* ── Teikning: næstu þrír dagar ── */
    const f1 = (v) => v.toFixed(1),
      WA = "M0 -9L6 7.5L0 4L-6 7.5Z",
      ROT = { n: 180, na: 225, a: 270, sa: 315, s: 0, sv: 45, v: 90, nv: 135 };
    const dname = (i) => {
      const d = new Date(ms(D + i, 0));
      return ["Í dag", "Á morgun", `${d.getUTCDate()}. ${MON[d.getUTCMonth()]}`][i];
    };
    let per = 300,
      vw = 900,
      small = false;
    function lanes() {
      if (!SC) return;
      const box = $("lv-view");
      vw = box.clientWidth;
      small = innerWidth < 700;
      per = small ? vw : vw / 3;
      const X = (h) => (h / 24) * per,
        w = per * 3,
        lh = 44,
        y1 = 26,
        y2 = y1 + lh + 8,
        yb = OFF ? y1 + 36 : y2 + lh + 46,
        yw = yb + 42,
        hh = yw + 12,
        fs = small ? 13 : 14;
      const G = (id, fn) =>
        `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="${f1(w)}">${Array.from({ length: 73 }, (_, i) => `<stop offset="${(i / 72).toFixed(4)}" stop-color="${fn(i)}"/>`).join("")}</linearGradient>`;
      const mx = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], cl(k)))).join()})`,
        Xs = Array.from({ length: 73 }, (_, i) => i);
      let o = `<defs>${G("cg", (i) => mx([5, 14, 23], [27, 62, 79], sst(-6, 6, alt(ms(D, i)).altitude / RAD)))}${G("cw", (i) => mx([79, 179, 196], [255, 141, 125], FC.bad[i]))}${G("cf", (i) => mx([31, 111, 132], [141, 63, 59], FC.bad[i]))}</defs>`;
      const lane = (y, c, a) => {
        o += `<rect x="0" y="${y}" width="${f1(w)}" height="${lh}" fill="url(#cg)"/>`;
        const p = [];
        for (let i = 0; i <= 288; i++) {
          const h = i / 4,
            j = Math.min(143, Math.floor(h * 2)),
            v = lerp(a[j], a[j + 1], h * 2 - j);
          p.push(`${f1(X(h))},${f1(y + lh - (lh - 2) * (0.11 + (v / 4) * 0.89))}`);
        }
        o += `<polygon fill="${c}" fill-opacity=".84" points="0,${y + lh} ${p.join(" ")} ${f1(w)},${y + lh}"/>`;
      };
      if (!OFF) {
        lane(y1, "#f0a35c", FC.tr);
        lane(y2, "#d48fc8", FC.ch);
      }
      const W = (h) => {
          const j = cl(Math.floor(h), 0, 71);
          return lerp(FC.w[j], FC.w[j + 1], cl(h - j));
        },
        B = (h) => {
          const j = cl(Math.floor(h), 0, 71);
          return lerp(FC.bad[j], FC.bad[j + 1], cl(h - j));
        };
      let ph = 0,
        last = 0,
        pt = [],
        cap = "";
      for (let q = 0; q <= w; q += 1.5) {
        const h = (q / per) * 24,
          v = W(h),
          A = 0.4 + Math.max(0, v - 1.5) * 1.22,
          L = 15 + v * 2.1;
        ph += (Math.PI * 1.5) / L;
        const sh = Math.min(1, v / 7),
          s = Math.abs(Math.sin(ph)),
          yy = yb - A * ((1 - 2 * s) * sh + Math.sin(2 * ph + 1.57) * (1 - sh) * 0.7);
        pt.push(`${f1(q)},${f1(yy)}`);
        const n = Math.floor(ph / Math.PI);
        if (n > last) {
          last = n;
          if (B(h) > 0.45)
            cap += `<path d="M${f1(q - 5)} ${f1(yy + 5)}q3 -6 7 -5.5q-1 3 -7 5.5z" fill="#fff" fill-opacity=".95"/>`;
        }
      }
      o += `<polygon fill="url(#cf)" fill-opacity=".7" points="0,${yb + 22} ${pt.join(" ")} ${f1(w)},${yb + 22}"/><polyline fill="none" stroke="url(#cw)" stroke-width="2.5" stroke-linejoin="round" points="${pt.join(" ")}"/>${cap}`;
      for (let h = 3; h < 72; h += 6) {
        const j = h,
          v = Math.round(SC.w[j]),
          d = SC.d[j],
          bad = SC.w[j] > (["s", "sa", "sv"].includes(d) ? 8 : 10);
        o += `<g transform="translate(${f1(X(h) - 10)} ${yw - 5}) rotate(${ROT[d]})"><path transform="scale(${(0.8 + Math.min(v, 12) * 0.045).toFixed(2)})" d="${WA}" fill="${bad ? "#ff9c8f" : "#e8f3f7"}"/></g><text x="${f1(X(h) + 5)}" y="${yw}" fill="#e8f3f7" font-size="${fs}">${v}</text>`;
      }
      for (let d = 0; d < 3; d++) {
        if (d) o += `<line x1="${f1(X(d * 24))}" x2="${f1(X(d * 24))}" y1="0" y2="${hh}" stroke="#4a6878"/>`;
        for (const k of [6, 12, 18])
          o += `<text x="${f1(X(d * 24 + k))}" y="14" fill="#a3c1cd" font-size="${fs}" text-anchor="middle">${String(k).padStart(2, "0")}:00</text><line x1="${f1(X(d * 24 + k))}" x2="${f1(X(d * 24 + k))}" y1="20" y2="26" stroke="#a3c1cd"/>`;
      }
      const sv = $("lv-svg");
      sv.setAttribute("width", w);
      sv.setAttribute("height", hh);
      sv.setAttribute("viewBox", `0 0 ${w} ${hh}`);
      sv.innerHTML = o;
      box.style.height = hh + "px";
      $("lv-cur").style.height = yb + 22 - y1 + "px";
      [
        ["Urriði", y1 + lh / 2],
        ["Bleikja", y2 + lh / 2],
        [OFF ? "Öldur" : "Aðstæður", yb + 4],
        ["Vindur, m/s", yw - 5],
      ].forEach(([n, y], i) => {
        const e = $("lv-lab").children[i];
        e.textContent = n;
        e.hidden = OFF && i < 2;
        e.style.top = y + "px";
      });
      document.querySelectorAll("#lv-days button").forEach((b, i) => (b.textContent = dname(i)));
      cursor(1);
    }
    let page = 0;
    function cursor(snap) {
      if (!FC) return;
      const p = small ? cl(Math.floor(tauT / 24 - 1e-6), 0, 2) : 0,
        g = $("lv-roll");
      if (p !== page || snap) {
        page = p;
        g.style.transition = snap || still ? "none" : "";
        g.style.transform = `translateX(${-p * per}px)`;
      }
      $("lv-cur").style.transform = `translateX(${f1((tau / 24) * per)}px)`;
      $("lv-cur").style.opacity = season ? 0 : 1;
      document.querySelectorAll("#lv-days button").forEach((b, i) => {
        const on = !season && cl(Math.floor(tauT / 24 - 1e-6), 0, 2) === i;
        if ((b.getAttribute("aria-pressed") === "true") !== on) b.setAttribute("aria-pressed", String(on));
      });
    }
    /* ── Teikning: allt sumarið ── */
    const KUD = [
      [0, 0.15],
      [day(5, 1), 0.25],
      [day(6, 1), 0.6],
      [day(6, 16), 0.85],
      [day(7, 9), 1],
      [day(8, 16), 1],
      [day(9, 1), 0.85],
      [N, 0.75],
    ];
    const MOONL = Array.from({ length: N + 1 }, (_, t) => {
      let b = 0;
      for (let h = 19; h <= 30; h += 0.5) {
        const q = new Date(ms(t, h)),
          m = SunCalc.getMoonPosition(q, LAT, LON).altitude;
        if (m > 0)
          b = Math.max(
            b,
            Math.pow(SunCalc.getMoonIllumination(q).fraction, 1.5) *
              Math.sqrt(cl(Math.sin(m) / 0.5)) *
              ez(cl((-1.5 - alt(+q).altitude / RAD) / 7.5)),
          );
      }
      return b;
    });
    const FULL = [];
    for (let h = 0; h < N * 24; h++) {
      const a = SunCalc.getMoonIllumination(new Date(ms(0, h))).phase,
        b = SunCalc.getMoonIllumination(new Date(ms(0, h + 1))).phase;
      if (a < 0.5 && b >= 0.5) FULL.push(h / 24);
    }
    let sw = 900,
      tyS = () => 0;
    function summer() {
      if (!BASE) return;
      const box = $("lv-sum");
      sw = box.clientWidth;
      const X = (t) => 6 + ((sw - 12) * t) / N,
        fs = small ? 13 : 14,
        h = 330 - (small ? 14 : 0);
      let o = `<defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#60bede"/><stop offset="1" stop-color="#f6b06e"/></linearGradient>`;
      [
        ["h0", "#f0a35c"],
        ["h1", "#d9b98a"],
        ["h2", "#d8a531"],
      ].forEach(
        ([i, c]) =>
          (o += `<pattern id="${i}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="${c}"/></pattern>`),
      );
      [
        ["dt", "#e8dcb0"],
        ["db", "#e3a5d8"],
      ].forEach(
        ([i, c]) =>
          (o += `<pattern id="${i}" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="${c}"/></pattern>`),
      );
      o += "</defs>";
      const yb = small ? 290 : 304;
      [
        [0, "Apríl"],
        [day(5, 1), "Maí"],
        [day(6, 1), "Júní"],
        [day(7, 1), "Júlí"],
        [day(8, 1), "Ágúst"],
        [day(9, 1), "Sept."],
      ].forEach(([a, n], i, A) => {
        const e = i < 5 ? A[i + 1][0] : N;
        if (i) o += `<line x1="${f1(X(a))}" x2="${f1(X(a))}" y1="38" y2="${yb}" stroke="#23404f"/>`;
        if (X(e) - X(a) > 38)
          o += `<text x="${f1((X(a) + X(e)) / 2)}" y="${yb + 18}" fill="#a3c1cd" font-size="${fs}" text-anchor="middle">${n}</text>`;
      });
      const my0 = 32,
        Ly = (v) => my0 - 24 * v;
      o +=
        `<polygon fill="#c9d5e6" fill-opacity=".55" points="${f1(X(0))},${my0} ${MOONL.map((v, i) => f1(X(i)) + "," + f1(Ly(v))).join(" ")} ${f1(X(N))},${my0}"/>` +
        FULL.map(
          (d) =>
            `<circle cx="${f1(X(d))}" cy="${f1(Ly(MOONL[Math.min(N, Math.round(d))]) - 1)}" r="5.5" fill="#f4f1e2" stroke="#050d14" stroke-width="1.5"/>`,
        ).join("");
      const ty = (tyS = (v) => 136 - ((v - 1) / 12.2) * 90),
        P = (a) => a.map(([i, v]) => f1(X(i)) + "," + f1(ty(v))).join(" ");
      o += `<polygon fill="url(#tg)" fill-opacity=".26" points="${P([...BASE.map((v, i) => [i, v[2]]), ...BASE.map((v, i) => [i, v[1]]).reverse()])}"/><polyline fill="none" stroke="url(#tg)" stroke-width="2" points="${P(BASE.map((v, i) => [i, v[0]]))}"/>`;
      let me = [];
      for (let i = 0; i <= N + 1; i++) {
        const v = i <= N ? MEAS(i) : null;
        if (v !== null) me.push([i, v]);
        else if (me.length) {
          if (me.length > 1)
            o += `<polyline fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" points="${P(me)}"/>`;
          me = [];
        }
      }
      const gy = small ? 27 : 30,
        rows = [
          [my, "h0", "#f0a35c", day(5, 1) - shift, day(6, 30) - shift],
          [(t) => ip(VOR, t), "h1"],
          [(t) => ip(BOB, t), "h2", "#d8a531", day(5, 1), N],
          [(t) => ip(URR, t), "dt"],
          [(t) => ip(KUD, t), "db"],
        ],
        LY = [
          ["Tunglsljós", 22],
          ["Vatnshiti", 92],
        ];
      rows.forEach(([f, p, c, a, b], i) => {
        const y = 150 + gy * (i + 1),
          A = gy - 9,
          poly = (q0, q1) => {
            let s = `${f1(X(q0))},${y}`;
            for (let t = q0; t < q1; t++) s += ` ${f1(X(t))},${f1(y - A * f(t))}`;
            return s + ` ${f1(X(q1))},${f1(y - A * f(q1))} ${f1(X(q1))},${y}`;
          };
        o += `<polygon fill="url(#${p})" points="${poly(0, N)}"/>`;
        if (c) o += `<polygon fill="${c}" points="${poly(cl(a, 0, N), b)}"/>`;
        LY.push([["Mýfluga", "Vorfluga", "Vatnabobbi", "Urriði", "Kuðungableikja"][i], y - 8]);
      });
      const sv = $("lv-ssvg");
      sv.setAttribute("width", sw);
      sv.setAttribute("height", h);
      sv.setAttribute("viewBox", `0 0 ${sw} ${h}`);
      sv.innerHTML = o;
      box.style.height = h + "px";
      $("lv-scur").style.height = yb - 6 + "px";
      LY.forEach(([n, y], i) => ($("lv-slab").children[i].style.top = y + "px"));
      let t = LYS["Mýfluga"];
      if (HS.state === "ok") {
        t +=
          HS.level === "normal"
            ? " Í ár er hún líklega á svipuðum tíma og venjulega."
            : ` Í ár er hún líklega ${Math.abs(HS.days) < 10 ? "um viku" : "allt að tveimur vikum"} ${HS.days > 0 ? "fyrr" : "seinna"} á ferð en venjulega.`;
      }
      $("ly-2").textContent = t;
      scur();
    }
    const tempAt = (t) => {
      const i = Math.floor(t),
        f = (q) => MEAS(q) ?? BASE[Math.min(N, q)][0];
      return lerp(f(i), f(Math.min(N, i + 1)), t - i);
    };
    function scur() {
      if (!BASE) return;
      const t = season ? S : cl(D, 0, N);
      $("lv-scur").style.opacity = OFF && !season ? 0 : 1;
      $("lv-scur").style.transform = `translateX(${f1(6 + ((sw - 12) * t) / N)}px)`;
      $("lv-sdot").style.top = f1(tyS(!season && WATER !== null ? WATER : tempAt(t))) + "px";
    }
    const LYS = {
      Tunglsljós:
        "Hæðin sýnir hve mikið tunglið lýsir upp nóttina í heiðskíru. Punktarnir eru fullt tungl. Mikil tunglbirta dregur úr urriðanum.",
      Vatnshiti:
        "Hvíta línan er mælingin í ár, svo langt sem hún nær. Litaða línan er meðalár og skyggða svæðið sýnir hvað er algengt: þar lentu um átta ár af hverjum tíu á árunum 2000–2020.",
      Mýfluga:
        "Púpur rykmýs á leið upp að yfirborði, mest í maí og byrjun júní. Heill litur er byggður á mælingum, skástrikaður er áætlaður.",
      Vorfluga: "Mest á ferðinni í júlí og ágúst. Skástrikað því tíminn er áætlaður.",
      Vatnabobbi: "Aðalfæða kuðungableikjunnar allt sumarið. Mest á 0–10 metra dýpi í grýttum botni.",
      Urriði: "Sýnir hve mikið er af urriða við land. Mest á vorin og aftur á haustin, minna um mitt sumar. Áætlað.",
      Kuðungableikja:
        "Sýnir hve mikið er af kuðungableikju við land. Hún kemur nær þegar vatnið hlýnar og er þar mest í júlí og ágúst. Áætlað.",
    };
    $("lv-slab").innerHTML = Object.keys(LYS)
      .map(
        (n, i) =>
          `<div class="ly"><button type="button" aria-describedby="ly-${i}" aria-expanded="false"><span>${n}</span></button><p id="ly-${i}" role="tooltip">${LYS[n]}</p></div>`,
      )
      .join("");
    const LB = [...document.querySelectorAll(".ly")],
      shut = (x) =>
        LB.forEach((l) => {
          if (l !== x) {
            l.classList.remove("op");
            l.firstChild.setAttribute("aria-expanded", "false");
          }
        });
    LB.forEach(
      (l) =>
        (l.firstChild.onclick = () => {
          shut(l);
          l.firstChild.setAttribute("aria-expanded", String(l.classList.toggle("op")));
        }),
    );
    addEventListener("pointerdown", (e) => {
      if (!e.target.closest(".ly")) shut();
    });
    /* ── Textinn á myndinni ── */
    const hm = (d) => {
      const m = Math.round(+d / 6e4) % 1440;
      return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    };
    const cloudW = (c) =>
      c <= 20 ? "heiðskírt" : c <= 45 ? "léttskýjað" : c <= 70 ? "hálfskýjað" : c <= 88 ? "skýjað" : "alskýjað";
    let lastK = "";
    function text(force) {
      const h = Math.round(season ? hr : tauT),
        d = season ? Math.round(ST) : D,
        k = [season, d, h, D].join();
      if (k === lastK && !force) return;
      lastK = k;
      const abs = d + Math.floor(h / 24),
        H = h % 24,
        n = Math.floor(h / 24),
        dt = new Date(ms(abs, 0)),
        ds = `${dt.getUTCDate()}. ${MON[dt.getUTCMonth()]}`,
        t = ms(d, h),
        late = now0 >= 5;
      let w;
      if (season) w = ds;
      else if (n === 0) w = H < 5 ? (late ? "Síðustu nótt" : "Í nótt") : H < 18 ? "Í dag" : "Í kvöld";
      else if (n === 1)
        w = H < 5 ? (late ? "Í nótt" : "Aðra nótt") : H < 12 ? "Í fyrramálið" : H < 18 ? "Á morgun" : "Annað kvöld";
      else w = ds;
      const wx = weather(h),
        sun = SunCalc.getTimes(new Date(ms(abs, 12)), LAT, LON),
        il = SunCalc.getMoonIllumination(new Date(t)).fraction,
        mup = SunCalc.getMoonPosition(new Date(t), LAT, LON).altitude / RAD > 2,
        dark = alt(t).altitude / RAD < -4;
      const set = sun.sunset,
        rise = sun.sunrise;
      let l = H < 5 && t < +rise ? "Sólarupprás " + hm(rise) : "Sólsetur " + hm(set);
      if (dark && mup && il > 0.97 && wx.c < 60) l = "Fullt tungl";
      const b =
          season || !SC
            ? l
            : `${l}, ${wx.r > 0.15 ? (wx.t < 0.5 ? "snjókoma" : wx.t < 2 ? "slydda" : "rigning") : cloudW(wx.c)}`,
        c = season
          ? BASE
            ? `Vatnið ${MEAS(d) !== null ? "" : "að jafnaði "}${deg(tempAt(d))}`
            : ""
          : [SC ? `${String(Math.round(wx.t) || 0).replace("-", "−")} °C` : "", WATER !== null ? `vatnið ${deg(WATER)}` : ""]
              .filter(Boolean)
              .join(", ");
      $("lv-date").textContent = `${w} kl. ${H}`;
      $("lv-a").textContent = b;
      $("lv-b").textContent = c;
      const R0 = $("lv-r"),
        R1 = $("lv-sr");
      if (!season && SC) {
        const i = cl(h, 0, 72),
          q = (v) =>
            v === undefined ? "" : ["mjög litlar", "litlar", "sæmilegar", "góðar", "mjög góðar"][Math.round(v)];
        R0.value = h;
        R0.setAttribute(
          "aria-valuetext",
          `${w} kl. ${H}. ${OFF ? "" : `Líkur á urriða ${q(FC.raw[i * 2].tr)}. Líkur á bleikju ${q(FC.raw[i * 2].ch)}. `}${NAMES[wx.dir]} ${Math.round(wx.w)} metrar á sekúndu${FC.bad[i] > 0.5 ? ", of hvasst til að kasta" : ""}.`,
        );
      }
      R1.value = d;
      R1.setAttribute("aria-valuetext", ds);
      c2.setAttribute("aria-label", `Þversnið af Þingvallavatni, ${w} kl. ${H}. ${b}. ${c}.`);
      $("lv-back").style.visibility = season ? "visible" : "hidden";
      $("veidispa").classList.toggle("sea", season);
    }
    /* ── Stýring ── */
    const setPlay = (p) => {
      play = p;
      $("lv-ic").setAttribute("d", p ? "M3 2h4v14H3zM11 2h4v14h-4z" : "M4 2l12 7-12 7z");
      $("lv-pt").textContent = p ? "Stöðva" : "Spila sumarið";
      $("lv-play").setAttribute("aria-label", p ? "Stöðva" : "Spila sumarið");
    };
    const snap = () => {
      if (still) {
        tau = tauT;
        S = ST;
        for (const k in EN) delete EN[k];
        frame(0);
      }
    };
    const toHour = (v) => {
      setPlay(false);
      if (season) {
        season = false;
        tau = tauT = cl(v, 0, 72);
      }
      tauT = cl(v, 0, 72);
      snap();
    };
    const toDay = (v) => {
      if (!season) {
        season = true;
        hr = OFF ? 21 : ((Math.round(tauT) % 24) + 24) % 24;
        S = cl(D, 0, N);
      }
      ST = cl(v, 0, N);
      snap();
    };
    const pick = (k) => {
      sel = k;
      $("lv-card").hidden = !k;
      $("lv-hud").hidden = !!k && W < 700;
      if (k) {
        $("lv-ch").textContent = INFO[k][0];
        $("lv-cp").textContent = INFO[k][1];
      }
      if (still) frame(0);
    };
    tags.forEach(
      (e) =>
        (e.onclick = () => {
          if (!moved) pick(e.dataset.k);
        }),
    );
    $("lv-x").onclick = () => pick(null);
    addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (sel) pick(null);
        shut();
      }
    });
    $("lv-r").oninput = (e) => toHour(+e.target.value);
    $("lv-sr").oninput = (e) => {
      setPlay(false);
      toDay(+e.target.value);
    };
    $("lv-play").onclick = () => {
      if (play) return setPlay(false);
      pick(null);
      if (still) {
        toDay(ST >= N ? 0 : (season ? ST : 0) + 14);
        return;
      }
      toDay(season && ST < N - 1 ? ST : 0);
      S = ST;
      setPlay(true);
    };
    $("lv-back").onclick = () => toHour(now0);
    document
      .querySelectorAll("#lv-days button")
      .forEach((b, i) => (b.onclick = () => toHour(i * 24 + (i ? Math.max(1, tauT % 24 || now0) : now0))));
    // draga á línunum: bendillinn fylgir fingrinum
    const drag = (el, fn) => {
      let on = false,
        x0 = 0,
        y0 = 0,
        go = false;
      el.addEventListener("pointerdown", (e) => {
        on = true;
        go = e.pointerType === "mouse";
        x0 = e.clientX;
        y0 = e.clientY;
        if (go) {
          el.setPointerCapture(e.pointerId);
          fn(e);
        }
      });
      el.addEventListener("pointermove", (e) => {
        if (!on) return;
        if (!go && Math.abs(e.clientX - x0) > 6) {
          go = true;
          try {
            el.setPointerCapture(e.pointerId);
          } catch {}
        }
        if (go) fn(e);
      });
      el.addEventListener("pointerup", (e) => {
        if (on && !go) fn(e);
        on = false;
      });
      el.addEventListener("pointercancel", () => (on = false));
    };
    drag($("lv-view"), (e) => {
      const q = $("lv-view").getBoundingClientRect(),
        lo = small ? page * 24 + 0.01 : 0;
      toHour(Math.max(lo, cl((e.clientX - q.left) / q.width) * (small ? 24 : 72) + (small ? page * 24 : 0)));
    });
    drag($("lv-sum"), (e) => {
      const q = $("lv-sum").getBoundingClientRect();
      setPlay(false);
      toDay(cl((e.clientX - q.left - 6) / (q.width - 12)) * N);
    });
    let dr = null,
      moved = false;
    st.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".lv-card")) return;
      moved = false;
      dr = { x: e.clientX, v: season ? ST : tauT };
    });
    addEventListener("pointermove", (e) => {
      if (!dr) return;
      const d = e.clientX - dr.x;
      if (!moved && Math.abs(d) < 6) return;
      if (!moved) {
        moved = true;
        st.classList.add("drag");
        try {
          st.setPointerCapture(e.pointerId);
        } catch {}
      }
      if (season) {
        setPlay(false);
        toDay(dr.v - (d / W) * (W < 600 ? 60 : 90));
      } else toHour(dr.v - (d / W) * (W < 600 ? 18 : 30));
    });
    addEventListener("pointerup", (e) => {
      if (dr && !moved && sel && !e.target.closest(".lv-tag")) pick(null);
      dr = null;
      st.classList.remove("drag");
    });
    addEventListener("pointercancel", () => {
      dr = null;
      st.classList.remove("drag");
    });
    function size() {
      W = st.clientWidth;
      H = st.clientHeight;
      if (!W) return;
      WW = W;
      SF = H * (W < 600 ? 0.42 : 0.37);
      DP = Math.min(2, devicePixelRatio || 1);
      c2.width = W * DP;
      c2.height = H * DP;
      GP = Math.min(DP, W * H * DP * DP > 1.5e6 ? Math.sqrt(1.5e6 / (W * H)) : DP) * (W < 600 ? 0.75 : 1);
      cg.width = Math.round(W * GP);
      cg.height = Math.round(H * GP);
      if (U) bedTex();
      if (F.bl.x === undefined) {
        F.bl.x = 0.34 * WW;
        F.ur.x = 0.3 * WW;
        F.bl.y = F.ur.y = H / 2;
      }
      lanes();
      summer();
      Object.assign(cam, camT());
      frame(0);
    }
    let slow = 0,
      nf = 0;
    function frame(dt) {
      if (!W) return;
      if (play) {
        ST = Math.min(N, ST + dt * 9);
        S = ST;
        if (ST >= N) setPlay(false);
      }
      const k1 = still || !dt ? 1 : Math.min(1, dt * 10);
      tau += (tauT - tau) * k1;
      S += (ST - S) * k1;
      T = season ? S : D + tau / 24;
      T = cl(T, 0, N);
      const g = env(),
        k2 = still || !dt || EN.e === undefined ? 1 : Math.min(1, dt * 7);
      for (const q in g) EN[q] = EN[q] === undefined ? g[q] : EN[q] + (g[q] - EN[q]) * k2;
      // tungl og sól stökkva ekki þvert yfir himininn
      for (const [a, b] of [
        ["mx", "mi"],
        ["sx", "sy"],
      ])
        if (Math.abs(g[a] - EN[a]) > 0.3) {
          EN[a] = g[a];
          EN[b] = g[b];
        }
      if (Math.sign(g.mi) !== Math.sign(EN.mi)) EN.mi = g.mi;
      eve = cl(Math.max(EN.ev, EN.ni));
      mor = cl(EN.mo);
      const c = camT(),
        k = still || !dt ? 1 : Math.min(1, dt * 2.4);
      if (!isNaN(c.x)) for (const q in c) cam[q] += (c[q] - cam[q]) * k;
      scene(dt);
      text();
      cursor();
      scur();
    }
    function loop(m) {
      const dt = Math.min(0.05, (m - last) / 1000);
      last = m;
      if (vis) {
        now += dt;
        frame(dt);
        if (dt > 0.034) slow++;
        if (++nf === 90) {
          if (slow > 55 && GP > 0.5 && U) {
            GP *= 0.7;
            cg.width = Math.round(W * GP);
            cg.height = Math.round(H * GP);
          }
          nf = slow = 0;
        }
      }
      requestAnimationFrame(loop);
    }
    new IntersectionObserver((e) => {
      vis = e[0].isIntersecting;
    }).observe(st);
    let HS = { state: "x" };
    /* ── Gögn ── */
    const json = (f) =>
      fetch(`${window.ASSET_BASE ?? ""}assets/data/${f}`, { cache: "no-cache" }).then((q) => {
        if (!q.ok) throw new Error(q.status);
        return q.json();
      });
    // Klukkutímaspá Bliku á 73 tíma ás frá miðnætti í dag. Göt fá gildi næsta tíma sem er til.
    function hourly(list) {
      const t0 = ms(D, 0),
        a = Array(73).fill(null);
      for (const q of list) {
        const i = Math.round((Date.parse(q.t) - t0) / HR);
        if (i >= 0 && i <= 72) a[i] = q;
      }
      if (a.filter(Boolean).length < 24) return null;
      const near = (i) => {
        for (let k = 0; k < 73; k++) {
          if (a[i - k]) return a[i - k];
          if (a[i + k]) return a[i + k];
        }
      };
      const f = a.map((q, i) => q || near(i));
      return {
        w: f.map((q) => q.w),
        d: f.map((q) => degreesToWindDir(q.d)),
        c: f.map((q) => q.c),
        t: f.map((q) => q.h),
        r: f.map((q) => q.r),
      };
    }
    // Varaleið ef klukkutímaspáin næst ekki: dagsspáin, sama gildi allan sólarhringinn
    function daily(days) {
      const by = [0, 1, 2].map((i) => days.find((q) => q.dags_spar.slice(0, 10) === iso(D + i)));
      if (!by[0]) return null;
      const f = Array.from({ length: 73 }, (_, h) => by[Math.min(2, Math.floor(h / 24))] || by[0]);
      return {
        w: f.map((q) => q.f10),
        d: f.map((q) => q.dtexti || "n"),
        c: f.map((q) => merkiToCloud[q.merki] ?? 50),
        t: f.map((q) => q.t2),
        r: f.map((q) => (q.r || 0) / 24),
      };
    }
    async function load() {
      const [kl, wa, sa, av] = (
        await Promise.allSettled([
          json("vedurspa-klst.json"),
          json("vatnshiti.json"),
          json("vatnshiti-saga.json"),
          json("vatnshiti-medalar.json"),
        ])
      ).map((q) => q.value ?? null);
      WATER = Number.isFinite(wa?.temp) ? wa.temp : null;
      TEMPS = sa || {};
      if (av) {
        BASE = Array.from({ length: N + 1 }, (_, t) => {
          const k = key(t),
            v = av.dagar[k];
          return [v, ...(av.algengt?.[k] ?? [v, v])];
        });
        HS = estimateHatchShift(TODAY, TEMPS, av);
        shift = HS.state === "ok" && HS.level !== "normal" ? HS.days : 0;
      }
      let fetched = kl?.fetched;
      SC = kl?.klst ? hourly(kl.klst) : null;
      if (!SC) {
        try {
          const q = await fetchBlikaForecast();
          SC = daily(q.days);
          fetched = q.fetched;
        } catch {
          SC = null;
        }
      }
      $("lv-spa").hidden = !SC;
      $("lv-fail").hidden = !!SC;
      $("lv-summer").hidden = !BASE;
      const note = SC && formatFetchedNote(fetched);
      $("vsp-fetched-note").textContent = note || "";
      $("vsp-fetched-note").hidden = !note;
      for (const k in EN) delete EN[k];
      forecast();
      lastK = "";
      size();
      text(1);
      // Skýjahula síðustu nátta getur verið sein; spáin er reiknuð aftur ef hún berst
      if (SC && !OFF)
        fetchHistoricalCloud()
          .then((q) => {
            CLOUDS = q;
            forecast();
            lanes();
            text(1);
          })
          .catch(() => {});
    }
    if (OFF) {
      const o = new Date(Date.UTC(YEAR + (D > N ? 1 : 0), 3, 20)),
        n = Math.round((+o - ms(D, 0)) / DAY);
      $("lv-closed").hidden = false;
      $("lv-count").textContent = n === 1 ? "Það hefst á morgun, 20. apríl." : `Það hefst 20. apríl, eftir ${n} daga.`;
    }
    new ResizeObserver(size).observe(st);
    document.fonts && document.fonts.ready.then(size);
    load();
    if (!still) requestAnimationFrame(loop);
  }
})();
