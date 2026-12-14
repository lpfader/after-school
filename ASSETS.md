# Asset catalogue: After School

Every piece of art in the game is listed here. If you add or rename a file, update this catalogue.

## Folder layout

```
after_school_game/
├── ASSETS.md                  ← this catalogue
├── assets/
│   ├── backgrounds/           ← one image per scene (320×200)
│   └── sprites/
│       └── <character>/       ← one folder per character
│           ├── <character>.png      sprite sheet: the game loads this
│           ├── <character>.json     frame positions + animations
│           ├── <character>@4x.png   enlarged copy for viewing only
│           └── frames/              each frame as its own file, for editing
└── tools/                     ← scripts that draw the art
```

## Naming rules

| Kind | Pattern | Example |
| --- | --- | --- |
| Background | `bg_<scene>.png` | `bg_school.png` |
| Sprite sheet | `<character>.png` + `<character>.json` | `bruce.png`, `bruce.json` |
| Single frame | `<character>_<view>_<action>_<NN>.png` | `bruce_side_walk_02.png` |
| Viewing copy | same name + `@4x` | `bg_school@4x.png` |

- **view** is `front`, `back` or `side` for characters. Side frames always face **right**, and the game mirrors them for left.
- Items use **view** `world` (or `side`) for how they look lying in a scene, and `icon` for the inventory picture.
- **Every inventory icon is 48×36**, so the inventory bar lines up.
- **action** is `idle`, `walk`, `talk`, `blink`, and so on.
- **NN** is a two-digit frame number starting at `00`.
- Use lowercase with underscores only, no spaces.
- `@4x` files are for looking at. The game never loads them.

## Backgrounds

| File | Size | Scene | Made by |
| --- | --- | --- | --- |
| `assets/backgrounds/bg_school.png` | 320×200 | School pickup at 3:15 PM, the opening scene | `tools/draw-school.js` |
| `assets/backgrounds/bg_school@4x.png` | 1280×800 | Viewing copy | `tools/draw-school.js` |
| `assets/backgrounds/bg_path.png` | 320×200 | The path round the side of the school: plain pavement beside a long brick wall. The school is off the left edge, the playground off the right. The flying saucer flies over here | `tools/draw-path.js` |
| `assets/backgrounds/bg_path@4x.png` | 1280×800 | Viewing copy | `tools/draw-path.js` |
| `assets/backgrounds/bg_playground.png` | 320×200 | The playground behind the school, drawn from Lewis's sketch: a grass field at the back with a strip of sky, the playground on black rubber ground (ladder up to a slide tower, and swings), a curved brick ledge, and pavement in front where Bruce walks. The path back to the school is off the left edge | `tools/draw-playground.js` |
| `assets/backgrounds/bg_playground@4x.png` | 1280×800 | Viewing copy | `tools/draw-playground.js` |

## Characters

### Bruce (player character)

Short dark-blond hair, navy sweater, blue jeans, green sneakers.

- **Sheet:** `assets/sprites/bruce/bruce.png` (182×150, 15 frames, 1px gap around each frame)
- **Data:** `assets/sprites/bruce/bruce.json`
- **Frame size:** 24×48
- **Pivot:** (12, 46), the point between his feet. Put this point on the spot where he's standing.

**Frames**

| Frame | View | What it is |
| --- | --- | --- |
| `bruce_front_idle_00` | front | Standing, facing the player |
| `bruce_front_blink_00` | front | Eyes closed |
| `bruce_front_talk_00` | front | Mouth open |
| `bruce_front_walk_00` | front | Walking toward the player, left foot up |
| `bruce_front_walk_01` | front | Walking toward the player, right foot up |
| `bruce_back_idle_00` | back | Standing, facing away |
| `bruce_back_walk_00` | back | Walking away, left foot up |
| `bruce_back_walk_01` | back | Walking away, right foot up |
| `bruce_side_idle_00` | side | Standing, facing right |
| `bruce_side_walk_00` | side | Walk: front foot forward |
| `bruce_side_walk_01` | side | Walk: passing, body up |
| `bruce_side_walk_02` | side | Walk: other foot forward |
| `bruce_side_walk_03` | side | Walk: passing, body up |
| `bruce_back_climb_00` | back | Climbing: left hand high, right foot up |
| `bruce_back_climb_01` | back | Climbing: right hand high, left foot up |

