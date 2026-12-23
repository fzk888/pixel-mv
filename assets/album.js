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
    air = 0;
  const ink = '#261d29',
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
  function dust(n = 45, c = pale, v = 25) {
    for (let i = 1; i <= n; i++) {
      let x = mod(488 * rn(i) - t * v * (rn(i + 21) + 0.5), 488),
        y = mod(275 * rn(i + 199) - t * 12, 275),
        b = 0.55 + 0.45 * sin(4 * t + 2 * i);
      alpha(b, () => {
        if (i % 6) B(x, y, (i % 2) + 1, 2, c);
        else spark(x, y, 1 + 2 * b, c);
      });
    }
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
  function petal(n = 28, s = 1, v = 65) {
    for (let i = 0; i < n; i++) {
      let x = mod(rn(i + 133) * 536 - v * t * (0.7 + rn(i)), 536) - 24,
        y = mod(rn(i + 4) * 320 + t * 31 + 10 * sin(t * 3 + i), 320) - 30;
      at(
        x,
        y,
        s * (0.55 + rn(i + 254)),
        () => {
          P(i % 3 ? '#ffadbd' : '#fff1d6', -4, 0, -1, -2, 3, -1, 4, 0, 0, 2);
          B(-2, 0, 3, 1, '#ff7593');
        },
        i + t * 3,
      );
    }
  }
  let songTitle, shot;

  const sea = '#14645f',
    forest = '#143d3f',
    lemon = '#ffcb46',
    tomato = '#ea4339',
    paper = '#fff0c5',
    coral = '#ff8364',
    dark = '#122d36',
    ivory = '#fffde9';
  const memo = new Map();
  function cast(id, x, y, h, q = u, age = 0, flip = false, fi) {
    if (!age) return PixelCast.draw(g, id, clamp(q), x, y, h, { flip, frame: fi });
    let c = PixelCast.clips.get(id),
      i = fi ?? PixelCast.at(id, clamp(q)),
      f = c.frames[i],
      key = id + i + ':' + age;
    if (!memo.has(key)) {
      let d = surface(f.w, f.h);
      d.drawImage(c.board, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
      let a = d.getImageData(0, 0, f.w, f.h),
        v = a.data;
      for (let j = 0; j < v.length; j += 4) {
        let X = ((j / 4) % f.w) / f.w,
          Y = F(j / 4 / f.w) / f.h,
          r = v[j],
          l = v[j + 1],
          b = v[j + 2];
        if (v[j + 3] < 100 || l < 22 || Y > 0.8) continue;
        let boy = id.startsWith('boy') || (id.startsWith('pair') && X < 0.5);
        let hair = boy
          ? Y < 0.46 && b > l * 1.2 && r < 150 && l < 92
          : r > l * 1.37 &&
            r < (Y < 0.235 ? 232 : 192) &&
            l < (Y < 0.235 ? 150 : 102) &&
            b < (Y < 0.235 ? 159 : 104) &&
            b > l * 0.61;
        if (hair) {
          let k = boy ? r * 0.8 + l * 0.2 : l * 0.6 + r * 0.4;
          let z = boy ? (k < 53 ? 116 : k < 69 ? 165 : k < 89 ? 208 : 241) : k < 66 ? 148 : k < 95 ? 194 : 234;
          v[j] = mix(r, z, age);
          v[j + 1] = mix(l, z + 6, age);
          v[j + 2] = mix(b, z + 7, age);
        }
      }
      d.putImageData(a, 0, 0);
      memo.set(key, d.canvas);
    }
    let z = h / c.height;
    g.save();
    g.translate(R(x), R(y));
    if (flip) g.scale(-1, 1);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(memo.get(key), -R(f.anchor * z), -R(f.h * z), R(f.w * z), R(f.h * z));
    g.restore();
  }

  function zoom(k, fn, x = 240, y = 128) {
    at(x, y, 1 + k * u, () => {
      g.translate(-x, -y);
      fn();
    });
  }
  function box(x, y, w, h, c, b = ink, n = 2) {
    B(x, y, w, h, b);
    B(x + n, y + n, w - n * 2, h - n * 2, c);
  }
  function disc(x, y, r, c, b = ink, n = 2) {
    E(x, y, r, r, b);
    E(x, y, r - n, r - n, c);
  }
  function dots(c = '#fff2be27', n = 13) {
    for (let y = 0; y < 270; y += n) for (let x = ((y / n) % 2) * n * 0.5; x < 480; x += n) B(x, y, 2, 2, c);
  }
  function pop(c = sea, b = '#269583', x = 240, y = 119) {
    B(0, 0, 480, 270, grad(0, 270, c, b));
    radial(x, y, '#ffecad20', 29, 1.6);
    dots();
    dust(43, white, 39);
  }
  function tape(x, y, s = 1, r = -0.2) {
    at(
      x,
      y,
      s,
      () => {
        B(-23, -7, 46, 14, '#ffd570cd');
        for (let i = -21; i < 22; i += 6) B(i, -6, 3, 12, '#fff7cc50');
      },
      r,
    );
  }
  function wood() {
    B(0, 0, 480, 270, '#a64f34');
    for (let j = 0; j < 8; j++) {
      B(0, j * 39, 480, 37, j % 2 ? '#c97346' : '#d78c56');
      for (let i = 0; i < 32; i++) B(rn(j * 11 + i) * 480, j * 39 + rn(i) * 37, rn(i + 69) * 51, 1, '#8d452a57');
    }
  }
  function note(x, y, k = 1, c = ink) {
    at(
      x,
      y,
      k,
      () => {
        L(c, 3, 0, 0, 0, -16, 13, -19, 13, -4);
        E(-3, 0, 4, 3, c);
        E(10, -4, 4, 3, c);
        L(c, 2, 0, -13, 12, -16);
      },
      0.15 * sin(t * 5),
    );
  }
  function score(x, y, k = 1) {
    for (let i = 0; i < 5; i++) {
      let q = mod(i * 0.2 + t * 0.67, 1);
      alpha(sin(PI * q), () =>
        note(x + q * 110 * k, y - 73 * q + 11 * sin(8 * q), (0.48 + q * 0.5) * k, i % 2 ? lemon : white),
      );
    }
  }
  function sunray(x, y) {
    for (let j = 0; j < 4; j++) P('#fff1c520', x, y, x - 250 - j * 53, 280, x - 265 - j * 53, 280);
  }
  function daisy(x, y, k, c = paper, r = 0) {
    at(
      x,
      y,
      k,
      () => {
        for (let i = 0; i < 8; i++) E(6 * cos(i * 0.785), 6 * sin(i * 0.785), 3, 3, c);
        disc(0, 0, 4, lemon, '#bc5c29', 1);
        B(-2, -2, 2, 2, pale);
      },
      r,
    );
  }
  function pot(x, y, k = 1) {
    at(
      x,
      y,
      k,
      () => {
        for (let j = -2; j <= 2; j++) {
          let X = j * 12 + sin(t * 3 + j) * 3,
            Y = -43 - 10 * cos(j);
          L(forest, 3, 0, -11, X, Y);
          E(X * 0.77 + 4, Y * 0.74, 7, 3, '#63ab69');
          daisy(X, Y, 0.8, j % 2 ? gold : white, t * 0.13);
        }
        O('#cd4932', -15, -22, 15, -22, 11, 0, -11, 0);
        box(-17, -27, 34, 8, '#ff9763');
        B(-9, -17, 3, 14, gold);
      },
      0.02 * sin(2 * t),
    );
  }
  function leaves(x, y, k = 1, night = false) {
    at(x, y, k, () => {
      let c = night ? ['#122836', '#16414a', '#25605c', '#36806c'] : ['#144348', '#227359', '#5b9b52', '#9dc84e'];
      for (let i = 0; i < 32; i++) {
        let X = rn(i + 9) * 104 - 54,
          Y = rn(i + 5) * 56 - 34 + sin(t * 2 + i);
        E(X, Y, 13, 12, c[0]);
        E(X - 2, Y - 5, 12, 9, c[1]);
        E(X - 5, Y - 9, 7, 6, c[2]);
        B(X - 9, Y - 14, 5, 3, c[3]);
        if (i % 4 === 0) daisy(X, Y, 0.41, lemon);
      }
    });
  }
  function tree(x, y, k = 1, night = false) {
    at(
      x,
      y,
      k,
      () => {
        L(ink, 14, 0, 0, 1, -64, 18, -88);
        L('#814632', 9, 0, 0, 1, -64, 18, -88);
        L('#663425', 6, -1, -39, -26, -77);
        L('#efaf5f', 2, -4, -6, -3, -61);
        leaves(0, -98, 0.94, night);
        leaves(-18, -73, 0.63, night);
      },
      0.012 * sin(t * 3 + x),
    );
  }
  function sky(m = 0, v = 0, x = 349, y = 65, r = 31) {
    const c = [
      ['#238d9f', '#6ccfbd', '#ffeeb1'],
      ['#cf493c', '#ffab54', '#ffeb9c'],
      ['#082530', '#0c6174', '#fda35b'],
      ['#294458', '#47818d', '#bdc5a5'],
      ['#4da48d', '#addba0', '#fff5c5'],
    ][m];
    B(0, 0, 480, 270, grad(0, 188, ...c));
    if (m === 2) dust(109, white, 4);
    if (r) {
      glow(x, y, r * 3, '#fff189', 0.43);
      E(x, y, r, r, m === 2 ? white : '#fffbcb');
    }
    for (let i = 0; i < 14; i++) {
      let X = mod(i * 139 - 27 - v * (0.4 + rn(i + 5) * 0.4) - t * 4, 643) - 99,
        Y = rn(i + 10) * 126 + 6;
      alpha(m === 2 ? 0.18 : 0.51, () => {
        for (let j = 0; j < 9; j++) {
          let h = 2 + rn(i * j + 57) * 14 * (1 - A(4 - j) / 5);
          B(X + 9 * j, Y - h, 16, h, paper);
        }
        B(X + 20, Y + 3, 53, 1, paper);
        B(X - 14, Y - 1, 19, 1, paper);
      });
    }
  }
  function city(v = 0, y = 190, night = false) {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 24; i++) {
        let x = mod(29 * i + 14 * j - v * (0.3 + j * 0.6), 696) - 63,
          h = (30 + rn(i + 17 * j) * 78) * (j ? 0.68 : 1),
          w = 22 + rn(i) * 19,
          Y = y - h + 12 * j;
        let c = night ? ['#226171', '#0d384b', '#0b2536'] : ['#60938a', '#457c73', '#275b60'];
        B(x, Y, w, h + 77, c[j]);
        B(x + w * 0.69, Y, w * 0.31, h + 77, c[j + 1]);
        B(x + 6, Y - 5, 11, 6, c[j]);
        if (i % 4 === 2) {
          B(x + 10, Y - 18, 2, 14, c[j]);
          B(x + 10, Y - 18, 2, 2, red);
        }
        for (let l = 3; l < w - 4; l += 7)
          for (let a = 5; a < h; a += 9)
            B(x + l, Y + a, 4, 5, rn(i * l + 99 * a) > 0.5 ? (night ? lemon : '#ffe4a2') : c[j + 1]);
      }
  }
  function hill(v, y, c, amp = 12) {
    for (let j = 0; j <= 480; j += 2) {
      let a = j + v,
        Y = y + amp * (sin(a * 0.019) + 0.39 * sin(a * 0.045));
      B(j, Y, 2, 279 - Y, c);
    }
  }
  function field(v, m = 0, flowers = true) {
    sky(m, v, 307, 90, 58);
    hill(v * 0.5, 149, '#639781', 26);
    hill(v * 0.85, 166, '#337762', 19);
    hill(v, 183, '#80ae49', 9);
    for (let i = 0; i < 170; i++) {
      let z = rn(i + 62),
        x = mod(i * 86.3 - v * (0.6 + z), 519) - 14,
        y = 196 + 76 * z;
      B(x, y, 3 + 6 * z, 2, '#318352');
      if (flowers && i % 3 === 0)
        daisy(x + sin(t * 3 + i) * z * 3, y, 0.28 + 0.55 * z, i % 2 ? white : lemon, t * 0.34 + i);
    }
  }
  function strand(y, shift = 0) {
    for (let i = 0; i < 4; i++) {
      let x = -138 + i * 187 - shift;
      L(ink, 1, x, y, x + 55, y + 16, x + 94, y + 19, x + 135, y + 16, x + 187, y);
      for (let j = 0; j < 9; j++) {
        let X = x + j * 20.8,
          Y = y + 19 * sin((j * PI) / 9);
        B(X, Y, 2, 6, ink);
        E(X, Y + 7, 2, 3, j % 4 ? white : coral);
        glow(X, Y + 8, 13, '#ffb652', 0.42 + 0.17 * sin(t * 6 + j));
      }
    }
  }
  function stores(v, y = 194) {
    let colors = [sea, '#aa432f', '#fcba64', '#468e80', '#ed7852'];
    for (let i = 0; i < 7; i++)
      at(mod(i * 122 - v, 854) - 169, y, 1, () => {
        let h = 158 + rn(i) * 55,
          c = colors[i % 5];
        box(0, -h, 122, h, c);
        B(4, -h + 4, 112, 4, paper);
        for (let j = 0; j < 3; j++) {
          let x = 8 + j * 37;
          box(x, -h + 15, 32, 43, forest);
          B(x + 3, -h + 18, 25, 33, '#8bc5b0');
          L('#bcebca', 3, x + 4, -h + 36, x + 16, -h + 20);
          B(x + 14, -h + 16, 2, 36, forest);
          B(x - 2, -h + 54, 36, 5, paper);
          box(x, -65, 34, 62, grad(-65, 62, '#7a4130', '#f5bb51'));
          B(x + 5, -62, 3, 50, '#ffd989');
          for (let a = 0; a < 2; a++) {
            B(x + 1, -17 - 20 * a, 32, 3, ink);
            for (let n = 0; n < 4; n++) {
              let b = x + 3 + n * 7,
                l = 5 + rn(i + n + a) * 9;
              B(b, -17 - 20 * a - l, 5, l, colors[(i + n) % 5]);
              B(b, -18 - 20 * a - l, 4, 2, paper);
            }
          }
          P('#fff9ce4c', x + 1, -60, x + 9, -60, x + 31, -27, x + 31, -12);
        }
        box(2, -103, 118, 24, forest);
        txt(['花 信', '邮 局', '时光照相馆', '果 子', '唱 片'][i % 5], 61, -91, 15, paper, null);
        for (let j = 0; j < 10; j++) {
          B(j * 12, -79, 12, 15, j % 2 ? paper : tomato);
          E(j * 12 + 6, -64, 6, 4, j % 2 ? '#efcc9b' : '#b32425');
        }
        box(39, -52, 38, 52, sea);
        box(43, -49, 30, 33, '#ffc96f');
        B(67, -13, 5, 4, gold);
        pot(21, 1, 0.65);
      });
  }
  function street(v = 0) {
    sky(0, v);
    stores(v);
    B(0, 193, 480, 77, '#eeb984');
    for (let j = 0; j < 3; j++) {
      B(0, 193 + j * 17, 480, 2, '#b86f58');
      for (let i = 0; i < 12; i++) B(mod(i * 52 + 26 * j - v, 624), 194 + j * 17, 1, 16, '#b86f58');
    }
    B(0, 232, 480, 38, '#56626a');
    for (let i = 0; i < 9; i++) B(mod(i * 87 - v, 783) - 80, 249, 49, 5, pale);
  }
  function room(v = 0, night = false) {
    B(0, 0, 480, 270, night ? dark : '#f9d39b');
    for (let i = 0; i < 27; i++) B(i * 22 - (v % 22), 0, 3, 213, night ? forest : '#e9ae79');
    B(0, 212, 480, 58, '#aa5a38');
    at(0 - v, 0, 1, () => {
      box(147, 9, 207, 157, paper, forest, 6);
      g.save();
      g.beginPath();
      g.rect(156, 18, 190, 137);
      g.clip();
      sky(night ? 2 : 0, v, 289, 58, 28);
      city(10 * v, 179, night);
      g.restore();
      B(246, 16, 7, 144, forest);
      B(154, 86, 196, 5, forest);
      for (let i = 0; i < 2; i++)
        at(
          i ? 355 : 143,
          5,
          i ? -1 : 1,
          () => {
            P(tomato, 0, 0, 57, 0, 48, 39, 20, 104, 35, 173, 0, 172);
            L(coral, 6, 24, 5, 14, 100, 19, 158);
            B(0, 103, 24, 7, gold);
          },
          0,
          1,
        );
      box(17, 26, 99, 191, '#713d32');
      for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 9; i++) {
          let h = 21 + rn(j * 37 + i) * 17,
            X = 23 + i * 10,
            Y = 68 + j * 45;
          B(X, Y - h, 9, h, [coral, sea, gold, iceColor, red][(j + i) % 5]);
          B(X, Y - h + 4, 8, 2, paper);
          B(X, Y - 5, 9, 2, ink);
        }
        B(18, 68 + j * 45, 98, 6, '#dd8754');
      }
      box(391, 147, 100, 75, '#b35e3c');
      box(399, 156, 78, 28, '#fd9f56');
      E(436, 169, 4, 4, paper);
      pot(432, 147, 1.05);
    });
  }
  const iceColor = '#8cd5ba';
  function streak(x, y, s = 1) {
    at(x, y, s, () => {
      for (let i = 0; i < 3; i++) L(gold, 3, i * 10, i * 5, 5 + i * 14, -10 + i * 6);
    });
  }
  function timepiece(x, y, k = 1, p = 0) {
    at(x, y, k, () => {
      disc(0, 0, 60, lemon);
      disc(0, 0, 54, forest);
      disc(0, 0, 48, ivory);
      for (let i = 0; i < 60; i++)
        at(0, 0, 1, () => B(-1, -45, i % 5 ? 1 : 3, i % 5 ? 3 : 8, forest), (i * PI) / 30);
      L(ink, 5, 0, 0, 26 * cos(p / 7 - 2), 26 * sin(p / 7 - 2));
      L(tomato, 3, 0, 0, 37 * cos(p), 37 * sin(p));
      disc(0, 0, 5, gold);
    });
  }
  function film(x, y, k, idx, q, age = 0, angle = 0) {
    at(
      x,
      y,
      k,
      () => {
        B(-78, -70, 166, 172, '#31161e60');
        box(-83, -78, 166, 174, ivory);
        g.save();
        g.beginPath();
        g.rect(-74, -70, 148, 136);
        g.clip();
        B(-74, -70, 148, 136, grad(-70, 136, '#4cb1a0', '#ffe99b'));
        radial(0, 15, '#fff7ad4e');
        cast(idx, 0, 69, 129, q, age);
        g.restore();
        heart(0, 81, 0.91);
      },
      angle,
    );
  }
  function shade(x, y, w) {
    E(x, y, w, 5, '#41203352');
  }
  function iris(x, y, k, p) {
    at(x, y, k, () => {
      for (let [r, c] of [
        [98, ink],
        [94, '#ffdb91'],
        [88, ink],
        [85, sea],
        [80, ink],
        [76, '#829b8a'],
        [68, dark],
        [59, '#142234'],
      ])
        E(0, 0, r, r, c);
      for (let i = 0; i < 48; i++) at(0, 0, 1, () => B(0, -85, 2, 4, paper), (i * tau) / 48);
      for (let i = 0; i < 9; i++)
        at(
          0,
          0,
          1,
          () => {
            O(i % 2 ? '#28575e' : '#17444d', 0, -66, 44, -52, 24, -39 * p, 0, -42 * p, -26, -46 * p);
          },
          (i * tau) / 9 + p,
        );
      E(0, 0, 40 * p, 40 * p, ink);
      E(0, 0, 30 * p, 30 * p, sea);
      E(-11 * p, -15 * p, 9 * p, 6 * p, white);
      E(10 * p, 12 * p, 4 * p, 4 * p, mint);
      spark(42, -43, 5 + beat * 6);
    });
  }
  function camera(x, y, k, q) {
    at(x, y, k, () => {
      box(-95, -56, 190, 119, tomato);
      box(-43, -75, 85, 22, forest);
      box(-78, -67, 26, 11, lemon);
      B(-92, -52, 184, 30, ivory);
      B(-92, 46, 184, 14, ivory);
      box(49, -46, 34, 18, iceColor);
      B(-82, -46, 32, 6, forest);
      disc(-70, 2, 9, gold);
      iris(0, 5, 0.59, q);
    });
  }

  function customTitle() {
    const chars = Array.from(songTitle);
    if (!chars.length) return;
    at(
      240,
      62,
      min(1, 4 / chars.length) * (1 + 0.04 * u),
      () => {
        for (let j = 0; j < chars.length; j++) {
          let q = clamp(u * 5 - (j / chars.length) * 1.3),
            x = (j - (chars.length - 1) / 2) * 77;
          at(
            x,
            6 * sin(j * 3) - 12 * sin(PI * q),
            0.87 + 0.13 * q,
            () => {
              let s = chars[j];
              for (let [y, d, c, w] of [
                [8, ink, ink, 11],
                [6, tomato, ivory, 6],
                [4, tomato, ink, 5],
                [0, grad(-34, 71, white, '#ffed9d', lemon), ink, 4],
              ])
                txt(s, 0, y, 74, d, c, 'Microsoft YaHei', w);
            },
            -0.09 + (j * 0.18) / chars.length,
          );
        }
        let edge = chars.length * 38.5 + 17;
        spark(-edge + u * edge * 2, 37 - u * 28, 6);
        daisy(-edge, -25, 1.37, white, u);
        heart(edge, 21, 1.48 + beat * 0.35);
      },
      -0.042,
    );
  }
  function marks(x, y, w, h, c = white) {
    for (let i of [-1, 1])
      for (let j of [-1, 1])
        L(c, 3, x + i * (w - 14), y + j * h, x + i * w, y + j * h, x + i * w, y + j * (h - 14));
  }
  function streetSide(x) {
    at(x, 0, 1, () => {
      B(-4, 16, 9, 208, dark);
      box(-30, 32, 60, 36, lemon);
      txt('←', 0, 47, 31, ink, null);
      B(-8, 211, 17, 17, ink);
      pot(19, 221, 1.29);
    });
  }
  function retro(x, y, k) {
    at(x, y, k, () => {
      box(-49, -41, 98, 86, sea);
      box(-45, -37, 90, 70, gold);
      for (let i = 0; i < 2; i++) {
        disc(i * 47 - 24, -5, 20, dark);
        disc(i * 47 - 24, -5, 13, sea);
        disc(i * 47 - 24, -5, 7, tomato);
      }
      box(-33, 14, 66, 12, paper);
      B(-29 + 49 * mod(t * 0.96, 1), 16, 6, 8, tomato);
    });
  }
  function eq(c = lemon, v = 0) {
    for (let i = 0; i < 37; i++) {
      let h = (air * 50 + 12 + beat * 12) * (1 + 0.5 * sin(t * 6 + i * 0.4)) * (0.5 + rn(i) + v);
      for (let j = 0; j < h; j += 6) B(i * 13, 217 - j, 10, 4, j < 50 ? c : coral);
    }
  }
  function flash(q) {
    alpha(pow(max(0, 1 - A(q) * 12), 1.5), () => B(0, 0, 480, 270, ivory));
  }
  function board() {
    box(89, 6, 302, 255, paper, forest, 5);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < j + 2; i++) {
        let k = 2.2 - 0.32 * j;
        at(
          240 + (i - (j + 1) / 2) * (109 - j * 14),
          40 + j * 43,
          k,
          () => {
            if (j === 3 && i === 3) {
              heart(0, 0, 1.27);
              return;
            }
            B(-6, -8, 3, 17, ink);
            for (let m of [-7, 0, 7]) B(-5, m - 1, 12, 3, ink);
          },
          ((F(rn(i + 10 * j) * 4) + F(u * 2)) * PI) / 2,
        );
      }
  }
  function magnify(x, y, r) {
    let orig = surface(480, 270);
    orig.drawImage(g.canvas, 0, 0);
    L(ink, 23, x + r * 0.62, y + r * 0.68, x + 116, y + 114);
    L('#b7432d', 16, x + r * 0.62, y + r * 0.68, x + 116, y + 114);
    disc(x, y, r + 6, lemon, ink, 4);
    disc(x, y, r, white, forest, 3);
    g.save();
    g.beginPath();
    g.arc(x, y, r - 3, 0, tau);
    g.clip();
    g.drawImage(orig.canvas, x - r / 2, y - r / 2, r, r, x - r, y - r, r * 2, r * 2);
    P('#ffffff64', x - r, y + 13, x - 21, y - r, x - 8, y - r, x - r, y + 35);
    g.restore();
  }
  function marquee(x, y, w, h) {
    box(x, y, w, h, tomato);
    box(x + 7, y + 7, w - 14, h - 14, forest);
    for (let j of [4, h - 5])
      for (let i = 5; i < w; i += 11) E(x + i, y + j, 2, 2, (F(t * 8) + i) % 2 ? pale : gold);
    for (let j = 16; j < h - 8; j += 11) for (let i of [4, w - 5]) E(x + i, y + j, 2, 2, white);
  }
  const scene = {
    title() {
      sky(0, 25 * u);
      stores(163 + 39 * u, 241);
      B(0, 218, 480, 54, '#dc8c4b');
      strand(0, 10 * u);
      camera(242, 169, 0.89 + 0.067 * u, 0.67 + 0.25 * beat);
      cast('boy.wink', 119, 223, 117);
      cast('girl.wave', 360, 222, 113);
      leaves(3, 47, 1.1);
      leaves(475, 35, 1.23);
      pot(38, 234, 1.47);
      pot(442, 227, 1.35);
      customTitle();
      dust(39);
    },
    snap() {
      pop(tomato, '#ff9853');
      camera(240, 125, 1.61 + u * 1.49, 1 - ease(1.67 * u));
      flash(u - 0.77);
    },
    future() {
      wood();
      film(71, 129, 1, 'pair.blush', 0.83, 0, -0.19);
      film(413, 136, 1, 'pair.selfie', 0.75, 0, 0.18);
      film(240, 132 - 14 * u, 1.17 + 0.09 * u, 'pair.blush', 0.95, 1, -0.12 + 0.15 * u);
      tape(204, 31);
      dust();
    },
    street() {
      street(97 * u);
      B(0, 157, 480, 113, '#45595a');
      for (let j = 0; j < 9; j++) P('#f5dda3', 52 * j, 168, 32 + 52 * j, 168, 60 * j + 23, 270, 60 * j - 21, 270);
      cast('girl.walk', 365 - 54 * u, 160, 72, mod(u * 2, 1), 0, true);
      cast('boy.scout', 86, 266, 155);
      streetSide(461 - u * 28);
      leaves(16, 0, 0.92);
      petal(15, 0.9);
    },
    hello() {
      street(34 + u * 8);
      pot(105, 226, 1.55);
      cast('girl.wave', 239, 258, 234 + 15 * u);
      leaves(388, 4, 0.94);
      petal(23);
      streak(360, 73);
    },
    look() {
      pop(forest, '#69bc8c');
      cast('boy.wink', 202 + 21 * u, 323, 292);
      heart(356, 118 - 31 * u, 2 + beat);
      spark(109, 94, 6);
      streak(340, 66);
    },
    mirror() {
      room(16 * u);
      at(227, 113, 1 + 0.08 * u, () => {
        E(0, 0, 114, 111, ink);
        E(0, 0, 111, 108, gold);
        E(0, 0, 106, 103, sea);
        g.save();
        g.beginPath();
        g.ellipse(0, 0, 102, 99, 0, 0, tau);
        g.clip();
        B(-104, -102, 208, 210, grad(-102, 205, '#52ae9f', pale));
        cast('girl.shy', -8, 151, 232, u, 0, true);
        P('#fff9e451', -154 + 130 * u, 108, -36 + 130 * u, -110, -12 + 130 * u, -110, -130 + 130 * u, 108);
        g.restore();
        for (let i = 0; i < 20; i++) E(109 * cos((i * PI) / 10), 105 * sin((i * PI) / 10), 3, 3, paper);
      });
      B(0, 215, 480, 55, '#82402d');
      pot(70, 223, 1.5);
      for (let i = 0; i < 4; i++) {
        box(352 + i * 28, 173 + i * 6, 25, 48 - i * 6, [pink, gold, sea, coral][i]);
        box(358 + i * 28, 163 + i * 6, 13, 11, ink);
      }
    },
    phone() {
      pop('#ff7a54', '#f5be56');
      at(
        238,
        141,
        1 + 0.11 * u,
        () => {
          box(-104, -132, 208, 280, forest);
          box(-97, -125, 194, 273, '#a4d4bb');
          cast('girl.shy', 5, 105, 190);
          marks(1, -22, 73 - 25 * u, 59 - 22 * u, u > 0.62 ? lemon : white);
          B(-24, -125, 48, 8, ink);
          disc(0, 74, 19, ivory);
          E(-76, -107, 5, 5, tomato);
        },
        -0.11 + 0.09 * u,
      );
      flash(u - 0.82);
    },
    lens() {
      B(0, 0, 480, 270, grad(0, 270, '#ffa48b', '#b53543'));
      zoom(0.35, () => {
        box(112, -12, 275, 256, coral);
        iris(199, 76, 0.86, 1 - u * 0.8);
        iris(303, 150, 0.79, u);
        disc(317, 40, 24, paper);
        disc(160, 186, 14, forest);
        glow(317, 40, 88, '#ffe89a', beat);
      });
      dust();
    },
    talk() {
      room(7 + u * 7);
      retro(383, 165, 1.23);
      cast('boy.sing', 163 + 20 * u, 259, 241);
      score(251, 139);
      B(0, 214, 480, 56, forest);
      for (let i = 0; i < 17; i++) B(0 + i * 29, 219, 14, 3, lemon);
    },
    question() {
      pop();
      at(
        280,
        128,
        0.86 + 0.09 * u,
        () => {
          g.translate(-240, -120);
          board();
        },
        0.05,
      );
      cast('boy.scout', 100, 263, 166);
      txt('?', 409, 69 - 13 * u, 81, lemon, ink, 'Consolas', 5);
    },
    glasses() {
      pop('#ac4836', gold);
      board();
      at(
        231,
        122,
        1.09 + 0.15 * u,
        () => {
          L(ink, 12, -48, 0, 48, 0);
          for (let i of [-1, 1]) {
            L(ink, 9, 132 * i, -5, 198 * i, -68);
            disc(i * 75, 0, 67, '#dffff3', ink, 9);
            heart(i * 75, 0, 3.2 + beat);
            L(white, 6, i * 75 - 43, -23, i * 75 - 26, -43);
          }
        },
        -0.07,
      );
    },
    spot() {
      B(0, 0, 480, 270, sea);
      dots();
      for (let l = 0; l < 4; l++)
        for (let j = 0; j < 9; j++) {
          let x = 43 + 49 * j,
            y = 37 + l * 51;
          if (l === 2 && j === 5) heart(x, y, 1.44);
          else daisy(x, y, 1.32, l % 2 ? paper : lemon, t * 0.38);
        }
      magnify(103 + 185 * ease(u * 1.32), 70 + 69 * ease(u * 1.32), 61);
      if (u > 0.62) streak(325, 75);
    },
    clock() {
      pop('#ffc567', '#fe6a42');
      for (let i = 0; i < 12; i++)
        daisy(240 + 125 * cos(i * 0.524 + t), 118 + 97 * sin(i * 0.524 + t), 1.8, white, t);
      timepiece(240, 120, 1.49 + 0.13 * u, 8 * u);
    },
    grey() {
      room(28 * u);
      cast('girl.shy', 229, 322, 310, u, u < 0.33 ? 0 : u < 0.7 ? 0.42 : 0.88);
      timepiece(402, 76, 0.71, 12 * u);
      spark(258, 76, 7 + beat * 4);
      dust(37);
    },
    worry() {
      pop('#487586', dark);
      cast('girl.alone', 115, 226, 162);
      for (let j = 0; j < 3; j++) E(179 + 17 * j, 116 - 11 * j, 4 + j * 2, 4 + j * 2, paper);
      E(327, 94, 109, 78, paper);
      cast('boy.run', 297 + 72 * u, 154, 114, mod(u * 2, 1));
      txt('?', 278, 79, 45, tomato, null);
    },
    chase() {
      pop('#387283', '#1c4d53');
      marquee(16, 4, 448, 248);
      for (let i = 0; i < 16; i++) heart(43 + 26 * i, 202 + sin(i) * 7, 1.42, i % 2 ? red : gold);
      let x = 171 + 129 * ease(u),
        y = 28 + 45 * sin(u * PI);
      cast('boy.spark', x, y + 104, 102);
      B(x - 4, 15, 8, y - 14, lemon);
      disc(x, y, 10, tomato);
      for (let j of [-1, 1]) {
        L(ink, 9, x, y, x + 33 * j, y + 16, x + 25 * j, y + 38);
        L(paper, 5, x, y, x + 33 * j, y + 16, x + 25 * j, y + 38);
      }
      cast('girl.reach', 393, 218, 120);
      dust(38);
    },
    back() {
      room(24 * u);
      cast('pair.blush', 239, 273 - 26 * sin(u * PI), 240, clamp(u * 1.52));
      heart(239, 130 - u * 65, 1.28);
      petal(18);
    },
    wallet() {
      wood();
      zoom(0.12, () => {
        at(
          240,
          117,
          1,
          () => {
            box(-160, -95, 320, 190, '#713629');
            box(-154, -88, 135, 176, '#a75532');
            for (let j = 0; j < 3; j++) {
              box(-147, -68 + 40 * j, 119, 80, [sea, lemon, red][j]);
              B(-144, -54 + 40 * j, 111, 10, ink);
            }
            film(69, 53 - 62 * u, 0.88, 'pair.selfie', 1, 0, 0.054);
            B(-153, 45, 306, 45, '#914127');
            for (let i = 0; i < 33; i++) B(-148 + i * 9, 53, 6, 1, paper);
          },
          -0.09,
        );
        daisy(416, 184, 3.3, white, t);
      });
    },
    first() {
      field(68 * u, 1);
      tree(114 - 85 * u, 203, 1.48);
      tree(384 + 45 * u, 214, 1.32);
      shade(241, 215, 92);
      cast('boy.give', 156 + 39 * u, 216, 106);
      cast('girl.wave', 331 - 46 * u, 215, 99);
      sunray(305, 89);
      petal(47, 1.4, 98);
    },
    rose() {
      field(11 * u, 1);
      zoom(0.13, () => {
        cast('pair.bouquet', 241, 231, 205);
        for (let j of [-1, 1]) {
          pot(242 + 166 * j, 249, 1.93);
          leaves(239 + 236 * j, 31, 1.39);
        }
      });
      petal(30, 1.07, 81);
      glow(238, 129, 43, '#ffad4e', 0.35 * beat);
    },
    sparkle() {
      pop('#b7243d', '#ff9d52');
      for (let j = 0; j < 16; j++)
        daisy(
          238 + 164 * cos(j * 0.393 + t * 0.52),
          124 + 97 * sin(j * 0.393 + t * 0.52),
          1.22,
          j % 2 ? lemon : white,
          t,
        );
      cast('girl.jump', 245, 241, 193 + 14 * u);
      heart(129, 73, 1.82);
      spark(361, 74, 6);
    },
    shop() {
      street(184 + 107 * u);
      cast('pair.rush', 158 + 105 * u, 229, 141, mod(u * 2, 1));
      for (let i = 0; i < 3; i++) {
        let x = 392 + i * 68 - u * 144;
        box(x, 192, 64, 33, '#9f5534');
        for (let j = 0; j < 7; j++) disc(x + 9 + j * 8, 190 - 6 * sin(j * 0.6), 8, i % 2 ? lemon : tomato);
        B(x, 201, 64, 4, gold);
      }
    },
    noodles() {
      zoom(
        0.122,
        () => {
          room(0, true);
          const q = ease(u),
            X = 117 + 9 * q;
          cast('boy.spark', X, 225 + 5 * q, 185, u);
          cast('girl.shy', 480 - X, 228 + 4 * q, 180, clamp(u * 1.32));
          B(0, 181, 480, 89, '#944732');
          B(0, 187, 480, 4, coral);
          for (let i of [-1, 1])
            at(240 + 99 * i, 204, 1, () => {
              E(0, 2, 55, 8, '#622934');
              O(paper, -48, -24, 48, -24, 22, 8, -24, 8);
              E(0, -24, 48, 11, ink);
              E(0, -24, 45, 9, gold);
              for (let j = 0; j < 7; j++) {
                let p = [];
                for (let l = 0; l < 22; l++)
                  p.push(j * 4 - 31 + 3 * sin(l + t * 6) + l * 0.94, -24 + 4 * sin(l * 0.34));
                L(pale, 1, ...p);
              }
              E(21, -24, 13, 7, white);
              E(23, -24, 6, 5, lemon);
              L(forest, 4, -29, -13, 30, -13);
              for (let j = 0; j < 2; j++) L('#d48641', 3, 4 * i, -25 - j * 4, 57 * i, -34 - 5 * j);
              for (let j = 0; j < 17; j++) {
                let a = mod(t * 0.99 + j * 0.062, 1);
                alpha(0.77 * arc(a), () =>
                  E(
                    -i * (22 + 75 * a) + 3 * sin(8 * a + t * 7),
                    -34 - 71 * a + 4 * cos(6 * a + t * 5),
                    2 + 4 * a,
                    3 + 5 * a,
                    white,
                  ),
                );
              }
            });
          pot(240, 205, 0.62);
          let p = ease((u - 0.21) * 2.3);
          if (p > 0.01) {
            heart(240, 110 - 42 * p, 1.68 * p);
            spark(262, 120 - 60 * p, 4 * p);
            glow(240, 110 - 42 * p, 39, '#ff632b', 0.41);
          }
        },
        238,
        129,
      );
    },
  };

  function spool(x, y, s) {
    at(
      x,
      y,
      s,
      () => {
        disc(0, 0, 71, '#b0bdab', ink, 4);
        disc(0, 0, 63, '#647072');
        for (let i = 0; i < 6; i++)
          at(
            0,
            0,
            1,
            () => {
              disc(40, 0, 16, ink, ivory);
              E(39, -1, 12, 12, ink);
            },
            (i * PI) / 3 + t * 3.6,
          );
        disc(0, 0, 15, lemon);
        L(ink, 3, -6, 0, 6, 0);
      },
      u,
    );
  }
  function curtains() {
    for (let j of [-1, 1])
      at(
        240 + j * 244,
        0,
        -j,
        () => {
          for (let i = 0; i < 9; i++) {
            let w = 68 - 6 * i;
            P(i % 2 ? '#b72038' : '#6e182c', 0, 0, w * 1.35, 0, w * 0.5, 152, w, 270, 0, 270);
          }
          B(0, 142, 41, 13, gold);
          L(lemon, 3, 41, 145, 48, 172);
          E(48, 176, 4, 7, gold);
        },
        0,
        1,
      );
  }
  function lanterns(x, y, k) {
    at(x, y, k, () => {
      E(0, 0, 15, 20, tomato);
      E(-4, -1, 9, 17, coral);
      E(-5, -3, 4, 12, pale);
      B(-9, -20, 18, 4, gold);
      B(-9, 17, 18, 4, gold);
      B(-1, 20, 2, 8, red);
      glow(0, 0, 51, '#ff8a22', 0.58);
    });
  }
  function rain(n, v) {
    for (let j = 0; j < n; j++) {
      let x = mod(rn(j) * 523 - t * 126, 523) - 12,
        y = mod(rn(j + 12) * 310 + t * v, 310) - 24;
      L('#beecfca6', 1, x, y, x - 5, y + 12 + rn(j) * 9);
    }
  }
  function cloud(x, y, k) {
    at(x, y, k, () => {
      for (let j = 0; j < 9; j++) {
        let h = 12 + rn(j + 61) * 29;
        E(j * 18, -6, 21, h, '#ff935f');
        E(j * 18, -11, 20, h, ivory);
        E(j * 18, -5, 19, h - 5, '#ffd88e');
      }
      B(-19, -7, 184, 23, '#ffd88e');
      B(2, 15, 82, 4, paper);
    });
  }
  function lake(x, y) {
    B(0, y, 480, 270 - y, grad(y, 270 - y, '#ffbb69', '#da6451', '#503347'));
    for (let j = 0; j < 248; j++) {
      let X = rn(j) * 511 - 24 + 5 * sin(t * 2 + j),
        Y = rn(j + 14) * (270 - y) + y;
      B(X, Y, 4 + rn(j + 123) * 23, j % 6 ? 1 : 2, A(X - x) < 28 + 0.42 * (Y - y) ? pale : '#ffa95196');
    }
  }
  function outpost(y, v) {
    B(0, y, 480, 270 - y, '#9b5337');
    for (let j = 0; j < 5; j++) B(0, y + j * 19, 480, 2, '#6f352e');
    for (let j = 0; j < 14; j++) {
      let x = mod(j * 42 - v, 588) - 39;
      box(x, y - 39, 9, 39, '#974737');
      B(x, y - 38, 8, 2, gold);
    }
    box(-10, y - 33, 500, 9, '#bc6b45');
    B(0, y - 32, 480, 2, pale);
  }
  function key(x, y, s, q) {
    at(
      x,
      y,
      s,
      () => {
        O('#ffc453', -5, -4, 5, -4, 5, 42, 14, 42, 14, 50, 4, 50, 4, 55, -5, 55);
        B(-2, 11, 2, 40, ivory);
        disc(0, 0, 17, lemon);
        disc(0, -5, 6, sea);
        B(-10, 5, 6, 3, white);
      },
      q,
    );
  }
  function blossom(x, y, k, co = lemon) {
    at(
      x,
      y,
      k,
      () => {
        for (let j = 0; j < 10; j++)
          at(
            0,
            0,
            1,
            () => {
              E(0, 19, 8, 17, '#da6229');
              E(0, 17, 7, 17, co);
              B(-2, 23, 3, 8, white);
            },
            (j * PI) / 5,
          );
        disc(0, 0, 15, '#612a22');
        for (let j = 0; j < 24; j++) E(11 * sin(j) * rn(j), 11 * cos(j) * rn(j), 1, 1, '#bf6730');
      },
      sin(t * 2) * 0.19,
    );
  }
  function sprout(x, y, k, q) {
    at(x, y, k, () => {
      let h = ease(q * 1.72) * 93;
      L(dark, 7, 0, 0, 3, -h / 2, 0, -h);
      L('#73ad42', 4, 0, 0, 3, -h / 2, 0, -h);
      for (let j of [-1, 1])
        at(
          2,
          -h * 0.38 + j * 7,
          1,
          () => {
            E(j * 10, -1, q * 19, q * 7, forest);
            E(j * 10, -3, q * 16, q * 5, '#7aad39');
          },
          -j * 0.56,
        );
      if (q > 0.24) blossom(0, -h, ease((q - 0.24) / 0.56) * (0.98 + 0.08 * beat));
    });
  }
  function fireflies(v, n = 53) {
    for (let i = 0; i < n; i++) {
      let x = mod(rn(i) * 520 - t * v, 520) - 20,
        y = mod(rn(i + 2) * 303 - t * 20 + 5 * sin(t * 3 + i), 303) - 10;
      alpha(0.36 + 0.34 * (1 + sin(i + t * 4)), () => {
        glow(x, y, 10, '#ff9928', 0.6);
        E(x, y, 1, 1, lemon);
      });
    }
  }
  Object.assign(scene, {
    book() {
      wood();
      zoom(0.09, () => {
        box(53, 8, 374, 218, '#743926');
        for (let j = 0; j < 2; j++) box(63 + j * 179, 15, 177, 199, paper);
        film(149, 104, 0.91, 'pair.five', 0.34, 0, -0.08);
        film(323, 111, 0.95, 'pair.umbrella', 0.96, 0, 0.06);
        at(
          240,
          0,
          cos(u * PI),
          () => {
            B(0, 14, 174, 198, '#f8da93');
            for (let l = 0; l < 16; l++) B(14, 32 + l * 10, 122 + rn(l) * 24, 2, '#cd8054');
            heart(82, 85, 3);
          },
          0,
          1,
        );
        daisy(414, 190, 2, white, u);
        tape(98, 31);
      });
    },
    reel() {
      B(0, 0, 480, 270, grad(0, 270, '#cc4c38', gold));
      at(
        235,
        119,
        1,
        () => {
          B(-325, -90, 650, 180, ink);
          for (let j = 0; j < 50; j++)
            for (let l of [-83, 75]) B(-320 + j * 16 - mod(436 * u, 16), l, 10, 8, paper);
          for (let j = 0; j < 7; j++) {
            let x = j * 151 - 274 - 436 * u;
            B(x - 72, -69, 145, 137, [coral, sea, lemon][j % 3]);
            cast(
              ['pair.bouquet', 'girl.wave', 'pair.rush', 'boy.wink', 'pair.hands', 'pair.selfie', 'pair.cuddle'][
                j
              ],
              x,
              59,
              116,
              mod(u + j * 0.3, 1),
            );
          }
        },
        -0.11,
      );
      spool(19, 29, 0.72);
      spool(463, 220, 0.79);
      dust();
    },
    cinema() {
      B(0, 0, 480, 270, '#551632');
      marquee(61, 9, 358, 181);
      box(80, 23, 320, 154, creamColor);
      cast('pair.blush', 240, 170, 138);
      P('#ffefae47', 91, 267, 82, 24, 393, 24, 389, 267);
      dust(58);
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 11; k++) {
          let x = k * 48 - 8 + 23 * (j % 2),
            y = j * 23 + 196 + u * 7;
          E(x, y + 13, 25, 17, ink);
          E(x, y + 13, 22, 14, '#a02130');
          B(x - 22, y + 10, 44, 15, '#9c3037');
        }
      curtains();
    },
    seats() {
      B(0, 0, 480, 270, '#391635');
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 5; i++) {
          let X = 110 * i + 37,
            Y = j * 95 + 65;
          E(X, Y, 52, 35, '#702134');
          box(X - 53, Y - 6, 107, 92, '#a72431');
        }
      cast('pair.blush', 240, 287, 241);
      at(242, 211 + 4 * sin(t * 7), 0.66, () => {
        O(paper, -38, -47, 38, -47, 28, 11, -28, 11);
        for (let j = -2; j <= 2; j++) B(j * 13 - 3, -46, 7, 54, red);
        for (let i = 0; i < 39; i++)
          E(rn(i) * 70 - 35, -51 - rn(i + 48) * 17 - 3 * sin(t * 9 + i), 6, 6, i % 2 ? lemon : pale);
      });
      glow(247, 0, 347, '#fedfa9', 0.17 + beat * 0.19);
      dust(39);
    },
    focus() {
      field(41 * u, 1);
      cast('girl.wave', 245, 295, 273);
      marks(238, 113, 158 - 53 * u, 87);
      disc(43, 30, 7, tomato);
      txt('REC', 78, 31, 16, white, ink, 'Consolas');
      B(382, 26, 63, 12, ink);
      B(385, 29, 54, 6, mint);
      flash(u - 0.84);
    },
    selfie() {
      sky(1, 13 * u, 94, 80, 56);
      city(55 * u, 234);
      outpost(220, 38 * u);
      cast('pair.selfie', 233, 222, 193);
      leaves(463, 51, 1.12);
      petal(27);
      flash(u - 0.79);
    },
    maze() {
      B(0, 0, 480, 270, forest);
      dots();
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 8; i++) {
          let x = 23 + i * 56,
            y = 8 + 44 * j;
          B(x, y, 51, 39, '#266a61');
          if (j !== 2 && (j * 7 + i) % 3) box(x + 4, y + 4, 43, 32, '#599d75');
          else if (j !== 2) daisy(x + 23, y + 19, 0.85);
        }
      for (let j = 0; j < 8; j++) if (j > u * 5 + 0.3) heart(45 + 56 * j, 114, 0.74 + beat * 0.23);
      timepiece(50 + 194 * u, 110, 0.61, u * 12);
      cast('pair.rush', 126 + 254 * u, 146, 65, mod(2 * u, 1));
      spark(434, 118, 7);
    },
    break() {
      pop('#cb4037', '#fdb551');
      timepiece(240, 107, 1.4, u * 13);
      for (let i of [-1, 1])
        for (let j = 0; j < 6; j++)
          at(
            241 + i * (24 + 40 * j + 235 * ease((u - 0.34) * 1.6)),
            123 - arc(u) * j * 3,
            1,
            () => {
              E(0, 0, 31, 17, ink);
              E(0, 0, 28, 14, lemon);
              E(0, 0, 19, 8, ink);
              B(-16, -12, 16, 3, pale);
            },
            i * 0.12 + i * j * u * 0.2,
          );
      if (u > 0.35) {
        heart(239, 114, 1 + 2 * ease((u - 0.35) * 2));
        burst(239, 117, (u - 0.35) * 1.52);
      }
    },
    promise() {
      sky(2, 39 * u, 321, 78, 56);
      city(48 * u, 226, true);
      strand(8);
      cast('pair.pinky', 240, 269, 232 + 14 * u);
      fireflies(32);
    },
    fingers() {
      sky(2, 57 * u, 389, 53, 31);
      hill(88 * u, 208, dark);
      let X = 93 + 286 * u,
        Y = 128 - 47 * sin(u * PI);
      for (let j = 0; j < 109; j++) {
        let v = u - j * 0.009;
        if (v < 0) continue;
        let x = 93 + 286 * v,
          y = 128 - 47 * sin(v * PI);
        E(x, y, 2, 2, lemon);
        if (j % 3 === 0) spark(x + rn(j + 6) * 32 - 16, y + rn(j) * 51 - 26, 2, paper);
      }
      at(
        X,
        Y,
        1,
        () => {
          O(
            '#ffcea2',
            -31,
            179,
            -27,
            104,
            -58,
            77,
            -57,
            63,
            -48,
            59,
            -20,
            78,
            -15,
            66,
            -10,
            9,
            -7,
            2,
            2,
            1,
            7,
            7,
            10,
            52,
            21,
            52,
            26,
            58,
            37,
            58,
            42,
            66,
            52,
            69,
            54,
            96,
            40,
            125,
            42,
            174,
          );
          L('#b96c55', 3, 10, 56, 9, 74);
          L('#b96c55', 3, 26, 60, 24, 78);
          O(sea, -36, 128, 48, 122, 57, 233, -33, 245);
          B(-31, 134, 77, 9, gold);
        },
        0.21,
      );
      glow(X, Y, 49, '#ffc43d', 0.67);
      spark(X, Y, 9);
      dust(75);
    },
    sand() {
      sky(2, 0, 163, 113, 72);
      dust(123);
      at(240, 119, 1.03 + 0.14 * u, () => {
        O('#8ceacc80', -60, -86, 60, -86, 44, -41, 5, 0, 44, 43, 60, 89, -60, 89, -44, 43, -5, 0, -44, -41);
        let w = 48 - 44 * u;
        P(gold, -w, -w, w, -w, 0, 2);
        P(lemon, -53, 84, 0, 73 - 47 * u, 53, 84);
        B(-1, 0, 3, 78 - 47 * u, gold);
        for (let j of [-94, 85]) box(-76, j, 152, 14, '#b45839');
        for (let l of [-1, 1]) {
          box(68 * l - 5, -85, 11, 171, lemon);
          L(white, 2, 46 * l, -72, 35 * l, -43, 8 * l, -11);
        }
        for (let j = 0; j < 9; j++) spark(rn(j) * 8 - 4, mod(j * 14 + u * 178, 67 - 42 * u), 1.32);
      });
      fireflies(42);
    },
    skyboat() {
      sky(1, 120 * u, 314, 90, 70);
      for (let i = 0; i < 6; i++) cloud(mod(i * 176 - u * 86, 930) - 213, 153 + rn(i) * 57, 0.74);
      at(
        144 + 176 * u,
        175 - 37 * u,
        1.01,
        () => {
          cast('pair.stars', 0, 5, 98, u);
          O(white, -110, -33, -18, -11, 107, -40, 71, 20, -67, 20);
          P('#cc5f41', -107, -32, -13, -10, 65, 18, -66, 18);
          P('#edbe71', -104, -30, 4, 16, 104, -38, 58, 17, -69, 17);
          L(ink, 2, -108, -32, 2, 15, 105, -39);
          heart(-34, 2, 1.13);
        },
        -0.072,
      );
      cloud(-54 - 62 * u, 222, 1.59);
      cloud(328 - 137 * u, 258, 1.35);
      dust(49, white, 85);
    },
    wish() {
      sky(2, 50 * u, 386, 74, 53);
      cloud(-35, 243, 3.55);
      cast('boy.give', 134, 219, 159);
      cast('girl.wave', 315, 218, 148);
      let X = 383 - 185 * ease(u * 1.6),
        Y = 21 + 128 * ease(u * 1.6);
      glow(X, Y, 54, '#fff488', 0.65);
      spark(X, Y, 11, lemon);
      if (u > 0.63) heart(215, 119, 1.32);
      dust(111);
    },
    storm() {
      sky(3, 50 * u);
      city(89 * u, 153, true);
      B(0, 188, 480, 86, '#18384d');
      for (let i = 0; i < 93; i++)
        B(rn(i) * 480, rn(i + 71) * 65 + 189, rn(i + 5) * 23, 2, i % 3 ? '#256f81' : '#df9566');
      rain(144, 289);
      cast('pair.umbrella', 261 - 45 * u, 207, 192);
      rain(40, 272);
      leaves(0, 5, 1.51, true);
      leaves(444, 23, 1.03, true);
    },
    tears() {
      sky(3, 26 * u);
      city(36 * u, 208, true);
      rain(93, 224);
      zoom(0.095, () => {
        cast('pair.tissue', 242, 229, 193);
        tree(42, 238, 1.73, true);
        tree(432, 252, 1.9, true);
      });
    },
    calendar() {
      room(4);
      for (let j = 0; j < 5; j++) {
        let q = j === 0 ? 0 : clamp((u - 0.18 * (4 - j)) * 4.1);
        at(
          240 + 267 * q,
          21 - 130 * q,
          1,
          () => {
            box(-114, 0, 228, 202, paper);
            box(-114, 0, 228, 39, tomato);
            txt(shot.month || '日 历', 0, 21, 26, paper, null);
            txt(String((shot.day || 5) - j), 0, 118, 125, j % 2 ? sea : ink, null, 'Consolas');
            for (let i = -3; i < 4; i++) box(i * 29 - 3, -10, 8, 22, lemon);
          },
          q * 0.76,
        );
      }
    },
    sun() {
      sky(1, 46 * u, 238, 168 - 107 * ease(u), 70);
      city(42 * u, 209);
      outpost(224, 87 * u);
      cast('pair.stars', 240, 227, 115);
      sunray(238, 61);
      petal(39);
    },
    home() {
      room(34 * u, true);
      alpha(0.69 * (1 - ease(u * 3)), () => B(0, 0, 480, 270, ink));
      strand(2, 39 * u);
      E(222, 215, 134, 24, '#e3b476');
      cast('pair.five', 226, 210, 144);
      retro(392, 210, 0.73);
      leaves(6, 259, 1.22);
      glow(220, 8, 219, '#ffba54', 0.13 + 0.15 * beat);
    },
    keys() {
      wood();
      at(
        237,
        104,
        1.25,
        () => {
          disc(0, 0, 42, lemon);
          disc(0, 0, 33, sea);
          key(-21, 27, 1.1, 0.59 + 0.38 * sin(u * PI));
          key(21, 27, 1.1, -0.39 - 0.43 * sin(u * PI));
          heart(0, -5, 2.01 + 0.32 * beat);
        },
        0.21 - 0.4 * u,
      );
      film(49, 123, 0.8, 'pair.hands', 0.98, 0, -0.21);
      pot(409, 102, 1.36);
      spark(281, 76, 5);
    },
    seed() {
      sky(2, 0);
      B(0, 145, 480, 125, '#73352d');
      for (let i = 0; i < 115; i++) E(rn(i + 33) * 480, 149 + rn(i) * 122, 5, 2, '#c66736');
      for (let i = 0; i < 54; i++) B(i * 9, 132 + rn(i) * 12, 11, 14, sea);
      let y = 25 + 149 * ease(1.4 * u);
      glow(240, y, 92, '#fd9128', 0.66);
      heart(240, y, 1.6 + beat, lemon);
      if (u > 0.59) burst(240, 164, (u - 0.59) * 2.4);
    },
    flame() {
      sky(2, 13 * u, 343, 75, 33);
      hill(41 * u, 173, forest);
      hill(22 * u, 208, dark);
      for (let i = -4; i <= 4; i++) sprout(239 + i * 59, 210, 0.89 + rn(i) * 0.55, clamp(1.54 * u - A(i) * 0.16));
      fireflies(21, 86);
    },
  });
  const creamColor = '#ffe0a3',
    arc = (q) => sin(PI * q);
  function burst(x, y, p) {
    for (let j = 0; j < 27; j++) {
      let r = 20 + p * (60 + rn(j) * 116),
        a = (j * tau) / 27;
      alpha(1 - p, () => spark(x + r * cos(a), y + r * sin(a), rn(j) * 6, lemon));
    }
  }

  function spotlight(n = 5) {
    for (let j = 0; j < n; j++) {
      let x = j * 100 + 39,
        y = 159 + 63 * sin(t * 4 + j),
        X = x + 114 * sin(t * 3 + j);
      P(j % 2 ? '#ffe17b39' : '#f8edc44a', x - 5, 10, x + 5, 10, X + 66, 226, X - 71, 226);
      E(x, 12, 10, 4, paper);
      glow(x, 12, 38, '#ff9a39', 0.6);
    }
  }
  function soundbox(x, y, s) {
    at(x, y, s, () => {
      box(-32, -112, 64, 112, forest);
      for (let j of [-80, -29]) {
        disc(0, j, 24, gold);
        disc(0, j, 20, ink);
        disc(0, j, 9 + beat * 6, tomato);
      }
    });
  }
  function butter(x, y, k) {
    at(
      x,
      y,
      k,
      () => {
        for (let i of [-1, 1])
          at(
            0,
            0,
            i * (0.35 + 0.65 * A(sin(t * 10))),
            () => {
              O('#ff9d39', 0, 0, 8, -12, 15, -13, 14, -4, 7, 0, 12, 2, 8, 8, 3, 6);
              B(8, -9, 4, 3, paper);
              B(6, 3, 3, 2, white);
            },
            0,
            1,
          );
      },
      sin(t * 4) * 0.35,
    );
  }
  function garland(v) {
    for (let j = 0; j < 24; j++) {
      let X = mod(j * 29 - v, 646) - 37,
        y = 20 + 21 * sin(j * 0.89);
      E(X, y - 20, 31, 25, forest);
      E(X, y - 24, 23, 24, '#307454');
      daisy(X, y, 0.68 + 0.56 * rn(j), j % 2 ? white : gold, j);
    }
  }
  Object.assign(scene, {
    stage() {
      sky(2, u * 55, 236, 62, 48);
      city(44 * u, 204, true);
      eq();
      spotlight();
      B(0, 202, 480, 68, forest);
      B(0, 206, 480, 5, gold);
      soundbox(101 - 19 * u, 207, 1.09);
      soundbox(372 + 19 * u, 207, 1.09);
      cast('boy.sing', 215, 204, 126 + 14 * u);
      score(244, 136);
      strand(11);
      for (let i = 0; i < 13; i++) {
        let x = i * 41 + 4,
          y = 240 + 13 * sin(t * 6 + i);
        L(ink, 5, x, y, x + 9, y - 16);
        L(i % 2 ? lemon : coral, 3, x + 9, y - 16, x + 17, y - 33);
        E(x, y, 17, 20, ink);
      }
    },
    solo() {
      pop('#b22832', '#f09c3c');
      eq(paper, 0.65);
      spotlight(6);
      cast('boy.sing', 176 + 62 * u, 308, 295);
      score(300, 127);
      note(94, 57, 1.4, lemon);
      dust(45);
    },
    give() {
      sky(2, 10 * u, 206, 98, 54);
      city(46 * u, 242, true);
      spotlight();
      cast('boy.give', 149 + 18 * u, 265, 246);
      cast('girl.shy', 354 - 31 * u, 266, 223);
      fireflies(42);
      strand(2, 28 * u);
    },
    dash() {
      field(182 * u, 0);
      garland(260 * u);
      shade(128 + 184 * u, 221, 93);
      cast('pair.rush', 128 + 184 * u, 221, 159, mod(2 * u, 1));
      for (let j = 0; j < 5; j++) sprout(mod(186 * j - 400 * u, 804) - 127, 320, 0.92, 1);
      petal(26, 1.3, 201);
    },
    meadow() {
      field(88 * u, 4);
      tree(64 - 85 * u, 216, 1.64);
      tree(427 + 52 * u, 210, 1.39);
      cast('girl.run', 159 + 76 * u, 211, 112, mod(2 * u, 1));
      butter(235 + 91 * u, 111 - 25 * arc(u), 1.33);
      for (let j = 0; j < 8; j++) sprout(j * 117 - 207 * u, 339, 0.81 + rn(j) * 0.26, 1);
      dust(27);
    },
    portrait() {
      field(26 * u, 4);
      garland(49 * u);
      cast('girl.listen', 233, 338, 313 - 11 * u, u);
      butter(379 - 58 * u, 109 - 34 * u, 0.9);
      score(92, 156, 0.65);
      for (let j = 0; j < 9; j++)
        daisy(17 + j * 63, 236 + rn(j + 2) * 31, 1.7 + rn(j), j % 2 ? white : lemon, t * 0.36 + j);
      petal(18, 0.86, 48);
    },
    dance() {
      sky(1, 50 * u, 237, 91, 81);
      lake(239, 151);
      outpost(223, u * 45);
      strand(7, u * 17);
      for (let i = 0; i < 7; i++)
        lanterns(mod(i * 93 - u * 161, 660) - 37, 53 + 21 * sin(i * 6 + t), 0.41 + rn(i + 18) * 0.39);
      shade(241, 224, 96);
      at(
        220 + 44 * u,
        224 - 9 * arc(u),
        1 + 0.037 * u,
        () => {
          cast('pair.five', 0, 0, 162, clamp(u * 1.28));
        },
        0.063 * sin(t * 6),
      );
      for (let i of [-1, 1]) {
        leaves(239 + 238 * i, 219, 1.19);
        blossom(241 + 204 * i, 214, 0.9);
      }
      sunray(238, 91);
      petal(44, 1.21, 81);
      fireflies(36);
    },
    shout() {
      pop('#218572', '#04414c', 83, 146);
      eq();
      at(
        145,
        111,
        1.22 + 0.18 * u,
        () => {
          O(lemon, -27, 11, -38, 69, -16, 69, -4, 15);
          O(tomato, -61, -20, -30, -22, 37, -55, 37, 55, -30, 22, -61, 20);
          B(-46, -19, 10, 39, pale);
          E(36, 0, 27, 59, ink);
          E(36, 0, 23, 54, paper);
          E(35, 0, 16, 41, '#803128');
          E(29, 0, 9, 18, ink);
        },
        -0.21,
      );
      for (let i = 0; i < 5; i++) {
        let p = mod(u * 1.53 + i * 0.2, 1);
        heart(222 + 278 * p, 102 - 33 * sin(i * 2 + p * 5), 0.7 + 1.62 * p);
      }
      score(244, 89);
    },
    love() {
      sky(2, 43 * u);
      city(57 * u, 190, true);
      eq();
      marquee(51, 36, 378, 147);
      const words = Array.from(shot.display || shot.keyword || songTitle || '♥');
      const step = min(108, 324 / words.length);
      for (let j = 0; j < words.length; j++) {
        let p = clamp(u * 4 - (j * 2.4) / words.length);
        at(
          240 + (j - (words.length - 1) / 2) * step,
          107 - 14 * sin(p * PI),
          (step / 108) * (0.79 + 0.21 * p),
          () => {
            txt(words[j], 0, 6, 88, '#a82734', ink, 'Microsoft YaHei', 7);
            txt(words[j], 0, 0, 88, j === 1 ? pink : lemon, paper, 'Microsoft YaHei', 3);
          },
        );
      }
      for (let j = -1; j <= 1; j++) heart(237 + j * 49, 196, 1.04 + 0.51 * beat);
      burst(83, 71, mod(u, 0.92));
      burst(408, 97, mod(u + 0.29, 1));
      fireflies(63);
    },
    heart() {
      B(0, 0, 480, 270, grad(0, 270, '#fbba59', '#ee543e'));
      P(sea, 0, 0, 275, 0, 201, 270, 0, 270);
      dots();
      L(pale, 5, 275, 0, 201, 270);
      cast('boy.heart', 103 - 7 * u, 303, 288);
      cast('girl.shy', 366 + 6 * u, 290, 273);
      heart(239, 116 - 18 * u, 1.56 + 1.14 * ease(u));
      dust(66);
      spark(243, 140, 6);
    },
    old() {
      wood();
      film(49, 147, 1.08, 'pair.bouquet', 0.85, 0, -0.19);
      film(425, 115, 1.03, 'pair.selfie', 0.9, 0, 0.19);
      at(
        240,
        124,
        1.43 - 0.21 * u,
        () => {
          box(-100, -97, 200, 194, paper);
          B(-92, -89, 184, 169, grad(-85, 163, '#33837c', '#ffdc81'));
          radialClip();
          cast('pair.cuddle', 0, 77, 161, ease(u * 1.48), 1);
          heart(0, 87, 0.88);
        },
        -0.065 + 0.07 * u,
      );
      tape(158, 20);
      daisy(387, 189, 2.98, white, t * 0.16);
      daisy(85, 48, 2.08, lemon, t * 0.22);
      if (u > 0.38) {
        let q = ease((u - 0.38) * 2);
        heart(319, 106 - 41 * q, 0.6 + q);
        spark(339, 63, 4);
      }
      dust(62);
    },
  });
  function radialClip() {
    g.save();
    g.beginPath();
    g.rect(-92, -89, 184, 169);
    g.clip();
    radial(0, 26, '#fff6a12b', 28);
    g.restore();
  }

  function draw(ctx) {
    t = ctx.t;
    u = ctx.u;
    beat = ctx.beat;
    air = ctx.bands[3];
    songTitle = ctx.film.title;
    shot = ctx.s;
    g = stage;
    g.save();
    B(0, 0, 480, 270, ink);
    scene[shot.action]();
    g.restore();
    ctx.g.drawImage(stage.canvas, 0, 0, 960, 540);
  }

  function cover(project) {
    const { action, artist, future, frame: index } = project.cover;
    songTitle = project.title;
    t = 1.1;
    u = 0.85;
    beat = 0.24;
    air = 0.3;
    const portrait = surface(1080, 1440);
    g = portrait;
    g.scale(3, 3);
    at(-326, 0, 1.8, () => field(29, 4));
    strand(4);
    at(180, 85, 0.87, () => {
      g.translate(-240, -62);
      customTitle();
    });
    if (artist) txt(artist, 180, 146, min(17, 274 / Array.from(artist).length), white, forest);
    cast(action, 180, 389, artist ? 222 : 244, 0.92, 0, false, index);
    pot(11, 456, 2.2);
    pot(344, 433, 1.74);
    camera(88, 406, 0.69, 0.82);
    film(271, 392, 0.75, future ? 'pair.cuddle' : 'pair.selfie', 0.96, future ? 1 : 0, 0.16);
    daisy(179, 451, 1.7, paper, 0.25);
    petal(24, 0.86, 72);
    g = stage;
    return portrait.canvas;
  }
  window.Album = { draw, cover };
})();
