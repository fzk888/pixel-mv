// Summer shots share the studio clock, transitions and character renderer.
(() => {
  'use strict';
  const PI = Math.PI,
    C = Math.cos,
    S = Math.sin,
    round = Math.round,
    clip = (v) => Math.max(0, Math.min(v, 1)),
    ease = (v) => 1 - (1 - clip(v)) ** 3;
  window.drawCoast = function (g, s, u, t, boards, custom) {
    const plate = Number(/^summer(\d+)$/.exec(s.bg)?.[1]);
    if (!Number.isInteger(plate) || plate < 0 || plate > 15) throw Error('Unknown coast plate ' + s.bg);
    const A = s.action,
      e = ease(u),
      K = '#394352',
      W = '#fff9e9',
      R = '#c96a5c',
      Y = '#efc477',
      M = '#769a8c',
      D = '#425e61',
      L = '#bbd1d8',
      O = '#9b7868';
    const B = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(round(x), round(y), round(w), round(h));
    };
    const panel = (x, y, w, h, c, b = 4, o = K) => {
      B(x - b, y - b, w + 2 * b, h + 2 * b, o);
      B(x, y, w, h, c);
    };
    function line(x, y, X, Z, w, c) {
      const n = Math.ceil((Math.max(Math.abs(X - x), Math.abs(Z - y)) / w) * 1.45) || 1;
      for (let j = 0; j <= n; j++) B(x + ((X - x) * j) / n - w / 2, y + ((Z - y) * j) / n - w / 2, w, w, c);
    }
    function disk(x, y, r, c, h = r) {
      for (let j = -h; j <= h; j += 3) {
        let a = Math.sqrt(Math.max(0, 1 - (j * j) / (h * h || 1))) * r;
        B(x - a, y + j, 2 * a, 3, c);
      }
    }
    function txt(l, x, y, n, c = K) {
      g.font = 'bold ' + n + 'px "Microsoft YaHei", sans-serif';
      g.fillStyle = c;
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.fillText(l, x, y);
    }
    function local(x, y, r, fn) {
      g.save();
      g.translate(round(x), round(y));
      g.rotate(r);
      fn();
      g.restore();
    }
    function cut(x, y, w, h, fn) {
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      fn();
      g.restore();
    }
    function bg(k, zoom = 1, fx = 0.5, fy = 0.5, x = 0, y = 0, w = 960, h = 540) {
      const a = boards['board' + (k >> 2)],
        dw = a.width / 2,
        dh = a.height / 2;
      let sw = (dw - 18) / zoom,
        sh = (dh - 18) / zoom;
      const ratio = w / h;
      if (sw / sh > ratio) sw = sh * ratio;
      else sh = sw / ratio;
      g.drawImage(
        a,
        (k % 2) * dw + 9 + fx * (dw - 18 - sw),
        (k % 4 > 1 ? dh : 0) + 9 + fy * (dh - 18 - sh),
        sw,
        sh,
        x,
        y,
        w,
        h,
      );
    }
    function person(id, x, y, h, p = u, shade = true) {
      if (shade) disk(x, y - 2, h * (id.startsWith('pair') ? 0.46 : 0.21), '#42344b40', h * 0.035);
      PixelCast.draw(g, id, p, x, y, h, { flip: s.flip });
    }
    function daisy(x, y, r, rot = 0) {
      for (let j = 0; j < 10; j++) {
        let d = (j * PI) / 5 + rot;
        local(x, y, d, () => {
          disk(r * 0.6, 1, r * 0.48, '#bda899', r * 0.21);
          disk(r * 0.6, -1, r * 0.45, W, r * 0.185);
        });
      }
      disk(x, y, 0.325 * r, O);
      disk(x, y - 2, 0.28 * r, Y);
      B(x - r * 0.13, y - r * 0.16, r * 0.13, r * 0.12, W);
    }
    function wind(n, leaf = false) {
      for (let j = 0; j < n; j++) {
        let x = ((j * 241 + t * (102 + (j % 4) * 38)) % 1080) - 60,
          y = ((j * j * 41 + t * 78 + 32 * S(4 * t + j)) % 585) - 18;
        local(x, y, t * 2 + j, () => {
          B(-6, -2, 13, 5, leaf ? '#8b9e74' : '#fff6dfcd');
          B(-3, -4, 8, 3, leaf ? '#b5bf8d' : '#f6dfbdbb');
        });
      }
    }
    function shine(x, y, w, h, count) {
      for (let j = 0; j < count; j++) {
        let b = S(8 * t + j * 17);
        if (b > 0.3) B(x + ((j * 719 + 24 * t) % w), y + ((j * j * 43 + 6) % h), 10 * b, 3, '#fffdf4be');
      }
    }
    function birds(x, y, n) {
      for (let j = 0; j < n; j++) {
        let xx = x - j * 59 + 125 * u,
          yy = y + 15 * S(2 * j + u * 2) + 8 * j;
        for (let d of [-1, 1]) line(xx, yy, xx + 13 * d, yy - 6 - 8 * S(12 * t + j), 3, '#4e6374');
      }
    }
    function rain(n, ground) {
      for (let j = 0; j < n; j++) {
        let x = (j * 167.41 + 2000 - (t * 62) % 999) % 999,
          y = ((j * j * 63 + t * (464 + (j % 5) * 51)) % 579) - 18;
        line(x, y, x - 3, y + 19, 2, '#e1eff8ad');
        if (ground && y > 395) B(x - 5, y, 16, 3, '#ffffffb0');
      }
    }
    function rim(x, y, w, h, c = W) {
      for (let j of [-1, 1])
        for (let k of [-1, 1]) {
          let X = x + (w * j) / 2,
            Z = y + (h * k) / 2;
          line(X, Z, X - 37 * j, Z, 5, c);
          line(X, Z, X, Z - 37 * k, 5, c);
        }
    }
    function photo(x, y, w, r, id, p, k) {
      local(x, y, r, () => {
        let h = w * 0.75;
        B(-w / 2 - 10, -h / 2 - 6, w + 27, h + 60, '#2a223644');
        B(-w / 2 - 14, -h / 2 - 14, w + 28, h + 60, W);
        bg(k, 1, 0.5, 0.5, -w / 2, -h / 2, w, h);
        person(id, 0, h * 0.46, h * 0.9, p, false);
      });
    }
    function fog(y, alpha) {
      g.save();
      for (let l = 0; l < 5; l++) {
        g.globalAlpha = alpha * (0.47 + 0.07 * l);
        for (let j = 0; j < 960; j += 6) {
          let p = j - 118 * t - l * 149,
            h = y + 32 * l + 16 * S(0.013 * p) + 11 * C(0.024 * p) + 4 * S(0.059 * p),
            d = 53 + 21 * C(0.009 * p) + 8 * S(0.043 * p);
          for (let n = 0; n < 6; n++) {
            B(
              j,
              h + (n * d) / 6,
              6,
              d / 6 + 1,
              ['#fff4ef28', '#fff5ef6e', '#fff8efdf', '#f5f1f3ad', '#faf4e99b', '#fdf4ec42'][n],
            );
          }
        }
      }
      g.restore();
    }
    const cam = s.move === 'pull' || s.move === 'left' ? 1 - u : u;
    const pan = s.move === 'left' || s.move === 'right';
    bg(plate, pan ? 1.14 : 1.05 + 0.099 * cam, pan ? 0.26 + 0.44 * cam : s.focus, 0.55);
    if (custom) return custom({ bg, person, daisy, wind, rain, shine });
    if (PixelCast.clips.has(A)) {
      const h = { 远景: 164, 全景: 277, 中景: 374, 近景: 512, 特写: 630 }[s.size];
      const running = A === 'pair.rush';
      person(
        A,
        960 * s.focus + (running ? (s.flip ? -1 : 1) * (u - 0.5) * 230 : 0),
        Math.max(450, 54 + h),
        h,
        u,
        h < 450,
      );
    } else if (A === 'sea') {
      bg(plate, 1.06 + 0.03 * u, 0.35 + 0.46 * u, 0.8);
      shine(200, 293, 700, 43, 66);
      birds(698, 61, 3);
      person('pair.stars', 495, 451, 173, u);
      wind(12);
    } else if (A === 'rules') {
      local(468, 251, -0.12, () => {
        panel(-254, -178, 508, 356, '#fff5d9', 5, O);
        for (let j = 0; j < 3; j++) {
          let y = j * 82 - 85;
          panel(-161, y - 18, 35, 35, W, 4, D);
          B(-88, y - 6, 200 - 25 * j, 10, '#ae9a86');
          if (u * 3 >= j) {
            line(-156, y, -138, y + 12, 7, M);
            line(-138, y + 12, -111, y - 27, 7, M);
          }
        }
        B(-89, -194, 179, 34, '#b1c3a4e6');
        line(-188, 119, -189 + 377 * e, -127 * e + 83 * (1 - e), 8, R);
        daisy(233, 49, 66, 0.4 * u);
      });
    } else if (A === 'outside') {
      B(0, 0, 960, 540, '#f4edd8b0');
      panel(270, 61, 400, 348, W, 7, D);
      bg(2, 1, 0.55, 0.5, 283, 74, 374, 322);
      person('girl.wave', 542 + 113 * e, 432, 363, 0.19 + 0.63 * u, false);
      wind(9);
    } else if (A === 'notice' || A === 'blush') {
      person(
        A === 'notice' ? 'boy.shy' : 'girl.shy',
        A === 'notice' ? 365 + 54 * u : 576 - 47 * u,
        622,
        563 + 35 * u,
        u,
        false,
      );
      wind(8, A === 'notice');
    } else if (A === 'wave') {
      person('girl.wave', 674 - 44 * u, 455, 314, u);
      wind(17, true);
    } else if (A === 'dune') {
      for (let j = 0; j < 15; j++) disk(62 + j * 28 - 96 * u, 456 - j * 7 + (j % 2) * 10, 10, '#9b665279', 4);
      person('boy.shy', 489 - 96 * u, 360, 162, u * 0.49);
      for (let j = 0; j < 76; j++)
        B((j * 131 + 559 * u) % 970, 300 + ((j * j * 11) % 234), 4 + (j % 17), 3, '#fff1ccb0');
    } else if (A === 'shower') {
      rain(120, true);
      shine(278, 309, 454, 46, 36);
      for (let j = 0; j < 13; j++) {
        let x = 24 + j * 74,
          y = 434 + 28 * S(j);
        let h = 22 + e * (75 + 21 * C(j));
        line(x, y + 40, x + 15, y + 40 - h, 4, D);
        daisy(x + 15, y + 40 - h, (9 + 9 * S(j) ** 2) * e + 5, 0.4 * u + j);
      }
    } else if (A === 'ripples') {
      daisy(471 + 16 * u, 84 + 183 * ease(u * 1.55), 28, u * 2);
      rain(48, true);
      for (let j = 0; j < 7; j++) {
        let p = (u * 1.45 + 0.23 * j) % 1;
        g.strokeStyle = '#fbf4d3ae';
        g.lineWidth = 3;
        g.beginPath();
        g.ellipse([483, 228, 680][j % 3], 274 + 68 * (j % 3), p * 170, p * 48, 0, 0, PI * 2);
        g.stroke();
      }
    } else if (A === 'ticket') {
      for (let z = 0; z < 2; z++)
        local(395 + z * 157, 186 + z * 109 + 30 * (1 - e), -0.25 + 0.34 * z, () => {
          panel(-220, -90, 440, 180, z ? '#fcecd6' : '#9fbfc2', 5, O);
          B(-213, -83, 426, 25, z ? R : D);
          txt('夏 日  ·  片 道', -58, -13, 32);
          txt('07 / 21     12 : 30', -60, 45, 22);
          for (let j = 0; j < 12; j++) B(99, j * 14 - 75, 4, 7, O);
          for (let j = 0; j < 16; j++) B(126 + j * 5, -44, 2 + (j % 3), 88, K);
        });
    } else if (A === 'train') {
      for (let j = 0; j < 3; j++)
        local(697 - 1270 * u + 843 * j, 142, 0, () => {
          panel(0, 0, 823, 342, '#b1c0aa', 7);
          B(0, 189, 824, 63, '#66877d');
          B(0, 260, 824, 9, W);
          for (let m = 0; m < 5; m++) {
            let x = 26 + m * 160;
            panel(x, 37, 126, 122, '#748f9d', 8, W);
            B(x + 4, 41, 117, 37, '#a6bdc5');
            line(x + 25, 145, x + 95, 56, 11, '#bccecd');
            B(x - 5, 95, 139, 6, D);
          }
          B(0, 309, 824, 20, '#788e86');
        });
    } else if (A === 'clock') {
      bg(plate, 2.4, 0.75, 0.12);
      B(0, 0, 960, 540, '#50617477');
      line(484, -20, 484, 130, 26, K);
      for (let [r, c] of [
        [203, K],
        [188, '#b78962'],
        [177, W],
      ])
        disk(483, 237, r, c);
      for (let j = 0; j < 60; j++) {
        let v = (PI * j) / 30;
        line(483 + 155 * S(v), 237 + 155 * C(v), 483 + 163 * S(v), 237 + 163 * C(v), 3, O);
      }
      for (let j = 0; j < 12; j++) {
        let v = (PI * j) / 6;
        line(483 + 132 * S(v), 237 + 132 * C(v), 483 + 163 * S(v), 237 + 163 * C(v), 7, K);
      }
      for (let [v, r, c] of [
        [0.45 + u * 0.6, 92, K],
        [1.7 + u * 5.2, 147, R],
      ])
        line(483, 237, 483 + r * S(v), 237 - r * C(v), 10, c);
      disk(483, 237, 13, O);
    } else if (A === 'meet') {
      person('boy.shy', 197 + 89 * u, 437, 312, Math.min(0.6, u));
      person('girl.wave', 735 - 67 * u, 427, 273, u);
      wind(15, true);
    } else if (A === 'daisy') {
      person('pair.bouquet', 483 + 19 * u, 453, 368 + 32 * u, u);
      wind(16);
      daisy(89, 475 - 20 * u, 66, 0.2 * u);
      daisy(878, 422 + 9 * u, 54, 0.6 * u);
    } else if (A === 'soda') {
      for (let j of [-1, 1])
        local(480 + j * (243 - 130 * e), 234, -j * 0.16 * e, () => {
          line(-38, 60, 67, -184, 11, M);
          panel(-88, -84, 176, 247, '#e1e8d9', 7, K);
          B(-80, -58, 160, 213, j === 1 ? '#d39473' : '#87ae95');
          for (let z = 0; z < 8; z++) {
            let y = 139 - ((z * 43 + 80 * u) % 182);
            disk(52 * S(z), y, 6, '#f9ebc7');
          }
          for (let k of [-1, 1])
            local(k * 32, -28 + S(7 * u + k) * 8, k * 0.25, () => {
              panel(-26, -26, 52, 52, '#fff9ec99', 3, '#fffcf0');
            });
          B(-73, -72, 10, 195, '#ffffffa3');
          B(-94, -86, 188, 8, W);
        });
      for (let j = -1; j <= 1; j++) line(480 + j * 21, 117, 480 + j * (20 + 23 * e), 117 - 42 * e, 6, W);
    } else if (A === 'selfie') {
      person('pair.selfie', 489, 452, 391, u);
      rim(480, 241, 815 - 94 * e, 381);
      disk(143, 95, 9, R);
      txt('REC', 195, 95, 21, W);
      if (u > 0.73) B(0, 0, 960, 540, '#fff7df52');
    } else if (A === 'thread') {
      photo(126, 238, 245, -0.15, 'boy.shy', 0.52, 1);
      photo(830, 239, 243, 0.12, 'girl.shy', 1, 8);
      let q = ease(u * 1.5);
      for (let x = 86; x < 886; x += 4) {
        let y = 298 + 29 * S(x * 0.022 + u * 6) + 89 * Math.exp(-((x - 460) ** 2) / 6000) * q;
        B(x, y, 6, 11, '#8c3a37');
        B(x, y, 6, 5, '#e57b70');
      }
      for (let j of [-1, 1])
        local(480, 188, j * (0.7 - 0.66 * Math.max(0, 1 - Math.abs(u - 0.36) * 2.8)), () => {
          panel(-12, -48, 24, 192, '#adc2cb', 4);
          B(-7, 0, 7, 142, W);
          line(0, -31, j * 31, -61, 18, K);
          disk(j * 37, -74, 43, K);
          disk(j * 37, -74, 36, M);
          disk(j * 37, -74, 19, '#dfb78b');
        });
      disk(480, 189, 11, Y);
      daisy(480, 382, 10 + 25 * q, u);
    } else if (A === 'memo') {
      line(0, 38, 960, 82, 6, '#795044');
      for (let j = -1; j <= 1; j++) {
        let x = 480 + j * 356;
        photo(
          x,
          231,
          306,
          -0.09 + 0.09 * S(4 * u + j * 2),
          ['pair.hands', 'pair.selfie', 'pair.bouquet'][j + 1],
          1,
          [3, 12, 8][j + 1],
        );
        panel(x - 9, 31 + 15 * j, 22, 102, '#d7ac7f', 4, O);
        B(x - 6, 63 + j * 15, 15, 6, O);
      }
    } else if (A === 'hands') {
      person('pair.hands', 482, 604, 533 + 27 * u, u, false);
      wind(12);
    } else if (A === 'bars') {
      B(0, 0, 960, 540, '#2a4e56');
      for (let j = 0; j < 960; j += 24) B(j, 0, 1, 540, '#54716e');
      for (let j = 0; j < 540; j += 24) B(0, j, 960, 1, '#54716e');
      for (let j = 0; j < 62; j++) {
        let v = j * 16,
          h = 14 + 134 * Math.abs(S(j * 0.16 - 5 * u)) ** 2 * (0.36 + 0.64 * Math.abs(C(j * 0.673 - 4 * u)));
        B(v, 254 - h, 10, 2 * h, j % 4 === 1 ? '#e7af88' : '#a4c7b9');
        B(v, 248 - h, 10, 5, W);
      }
      daisy(480, 249, 94, 0.34 * u);
    } else if (A === 'tape') {
      local(480, 242, -0.11 + 0.12 * u, () => {
        panel(-302, -176, 604, 352, '#396768', 10, K);
        panel(-271, -147, 542, 214, '#ebddbd', 6, W);
        B(-264, -132, 528, 25, R);
        panel(-194, -69, 388, 101, K, 6, '#987c6d');
        for (let j of [-1, 1])
          local(j * 135, -17, u * 5, () => {
            disk(0, 0, 39, W);
            disk(0, 0, 30, K);
            for (let z = 0; z < 6; z++) {
              let v = (z * PI) / 3;
              line(21 * C(v), 21 * S(v), 29 * C(v), 29 * S(v), 7, W);
            }
          });
        {
          B(-76, -30, 152, 27, '#c47e50');
          B(-64, -28, 112 * e, 23, '#744931');
        }
        txt('S I D E    A      /      0 1', 0, 117, 23, W);
        for (let j of [-1, 1]) for (let k of [-1, 1]) disk(278 * j, 155 * k, 7, W);
      });
    } else if (A === 'phones') {
      person('boy.listen', 597 - 54 * u, 602, 529 + 28 * u, u, false);
      B(0, 0, 72 - 54 * u, 540, '#3c4e56a6');
    } else if (A === 'duet') {
      for (let j of [0, 1])
        cut(480 * j, 0, 480, 540, () => {
          bg(j ? 9 : 10, 1.06, 0.25 + j * 0.35, 0.5, j * 480, 0, 480, 540);
          person(j ? 'girl.listen' : 'boy.listen', 248 + j * 465, 604, 550, j ? u : 0.45 + 0.55 * u, false);
        });
      B(476, 0, 7, 540, W);
      daisy(480, 258, 41, t);
    } else if (A === 'bloom' || A === 'spread') {
      let x = 490,
        y = 227;
      B(0, 0, 960, 540, A === 'bloom' ? '#f2e6cea3' : '#2b444e4a');
      for (let j = 0; j < 12; j++) {
        let d = (PI * j) / 6 + u * 0.45,
          r = A === 'bloom' ? 54 + 54 * e : 88 + u * u * 468;
        local(x + C(d) * r, y + S(d) * r, d + u * u * 0.37, () => {
          disk(0, 6, 82, O, 29);
          disk(0, 0, 83, W, 29);
          B(-54, -7, 76, 7, '#e4d3b4');
        });
      }
      disk(x, y, 62, O);
      disk(x, y, 57, Y);
      for (let j = 0; j < 19; j++) B(x + 44 * S(j) * C(2 * j), y + 44 * C(j), 7, 7, '#c99153');
    } else if (A === 'scent' || A === 'breath') {
      let girl = A === 'scent';
      person(
        girl ? 'girl.shy' : 'boy.shy',
        girl ? 318 : 643,
        581,
        509 + 32 * u,
        girl ? u : 0.37 + 0.63 * u,
        false,
      );
      for (let z = 0; z < 6; z++) {
        let x = girl ? 555 + z * 71 : z * 77,
          y = 358 + 56 * C(2 * z);
        let bend = 19 * S(z * 0.4 + t * 4);
        line(x, 513, x + bend, y, 7, D);
        daisy(x + bend, y, 39 + 14 * S(z), 0.25 * u + z);
      }
      for (let j = 0; j < 13; j++) {
        let p = (u + j / 13) % 1;
        let x = (girl ? 460 : 5) + p * 455;
        local(x, 231 - 77 * S(p * PI) + 33 * C(2 * j + u * 5), 4 * u + j, () => disk(0, 0, 11, W, 5));
      }
    } else if (A === 'nerve') {
      B(0, 0, 960, 540, '#f4e3bedb');
      for (let j = 0; j < 10; j++) {
        let a = 0.2 + (j * PI) / 5,
          x = 468,
          y = 237;
        for (let k = 0; k < 6; k++) {
          let ax = x + 92 * C(a + 0.18 * S(j * k)),
            ay = y + 64 * S(a + 0.23 * C(j * k)),
            on = k < 6 * u;
          line(x, y, ax, ay, 6, on ? D : '#baaa8e');
          disk(ax, ay, on ? 10 : 7, on ? R : O);
          if (k === Math.floor(u * 6)) daisy(ax, ay, 22, a);
          x = ax;
          y = ay;
        }
      }
      daisy(468, 237, 67, 0.25 * u);
    } else if (A === 'rush') {
      bg(plate, 1.87, 0.24 + u * 0.39, 1);
      person('pair.rush', 333 + 299 * u, 454, 316, (u * 1.95) % 1);
      wind(29, true);
      for (let j = 0; j < 32; j++) {
        let x = 77 * j - 512 * u;
        B(x, 468 + ((j * j) % 67), 18 + (j % 11), 4, '#6e6a8240');
      }
    } else if (A === 'route') {
      local(482, 241, -0.052, () => {
        panel(-341, -175, 682, 349, W, 5, O);
        B(-321, -155, 642, 310, L);
        for (let y = -155; y < 155; y += 6) {
          let d = 89 + 44 * C(0.04 * y) + 29 * S(0.07 * y);
          B(-321, y, 327 + d, 6, '#efdcb7');
          B(-321, y, 311 + d, 6, '#adc19e');
        }
        for (let j = 0; j < 19; j++) {
          let x = -302 + ((j * 143) % 363),
            y = -132 + ((j * 89) % 245);
          panel(x, y, 31, 19, W, 2, O);
          B(x - 3, y - 6, 37, 8, O);
        }
        let path = [
          [-255, 104],
          [-209, 44],
          [-92, 13],
          [-85, -75],
          [6, -69],
          [87, -104],
          [169, -25],
          [247, 37],
        ];
        path.forEach(([x, y], j) => {
          if (j) {
            let [X, Z] = path[j - 1],
              q = clip(8 * u - j + 1);
            line(X, Z, x, y, 8, W);
            line(X, Z, X + (x - X) * q, Z + (y - Z) * q, 6, R);
          }
          disk(x, y, 9, D);
        });
        daisy(247, 37, 27, 2 * u);
      });
    } else if (A === 'thought') {
      person('boy.shy', 284, 575, 522, u, false);
      photo(657, 210 + 43 * (1 - e), 320, 0.17 - 0.16 * u, 'girl.wave', 0.84, 2);
      B(596, 76, 122, 27, '#c1cbafb8');
      wind(5);
    } else if (A === 'rain') {
      person('pair.umbrella', 367 + 29 * u, 449, 361, u);
      rain(125, true);
    } else if (A === 'roof') {
      person('pair.stars', 385 - 36 * u, 448, 236 + 23 * u, u);
      birds(649, 98, 5);
      shine(459, 278, 381, 28, 38);
      wind(8);
    } else if (A === 'fog') {
      bg(plate, 1.62, 0.97, 0.54);
      let x = 497,
        y = 108;
      g.save();
      g.globalAlpha = 0.24;
      g.fillStyle = '#fff7ce';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(-80, 166 - 205 * u);
      g.lineTo(-80, 237 - 205 * u);
      g.fill();
      g.restore();
      fog(303 - 84 * u, 0.52);
      shine(85, 363, 633, 111, 50);
    } else if (A === 'hug') {
      bg(plate, 1.07 + 0.11 * u, 0, 0.94);
      shine(94, 326, 723, 61, 43);
      fog(286, 0.35);
      person('pair.hug', 506 - 36 * u, 467, 337 + 41 * u, Math.min(1, u * 1.38));
      fog(498 - 72 * u, 0.49);
      wind(14);
      for (let j of [0, 1, 2, 3]) {
        let x = [38, 112, 832, 932][j],
          y = 421 + 42 * C(j * 4) - 16 * S(5 * u + j);
        line(x - 35, 540, x, y, 8, D);
        daisy(x, y, j % 2 ? 38 : 59, 0.16 * u);
      }
    } else throw Error('Unknown coast action ' + A);
  };
})();