**Animations** (defined in `bruce.json`)

| Animation | Frames | FPS | Mirrored |
| --- | --- | --- | --- |
| `idle_front` | idle ×7, then blink | 8 | no |
| `idle_back` | back idle | 8 | no |
| `idle_right` | side idle | 8 | no |
| `idle_left` | side idle | 8 | yes |
| `walk_right` | side walk 00–03 | 10 | no |
| `walk_left` | side walk 00–03 | 10 | yes |
| `walk_toward` | front walk 00, idle, 01, idle | 10 | no |
| `walk_away` | back walk 00, idle, 01, idle | 10 | no |
| `climb` | back climb 00, 01 (speed 22) | 4 | no |
| `kick_right` / `kick_left` | side walk 00 (leg forward) | 1 | left: yes |
| `talk` | talk / idle mix | 8 | no |

### Teacher

Bruce's teacher. Slim, with an oval face, a black top and trousers, long, smooth, straight black hair (one even colour, no parting), and light olive skin. She stands under the blue canopy by the entrance, so she only needs a front view.

- **Sheet:** `assets/sprites/teacher/teacher.png` (78×68, 3 frames, 1px gap around each frame)
- **Data:** `assets/sprites/teacher/teacher.json`
- **Frame size:** 24×66 (she's taller than Bruce: he's 48)
- **Pivot:** (12, 64), the point between her feet
- **Made by:** `tools/draw-teacher.js`

| Frame | What it is |
| --- | --- |
| `teacher_front_idle_00` | Standing, small smile |
| `teacher_front_blink_00` | Eyes closed |
| `teacher_front_talk_00` | Mouth open |

| Animation | Frames | FPS |
| --- | --- | --- |
| `idle` | idle ×11, then blink | 8 |
| `talk` | talk / idle mix | 8 |

### The two girls

Two little friends sitting cross-legged on the ground at the bottom right of the school scene, playing together. Both are on one sheet.

- `girl_a`: Black girl with shoulder-length dreadlocks, yellow dress, pink shoes, holding a doll in a pink dress
- `girl_b`: Irish girl, fair skin with freckles, long auburn hair, green dress, red shoes, holding a doll in a blue dress

- **Sheet:** `assets/sprites/girls/girls.png` (168×68, 12 frames, 1px gap around each frame)
- **Data:** `assets/sprites/girls/girls.json`
- **Frame size:** 26×32 (sitting). The extra width on the right is room for her arms reaching out.
- **Pivot:** (11, 30), the spot she's sitting on. It isn't centred, so the game measures it from the other edge when it mirrors a girl.
- **View:** side, facing right. The game mirrors `girl_b` so the two face each other.
- **Made by:** `tools/draw-girls.js`

| Frame (per girl, e.g. `girl_a_side_pat_00`) | What it is |
| --- | --- |
| `<girl>_side_idle_00` | Sitting, smiling, hands in her lap |
| `<girl>_side_talk_00` | Mouth open |
| `<girl>_side_pat_00` | Pattycake: palms out to her friend |
| `<girl>_side_pat_01` | Pattycake: clapping her own hands |
| `<girl>_side_doll_00` | Holding her doll |
| `<girl>_side_doll_01` | Doll lifted up (dancing it) |

| Animation (per girl, e.g. `girl_a_pattycake`) | Frames | FPS |
| --- | --- | --- |
| `<girl>_idle` | idle | 1 |
| `<girl>_talk` | talk / idle mix | 6 |
| `<girl>_pattycake` | pat 00, 01 | 3 |
| `<girl>_dolls` | doll 00, 01 | 2 |

### Children (playground and school)

The children at the playground and beside the teacher, all on one sheet. Same size and pivot as Bruce.

