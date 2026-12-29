// Y2K city scenes on a 480 x 270 pixel grid. All clocks are absolute or shot-relative.
(() => {
  const W = '#fff9dd',
    I = '#221939',
    P = '#ff73ad',
    R = '#cf367e',
    M = '#66efef',
    B = '#5258b4',
    D = '#42316e',
    L = '#c9b1ff',
    Y = '#ffdf74',
    A = '#ff9778',
    F = '#fffaff',
    N = '#292250';
  const { sin: S, cos: C, PI, round: r, floor: fl, abs } = Math,
    tau = PI * 2;
  const layer = document.createElement('canvas');
  layer.width = 480;
  layer.height = 270;
  const g = layer.getContext('2d');
  g.imageSmoothingEnabled = false;
  let t, u, e, k, v, beat, film, shot;
  const clip = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => 1 - (1 - clip(x)) ** 3;
  const rand = (i) => {
    let a = S(i * 35.817 + 7) * 13887;
    return a - fl(a);
  };
  function b(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(r(x), r(y), r(w), r(h));
  }
  function line(x, y, X, H, c, w = 1) {
    const n = Math.ceil(Math.max(abs(X - x), abs(H - y))) || 1;
    for (let i = 0; i <= n; i++) b(x + ((X - x) * i) / n - fl(w / 2), y + ((H - y) * i) / n - fl(w / 2), w, w, c);
  }
  function local(x, y, f, a = 0, s = 1) {
    g.save();
    g.translate(r(x), r(y));
    g.rotate(a);
    g.scale(s, s);
    f();
    g.restore();
  }
  function cut(x, y, w, h, f) {
    g.save();
    g.beginPath();
    g.rect(r(x), r(y), r(w), r(h));
    g.clip();
    f();
    g.restore();
  }
  function box(x, y, w, h, c, z = 2, o = I) {
    b(x - z, y - z, w + 2 * z, h + 2 * z, o);
    b(x, y, w, h, c);
  }
  function rect(x, y, w, h, c, q = 5) {
    b(x + q, y, w - 2 * q, h, c);
    b(x, y + q, w, h - 2 * q, c);
    b(x + 2, y + 2, w - 4, h - 4, c);
  }
  function card(x, y, w, h, c, o = I) {
    rect(x - 3, y - 3, w + 6, h + 7, o);
    rect(x, y, w, h, c);
    b(x + 6, y, w - 12, 2, F);
    b(x + 5, y + h - 3, w - 10, 3, '#31155955');
  }
  function oval(x, y, a, c, h = a) {
    h = r(h);
    for (let j = -h; j <= h; j++) {
      const f = r(a * Math.sqrt(1 - (j / (h + 0.2)) ** 2));
      b(x - f, y + j, 2 * f + 1, 1, c);
    }
  }
  function grad(colors, y = 0, h = 270) {
    let m = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((c, i) => m.addColorStop(i / (colors.length - 1), c));
    b(0, y, 480, h, m);
  }
  function glow(x, y, size, c) {
    let f = g.createRadialGradient(x, y, 0, x, y, size);
    f.addColorStop(0, c + '85');
    f.addColorStop(1, c + '00');
    g.save();
    g.globalCompositeOperation = 'screen';
    b(x - size, y - size, 2 * size, 2 * size, f);
    g.restore();
  }
  const types = {
    A: '0e1111111f1111',
    B: '1e11111e11111e',
    C: '0f10101010100f',
    D: '1e11111111111e',
    E: '1f10101e10101f',
    F: '1f10101e101010',
    G: '0f10101711110f',
    H: '1111111f111111',
    I: '1f04040404041f',
    J: '0702020212120c',
    K: '11121418141211',
    L: '1010101010101f',
    M: '111b1515111111',
    N: '11191915131311',
    O: '0e11111111110e',
    P: '1e11111e101010',
    Q: '0e11111115120d',
    R: '1e11111e141211',
    S: '0f10100e01011e',
    T: '1f040404040404',
    U: '1111111111110e',
    V: '111111110a0a04',
    W: '11111115151b11',
    X: '11110a040a1111',
    Y: '11110a04040404',
    Z: '1f01020408101f',
    0: '0e11131519110e',
    1: '040c040404040e',
    2: '1e01010e10101f',
    3: '1e01010e01011e',
    4: '02060a121f0202',
    5: '1f10101e01011e',
    6: '0f10101e11110e',
    7: '1f010204080808',
    8: '0e11110e11110e',
    9: '0e11110f01011e',
    '/': '01010204081010',
    '+': '0004041f040400',
    ':': '00040000000400',
    '-': '0000001f000000',
  };
  function glyph(s, x, y, z, c, w = 0, sk = 0) {
    for (let m = 0; m < s.length; m++) {
      let a = types[s[m]];
      if (!a) continue;
      for (let j = 0; j < 7; j++) {
        let mask = parseInt(a.slice(j * 2, j * 2 + 2), 16);
        for (let i = 0; i < 5; i++)
          if (mask & (16 >> i))
            b(
              x + z * (m * 6 + i - s.length * 3 + 0.5) - w + (3 - j) * sk,
              y + j * z - w,
              z + 2 * w,
              z + 2 * w,
              Array.isArray(c) ? c[j] : c,
            );
      }
    }
  }
  function big(s, x, y, z, pal = [F, '#ffdfec', '#ffaed7', P, P, '#ed50a1', '#ff89c3'], tilt = 2) {
    let h = Math.ceil(z * 0.15);
    for (let pass = 0; pass < 5; pass++)
      for (let i = 0; i < s.length; i++) {
        let a = x + (i - (s.length - 1) / 2) * (z * 6.75),
          j = y + 4 * S(i * 1.95 + t * 5) - 6 * beat * (i % 2 ? 1 : 0.5) + 10 * (1 - ease(6 * u - i * 0.52));
        glyph(
          s[i],
          a + [3, 3, 0, 0, 0][pass],
          j + [8, 7, 1, 0, 0][pass],
          z,
          [I, D, I, F, pal][pass],
          [h + 5, h + 2, h + 4, h + 2, h][pass],
          tilt,
        );
      }
  }
  function spark(x, y, z, c = W) {
    z = r(z);
    if (z < 1) return;
    b(x - 1, y - z, 3, 2 * z + 1, c);
    b(x - z, y - 1, 2 * z + 1, 3, c);
    let m = r(z * 0.3);
    b(x - m, y - m, m * 2 + 1, m * 2 + 1, c);
    b(x - 1, y - 1, 3, 3, F);
  }
  function dust(n = 24, seed = 0) {
    for (let i = 1; i <= n; i++) {
      let j = i + seed;
      let x = rand(j * 9) * 480,
        y = (rand(j * 3) * 270 + 270 - ((t * 11) % 270)) % 270,
        z = clip(0.35 + 0.65 * S(j * 42 + t * 7)) * (3 + rand(j) * 5);
      // Keep foreground glitter out of the central portrait area.
      if (x > 95 && x < 385 && y > 40 && y < 175) continue;
      if (i % 3 === 0) spark(x, y, z, i % 2 ? W : M);
      else b(x, y, r(z * 0.48), r(z * 0.48), W);
    }
  }
  function heart(x, y, s, c = P, o = I) {
    s = Math.max(1, r(s));
    let rows = [54, 127, 127, 127, 62, 28, 8];
    for (let border of [1, 0])
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 7; i++)
          if (rows[j] & (1 << i)) {
            let d = border * Math.ceil(s * 0.46);
            b(
              x + (i - 3.5) * s - d,
              y + (j - 3.5) * s - d,
              s + 2 * d,
              s + 2 * d,
              border ? o : j >= 4 ? R : j === 1 && i === 1 ? F : c,
            );
          }
  }
  function star(x, y, s, c = Y) {
    let a = [4, 4, 31, 14, 14, 17];
    for (let m of [s * 0.44, 0])
      a.forEach((row, j) => {
        for (let i = 0; i < 5; i++)
          if (row & (1 << i)) b(x + (i - 2.5) * s - m, y + (j - 3) * s - m, s + 2 * m, s + 2 * m, m ? I : c);
      });
  }
  function bars(x, y, n, w, h, c = M) {
    for (let i = 0; i < n; i++) {
      let m = fl((v[i % 16] * h) / 4);
      for (let j = 0; j < m; j++) b(x + i * w, y - j * 4, w - 1, 3, j > h * 0.18 ? P : j > h * 0.145 ? Y : c);
    }
  }
  function bg(a, b1, c, spacing = 18) {
    grad([a, b1, c]);
    for (let j = -2; j < 270 / spacing + 1; j++)
      for (let i = -1; i <= 480 / spacing; i++)
        if ((j + i) % 2 === 0)
          b(i * spacing + ((t * 18) % (spacing * 2)) - spacing, j * spacing, spacing, spacing, '#fffaff18');
  }
  function rays(x, y, c) {
    for (let i = 0; i < 18; i++) {
      g.beginPath();
      g.moveTo(x, y);
      for (let j of [0, 0.48]) {
        let a = ((i + j) * tau) / 18 + t * 0.22;
        g.lineTo(x + 650 * C(a), y + 650 * S(a));
      }
      g.fillStyle = c;
      g.fill();
    }
  }
  function tint({ shirt = '#b9d6ff', dress = '#ff8cbb' } = {}) {
    const rgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    const blue = rgb(shirt),
      pink = rgb(dress);
    const boards = new Set([...PixelCast.clips.values()].map((o) => o.board));
    for (const board of boards) {
      const ctx = board.getContext('2d'),
        img = ctx.getImageData(0, 0, board.width, board.height),
        d = img.data;
      for (let j = 0; j < d.length; j += 4) {
        if (d[j + 3] < 60) continue;
        let a = d[j],
          b = d[j + 1],
          c = d[j + 2];
        if (b > 68 && ((b > a - 3 && b > c + 7) || (b > a + 3 && b >= c))) {
          for (let i = 0; i < 3; i++) d[j + i] = (pink[i] * b) / 166;
        } else if (c > a + 9 && c >= b && c > 60) {
          for (let i = 0; i < 3; i++) d[j + i] = (blue[i] * b) / 171;
        } else if (a + b + c < 135) {
          d[j] = a + 4;
          d[j + 2] = c + 17;
        } else if (a > b * 1.25 && c < 95 && a > 80) {
          d[j] = a + 5;
          d[j + 2] = c + 10;
        }
      }
      ctx.putImageData(img, 0, 0);
    }
  }

  function face(id, x, ground, h, frame, flip = false) {
    PixelCast.draw(g, id, u, x, ground, h, { frame, flip, still: true });
  }
  function deck(x, y, a, theta) {
    const cs = [
      I,
      F,
      '#7872cc',
      '#b3b2ff',
      '#7f70c0',
      '#befff9',
      '#95cafa',
      '#e0adff',
      '#ffe5ea',
      '#b2fdf7',
      '#9194fa',
      '#ab83db',
      '#f5c5ef',
      W,
      '#b5dcff',
      '#dedcff',
    ];
    oval(x + 3, y + 5, a + 3, I);
    oval(x, y, a + 2, F);
    for (let j = -r(a); j <= r(a); j++) {
      let dy = j / a;
      let w = r(Math.sqrt(Math.max(0, 1 - dy * dy)) * a),
        last = -w,
        prior = '';
      for (let i = -w; i <= w + 1; i++) {
        let d = Math.sqrt(j * j + i * i) / a,
          ang = Math.atan2(j, i) + theta,
          sh = S(3 * ang + 0.24 * S(d * 9)),
          l = fl((sh + 1) * 4.5 + 2.5 + 1.5 * C(ang * 7.0 + 2 * d));
        let c = cs[4 + Math.max(0, Math.min(l, 11))];
        if (d > 0.969 || d < 0.395) c = D;
        else if (d > 0.951 || abs(d - 0.44) < 0.009 || abs(d - 0.91) < 0.005) c = F;
        else if (d > 0.92 || fl(d * 40) % 7 === 1) c = '#9a92e0';
        if (c !== prior || i > w) {
          if (prior) b(x + last, y + j, i - last, 1, prior);
          prior = c;
          last = i;
        }
      }
    }
    oval(x, y, a * 0.38, P);
    oval(x, y, a * 0.31, R);
    oval(x, y, a * 0.295, '#ffe0f0');
    oval(x, y, a * 0.17, I);
    oval(x, y, a * 0.115, B);
    oval(x, y, a * 0.075, F);
    for (let j = 0; j < 6; j++) {
      let w = (j * tau) / 6 - theta;
      spark(x + C(w) * a * 0.72, y + S(w) * a * 0.72, a * 0.08, W);
    }
  }
  function lettering(ctx, text, x, y, width, height, angle = 0) {
    if (!text) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.font = '900 ' + height + 'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    const size = Math.min(1, width / Math.max(1, ctx.measureText(text).width));
    ctx.scale(size, Math.max(0.6, size));
    ctx.transform(1, 0, -0.09, 1, 0, 0);
    for (const [offset, w, c] of [
      [0.12, 0.25, I],
      [0, 0.23, D],
      [0, 0.11, W],
    ]) {
      ctx.lineWidth = height * w;
      ctx.strokeStyle = c;
      ctx.strokeText(text, 0, offset * height);
    }
    const tone = ctx.createLinearGradient(0, -height * 0.46, 0, height * 0.48);
    tone.addColorStop(0, W);
    tone.addColorStop(0.52, '#ffaccb');
    tone.addColorStop(1, '#ff5e9d');
    ctx.fillStyle = tone;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  function title(x, y) {
    lettering(g, film.title, x + 107, y + 14, 187, 53, -0.09);
  }
  function word(fallback, x, y, z, pal, slant) {
    const str = shot.display || shot.keyword || fallback;
    const text = str.toUpperCase();
    if (/^[A-Z0-9]{1,8}$/.test(text)) big(text, x, y, Math.min(z, Math.floor(57 / text.length)), pal, slant);
    else lettering(g, str, x, y + 3.5 * z - 6 * k, 350, Math.min(z * 7, 79), -0.048);
  }
  function sky(night = false, x = 322, y = 112, z = 52) {
    grad(
      night
        ? ['#241c5c', '#58459b', '#bc659b', '#fa938e', '#ffb980']
        : ['#5851b7', '#a478dc', '#fa90b7', '#ffbb91', '#ffdfaa'],
      0,
      224,
    );
    b(0, 224, 480, 46, D);
    for (let j = 0; j < 140; j++) {
      let a = rand(j + 40) * 480,
        f = rand(7 * j) * 135;
      b(a, f, 1 + (j % 3 === 0), 1, night ? '#fff6dccc' : '#ffdfed66');
      if (j % 11 === 0) spark(a, f, 1 + 2 * S(t * 4 + j));
    }
    glow(x, y, z * 2.1, night ? '#e4cbff' : '#ffda78');
    oval(x, y, z, W);
    if (!night) {
      for (let j = 0; j < 6; j++) {
        let f = z * (0.12 + j * 0.15);
        let w = Math.sqrt(z * z - f * f);
        b(
          x - w,
          y + f,
          w * 2,
          j * 0.75 + 1,
          ['#ffe8ac', '#ffdaa1', '#ffc699', '#ffb59a', '#ffa9a4', '#ffa2a8'][j],
        );
      }
    } else {
      oval(x + z * 0.35, y - z * 0.19, z * 0.84, '#6652a5');
      spark(x + z * 0.65, y + 1, 4);
    }
    for (let j = 0; j < 14; j++) {
      let a = ((rand(j + 1) * 600 + 700 - t * ((j % 3) + 1) * 3) % 600) - 65,
        q = 30 + rand(j + 88) * 100;
      for (let k1 = 0; k1 < 9; k1++) {
        let w = rand(j * 48 + k1) * 22 + 6,
          h = rand(j * 25 + k1) * 12;
        b(a - k1 * 6, q - h, w, h + 2, night ? '#a686e524' : '#ffebdb45');
        b(a - k1 * 6, q - h, w, 2, night ? '#ba96ed48' : '#fff5d480');
      }
      b(a - 65, q + 5, 60, 1, night ? '#ab8bdf66' : '#ffdebb99');
    }
  }
  function building(x, y, w, h, band, n, night) {
    let side = ['#a977b5', '#7058a0', '#503d82', '#312657'][band],
      c = ['#e493ac', '#926ab0', '#65529b', '#46356f'][band];
    if (night) {
      c = ['#926298', '#72559f', '#453c7a', '#383060'][band];
      side = ['#69538f', '#423879', '#343066', '#211b47'][band];
    }
    let a = fl(w * 0.26);
    b(x, y, w, h, c);
    b(x, y, a, h, side);
    b(x + w - 3, y, 3, h, '#f69bb288');
    b(x - 1, y - 2, w + 2, 3, side);
    b(x + a, y - 2, w - a, 1, night ? P : Y);
    if (n % 3 === 0) {
      b(x + a, y - 10, w * 0.44, 9, side);
      b(x + a + 2, y - 9, w * 0.38, 3, c);
      b(x + a + 4, y - 20, 1, 12, side);
      b(x + a + 3, y - 21, 3, 2, k > 0.6 ? W : P);
    }
    if (n % 4 === 1) {
      let xx = x + w * 0.55;
      b(xx, y - 23, 2, 22, side);
      b(xx - 7, y - 20, 15, 1, side);
      b(xx - 4, y - 16, 12, 1, side);
    }
    for (let j = 0; j < Math.min(15, (h - 5) / 8); j++) {
      let yy = y + 5 + j * 8;
      b(x + 1, yy, a - 2, 3, n % 2 ? '#2820535c' : '#ea9dab50');
      for (let m = 0; m < fl((w - a - 2) / 7); m++) {
        let q = rand(n * 563 + 107 * j + m * 19);
        let on = q < 0.27 + (night ? 0.19 : 0) || (q > 0.96 && v[(m + j) % 16] > 0.58);
        let cc = on ? [Y, '#fff8bd', P, M][(n + m + j) % 4] : band === 0 ? '#f9b2bd' : '#36316899';
        b(x + a + 3 + m * 7, yy, 4, 4, cc);
        if (on) b(x + a + 3 + m * 7, yy, 4, 1, W);
      }
      if ((j + n) % 4 === 0) b(x + a, yy + 5, w - a, 1, side);
    }
  }
  function town(night = false, pan = 0, base = 0) {
    for (let j = 0; j < 4; j++) {
      let xx = -100 - r((pan * (j + 1)) % 60),
        n = 0;
      while (xx < 490) {
        let id = n + j * 38,
          w = r(16 + j * 7 + rand(id + 4) * 27),
          y = r(133 + base + j * 33 - rand(id * 2 + 14) * (40 + 7 * j));
        building(xx, y, w, 300 - y, j, id, night);
        xx += w - 2;
        n++;
      }
    }
  }
  function rail(y, dx) {
    b(0, y + 27, 480, 12, N);
    b(0, y + 29, 480, 2, R);
    for (let i = 0; i < 6; i++) {
      let x = i * 97 - 65 + (dx % 97);
      box(x, y, 92, 25, L, 2, N);
      b(x, y, 92, 2, W);
      b(x, y + 19, 92, 4, R);
      for (let j = 0; j < 7; j++) {
        let a = x + 5 + 12 * j;
        b(a, y + 5, 9, 11, D);
        b(a + 1, y + 6, 7, 9, (i + j) % 4 ? Y : P);
        b(a + 2, y + 12, 3, 3, D);
      }
      b(x + 24, y - 4, 33, 4, B);
    }
  }
  function wire(y, n = 0) {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 480; i++) b(i, y + Math.sin((i + n) * 0.009) * 24 + j * 6, 1, 1, N);
    for (let a of [47 - n, 430 - n]) {
      b(a, y - 18, 6, 300, N);
      b(a - 15, y - 8, 35, 4, N);
      b(a - 9, y - 19, 3, 15, N);
      b(a + 11, y - 19, 3, 15, N);
      b(a + 2, y - 16, 1, 200, '#a979ab');
    }
  }
  function wheel(x, y, z) {
    for (let j of [-1, 1]) {
      line(x, y, x + j * z * 0.57, y + z * 1.5, I, 6);
      line(x, y, x + j * z * 0.57, y + z * 1.5, L, 2);
    }
    for (let i = 0; i < 36; i++) {
      let a = (i * tau) / 36 + t * 0.44,
        d = a + tau / 36;
      for (let h of [z, z * 0.87]) line(x + C(a) * h, y + S(a) * h, x + C(d) * h, y + S(d) * h, i % 2 ? W : P, 2);
      if (i % 3 === 0) {
        line(x, y, x + C(a) * z, y + S(a) * z, '#e8b8eb', 1);
        let xx = x + C(a) * z,
          yy = y + S(a) * z;
        box(xx - 4, yy, 8, 7, i % 2 ? M : Y, 1, N);
        b(xx - 3, yy + 1, 6, 3, W);
        glow(xx, yy, 10, i % 2 ? M : P);
      }
    }
    oval(x, y, 6, D);
    spark(x, y, 5, W);
  }
  function blooms(x, y, z, p, c) {
    if (p <= 0) return;
    let a = ease(p) * z;
    for (let i = 0; i < 32; i++) {
      let f = (i * tau) / 32,
        d = a * (1 + rand(i) * 0.14);
      let X = x + C(f) * d,
        H = y + S(f) * d + p * p * 13;
      line(X, H, X - C(f) * z * (1 - p) * 0.3, H - S(f) * z * (1 - p) * 0.3, c, 1);
      if (i % 4 === 0) spark(X, H, 1 + 3 * S(p * PI), W);
      else b(X, H, 2, 2, Y);
    }
  }
  function roof(y) {
    b(0, y, 480, 270 - y, N);
    b(0, y, 480, 4, L);
    b(0, y + 5, 480, 2, B);
    for (let i = -5; i < 500; i += 35) {
      b(i, y - 39, 4, 39, N);
      b(i + 3, y - 39, 1, 39, P);
    }
    for (let j of [0, 5, 24]) {
      b(0, y - 42 + j, 480, 3, N);
      b(0, y - 42 + j, 480, 1, L);
    }
  }
  function store(x, y, s, col, n) {
    local(
      x,
      y,
      () => {
        box(0, 0, 160, 210, D, 3);
        b(4, 4, 152, 135, col);
        b(8, 8, 144, 126, '#534183');
        for (let i = 0; i < 3; i++) {
          let X = 10 + i * 48;
          box(X, 52, 42, 86, '#7d70b1');
          b(X + 2, 55, 38, 13, Y);
          for (let j = 0; j < 3; j++) {
            for (let m = 0; m < 5; m++) {
              let a = X + 3 + m * 8,
                f = 81 + j * 19,
                h = 7 + 3 * rand(i * j + m);
              b(a, f - h, 5, h, [M, Y, P, W][(i + j + m) % 4]);
              b(a + 1, f - h - 3, 3, 3, D);
            }
            b(X, 82 + j * 19, 42, 3, D);
          }
          b(X, 55, 3, 80, W);
          line(X + 36, 58, X + 4, 107, '#ffffff55', 4);
          b(X + 1, 125, 40, 12, col);
        }
        card(4, 0, 152, 36, col);
        glyph(n, 80, 8, 3, W, 0, 1);
        for (let i = 0; i < 10; i++) {
          let a = i * 16;
          b(a, 38, 16, 12, i % 2 ? col : F);
          oval(a + 8, 49, 7, i % 2 ? col : W, 5);
        }
        for (let i = 0; i < 2; i++) {
          let a = i * 102 + 4;
          b(a, -31, 48, 25, '#8f75ac');
          box(a + 2, -29, 44, 21, B);
          oval(a + 14, -19, 8, L);
          for (let j = 0; j < 5; j++) b(a + 26, -26 + j * 3, 16, 2, D);
        }
        b(-2, 139, 164, 6, I);
        b(-2, 145, 164, 5, L);
      },
      0,
      s,
    );
  }
  function street(offset) {
    sky(false, 375, 58, 41);
    town(false, offset * 0.09, 6);
    for (let j = -1; j < 4; j++) {
      let x = j * 172 - offset;
      store(
        x,
        42 - (j % 2) * 8,
        1.04,
        [P, B, R, '#508ab0'][j + 1],
        ['VINYL', 'RECORDS', 'SODA', 'POP', 'MART'][j + 1],
      );
    }
    b(0, 196, 480, 84, '#9385c9');
    b(0, 200, 480, 4, I);
    b(0, 218, 480, 55, '#655798');
    b(0, 216, 480, 4, W);
    for (let j = -2; j < 20; j++) {
      let x = j * 45 - ((offset * 1.5) % 45);
      line(x, 199, x - 24, 218, D);
      b(x, 238, 29, 4, Y);
    }
    wire(5, offset * 0.6);
    for (let j = 0; j < 3; j++) {
      let x = j * 248 + 54 - offset;
      b(x, 28, 6, 172, D);
      b(x, 28, 2, 172, L);
      b(x - 2, 20, 24, 8, N);
      oval(x + 17, 27, 10, Y, 4);
      glow(x + 18, 26, 22, A);
      for (let i = 0; i < 5; i++) {
        oval(x + 5 + i * 6, 178 + 6 * S(i), 9, ['#246477', '#4d967c', '#80c58e'][i % 3]);
      }
      box(x, 184, 36, 14, P);
      b(x + 4, 185, 5, 11, W);
    }
  }
  function map() {
    grad(['#7656a3', '#372f73']);
    local(240 - 48 * u, 120 + 24 * u, () => {
      for (let j = -4; j < 5; j++)
        for (let i = -5; i < 6; i++) {
          let x = i * 95 + (j % 2) * 47.5,
            y = j * 39;
          let id = abs(18 * j + i);
          for (let l = 0; l < 31; l++) {
            let w = (16 - abs(l - 15)) * 2.5;
            b(x - w, y + l, 2 * w, 1, l < 15 ? '#c29bd2' : '#a782bd');
          }
          if ((i + j) % 4 === 0) {
            for (let m = -1; m <= 1; m++) {
              b(x + 13 * m, y + 4, 3, 12, N);
              oval(x + 13 * m, y + 3, 8, '#4492a1');
              oval(x + 13 * m + 2, y, 5, '#83d9b7');
            }
            continue;
          }
          let h = 18 + r(rand(id) * 45);
          if (abs(x) < 54 && abs(y) < 45) h = 12;
          building(x - 14, y + 15 - h, 28, h, 2, id, false);
          for (let a = -13; a < 14; a++) b(x + a, y + 15 - h - 7 + abs(a) * 0.48, 1, 15 - abs(a), id % 2 ? P : L);
        }
      for (let j = 0; j < 5; j++) {
        let x = -270 + ((j * 130 + t * 92) % 540),
          y = 31 - x * 0.41;
        b(x, y, 12, 5, Y);
        b(x + 3, y - 3, 6, 3, W);
      }
      for (let i = 0; i < 24 * u; i++) {
        b(-146 + 6 * i, 82 - 2.5 * i, 5, 4, Y);
      }
      for (let j of [-1, 1]) {
        let x = j * 87 * (1 - e * 0.63),
          y = 10 - j * 29 * (1 - e * 0.63);
        oval(x, y + 14, 12, N, 4);
        face(j < 0 ? 'boy.shy' : 'girl.wave', x, y + 13, 62, 1);
      }
      heart(0, -54 + 6 * S(t * 14), 5 + k);
    });
  }
  function camFrame() {
    for (let x of [18, 462])
      for (let y of [16, 221]) {
        let a = x < 100 ? 1 : -1,
          d = y < 30 ? 1 : -1;
        b(x, y, 25 * a, 3 * d, W);
        b(x, y, 3 * a, 19 * d, W);
      }
    oval(43, 36, 4, P);
    glyph('REC', 69, 33, 1, W);
    box(409, 31, 24, 10, B, 2, F);
    b(435, 34, 3, 4, F);
    for (let j = 0; j < 3; j++) b(411 + j * 7, 33, 5, 6, M);
  }
  function cans(x, y, s) {
    local(
      x,
      y,
      () => {
        for (let [h, c] of [
          [18, I],
          [12, F],
          [7, L],
          [3, M],
        ])
          for (let i = 0; i <= 180; i++) {
            let a = (PI * i) / 180;
            b(C(a) * 66 - h / 2, -S(a) * 66 - h / 2, h, h, c);
          }
        for (let j of [-1, 1])
          local(
            j * 63,
            16,
            () => {
              card(-19, -32, 38, 63, W);
              rect(-13, -27, 28, 52, D);
              rect(-9, -22, 20, 43, L);
              spark(1, -2, 8, W);
            },
            j * 0.15,
          );
      },
      -0.12 + u * 0.16,
      s,
    );
  }
  function cable() {
    for (let w of [7, 4, 1]) {
      let xx, yy;
      for (let j = 0; j <= 150; j++) {
        let a = (j / 150) * tau,
          x = 240 + 90 * S(a) ** 3,
          y = 115 - 5.5 * (13 * C(a) - 5 * C(2 * a) - 2 * C(3 * a) - C(4 * a));
        if (j) line(xx, yy, x, y, w === 7 ? I : w === 4 ? L : F, w);
        xx = x;
        yy = y;
      }
      for (let j of [-1, 1]) line(240, 209, 240 + j * 102, 285, w === 7 ? I : w === 4 ? L : F, w);
    }
    heart(240, 120, 7 + 4 * k);
    for (let j = 0; j < 4; j++) {
      let a = (u + j * 0.25) * tau;
      spark(240 + 90 * S(a) ** 3, 115 - 5.5 * (13 * C(a) - 5 * C(2 * a) - 2 * C(3 * a) - C(4 * a)), 8, M);
    }
  }

  function speaker(x, y, s) {
    local(
      x,
      y,
      () => {
        card(-38, -84, 76, 168, D);
        box(-32, -78, 64, 155, N);
        for (let j of [-26, 42]) {
          let z = j < 0 ? 24 : 29;
          oval(0, j, z + 2, I);
          oval(0, j, z, L);
          oval(0, j, z - 3, B);
          oval(0, j, z - 6, D);
          oval(0, j, z - 10 + v[1] * 5, I);
          oval(0, j, z * 0.32 + v[0] * 4, j > 0 ? M : P);
          spark(0, j, 4);
        }
        b(-26, -72, 51, 6, I);
        for (let i = 0; i < 8; i++) if (v[i] > 0.28) b(-24 + i * 6, -71, 4, 4, i % 2 ? Y : M);
      },
      0,
      s,
    );
  }
  function note(x, y, m, c) {
    local(
      x,
      y,
      () => {
        b(0, -13, 3, 17, c);
        b(0, -14, 10, 4, c);
        b(8, -11, 3, 4, c);
        oval(-3, 4, 6, c, 4);
      },
      0.15,
      m,
    );
  }
  function disco() {
    bg(N, B, R, 16);
    rays(240, 123, '#ffdeec17');
    for (let j = 0; j < 3; j++) {
      let a = t * 3 + j * 3;
      line(240 + 180 * C(a), 0, 240 + 210 * S(a), 270, '#b3fbff20', 30);
    }
    for (let i = 0; i < 3; i++) bars(i * 160, 216, 16, 10, 105);
    b(0, 218, 480, 52, D);
    for (let i = -10; i < 12; i++) {
      line(240 + i * 32, 217, 240 + i * 72, 270, L, 1);
    }
    for (let i of [218, 225, 235, 250, 269]) b(0, i, 480, 2, M);
  }
  function booth(c1, c2) {
    bg(c1, c2, L, 24);
    for (let i = 0; i < 8; i++) {
      let x = i * 68 + 19;
      for (let j = 0; j < 3; j++) heart(x, 24 + j * 91 + 10 * S(i + t * 4), 2 + ((i + j) % 3), P, F);
    }
    for (let j of [0, 1])
      for (let i = 0; i < 12; i++) {
        let x = j ? 441 : 12;
        rect(x, 7 + i * 23, 27, 19, '#37205055');
        rect(x + 3, 10 + i * 23, 20, 12, W);
      }
  }
  function strip(x, y, a, id, frame) {
    local(
      x,
      y,
      () => {
        card(-66, -80, 132, 161, F);
        box(-59, -72, 118, 122, P, 1);
        cut(-59, -72, 118, 122, () => {
          b(-59, -72, 118, 122, frame % 2 ? L : '#ffadc6');
          rays(0, 0, '#fff3ee38');
          face(id, 0, 70, 132, frame);
          spark(43, -47, 6);
        });
        heart(-45, 63, 2);
        glyph('MIX', 2, 57, 2, D);
        spark(46, 63, 7, P);
      },
      a,
    );
  }
  function opening(p) {
    let old = t;
    t = p * 0.36;
    bg('#352676', '#b972c9', '#fd8bb1', 18);
    rays(147, 130, '#fff2d521');
    let x = 132 - 27 * Math.max(p, 0),
      y = 132;
    local(
      x,
      y,
      () => {
        card(-118, -118, 236, 236, '#9b8acb');
        box(-110, -110, 220, 220, N);
        for (let j = -1; j <= 1; j += 2) for (let i = -1; i <= 1; i += 2) oval(98 * j, 98 * i, 5, F);
        deck(0, 0, 106, p * 2);
        heart(0, 0, 2.7);
      },
      -0.105 + p * 0.05,
    );
    local(
      342,
      126,
      () => {
        card(-104, -92, 208, 185, D);
        box(-96, -85, 192, 170, '#5c479b');
        for (let i = -92; i < 95; i += 12) b(i, -81, 1, 161, '#ffc9ff36');
        card(-78, -68, 154, 21, P);
        glyph('PLAY MIX', 0, -62, 1.5, N);
        for (let j = 0; j < 16; j++)
          for (let m = 0; m < 3 + 3 * S(j * 0.8 + 6 * p); m++) b(-80 + 10 * j, 68 - 4 * m, 8, 3, m > 3 ? Y : M);
      },
      -0.09,
    );
    title(235, 105 - 4 * p);
    spark(435, 70, 13 + 5 * p, Y);
    heart(418, 177, 4);
    star(227, 57, 6, Y);
    spark(50, 193, 11);
    for (let i = 0; i < 5; i++) spark(30 + 84 * i, 30 + rand(i) * 213, 3 + 5 * S(i + p * 4));
    t = old;
  }
  const scenes = {
    disc() {
      opening(u);
    },
    groove() {
      bg(D, P, B);
      rays(115, 136, '#ffffff24');
      deck(118 - 47 * u, 139, 190 + 45 * u, 2 + 3 * u);
      if (shot.start < film.titleDuration) title(232, 96 - 6 * u);
      else {
        note(341, 102 + 8 * k, 2, Y);
        spark(393, 80, 7, M);
      }
      card(292, 163, 100, 29, D);
      glyph('SIDE A', 343, 170, 2, F);
      bars(272, 229, 16, 9, 32, M);
      dust(45);
    },
    phones() {
      disco();
      speaker(79, 133, 1);
      speaker(401, 133, 1);
      face('boy.listen', 240 + 6 * u, 317 + 5 * S(7 * u), 289, u < 0.24 ? 0 : u < 0.58 ? 1 : 2);
      for (let i = 0; i < 5; i++) note(122 + i * 53, 99 + 47 * S(i * 2) - 47 * u, 1, [Y, P, M][i % 3]);
      dust();
    },
    message() {
      bg('#563bad', L, P);
      rays(240, 140, '#fff3cd38');
      local(
        227 + 14 * e,
        141,
        () => {
          card(-77, -122, 154, 197, P);
          card(-69, -115, 138, 171, L);
          box(-61, -99, 122, 139, D);
          b(-18, -110, 36, 5, N);
          b(-58, -96, 116, 15, B);
          glyph('12:09', -33, -92, 1, F);
          for (let i = 0; i < 4; i++) b(34 + i * 5, -86 - i * 2, 3, 2 + i * 2, W);
          cut(-59, -80, 118, 115, () => {
            b(-59, -80, 118, 115, '#ffa3b9');
            face('girl.wave', 0, 97, 171, u < 0.35 ? 0 : 2);
          });
          card(-74, 62, 149, 15, B);
          card(-75, 81, 151, 93, L);
          for (let j = 0; j < 3; j++) {
            for (let i = 0; i < 3; i++) card(-64 + 45 * i, 92 + j * 25, 37, 16, F);
          }
        },
        -0.21 + 0.11 * e,
      );
      local(
        348,
        78 + 24 * (1 - e),
        () => {
          card(-43, -29, 86, 58, F);
          box(-30, -16, 60, 33, Y);
          line(-30, -15, 0, 6, I, 2);
          line(0, 6, 30, -15, I, 2);
          heart(0, 4, 3);
          oval(38, -23, 15, R);
          glyph('1', 38, -30, 2, W);
        },
        0.11,
      );
      star(82, 67, 6);
      spark(358, 167, 12);
      dust();
    },
    photobooth() {
      booth(P, '#e7a7e2');
      face('girl.wave', 245 - 18 * u, 375 + 4 * S(5 * u), 348, u < 0.22 ? 0 : u < 0.56 ? 1 : 2);
      camFrame();
      heart(96, 137 - 34 * u, 4 + 2 * k);
      star(354, 63, 6);
      dust(26);
      if (u > 0.91) b(0, 0, 480, 270, '#fff9dd55');
    },
    babe() {
      bg('#723f98', '#ff83b2', '#ffccce', 25);
      rays(228, 120, '#fff5c629');
      for (let i = 0; i < 6; i++) {
        let a = (i * tau) / 6 + t * 0.84;
        heart(235 + 209 * C(a), 114 + 102 * S(a), 2.5 + (i % 3), P, F);
      }
      for (let j = 0; j < 38; j++) {
        let a = (j * tau) / 38 + t * 0.9,
          x = 240 + C(a) * 174,
          y = 106 + 58 * S(a) - 32 * C(a);
        if (j % 9 === 0) spark(x, y, 7, M);
        else oval(x, y, 2, W);
      }
      face('girl.shy', 245 + 8 * u, 242 + 19 * (1 - e), 232, u < 0.17 ? 0 : u < 0.38 ? 1 : 2);
      word('BABE', 240, 139, 10);
      star(91, 87, 7);
      spark(400, 124, 13);
      heart(376, 44, 5);
      dust(44);
    },
    sunset() {
      sky(false, 264, 90, 66 - 18 * u);
      town(false, 9 * u, 23);
      wire(6, 28 * u);
      if (/列车|train/i.test(shot.keyword)) rail(195, 166 * u);
      dust(12);
    },
    crossing() {
      map();
      dust(10);
    },
    board() {
      street(150 * u);
      let x = 171 + 95 * u,
        y = 217;
      oval(x, 223, 77, '#2f255d75', 6);
      for (let i of [-1, 1]) {
        oval(x + i * 37, y, 7, I);
        oval(x + i * 37, y, 4, Y);
        b(x + i * 37 - 1, y - 3, 2, 6, D);
      }
      box(x - 55, y - 12, 110, 6, P);
      for (let i of [-1, 1]) line(x + i * 55, y - 10, x + i * 67, y - 16, P, 5);
      local(
        x,
        y - 14,
        () => {
          face('boy.shy', 0, 0, 158, 1);
          line(-20, -70, 19, -39, D, 5);
          line(-20, -70, 19, -39, B, 2);
          box(14, -49, 20, 16, D);
          b(15, -47, 18, 3, M);
          spark(24, -40, 4, Y);
        },
        0.09 - 0.13 * u,
      );
      for (let i = 0; i < 8; i++) {
        let a = (t * 427 + rand(i) * 80) % 100;
        line(x - 44 - a, 137 + i * 11, x - 81 - a, 137 + i * 11, W, (i % 2) + 1);
      }
      for (let i = 0; i < 3; i++) spark(x - 57 - i * 22, 197 + 12 * S(t * 14 + i), 4 + 2 * k, M);
    },
    soda() {
      bg(D, P, B);
      store(-66, -9, 2.15, '#bc4679', 'SODA');
      face('girl.wave', 290 - 12 * u, 268, 230, u < 0.35 ? 0 : u < 0.67 ? 1 : 2);
      box(0, 205, 480, 65, N);
      b(0, 205, 480, 4, Y);
      for (let i = 0; i < 2; i++)
        local(
          80 + 69 * i,
          202,
          () => {
            card(-21, -54, 42, 54, i ? P : M);
            b(-23, -58, 46, 7, W);
            line(4, -60, 13, -91, D, 5);
            line(4, -60, 13, -91, W, 2);
            heart(0, -28, 3);
            b(-16, -19, 4, 14, F);
          },
          i * 0.08,
        );
      spark(379, 64, 10);
      dust();
    },
    window() {
      sky(false, 230, 124, 70);
      town(false, 8 * u, 38);
      face('pair.hands', 242, 340, 308, u < 0.53 ? 0 : 1);
      for (let i = 0; i < 3; i++) {
        let x = 26 + i * 219 - 10 * u;
        b(x, 0, 11, 270, N);
        b(x + 1, 0, 3, 270, L);
        if (i === 1) continue;
        let X = i === 0 ? x : x - 87;
        g.save();
        g.globalAlpha = 0.24;
        line(X + 82, 0, X + 10, 251, W, 13);
        line(X + 97, 0, X + 26, 251, W, 5);
        g.restore();
      }
      b(0, 0, 480, 270, '#a976d418');
      heart(244, 47 - 21 * u, 3 + u);
      local(
        78 - 9 * u,
        106,
        () => {
          box(-32, -13, 64, 26, D, 2, F);
          glyph('OPEN', 0, -7, 2, M);
        },
        -0.12,
      );
      spark(416 - 9 * u, 141, 9);
      dust(10);
    },
    city() {
      sky(false, 403, 66, 40);
      town(false, 11 * u, 1);
      for (let x of [96, 185, 281, 377]) {
        b(x, 75, 5, 100, D);
        line(x, 95, x + 23, 150, N, 2);
      }
      word('CITY', 240, 56, 14, [W, W, Y, '#ffcc69', A, P, '#ffbcbb'], 1);
      for (let i = 0; i < 17; i++)
        if (u * 22 > i) {
          b(57 + 22 * i, 171, 8, 3, Y);
          glow(61 + 22 * i, 172, 10, P);
        }
      for (let i = 0; i < 4; i++) {
        let x = 99 + i * 94;
        for (let j = 0; j < 16; j++) {
          let yy = 61 + fl(j / 4) * 23;
          if (u > i * 0.12 && j % 3 === 0) spark(x + (j % 4) * 14 - 20, yy, 2 + 3 * S(i * 2 + j + t * 10), Y);
        }
      }
      if (/列车|train/i.test(shot.keyword)) rail(198, 184 * u);
      spark(414, 47, 9 + k * 5);
      dust(23);
    },
    cans() {
      bg(B, '#9681ed', P, 12);
      rays(240, 130, '#ffffff1a');
      for (let x of [0, 352]) bars(x, 199, 16, 8, 104, M);
      cans(240, 137 - 25 * e, 1.47 + 0.12 * k);
      heart(240, 140 - 18 * e, 6 + u * 2);
      dust(32);
    },
    pass() {
      sky(false, 228, 109, 67);
      town(true, 5 * u, 51);
      roof(222);
      let p = clip((u - 0.2) * 1.48);
      face('pair.hands', 240, 226, 197, u < 0.2 ? 0 : 1);
      const [[ax, ay], [bx, by], [cx, cy]] = shot.anchors?.phones ?? [
        [220, 149],
        [229, 146],
        [246, 146],
      ];
      let x = u < 0.2 ? ax : bx + (cx - bx) * p,
        yy = u < 0.2 ? ay : by + (cy - by) * p - 3 * S(PI * p);
      cans(x, yy, 0.295);
      spark(x + 13, yy - 14, 2 + 5 * p);
      note(199 + 69 * u, 47 - 24 * S(u * PI), 0.86, Y);
      if (u > 0.69) heart(243, 56 - 32 * (u - 0.69), 3);
      dust(18);
    },
    listen() {
      bg(D, B, '#a474dd', 14);
      rays(240, 102, '#ffecdc15');
      bars(0, 223, 32, 15, 135, P);
      face('girl.listen', 237, 333 - 16 * u, 295, u < 0.18 ? 0 : u < 0.57 ? 1 : 2);
      note(119, 123 - 31 * u, 1.6, Y);
      note(346, 83 - 30 * u, 1.2, M);
      heart(332, 159 - 17 * u, 4);
      dust();
    },
    cable() {
      bg('#302261', '#7756ae', '#ed87bc', 14);
      bars(0, 263, 32, 15, 81);
      cable();
      for (let j of [-1, 1]) {
        note(240 + j * 166, 125 + 30 * S(t * 11 + j), 1.7, Y);
      }
      dust();
    },
    arcade() {
      bg(D, B, P);
      card(97, 9, 286, 246, N);
      for (let i = 0; i < 4; i++) {
        let x = 114 + 65 * i;
        box(x, 38, 57, 177, i % 2 ? B : D, 2, I);
        box(x + 6, 161, 45, 39, I, 2, F);
        let y = 42 + (((i + 1) * 0.277 + u) % 1) * 157;
        b(x + 3, 211, 51 * v[i * 4], 3, M);
        if (i % 2) heart(x + 28, y, 4);
        else star(x + 28, y, 5, Y);
        if (y > 142) {
          glow(x + 26, 183, 45, P);
          spark(x + 28, 182, 15, M);
        }
      }
      glyph('COMBO +0' + (6 + Math.min(3, fl(u * 4))), 240, 15, 2, W);
      glyph('PERFECT', 239, 96, 5, I, 3, 1);
      glyph('PERFECT', 239, 96, 5, Y, 0, 1);
      face('boy.listen', 49, 205, 110, 2);
      face('girl.listen', 430, 205, 110, 2);
      dust(23);
    },
    stereo() {
      disco();
      speaker(56, 138, 0.96);
      speaker(420, 138, 0.96);
      face('boy.listen', 167 - 6 * S(8 * u), 221, 132 + 6 * k, 2);
      face('girl.listen', 314 + 6 * S(8 * u), 221, 132 + 6 * k, 2);
      word('LISTEN', 239, 19, 7, [W, W, M, M, '#65d6f8', '#99aeff', L]);
      for (let j = 0; j < 4; j++) note(106 + j * 82, 125 + S(8 * u + j) * 31, 1, Y);
      heart(240, 148 - 12 * e, 4 + 2 * k);
      dust(37);
    },
    pose() {
      booth(B, P);
      face('pair.selfie', 242, 288 - 8 * u, 250, u < 0.25 ? 0 : u < 0.6 ? 1 : 2);
      camFrame();
      star(370, 45, 5);
      spark(91, 91, 10);
      dust();
      if (u > 0.93) b(0, 0, 480, 270, '#fff5d882');
    },
    snap() {
      booth('#e26697', P);
      face('pair.hug', 232 + 12 * u, 358, 333, u < 0.24 ? 1 : 2);
      camFrame();
      for (let i of [-1, 1]) heart(240 + i * 154, 93 + 24 * S(t * 10 + i), 4 + k);
      dust();
      if (u > 0.87) b(0, 0, 480, 270, '#fff7ef9a');
    },
    print() {
      bg(R, L, M);
      strip(94, 119 + 13 * u, -0.16, 'pair.hands', 2);
      strip(386, 124 - 14 * u, 0.12, 'pair.hug', 2);
      card(138, -40, 204, 89, P);
      box(150, 20, 180, 16, N);
      cut(140, 25, 200, 246, () => strip(240, 120 - 157 * (1 - e), 0, 'pair.selfie', 2));
      dust();
    },
    embrace() {
      sky(true, 373, 56, 30);
      town(true, 5 * u, 32);
      wheel(62 - 16 * u, 137, 50 + 2 * u);
      blooms(419, 116, 31, u, M);
      roof(235);
      face('pair.stars', 238 + 6 * u, 308 + 16 * u, 273 + 17 * u, u < 0.2 ? 0 : u < 0.57 ? 1 : 2);
      let right = u < 0.2 ? 0 : u < 0.57 ? 1 : 2;
      let by = 308 + 16 * u - (273 + 17 * u);
      const [xl, yl, xr, yr] = (shot.anchors?.ears ?? [
        [138, 74, 331, 77],
        [131, 72, 343, 79],
        [144, 80, 325, 78],
      ])[right];
      let cx = [182, 172, 191][right] + 6 * u;
      local(cx, by + 142, () => {
        oval(0, 0, 14, N);
        oval(0, 0, 11, B);
        oval(0, 0, 8, N);
        oval(0, 0, 5, P);
        spark(0, 0, 4, W);
        glyph('MIX', 0, 16, 1, D);
      });
      for (let [x0, y0, j] of [
        [xl + 6 * u, by + yl, -1],
        [xr + 6 * u, by + yr, 1],
      ]) {
        for (let w of [4, 2]) {
          let last;
          for (let m = 0; m <= 80; m++) {
            let a = m / 80,
              x = x0 + j * 24 * S(a * PI) + (239 - x0) * a ** 3,
              y = y0 + (261 - y0) * a + 30 * S(a * PI);
            if (m) line(...last, x, y, w === 4 ? I : W, w);
            last = [x, y];
          }
          line(239, 261, 239, 270, w === 4 ? I : W, w);
        }
        oval(x0, y0, 9, I, 11);
        oval(x0, y0, 7, W, 9);
        b(x0 - 3, y0, 6, 6, j < 0 ? M : P);
      }
      for (let i = 0; i < 3; i++) {
        let a = 420 - 230 * u + i * 79,
          f = 22 + 54 * u - i * 12;
        line(a, f, a + 42, f - 10, '#fff4deaa');
        spark(a, f, 4, M);
      }
      dust(31);
    },
    skyline() {
      sky(true, 353, 57, 23);
      town(true, 6 * u, 2);
      wheel(121 + 6 * u, 140, 38 - 5 * u);
      blooms(379, 110, 34, 0.45 + u * 0.55, M);
      blooms(175, 61, 29, u, P);
      roof(226);
      face('pair.stars', 240, 222, 120 - 19 * u, 2);
      let h = 120 - 19 * u;
      oval(240 - h * 0.166, 222 - h * 0.465, 5, N);
      oval(240 - h * 0.166, 222 - h * 0.465, 2, P);
      for (let j of [-1, 1]) {
        let X = 240 + j * h * 0.333,
          y0 = 222 - h * 0.69;
        oval(X, y0, 3, W, 4);
        line(X, y0, X + j * 6, y0 + 28, W);
        line(X + j * 6, y0 + 28, 242, 225, W);
      }
      for (let i = 0; i < 5; i++) {
        let x = 42 + 96 * i,
          y = 48 + 19 * S(i * 17);
        heart(x, y - 16 * u, 1.3 + rand(i) * 2, P, F);
      }
      dust(40);
    },
    rewind() {
      opening(0);
      let z = clip(1 - u * 1.15);
      if (z > 0)
        local(
          132 + 95 * z * z,
          132,
          () => {
            deck(0, 0, 106 + 240 * z * z, 4 * z);
            heart(0, 0, 2.7 + 3 * z);
          },
          -0.105 * (1 - z),
        );
    },
  };
  function draw(o) {
    film = o.film;
    shot = o.s;
    t = o.t;
    u = o.u;
    e = ease(u);
    v = o.bands;
    beat = o.beat;
    k = clip(beat * 0.68 + v[1] * 0.32);
    if (!Object.hasOwn(scenes, shot.action)) throw Error('Unknown Y2K scene ' + shot.action);
    g.save();
    b(0, 0, 480, 270, N);
    // Camera moves the whole composition, including the hand and ear anchors.
    if (!['disc', 'groove', 'rewind', 'babe', 'stereo', 'city'].includes(shot.action)) {
      const pan = shot.move === 'left' || shot.move === 'right';
      const phase = shot.move === 'pull' || shot.move === 'left' ? 1 - u : u;
      const zoom = (shot.variation ? 0.035 + 0.02 * (shot.variation % 3) : 0) + 0.035 * (pan ? 1 : phase);
      const focus = pan ? 0.18 + 0.64 * phase : shot.focus;
      g.translate(-r(480 * focus * zoom), -r(110 * zoom));
      g.scale(1 + zoom, 1 + zoom);
    }
    scenes[shot.action]();
    g.restore();
    o.g.imageSmoothingEnabled = false;
    o.g.drawImage(layer, 0, 0, 960, 540);
  }
  function cover(movie) {
    film = movie;
    t = 1.3;
    u = 0.82;
    e = ease(u);
    k = 0.6;
    v = Array(16).fill(0.4);
    const { action, frame, artist } = movie.cover;
    const clip = PixelCast.clips.get(action),
      pose = clip?.frames[frame];
    if (!pose) throw Error('Check Y2K cover pose and frame');
    const out = document.createElement('canvas');
    out.width = 1080;
    out.height = 1440;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    // Composite at a consistent three-pixel pitch. A full drawing stays intact
    // even for a close-up: only the bottom edge of the poster crops the body.
    const poster = document.createElement('canvas');
    poster.width = 360;
    poster.height = 480;
    const c = poster.getContext('2d');
    c.imageSmoothingEnabled = false;
    const skyTone = c.createLinearGradient(0, 0, 0, 295);
    ['#201b60', '#4233a0', '#7853d1', '#f08bc2', '#ffc785'].forEach((col, i) => skyTone.addColorStop(i / 4, col));
    c.fillStyle = skyTone;
    c.fillRect(0, 0, 360, 480);
    g.clearRect(0, 0, 480, 270);
    for (let j = 0; j < 130; j++) {
      const x = rand(j * 12) * 360,
        y = rand(j * 27) * 212;
      b(x, y, 1 + Number(j % 7 === 0), 1, j % 3 ? '#fff6f0b0' : M);
      if (j % 17 === 0) spark(x, y, 3 + rand(j) * 2);
    }
    deck(282, 68, 53, 0.51);
    for (let n = 0; n < 9; n++) {
      const x = n % 2 ? 305 + rand(n) * 72 : rand(n) * 64 - 34,
        y = 131 + rand(n * 2) * 89;
      for (let i = 0; i < 11; i++) {
        const h = rand(n * 23 + i) * 10,
          w = rand(n * 7 + i) * 24;
        b(x + i * 6 - 34, y - h, w, h + 1, '#ffacd845');
        b(x + i * 6 - 34, y - h, w, 1, '#ffcbd57a');
      }
      b(x - 29, y + 3, 47, 1, '#ffcfca88');
    }
    c.drawImage(layer, 0, 0);
    g.clearRect(0, 0, 480, 270);
    town(true, 5, -15);
    wheel(34, 155, 29);
    roof(244);
    c.fillStyle = N;
    c.fillRect(0, 409, 360, 71);
    c.drawImage(layer, 0, 155);
    if (movie.title) {
      c.save();
      c.translate(180, 98);
      c.rotate(-0.118);
      c.strokeStyle = '#ffa2e3';
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(-3, 10, 162, 32, -0.09, 0.28, 3.97);
      c.stroke();
      c.transform(1, 0, -0.22, 1, 0, 0);
      c.font = '1000 76px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.lineJoin = 'bevel';
      const wide = c.measureText(movie.title).width;
      const fit = Math.min(1, 282 / Math.max(1, wide));
      c.scale(fit, Math.max(0.58, fit));
      const tone = c.createLinearGradient(0, -34, 0, 34);
      ['#fffbe8', '#ffd6a2', '#ff9ec4', '#ff62ab', '#f85cab'].forEach((col, i) => tone.addColorStop(i / 4, col));
      for (const [y, w, col] of [
        [10, 6, I],
        [7, 6, '#723184'],
        [4, 6, '#bc4b99'],
        [0, 6, '#381958'],
        [0, 3.6, '#fffceb'],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.strokeText(movie.title, 0, y);
      }
      c.fillStyle = tone;
      c.fillText(movie.title, 0, 0);
      c.restore();
    }
    g.clearRect(0, 0, 480, 270);
    spark(48, 58, 10, Y);
    spark(307, 128, 9, W);
    spark(75, 154, 7, W);
    if (artist) {
      c.textAlign = 'center';
      c.fillStyle = W;
      c.font = 'bold 14px "Microsoft YaHei",sans-serif';
      c.fillText(artist, 180, 159, 235);
    }
    heart(198, 191, 4, P, D);
    spark(217, 185, 3, Y);
    spark(178, 189, 3, W);
    c.drawImage(layer, 0, 0);
    const close = movie.cover.framing === 'close';
    const scale = close ? Math.min(406 / pose.w, 440 / pose.h) : Math.min(330 / pose.w, 259 / pose.h);
    const base = close ? 210 + pose.h * scale : 461;
    const cast = document.createElement('canvas');
    cast.width = 360;
    cast.height = 480;
    const person = cast.getContext('2d');
    PixelCast.draw(person, action, 0, 180 + (pose.anchor - pose.w / 2) * scale, base, clip.height * scale, {
      frame,
      still: true,
    });
    c.drawImage(cast, 0, 0);
    person.globalCompositeOperation = 'source-in';
    person.fillStyle = '#ffadc1';
    person.fillRect(0, 0, 360, 480);

    // Add a thin rim only outside the sprite.
    person.globalCompositeOperation = 'destination-out';
    person.drawImage(cast, 0, 2);
    c.drawImage(cast, 0, -2);
    if (close && movie.cover.earbuds && action === 'pair.hands' && frame === 2) {
      // The ear positions belong to this complete pose, not to a generic face.
      const width = pose.w * scale;
      for (const [side, dy] of [
        [-1, 0.347],
        [1, 0.405],
      ]) {
        const x = 180 + side * width * 0.34,
          y = 210 + width * dy;
        for (const [lineWidth, color] of [
          [4, I],
          [2.2, F],
        ]) {
          c.beginPath();
          c.moveTo(x, y);
          c.bezierCurveTo(x - side * 9, y + 53, 180 + side * 57, 456, 180, 467);
          c.lineTo(180, 480);
          c.strokeStyle = color;
          c.lineWidth = lineWidth;
          c.stroke();
          c.fillStyle = color;
          c.beginPath();
          c.arc(x, y, lineWidth + 2, 0, tau);
          c.fill();
        }
      }
      c.fillStyle = I;
      c.fillRect(175, 463, 10, 9);
      c.fillStyle = F;
      c.fillRect(176, 464, 8, 7);
    }
    ctx.drawImage(poster, 0, 0, 1080, 1440);
    return out;
  }
  window.Y2K = { draw, tint, cover };
})();
