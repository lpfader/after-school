// After School: point-and-click engine, first scene.
// Click (or tap) the ground and Bruce walks there.
'use strict';
(async () => {
  const W = 320, H = 200, SCALE = 3;
  const canvas = document.getElementById('game');
  canvas.width = W * SCALE; canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d');
  const status = document.getElementById('status');

  // ---------- Scene setup (all numbers are in 320x200 background pixels) ----------
  // School car park: the opening scene
  const SCHOOL = {
    background: 'assets/backgrounds/bg_school.png',
    walk: { x0: 4, x1: 316, y0: 151, y1: 192 },         // where Bruce's feet can go
    blockers: [                                          // feet can't enter these
      { x: 104, y: 146, w: 52, h: 14 },                  // planter box
      { x: 46, y: 174, w: 11, h: 6 },                    // telephone pole base
      { x: 9, y: 178, w: 8, h: 7 },                      // yellow post base
    ],
    depth: { yFar: 151, sFar: 0.6, yNear: 192, sNear: 0.9 },   // Bruce gets bigger as he comes forward
    // Parts of the background drawn in front of Bruce when his feet are above `base`.
    // Only pixels of the listed colours are used, so the sky around them stays behind him.
    occluders: [
      { name: 'telephone pole', x: 49, y: 0, w: 4, h: 177, base: 177, keep: ['#6f5d47', '#4d4032'] },
      { name: 'yellow post', x: 0, y: 146, w: 18, h: 40, base: 182, keep: ['#e2c12b', '#a88d1a'] },
    ],
    start: { x: 220, y: 186 },
    // Places Bruce can walk off to. Click the hit area: he walks to `foot`, then the next scene fades in
    // with him at `arrive`, and he takes a few steps to `walkIn`.
    exits: [
      { label: 'To the playground', hit: { x: 233, y: 70, w: 66, h: 72 }, foot: { x: 268, y: 152 }, face: 'back',
        to: 'path', arrive: { x: 8, y: 170 }, walkIn: { x: 40, y: 172 } },
    ],
    // Bruce's teacher, standing under the blue canopy by the entrance. x/y = her feet.
    // Clicking her starts a conversation: she greets him, then you pick what Bruce says.
    teacher: {
      x: 178, y: 154,
      greeting: 'Hi Bruce',
      topics: [
        { id: 'ball', ask: 'Where is my ball?', answer: 'I saw some children playing with it at the playground.' },
        { id: 'car', ask: 'Where is my remote control car?', answer: 'I think someone put it in the tree.' },
      ],
    },
    // The big fir tree on the left. Once Bruce has asked about his car, clicking the tree makes him
    // climb halfway up, where the (hidden) car is. Reaching that height puts it in his inventory.
    tree: {
      hit: { x: 0, y: 2, w: 64, h: 146 },   // clickable area (the branches)
      foot: { x: 28, y: 152 },              // where Bruce stands to start climbing
      halfway: 76,                          // y his feet reach: about half the tree's height
      item: 'rc_car',
      found: 'Found my car!',
      notYet: "That's a really big tree.",       // said if clicked before asking about the car
      done: 'I already got my car down.',        // said if clicked after finding it
    },
  };

  // Two little girls playing together at the bottom right, facing each other. They take turns
  // between pattycake and dolls. Click them and Bruce walks over; the girl nearest him speaks.
  SCHOOL.girls = {
    girls: [
      { id: 'girl_a', x: 266, y: 184, flip: false },   // Black girl with dreadlocks, yellow dress (faces right)
      { id: 'girl_b', x: 285, y: 184, flip: true },    // Irish girl, auburn hair, green dress (mirrored to face left)
    ],
    // What they do, in order, then repeat. 'idle' = sitting still for a breather.
    routine: [
      { anim: 'pattycake', secs: 2.5 }, { anim: 'idle', secs: 4 },
      { anim: 'dolls', secs: 2.5 }, { anim: 'idle', secs: 4 },
    ],
    says: 'I like puppies',
  };

  // Three children hanging about to the right of the teacher, chatting in turns (mouths only, no bubbles).
  SCHOOL.chatters = {
    kids: [
      { id: 'sch_a', x: 208, y: 156, flip: false, size: 0.95 },   // boy, yellow T-shirt
      { id: 'sch_b', x: 226, y: 156, flip: true, size: 0.97 },    // girl, blonde ponytail
      { id: 'sch_c', x: 244, y: 161, flip: true, size: 1.02,     // boy, curly hair, green T-shirt
        says: 'Six seven skibidi trippy troppy tung tung sahur lit fam' },   // click him and he says this
    ],
    routine: [{ talk: 0, secs: 2 }, { talk: -1, secs: 1.5 }, { talk: 1, secs: 2.2 }, { talk: -1, secs: 1.5 },
      { talk: 2, secs: 1.8 }, { talk: -1, secs: 2 }],
  };

  // The playground: plain pavement beside a long brick wall behind the school.
  const PLAYGROUND = {
    background: 'assets/backgrounds/bg_playground.png',
    // The pavement below the curved brick ledge. `edge` traces the foot of the ledge: feet can't go above it.
    walk: { x0: 4, x1: 316, y0: 102, y1: 194, edge: [[0, 108], [83, 100], [167, 104], [250, 114], [320, 127]] },
    blockers: [],
    depth: { yFar: 102, sFar: 0.5, yNear: 192, sNear: 0.92 },
    occluders: [],
    start: { x: 36, y: 152 },                            // only used when the game starts here (?scene=playground)
    exits: [
      { label: 'Path', hit: { x: 0, y: 90, w: 20, h: 110 }, foot: { x: 6, y: 150 }, face: 'left',
        to: 'path', arrive: { x: 312, y: 172 }, walkIn: { x: 284, y: 172 } },
    ],
    // Two children kicking Bruce's red ball back and forth. Click either of them (or the ball) and Bruce walks
    // over: the one he clicked (or the nearest) says the first line, Bruce answers, then the other one speaks.
    ballGame: {
      kids: [{ id: 'chat_a', x: 196, y: 134, flip: false, size: 0.95 }, { id: 'chat_b', x: 256, y: 134, flip: true, size: 1.04 }],
      waitSecs: 0.9, kickSecs: 0.3, rollSecs: 1.2,       // ball sits at a kid's feet, then the kick, then it rolls across
      lines: ["Go away, this isn't your ball!", 'Yes it is!', 'Too bad!'],   // clicked kid, Bruce, the other kid
      // The trick: use the RC car from the backpack here. Bruce stands at `stand`, puts the car down, drives it up
      // to `block` on the ball's path, the ball bounces off it back to his feet, and he picks up both.
      trick: { stand: { x: 198, y: 166 }, block: { x: 226, y: 137 }, carSize: 0.45, carSpeed: 38, knockSecs: 0.8,
        says: "I'm taking my ball back now!" },
      // Once Bruce has his ball back, the two of them climb over the ledge and run round the playground,
      // looping through these spots on the rubber (the second one starts a few spots behind the first).
      runLoop: [{ x: 100, y: 68 }, { x: 150, y: 76 }, { x: 210, y: 82 }, { x: 270, y: 90 }, { x: 300, y: 80 },
        { x: 240, y: 62 }, { x: 170, y: 58 }, { x: 120, y: 58 }],
      runGap: 3,
    },
    // Two children playing hopscotch on the chalk squares at the front. One hops up the squares and back
    // while the other cheers; they rest, swap places, and the other one has a go.
    hopscotch: {
      kids: [{ id: 'hop_a', size: 0.95 }, { id: 'hop_b', size: 1 }],
      steps: [144, 154, 162, 170, 178, 186, 196], y: 184,  // where each hop lands (x), along the squares
      wait: { x: 134, y: 191 },                            // where the other one stands and watches
      hopSecs: 0.42, height: 5, restSecs: 2.5,
    },
    // Two children playing tag. The first runs from stop to stop (resting where `rest` is set);
    // the second chases and stops just short of her when she rests.
    tag: {
      kids: [{ id: 'tag_a', x: 40, y: 145, size: 0.95 }, { id: 'tag_b', x: 20, y: 152, size: 1 }],
      // round the left half of the pavement, clear of the ball game and the hopscotch
      route: [{ x: 30, y: 136 }, { x: 140, y: 132, rest: 2.5 }, { x: 150, y: 160 }, { x: 60, y: 168 },
        { x: 20, y: 150, rest: 3 }],
      gap: 15,                                             // how close the chaser gets
    },
  };
  // The path round the side of the school: plain pavement beside a long brick wall, leading to the playground.
  const PATH = {
    background: 'assets/backgrounds/bg_path.png',
    walk: { x0: 4, x1: 316, y0: 160, y1: 191 },
    blockers: [],
    start: { x: 40, y: 172 },                            // only used when the game starts here (?scene=path)
    depth: { yFar: 160, sFar: 0.62, yNear: 191, sNear: 0.9 },
    // The big cloud is drawn again over the flying saucer, so it can vanish behind it
    occluders: [
      { name: 'cloud', x: 180, y: 0, w: 70, h: 32, base: 999, keep: ['#f6f8fb', '#e2e8f1', '#b9c6da', '#cfd8e6'] },
    ],
    exits: [
      { label: 'School', hit: { x: 0, y: 70, w: 20, h: 125 }, foot: { x: 6, y: 172 }, face: 'left',
        to: 'school', arrive: { x: 268, y: 152 }, walkIn: { x: 262, y: 160 } },
      { label: 'Playground', hit: { x: 300, y: 140, w: 20, h: 60 }, foot: { x: 314, y: 172 }, face: 'right',
        to: 'playground', arrive: { x: 8, y: 150 }, walkIn: { x: 36, y: 152 } },
    ],
    // Alex, Bruce's friend, stands by the wall on the path, playing with his blue toy figure. Click him to say hi.
    // The lines play in order: who says what.
    alex: { x: 236, y: 166, chat: [
      { who: 'bruce', text: 'Hi Alex!' },
      { who: 'alex', text: 'Can I borrow your ball?' },
      { who: 'bruce', text: 'Sure, but I need to find it first.' },
    ],
    chatAfter: [{ who: 'bruce', text: 'Hi Alex!' }] },          // once the aliens have taken the ball
    // Giving Alex the ball (use the ball from the backpack here): Bruce stands at `bruceSpot` and they kick it
    // back and forth `passes` times. The last kick stops halfway; the saucer swoops down and hovers
    // `hoverHeight` above it, beams it up, a piece of the hull pops off and lands, and the saucer zooms back
    // behind the cloud. All times are in seconds.
    ballEvent: { bruceSpot: { x: 192, y: 167 }, passes: 3, waitSecs: 0.6, kickSecs: 0.3, rollSecs: 1.0,
      // The saucer is drawn full size when it hovers (big enough for Bruce to go inside later), and `farSize`
      // when it's up by the cloud. `hoverHeight`: how far above the ball its middle is.
      swoopFrom: { x: 213, y: 13 }, farSize: 0.12, hoverHeight: 66, swoopSecs: 1.6, beamSecs: 2.0, leaveSecs: 1.3,
      partGround: 180, partPush: 10 },
    // Every time Bruce arrives here, a little flying saucer zips across the sky, then zooms off into the distance
    // behind the big cloud. It crosses from `from` to `turn` in `crossSecs`, then shrinks away towards
    // `away` (the middle of the cloud) in `zoomSecs`, ending up `endSize` of its full size.
    // `size` is how big it looks crossing the sky (it's a big ship, but far away).
    ufo: { from: { x: -30, y: 40 }, turn: { x: 150, y: 44 }, away: { x: 213, y: 13 }, crossSecs: 1.6, zoomSecs: 0.9, size: 0.38, endSize: 0.3 },
  };
  const SCENES = { school: SCHOOL, path: PATH, playground: PLAYGROUND };
  // Add ?scene=playground to the address to start somewhere else (handy for testing)
  let SCENE = SCENES[new URLSearchParams(location.search).get('scene')] || SCHOOL;

  // Everything that can go in Bruce's inventory
  const ITEMS = {
    rc_car: { name: 'Big Tom RC car', sprite: 'assets/sprites/rc_car/rc_car', icon: 'rc_car_icon_00' },
    soccer_ball: { name: "Bruce's red ball", sprite: 'assets/sprites/soccer_ball/soccer_ball', icon: 'soccer_ball_icon_00' },
  };

  // ---------- Loading ----------
  // The ?v= stamp stops the browser using an old cached copy after the art is redrawn
  const fresh = src => src + '?v=' + Date.now();
  const loadImage = src => new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error('Could not load ' + src));
    img.src = fresh(src);
  });
  const loadJSON = async src => {
    const r = await fetch(fresh(src));
    if (!r.ok) throw new Error('Could not load ' + src);
    return r.json();
  };

  let sheet, bruceData, teacherSheet, teacherData, uiSheet, uiData, girlsSheet, girlsData, kidsSheet, kidsData, ufoSheet, ufoData, ballSheet, ballData;
  try {
    [sheet, bruceData, teacherSheet, teacherData, uiSheet, uiData, girlsSheet, girlsData, kidsSheet, kidsData, ufoSheet, ufoData, ballSheet, ballData] = await Promise.all([
      loadImage('assets/sprites/bruce/bruce.png'),
      loadJSON('assets/sprites/bruce/bruce.json'),
      loadImage('assets/sprites/teacher/teacher.png'),
      loadJSON('assets/sprites/teacher/teacher.json'),
      loadImage('assets/ui/ui.png'),
      loadJSON('assets/ui/ui.json'),
      loadImage('assets/sprites/girls/girls.png'),
      loadJSON('assets/sprites/girls/girls.json'),
      loadImage('assets/sprites/kids/kids.png'),
      loadJSON('assets/sprites/kids/kids.json'),
      loadImage('assets/sprites/ufo/ufo.png'),
      loadJSON('assets/sprites/ufo/ufo.json'),
      loadImage('assets/sprites/soccer_ball/soccer_ball.png'),
      loadJSON('assets/sprites/soccer_ball/soccer_ball.json'),
      // each scene's background
      ...Object.values(SCENES).map(async sc => { sc.bg = await loadImage(sc.background); }),
      // item sprite sheets (for their inventory icons)
      ...Object.values(ITEMS).map(async it => {
        [it.img, it.data] = await Promise.all([loadImage(it.sprite + '.png'), loadJSON(it.sprite + '.json')]);
      }),
    ]);
  } catch (e) {
    status.textContent = location.protocol === 'file:'
      ? 'Browsers block games opened straight from a file. Double-click play.bat to start it instead.'
      : 'Something went wrong loading the game: ' + e.message;
    return;
  }

  // Build each scene's occluder images from its background
  const toHex = (r, g, b) => '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
  for (const sc of Object.values(SCENES)) {
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = W; bgCanvas.height = H;
  const bgCtx = bgCanvas.getContext('2d');
  bgCtx.drawImage(sc.bg, 0, 0);
  sc.occl = sc.occluders.map(o => {
    const src = bgCtx.getImageData(o.x, o.y, o.w, o.h);
    const keep = new Set(o.keep);
    const d = src.data;
    for (let i = 0; i < d.length; i += 4) if (!keep.has(toHex(d[i], d[i + 1], d[i + 2]))) d[i + 3] = 0;
    const c = document.createElement('canvas');
    c.width = o.w; c.height = o.h;
    c.getContext('2d').putImageData(src, 0, 0);
    return { ...o, img: c };
  });
  }

  // ---------- Bruce ----------
  const bruce = {
    x: SCENE.start.x, y: SCENE.start.y,     // feet position
    target: null,
    path: [], detours: 0,                   // extra stops when he has to walk around something
    onArrive: null,                        // what to do when he reaches the target (e.g. talk)
    facing: 'front',                        // front | back | left | right
    anim: 'idle_front', t: 0,
    lift: 0,                                // how high he's climbed (pixels above his feet spot)
    climb: null,                            // { phase: 'up' | 'found' | 'down', wait } while climbing
  };
  // What Bruce has done so far
  const story = { askedAboutCar: false };
  const IDLE = { front: 'idle_front', back: 'idle_back', left: 'idle_left', right: 'idle_right' };
  const WALK = { front: 'walk_toward', back: 'walk_away', left: 'walk_left', right: 'walk_right' };

  const depthScale = y => {
    const { yFar, sFar, yNear, sNear } = SCENE.depth;
    const t = Math.max(0, Math.min(1, (y - yFar) / (yNear - yFar)));
    return sFar + (sNear - sFar) * t;
  };
  // Highest y the feet can reach at x (follows walk.edge when the scene has a curved back edge)
  function topAt(x) {
    const w = SCENE.walk, e = w.edge;
    if (!e) return w.y0;
    for (let i = 0; i < e.length - 1; i++) {
      const [x0, y0] = e[i], [x1, y1] = e[i + 1];
      if (x <= x1) return Math.max(w.y0, y0 + (y1 - y0) * Math.max(0, x - x0) / (x1 - x0));
    }
    return Math.max(w.y0, e[e.length - 1][1]);
  }
  const blocked = (x, y) => {
    const w = SCENE.walk;
    if (x < w.x0 || x > w.x1 || y < topAt(x) || y > w.y1) return true;
    return SCENE.blockers.some(b => hits(b, x, y));
  };
  function hits(b, x, y) { return x + 2 > b.x && x - 2 < b.x + b.w && y > b.y && y < b.y + b.h; }
  // Send Bruce somewhere (clears any detour in progress)
  function walkTo(x, y, onArrive = null) { bruce.target = { x, y }; bruce.path = []; bruce.detours = 0; bruce.onArrive = onArrive; }
  const setAnim = name => { if (bruce.anim !== name) { bruce.anim = name; bruce.t = 0; } };

  function updateBruce(dt) {
    if (bruce.climb) { updateClimb(dt); return; }
    bruce.t += dt;
    if (!bruce.target) { setAnim(IDLE[bruce.facing]); return; }
    const dx = bruce.target.x - bruce.x, dy = bruce.target.y - bruce.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.75) {
      if (bruce.path.length) { bruce.target = bruce.path.shift(); return; }   // next stop of a detour
      bruce.target = null; setAnim(IDLE[bruce.facing]);
      const done = bruce.onArrive; bruce.onArrive = null;
      if (done) done();
      return;
    }

    // Pick the direction he faces. Mostly-sideways moves use the side walk.
    if (Math.abs(dx) > Math.abs(dy) * 0.8) bruce.facing = dx > 0 ? 'right' : 'left';
    else bruce.facing = dy > 0 ? 'front' : 'back';
    setAnim(WALK[bruce.facing]);

    const speed = (bruceData.animations[bruce.anim].speed || 30) * depthScale(bruce.y);
    const step = Math.min(dist, speed * dt);
    const nx = bruce.x + dx / dist * step, ny = bruce.y + dy / dist * step;
    if (!blocked(nx, ny)) { bruce.x = nx; bruce.y = ny; return; }
    // Walked into an obstacle (planter, pole, teacher...): go around it, then carry on
    const b = SCENE.blockers.find(b => hits(b, nx, ny)) || SCENE.blockers.find(b => hits(b, nx, bruce.y));
    const detour = b && bruce.detours < 4 && aroundBlocker(b, dx, dy);
    if (detour) {
      bruce.path = [detour[1], bruce.target, ...bruce.path];
      bruce.target = detour[0]; bruce.detours++;
      return;
    }
    // Otherwise it's the edge of the ground: slide along it at full speed instead of stopping dead
    const sx = Math.sign(dx) * Math.min(Math.abs(dx), step), sy = Math.sign(dy) * Math.min(Math.abs(dy), step);
    if (Math.abs(dx) > 0.5 && !blocked(bruce.x + sx, bruce.y)) bruce.x += sx;
    else if (Math.abs(dy) > 0.5 && !blocked(bruce.x, bruce.y + sy)) bruce.y += sy;
    else { bruce.target = null; bruce.path = []; bruce.onArrive = null; setAnim(IDLE[bruce.facing]); }
  }
  // Two stops that take Bruce around blocker b: first out to one of its edges, then along that edge past it.
  // Travelling sideways he goes round the top or bottom; travelling up/down, round the left or right.
  function aroundBlocker(b, dx, dy) {
    const wk = SCENE.walk;
    const nearest = (cands, cur) => cands.filter(v => v !== null).sort((p, q) => Math.abs(p - cur) - Math.abs(q - cur))[0];
    if (Math.abs(dx) >= Math.abs(dy)) {
      const up = b.y - 1 >= topAt(b.x + b.w / 2) ? b.y - 1 : null, down = b.y + b.h + 1 <= wk.y1 ? b.y + b.h + 1 : null;
      const y = nearest([up, down], bruce.y);
      if (y === undefined) return null;
      const past = dx < 0 ? b.x - 4 : b.x + b.w + 4;
      return [{ x: bruce.x, y }, { x: Math.max(wk.x0, Math.min(wk.x1, past)), y }];
    }
    const left = b.x - 4 >= wk.x0 ? b.x - 4 : null, right = b.x + b.w + 4 <= wk.x1 ? b.x + b.w + 4 : null;
    const x = nearest([left, right], bruce.x);
    if (x === undefined) return null;
    const past = dy < 0 ? b.y - 1 : b.y + b.h + 1;
    return [{ x, y: bruce.y }, { x, y: Math.max(topAt(x), Math.min(wk.y1, past)) }];
  }

  // ---------- Climbing the fir tree ----------
  const tree = SCHOOL.tree;
  const canClimbTree = () => story.askedAboutCar && !inv.items.includes(tree.item);
  const overTree = (gx, gy) => gx >= tree.hit.x && gx < tree.hit.x + tree.hit.w && gy >= tree.hit.y && gy < tree.hit.y + tree.hit.h;
  function climbTree() {
    walkTo(tree.foot.x, tree.foot.y, () => { bruce.facing = 'back'; bruce.climb = { phase: 'up' }; bruce.anim = 'climb'; bruce.t = 0; });
  }
  function updateClimb(dt) {
    const c = bruce.climb, top = tree.foot.y - tree.halfway;
    const speed = bruceData.animations.climb.speed * depthScale(bruce.y);
    if (c.phase === 'up') {
      bruce.t += dt;
      bruce.lift = Math.min(top, bruce.lift + speed * dt);
      if (bruce.lift >= top) {                      // halfway up: he finds the car
        give(tree.item);
        say('bruce', tree.found);
        c.phase = 'found'; c.wait = 2;
      }
    } else if (c.phase === 'found') {             // hold on for a moment (frame stays still)
      if ((c.wait -= dt) <= 0) c.phase = 'down';
    } else {
      bruce.t += dt;
      bruce.lift = Math.max(0, bruce.lift - speed * 1.4 * dt);
      if (bruce.lift <= 0) { bruce.climb = null; bruce.facing = 'front'; setAnim(IDLE.front); }
    }
  }

  // ---------- Inventory ----------
  // Backpack button at the top right; click it to open a row of item slots under it.
  const inv = { items: [], open: false, hover: -1, bounce: 0 };
  const INV_BTN = { x: W - 24, y: 3, w: 20, h: 20 };
  const SLOT_W = 52, SLOT_H = 40, SLOTS = 4;
  const invPanel = () => {
    const n = Math.max(SLOTS, inv.items.length), w = n * SLOT_W + 6;
    return { x: W - w - 4, y: INV_BTN.y + INV_BTN.h + 3, w, h: SLOT_H + 6, n };
  };
  const inRect = (gx, gy, r) => gx >= r.x && gx < r.x + r.w && gy >= r.y && gy < r.y + r.h;
  function slotAt(gx, gy) {
    const p = invPanel();
    if (!inRect(gx, gy, p)) return -1;
    const i = Math.floor((gx - p.x - 3) / SLOT_W);
    return i >= 0 && i < p.n ? i : -1;
  }
  // Add ?items=rc_car (comma-separated) to the address to start with things in the backpack (handy for testing)
  for (const id of (new URLSearchParams(location.search).get('items') || '').split(',')) if (ITEMS[id]) inv.items.push(id);
  function setInvOpen(open) {
    inv.open = open; inv.hover = -1;
    status.textContent = open ? 'Click an item to use it.' : talk.active ? HINT_TALK : HINT_WALK;
  }
  function give(id) {
    if (!inv.items.includes(id)) inv.items.push(id);
    inv.bounce = 1;                                 // backpack hops to show something went in
  }
  function drawInventory() {
    const open = inv.open ? 'ui_backpack_open_00' : 'ui_backpack_00';
    const f = uiData.frames[open];
    const hop = inv.bounce > 0 ? Math.round(Math.abs(Math.sin(inv.bounce * Math.PI * 3)) * 3) : 0;
    ctx.drawImage(uiSheet, f.x, f.y, f.w, f.h, INV_BTN.x, INV_BTN.y - hop, f.w, f.h);
    if (!inv.open) return;
    const p = invPanel();
    ctx.fillStyle = '#1a1424'; ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#4a4170'; ctx.fillRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
    ctx.fillStyle = 'rgba(20, 16, 31, 0.95)'; ctx.fillRect(p.x + 2, p.y + 2, p.w - 4, p.h - 4);
    for (let i = 0; i < p.n; i++) {
      const sx = p.x + 3 + i * SLOT_W, sy = p.y + 3;
      ctx.fillStyle = i === inv.hover && inv.items[i] ? '#3a3356' : '#2a2440';
      ctx.fillRect(sx + 1, sy, SLOT_W - 2, SLOT_H);
      const item = ITEMS[inv.items[i]];
      if (item) {
        const icon = item.data.frames[item.icon];
        ctx.drawImage(item.img, icon.x, icon.y, icon.w, icon.h, sx + 2, sy + 2, icon.w, icon.h);
      }
    }
    // name of the item under the mouse, or a hint when the bag is empty
    const label = inv.items.length === 0 ? 'Nothing in here yet' : ITEMS[inv.items[inv.hover]]?.name;
    if (label) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = FONT; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillStyle = '#1a1424'; ctx.fillText(label, (p.x + p.w) * SCALE + 2, (p.y + p.h + 2) * SCALE + 2);
      ctx.fillStyle = '#ffffff'; ctx.fillText(label, (p.x + p.w) * SCALE, (p.y + p.h + 2) * SCALE);
      ctx.restore();
    }
  }

  // ---------- Teacher ----------
  const teacher = { ...SCHOOL.teacher, anim: 'idle', t: 0, talkLeft: 0 };
  // Her feet block Bruce so he walks around her, not through her
  SCHOOL.blockers.push({ x: teacher.x - 5, y: teacher.y - 3, w: 10, h: 4 });

  // ---------- The two girls ----------
  // They loop through their routine (pattycake, then dolls...) together. When one speaks,
  // both stop and she talks; then they go back to playing.
  const G = SCHOOL.girls;
  const girls = {
    list: G.girls.map(g => ({ ...g, anim: g.id + '_' + G.routine[0].anim, t: 0, talkLeft: 0 })),
    step: 0, stepT: 0,
  };
  // Their feet block Bruce
  SCHOOL.blockers.push({ x: G.girls[0].x - 5, y: G.girls[0].y - 3, w: G.girls[1].x - G.girls[0].x + 10, h: 4 });
  function updateGirls(dt) {
    const chatting = bubble && girls.list.some(g => g.id === bubble.who);
    for (const g of girls.list) {
      g.t += dt;
      if (g.talkLeft > 0) g.talkLeft -= dt;
      const want = chatting ? (g.talkLeft > 0 ? 'talk' : 'idle') : G.routine[girls.step].anim;
      if (g.anim !== g.id + '_' + want) { g.anim = g.id + '_' + want; g.t = 0; }
    }
    if (chatting) return;
    if ((girls.stepT += dt) >= G.routine[girls.step].secs) {     // switch game, both at the same moment
      girls.stepT = 0; girls.step = (girls.step + 1) % G.routine.length;
    }
  }
  // Bruce walks up beside them (whichever side he's on), and the girl nearest him speaks
  function visitGirls() {
    const [a, b] = girls.list;
    const left = bruce.x < (a.x + b.x) / 2;
    const spot = left ? { x: a.x - 16, y: a.y + 2 } : { x: b.x + 16, y: b.y + 2 };
    walkTo(Math.min(SCENE.walk.x1, spot.x), Math.min(SCENE.walk.y1, spot.y), () => {
      bruce.facing = left ? 'right' : 'left';
      say(left ? a.id : b.id, G.says);
    });
  }

  // ---------- Playground children ----------
  const PG = PLAYGROUND;
  const kid = (k, anim) => ({ flip: false, size: 1, ...k, anim: anim || k.id + '_idle', t: 0 });
  const setKid = (k, name) => { const a = k.id + '_' + name; if (k.anim !== a) { k.anim = a; k.t = 0; } };
  // Alex
  const alex = kid({ id: 'alex', x: PATH.alex.x, y: PATH.alex.y }, 'alex_play');
  PATH.blockers.push({ x: alex.x - 5, y: alex.y - 3, w: 10, h: 4 });
  function updateAlex(dt) {
    alex.t += dt;
    if (cut && cut.kind === 'alien') { alex.flip = true; return; }   // the ball scene moves him itself
    // when Bruce is standing right next to him he turns to face him; otherwise he plays with his figure
    const near = SCENE === PATH && !bruce.target && Math.abs(bruce.x - alex.x) < 24 && Math.abs(bruce.y - alex.y) < 8;
    if (near) alex.flip = bruce.x < alex.x;
    if (alex.talkLeft > 0) alex.talkLeft -= dt;
    setKid(alex, !near ? 'play' : alex.talkLeft > 0 ? 'side_talk' : 'side');
  }
  function visitAlex() {
    const side = bruce.x < alex.x ? -1 : 1;
    walkTo(alex.x + side * 16, alex.y + 2, () => {
      bruce.facing = side < 0 ? 'right' : 'left';
      setAnim(IDLE[bruce.facing]);
      if (bubble) return;                           // already chatting
      for (const line of story.ballGone ? PATH.alex.chatAfter : PATH.alex.chat) say(line.who, line.text);
    });
  }
  // Groups of children chatting: they take turns (routine step talk = which one, -1 = nobody), with pauses in between
  function chatGroup(cfg, scene) {
    for (const k of cfg.kids) scene.blockers.push({ x: k.x - 5, y: k.y - 3, w: 10, h: 4 });   // their feet block Bruce
    return { cfg, list: cfg.kids.map(k => kid(k)), step: 0, stepT: 0 };
  }
  function updateChatGroup(g, dt) {
    const r = g.cfg.routine;
    if ((g.stepT += dt) >= r[g.step].secs) { g.stepT = 0; g.step = (g.step + 1) % r.length; }
    g.list.forEach((k, i) => {
      k.t += dt;
      if (k.talkLeft > 0) { k.talkLeft -= dt; setKid(k, 'talk'); return; }     // talking to Bruce
      if (k.turned && !bubble) { k.flip = k.turned.flip; k.turned = null; }     // done: turn back to his friends
      setKid(k, r[g.step].talk === i ? 'talk' : 'idle');
    });
  }
  // Kids with a `says` line can be clicked: Bruce walks up beside them, they turn to him and say it
  const talkingKids = () => (SCENE === SCHOOL ? schoolKids.list : []).filter(k => k.says);
  const kidAt = (gx, gy) => talkingKids().find(k => overCharacter(k, kidsData, gx, gy));
  function visitKid(k) {
    const side = bruce.x < k.x ? -1 : 1;
    walkTo(k.x + side * 16, k.y + 2, () => {
      bruce.facing = side < 0 ? 'right' : 'left';
      setAnim(IDLE[bruce.facing]);
      if (!k.turned) k.turned = { flip: k.flip };
      k.flip = side < 0;                            // face Bruce
      say(k.id, k.says);
    });
  }
  const schoolKids = chatGroup(SCHOOL.chatters, SCHOOL);
  const updateChatters = dt => updateChatGroup(schoolKids, dt);

  // The ball game: phase 'wait' (ball at kid `from`'s feet) -> 'kick' -> 'roll' (across to the other kid) -> 'wait'...
  const BG = PG.ballGame;
  const ballGame = { kids: BG.kids.map(k => kid(k)), from: 0, phase: 'wait', t: 0, talking: false,
    ball: { x: 0, y: 0, anim: 'idle', t: 0 } };
  const ballBlockers = BG.kids.map(k => ({ x: k.x - 5, y: k.y - 3, w: 10, h: 4 }));
  PG.blockers.push(...ballBlockers);
  const ballSpot = i => { const k = ballGame.kids[i]; return { x: k.x + (i === 0 ? 8 : -8), y: k.y + 1 }; };
  Object.assign(ballGame.ball, ballSpot(0));
  function updateBallGame(dt) {
    const g = ballGame, b = g.ball, [k0, k1] = g.kids;
    for (const k of g.kids) { k.t += dt; if (k.talkLeft > 0) k.talkLeft -= dt; }
    b.t += dt;
    if (g.taken && !g.runOff && !cut && !bubble) {  // Bruce has said his line: off they go to the playground
      g.runOff = true;
      PG.blockers = PG.blockers.filter(b => !ballBlockers.includes(b));
      g.kids.forEach((k, i) => { k.loop = (i * BG.runGap) % BG.runLoop.length; });
    }
    if (g.runOff) {                                 // round and round the playground
      for (const k of g.kids) {
        const p = BG.runLoop[k.loop];
        if (runToward(k, p.x, p.y, dt)) k.loop = (k.loop + 1) % BG.runLoop.length;
      }
      return;
    }
    if (g.stolen) { for (const k of g.kids) setKid(k, 'idle'); return; }   // the RC car has their ball now
    if (g.talking) {                                // everything stops while they argue with Bruce
      if (!bubble && !talk.queue.length) { g.talking = false; for (const k of g.kids) { k.flip = k.homeFlip; } }
      for (const k of g.kids) setKid(k, k.talkLeft > 0 ? 'talk' : 'idle');
      b.anim = 'idle';
      return;
    }
    g.t += dt;
    const kicker = g.kids[g.from], to = 1 - g.from;
    if (g.phase === 'wait') {
      setKid(k0, 'idle'); setKid(k1, 'idle');
      if (g.t >= BG.waitSecs) { g.phase = 'kick'; g.t = 0; }
    } else if (g.phase === 'kick') {
      setKid(kicker, 'kick');
      if (g.t >= BG.kickSecs) { g.phase = 'roll'; g.t = 0; setKid(kicker, 'idle'); }
    } else {
      const a = ballSpot(g.from), z = ballSpot(to), k = Math.min(1, g.t / BG.rollSecs), e = 1 - (1 - k) * (1 - k);   // slows as it arrives
      b.x = a.x + (z.x - a.x) * e; b.y = a.y + (z.y - a.y) * e;
      const anim = z.x > a.x ? 'roll_right' : 'roll_left';
      if (b.anim !== anim) { b.anim = anim; b.t = 0; }
      if (k >= 1) { g.from = to; g.phase = 'wait'; g.t = 0; b.anim = 'idle'; }
    }
  }
  ballGame.kids.forEach(k => { k.homeFlip = k.flip; });
  const overBall = (gx, gy) => overCharacter(ballGame.ball, ballData, gx, gy - 1);
  const ballKidAt = (gx, gy) => SCENE !== PG || ballGame.stolen ? null
    : ballGame.kids.find(k => overCharacter(k, kidsData, gx, gy)) || (overBall(gx, gy) ? 'ball' : null);
  function visitBallKids(hit) {
    const g = ballGame;
    // whoever was clicked speaks first; clicking the ball picks the kid nearest Bruce
    const near = Math.abs(bruce.x - g.kids[0].x) < Math.abs(bruce.x - g.kids[1].x) ? 0 : 1;
    const i = hit === 'ball' ? near : g.kids.indexOf(hit), speaker = g.kids[i], other = g.kids[1 - i];
    const side = i === 0 ? -1 : 1;                  // stand on the outside, next to the speaker
    walkTo(speaker.x + side * 16, speaker.y + 2, () => {
      if (g.talking) return;
      bruce.facing = side < 0 ? 'right' : 'left'; setAnim(IDLE[bruce.facing]);
      g.talking = true;
      speaker.flip = side < 0;                      // turn to Bruce
      say(speaker.id, BG.lines[0]); say('bruce', BG.lines[1]); say(other.id, BG.lines[2]);
    });
  }
  // Tag: the leader runs the route, the chaser follows her
  const tag = { lead: kid(PG.tag.kids[0]), chase: kid(PG.tag.kids[1]), i: 0, rest: 0 };
  const runSpeed = k => kidsData.animations[k.id + '_run'].speed * depthScale(k.y) * k.size;
  function runToward(k, tx, ty, dt) {          // returns true when there
    const dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy);
    if (d < 1) return true;
    const step = Math.min(d, runSpeed(k) * dt);
    k.x += dx / d * step; k.y += dy / d * step;
    if (Math.abs(dx) > 0.5) k.flip = dx < 0;
    setKid(k, 'run');
    return false;
  }
  function updateTag(dt) {
    const { lead, chase } = tag, route = PG.tag.route;
    lead.t += dt; chase.t += dt;
    if (tag.rest > 0) { tag.rest -= dt; setKid(lead, 'idle'); lead.flip = chase.x < lead.x; }
    else if (runToward(lead, route[tag.i].x, route[tag.i].y, dt)) { tag.rest = route[tag.i].rest || 0; tag.i = (tag.i + 1) % route.length; }
    // the chaser stops a little way short of the leader
    const dx = lead.x - chase.x, dy = lead.y - chase.y, d = Math.hypot(dx, dy);
    if (d > PG.tag.gap) runToward(chase, lead.x - dx / d * (PG.tag.gap - 1), lead.y - dy / d * (PG.tag.gap - 1), dt * (tag.rest > 0 ? 1 : 0.93));
    else { setKid(chase, 'idle'); chase.flip = dx < 0; }
  }
  // Hopscotch: { jumper, phase: 'hop' | 'rest' | 'swap', i: square, dir: 1 out / -1 back, t }
  const HS = PG.hopscotch;
  const hop = { kids: HS.kids.map(k => kid(k)), jumper: 0, phase: 'hop', i: 0, dir: 1, t: 0 };
  hop.kids[0].x = HS.steps[0]; hop.kids[0].y = HS.y;
  hop.kids[1].x = HS.wait.x; hop.kids[1].y = HS.wait.y;
  function updateHopscotch(dt) {
    const j = hop.kids[hop.jumper], w = hop.kids[1 - hop.jumper];
    for (const k of hop.kids) k.t += dt;
    hop.t += dt;
    if (hop.phase === 'hop') {
      const k = Math.min(1, hop.t / HS.hopSecs), crouch = 0.3;
      const from = HS.steps[hop.i], to = HS.steps[hop.i + hop.dir];
      j.flip = hop.dir < 0;
      if (k < crouch) { setKid(j, 'crouch'); j.lift = 0; }
      else {                                          // in the air: arc over to the next square
        const a = (k - crouch) / (1 - crouch);
        setKid(j, 'air'); j.x = from + (to - from) * a; j.lift = Math.sin(Math.PI * a) * HS.height * depthScale(j.y);
      }
      if (k >= 1) {
        j.x = to; j.lift = 0; hop.i += hop.dir; hop.t = 0;
        if (hop.i === HS.steps.length - 1) hop.dir = -1;                         // turn round at the top
        else if (hop.i === 0) { hop.phase = 'rest'; setKid(j, 'idle'); j.flip = false; }
      }
      setKid(w, 'talk'); w.flip = j.x < w.x;          // cheering them on
    } else if (hop.phase === 'rest') {
      setKid(w, 'idle'); w.flip = j.x < w.x;
      if (hop.t >= HS.restSecs) { hop.phase = 'swap'; hop.t = 0; }
    } else {                                          // swap places at a gentle pace
      const a = runToward(j, HS.wait.x, HS.wait.y, dt * 0.45), b = runToward(w, HS.steps[0], HS.y, dt * 0.45);
      if (a) setKid(j, 'idle');
      if (b) setKid(w, 'idle');
      if (a && b) { hop.jumper = 1 - hop.jumper; hop.phase = 'hop'; hop.i = 0; hop.dir = 1; hop.t = 0; w.flip = false; j.flip = false; }
    }
  }
  const overAlex = (gx, gy) => overCharacter(alex, kidsData, gx, gy);

  // ---------- The RC car trick (use the car from the backpack at the playground) ----------
  // cut.phase: walk -> place -> drive -> wait (for the ball to roll past) -> knock -> back -> done
  let cut = null;
  const TR = BG.trick;
  function useItem(id) {
    if (talk.active || bruce.climb || fade || cut) return;
    if (id === 'rc_car' && SCENE === PG && !ballGame.stolen) {
      cut = { phase: 'walk', t: 0, car: null };
      walkTo(TR.stand.x, TR.stand.y, () => { bruce.facing = 'back'; setAnim(IDLE.back); cut.phase = 'place'; cut.t = 0; });
      return;
    }
    if (id === 'soccer_ball' && SCENE === PATH && !story.ballGone) { startAlienEvent(); return; }
    say('bruce', "I can't use that here.");
  }
  function driveCar(c, tx, ty, dt) {               // true when it gets there
    const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
    const anim = dx < -0.5 ? 'drive_left' : dx > 0.5 ? 'drive_right' : c.anim.replace('idle', 'drive');
    if (c.anim !== anim) { c.anim = anim; c.t = 0; }
    c.t += dt;
    if (d < 1) { c.anim = c.anim.replace('drive', 'idle'); return true; }
    const step = Math.min(d, TR.carSpeed * dt);
    c.x += dx / d * step; c.y += dy / d * step;
    return false;
  }
  function updateCutscene(dt) {
    if (!cut) return;
    cut.t += dt;
    if (cut.kind === 'alien') { updateAlien(dt); return; }
    const b = ballGame.ball, feet = { x: TR.stand.x + 7, y: TR.stand.y + 1 };   // lands at his feet, car side
    if (cut.phase === 'walk' && !bruce.target && Math.hypot(bruce.x - TR.stand.x, bruce.y - TR.stand.y) > 2) { cut = null; return; }   // couldn't get there
    if (cut.phase === 'place' && cut.t > 0.5) {     // puts the car down beside him
      inv.items = inv.items.filter(i => i !== 'rc_car');
      cut.car = { x: TR.stand.x + 12, y: TR.stand.y, anim: 'idle_left', t: 0, size: TR.carSize };
      cut.phase = 'drive'; cut.t = 0;
    } else if (cut.phase === 'drive' && cut.t > 0.4) {
      if (driveCar(cut.car, TR.block.x, TR.block.y, dt)) { cut.phase = 'wait'; cut.t = 0; }
    } else if (cut.phase === 'wait') {              // sits on the ball's path until the ball rolls into it
      if (ballGame.phase === 'roll' && Math.abs(b.x - TR.block.x) < 5) {
        ballGame.stolen = true;
        cut.from = { x: b.x, y: b.y }; cut.phase = 'knock'; cut.t = 0;
      }
    } else if (cut.phase === 'knock') {             // the ball bounces off the car, back to Bruce
      const k = Math.min(1, cut.t / TR.knockSecs), e = 1 - (1 - k) * (1 - k);
      b.x = cut.from.x + (feet.x - cut.from.x) * e; b.y = cut.from.y + (feet.y - cut.from.y) * e;
      const anim = feet.x < cut.from.x ? 'roll_left' : 'roll_right';
      if (k < 1) { if (b.anim !== anim) { b.anim = anim; b.t = 0; } }
      else { b.anim = 'idle'; cut.phase = 'back'; cut.t = 0; }
    } else if (cut.phase === 'back') {              // drive the car back to him
      if (driveCar(cut.car, TR.stand.x + 12, TR.stand.y, dt)) { cut.phase = 'done'; cut.t = 0; }
    } else if (cut.phase === 'done' && cut.t > 0.3) {  // picks them both up
      ballGame.taken = true; cut.car = null;
      give('soccer_ball'); give('rc_car');
      bruce.facing = 'front'; setAnim(IDLE.front);
      say('bruce', TR.says);
      cut = null;
    }
  }

  // ---------- Giving Alex the ball, and the aliens taking it (on the path) ----------
  // cut.phase: walk -> give -> (wait -> kick -> roll) x passes -> swoop -> beam -> pop -> leave
  const EV = PATH.ballEvent;
  let pathBall = null;                              // the ball while it's on the path: { x, y, lift, anim, t }
  let shipPart = null;                              // the bit of the saucer that fell off: { x, y, lift, vx, vl, bounced }
  const bruceBallSpot = () => ({ x: EV.bruceSpot.x + 7, y: EV.bruceSpot.y + 1 });
  const alexBallSpot = () => ({ x: alex.x - 7, y: alex.y + 1 });
  function startAlienEvent() {
    cut = { kind: 'alien', phase: 'walk', t: 0 };
    walkTo(EV.bruceSpot.x, EV.bruceSpot.y, () => { bruce.facing = 'right'; setAnim(IDLE.right); cut.phase = 'give'; cut.t = 0; });
  }
  const easeOut = k => 1 - (1 - k) * (1 - k), easeIn = k => k * k;
  function updateAlien(dt) {
    const c = cut, b = pathBall;
    const go = phase => { c.phase = phase; c.t = 0; };
    if (b) b.t += dt;
    if (c.phase === 'walk') {
      if (!bruce.target && Math.hypot(bruce.x - EV.bruceSpot.x, bruce.y - EV.bruceSpot.y) > 2) cut = null;   // couldn't get there
    } else if (c.phase === 'give' && c.t > 0.3) {   // puts the ball down to play
      inv.items = inv.items.filter(i => i !== 'soccer_ball');
      pathBall = { ...bruceBallSpot(), lift: 0, anim: 'idle', t: 0 };
      c.kicker = 'bruce'; c.passes = 0; setKid(alex, 'side');
      go('wait');
    } else if (c.phase === 'wait' && c.t >= EV.waitSecs) {
      go('kick');
    } else if (c.phase === 'kick') {
      if (c.kicker === 'bruce') setAnim('kick_right'); else setKid(alex, 'kick');
      if (c.t >= EV.kickSecs) {
        setAnim(IDLE.right); setKid(alex, 'side');
        const last = c.passes === EV.passes, to = c.kicker === 'bruce' ? alexBallSpot() : bruceBallSpot();
        const mid = { x: (bruceBallSpot().x + alexBallSpot().x) / 2, y: bruceBallSpot().y };
        c.from = { x: b.x, y: b.y }; c.to = last ? mid : to; c.last = last;
        go('roll');
      }
    } else if (c.phase === 'roll') {
      const k = Math.min(1, c.t / (c.last ? EV.rollSecs * 0.8 : EV.rollSecs)), e = easeOut(k);
      b.x = c.from.x + (c.to.x - c.from.x) * e; b.y = c.from.y + (c.to.y - c.from.y) * e;
      const anim = c.to.x > c.from.x ? 'roll_right' : 'roll_left';
      if (b.anim !== anim) { b.anim = anim; b.t = 0; }
      if (k >= 1) {
        b.anim = 'idle';
        if (c.last) { ufo = null; c.ufo = { ...EV.swoopFrom, s: EV.farSize }; go('swoop'); }   // here they come!
        else { c.passes++; c.kicker = c.kicker === 'bruce' ? 'alex' : 'bruce'; go('wait'); }
      }
    } else if (c.phase === 'swoop') {               // down from behind the cloud to hover over the ball
      const k = Math.min(1, c.t / EV.swoopSecs), e = easeOut(k);
      c.ufo.x = EV.swoopFrom.x + (b.x - EV.swoopFrom.x) * e;
      c.ufo.y = EV.swoopFrom.y + (b.y - EV.hoverHeight - EV.swoopFrom.y) * e;
      c.ufo.s = EV.farSize + (1 - EV.farSize) * e;
      if (k >= 1) { bruce.facing = 'front'; setAnim(IDLE.front); go('beam'); }
    } else if (c.phase === 'beam') {                // tractor beam lifts the ball up into the saucer
      c.ufo.y = b.y - EV.hoverHeight + Math.sin(c.t * 4) * 1;
      const k = Math.max(0, Math.min(1, (c.t - 0.4) / (EV.beamSecs - 0.4)));
      b.lift = k * (EV.hoverHeight - 16);           // up into the hatch underneath
      if (c.t >= EV.beamSecs) { pathBall = null; go('pop'); }
    } else if (c.phase === 'pop') {                 // oops: a little piece of the hull pops off and drops
      c.ufo.shake = c.t < 0.5 ? Math.sin(c.t * 60) * 1.5 : 0;
      if (!shipPart && c.t > 0.3) {
        const groundY = EV.partGround;
        shipPart = { x: c.ufo.x + 30, y: groundY, lift: groundY - (c.ufo.y + 9), vx: EV.partPush, vl: 30, anim: 'part', t: 0, size: 1.6 };
      }
      if (shipPart && shipPart.landed && c.t > 1.6) go('leave');
    } else if (c.phase === 'leave') {               // zooms back behind the cloud
      const k = Math.min(1, c.t / EV.leaveSecs), e = easeIn(k);
      if (!c.hoverAt) c.hoverAt = { x: c.ufo.x, y: c.ufo.y };
      c.ufo.x = c.hoverAt.x + (EV.swoopFrom.x - c.hoverAt.x) * e;
      c.ufo.y = c.hoverAt.y + (EV.swoopFrom.y - c.hoverAt.y) * e;
      c.ufo.s = 1 - (1 - EV.farSize) * e;
      if (k >= 1) { story.ballGone = true; setKid(alex, 'play'); cut = null; }
    }
  }
  function updateShipPart(dt) {                     // falls, bounces once, then lies on the ground
    const p = shipPart;
    if (!p || p.landed) return;
    p.vl -= 150 * dt; p.lift += p.vl * dt; p.x += p.vx * dt;
    if (p.lift <= 0) {
      p.lift = 0;
      if (!p.bounced) { p.bounced = true; p.vl = 18; p.vx *= 0.5; } else p.landed = true;
    }
  }
  // Tractor beam: a flickering pale cone from the saucer down to the ground, with bands rising up it
  function drawBeam(ux, uy, gx, gy, t) {
    ctx.save();
    ctx.globalAlpha = 0.3 + 0.08 * Math.sin(t * 30);
    ctx.fillStyle = '#fff3a0';
    const top = uy + 17;                            // the glowing emitter under the saucer
    ctx.beginPath(); ctx.moveTo(ux - 10, top); ctx.lineTo(ux + 10, top); ctx.lineTo(gx + 14, gy); ctx.lineTo(gx - 14, gy); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.45; ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      const k = (t * 1.2 + i / 5) % 1, y = gy - (gy - top) * k, half = 10 + 4 * (1 - k);
      ctx.fillRect(Math.round(gx - half), Math.round(y), Math.round(half * 2), 1);
    }
    ctx.restore();
  }

  // ---------- The flying saucer ----------
  let ufo = null;                                   // { t } while it's flying
  const launchUfo = () => { ufo = { t: 0 }; };
  function updateUfo(dt) { if (ufo && (ufo.t += dt) > PATH.ufo.crossSecs + PATH.ufo.zoomSecs) ufo = null; }
  function drawUfo() {
    if (!ufo || !SCENE.ufo) return;
    const u = SCENE.ufo, ease = k => k * k;
    let x, y, s;
    if (ufo.t < u.crossSecs) {                     // straight across, bobbing a little
      const k = ufo.t / u.crossSecs;
      x = u.from.x + (u.turn.x - u.from.x) * k; y = u.from.y + (u.turn.y - u.from.y) * k + Math.sin(ufo.t * 9) * 1.5; s = u.size;
    } else {                                       // zooms away, getting smaller fast
      const k = ease(Math.min(1, (ufo.t - u.crossSecs) / u.zoomSecs));
      x = u.turn.x + (u.away.x - u.turn.x) * k; y = u.turn.y + (u.away.y - u.turn.y) * k; s = u.size * (1 - k * (1 - u.endSize));
    }
    drawUfoAt(x, y, s, ufo.t);
  }
  function drawUfoAt(x, y, s, t) {
    const a = ufoData.animations.fly, f = ufoData.frames[a.frames[Math.floor(t * a.fps) % a.frames.length]];
    ctx.drawImage(ufoSheet, f.x, f.y, f.w, f.h, x - f.pivot.x * s, y - f.pivot.y * s, f.w * s, f.h * s);
  }
  if (SCENE.ufo) launchUfo();

  // ---------- Moving between scenes ----------
  let fade = null;                                  // { phase: 'out' | 'in', t, exit } while the screen fades
  const FADE_SECS = 0.3;
  let pointer = { x: 0, y: 0 }, hoverExit = null;
  const exitAt = (gx, gy) => SCENE.exits.find(e => inRect(gx, gy, e.hit)) || null;
  function useExit(e) {
    walkTo(e.foot.x, e.foot.y, () => { bruce.facing = e.face; setAnim(IDLE[e.face]); fade = { phase: 'out', t: 0, exit: e }; });
  }
  function updateFade(dt) {
    if (!fade) return;
    fade.t += dt;
    if (fade.t < FADE_SECS) return;
    if (fade.phase === 'in') { fade = null; return; }
    // screen is black: swap scenes and put Bruce at the way in
    const e = fade.exit;
    SCENE = SCENES[e.to];
    bruce.x = e.arrive.x; bruce.y = e.arrive.y;
    talk.queue = []; bubble = null; marker = null; hoverExit = null;
    walkTo(e.walkIn.x, e.walkIn.y);
    fade = { phase: 'in', t: 0 };
    if (SCENE.ufo) launchUfo();
  }
  function drawFade() {
    if (!fade) return;
    const k = Math.min(1, fade.t / FADE_SECS);
    ctx.fillStyle = '#000'; ctx.globalAlpha = fade.phase === 'out' ? k : 1 - k;
    ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  }
  // name of the place under the mouse, e.g. "Playground"
  function drawExitLabel() {
    if (!hoverExit || fade) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    const tw = ctx.measureText(hoverExit.label).width / SCALE;
    const x = Math.max(tw / 2 + 2, Math.min(W - tw / 2 - 2, pointer.x)) * SCALE, y = Math.max(10, pointer.y - 4) * SCALE;
    ctx.fillStyle = '#1a1424'; ctx.fillText(hoverExit.label, x + 2, y + 2);
    ctx.fillStyle = '#ffd23f'; ctx.fillText(hoverExit.label, x, y);
    ctx.restore();
  }

  // ---------- Conversation ----------
  // Lines are queued up and shown one at a time in speech bubbles. When the queue runs out
  // during a conversation, the choice menu appears at the bottom of the screen.
  const HINT_WALK = 'Click the ground to walk Bruce there. Click people to talk to them.';
  const HINT_TALK = 'Pick what Bruce says. Click to skip a line.';
  const talk = { active: false, menu: false, queue: [], hover: -1, asked: new Set() };
  let bubble = null;   // { who: 'bruce' | 'teacher', text, left }
  const menuOptions = () => [...teacher.topics.map(t => t.ask), 'Leave'];

  function nextLine() {
    const line = talk.queue.shift();
    if (!line) { bubble = null; talk.menu = talk.active; return; }
    bubble = { ...line, left: 1.4 + line.text.length * 0.06 };   // longer lines stay up longer
    if (line.who === 'teacher') { teacher.anim = 'talk'; teacher.t = 0; teacher.talkLeft = 0.6 + line.text.length * 0.04; }
    const girl = girls.list.find(g => g.id === line.who);
    if (line.who === 'alex') alex.talkLeft = 0.6 + line.text.length * 0.04;
    const chatter = [...ballGame.kids, ...schoolKids.list].find(k => k.id === line.who);
    if (chatter) chatter.talkLeft = 0.6 + line.text.length * 0.04;
    if (girl) { girl.talkLeft = 0.6 + line.text.length * 0.04; girl.t = 0; }
  }
  // A line said outside a conversation (no menu afterwards)
  function say(who, text) {
    talk.queue.push({ who, text });
    if (!bubble) nextLine();
  }
  function startConversation() {
    talk.active = true; talk.menu = false;
    talk.queue = [{ who: 'teacher', text: teacher.greeting }];
    status.textContent = HINT_TALK;
    nextLine();
  }
  function choose(i) {
    talk.menu = false; talk.hover = -1;
    const topic = teacher.topics[i];
    if (!topic) {                                    // Leave
      talk.active = false; bubble = null;
      status.textContent = HINT_WALK;
      return;
    }
    talk.asked.add(i);
    if (topic.id === 'car') story.askedAboutCar = true;   // now he can climb the tree
    talk.queue = [{ who: 'bruce', text: topic.ask }, { who: 'teacher', text: topic.answer }];
    nextLine();
  }
  function updateTeacher(dt) {
    teacher.t += dt;
    if (teacher.talkLeft > 0 && (teacher.talkLeft -= dt) <= 0) { teacher.anim = 'idle'; teacher.t = 0; }
  }
  function updateBubble(dt) { if (bubble && (bubble.left -= dt) <= 0) nextLine(); }
  // Walk Bruce up beside her (on whichever side he's coming from), face her, then she speaks
  function talkToTeacher() {
    const side = bruce.x < teacher.x ? -1 : 1;
    walkTo(teacher.x + side * 17, teacher.y + 2, () => {
      bruce.facing = side < 0 ? 'right' : 'left';
      setAnim(IDLE[bruce.facing]);
      startConversation();
    });
  }

  // ---------- Drawing characters ----------
  // Works out where a character's current frame goes on screen (scaled for depth)
  function placeFrame(who, data) {
    const a = data.animations[who.anim];
    const n = a.frames.length;
    const f = data.frames[a.frames[((Math.floor(who.t * a.fps) % n) + n) % n]];
    const pv = f.pivot || data.pivot;
    const s = depthScale(who.y) * (who.size || 1);
    // when the frame is drawn mirrored, the pivot is measured from the other edge
    const px = a.flipX !== !!who.flip ? f.w - pv.x : pv.x;
    return { a, f, s, w: f.w * s, h: f.h * s, x: who.x - px * s, y: who.y - (who.lift || 0) - pv.y * s };
  }
  function drawCharacter(who, data, img, shadowW) {
    const { a, f, s, w, h, x, y } = placeFrame(who, data);
    // soft shadow at the feet
    ctx.fillStyle = 'rgba(20, 16, 30, 0.28)';
    ctx.beginPath(); ctx.ellipse(who.x, who.y, shadowW * s, 2 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    // who.flip mirrors a character that faces the other way (e.g. the second girl)
    if (a.flipX !== !!who.flip) { ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, w, h); }
    else ctx.drawImage(img, f.x, f.y, f.w, f.h, x, y, w, h);
    ctx.restore();
  }
  const overCharacter = (who, data, gx, gy) => {
    const r = placeFrame(who, data);
    return gx >= r.x + 1 && gx <= r.x + r.w - 1 && gy >= r.y && gy <= who.y + 1;
  };
  const overTeacher = (gx, gy) => overCharacter(teacher, teacherData, gx, gy);
  const overGirls = (gx, gy) => girls.list.some(g => overCharacter(g, girlsData, gx, gy));

  // Who can have a speech bubble, and which sprite data to measure their head from
  const SPEAKERS = {
    bruce: { obj: bruce, data: () => bruceData },
    teacher: { obj: teacher, data: () => teacherData },
    girl_a: { obj: girls.list[0], data: () => girlsData },
    girl_b: { obj: girls.list[1], data: () => girlsData },
    alex: { obj: alex, data: () => kidsData },
    ...Object.fromEntries([...ballGame.kids, ...schoolKids.list].map(k => [k.id, { obj: k, data: () => kidsData }])),
  };

  // Speech bubble: chunky pixel box in game pixels, text drawn at full resolution for readability
  const FONT = 'bold 18px Verdana, sans-serif';
  const LINE_H = 7;                                     // game pixels per line of text
  // Splits text into lines no wider than maxW game pixels
  function wrap(text, maxW) {
    const lines = [];
    let cur = '';
    for (const word of text.split(' ')) {
      const test = cur ? cur + ' ' + word : word;
      if (cur && ctx.measureText(test).width / SCALE > maxW) { lines.push(cur); cur = word; }
      else cur = test;
    }
    lines.push(cur);
    return lines;
  }
  function drawBubble() {
    if (!bubble) return;
    const sp = SPEAKERS[bubble.who], who = sp.obj;
    const head = placeFrame(who, sp.data()).y;
    ctx.font = FONT;
    const lines = wrap(bubble.text, 120);
    const tw = Math.ceil(Math.max(...lines.map(l => ctx.measureText(l).width)) / SCALE);
    const bw = tw + 10, bh = lines.length * LINE_H + 5;
    const bx = Math.round(Math.max(2, Math.min(W - bw - 2, who.x - bw / 2)));
    const by = Math.round(Math.max(2, head - bh - 6));
    ctx.globalAlpha = Math.min(1, bubble.left * 3);    // quick fade at the end
    const ink = '#1a1424';
    ctx.fillStyle = ink;                                // outline, corners cut for a rounded look
    ctx.fillRect(bx + 1, by, bw - 2, bh); ctx.fillRect(bx, by + 1, bw, bh - 2);
    ctx.fillStyle = '#fffdf4';
    ctx.fillRect(bx + 2, by + 1, bw - 4, bh - 2); ctx.fillRect(bx + 1, by + 2, bw - 2, bh - 4);
    const tx = Math.round(who.x) - 1;                   // tail pointing down at the speaker's head
    ctx.fillStyle = ink; ctx.fillRect(tx - 1, by + bh - 1, 5, 2); ctx.fillRect(tx, by + bh + 1, 3, 2); ctx.fillRect(tx + 1, by + bh + 3, 1, 1);
    ctx.fillStyle = '#fffdf4'; ctx.fillRect(tx, by + bh - 1, 3, 1); ctx.fillRect(tx + 1, by + bh, 1, 2);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, (bx + bw / 2) * SCALE, (by + 3 + i * LINE_H + LINE_H / 2) * SCALE + 1));
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // Choice menu: dark panel along the bottom of the screen, one option per row
  const MENU_ROW = 10, MENU_PAD = 3;
  const menuTop = () => H - menuOptions().length * MENU_ROW - MENU_PAD * 2;
  function menuIndexAt(gx, gy) {
    const i = Math.floor((gy - menuTop() - MENU_PAD) / MENU_ROW);
    return i >= 0 && i < menuOptions().length ? i : -1;
  }
  function drawMenu() {
    if (!talk.menu) return;
    const top = menuTop();
    ctx.fillStyle = 'rgba(20, 16, 31, 0.92)'; ctx.fillRect(0, top, W, H - top);
    ctx.fillStyle = '#4a4170'; ctx.fillRect(0, top, W, 1);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    menuOptions().forEach((text, i) => {
      // hovered = white, already asked = dimmer, otherwise light blue
      ctx.fillStyle = i === talk.hover ? '#ffffff' : talk.asked.has(i) ? '#7d8fb8' : '#9fd4ff';
      ctx.fillText((i === talk.hover ? '> ' : '  ') + text, 8 * SCALE, (top + MENU_PAD + i * MENU_ROW + MENU_ROW / 2) * SCALE + 1);
    });
    ctx.restore();
  }

  // ---------- Input ----------
  let marker = null;
  const toGame = e => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
  };
  canvas.addEventListener('pointermove', e => {
    const [gx, gy] = toGame(e);
    pointer = { x: gx, y: gy }; hoverExit = null;
    const hand = on => { canvas.style.cursor = on ? 'pointer' : 'default'; };
    if (inRect(gx, gy, INV_BTN)) return hand(true);
    if (inv.open) { inv.hover = slotAt(gx, gy); return hand(false); }
    if (talk.active) {
      talk.hover = talk.menu ? menuIndexAt(gx, gy) : -1;
      return hand(talk.hover >= 0);
    }
    if (bruce.climb || fade || cut) return hand(false);
    const school = SCENE === SCHOOL;
    if (kidAt(gx, gy) || ballKidAt(gx, gy)) return hand(true);
    if (school && (overTeacher(gx, gy) || overGirls(gx, gy) || overTree(gx, gy))) return hand(true);
    if (SCENE === PATH && overAlex(gx, gy)) return hand(true);
    hoverExit = exitAt(gx, gy);
    hand(!!hoverExit);
  });
  canvas.addEventListener('pointerdown', e => {
    const [gx, gy] = toGame(e);
    // Backpack button opens/closes the inventory. While it's open, clicking outside it just closes it.
    if (inRect(gx, gy, INV_BTN)) { setInvOpen(!inv.open); return; }
    if (inv.open) {                        // click an item to use it; click anywhere else to close the bag
      const id = inv.items[slotAt(gx, gy)];
      setInvOpen(false);
      if (id) useItem(id);
      return;
    }
    if (bruce.climb || fade || cut) return;       // no walking off while he's up the tree or the scene is changing
    if (talk.active) {                     // while talking, clicks pick an option or skip the current line
      if (talk.menu) { const i = menuIndexAt(gx, gy); if (i >= 0) choose(i); }
      else if (bubble) nextLine();
      return;
    }
    const school = SCENE === SCHOOL;
    if (SCENE === PATH && overAlex(gx, gy)) { visitAlex(); marker = null; return; }
    const bk = ballKidAt(gx, gy);
    if (bk) { visitBallKids(bk); marker = null; return; }
    const k = kidAt(gx, gy);
    if (k) { visitKid(k); marker = null; return; }
    if (school && overTeacher(gx, gy)) { talkToTeacher(); marker = null; return; }
    if (school && overGirls(gx, gy)) { visitGirls(); marker = null; return; }
    const exit = exitAt(gx, gy);
    if (exit) { useExit(exit); marker = null; return; }
    if (school && overTree(gx, gy)) {
      marker = null;
      if (canClimbTree()) climbTree();
      else walkTo(tree.foot.x, tree.foot.y, () => { bruce.facing = 'back'; say('bruce', story.askedAboutCar ? tree.done : tree.notYet); });
      return;
    }
    const wk = SCENE.walk;
    // Clicking the sky or a wall walks him to the nearest spot on the ground
    const tx = Math.max(wk.x0, Math.min(wk.x1, gx)), ty = Math.max(topAt(tx) + 0.5, Math.min(wk.y1, gy));
    walkTo(tx, ty);
    marker = { x: tx, y: ty, life: 0.6 };
  });

  // ---------- Loop ----------
  function render() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(SCENE.bg, 0, 0);
    if (marker) {
      ctx.globalAlpha = Math.min(1, marker.life * 2);
      ctx.fillStyle = '#ffd23f';
      const mx = Math.round(marker.x), my = Math.round(marker.y);
      ctx.fillRect(mx - 2, my, 5, 1); ctx.fillRect(mx, my - 1, 1, 3);
      ctx.globalAlpha = 1;
    }
    // Whoever's feet are further back is drawn first
    const people = [{ y: bruce.y, draw: () => drawCharacter(bruce, bruceData, sheet, 7) }];
    if (SCENE === SCHOOL) people.push(
      { y: teacher.y, draw: () => drawCharacter(teacher, teacherData, teacherSheet, 6) },
      ...girls.list.map(g => ({ y: g.y, draw: () => drawCharacter(g, girlsData, girlsSheet, 8) })),
      ...schoolKids.list.map(k => ({ y: k.y, draw: () => drawCharacter(k, kidsData, kidsSheet, 7) })));
    else if (SCENE === PATH) people.push({ y: alex.y, draw: () => drawCharacter(alex, kidsData, kidsSheet, 7) },
      ...(pathBall ? [{ y: pathBall.y, draw: () => drawCharacter(pathBall, ballData, ballSheet, 4 * Math.max(0.3, 1 - pathBall.lift / 30)) }] : []),
      ...(shipPart ? [{ y: shipPart.y, draw: () => drawCharacter(shipPart, ufoData, ufoSheet, 3) }] : []));
    else if (SCENE === PG) people.push(...[...ballGame.kids, tag.lead, tag.chase, ...hop.kids].map(k => ({ y: k.y, draw: () => drawCharacter(k, kidsData, kidsSheet, 7) })),
      ...(ballGame.taken ? [] : [{ y: ballGame.ball.y, draw: () => drawCharacter(ballGame.ball, ballData, ballSheet, 4) }]),
      ...(cut && cut.car ? [{ y: cut.car.y, draw: () => drawCharacter(cut.car, ITEMS.rc_car.data, ITEMS.rc_car.img, 6) }] : []));
    people.sort((p, q) => p.y - q.y);
    drawUfo();                                      // in the sky, behind everyone
    if (cut && cut.ufo && SCENE === PATH) {         // the saucer coming down for the ball
      const u = cut.ufo;
      if (cut.phase === 'beam') drawBeam(u.x, u.y, pathBall.x, pathBall.y, cut.t);
      drawUfoAt(u.x + (u.shake || 0), u.y, u.s, cut.t);
    }
    for (const p of people) p.draw();
    for (const o of SCENE.occl) if (bruce.y < o.base) ctx.drawImage(o.img, o.x, o.y);
    drawBubble();
    drawMenu();
    drawExitLabel();
    drawInventory();
    drawFade();
  }

  let last = performance.now();
  function frame(now) {
    // The first rAF timestamp can be a little earlier than `last`, so never let dt go negative
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    updateBruce(dt);
    updateTeacher(dt);
    updateGirls(dt);
    updateBubble(dt);
    updateAlex(dt);
    updateChatters(dt);
    updateBallGame(dt);
    updateCutscene(dt);
    updateShipPart(dt);
    updateTag(dt);
    updateHopscotch(dt);
    updateFade(dt);
    updateUfo(dt);
    if (marker && (marker.life -= dt) <= 0) marker = null;
    if (inv.bounce > 0) inv.bounce = Math.max(0, inv.bounce - dt);
    render();
    requestAnimationFrame(frame);
  }
  status.textContent = HINT_WALK;
  requestAnimationFrame(frame);
})();