- `alex`: Bruce's friend. Light skin, short brown hair, red T-shirt, grey trousers. Holds a small blue toy figure with a yellow visor
- `tag_a`: girl with a brown ponytail, pink top, purple leggings (plays tag)
- `tag_b`: boy with curly blond hair, orange T-shirt, blue shorts (plays tag)
- `chat_a`: girl with black bunches, teal top, navy skirt (kicks Bruce's ball about at the playground)
- `chat_b`: Black boy in a green cap and white T-shirt (kicks Bruce's ball about at the playground)
- `hop_a`: girl with a black ponytail, yellow top, red skirt (hopscotch)
- `hop_b`: boy with short ginger hair, light blue top, khaki shorts (hopscotch)
- `sch_a`: boy with short black hair, yellow T-shirt, jeans (school, by the teacher)
- `sch_b`: girl with a blonde ponytail, purple top, grey skirt (school, by the teacher)
- `sch_c`: boy with curly dark brown hair, green T-shirt, navy shorts (school, by the teacher)

- **Sheet:** `assets/sprites/kids/kids.png` (208×400, 64 frames, 1px gap around each frame)
- **Data:** `assets/sprites/kids/kids.json`
- **Frame size:** 24×48
- **Pivot:** (12, 46), the point between the feet
- **View:** side frames face right, and the game mirrors them for left. Alex also has front frames.
- **Made by:** `tools/draw-kids.js`

| Frame | What it is |
| --- | --- |
| `alex_front_idle_00` | Facing the player, holding the figure in both hands |
| `alex_front_talk_00` | Same, mouth open |
| `alex_front_play_00` | Holding the figure up high, "flying" it |
| `alex_side_idle_00` | Side view, holding the figure out |
| `alex_side_talk_00` | Same, mouth open |
| `alex_side_kick_00` | Side view, kicking a ball |
| `<kid>_side_idle_00` | Standing (every kid except Alex) |
| `<kid>_side_talk_00` | Mouth open |
| `<kid>_side_run_00`–`03` | Running cycle |
| `hop_a_side_hop_00`, `hop_b_side_hop_00` | Crouching to jump, arms back |
| `hop_a_side_hop_01`, `hop_b_side_hop_01` | In the air, feet tucked up, arms forward |

| Animation | Frames | FPS |
| --- | --- | --- |
| `alex_play` | front idle ×4, play ×2 | 1.5 |
| `alex_front`, `alex_side` | one frame | 1 |
| `alex_side_talk` | talk / idle mix | 6 |
| `<kid>_idle` | idle | 1 |
| `<kid>_talk` | talk / idle mix | 6 |
| `<kid>_run` | run 00–03 (speed 58) | 10 |
| `<kid>_kick` | run 00 (leg swung forward) | 1 |
| `alex_kick` | Alex side kick 00 (kicking, figure still in hand) | 1 |
| `hop_a_crouch`, `hop_b_crouch` | hop 00 | 1 |
| `hop_a_air`, `hop_b_air` | hop 01 (the game lifts them off the ground) | 1 |

### Flying saucer

The alien flying saucer. It's a big ship, about three Bruces across at full size, because Bruce will go inside it later in the game. Silver hull, glass dome with a green alien pilot inside, a hatch in the side, flashing rim lights, and a glowing beam emitter underneath. It crosses the sky over the path, shrunk down because it's far away, every time Bruce arrives there, and comes down full size to beam up the ball.

- **Sheet:** `assets/sprites/ufo/ufo.png` (123×104, 3 frames)
- **Data:** `assets/sprites/ufo/ufo.json`
- **Frame size:** 112×50
- **Pivot:** (56, 25), the centre of the saucer. The game shrinks it as it flies away.
- **Made by:** `tools/draw-ufo.js`

| Frame | What it is |
| --- | --- |
| `ufo_side_fly_00`, `ufo_side_fly_01` | Flying, rim lights flashing in turn |
| `ufo_world_part_00` | The small piece of hull that pops off and lands on the path (7×4) |

| Animation | Frames | FPS |
| --- | --- | --- |
| `fly` | fly 00, 01 | 8 |
| `part` | part 00 | 1 |

## Interface

Drawn by `tools/draw-ui.js` into `assets/ui/` (`ui.png`, `ui.json`, `ui@4x.png`, `frames/`). Pivot is the centre.

| Frame | Size | What it is |
| --- | --- | --- |
| `ui_backpack_00` | 20×20 | Inventory button at the top right of the screen (orange backpack, flap closed) |
| `ui_backpack_open_00` | 20×20 | The same, flap open: shown while the inventory is open |

## Items

Items are drawn by `tools/draw-items.js`. Each one has a small sprite for the scene, sized to match Bruce, and a 48×36 inventory icon.

### Soccer ball (the one Bruce looks for)

Red with black patches. Two kids at the playground kick it about until Bruce gets it back with the RC car; then it's in his backpack as "Bruce's red ball". It's shaded as a real sphere, so the patches turn when it rolls.

- **Sheet:** `assets/sprites/soccer_ball/soccer_ball.png` · **Data:** `soccer_ball.json`
- **World size:** 12×12 · **Pivot:** (6, 11), bottom centre on the ground

| Frame | What it is |
| --- | --- |
| `soccer_ball_world_idle_00` | Ball sitting still |
| `soccer_ball_world_roll_00`–`03` | Rolling (loops cleanly) |
| `soccer_ball_icon_00` | Inventory icon |

| Animation | Frames | FPS | Notes |
| --- | --- | --- | --- |
| `idle` | world idle | – | |
| `roll_right` | roll 00→03 | 12 | 40 px/s |
| `roll_left` | roll 03→00 | 12 | Plays backwards, not mirrored |
| `icon` | icon | – | |

### Big Tom RC car

Yellow roll cage, grey and black body with a yellow lightning bolt (no lettering), yellow shocks, and big knobby tyres with white rims.

- **Sheet:** `assets/sprites/rc_car/rc_car.png` · **Data:** `rc_car.json`
- **World size:** 46×36 · **Pivot:** (23, 34), between the wheels on the ground

| Frame | What it is |
| --- | --- |
| `rc_car_side_idle_00` | Parked, facing right |
| `rc_car_side_drive_00`–`03` | Driving: tyres turn and the body bounces (loops cleanly) |
| `rc_car_icon_00` | Inventory icon |

| Animation | Frames | FPS | Notes |
| --- | --- | --- | --- |
| `idle_right` / `idle_left` | side idle | – | Left is mirrored |
| `drive_right` / `drive_left` | drive 00–03 | 12 | 60 px/s; left is mirrored |
| `icon` | icon | – | |

## Changing the art

The art is drawn by scripts, so a change is a quick edit followed by a rerun.

- **Bruce's colours:** edit the palette at the top of `tools/draw-bruce.js`, then run:
  ```
  node tools/draw-bruce.js
  ```
- **Teacher's colours:** edit the palette at the top of `tools/draw-teacher.js`, then run:
  ```
  node tools/draw-teacher.js
  ```
- **The two girls:** edit the `GIRLS` colours at the top of `tools/draw-girls.js`, then run:
  ```
  node tools/draw-girls.js
  ```
- **Children:** edit the `KIDS` colours at the top of `tools/draw-kids.js`, then run:
  ```
  node tools/draw-kids.js
  ```
- **Flying saucer:** edit the colours at the top of `tools/draw-ufo.js`, then run:
  ```
  node tools/draw-ufo.js
  ```
- **Backpack button:** edit `tools/draw-ui.js`, then run:
  ```
  node tools/draw-ui.js
  ```
- **School scene:** edit `tools/draw-school.js`, then run:
  ```
  node tools/draw-school.js
  ```
- **Path scene:** edit `tools/draw-path.js`, then run:
  ```
  node tools/draw-path.js
  ```
- **Playground scene:** edit `tools/draw-playground.js`, then run:
  ```
  node tools/draw-playground.js
  ```
- **Soccer ball and RC car:** edit the colours at the top of each section in `tools/draw-items.js`, then run:
  ```
  node tools/draw-items.js
  ```

`tools/png.js` (PNG writer), `tools/pixel.js` (sprite drawing helpers and sheet packer) and `tools/scene-kit.js` (background drawing helpers) are shared by the scripts above.

Both scripts write straight into `assets/` and overwrite the old files. They need Node.js and nothing else.

You can also edit a PNG by hand, for example in Aseprite or Paint.NET. If you do, keep its size the same, and remember that rerunning the script will overwrite your hand edits.

## To do

- [x] Playground background
- [ ] Backgrounds: Woodbine Cinema, brick park (name still to be decided)
- [x] Teacher
- [ ] Dad sprite
- [x] Soccer ball
- [x] Big Tom RC car
- [ ] Other characters and items
