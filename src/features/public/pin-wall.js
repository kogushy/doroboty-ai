// Pin wall from the dorobotyai style reference (moodboardy/dorobotyai/listing.html).
// Keep the rendering code in step with that file; only the host bindings differ.
export function pinWall(c, hero, slot, opt) {
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl = c.getContext("webgl", { antialias: true, alpha: false }),
    ext = gl && gl.getExtension("ANGLE_instanced_arrays");
  if (!ext) {
    c.remove();
    return null;
  }

  /* znaki z listing.html: pełne części wysoko, drut niżej */
  var M = {
    build: [
      "M6 6h8v8H6zM34 6h8v8h-8zM34 34h8v8h-8zM6 34h8v8H6zM17 16h7v16h-7z",
      "M10 10h28v28H10z",
    ],
    apply: [
      "M14 14H23V34H14A10 10 0 0 1 14 14ZM34 18.5A5.5 5.5 0 1 1 34 29.5A5.5 5.5 0 1 1 34 18.5Z",
      "M14 14H34A10 10 0 0 1 34 34H14A10 10 0 0 1 14 14Z",
    ],
    lead: ["M24 8L6 40L15.5 40L24 23Z", "M24 8L42 40L32.5 40L24 23Z"],
  };
  var Q = 8,
    HI = 10,
    LO = 5.5,
    maps = {};
  Object.keys(M).forEach(function (k) {
    var a = document.createElement("canvas");
    a.width = a.height = 48 * Q;
    var g = a.getContext("2d");
    g.scale(Q, Q);
    g.lineWidth = 2.3;
    g.lineJoin = "round";
    g.strokeStyle = "#0f0";
    g.stroke(new Path2D(M[k][1]));
    g.fillStyle = "#f00";
    g.fill(new Path2D(M[k][0]));
    maps[k] = g.getImageData(0, 0, 48 * Q, 48 * Q).data;
  });

  /* siatka szpilek (heksagonalna); powstaje w alloc() dokładnie na tyle duża, ile widać w kadrze */
  var SP = 1.22,
    NX = 0,
    NY = 0,
    N = 0,
    X,
    Y,
    H,
    W,
    T,
    T2,
    A,
    S,
    D,
    K,
    I,
    P,
    FR,
    Z,
    SH,
    RN,
    DF,
    RS,
    DR,
    BP,
    cx = 24,
    cy = 1,
    sc = 1,
    cur = "build",
    started = false;
  function rnd(n, k) {
    return Math.abs(Math.sin(n * k + 1.7) * 43758.5453) % 1;
  }
  function alloc(x0, x1, y0, y1) {
    NX = Math.ceil((x1 - x0) / SP) + 1;
    NY = Math.ceil((y1 - y0) / (SP * 0.866)) + 1;
    N = NX * NY;
    function f() {
      return new Float32Array(N);
    }
    X = f();
    Y = f();
    H = f();
    W = f();
    T = f();
    T2 = f();
    A = f();
    S = f();
    D = f();
    K = f();
    P = f();
    FR = f();
    Z = f();
    SH = f();
    RN = f();
    DF = f();
    RS = f();
    DR = f();
    BP = f();
    I = new Float32Array(N * 10);
    for (var n = 0; n < N; n++) {
      var j = (n / NX) | 0;
      X[n] = x0 + ((n % NX) + (j % 2) * 0.5) * SP;
      Y[n] = y0 + j * SP * 0.866;
      D[n] = K[n] = -1;
      S[n] = 1;
      FR[n] = 2.3 + 0.7 * rnd(n, 12.9898);
      RN[n] = rnd(n, 78.233);
      if (started || still) H[n] = T[n] = target(cur, n);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    gl.bufferData(gl.ARRAY_BUFFER, I.byteLength, gl.DYNAMIC_DRAW);
  }
  /* szpilki nie stoją równo jak pod linijkę: każda ma własną, stałą różnicę wysokości (na znaku większą, w ścianie ledwo widoczną) */
  function target(k, n) {
    var h = base(k, n),
      j = (FR[n] - 2.3) / 0.7 - 0.5;
    return h + j * (h ? 1 + h * 0.1 : 0.55);
  }
  function base(k, n) {
    /* baner: bez znaku, ale z łagodnymi wzniesieniami, żeby ściana łapała światło i cień jak w hero */
    if (opt.flat)
      return (
        5.5 *
        Math.pow(
          0.5 +
            0.5 * Math.sin(X[n] * 0.13 + Y[n] * 0.07 + 1.2) * Math.cos(Y[n] * 0.19 - X[n] * 0.05),
          3,
        )
      );
    var u = (X[n] - cx) / sc + 24,
      v = 24 - (Y[n] - cy) / sc;
    if (u < 0 || v < 0 || u >= 48 || v >= 48) return 0;
    var o = (((v * Q) | 0) * 48 * Q + ((u * Q) | 0)) * 4,
      m = maps[k];
    return m[o + 3] < 110 ? 0 : m[o] > m[o + 1] ? HI : LO;
  }

  /* jedna szpilka: walec z zaokrągloną główką */
  var SEG = 10,
    R = 0.53,
    prof = [
      [1, 0, 1, 0, 0],
      [1, 0, 1, 0, 1],
      [0.93, 0.2, 0.82, 0.57, 1],
      [0.68, 0.37, 0.5, 0.87, 1],
      [0.34, 0.46, 0.22, 0.975, 1],
      [0, 0.49, 0, 1, 1],
    ],
    vb = [],
    ib = [];
  prof.forEach(function (p) {
    for (var s = 0; s <= SEG; s++) {
      var a = (s / SEG) * 6.28319,
        x = Math.cos(a),
        y = Math.sin(a);
      vb.push(x * p[0] * R, y * p[0] * R, p[1], p[4], x * p[2], y * p[2], p[3]);
    }
  });
  for (var r = 0; r < prof.length - 1; r++)
    for (var s = 0; s < SEG; s++) {
      var a = r * (SEG + 1) + s,
        b = a + SEG + 1;
      ib.push(a, a + 1, b, a + 1, b + 1, b);
    }

  var VS =
    "attribute vec4 v;attribute vec3 nn;attribute vec4 i;attribute float o;attribute vec3 pr;attribute vec2 qq;varying vec3 vp;varying vec2 vq;uniform mat3 uR;uniform vec4 uP;uniform vec2 uS;varying vec3 vn,vw;varying vec3 vi;varying vec3 vv;" +
    "void main(){vp=pr;vq=qq;vec3 w=vec3(i.xy+v.xy,mix(-9.,i.z+v.z,v.w));vw=w;vn=uR*nn;vi=vec3(i.z,i.w,o);vec3 p=uR*w;p.xy+=uS;p.z-=uP.z;vv=p;gl_Position=vec4(p.x*uP.x,p.y*uP.y,(-p.z*1.5-150.),-p.z);}";
  var FS =
    "precision highp float;varying vec3 vn,vw,vi,vv,vp;varying vec2 vq;uniform float uT,uL,uSw,uBv;uniform vec4 uB;" +
    "float b(float v,float a,float c,float w){return smoothstep(a-w,a+w,v)*(1.-smoothstep(c-w,c+w,v));}" +
    /* miękkie studio: duży softbox z lewej góry, słabe światło z prawej, ciepłe odbicie z lewego dołu */
    "vec3 env(vec3 r){vec3 c=mix(vec3(.030,.028,.026),vec3(.235,.24,.247),smoothstep(-.6,1.,r.y));" +
    "c+=vec3(1.18,1.175,1.16)*b(r.x,-.80,.02,.22)*b(r.y,.08,.82,.22);c+=vec3(.42,.43,.445)*b(r.x,.42,.72,.16)*b(r.y,-.5,.8,.35);" +
    "c+=vec3(.30,.075,.035)*b(r.x,-1.2,-.1,.35)*b(r.y,-1.,-.3,.3);return c;}" +
    "float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}" +
    "void main(){float cap=step(vi.x+.02,vw.z);vec3 n=normalize(vn+vec3(vq.y-.5,fract(vq.y*7.3)-.5,0.)*.13*cap),e=normalize(vv),r=reflect(e,n);" +
    "r.xy+=vec2(-.007,.009)*vw.xy;vec2 sl=clamp(vp.yz,-1.3,1.3);r.xy-=sl*.30;" +
    "vec3 c=env(r)*vec3(.985,.985,1.)*(.90+.20*fract(vq.y*3.7));" +
    "c*=clamp(1.+dot(sl,vec2(.34,-.40)),.45,1.4)*exp(vp.x*.46);" +
    "float up=smoothstep(.5,7.,vi.x),ao=exp(-max(vi.z+.35-vw.z,0.)*.40);" +
    "c*=mix(.10,1.,ao)*mix(.185,1.05,up);c*=1.-.88*vq.x*(cap*.25+.75);" +
    "float gx=atan(vn.y,vn.x)*1.6+vq.y*90.,gr=.55*ns(vec2(gx*3.,vw.z*.55))+.45*ns(vec2(gx*9.,vw.z*2.6));" +
    /* trzon: nierówne smugi i drobne ziarno, u dołu gaśnie w cieniu; żar sięga na każdej szpilce trochę inaczej */
    "float dn=max(vi.x-vw.z,0.);c*=mix(1.,.62+.62*gr,1.-cap)*mix(1.,mix(1.,.62,smoothstep(3.,12.,dn)),1.-cap);" +
    "float deep=smoothstep(3.,12.5,dn+(vq.y-.5)*2.6+(gr-.5)*3.);vec3 hot=vec3(.58,.062,.022)*(.62+.6*gr);" +
    "float h1=(1.-cap)*deep*(.25+.75*up);c=mix(c,hot*(.62+.5*c.g+.25*abs(n.x)),h1*.66);c=mix(c,hot*(.35+c.g*1.6),clamp(vi.y*(.34+.5*(1.-cap)),0.,.9));c*=exp(vp.x*.16);" +
    /* połyski: szeroka smuga światła wędruje po ścianie i zapala pojedyncze główki, każdą trochę inaczej */
    "float hl=pow(max(dot(n,normalize(vec3(-.34,.46,.82))),0.),46.)*cap;" +
    "float bd=(vw.x*.86-vw.y*.5)-uSw,band=exp(-bd*bd/150.),tw=pow(.5+.5*sin(uT*(.5+.9*vq.y)+vq.y*61.),14.);" +
    "c+=vec3(1.,.97,.91)*hl*(band*(.35+1.5*vq.y*vq.y)+tw*1.1)*(.26+.74*up)*(1.-.8*vq.x)*exp(vp.x*.5);" +
    /* tło: połysk płynie po ścianie nieregularnymi plamami, a na każdej kulce punkt światła przesuwa się z boku na bok */
    "float r2=fract(vq.y*17.31),fl=ns(vw.xy*.085+vec2(-uT*.42,uT*.20))*.65+ns(vw.xy*.21+vec2(uT*.30,uT*.36))*.35;" +
    "float ph=uT*(.9+.5*r2)+r2*6.28;vec3 ld=normalize(vec3(-.30+.42*sin(ph),.40+.16*cos(ph*.8),.86));" +
    "float hb=pow(max(dot(n,ld),0.),60.)*cap,tb=smoothstep(.48,.70,fl)*(.25+.75*r2)*step(.35,fract(vq.y*5.7));" +
    "c+=vec3(1.,.97,.92)*hb*tb*1.0*(1.-up)*(1.-.95*vq.x)*exp(vp.x*.5);" +
    /* figura: wąski refleks spływa po trzonie z góry na dół, a na główkach zapala się mocniejszy punkt */
    "float edge=pow(max(dot(normalize(n.xy+1e-4),normalize(vec2(-.35,-.94))),0.),10.)*(1.-cap);" +
    "float run=fract(uT*.16+vw.x*.012-vw.y*.008+vq.y*.22)*3.2-.6,dz=dn/10.-run,st=exp(-dz*dz*26.);" +
    "c+=vec3(1.,.93,.84)*edge*up*(.10+st*.85)*(.45+.75*gr)*(1.-.6*vq.x);" +
    "c+=vec3(1.,.98,.95)*pow(hl,1.6)*up*pow(.5+.5*sin(uT*(.8+r2)+r2*47.),20.)*1.3;" +
    "c=1.-exp(-c*1.55);c=pow(max(c,0.),vec3(.4545));" +
    /* szpilki wokół przycisku wychodzą z ciemności, gdy się go dotyka */
    "vec2 pb=max(abs(vw.xy-uB.xy)-uB.zw,0.);float f=max(smoothstep(uL-36.,uL+24.,vw.x),uBv*.85*exp(-dot(pb,pb)/60.)*(.55+.45*vq.y));gl_FragColor=vec4(mix(vec3(.0745,.0667,.0627),c,f*(.80+.20*up)),1.);}";
  function sh(t, s) {
    var o = gl.createShader(t);
    gl.shaderSource(o, s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
    return o;
  }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  gl.useProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(pr));
  function at(n) {
    return gl.getAttribLocation(pr, n);
  }
  function un(n) {
    return gl.getUniformLocation(pr, n);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vb), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(at("v"));
  gl.vertexAttribPointer(at("v"), 4, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(at("nn"));
  gl.vertexAttribPointer(at("nn"), 3, gl.FLOAT, false, 28, 16);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ib), gl.STATIC_DRAW);
  var inst = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, inst);
  [
    ["i", 4, 0],
    ["o", 1, 16],
    ["pr", 3, 20],
    ["qq", 2, 32],
  ].forEach(function (q) {
    var l = at(q[0]);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, q[1], gl.FLOAT, false, 40, q[2]);
    ext.vertexAttribDivisorANGLE(l, 1);
  });
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.0745, 0.0667, 0.0627, 1);
  var uR = un("uR"),
    uP = un("uP"),
    uS = un("uS"),
    uT = un("uT"),
    uL = un("uL"),
    uSw = un("uSw"),
    uB = un("uB"),
    uBv = un("uBv");

  /* kamera: lekko z dołu i z boku, żeby było widać trzony; kadr liczony tak, żeby znak wypadł w miejscu .obj */
  var rx = -0.4,
    ry = -0.2,
    RM,
    DIST = 150,
    fy = 1,
    fx = 1,
    offX = 0,
    offY = 0,
    left = -6,
    cw = 0,
    ch = 0;
  (function () {
    var a = Math.cos(rx),
      b = Math.sin(rx),
      e = Math.cos(ry),
      f = Math.sin(ry);
    RM = [e, b * f, -a * f, 0, a, b, f, -b * e, a * e];
  })();
  function inv(v) {
    return [
      RM[0] * v[0] + RM[1] * v[1] + RM[2] * v[2],
      RM[3] * v[0] + RM[4] * v[1] + RM[5] * v[2],
      RM[6] * v[0] + RM[7] * v[1] + RM[8] * v[2],
    ];
  }
  function hit(nx, ny, z) {
    var a = inv([-offX, -offY, DIST]),
      b = inv([nx / fx, ny / fy, -1]),
      t = (z - a[2]) / b[2];
    return [a[0] + b[0] * t, a[1] + b[1] * t];
  }
  /* gdy animacja zwalnia, obraz schodzi na niższą rozdzielczość; po kilku płynnych sekundach wraca (najwyżej 2 razy) */
  var RES = [1, 0.75, 0.55],
    rq = 0,
    qT = 0,
    qN = 0,
    okT = 0,
    ups = 0;
  function pace(ms) {
    if (ms > 500) {
      qT = qN = 0;
      return;
    }
    qT += ms;
    qN++;
    if (qT < 1000) return;
    var avg = qT / qN;
    qT = qN = 0;
    if (avg > 26) {
      okT = 0;
      if (rq < 2) {
        rq++;
        res();
      }
    } else if (avg < 18 && rq && ups < 2 && ++okT >= 5) {
      okT = 0;
      ups++;
      rq--;
      res();
    }
  }
  function res() {
    var d = Math.min(2, devicePixelRatio || 1) * RES[rq];
    c.width = Math.round(cw * d);
    c.height = Math.round(ch * d);
    gl.viewport(0, 0, c.width, c.height);
  }
  function size() {
    var a = hero.getBoundingClientRect(),
      b = (slot || hero).getBoundingClientRect(),
      w = hero.clientWidth,
      h = hero.clientHeight;
    if (!w || !h || !b.width) return;
    cw = w;
    ch = h;
    res();
    var s = opt.unit || Math.min(b.width / 40, b.height / 36),
      m = [cx, cy, 4];
    fy = DIST / (h / s / 2);
    fx = (fy * h) / w;
    var vx = RM[0] * m[0] + RM[3] * m[1] + RM[6] * m[2],
      vy = RM[1] * m[0] + RM[4] * m[1] + RM[7] * m[2],
      dep = DIST - (RM[2] * m[0] + RM[5] * m[1] + RM[8] * m[2]);
    offX = ((((b.left - a.left + b.width / 2) / w) * 2 - 1) * dep) / fx - vx;
    offY = ((1 - ((b.top - a.top + b.height / 2) / h) * 2) * dep) / fy - vy;
    /* środek widocznej bryły (od podstawy po główki) wypada w połowie wysokości między menu a zakładkami */
    var mid = opt.mid && opt.mid();
    if (mid)
      for (var it = 0; it < 4; it++) {
        var lo = 9,
          hi = -9;
        [-16, 16].forEach(function (x) {
          [-16, 16].forEach(function (y) {
            [0, HI].forEach(function (z) {
              var px = cx + x,
                py = cy + y,
                Y2 =
                  (fy * (RM[1] * px + RM[4] * py + RM[7] * z + offY)) /
                  (DIST - (RM[2] * px + RM[5] * py + RM[8] * z));
              lo = Math.min(lo, Y2);
              hi = Math.max(hi, Y2);
            });
          });
        });
        offY += ((1 - ((mid - a.top) / h) * 2 - (lo + hi) / 2) * DIST) / fy;
      }
    if (opt.fade) left = hit((w < 480 ? 0.85 : opt.fade) * 2 - 1, 0, 0)[0];
    var q = [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ],
      xs = [],
      ys = [];
    q.forEach(function (p) {
      [-1, 10].forEach(function (z) {
        var r = hit(p[0], p[1], z);
        xs.push(r[0]);
        ys.push(r[1]);
      });
    });
    /* siatka sięga daleko za przyciski na ścianie, inaczej szpilki wokół nich urywałyby się równą krawędzią */
    var edge = left - (opt.flat ? 38 : 66);
    hero.querySelectorAll(".dimple").forEach(function (d) {
      var e = d.getBoundingClientRect();
      if (e.width)
        edge = Math.min(
          edge,
          hit(((e.left - a.left) / w) * 2 - 1, 1 - ((e.top - a.top + e.height / 2) / h) * 2, 0)[0] -
            30,
        );
    });
    alloc(
      Math.max(edge, Math.min.apply(null, xs) - 3),
      Math.max.apply(null, xs) + 3,
      Math.min.apply(null, ys) - 3,
      Math.max.apply(null, ys) + 3,
    );
  }

  var mouse = null,
    press = 0;
  function pick(ev) {
    var q = c.getBoundingClientRect();
    return hit(
      ((ev.clientX - q.left) / q.width) * 2 - 1,
      1 - ((ev.clientY - q.top) / q.height) * 2,
      tip,
    );
  }
  /* zmiana znaku: stary spokojnie się zanurza, a nowy chwilę później wyłania. Każda szpilka jedzie po łagodnej krzywej a ruch przechodzi przez znak jak miękkie zbocze.
     sl = tempo: 1 w pętli, mniej po kliknięciu zakładki, żeby reakcja była od razu widoczna */
  /* G = szpilki wspólne dla starego i nowego znaku: one też się zanurzają i wynurzają, inaczej stałyby jak nieruchomy blok */
  /* zmiana znaku: każda szpilka ma za każdym razem nowy, losowy przebieg: kiedy rusza (D), jak długo opada (DF), kiedy zaczyna rosnąć (RS), jak długo rośnie (DR)
     i czy po drodze wyskoczy ponad resztę, czy się ociągnie (BP). Miękkie plamy przyspieszają jedne okolice, więc nie ma ani równego frontu, ani bloku */
  var slow = 1;
  function ease(u) {
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * u * (u * (u * 6 - 15) + 10);
  }
  function change(k, ox, oy, sl) {
    slow = sl;
    var a = Math.random() * 6.3,
      b = Math.random() * 6.3,
      R = Math.random;
    for (var n = 0; n < N; n++) {
      T2[n] = target(k, n);
      S[n] = 1;
      var patch =
          0.5 +
          0.5 * Math.sin(X[n] * 0.19 + Y[n] * 0.11 + a) * Math.sin(Y[n] * 0.23 - X[n] * 0.07 + b),
        late = R();
      late *= late;
      D[n] = (Math.hypot(X[n] - ox, Y[n] - oy) / 150 + patch * 0.5 + late * 0.9) * sl;
      DF[n] = 0.9 + 1.3 * R();
      RS[n] = 0.75 + 0.9 * R();
      DR[n] = 1.1 + 1.3 * R();
      BP[n] = R() < 0.22 ? 0.3 + 0.35 * R() : (R() - 0.6) * 0.4;
    }
    cur = k;
  }
  /* fala po kliknięciu w ścianę: tylko trąca szpilki, nie zmienia znaku */
  function ripple(ox, oy) {
    for (var n = 0; n < N; n++) K[n] = Math.hypot(X[n] - ox, Y[n] - oy) / 62;
  }
  /* Nacisk: opuszek palca (paraboloida) ślizga się po ścianie. Wciska tylko te szpilki, których dotyka.
     P = wciśnięcie szpilki: w dół idzie od razu za palcem, w górę wraca powoli i z tarciem, każda szpilka odrobinę inaczej. */
  /* pad: przycisk leżący na ścianie; wciśnięty pociąga w dół szpilki pod sobą i tuż obok */
  var pad = { x: 0, y: 0, w: 0, h: 0, d: 0, to: 0 };
  function padBind(b) {
    var w = b.parentNode,
      NEAR = 4;
    function at() {
      pad.own = b;
      var q = c.getBoundingClientRect(),
        r = w.getBoundingClientRect();
      function f(x, y) {
        return hit(((x - q.left) / q.width) * 2 - 1, 1 - ((y - q.top) / q.height) * 2, 0);
      }
      var l = f(r.left, r.bottom),
        h = f(r.right, r.top);
      pad.x = (l[0] + h[0]) / 2;
      pad.y = (l[1] + h[1]) / 2;
      pad.w = Math.max(0, (h[0] - l[0]) / 2 - 1);
      pad.h = Math.max(0, (h[1] - l[1]) / 2 - 1);
    }
    /* szybkie kliknięcie też ma być widać: przycisk zostaje na dole co najmniej 0,24 s */
    var t0 = 0,
      tm = 0;
    function down() {
      clearTimeout(tm);
      if (!b.classList.contains("down")) at();
      b.classList.add("down");
      pad.to = still ? 0 : 7;
      t0 = performance.now();
    }
    function up(over) {
      if (!b.classList.contains("down")) {
        if (pad.own === b) pad.to = 0;
        return;
      }
      clearTimeout(tm);
      tm = setTimeout(
        function () {
          rise(over);
        },
        Math.max(0, 240 - (performance.now() - t0)),
      );
    }
    function rise(over) {
      if (!still && pad.own === b) ripple(pad.x, pad.y);
      b.classList.remove("down");
      if (pad.own === b) pad.to = over && !still && w.matches(":hover") ? NEAR : 0;
    }
    w.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "mouse" && !still) {
        at();
        pad.to = NEAR;
      }
    });
    w.addEventListener("pointerleave", function () {
      up(false);
    });
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointerup", function (e) {
      up(e.pointerType === "mouse");
    });
    b.addEventListener("pointercancel", function () {
      up(false);
    });
    b.addEventListener("dragstart", function (e) {
      e.preventDefault();
    });
    b.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.repeat) {
        down();
        setTimeout(function () {
          up(false);
        }, 180);
      }
    });
  }
  var tip = 0,
    fing = [0, 0];
  function surf(x, y) {
    /* średnia wysokość ściany pod palcem */
    var s = 0,
      w = 0;
    for (var n = 0; n < N; n++) {
      var a = X[n] - x,
        b = Y[n] - y,
        q = a * a + b * b;
      if (q < 9) {
        var g = 1 - q / 9;
        s += H[n] * g;
        w += g;
      }
    }
    return w ? s / w : 0;
  }
  function step(dt, time) {
    if (mouse) {
      if (press < 0.02) {
        fing = [mouse[0], mouse[1]];
        tip = surf(fing[0], fing[1]);
      }
      var fo = 1 - Math.exp(-dt * 20);
      fing[0] += (mouse[0] - fing[0]) * fo;
      fing[1] += (mouse[1] - fing[1]) * fo;
      tip += (surf(fing[0], fing[1]) - tip) * (1 - Math.exp(-dt * 9));
    }
    press += ((mouse ? 1 : 0) - press) * (1 - Math.exp(-dt * (mouse ? 7 : 12)));
    pad.d += (pad.to - pad.d) * (1 - Math.exp(-dt * (pad.to > pad.d ? (pad.to > 5 ? 24 : 11) : 8)));
    /* na figurze palec wchodzi głębiej niż w płaską ścianę (5,4 → ok. 9); szerokość odcisku zostaje ta sama */
    var deep = 5.4 + 0.36 * Math.max(0, tip),
      curve = 25.8 / deep,
      cap = deep * 1.06,
      low = tip - deep * press,
      on = mouse && press > 0.02;
    for (var n = 0; n < N; n++) {
      if (D[n] >= 0) {
        D[n] -= dt;
        if (D[n] < 0) {
          A[n] = T[n];
          S[n] = 0;
        }
      }
      if (S[n] < 1) {
        var full = Math.max(DF[n], RS[n] + DR[n]);
        S[n] = Math.min(1, S[n] + dt / (full * slow));
        var u = S[n] * full,
          vv = S[n] * (1 - S[n]),
          top = Math.max(A[n], T2[n]);
        T[n] =
          A[n] * (1 - ease(u / DF[n])) +
          T2[n] * ease((u - RS[n]) / DR[n]) +
          (top > 2 ? top * BP[n] * 16 * vv * vv : 0);
        if (T[n] < 0) T[n] = 0;
        if (S[n] === 1) T[n] = T2[n];
      }
      if (K[n] >= 0) {
        K[n] -= dt;
        if (K[n] < 0) W[n] += 13;
      }
      /* do tego każda powoli unosi się i opada we własnym rytmie, a co piąta wyraźnie mocniej */
      var q0 = RN[n],
        amp = (0.12 + 0.034 * Math.max(0, T[n])) * ((q0 * 7.13) % 1 > 0.8 ? 2.9 : 1);
      var g =
        T[n] +
        (still
          ? 0
          : 0.32 * Math.sin(X[n] * 0.13 + time * 0.9) * Math.sin(Y[n] * 0.17 - time * 0.7) +
            amp * Math.sin(time * (0.45 + 0.6 * q0) + q0 * 97));
      W[n] += ((g - H[n]) * 95 - W[n] * 14.5) * dt;
      H[n] += W[n] * dt;
      var want = 0;
      if (on) {
        var a = X[n] - fing[0],
          b = Y[n] - fing[1],
          q = a * a + b * b;
        if (q < 110) {
          var over = H[n] - (low + q / curve);
          want = -0.5 * (over + Math.sqrt(over * over + 0.5)) * (1 - q / 110);
          want = want > -0.04 ? 0 : -cap * (1 - Math.exp((want / cap) * 1.35));
        }
      }
      if (pad.d > 0.05) {
        var px = Math.max(Math.abs(X[n] - pad.x) - pad.w, 0),
          py = Math.max(Math.abs(Y[n] - pad.y) - pad.h, 0);
        want = Math.min(want, -pad.d * Math.exp(-(px * px + py * py) / 26));
        if (want > -0.04) want = 0;
      }
      var v = want < P[n] ? 26 : FR[n];
      P[n] += (want - P[n]) * (1 - Math.exp(-dt * v));
      if (P[n] > -0.004) P[n] = 0;
    }
  }
  function draw(time) {
    for (var n0 = 0; n0 < N; n0++) Z[n0] = H[n0] + P[n0];
    for (var n = 0; n < N; n++) {
      var i = n % NX,
        j = (n / NX) | 0,
        od = j % 2,
        up = j < NY - 1 ? n + NX : n,
        dn = j > 0 ? n - NX : n,
        s = i > 0 && i < NX - 1 ? 1 : 0;
      var a =
          (Z[n - s] + Z[n + s] + Z[up] + Z[dn] + Z[up + (od ? s : -s)] + Z[dn + (od ? s : -s)]) / 6,
        k = n * 10;
      I[k] = X[n];
      I[k + 1] = Y[n];
      I[k + 2] = Z[n];
      I[k + 3] = Math.min(1, Math.max(0, Math.abs(W[n]) - 3) / 34);
      I[k + 4] = a;
      I[k + 5] = P[n];
      I[k + 6] = s ? (P[n + 1] - P[n - 1]) / (2 * SP) : 0;
      I[k + 7] = (P[up] - P[dn]) / (2 * SP * 0.866);
      /* cień rzucany: idziemy po siatce w stronę światła (lewa góra) */
      var shd = 0;
      for (var m = 1; m <= 11; m++) {
        var jj = j + m,
          ii = i - ((m * 0.55) | 0);
        if (jj >= NY || ii < 0) break;
        var ov = Z[jj * NX + ii] - Z[n] - m * 0.78;
        if (ov > shd) shd = ov;
      }
      SH[n] += (Math.min(1, shd / 2.4) - SH[n]) * 0.35;
      I[k + 8] = SH[n];
      I[k + 9] = RN[n];
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, I);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(uR, false, RM);
    gl.uniform4f(uP, fx, fy, DIST, 0);
    gl.uniform2f(uS, offX, offY);
    gl.uniform1f(uT, time);
    gl.uniform1f(uL, left);
    gl.uniform4f(uB, pad.x, pad.y, pad.w, pad.h);
    gl.uniform1f(uBv, Math.min(1, pad.d / 5));
    gl.uniform1f(uSw, still ? 0 : -70 + ((time % 9) / 9) * 230);
    ext.drawElementsInstancedANGLE(gl.TRIANGLES, ib.length, gl.UNSIGNED_SHORT, 0, N);
  }
  var last = 0,
    vis = true,
    dead = false,
    move,
    leave;
  function rest() {
    for (var i = 0; i < 14; i++) draw(1);
  }
  function snap(k) {
    cur = k;
    for (var n = 0; n < N; n++) {
      H[n] = T[n] = target(k, n);
      W[n] = 0;
      P[n] = 0;
      D[n] = K[n] = -1;
      S[n] = 1;
    }
    rest();
  }
  function tick(now) {
    if (dead) return;
    requestAnimationFrame(tick);
    if (!vis || !N || !c.isConnected) {
      last = now;
      return;
    }
    var dt = Math.min(0.12, (now - last) / 1000 || 0.016),
      k = Math.max(2, Math.ceil(dt / 0.02));
    if (last) pace(now - last);
    last = now;
    for (var i = 0; i < k; i++) step(dt / k, now / 1000);
    draw(now / 1000); /* przy wolnych klatkach więcej kroków, żeby animacja nie zwalniała */
  }
  /* bind: podpina ścianę do elementu. Baner jest odrysowywany przy każdej zmianie filtrów, więc ten sam canvas przechodzi do nowej karty */
  var io = new IntersectionObserver(function (x) {
    vis = x[x.length - 1].isIntersecting;
  });
  var ro = new ResizeObserver(function () {
    if (hero.clientWidth === cw && hero.clientHeight === ch) return;
    size();
    if (still) rest();
  });
  function bind(h, sl) {
    io.disconnect();
    ro.disconnect();
    hero = h;
    slot = sl;
    mouse = null;
    if (h.firstChild !== c) h.insertBefore(c, h.firstChild);
    h.classList.add("pins");
    if (h.clientWidth !== cw || h.clientHeight !== ch) {
      size();
      if (still) rest();
    }
    io.observe(h);
    ro.observe(h);
    h.addEventListener(
      "pointermove",
      (move = function (e) {
        if (still) return;
        mouse = e.target.closest("a, button, input, select, label, .dimple") ? null : pick(e);
      }),
    );
    h.addEventListener(
      "pointerleave",
      (leave = function () {
        mouse = null;
      }),
    );
    pad.d = pad.to = 0;
    h.querySelectorAll(".dimple .btn").forEach(padBind);
  }
  bind(hero, slot);
  if (!still) requestAnimationFrame(tick);
  c.addEventListener("pointerup", function (e) {
    if (e.pointerType !== "mouse") mouse = null;
  });
  c.addEventListener("click", function (e) {
    if (still) return;
    var p = pick(e);
    ripple(p[0], p[1]);
  });
  c.addEventListener("webglcontextlost", function () {
    dead = true;
    hero.classList.remove("pins");
    c.remove();
    if (opt.lost) opt.lost();
  });
  var api = {
    destroy: function () {
      dead = true;
      io.disconnect();
      ro.disconnect();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      hero.classList.remove("pins");
      c.remove();
    },
    bind: function (h, sl) {
      if (!dead) bind(h, sl);
    },
    go: function (k, loop) {
      started = true;
      if (still) snap(k);
      else change(k, cx - 20, -16, loop ? 0.68 : 0.45);
    },
  };
  return api;
}
