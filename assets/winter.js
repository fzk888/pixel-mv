(() => {
  'use strict';
  const { sin, cos, PI, round: R, floor: F, abs: A, min, max, pow, sqrt } = Math,
    tau = PI * 2;
  const clamp = (x) => min(1, max(0, x)),
    ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
    mod = (x, n) => ((x % n) + n) % n;
  const rn = (x) => mod(sin(x * 193.19 + 1.57) * 43758.545, 1),
    mix = (a, b, u) => a + (b - a) * u;
  function surface(w, h) {
    let c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    let ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    return ctx;
  }
  const stage = surface(480, 270);
  let g = stage,
    t = 0,
    u = 0,
    beat = 0,
    air = 0,
    frame = 0;
  const ink = '#102438',
    pale = '#fff4c8',
    white = '#fff9ee',
    red = '#fd5159',
    pink = '#ffa6b1',
    gold = '#ffba51',
    mint = '#64ffe9',
    cyan = '#2ccfc9',
    grape = '#ac86ff';
  function at(x, y, s, fn, r = 0, sy = s) {
    g.save();
    g.translate(R(x), R(y));
    if (r) g.rotate(r);
    g.scale(s, sy);
    fn();
    g.restore();
  }
  function alpha(a, fn) {
    g.save();
    g.globalAlpha *= clamp(a);
    fn();
    g.restore();
  }
  function B(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(R(x), R(y), R(w), R(h));
  }
  const ellipses = new Map();
  function E(x, y, w, h, c) {
    w = R(w);
    h = R(h);
    if (!w || !h) return;
    const key = w * 1024 + h;
    let shape = ellipses.get(key);
    if (!shape) {
      shape = new Path2D();
      for (let j = -h; j <= h; j++) {
        let r = R(sqrt(1 - (j * j) / (h + 0.28) ** 2) * w);
        shape.rect(-r, j, r * 2 + 1, 1);
      }
      ellipses.set(key, shape);
    }
    g.save();
    g.translate(R(x), R(y));
    g.fillStyle = c;
    g.fill(shape);
    g.restore();
  }
  function path(a) {
    g.beginPath();
    g.moveTo(R(a[0]), R(a[1]));
    for (let i = 2; i < a.length; i += 2) g.lineTo(R(a[i]), R(a[i + 1]));
  }
  function P(c, ...a) {
    path(a);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  }
  function L(c, w, ...a) {
    path(a);
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = c;
    g.stroke();
  }
  function O(c, ...a) {
    P(c, ...a);
    L(ink, 1.8, ...a, a[0], a[1]);
  }
  function grad(y, h, ...cc) {
    let f = g.createLinearGradient(0, y, 0, y + h);
    cc.forEach((c, i) => f.addColorStop(i / (cc.length - 1), c));
    return f;
  }
  function glow(x, y, r, c, a = 0.55) {
    let f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, c);
    f.addColorStop(1, c + '00');
    g.save();
    g.globalCompositeOperation = 'lighter';
    alpha(a, () => B(x - r, y - r, 2 * r, 2 * r, f));
    g.restore();
  }
  function spark(x, y, r, c = pale) {
    B(x - r, y, 2 * r + 1, 1, c);
    B(x, y - r * 1.5, 1, 3 * r + 1, c);
    if (r > 3) B(x - 1, y - 1, 3, 3, white);
  }
  function txt(s, x, y, z, c = pale, b = ink, f = 'Microsoft YaHei', w = 2) {
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + z + 'px "' + f + '",sans-serif';
    g.lineJoin = 'round';
    if (b) {
      g.strokeStyle = b;
      g.lineWidth = w;
      g.strokeText(s, x, y);
    }
    g.fillStyle = c;
    g.fillText(s, x, y);
    g.restore();
  }
  function heart(x, y, s = 1, c = red) {
    at(x, y, s, () => {
      O(c, -7, -4, -5, -6, -2, -6, 0, -4, 2, -6, 5, -6, 7, -4, 7, 0, 0, 7, -7, 0);
      B(-5, -4, 3, 2, white);
      L('#c4375a', 1, 5, 0, 0, 5);
    });
  }
  function radial(x, y, c, n = 28, v = 0.5) {
    for (let i = 0; i < n; i++) {
      let a = ((i + v * t) * tau) / n,
        r = a + 1.9 / n;
      P(c, x, y, x + 650 * cos(a), y + 650 * sin(a), x + 650 * cos(r), y + 650 * sin(r));
    }
  }
  function stria(v, c = '#fff7cc94') {
    for (let j = 0; j < 42; j++) {
      let x = mod(rn(j + 36) * 650 - t * v * (1 + rn(j)), 650) - 105;
      B(x, rn(j) * 270, 8 + rn(j + 6) * 77, j % 5 ? 1 : 2, c);
    }
  }
  function trail(x, y, n, c, dy = 0) {
    for (let j = 0; j < n; j++) {
      let h = y + sin(j / 26 - t * 9) * j * 0.056 + (dy * j) / n;
      B(x - j, h, 1, max(1, 6 - (6 * j) / n), c);
      if (j % 5 == 0) B(x - j, h + rn(j + frame) * 18 - 9, 4, 1, c);
    }
  }
  // Actor anchors: x at the horizontal registration point, y at the floor.
  function actor(id, i, x, y, h, flip = false, angle = 0, origin) {
    WinterCast.draw(g, id, i, x, y, h, flip, angle, origin);
  }
  function step3(q, a = 0.27, b = 0.61) {
    return q < a ? 0 : q < b ? 1 : 2;
  }
  function gust(x, y, s) {
    at(x, y, s, () => {
      const c = ['#0c2945', '#ff5959', '#ffac68'];
      for (let j = 0; j < 3; j++) {
        let p = [];
        for (let i = 0; i <= 52; i += 2) p.push(-i, sin(i * 0.13 - 8 * t) * (0.5 + i * 0.1) + i * 0.06);
        L(c[j], [7, 5, 1][j], ...p);
      }
      B(-48, -1 + 5 * sin(6.24 - 8 * t), 2, 3, gold);
    });
  }
  function seatedPair(x, y, k, q) {
    // The embrace is a single original double pose. Boots swing at the hem.
    at(
      x,
      y,
      k,
      () => {
        for (const [who, X] of [
          [0, -16],
          [1, 11],
        ])
          for (let j of [-1, 1]) {
            let a = sin(t * 5 + who * 1.4 + j * 0.94) * 0.29 + (who ? -0.34 : 0.37);
            at(
              X + j * 6.5,
              0,
              1,
              () => {
                O(who ? '#ffe5bc' : '#352947', -5, -2, 5, -2, 5, 12, -5, 12);
                O(who ? '#843152' : '#24162f', -5, 7, 5, 7, 5, 10, 8, 12, 8, 16, -5, 16);
                B(-4, 8, 8, 1, gold);
                B(-4, 13, 11, 2, white);
              },
              a,
            );
          }
        actor('pair.rest', 0, 0, 25, 100, false, 0, 70);
        for (const [who, X] of [
          [0, -16],
          [1, 11],
        ])
          for (let j of [-1, 1]) {
            let x = X + j * 6.45;
            O(
              who ? '#fbe1be' : '#294b70',
              x - 6,
              1,
              x - 6,
              -5,
              x - 4,
              -8,
              x + 3,
              -8,
              x + 6,
              -5,
              x + 6,
              1,
              x + 4,
              3,
              x - 4,
              3,
            );
            B(x - 4, -6, 7, 2, who ? '#ffe3c1' : '#94b7db');
            B(x - 4, 0, 9, 1, gold);
          }
        if (q > 0.22) {
          let a = clamp((q - 0.22) / 0.78);
          alpha(sin(PI * a), () => heart(12, -70 - 4 * a, 0.78));
        }
      },
      -0.043,
    );
  }
  function rush(X, Y, H, phase) {
    const i = [0, 1, 2, 1][F(mod(phase, 1) * 4)];
    actor('pair.rush', i, X, Y - A(sin(phase * tau)) * H * 0.038, H);
  }
  // Winter daylight, apricot hour, blue hour and overcast morning.
  const navy = '#122944',
    scarlet = '#ec3345',
    snow = '#fffefa',
    ice = '#a3d6ee',
    pine = '#115266';
  const blue = [
    ['#107cce', '#6bc9f4', '#fff6d9', '#d9f7ff', '#83bcde', '#4783b5', '#26628e', '#fffdf5', '#aacde8'],
    ['#3f76b3', '#ffb17d', '#fff1aa', '#ffd8ac', '#ed9576', '#c96a57', '#754a62', '#ffe6be', '#ca8980'],
    ['#041833', '#09528a', '#faad62', '#5893bf', '#204f78', '#12385c', '#072440', '#6896bd', '#366489'],
    ['#395f82', '#86acbf', '#e4eded', '#b7d2d7', '#7d9caf', '#547895', '#305373', '#e5eff3', '#9bb8cf'],
  ];
  function flake(x, y, r, c = '#ffffff') {
    at(x, y, 1, () => {
      for (let j = 0; j < 6; j++)
        at(
          0,
          0,
          r / 12,
          () => {
            L(c, 1.6, 0, 0, 0, 12);
            L(c, 1.4, -4, 5, 0, 9, 4, 5);
          },
          (j * PI) / 3,
        );
    });
  }
  function flakes(n = 75, v = 27, z = 1) {
    for (let i = 0; i < n; i++) {
      const k = 0.46 + rn(i + 9) * 1.13,
        x = mod(rn(i + 2) * 510 - v * k * t + 5 * sin(i + t * 1.8), 510) - 15,
        y = mod(rn(i + 39) * 306 + t * k * 35, 306) - 20;
      alpha(0.42 + rn(i + 33) * 0.55, () =>
        i % 31 === 4 ? flake(x, y, 3.8 * z) : B(x, y, k * 1.35 * z, k * 1.45 * z, snow),
      );
    }
  }
  function airCloud(x, y, s, c) {
    at(x, y, s, () => {
      for (let i = 0; i < 12; i++) {
        let h = 2 + rn(i + 35) * 13 * (1 - A(i - 6) / 7);
        B(i * 8, -h, 16, h, c);
        B(i * 8 + 3, -h - 2, 9, 3, c);
      }
      B(11, 2, 53, 1, c);
      B(-18, -3, 15, 2, c);
      B(94, 6, 29, 1, c);
    });
  }
  function sky(m = 0, v = 0, x = 356, y = 55, r = 25) {
    let c = blue[m];
    B(0, 0, 480, 270, grad(0, 175, ...c.slice(0, 3)));
    if (m === 2)
      for (let i = 1; i < 115; i++) {
        let X = rn(i) * 480,
          Y = rn(i + 22) * 137;
        alpha(0.26 + 0.68 * rn(i + 1) * (0.76 + 0.24 * sin(t * 4 + i)), () =>
          i % 10 ? B(X, Y, 1, 1, white) : spark(X, Y, 2),
        );
      }
    if (r) {
      glow(x, y, r * 2.9, m === 2 ? '#76bfff' : '#ffe2a8', m === 2 ? 0.29 : 0.56);
      E(x, y, r, r, m === 1 ? '#fff9cb' : '#fffdf1');
      if (m === 2)
        for (let i = 0; i < 9; i++) {
          let a = 1 + i * 3.3,
            b = rn(i + 2) * r * 0.76;
          E(x + b * sin(a), y + b * cos(a), r * 0.12, r * 0.085, '#fae7c8');
        }
    }
    for (let i = 0; i < 13; i++)
      alpha(m === 2 ? 0.14 : 0.46 + rn(i + 3) * 0.46, () =>
        airCloud(
          mod(i * 173 - v * (0.33 + rn(i + 4) * 0.19) - t * 5, 750) - 156,
          15 + rn(i) * 113,
          0.35 + rn(i + 73) * 1.1,
          m === 1 ? '#ffe299' : snow,
        ),
      );
    if (!m) for (let i = 0; i < 4; i++) P('#fffcec18', x, y, x - 135 - i * 73, 270, x - 104 - i * 72, 270);
  }
  function peak(x, y, w, h, m) {
    const c = blue[m];
    at(x, y, 1, () => {
      let ridge = [];
      for (let i = -24; i <= 24; i++) {
        let r = A(i) / 24;
        ridge.push((i * w) / 24, h * r + (sin(i * 0.76) * 0.061 + (rn(i + 68) - 0.5) * 0.07) * h * min(1, r * 7));
      }
      P(c[4], ...ridge, w, h + 50, -w, h + 50);
      let cut = [];
      for (let i = 24; i >= -24; i--) {
        let r = A(i) / 24;
        cut.push((i * w) / 24, h * (r + 0.1 + rn(i + 41) * 0.29));
      }
      P(c[7], ...ridge, ...cut);
      P(
        c[5],
        0,
        0,
        w,
        h,
        w,
        h + 33,
        -0.23 * w,
        h + 30,
        0.08 * w,
        h * 0.64,
        -0.09 * w,
        h * 0.42,
        0.04 * w,
        h * 0.2,
      );
      P(
        c[8],
        ...ridge.slice(48),
        w,
        h * 1.12,
        0.66 * w,
        h * 0.87,
        0.62 * w,
        h * 0.95,
        0.32 * w,
        h * 0.61,
        0.25 * w,
        h * 0.73,
        0.18 * w,
        h * 0.43,
        0.08 * w,
        h * 0.64,
        -0.09 * w,
        h * 0.42,
        0.04 * w,
        h * 0.2,
      );
      for (let j = -19; j < 20; j++) {
        let X = (j * w) / 24,
          Y = h * (A(j) / 24 + 0.17 + rn(j + 23) * 0.3);
        P(
          j < 0 ? c[7] : c[8],
          X,
          Y,
          X + w * 0.037,
          Y,
          X + (j < 0 ? -1 : 1) * (w * 0.04 + rn(j) * w * 0.08),
          Y + h * rn(j + 18) * 0.26,
        );
      }
    });
  }
  function peaks(m, v = 0, h = 156, k = 1) {
    const c = blue[m];
    B(0, h, 480, 270 - h, c[4]);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 6; i++) {
        let x = mod(i * 150 + 73 * j - v * (0.33 + j * 0.28) + 200, 900) - 200,
          H = (45 + rn(i + j * 7 + 21) * 65) * k;
        peak(x, h + j * 19 - H, H * 1.56, H, m);
      }
    for (let i = 0; i < 3; i++) {
      let y = h + 8 + i * 15;
      for (let j = 0; j < 480; j += 2) {
        let d = j + v * (0.68 + 0.09 * i);
        let Y = y + sin(d * 0.019 - i * 1.7) * 11 + sin(d * 0.05 + i) * 4 + rn(F(d / 2) + 12) * 5;
        B(j, Y, 2, 275 - Y, c[4 + i]);
      }
    }
  }
  function tree(x, y, s = 1, m = 0, lights = false) {
    const c = blue[m];
    at(x, y, s, () => {
      B(-3, -42, 6, 43, navy);
      B(-2, -18, 2, 17, '#ad7253');
      for (let j = 0; j < 5; j++) {
        let w = 23 - j * 3.3,
          Y = -10 - j * 12;
        P('#0c3547', -w, Y, 0, Y - 27, w, Y, 11, Y - 2, 4, Y + 2, -4, Y, -9, Y + 2);
        P(m === 2 ? '#154465' : '#1b6976', -w, Y - 3, 0, Y - 27, w - 2, Y - 4, 3, Y - 10, -5, Y - 4, -9, Y - 6);
        P(c[8], -w, Y - 6, 0, Y - 28, w, Y - 6, w - 6, Y - 8, 5, Y - 6, 1, Y - 11, -3, Y - 8, -8, Y - 9);
        P(c[7], -w, Y - 6, 0, Y - 28, w - 4, Y - 12, 4, Y - 14, -4, Y - 11, -5, Y - 14);
        if (lights)
          for (let i = 0; i < 5; i++) {
            let X = (i / 2 - 1) * w * 0.8,
              Z = Y - 6 + sin(i * 1.1 + j) * 2;
            E(X, Z, 1, 1, [pale, red, gold, mint][(i + j) % 4]);
            if ((i + j) % 3 === 0) glow(X, Z, 6, '#ffa234', 0.56 + 0.28 * sin(t * 7 + i));
          }
      }
    });
  }
  function forest(v, y, m = 0, s = 1) {
    for (let i = 0; i < 28; i++) {
      let x = mod(i * 23 - v, 644) - 58;
      tree(x, y + rn(i + 27) * 9, (0.29 + rn(i + 21) * 0.68) * s, m);
    }
  }
  function skyline(v, y = 196, m = 0) {
    const c = blue[m];
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 21; i++) {
        let x = mod(i * 32 - v * (0.5 + j * 0.5) + j * 13, 672) - 67,
          h = (30 + rn(i + 15 + j * 7) * 90) * (j ? 0.72 : 1),
          w = 27 + rn(i) * 16;
        let z = y - h + 25 * j;
        B(x, z, w, h + 120, c[4 + j]);
        B(x + w * 0.6, z, w * 0.4, h + 111, c[5 + j]);
        B(x, z, w, 3, c[7]);
        B(x + 8, z - 5, 12, 6, c[5 + j]);
        B(x + 10, z - 5, 9, 1, c[7]);
        if (i % 3 === 0) {
          B(x + 13, z - 22, 2, 18, c[5 + j]);
          B(x + 13, z - 22, 2, 2, red);
        }
        for (let l = 3; l < w - 3; l += 7)
          for (let k = 6; k < h + 3; k += 9) {
            let lit = rn(i * 33 + k + l * 73) > 0.54;
            B(x + l, z + k, 4, 5, lit ? (m === 2 ? '#ffc065' : c[3]) : c[6]);
            if (lit) B(x + l, z + k, 3, 2, pale);
          }
      }
  }
  function drift(y, m = 0, v = 0) {
    let c = blue[m];
    B(0, y, 480, 275 - y, grad(y, 270 - y, c[7], c[8]));
    for (let i = 0; i < 98; i++) {
      let X = mod(rn(i + 1) * 550 - v, 550) - 42,
        Y = y + rn(i + 39) * (270 - y);
      B(X, Y, 2 + rn(i) * 24, 1, i % 3 ? c[7] : c[8]);
    }
  }
  function lake(y, m = 0, x = 250) {
    let c = blue[m];
    B(0, y, 480, 270 - y, grad(y, 270 - y, c[4], m === 1 ? '#ee9859' : '#2999c4', c[6]));
    for (let i = 0; i < 330; i++) {
      let Y = y + rn(i + 17) * (270 - y),
        X = rn(i) * 510 - 28 + sin(t * 2 + i) * 4;
      alpha(0.25 + rn(i + 211) * 0.68, () =>
        B(X, Y, 3 + rn(i + 11) * 20, i % 9 ? 1 : 2, A(X - x) < (Y - y) * 0.45 + 24 ? white : i % 3 ? c[3] : c[6]),
      );
    }
  }
  function lamp(x, y, s = 1) {
    at(x, y, s, () => {
      B(-4, -88, 8, 89, navy);
      B(-2, -79, 2, 75, '#6097a9');
      B(-7, -10, 14, 11, navy);
      O('#ffb043', -7, -83, -10, -103, 10, -103, 7, -83);
      B(-5, -102, 8, 16, pale);
      B(0, -102, 1, 18, navy);
      O(navy, -13, -103, 0, -114, 13, -103);
      L(white, 3, -13, -105, -1, -115, 12, -105);
      glow(0, -96, 33, '#ff9e3c', 0.52 + beat * 0.15);
    });
  }
  function catenary(y, d = 0) {
    for (let i = 0; i < 3; i++) {
      let x = i * 210 - 95 - d;
      L(navy, 1, x, y, x + 60, y + 15, x + 105, y + 18, x + 154, y + 15, x + 210, y);
      for (let j = 0; j < 10; j++) {
        let X = x + j * 21,
          Y = y + 18 * sin((j * PI) / 10);
        B(X, Y, 1, 6, navy);
        E(X, Y + 7, 2, 3, j % 3 ? pale : red);
        glow(X, Y + 7, 10, '#ffbf4a', 0.38 + rn(j) * 0.4);
      }
    }
  }
  function houses(v, y, m = 0, shops = false) {
    let c = blue[m];
    for (let i = 0; i < 9; i++) {
      let x = mod(i * 102 - v, 918) - 163,
        h = (shops ? 123 : 54) + rn(i + 19) * 21,
        z = y - h;
      at(x, z, 1, () => {
        B(0, 0, 96, h, navy);
        B(2, 0, 92, h - 2, [pine, '#ac453c', '#e4964d', '#277596', '#b95845'][i % 5]);
        for (let j = 6; j < h; j += 6) B(2, j, 92, 1, '#4218362d');
        O(c[8], -6, 2, 12, -25, 80, -25, 101, 2);
        P(c[7], -6, 0, 11, -26, 79, -26, 93, -8, 52, -11, 30, -6);
        B(65, -38, 10, 23, navy);
        B(63, -41, 14, 4, c[7]);
        for (let j = 0; j < 4; j++) {
          let h = mod(t * 12 + j * 8, 32);
          alpha(0.55 - h / 60, () => E(71 + h * 0.31, -45 - h, 4 + h * 0.12, 3 + h * 0.16, snow));
        }
        for (let j = 0; j < 3; j++) {
          let X = 7 + j * 28;
          B(X, 9, 25, h - 16, navy);
          B(X + 2, 11, 21, h - 20, grad(10, h - 20, '#ffeab1', '#ff9545', '#a64b37'));
          B(X + 7, 11, 2, h - 20, '#603336');
          B(X, 21, 24, 2, navy);
          for (let b = 0; b < 3; b++) B(X + 3 + b * 6, h - 16 - rn(j + b) * 12, 5, 16, '#833732');
          B(X - 1, h - 8, 27, 4, c[7]);
        }
        if (shops) {
          B(2, 3, 92, 26, navy);
          txt(['COCOA', 'BOOKS', 'BAKERY', 'SNOW', 'CAFE'][i % 5], 48, 17, 17, pale, null, 'Consolas');
          for (let j = 0; j < 10; j++) {
            B(j * 10 - 2, 30, 10, 14, j % 2 ? red : white);
            E(j * 10 + 3, 44, 5, 3, j % 2 ? '#b4253a' : '#ffd9ad');
          }
          B(-3, 29, 100, 3, snow);
          for (let j = 0; j < 3; j++) {
            let a = 10 + 28 * j;
            B(a, 50, 18, h - 69, grad(50, h - 69, '#933849', '#de6b36', '#feb650'));
            B(a + 5, 49, 1, 13, navy);
            E(a + 5, 63, 4, 3, pale);
            glow(a + 5, 63, 11, '#ffb448', 0.5);
            for (let n = 0; n < 2; n++) {
              let Y = 87 + n * 18;
              B(a - 2, Y, 22, 3, navy);
              for (let l = 0; l < 3; l++) {
                let b = a + 2 + 6 * l;
                if (i % 2 === 0) {
                  E(b, Y - 4, 3, 3, '#aa412f');
                  E(b - 1, Y - 5, 2, 2, '#ffda91');
                } else {
                  let h = 7 + rn(i + j + l + n) * 8;
                  B(b, Y - h, 4, h, [pine, gold, scarlet][(j + l) % 3]);
                  B(b, Y - 6, 3, 2, pale);
                }
              }
            }
            P('#ffebba47', a, 51, a + 6, 51, a + 18, 87, a + 18, 101);
          }
          E(48, 21, 18, 1, '#fffbc032');
        }
        B(-3, h - 4, 104, 5, c[8]);
      });
    }
  }
  function train(x, y, s = 1) {
    at(x, y, s, () => {
      for (let j = 0; j < 6; j++)
        at(-147 * j, 0, 1, () => {
          B(-150, -25, 145, 12, navy);
          for (let l of [-118, -16]) E(l, -3, 8, 8, navy);
          O('#d92e39', -143, -5, -143, -45, -138, -50, -11, -50, -4, -46, 2, -33, 2, -7, -5, -5);
          B(-141, -18, 141, 5, '#ffebba');
          B(-139, -48, 128, 3, white);
          for (let k = 0; k < 6; k++) {
            let X = -136 + k * 22;
            B(X, -41, 18, 19, navy);
            B(X + 2, -39, 14, 15, grad(-39, 16, pale, '#ffb747'));
            if (k !== 5) {
              E(X + 10, -28, 4, 5, '#5c4450');
              B(X + 5, -26, 9, 3, '#5c4450');
            } else {
              B(X - 1, -41, 2, 31, navy);
              B(X + 18, -41, 2, 31, navy);
            }
          }
          E(-3, -16, 3, 2, white);
          glow(-3, -16, 17, '#ffcd60', 0.58);
          if (!j) {
            B(-27, -51, 17, 2, navy);
            L(navy, 1, -22, -51, -39, -61, -18, -69, -12, -69);
          }
        });
    });
  }
  function rail(y, v, m = 0) {
    let c = blue[m];
    B(0, y, 480, 12, navy);
    B(0, y + 3, 480, 3, c[4]);
    B(0, y + 10, 480, 2, c[6]);
    for (let i = 0; i < 9; i++) {
      let x = mod(i * 89 - v, 801) - 115;
      B(x, y + 12, 12, 108, c[6]);
      L(c[6], 5, x, y + 43, x + 36, y + 13);
      L(c[6], 5, x, y + 42, x - 29, y + 13);
    }
    B(0, y, 480, 3, c[7]);
  }
  function fence(y, v, m = 0) {
    let c = blue[m];
    for (let j = 0; j < 2; j++) {
      B(0, y + j * 16, 480, 4, navy);
      B(0, y - 2 + j * 16, 480, 3, c[7]);
    }
    for (let i = 0; i < 14; i++) {
      let x = mod(i * 50 - v, 700) - 56;
      B(x, y - 5, 7, 43, navy);
      B(x + 2, y - 3, 2, 37, c[5]);
      B(x - 1, y - 7, 9, 4, c[7]);
    }
  }
  function breath(x, y, k = 1) {
    for (let j = 0; j < 6; j++) {
      let p = mod(t * 1.23 + j * 0.072, 1);
      alpha(0.4 * (1 - p), () => E(x + p * 39 * k, y - p * 18, k * (2 + p * 10), 2 + p * 6, snow));
    }
  }
  function snowman(x, y, k = 1) {
    at(x, y, k, () => {
      E(0, -2, 30, 5, '#739fb9');
      for (let j of [-1, 1]) L('#6d3827', 3, j * 12, -23, j * 31, -32, j * 35, -38);
      for (let [Y, r] of [
        [-20, 22],
        [-52, 16],
      ]) {
        E(0, Y, r + 1, r + 1, navy);
        E(0, Y, r, r, ice);
        E(-3, Y - 2, r - 3, r - 2, snow);
      }
      B(-17, -40, 33, 7, scarlet);
      B(6, -37, 7, 17, red);
      for (let j of [-1, 1]) E(j * 7, -54, 2, 2, navy);
      P('#ff8828', 0, -51, -14, -48, 1, -46);
      B(-13, -74, 26, 11, pine);
      B(-17, -66, 34, 5, navy);
      B(-9, -76, 21, 3, snow);
      for (let j = 0; j < 2; j++) E(-4, -25 + j * 12, 2, 2, navy);
    });
  }

  let config, songTitle, shot;
  function cloudie(x, y, k) {
    at(x, y, k, () => {
      E(0, 0, 34, 11, '#2b254d');
      E(-9, -8, 15, 13, '#2b254d');
      E(13, -5, 13, 12, '#2b254d');
      E(0, 0, 30, 8, '#4c4772');
      E(-8, -8, 13, 11, '#4c4772');
      E(12, -6, 12, 8, '#4c4772');
      L(grape, 2, -19, -9, -13, -16, -4, -17);
      P(gold, -3, 6, 4, 6, -1, 14, 6, 14, -6, 27, -3, 17, -10, 17);
      for (let i = 0; i < 17; i++) {
        let Y = 13 + mod(i * 13 + 180 * t, 39),
          X = rn(i + 9) * 51 - 27;
        L(mint, 1, X, Y, X - 2, Y + 6);
      }
    });
  }

  function badge(x, y, s, n) {
    at(x, y, s, () => {
      B(-61, -18, 122, 36, navy);
      B(-58, -15, 116, 30, snow);
      B(-56, -13, 112, 26, '#146298');
      txt(n + ' KM', 0, 2, 23, white, null, 'Consolas');
      spark(-45, 0, 3);
      spark(44, 0, 3);
    });
  }
  function type(x = 239, y = 94, width = 330) {
    const chars = Array.from(songTitle);
    if (!chars.length) return;
    const edge = chars.length * 43 + 4;
    at(
      x,
      y,
      min(1, width / (edge * 2 + 24)) * (1.04 + 0.1 * u),
      () => {
        for (let j = 0; j < chars.length; j++) {
          const p = u * 5 - (j * 1.2) / chars.length;
          at(
            (j - (chars.length - 1) / 2) * 86,
            j % 2 ? -7 : 4,
            0.84 + 0.16 * ease(p) + 0.09 * sin(clamp(p) * PI),
            () => {
              let c = chars[j];
              for (let [Y, C, S, w] of [
                [8, navy, navy, 14],
                [6, '#1463a4', white, 10],
                [5, '#12699f', navy, 6],
                [0, grad(-30, 72, snow, '#e8fbff', '#56c5fa'), navy, 5],
              ]) {
                txt(c, 0, Y, 85, C, S, 'Microsoft YaHei', w);
              }
              for (let i = 0; i < 3; i++) {
                let x = (j ? -36 : 0) + i * 9,
                  y = j ? -37 : -32;
                E(x, y, 6, 3, snow);
                B(x + 1, y, 3, 4 + rn(i) * 4, snow);
              }
            },
            j % 2 ? 0.045 : -0.09,
          );
        }
        flake(-edge, -43, 15, navy);
        flake(-edge, -44, 14, snow);
        heart(edge, 34, 1.8);
        spark(edge, 16, 4);
        spark(-edge + 2 * edge * u, 33 - 50 * u, 8);
      },
      -0.08,
    );
  }
  function pin(x, y, col) {
    E(x, y, 13, 3, '#0c466e4b');
    O(col, x, y, x - 15, y - 22, x + 15, y - 22);
    E(x, y - 27, 17, 17, navy);
    E(x, y - 27, 15, 15, col);
    E(x, y - 27, 8, 8, snow);
  }
  function cafe(v) {
    sky(0, 9 * u);
    skyline(v * 0.5, 202);
    drift(194);
    houses(v, 199, 0, true);
    tree(64 - (v % 100), 216, 1.45, 0, true);
    catenary(3);
    flakes(46);
  }
  function cocoa(x, y, k) {
    at(x, y, k, () => {
      O('#fd5743', -14, -30, 15, -30, 11, 1, -11, 1);
      O(white, -17, -30, -14, -35, 14, -35, 17, -30);
      B(-13, -23, 26, 17, '#d5283c');
      heart(0, -15, 0.96, white);
      for (let i of [-1, 1]) {
        let p = [];
        for (let j = 0; j < 20; j += 2) p.push(i * 4 + sin(t * 6 + j * 0.31) * 2, -38 - j);
        L('#fffcf2ce', 1.7, ...p);
      }
    });
  }
  function halt(v) {
    sky(3, v, 119, 68, 31);
    skyline(v, 171, 3);
    drift(182, 3);
    B(0, 162, 480, 34, '#476579');
    B(0, 172, 480, 2, ice);
    for (let i = 0; i < 11; i++) B(i * 55 - v, 181, 36, 2, white);
    train(92 + v * 5, 171, 0.65);
    at(0 - v, 0, 1, () => {
      B(78, 47, 289, 149, '#cce7f488');
      B(69, 33, 314, 14, navy);
      B(68, 29, 317, 6, white);
      for (let x of [78, 210, 360]) {
        B(x, 43, 8, 171, navy);
        B(x, 46, 2, 166, ice);
      }
      for (let x of [140, 280]) B(x - 42, 50, 91, 5, pale);
      B(103, 154, 230, 11, '#a3522e');
      B(103, 159, 230, 4, navy);
      B(103, 171, 230, 8, navy);
      B(103, 168, 230, 5, '#f3a665');
      for (let x of [124, 302]) B(x, 179, 8, 31, navy);
      B(265, 64, 79, 73, navy);
      B(269, 68, 71, 65, snow);
      txt('BUS  09', 304, 81, 14, navy, null, 'Consolas');
      L(scarlet, 3, 279, 123, 279, 98, 296, 98, 306, 109, 331, 109);
      for (let x of [308, 318, 329]) E(x, 109, 3, 3, navy);
      B(408, 83, 7, 136, navy);
      E(411, 75, 23, 23, white);
      E(411, 75, 20, 20, '#1763a0');
      txt('09', 411, 76, 21, white, null, 'Consolas');
    });
  }
  function mugGirl(x, y, h, i = 0) {
    actor('girl.shy', i, x, y, h);
    PixelCast.attach(g, x, y, h, [-3.6, -32], () => {
      const X = 0,
        Y = 0.55 * Math.cos(t * 7),
        K = 0.64;
      cocoa(X, Y, K);
      for (let j of [-1, 1])
        at(X + j * 12 * K, Y - 16 * K, K, () => {
          E(0, 0, 7, 8, ink);
          E(0, 0, 5, 6, '#ffddbf');
          B(-3, 2, 6, 1, '#eea16b');
        });
    });
  }
  function board(x, y, h) {
    PixelCast.attach(g, x, y, h, [0, -2], () => {
      O(red, -56, 0, 51, 0, 59, -6, 55, 5, 45, 8, -51, 8);
      B(-42, 2, 38, 2, white);
      B(21, 2, 24, 2, white);
    });
  }
  function trailGame() {
    sky(0, u * 126, 405, 32, 17);
    peaks(0, 221 * u, 162);
    forest(244 * u, 198, 0, 1.1);
    drift(195, 0, u * 256);
    let x = 118 + 79 * u,
      Y = 195 - 67 * sin(u * PI);
    for (let j = 0; j < 5; j++) {
      let X = 234 + j * 65 - 263 * u;
      if (X < x - 5) continue;
      heart(X, 87 + 15 * cos(j * 2 + t), 1.17);
      spark(X + 11, 77, 2);
    }
    let q = 282 - u * 256;
    E(q, 180, 17, 17, navy);
    E(q, 180, 15, 15, snow);
    E(q + 4, 186, 10, 5, ice);
    actor('boy.glide', u > 0.58 ? 2 : 1, x, Y, 80);
    board(x, Y, 80);
    flakes(76, 351);
    for (let j = 0; j < 3; j++) heart(30 + 23 * j, 23, 1.12, j < 1 + F(u * 3) ? red : ice);
    txt('× ' + (1 + F(u * 3)), 128, 25, 20, white, navy, 'Consolas', 4);
  }
  function wipe(q) {
    const v = surface(480, 270),
      d = g;
    g = v;
    B(0, 0, 480, 270, grad(0, 270, '#94c6ddea', '#e6f8ffea', '#88aabdf9'));
    for (let j = 0; j < 260; j++) {
      let x = rn(j) * 480,
        y = mod(rn(j + 2) * 280 + rn(j + 21) * 13 * t, 280);
      B(x, y, 2, 2 + rn(j) * 6, '#46749758');
      B(x, y, 2, 2, '#ffffff99');
    }
    g.globalCompositeOperation = 'destination-out';
    let x = 0,
      y = 0;
    for (let j = 0; j <= F(q * 110); j++) {
      let p = j / 110;
      x = 60 + 355 * p;
      y = 119 - 58 * sin(PI * 3 * p);
      E(x, y, 53, 78 + p * 23, '#000');
    }
    g = d;
    g.drawImage(v.canvas, 0, 0);
    if (q < 1)
      at(
        x,
        y,
        1,
        () => {
          L(navy, 44, 97, 190, 0, 19, 0, 0);
          L(scarlet, 39, 97, 190, 0, 19, 0, 0);
          L(navy, 19, 0, 14, -22, 5);
          L(scarlet, 14, 0, 14, -22, 5);
          O(white, -14, 47, 22, 29, 30, 46, -6, 65);
          flake(1, 10, 10);
        },
        -0.14,
      );
    B(0, 0, 480, 9, navy);
    B(0, 218, 480, 13, navy);
    B(0, 218, 480, 3, ice);
    for (let a of [17, 448]) {
      B(a, 0, 11, 226, navy);
      B(a, 2, 3, 211, ice);
    }
  }
  function heartPath(x, y, r) {
    g.beginPath();
    for (let j = 0; j <= 100; j++) {
      let a = (j * tau) / 100;
      g.lineTo(x + 16 * r * pow(sin(a), 3), y - r * (13 * cos(a) - 5 * cos(a * 2) - 2 * cos(a * 3) - cos(a * 4)));
    }
    g.closePath();
  }
  const scene = {
    title() {
      sky(0, u * 62, 375, 54, 32);
      peaks(0, 80 * u, 164, 1.09);
      skyline(115 * u, 230);
      forest(130 * u, 215, 0, 0.78);
      drift(214, 0, 48 * u);
      E(112, 219, 75, 5, '#6db0cb91');
      E(397, 220, 59, 5, '#6db0cb91');
      type();
      actor('boy.cheer', step3(u), 81 - 12 * u, 220, 103 + 17 * u);
      actor('girl.wave', step3(u, 0.16, 0.48), 388 + 17 * u, 221, 106 + 16 * u);
      snowman(24, 247, 0.87);
      tree(476, 251, 2.19, 0, true);
      tree(0, 238, 1.84);
      flakes(66, 66);
    },
    map() {
      at(240, 135, 1 + 0.14 * u, () => {
        B(-256, -160, 512, 320, '#b1daea');
        for (let j = -4; j < 4; j++)
          for (let i = -4; i < 4; i++) {
            let x = i * 83 + 4,
              y = j * 54 + 6;
            B(x, y, 76, 46, snow);
            B(x + 5, y + 7, 54, 28, '#d7edf1');
            for (let k = 0; k < 3; k++) {
              B(x + 6 + k * 20, y + 6, 16, 24, '#8dbfce');
              B(x + 5 + k * 20, y + 5, 15, 21, rn(i + j + k) > 0.5 ? '#b7d9dd' : '#becfd5');
            }
            if ((j + i) % 3 === 0) {
              E(x + 51, y + 31, 16, 8, '#68bfa8');
              tree(x + 53, y + 34, 0.35);
            }
            if (rn(i * 12 + j) > 0.53) tree(x + 35, y + 34, 0.41);
          }
        L('#5088a5', 37, -260, -27, -98, -27, -33, 35, 107, 35, 173, 97, 277, 97);
        L('#56bbde', 32, -260, -27, -98, -27, -33, 35, 107, 35, 173, 97, 277, 97);
        let points = [-160, 61, -65, 61, -65, 0, 20, 0, 20, -49, 148, -49];
        L(navy, 11, ...points);
        L(white, 7, ...points);
        g.save();
        g.beginPath();
        g.rect(-220, -120, 69 + 328 * u, 236);
        g.clip();
        L(scarlet, 6, ...points);
        g.restore();
        for (let i = 1; i < 5; i++) E(points[2 * i], points[2 * i + 1], 4, 4, navy);
        pin(-160, 61, '#2789d9');
        pin(148, -49, scarlet);
        actor('boy.scout', 1, -160, 21, 68);
        heart(95, -62, 1.21 + beat * 0.6);
        if (config.distanceKm != null) badge(89, 58, 0.88, config.distanceKm);
      });
    },
    count() {
      sky(0, 51 * u);
      peaks(0, 153 * u, 186);
      forest(250 * u, 230);
      at(240, 119, 1 + 0.18 * u, () => {
        for (let j of [-89, 89]) B(j, -2, 9, 164, navy);
        B(-139, -62, 278, 122, navy);
        B(-136, -59, 272, 115, white);
        B(-133, -55, 266, 107, '#1263a4');
        B(-141, -65, 284, 7, snow);
        L(white, 9, -93, 31, -93, -29);
        L(white, 9, -114, -7, -93, -30, -72, -7);
        txt(config.station || '前方', 33, -25, 24, snow, null);
        const km = config.distanceKm;
        txt(
          km == null ? '? km' : Math.ceil(km * (1 - 0.2 * u)) + ' km',
          35,
          18,
          40,
          '#ffeb8c',
          navy,
          'Consolas',
          3,
        );
      });
      drift(241, 0, 89 * u);
      flakes(62, 229);
    },
    ticket() {
      cafe(40 * u);
      at(
        240,
        127,
        1 + 0.12 * u,
        () => {
          B(-165, -66, 343, 149, '#10243860');
          B(-172, -75, 344, 150, navy);
          B(-168, -71, 336, 142, pale);
          B(-168, -71, 336, 29, scarlet);
          txt('SNOW EXPRESS', -44, -56, 19, snow, null, 'Consolas');
          for (let j = 0; j < 14; j++) B(88, j * 10 - 68, 2, 6, navy);
          txt(config.station || '下一站', -46, -9, 30, navy, null);
          for (let j = 0; j < 35; j++) B(-145 + j * 6, 28, 2 + F(3 * rn(j)), 24, navy);
          flake(129, -6, 25, navy);
          txt('09', 129, 40, 24, navy, null, 'Consolas');
          const hit = ease((u - 0.33) * 9);
          if (hit > 0.5) {
            E(129, -6, 17, 17, navy);
            E(129, -6, 13, 13, '#b3ddf0');
            spark(152, -20, 5);
          }
          at(
            129 + 172 * (1 - sin(PI * clamp(u * 1.19))),
            -6,
            1,
            () => {
              O(navy, -24, -19, 63, -19, 88, 0, 63, 19, -24, 19);
              E(0, 0, 16, 16, ice);
              E(0, 0, 10, 10, '#446081');
              B(32, -11, 41, 22, scarlet);
            },
            -0.2,
          );
        },
        -0.12 + 0.18 * u,
      );
      flakes(28);
    },
    clock() {
      sky(0, 34 * u);
      skyline(74 * u, 196);
      drift(205, 0, 73 * u);
      at(240, 116, 1 + 0.13 * u, () => {
        B(-129, -142, 258, 48, navy);
        E(0, 0, 101, 101, navy);
        E(0, 0, 94, 94, scarlet);
        E(0, 0, 89, 89, navy);
        E(0, 0, 85, 85, snow);
        for (let j = 0; j < 60; j++)
          at(0, 0, 1, () => B(-1, -80, j % 5 ? 1 : 4, j % 5 ? 5 : 10, navy), (j * PI) / 30);
        for (let j = 0; j < 4; j++)
          txt(
            String([12, 3, 6, 9][j]),
            sin((j * PI) / 2) * 56,
            -cos((j * PI) / 2) * 56,
            21,
            navy,
            null,
            'Consolas',
          );
        flake(0, 27, 10, ice);
        L(navy, 7, 0, 0, -39, -14);
        L(navy, 5, 0, 0, 24, -64);
        at(0, 0, 1, () => L(scarlet, 3, 0, 14, 0, -75), PI * (1.19 + 0.77 * ease(u)));
        E(0, 0, 6, 6, scarlet);
      });
      flakes(48);
    },
    ski() {
      sky(0, 82 * u, 347, 41, 25);
      peaks(0, 194 * u, 148, 1.1);
      forest(235 * u, 188);
      drift(170, 0, 208 * u);
      stria(372);
      const x = 108 + 214 * u,
        y = 203 - 46 * sin(PI * u),
        h = 135;
      gust(x - 19, y - 65, 1.1);
      actor('boy.glide', u < 0.45 ? 1 : 2, x, y, h);
      board(x, y, h);
      for (let i = 0; i < 45; i++) {
        let p = mod(t * 1.6 + rn(i), 1);
        E(x - 41 - p * 137, y + 1 - p * (15 + rn(i + 5) * 33), 1 + rn(i + 1) * 3, 2, snow);
      }
      flakes(54, 304);
    },
    wait() {
      halt(9 + 32 * u);
      actor('boy.stride', F(u * 5) % 3, 118 + 86 * u, 220, 129);
      flakes(86, 67);
      tree(467, 255, 2, 3);
    },
    sad() {
      at(-119 - 46 * u, -54 - 14 * u, 1.47 + 0.16 * u, () => {
        sky(3, 2, 119, 68, 31);
        skyline(24 * u, 151, 3);
        drift(167, 3);
        fence(148, 23 * u, 3);
        actor('boy.alone', step3(u, 0.29, 0.8), 218, 174, 119);
        breath(244, 105);
        flakes(56, 27);
      });
    },
    emo() {
      B(0, 0, 480, 270, grad(0, 270, navy, '#347997'));
      for (let j = 0; j < 38; j++) {
        let h = (8 + air * 38) * (1 + sin(j * 0.6 - t * 6) * 0.52) + 23 * rn(j);
        B(j * 13, 210 - h, 8, h, '#7edce3aa');
      }
      at(240, 114, 0.95 + 0.12 * u, () => {
        txt(shot.display || shot.keyword || '…', 0, -18, 88, ice, navy, 'Consolas', 8);
        B(-105, 34, 210, 24, navy);
        B(-101, 38, 202, 16, '#5683a1');
        for (let i = 0; i < 12; i++) if (i < 12 - 11 * ease(u)) B(-100 + 17 * i, 39, 14, 14, red);
        heart(-126, 46, 1.65);
      });
      cloudie(403, 65, 1.5);
      flakes(28);
    },
    rain() {
      sky(3, 0, 122, 62, 29);
      skyline(45 * u, 196, 3);
      drift(191, 3);
      fence(168, 52 * u, 3);
      lamp(69, 211, 1.55);
      tree(396, 210, 2, 3);
      actor('boy.alone', 2, 232, 211, 116);
      cloudie(230, 45 + 8 * u, 1.48);
      flakes(115, 49);
      if (u > 0.44) {
        let y = 118 - 28 * ease((u - 0.44) * 3);
        heart(296, y, 1.5);
        glow(296, y, 45, '#fd7c31', 0.71);
      }
    },
    plane() {
      sky(0, 99 * u);
      peaks(0, 240 * u, 182);
      let X = 121 + 223 * u,
        Y = 117 - 21 * sin(u * PI);
      stria(368);
      at(
        X,
        Y,
        1.55,
        () => {
          trail(-23, 11, 220, '#fefcff');
          O('#e2f5ff', -60, -25, 66, -7, -34, 21, -25, 5);
          O(white, -26, 5, 66, -7, -18, 36);
          P('#5b92c7', -26, 6, 58, -7, -34, 20);
          heart(-3, 11, 1.03);
        },
        -0.26 + u * 0.24,
      );
      flakes(51, 217);
    },
    phone() {
      B(0, 0, 480, 270, grad(0, 270, '#b9e3ef', '#f6e3ca'));
      radial(240, 125, '#fffffe45', 27);
      at(
        234,
        125,
        1 + 0.08 * u,
        () => {
          O(navy, -83, -111, 83, -111, 90, -103, 90, 159, -90, 159, -90, -103);
          B(-82, -102, 164, 253, grad(-102, 210, '#337fb8', ice));
          B(-33, -103, 66, 9, navy);
          txt('12:09', 0, -66, 29, white, null, 'Consolas');
          B(-73, -39, 146, 98, snow);
          actor('girl.wave', step3(u), -39, 50, 75);
          heart(27, -14, 1.51);
          txt(shot.message || config.message, 32, 23, 16, navy, null);
          for (let i of [-1, 1]) {
            L(scarlet, 4, i * 103, -11, i * 121, -24);
            L(gold, 5, i * 105, 1, i * 129, 5);
          }
        },
        -0.11 + 0.1 * u,
      );
    },
    message() {
      cafe(56 + 20 * u);
      actor('boy.spark', step3(u), 142, 238, 211);
      at(327, 118, 0.95 + 0.08 * u, () => {
        O(white, -73, -57, 73, -57, 73, 47, -31, 47, -61, 67, -53, 47, -73, 47);
        actor('girl.wave', 2, -11, 35, 77);
        heart(34, -24, 1.44 + beat * 0.32);
      });
    },
    game() {
      trailGame();
    },
    burst() {
      express(u);
    },
    turn() {
      cafe(49 + 19 * u);
      lamp(71, 230, 1.51);
      mugGirl(273 - 28 * u, 289, 230 + 14 * u, 0);
      breath(255 - 28 * u, 149, -0.71);
      flakes(53, 42);
    },
    gaze() {
      sky(0, 2);
      radial(240, 115, '#fffde65b', 38);
      flakes();
      actor('boy.spark', step3(u, 0.18, 0.54), 112 + 13 * u, 327, 305);
      actor('girl.shy', step3(u, 0.37, 0.77), 355 - 18 * u, 325, 269);
      heart(230, 94 - 14 * u, 1.79 + 0.6 * beat);
      spark(229, 114, 4);
    },
    city() {
      sky(0, 88 * u);
      skyline(172 * u, 159);
      houses(246 * u, 213);
      drift(211);
      lamp(393 - u * 286, 215, 1.37);
      tree(511 - u * 164, 268, 1.44);
      flakes(49, 154);
    },
    dissolve() {
      cafe(56 + 17 * u);
      actor('girl.wave', step3(u, 0.42, 0.72), 235, 243, 193);
      wipe(ease(u * 1.03));
    },
    ripple() {
      sky(0, 43 * u);
      skyline(67 * u, 179);
      flakes(125);
      actor('pair.blush', 1, 244, 323, 282);
      let s = 7 + ease(u) * 15;
      g.save();
      B(0, 0, 480, 270, '#ffffff00');
      g.beginPath();
      heartPath(240, 116, s);
      g.rect(0, 0, 480, 270);
      g.fillStyle = '#bae6f4e9';
      g.fill('evenodd');
      g.restore();
      heartPath(240, 116, s);
      g.strokeStyle = white;
      g.lineWidth = 6;
      g.stroke();
      for (let j = 0; j < 16; j++) {
        let a = (j * tau) / 16;
        spark(
          240 + 16 * s * pow(sin(a), 3),
          116 - s * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)),
          3 + 2 * beat,
        );
      }
    },
  };

  function dusk(v, x = 248, y = 102, r = 59) {
    sky(1, v, x, y, r);
    peaks(1, v * 0.58, 171, 0.7);
    lake(168, 1, x);
    for (let i = 0; i < 10; i++) {
      let X = mod(451 - v * 1.5 + i * 23, 551) - 30,
        Y = 49 + sin(1.6 * i) * 14 + i * 2,
        H = 4 * sin(t * 9 + i);
      L('#773638', 1, X - 5, Y + H, X, Y, X + 5, Y + H);
    }
  }
  function prints(x, y, k, j) {
    at(
      x,
      y,
      k,
      () => {
        for (let l of [-1, 1]) {
          let X = l * 8,
            Y = j * l * 4;
          E(X, Y, 3, 2, '#9a6363');
          E(X, Y - 5, 3, 2, '#a05f5a');
          B(X - 2, Y + 2, 5, 1, pale);
        }
      },
      j * 0.18,
    );
  }
  function ball(x, y, k) {
    E(x, y, k + 1, k + 1, navy);
    E(x, y, k, k, ice);
    E(x - k * 0.18, y - k * 0.21, k * 0.79, k * 0.76, snow);
  }
  function viaduct() {
    sky(0, u * 42, 383, 26, 24);
    peaks(0, 66 * u, 153, 1.32);
    lake(155, 0, 380);
    rail(156, u * 86);
    train(151 + 328 * u, 153, 0.66);
    forest(u * 326, 262, 0, 1.1);
    flakes(46, 118);
  }
  function wagon() {
    sky(0, 56 * u);
    peaks(0, 121 * u, 168);
    lake(172);
    forest(369 * u, 229, 0, 0.62);
    for (let i = 0; i < 2; i++) tree(487 - 732 * u + i * 351, 225, 2.51);
    B(0, 0, 480, 21, '#b12b3e');
    B(0, 9, 480, 9, '#ffe3ab');
    B(0, 151, 480, 122, '#a72c38');
    for (let X of [10, 405]) {
      B(X, 0, 44, 234, navy);
      B(X + 3, 0, 38, 193, '#ba5432');
      B(X + 6, 0, 8, 193, '#ee9b54');
    }
    B(0, 145, 480, 9, navy);
    B(0, 148, 480, 3, gold);
    for (let X of [81, 367]) {
      B(X, 5, 4, 42, navy);
      E(X + 1, 49, 12, 12, white);
      E(X + 1, 49, 8, 8, navy);
      E(X + 1, 49, 6, 6, '#80c8ec');
    }
    actor('pair.pinky', step3(u), 247 - 18 * u, 258 + 7 * u, 207 + 14 * u);
    B(0, 205, 480, 86, navy);
    B(0, 209, 480, 64, '#bf7144');
    for (let i = 0; i < 5; i++) B(0, 214 + i * 14, 480, 2, '#99492f');
    cocoa(90, 212, 1.56);
    cocoa(380, 216, 1.25);
  }
  function wheel(x, y, r) {
    at(x, y, r / 88, () => {
      for (let j of [-1, 1]) {
        L(navy, 12, j * 48, 131, 0, 0);
        L('#f7833f', 6, j * 48, 131, 0, 0);
      }
      for (let j = 0; j < 3; j++) {
        let p = [];
        for (let i = 0; i <= 60; i++) p.push((88 - 9 * j) * cos((i * PI) / 30), (88 - 9 * j) * sin((i * PI) / 30));
        L(j === 1 ? '#ff5846' : pale, j === 1 ? 4 : 2, ...p);
      }
      for (let i = 0; i < 16; i++) {
        let a = (i * PI) / 8 + t * 0.42,
          X = 88 * cos(a),
          Y = 88 * sin(a);
        L(i % 2 ? red : gold, 2, 0, 0, X, Y);
        L(pale, 1, 0, 0, X - 1, Y - 2);
        E(X * 0.5, Y * 0.5, 2, 2, white);
        E(X * 0.9, Y * 0.9, 2, 2, gold);
        B(X - 1, Y, 2, 9, navy);
        O(
          [scarlet, '#088bba', '#ffbd39', '#148b85'][i % 4],
          X - 9,
          Y + 8,
          X + 9,
          Y + 8,
          X + 8,
          Y + 24,
          X - 8,
          Y + 24,
        );
        B(X - 7, Y + 10, 14, 8, pale);
        B(X, Y + 10, 2, 8, navy);
        B(X - 9, Y + 6, 18, 3, snow);
        glow(X, Y + 9, 14, '#ff992e', 0.5);
      }
      E(0, 0, 19, 19, navy);
      E(0, 0, 16, 16, gold);
      E(0, 0, 14, 14, '#b80f28');
      flake(0, 0, 12);
    });
  }
  function fire(x, y, k, phase, c = gold) {
    let q = mod(t * 0.88 + phase, 1);
    if (q < 0.19) {
      let Y = y + 163 * (1 - q / 0.19);
      spark(x, Y, 4);
      B(x, Y, 1, 19, gold);
      return;
    }
    q = (q - 0.19) / 0.81;
    alpha(min(1, (1 - q) * 1.7), () => {
      for (let j = 0; j < 39; j++) {
        let a = (j * tau) / 39,
          r = (1 - (1 - q) ** 3) * k * (0.55 + rn(j) * 0.6);
        let X = x + r * cos(a),
          Y = y + r * sin(a) + q * q * 32;
        L(j % 2 ? pale : c, 1, X, Y, X - 7 * cos(a), Y - 7 * sin(a) - 3 * q);
        if (j % 6 === 0) spark(X, Y, 2, c);
        else E(X, Y, 1, 1, c);
      }
      glow(x, y, k * 1.6, c, 0.45 * (1 - q));
    });
  }
  function merry(x, y, s) {
    at(x, y, s, () => {
      B(-7, -106, 14, 106, navy);
      B(-4, -104, 8, 100, gold);
      for (let i = 0; i < 8; i++) {
        let a = (i * PI) / 4 + t * 2.3,
          X = cos(a) * 88,
          Y = sin(a) * 9;
        B(X - 2, -88, 4, 87, gold);
        at(X, -28 + Y, 0.76 + 0.17 * sin(a), () => {
          O(
            white,
            -23,
            -13,
            -8,
            -9,
            9,
            -11,
            10,
            -27,
            20,
            -34,
            25,
            -26,
            33,
            -23,
            32,
            -16,
            20,
            -16,
            14,
            0,
            23,
            9,
            20,
            13,
            6,
            4,
            -12,
            3,
            -24,
            13,
            -26,
            9,
            -19,
            -1,
          );
          P('#c33b31', 7, -14, 6, -23, 17, -34, 21, -34, 14, -19);
          E(21, -25, 2, 2, navy);
          B(-11, -12, 16, 9, red);
          B(-11, -5, 16, 3, gold);
        });
      }
      B(-110, -4, 220, 13, navy);
      B(-110, -4, 220, 4, gold);
      for (let j = 0; j < 12; j++) {
        let X = j * 18 - 108;
        P(j % 2 ? '#ff4644' : '#fff0c1', X, -84, 0, -136, X + 19, -84);
        E(X + 9, -83, 9, 8, j % 2 ? '#ae1836' : '#ffbc53');
        E(X + 9, -83, 2, 2, pale);
        glow(X + 9, -83, 10, '#ff923a', 0.6);
      }
      B(-1, -157, 3, 22, gold);
      P(red, 1, -157, 22, -151, 1, -145);
    });
  }
  Object.assign(scene, {
    sunset() {
      dusk(19 * u, 228, 96 + 8 * u, 70);
      drift(199, 1, 39 * u);
      for (let i = 0; i < 8; i++)
        for (let j of [-1, 1]) {
          let y = 204 + i * 9 - 4 * u,
            k = 0.4 + i * 0.15;
          prints(234 + j * 23 * k, y, k, j);
        }
      E(236, 202, 43, 3, '#984a44a9');
      actor('pair.blush', 0, 236, 201, 70 + 6 * u);
      tree(43 - u * 29, 247, 2.72, 1);
      tree(423 + u * 24, 234, 2.09, 1);
      flakes(52, 21);
    },
    offer() {
      dusk(24 * u, 362, 70, 42);
      drift(201, 1);
      fence(164, 34 * u, 1);
      E(162 + 17 * u, 226, 55, 5, '#984a447e');
      E(335 - 25 * u, 221, 42, 5, '#984a4487');
      actor('boy.give', step3(u, 0.16, 0.54), 169 + 17 * u, 226, 177);
      actor('girl.shy', 1, 335 - 25 * u, 221, 151);
      lamp(38 - u * 39, 230, 1.76);
      breath(209 + 17 * u, 129);
      flakes(38);
    },
    catch() {
      dusk(20 * u, 251, 71, 57);
      forest(u * 53, 240, 1, 0.79);
      actor('pair.blush', step3(u, 0.18, 0.53), 240, 279, 242 + 12 * u);
      if (u > 0.52) {
        heart(241, 120 - (u - 0.52) * 63, 1.2 + beat * 0.54);
        spark(239, 182, 3);
      }
      flakes(42);
    },
    run() {
      dusk(136 * u, 377, 89, 46);
      forest(217 * u, 183, 1, 0.59);
      drift(170, 1, 316 * u);
      E(196 + 65 * u, 219, 88, 6, '#93444768');
      for (let j = 0; j < 10; j++)
        prints(143 - j * 34 - 35 * mod(t * 6, 1) + 58 * u, 213 + rn(j) * 9, 0.96, j % 2 ? 1 : -1);
      rush(206 + 65 * u, 217, 148, t * 1.91);
      for (let i = 0; i < 25; i++) {
        let q = mod(i * 0.31 + t * 2.75, 1);
        E(144 + 62 * u - 139 * q, 211 - 27 * sin(q * PI) * rn(i), 3 - 2 * q, 2, white);
      }
      snowman(432 - 157 * u, 293, 1.19);
      flakes(81, 234);
    },
    snowball() {
      sky(0, 44 * u, 79, 44, 29);
      peaks(0, 55 * u, 152);
      forest(88 * u, 191);
      drift(179);
      snowman(202, 187, 0.87);
      E(114 + 12 * u, 217, 43, 5, '#3283b377');
      E(364, 224, 35, 4, '#3283b377');
      actor('girl.wave', u < 0.21 ? 0 : u < 0.41 ? 1 : 2, 115 + 12 * u, 218, 157);
      actor('boy.glide', u < 0.47 ? 0 : 2, 364, 223 - sin(PI * ease((u - 0.32) * 1.47)) * 68, 118, true);
      let p = ease((u - 0.26) * 1.55);
      if (u > 0.26) ball(155 + p * 265, 127 - 57 * sin(PI * p) + 36 * p, 10 + u * 3);
      if (u > 0.78)
        ball(
          459 - 211 * ease((u - 0.78) * 4.5),
          173 - 39 * ease((u - 0.78) * 4.5),
          12 + 190 * pow((u - 0.78) * 4.5, 3),
        );
      flakes(68, 67);
    },
    globe() {
      B(0, 0, 480, 270, grad(0, 270, navy, '#246aac', '#eb8f78'));
      for (let j = 0; j < 30; j++)
        glow(rn(j) * 480, rn(j + 2) * 210, 28 + rn(j + 1) * 26, j % 2 ? gold : ice, 0.6);
      at(240, 110, 1 + 0.14 * u, () => {
        E(0, 0, 99, 99, navy);
        E(0, 0, 95, 95, white);
        g.save();
        g.beginPath();
        g.arc(0, 0, 92, 0, tau);
        g.clip();
        B(-96, -96, 192, 192, grad(-96, 182, '#0f356c', '#fbac81'));
        wheel(26, -18, 53);
        E(0, 72, 100, 39, snow);
        tree(-59, 53, 1.06, 2, true);
        tree(69, 41, 0.8, 2, true);
        snowman(-22, 49, 1.24);
        for (let j = 0; j < 92; j++) {
          let a = t * 1.8 + rn(j) * 6;
          E(88 * cos(a) * rn(j + 4), mod(rn(j + 2) * 190 + t * 45, 190) - 95, 1 + rn(j) * 1.3, 1, snow);
        }
        L('#ffffff99', 6, -71, -30, -64, -43, -49, -58, -35, -66);
        g.restore();
        O(navy, -65, 65, 65, 65, 80, 94, -80, 94);
        B(-59, 70, 118, 19, scarlet);
        txt(config.station || 'WINTER', 0, 80, 13, white, null, 'Consolas');
        spark(72, -58, 6 + 3 * beat);
      });
    },
    look() {
      sky(0, 30 * u);
      peaks(0, 37 * u, 231, 1.56);
      tree(424, 268, 3.21, 0, true);
      snowman(79, 266, 2.21);
      actor('boy.heart', step3(u, 0.18, 0.49), 223 - 14 * u, 304, 271 + 12 * u);
      flakes(47, 62);
    },
    smile() {
      sky(0, 43 * u);
      forest(100 * u, 270, 0, 2.14);
      radial(235, 130, '#ffffff3d', 23);
      actor('girl.shy', step3(u, 0.22, 0.54), 245, 315, 278 - 18 * u);
      for (let i of [-1, 1]) {
        heart(230 + i * 126, 108 - 26 * u + i * 26, 1.95 + 0.27 * beat);
        spark(226 + i * 142, 126 - 24 * u + i * 26, 5);
      }
      flakes(47, 48);
    },
    together() {
      sky(0, 36 * u, 321, 66, 42);
      peaks(0, 52 * u, 193, 1.25);
      forest(68 * u, 193, 0, 0.74);
      drift(183);
      snowman(108 - u * 29, 216, 1.36);
      tree(395 + 44 * u, 235, 2.49, 0, true);
      E(243, 223, 90, 7, '#3283b377');
      actor('pair.cuddle', step3(u, 0.19, 0.52), 240, 222, 173 + 13 * u);
      if (u > 0.48) {
        heart(305, 88 - 57 * (u - 0.48), 1.37);
        spark(316, 103 - 57 * (u - 0.48), 3);
      }
      flakes(76, 48);
    },
    scroll() {
      viaduct();
    },
    stream() {
      at(240, 135, 1 + 0.19 * u, () => {
        B(-240, -135, 480, 270, '#e0f4fc');
        let p = [];
        for (let j = -160; j <= 166; j += 4) p.push(50 * sin(j * 0.041) + j * 0.51, j);
        for (let [c, w] of [
          [white, 88],
          ['#83bdd2', 81],
          ['#328bc1', 69],
          ['#2a74a6', 36],
        ])
          L(c, w, ...p);
        for (let j = 0; j < 97; j++) {
          let y = mod(rn(j) * 304 + u * 58, 304) - 152,
            x = 50 * sin(y * 0.041) + y * 0.51;
          B(x + rn(j + 8) * 49 - 22, y, 4 + rn(j) * 6, 1, snow);
        }
        for (let i = 0; i < 60; i++) {
          let x = rn(i) * 506 - 253,
            y = rn(i + 47) * 322 - 164;
          if (A(x - (50 * sin(y * 0.041) + y * 0.51)) > 95) tree(x, y, 0.28 + 0.38 * rn(i));
        }
        at(
          0,
          -8,
          1,
          () => {
            B(-255, 0, 510, 19, navy);
            B(-255, 1, 510, 17, '#b3784e');
            for (let i = -250; i < 249; i += 7) B(i, 1, 1, 17, navy);
            B(-250, 0, 510, 3, white);
            B(-250, 16, 510, 3, white);
            if (!shot.train && !/列车|火车|地铁|train/i.test(shot.keyword)) return;
            for (let j = 0; j < 6; j++) {
              let X = 68 + 269 * u - j * 90;
              B(X - 87, 0, 85, 19, navy);
              B(X - 86, 1, 83, 17, red);
              B(X - 84, 2, 80, 13, white);
              B(X - 75, 4, 18, 9, ice);
            }
          },
          -0.23,
        );
      });
      flakes(63);
    },
    carriage() {
      wagon();
    },
    cable() {
      sky(2, 18 * u, 117, 63, 38);
      peaks(2, 44 * u, 175);
      lake(170, 2, 115);
      for (let j = 0; j < 5; j++) {
        let X = mod(j * 128 + u * 134, 610) - 65;
        let Y = 42 + 0.23 * X;
        L(navy, 3, 0, 19, 480, 129);
        B(X - 2, Y - 23, 5, 27, navy);
        at(X, Y, 1, () => {
          O(scarlet, -26, 7, -20, 0, 20, 0, 26, 7, 26, 39, 22, 43, -22, 43, -26, 39);
          B(-22, 8, 44, 22, pale);
          B(-1, 8, 3, 29, navy);
          B(-22, 0, 44, 4, snow);
          for (let dx of [-12, 12]) {
            E(dx, 21, 5, 6, navy);
            B(dx - 5, 25, 11, 5, navy);
          }
          glow(0, 17, 23, '#ffbe41', 0.34);
        });
      }
      forest(128 * u, 274, 2, 1.42);
      flakes(68, 90);
    },
    park() {
      sky(2, 46 * u, 414, 52, 26);
      skyline(68 * u, 214, 2);
      wheel(329 - 38 * u, 114, 84 + 6 * u);
      merry(93 - 65 * u, 205, 0.92);
      drift(211, 2);
      catenary(2);
      tree(472, 240, 1.96, 2, true);
      actor('pair.rush', F(u * 6) % 3, 104 + 83 * u, 231, 106);
      flakes(78);
    },
    fair() {
      sky(2, 35 * u, 74, 54, 31);
      skyline(45 * u, 197, 2);
      drift(205, 2);
      merry(240, 203, 1.12 + 0.12 * u);
      tree(29, 241, 2.21, 2, true);
      tree(454, 241, 2.43, 2, true);
      catenary(11);
      flakes(58);
    },
    cocoa() {
      sky(2, 8 * u);
      houses(87 + 27 * u, 199, 2, true);
      catenary(8);
      actor('boy.wink', step3(u, 0.22, 0.56), 146, 243, 201);
      actor('girl.wave', step3(u, 0.36, 0.67), 320, 245, 182);
      B(0, 199, 480, 71, '#99462a');
      B(0, 198, 480, 7, gold);
      for (let j = 0; j < 2; j++) cocoa(221 + j * 40, 205 - j * 4, 1.21);
      for (let j of [-1, 1]) tree(241 + j * 221, 263, 1.9, 2, true);
      flakes(44);
    },
    highfive() {
      sky(2, 15 * u, 313, 64, 28);
      wheel(84 - 43 * u, 112, 99);
      skyline(30 * u, 247, 2);
      drift(205, 2);
      actor('pair.five', step3(u, 0.2, 0.52), 262, 219, 157 + 11 * u);
      if (u > 0.42) {
        let q = (u - 0.42) * 1.72;
        for (let i = 0; i < 12; i++)
          spark(260 + 67 * q * cos(i * 0.52), 112 + 56 * q * sin(i * 0.52), 3 * (1 - q), gold);
      }
      flakes(56);
    },
    lights() {
      sky(2, 45 * u, 240, 96, 48);
      skyline(69 * u, 214, 2);
      wheel(373 + 27 * u, 175, 61);
      fire(106, 56, 65, 0.52, red);
      fire(341, 61, 45, 0.29, mint);
      fire(247, 83, 74, 0.72);
      drift(191, 2, 71 * u);
      actor('pair.cuddle', step3(u), 221 + 18 * u, 229, 128 + 9 * u);
      flakes(52, 104);
    },
    bench() {
      sky(2, 68 * u, 345, 77, 64);
      skyline(112 * u, 184, 2);
      drift(190, 2, 14 * u);
      fire(55, 63, 57, 0.48, gold);
      fire(438, 55, 40, 0.21, mint);
      lamp(77 - 18 * u, 244, 1.5);
      tree(425 + 11 * u, 241, 1.86, 2, true);
      at(242, 186, 1.62 + 0.17 * u, () => {
        for (let j of [-1, 1]) {
          B(59 * j - 4, -41, 8, 71, navy);
          B(59 * j - 6, 1, 12, 32, navy);
        }
        for (let j = 0; j < 4; j++) {
          B(-79, -39 + j * 12, 158, 11, navy);
          B(-77, -38 + j * 12, 154, 8, '#bf7047');
        }
        B(-82, -43, 164, 6, snow);
        B(-80, -2, 160, 6, '#ffbd7a');
        seatedPair(0, -4, 1, u);
      });
      flakes(57, 123);
    },
    finale() {
      sky(2, 37 * u, 313, 87, 63 - 6 * u);
      peaks(2, 58 * u, 197, 0.76);
      skyline(95 * u, 241, 2);
      wheel(129 - 53 * u, 195, 85 - 12 * u);
      fire(115, 57, 61, 0.34, red);
      fire(392, 68, 67, 0.04, gold);
      fire(215, 38, 39, 0.61, mint);
      drift(222, 2, u * 107);
      forest(156 * u, 287, 2, 0.96);

      if (u > 0.58) {
        heart(240, 153, 1.31 + beat * 0.41);
        spark(300, 180, 4);
      }
      flakes(87, 124);
    },
  });

  // The front of the train comes down the line towards the camera.
  function express(q) {
    sky(0, 30 * q, 403, 35, 28);
    peaks(0, 45 * q, 137, 0.87);
    drift(146);
    forest(q * 82, 161, 0, 0.82);
    for (let j of [-1, 1]) {
      P('#6291aa', 225 + 12 * j, 134, 225 + 30 * j, 134, 225 + 174 * j, 270, 225 + 123 * j, 270);
      for (let i = 8; i >= 0; i--) {
        let p = mod(i * 0.126 + t * 0.8, 1) ** 2,
          X = 226 + j * (42 + 215 * p),
          Y = 137 + 131 * p;
        tree(X, Y, 0.47 + 2.67 * p);
      }
    }
    P('#537891', 214, 139, 241, 139, 396, 272, 68, 272);
    for (let i = 0; i < 19; i++) {
      let p = mod(i / 19 + t * 0.6, 1) ** 2;
      B(207 - p * 151, 141 + p * 131, 38 + 302 * p, 2 + 9 * p, '#273c54');
    }
    for (let j of [-1, 1]) {
      L(navy, 7, 228 + j * 6, 142, 228 + j * 103, 273);
      L(white, 3, 228 + j * 6, 142, 228 + j * 103, 273);
      L(navy, 1, 228 + j * 10, 127, 228 + j * 151, -3);
    }
    let z = 0.44 + 0.45 * q + 1.28 * q ** 4;
    at(228 + 30 * q, 142 + 56 * z, z, () => {
      for (let i of [-48, 48]) {
        B(i - 6, -16, 12, 17, navy);
        B(i - 11, -12, 22, 4, '#4d5e6f');
      }
      O(
        '#dc2132',
        -75,
        -21,
        -75,
        -114,
        -66,
        -131,
        -45,
        -138,
        45,
        -138,
        66,
        -131,
        75,
        -114,
        75,
        -21,
        68,
        -12,
        -68,
        -12,
      );
      B(-70, -117, 140, 66, navy);
      B(-58, -131, 116, 11, navy);
      for (let j of [-1, 1]) {
        let x = j === -1 ? -66 : 3;
        B(x, -113, 63, 57, grad(-113, 56, '#1b3c64', '#7aa7b9'));
        P('#a5f2ff65', x + 8, -113, x + 17, -113, x + 57, -57, x + 48, -57);
        L(navy, 3, x + 8, -56, x + 23, -61, x + 54, -65);
      }
      B(-74, -41, 148, 12, '#ffeac1');
      B(-72, -20, 144, 11, navy);
      B(-50, -16, 100, 3, '#7a96ad');
      for (let j of [-1, 1]) {
        E(j * 54, -36, 10, 10, navy);
        E(j * 54, -36, 7, 7, '#ffffdc');
        glow(j * 54, -36, 33, '#ffda86', 0.83);
      }
      O(navy, -33, -138, -29, -145, 29, -145, 32, -138);
      B(-54, -139, 108, 5, snow);
      txt(config.station || '雪 站  09', 0, -125, 10, '#ffde74', null);
      E(0, -35, 17, 17, navy);
      E(0, -35, 15, 15, '#296b9e');
      flake(0, -35, 12);
      for (let i of [-1, 1])
        for (let k = 0; k < 22; k++) {
          let p = mod(t * 2 + k * 0.074, 1);
          E(i * (57 + p * 104), -8 - 55 * rn(k) * sin(p * PI), 2 + p * 3, 2 + p * 3, snow);
        }
    });
    flakes(118, 64);
  }

  function draw(ctx) {
    t = ctx.t;
    u = ctx.u;
    frame = F(t * 30);
    beat = ctx.beat;
    air = ctx.bands[3];
    shot = ctx.s;
    config = ctx.film.winter;
    songTitle = ctx.film.title;
    g = stage;
    g.save();
    g.clearRect(0, 0, 480, 270);
    scene[shot.action]();
    g.restore();
    ctx.g.drawImage(stage.canvas, 0, 0, 960, 540);
  }

  function cover(project) {
    const portrait = surface(1080, 1440);
    const { scene: place, action, frame: index, artist } = project.cover;
    config = project.winter;
    songTitle = project.title;
    shot = {};
    g = portrait;
    g.scale(3, 3);
    t = 1.23;
    frame = 36;
    u = 0.87;
    beat = 0.31;
    air = 0.5;
    const night = place === 'park';
    at(-269, 0, 1.8, () => {
      if (night) {
        sky(2, 0, 302, 80, 32);
        skyline(12, 180, 2);
        wheel(292, 122, 64);
        fire(180, 75, 37, 0.38, gold);
        fire(294, 59, 38, 0.1, mint);
      } else {
        sky(0, 0, 290, 94, 20);
        peaks(0, 74, 152, 1.28);
        if (place === 'station') {
          rail(168, 42);
          train(248, 164, 0.78);
        } else forest(42, 181, 0, 0.72);
      }
      drift(173, night ? 2 : 0, 31);
    });
    tree(12, 399, 2.1, night ? 2 : 0, true);
    tree(354, 421, 2.8, night ? 2 : 0, true);
    type(180, 83, 258);
    if (artist) txt(artist, 180, 151, min(16, 252 / Array.from(artist).length), white, navy);
    actor(action, index, 180, 409, artist ? 217 : 232);
    snowman(37, 470, 1.42);
    flakes(70, 55);
    at(256, 281, 0.85, () => {
      tree(120, 279, 2.3, night ? 2 : 0, true);
      flakes(43, 73);
    });
    g = stage;
    return portrait.canvas;
  }
  window.Winter = { draw, cover };
})();
