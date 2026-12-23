window.WinterCast = (() => {
  'use strict';
  // Classic sprite extension. All points use the full drawing's height as 100 units.
  // Use unmodified whole poses for every base. Only local features change.
  const Expressions = (() => {
    const ink = '#190e19',
      skin = '#ffe5cd',
      peach = '#f7b496',
      red = '#ff4c69',
      white = '#fffaf1',
      gold = '#ffb333';
    const actions = [
      ['boy.resolve', '握拳打气', 1.05, 'shy0 shy0 shy0', 'calm keen keen', 'rest fist up'],
      ['boy.scout', '抬手远望', 1.35, 'shy0 shy0 shy0', 'calm keen wow', 'rest halfway shade'],
      ['boy.glide', '御风平衡', 1.02, 'jump0 jump2 jump2', 'keen keen grin', '- - stream'],
      ['boy.spark', '惊喜心动', 1.24, 'shy0 shy0 shy1', 'calm wow shine', '- - -'],
      ['boy.heart', '指尖比心', 1.48, 'shy0 shy0 shy0', 'soft smile wink', 'rest raise heart'],
      ['boy.wink', '眨眼比耶', 1.3, 'shy0 shy0 shy0', 'smile wink laugh', 'rest victory victoryUp'],
      ['boy.give', '伸手相邀', 1.38, 'shy0 shy0 shy0', 'calm soft smile', 'rest halfway invite'],
      ['boy.cheer', '举手欢呼', 1.05, 'shy0 shy0 shy0', 'grin laugh happy', 'both spread cheer'],
      ['boy.greet', '抱拳问好', 1.52, 'shy0 shy0 shy0', 'calm smile closed', 'restBoth salute bow'],
      ['pair.blush', '牵手相视', 1.82, 'hands0 hands1 hands2', 'soft shine happy', '- - -'],
      ['pair.cuddle', '笑着相拥', 1.96, 'hug0 hug1 hug2', 'grin soft closed', '- - -'],
      ['pair.pinky', '拉钩约定', 1.95, 'hands1 hands1 hands1', 'smile shine happy', 'promise linked linkedUp'],
    ].map(([id, name, seconds, src, moods, hands]) => ({
      id,
      name,
      seconds,
      src: src.split(' '),
      moods: moods.split(' '),
      hands: hands.split(' '),
    }));
    // Brow paths (original pixels), centres of eyes, centre of mouth. No head crops.
    const faces = {
      shy0: [
        [27.3, 31, 30, 30, 32.3, 27.9],
        [42, 25.7, 44, 27, 46.3, 27.7],
        [30, 36.5, 44.8, 33.6],
        [39.2, 42.1],
      ],
      shy2: [
        [27.2, 31.7, 30, 30.2, 32, 28.2],
        [41.9, 25.7, 44, 27, 46.2, 28],
        [30, 37, 44.8, 34],
        [39, 42],
      ],
      walk0: [
        [27.6, 29.2, 29.5, 28.5, 31.5, 26.8],
        [41.5, 23.9, 42.8, 24.9, 44.8, 25.4],
        [29.8, 34, 43.4, 31.3],
        [38.2, 39.3],
      ],
      walk1: [
        [27.8, 29, 29.8, 28.1, 31.3, 26.7],
        [41.5, 23.8, 43, 24.8, 45, 25.5],
        [30, 34, 43, 31.3],
        [38.2, 39.4],
      ],
      walk2: [
        [27.5, 29, 29.8, 28.3, 31.3, 26.6],
        [41.5, 23.6, 43, 24.9, 45, 25.6],
        [29.8, 34, 43, 31.4],
        [38.2, 39.4],
      ],
      wave0: [
        [29.7, 32.6, 32.2, 31.1, 34.3, 29.2],
        [45.6, 26.6, 47.8, 27.4, 50.2, 27.7],
        [32.4, 38, 48.3, 34.7],
        [42.2, 44.4],
      ],
      wave1: [
        [29.7, 32.1, 32.2, 30.8, 34, 28.9],
        [45.7, 25.5, 48.1, 26.6, 50.1, 27],
        [32.6, 37.6, 48.6, 33.5],
        [42.4, 43.9],
      ],
      jump0: [
        [32.4, 35.2, 34.8, 34.6, 37.2, 33],
        [48.4, 30.5, 50, 31.5, 52, 32],
        [34, 41.1, 50, 39.2],
        [43.2, 47.5],
      ],
      jump2: [
        [36.1, 32.4, 38.2, 31.4, 40.5, 29.7],
        [51.2, 27, 52.7, 28.3, 54.3, 28.9],
        [38.2, 38.3, 53.3, 35.5],
        [47.4, 43.8],
      ],
      hands0: [
        [28.5, 30.6, 31, 29.7, 32.8, 27.6],
        [42.8, 24.8, 44.5, 25.6, 46, 25.8],
        [31.2, 35.9, 44.8, 32.7],
        [39, 41.2],
      ],
      hands1: [
        [28.5, 28.2, 31.5, 27.3, 33.6, 25.7],
        [42.3, 26, 43.5, 27.1, 45.2, 27.6],
        [30.5, 34, 43.2, 33.2],
        [36.5, 41],
      ],
      hands2: [
        [29.5, 30.2, 32, 29.5, 33.8, 27.3],
        [43.6, 24.5, 45.2, 25.3, 47, 25.7],
        [31.7, 36.5, 46, 33],
        [39, 41.3],
      ],
      hug0: [
        [28.4, 30, 31, 29, 33.3, 26.9],
        [43.4, 23.9, 45, 24.9, 46.1, 25.4],
        [31.4, 34.9, 45.1, 32.3],
        [38.2, 41.3],
      ],
      hug1: [
        [31.6, 29.7, 34, 28.7, 36, 26.8],
        [45.5, 23, 47, 24.2, 49.1, 24.7],
        [34.4, 34.8, 48.4, 31.6],
        [42, 41.2],
      ],
      hug2: [
        [29.2, 30.9, 31.4, 30, 33.7, 28.2],
        [43.5, 24.4, 45.5, 25.1, 47, 25.5],
        [31.7, 37, 46, 33.8],
        [39.5, 41.5],
      ],
    };
    faces.shy1 = faces.shy0;
    const idOf = (key) => (key.startsWith('h') ? 'pair.' : 'boy.') + key.slice(0, -1);
    function stroke(g, c, w, ...a) {
      g.beginPath();
      g.moveTo(a[0], a[1]);
      for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]);
      g.lineWidth = w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = c;
      g.stroke();
    }
    function box(g, c, x, y, w, h) {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    }
    function disc(g, c, x, y, r) {
      g.beginPath();
      g.arc(x, y, r, 0, 2 * Math.PI);
      g.fillStyle = c;
      g.fill();
    }
    function feature(g, key, mood) {
      const [l, r, eye, mouth] = faces[key];
      const keen = mood === 'keen',
        excited = ['wow', 'shine', 'grin', 'laugh', 'wink'].includes(mood);
      const closed = ['closed', 'happy', 'laugh'].includes(mood);
      for (const [j, b] of [l, r].entries()) {
        const m = b[2],
          y = b[3],
          q = j ? -1 : 1;
        stroke(g, skin, 2.56, ...b);
        let d = keen ? 0.53 : 0,
          mid = y + (mood === 'wow' ? -0.83 : excited ? -0.26 : keen ? 0.57 : 0.6);
        stroke(
          g,
          ink,
          1.31,
          m - 2.02,
          mid - d * q + 0.44,
          m,
          mid + (keen ? 0.05 : excited ? -0.63 : -0.18),
          m + 1.96,
          mid + d * q - 0.12,
        );
        const x = eye[2 * j],
          v = eye[2 * j + 1];
        if (closed || (mood === 'wink' && j === 1)) {
          if (!['hands2', 'hug2', 'shy2'].includes(key)) {
            box(g, skin, x - 4.28, v - 3.98, 8.42, 7.95);
            const h = mood === 'closed' ? 1.23 : -1.28;
            stroke(g, ink, 1.66, x - 3, v + 0.32, x - 1.25, v + h, x + 1.03, v + h - 0.26, x + 2.85, v - 0.29);
          }
        } else if (mood === 'wow' || mood === 'shine') {
          box(g, ink, x - 2.08, v - 2.55, 4.47, 5.69);
          box(g, '#673349', x - 1.47, v + 1.4, 3.3, 1.43);
          box(g, white, x - 0.07, v - 2.1, 1.79, 2.2);
          box(g, white, x - 1.57, v + 1.27, 0.85, 0.85);
        }
      }
      const [x, y] = mouth;
      if (['grin', 'laugh', 'wow', 'keen', 'wink'].includes(mood) && key !== 'hug0') {
        stroke(g, skin, 3.98, x - 2.44, y + 0.09, x + 2, y - 0.02);
        if (mood === 'wow') {
          disc(g, '#541b22', x, y + 0.05, 1.88);
          disc(g, '#fa7a75', x, y + 0.82, 0.89);
        } else if (keen) stroke(g, '#702332', 1.2, x - 2, y + 0.06, x + 0.46, y + 0.24, x + 2.27, y - 1.12);
        else {
          stroke(g, '#52141e', 1.48, x - 2.53, y - 0.81, x + 2.34, y - 1.44);
          g.beginPath();
          g.arc(x, y - 0.86, 2.97, -0.19, Math.PI + 0.08);
          g.fillStyle = '#52141e';
          g.fill();
          stroke(g, '#fe8375', 1.4, x - 1.16, y + 0.74, x + 0.03, y + 0.55, x + 1.11, y + 0.57);
        }
      }
      if (mood === 'wow' && key === 'shy0') {
        stroke(g, gold, 2.2, 59, 16, 61, 10);
        stroke(g, gold, 2.2, 62, 19, 67, 16);
        stroke(g, gold, 2.2, 63, 23, 69, 23);
      }
      if (['shine', 'soft', 'wink', 'happy'].includes(mood)) {
        for (let j = 0; j < 2; j++) {
          let x = eye[2 * j] + (j ? 1.7 : -1.3),
            y = eye[2 * j + 1] + 5.8;
          for (let k = -1; k <= 1; k++)
            stroke(g, '#f68c81', 0.74, x + k * 1.45 - 0.5, y + 0.54, x + k * 1.45 + 0.4, y - 0.73);
        }
      }
    }

    function heart(g, x, y, s) {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      stroke(g, '#a72c50', 5, -2, -1, 0, 1, 2, -1);
      stroke(g, red, 3.65, -2, -1, 0, 1, 2, -1);
      box(g, white, -2.63, -2, 1.5, 1.5);
      g.restore();
    }
    function hands(g, h, han) {
      const coat = han ? '#25446a' : '#00817c',
        seam = han ? '#6f93b6' : '#259f96';
      const line = (c, w, ...points) => stroke(g, c, w, ...points);
      function palm(x, y) {
        disc(g, ink, x, y, 5.27);
        disc(g, skin, x, y, 3.82);
        line(peach, 0.88, x - 2.33, y + 1.61, x - 0.7, y + 2.62, x + 0.76, y + 2.59);
      }
      function arm(a, b, x, y, z, w) {
        for (let [c, size] of [
          [ink, 12.4],
          [coat, 8.3],
        ])
          line(c, size, a, b, x, y, z, w);
        line(seam, 1.65, a, b - 1.8, x, y - 2.1, z, w - 1.8);
        const r = Math.atan2(w - y, z - x);
        g.save();
        g.translate(z, w);
        g.rotate(r);
        box(g, ink, -7, -4.8, 5, 9.6);
        box(g, han ? gold : seam, -6, -4.4, 1.5, 8.8);
        g.restore();
        palm(z, w);
      }
      function fingers(x, y, kind) {
        let pts =
          kind === 'v'
            ? [
                [x - 1, y - 1, x - 3.7, y - 9],
                [x + 1, y - 1, x + 4.7, y - 8.6],
              ]
            : [
                [x - 2, y, x + 2, y - 6.4],
                [x + 2.38, y - 1, x - 1.6, y - 5.4],
              ];
        for (let [c, w] of [
          [ink, 5.25],
          [skin, 2.42],
        ])
          for (let p of pts) line(c, w, ...p);
        disc(g, skin, x, y, 3.2);
        line(peach, 1, x - 2, y - 0.83, x + 0.4, y + 0.08);
      }
      if (h === '-') return;
      if (h === 'stream') {
        for (let j = 0; j < 3; j++) line(gold, 1.8, 64 + j * 3, 19 + j * 3, 66 + 5 * j, 14 + j * 4);
        return;
      }
      if (['linked', 'linkedUp', 'promise'].includes(h)) {
        const up = h === 'linkedUp' ? -4 : 0,
          gap = h === 'promise' ? 3.5 : 0;
        g.clearRect(40, 53, 27, 19.8);
        arm(39, 62, 42, 64 + up, 49 - gap, 62 + up);
        line(ink, 11, 70, 62, 65, 65 + up, 59 + gap, 62 + up);
        line('#ffe6c8', 7.4, 70, 62, 65, 65 + up, 59 + gap, 62 + up);
        palm(59 + gap, 62 + up);
        const a = [49 - gap, 60 + up, 51 - gap, 55 + up, 54 - gap, 54 + up, 55 - gap, 57 + up],
          b = [59 + gap, 60 + up, 57 + gap, 56 + up, 54 + gap, 56 + up];
        for (let pts of [a, b]) {
          line(ink, 5.4, ...pts);
          line(skin, 2.5, ...pts);
        }
        if (!gap) heart(g, 54, 46 + up, h === 'linked' ? 1.01 : 1.08);
        return;
      }
      if (['rest', 'restBoth'].includes(h)) return;
      const left = ['both', 'spread', 'cheer', 'salute', 'bow'].includes(h);
      g.clearRect(43, 51, 26, 31);
      line(ink, 2.5, 41, 55, 42, 67, 43, 76);
      if (left) {
        g.clearRect(3, 51, 17.75, 29);
        line(ink, 2.5, 21, 55, 20, 67, 20, 78);
        box(g, coat, 21, 57, 1.8, 10);
      }
      switch (h) {
        case 'fist':
          arm(42, 57, 51, 64, 53, 56);
          break;
        case 'up':
          arm(42, 57, 53, 56, 59, 45);
          break;
        case 'halfway':
          arm(42, 57, 52, 61, 59, 57);
          break;
        case 'shade':
          arm(42, 57, 58, 49, 59, 32);
          line(ink, 6, 59, 31, 53, 24, 47, 22);
          line(skin, 3, 59, 31, 53, 24, 47, 22);
          break;
        case 'raise':
          arm(42, 57, 53, 62, 55, 52);
          break;
        case 'heart':
          arm(42, 57, 54, 58, 58, 47);
          fingers(58, 47, 'h');
          heart(g, 61, 31, 1.28);
          break;
        case 'victory':
          arm(42, 57, 55, 58, 61, 45);
          fingers(61, 45, 'v');
          break;
        case 'victoryUp':
          arm(42, 57, 54, 55, 60, 40);
          fingers(60, 40, 'v');
          break;
        case 'invite':
          arm(42, 57, 55, 62, 65, 56);
          line(ink, 6.7, 65, 57, 71, 55);
          line(skin, 3.65, 65, 57, 71, 55);
          break;
        case 'both':
          arm(42, 57, 49, 64, 49, 58);
          arm(21, 57, 14, 64, 16, 58);
          break;
        case 'spread':
          arm(42, 57, 55, 55, 63, 50);
          arm(21, 57, 10, 54, 3, 50);
          break;
        case 'cheer':
          arm(42, 57, 55, 48, 59, 37);
          arm(21, 57, 10, 50, 3, 41);
          break;
        case 'salute':
        case 'bow':
          {
            let d = h === 'bow' ? -5 : 0;
            arm(21, 57, 19, 66 + d, 34, 62 + d);
            arm(42, 57, 47, 64 + d, 40, 61 + d);
            line(ink, 7, 40, 65 + d, 39, 56 + d);
            line(skin, 4, 40, 65 + d, 39, 56 + d);
          }
          break;
      }
    }
    function pose(source, key, mood, gesture, han) {
      const pad = 32,
        pic = document.createElement('canvas');
      pic.width = source.pic.width + pad * 2 + 116;
      pic.height = 504;
      const g = pic.getContext('2d');
      g.drawImage(source.pic, pad, 0);
      g.translate(pad + 64, 104);
      g.scale(4, 4);
      feature(g, key, mood);
      hands(g, gesture, han);
      return { pic, anchor: source.anchor + pad / 4, width: pic.width / 4 };
    }
    function install(cache, han = true) {
      for (let spec of actions) {
        const seq = spec.src.map((key, i) =>
          pose(cache.get(idOf(key))[+key.at(-1)], key, spec.moods[i], spec.hands[i], han),
        );
        cache.set(spec.id, seq);
      }
      if (han)
        for (const [id, src, moods] of [
          ['boy.stride', 'boy.walk', ['keen', 'keen', 'keen']],
          ['boy.hello', 'boy.wave', ['calm', 'smile']],
          ['pair.rest', 'pair.seated', ['closed']],
        ]) {
          cache.set(
            id,
            moods.map((m, i) => {
              const k = Math.min(cache.get(src).length - 1, i);
              return pose(cache.get(src)[k], src === 'pair.seated' ? 'hug2' : src.split('.')[1] + k, m, '-', true);
            }),
          );
        }
    }
    return { actions, install, idOf };
  })();

  // Each entry points to a complete original pose. Costume anchors are in % of
  // the standing drawing height; placement is uniform on both canvas axes.
  // [waist X, chin Y, waist Y, hairpin X, hairpin Y, occluding sleeves].
  const Wardrobe = (() => {
    const B = (x, y, z, ...hands) => ({ x, y, z, hands });
    const G = (x, y, z, h, k, ...hands) => ({ x, y, z, h, k, hands, girl: true });
    const poses = {
      'boy.wave': [[B(32, 51, 72, [16, 76], [48, 76])], [B(32, 51, 72, [16, 76])], [B(32, 51, 72, [16, 76])]],
      'boy.walk': [[B(29, 45, 67, [10, 69])], [B(29, 45, 67, [24, 67], [42, 67])], [B(29, 45, 67, [12, 69])]],
      'boy.jump': [[B(36, 53, 75, [22, 70], [45, 70])], [B(39, 51, 70)], [B(37, 51, 72)]],
      'boy.shy': [
        [B(31, 49, 70, [17, 74], [47, 74])],
        [B(31, 49, 70, [30, 58, 14])],
        [B(31, 49, 70, [32, 49, 13])],
      ],
      'boy.reach': [
        [B(30, 49, 70, [24, 76, 13])],
        [B(31, 48, 70, [28, 62, 8])],
        [B(30, 49, 70, [17, 75], [44, 75])],
      ],
      'boy.alone': [[B(34, 50, 70)], [B(33, 51, 70)], [B(33, 51, 70)]],
      'boy.letter': [[B(32, 46, 68, [36, 60, 17])], [B(32, 46, 68, [36, 60, 17])], [B(32, 46, 68, [36, 60, 17])]],
      'girl.wave': [
        [G(26, 51, 72, 45, 21, [24, 60, 13])],
        [G(26, 50, 72, 45, 21, [22, 61])],
        [G(26, 50, 72, 45, 21, [22, 61])],
      ],
      'girl.shy': [
        [G(26, 50, 72, 45, 20, [24, 60, 12])],
        [G(26, 50, 72, 45, 20, [24, 58, 12])],
        [G(26, 50, 72, 45, 20, [24, 51, 12])],
      ],
      'girl.reach': [
        [G(31, 55, 72, 48, 21, [30, 76, 12])],
        [G(38, 50, 72, 58, 21, [42, 62, 8])],
        [G(31, 55, 72, 48, 21, [21, 75], [43, 75])],
      ],
      'girl.jump': [[G(43, 52, 74, 66, 16, [44, 68, 14])], [G(41, 52, 73, 64, 20)], [G(39, 51, 72, 60, 23)]],
      'pair.hands': [
        [B(29, 47, 69, [42, 73]), G(80, 52, 73, 92, 22, [80, 75, 11])],
        [B(26, 47, 69, [15, 73], [48, 65]), G(76, 52, 73, 90, 25, [61, 64], [77, 67])],
        [B(32, 47, 69, [15, 73], [51, 73]), G(73, 52, 73, 90, 25, [73, 62, 8], [51, 73])],
      ],
      'pair.hug': [
        [B(29, 46, 68), G(89, 52, 73, 104, 25)],
        [B(29, 46, 68, [41, 66, 9]), G(70, 52, 73, 87, 26, [61, 61, 9])],
        [B(30, 46, 68), G(56, 52, 72, 76, 25)],
      ],
      'pair.rush': [
        [B(33, 44, 66, [20, 64]), G(95, 51, 70, 110, 25, [62, 67])],
        [B(34, 44, 66, [34, 65]), G(91, 51, 70, 106, 25, [61, 64])],
        [B(32, 44, 66, [24, 61]), G(93, 51, 70, 108, 25, [62, 64])],
      ],
      'pair.sorry': [
        [B(23, 48, 68, [13, 73], [32, 73]), G(73, 49, 71, 94, 24, [74, 59, 12])],
        [B(21, 50, 69, [23, 73]), G(81, 48, 70, 105, 20, [81, 59, 12])],
        [B(29, 46, 68, [42, 74]), G(78, 48, 70, 94, 24, [77, 57, 11])],
      ],
      'pair.five': [
        [B(33, 46, 68), G(91, 51, 72, 107, 23, [99, 66])],
        [B(34, 46, 68, [26, 65]), G(84, 51, 72, 104, 23, [91, 65])],
        [B(32, 46, 68, [25, 61]), G(88, 51, 72, 107, 23, [98, 63])],
      ],
    };
    const cache = new Map();
    const edge = '#200f22',
      cream = '#fff6d7',
      gold = '#ffcb68',
      teal = '#36c5bb';

    function cap(ctx, d, i, id, base) {
      let { h, k, x, y } = d;
      const data = base.getContext('2d').getImageData(0, 0, base.width, 400).data;
      let n = 0,
        cx = 0,
        cy = 0;
      for (let j = 5; j < 39; j++)
        for (let l = h - 15; l < h + 14; l++) {
          let p = (4 * j * base.width + 4 * l) * 4;
          if (data[p + 1] > 128 && data[p + 2] > 139 && data[p] < 122 && data[p + 3] > 128) {
            n++;
            cx += l;
            cy += j;
          }
        }
      if (n) {
        h = cx / n;
        k = cy / n;
      }
      const a = h - 15,
        b = k - 11;
      const g = ctx;
      g.save();
      g.translate(a, b);
      g.rotate(id === 'pair.rush' ? -0.22 : 0.11);
      const path = (c, ...v) => {
        g.beginPath();
        for (let j = 0; j < v.length; j += 2) g.lineTo(v[j], v[j + 1]);
        g.closePath();
        g.fillStyle = c;
        g.fill();
        g.strokeStyle = edge;
        g.lineWidth = 1.85;
        g.lineJoin = 'round';
        g.stroke();
      };
      const box = (c, ...v) => {
        g.fillStyle = c;
        g.fillRect(...v);
      };
      path(
        '#f8dab3',
        -19,
        1,
        -18,
        -6,
        -15,
        -6,
        -15,
        -10,
        -10,
        -10,
        -10,
        -13,
        5,
        -13,
        5,
        -11,
        12,
        -11,
        12,
        -9,
        16,
        -9,
        16,
        -5,
        19,
        -5,
        19,
        2,
      );
      for (let j = -11; j <= 12; j += 5) box('#fff9dd', j, -8, 2, 7);
      path(
        '#fff6da',
        -22,
        6,
        -22,
        0,
        -17,
        0,
        -17,
        -2,
        -10,
        -2,
        -10,
        -4,
        10,
        -4,
        10,
        -2,
        18,
        -2,
        18,
        0,
        22,
        0,
        22,
        7,
        15,
        7,
        15,
        5,
        9,
        5,
        9,
        3,
        -9,
        3,
        -9,
        4,
        -16,
        4,
        -16,
        6,
      );
      for (let j = -20; j <= 20; j += 4)
        box('#dfb88f', j, Math.abs(j) > 16 ? 1 : Math.abs(j) > 9 ? -1 : -3, 1.3, 4.9);
      path(
        '#fff8e6',
        -2,
        -12,
        -2,
        -18,
        1,
        -18,
        1,
        -21,
        8,
        -21,
        8,
        -18,
        11,
        -18,
        11,
        -12,
        8,
        -12,
        8,
        -10,
        1,
        -10,
        1,
        -12,
      );
      box('#ef3346', 10, -1, 5, 5);
      box('#fff6de', 11, 0, 2, 2);
      g.restore();
    }
    function build(id, i, sit = false) {
      const c = PixelCast.clips.get(id),
        f = c.frames[i],
        w = Math.round((400 * f.w) / f.h);
      let base = document.createElement('canvas');
      base.width = w;
      base.height = 400;
      let b = base.getContext('2d', { willReadFrequently: true });
      b.imageSmoothingQuality = 'high';
      b.drawImage(c.board, f.x, f.y, f.w, f.h, 0, 0, w, 400);
      let source = b.getImageData(0, 0, w, 400),
        px = source.data;
      // Costume palette only. Keep hair, face, gaze and outlines intact.
      for (let p = 0; p < px.length; p += 4) {
        let y = Math.floor(p / (4 * w)) / 4;

        if (y < 39 || px[p + 3] < 70) continue;
        let r = px[p],
          a = px[p + 1],
          z = px[p + 2],
          x = ((p / 4) % w) / 4;
        let female =
          id.startsWith('girl') ||
          (id.startsWith('pair') && x > (id === 'pair.rush' ? 63 : id === 'pair.hug' && i === 2 ? 42 : 55));
        let col = null;
        if (a > r * 1.48 && a > 61 && z > 57 && a > z * 0.75)
          col = a < 104 ? [25, 48, 75] : a < 143 ? [37, 68, 106] : [67, 104, 146];
        else if (r > 156 && a > 78 && a > z * 1.62 && r > 1.06 * a)
          col = female ? (a < 167 ? [199, 27, 49] : [255, 61, 71]) : a < 150 ? [108, 135, 160] : [193, 216, 226];
        else if (r > 144 && r > 1.42 * a && a < 137 && z < 142 && female && y > 49)
          col = a < 81 ? [197, 140, 102] : a < 105 ? [239, 195, 156] : [255, 235, 206];
        if (col) px.set(col, p);
      }
      b.putImageData(source, 0, 0);
      let pic = document.createElement('canvas');
      pic.width = w + 128;
      pic.height = 504;
      let ctx = pic.getContext('2d');
      ctx.translate(64, 104);
      ctx.drawImage(base, 0, 0);
      if (sit === true) ctx.clearRect(0, 72 * 4, w, 115);
      ctx.scale(4, 4);
      for (let d of poses[id][i]) if (hat && d.girl) cap(ctx, d, i, id, base);
      return { pic, id, i, width: w / 4 + 32, anchor: (f.anchor * 100) / f.h + 16 };
    }
    let hat = true;
    async function init(options = {}) {
      hat = options.hat !== false;
      await PixelCast.load(Object.keys(poses));
      for (let id of Object.keys(poses))
        cache.set(
          id,
          poses[id].map((_, i) => build(id, i)),
        );
      cache.set('pair.seated', [build('pair.hug', 2, true)]);
      Expressions.install(cache);
    }
    function draw(g, id, i, x, ground, h, flip = false, angle = 0, origin) {
      const a = cache.get(id)?.[i];
      if (!a) throw Error('Unknown original pose ' + id + ' ' + i);
      g.save();
      g.translate(Math.round(x), Math.round(ground));
      g.rotate(angle);
      g.scale(flip ? -h / 100 : h / 100, h / 100);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(a.pic, -(origin ?? a.anchor), -126, a.width, 126);
      g.restore();
    }
    // Only offer complete three-frame clips to the offline gallery.
    const gallery = {
      async load() {
        await init();
        return (await PixelCast.catalog).filter(({ id }) => cache.get(id)?.length === 3);
      },
      draw(g, id, phase, x, ground, height, options) {
        const index = options.frame ?? PixelCast.at(id, phase);
        draw(g, id, index, x, ground, height, options.flip);
        return index;
      },
    };
    return { init, draw, cache, gallery };
  })();

  return Wardrobe;
})();
