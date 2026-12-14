# After School

A 90s-style point-and-click adventure starring Bruce. It begins at the end of the school day, when Dad picks Bruce up and Bruce chooses where to go next.

## Play it

On Windows, double-click **`play.bat`**. It starts a small local server (needs Python) and opens the game at `http://localhost:8767/`. Close the minimized "After School server" window when you're done.

Click or tap anywhere on the ground and Bruce walks there.

> Opening `index.html` directly won't work. Browsers block games from loading their files when you open them straight from disk, so use `play.bat` or any local web server.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html` | The page |
| `js/game.js` | Engine and scene setup (walk area, obstacles, depth scaling). Add `?scene=path` or `?scene=playground` to the address to start there, and `&items=rc_car,soccer_ball` to start with things in the backpack |
| `assets/` | All art. See [ASSETS.md](ASSETS.md) for the full catalogue |
| `tools/` | Scripts that draw the art |
| `play.bat` | Starts the game on Windows |

## What works so far

- [x] School pickup scene
- [x] Bruce walks wherever you click, with the right animation for each direction
- [x] He gets bigger as he comes forward and smaller as he goes back
- [x] He walks around the planter and the telephone pole, and passes behind the pole and the yellow post
- [x] His teacher stands by the entrance. Click her and Bruce walks over and she says "Hi Bruce" in a speech bubble
- [x] Conversation menu: Bruce can ask about his ball or his RC car, or leave. Questions already asked turn dimmer. Click to skip a line. The lines are in `SCENE.teacher` at the top of `js/game.js`
- [ ] Looking at objects
- [x] Inventory: the backpack button at the top right opens Bruce's items. Hover over an item to see its name
- [x] After asking the teacher about his car, click the fir tree: Bruce climbs halfway up, finds the hidden RC car, and it goes in his backpack
- [x] Bruce walks around the planter, the poles and the teacher instead of getting stuck
- [x] Three children stand chatting to the right of the teacher, taking turns to talk. Click the boy in the green shirt and Bruce walks over and he says "Six seven skibidi trippy troppy tung tung sahur lit fam". Their spots and his line (`says`) are in `SCHOOL.chatters` in `js/game.js`. Add a `says` line to any chatting kid to make them clickable too
- [x] Two girls sit cross-legged at the bottom right, taking turns at pattycake and dolls. Click them and Bruce walks over, and the girl nearest him says "I like puppies"
- [x] Click the gap between the school walls (right side) and Bruce walks onto the path round the side of the school (pavement beside a long brick wall). Click the right edge of the path to go on to the playground, and the left edge to go back to the school
- [x] The playground is laid out from Lewis's sketch: grass, a rubber-floored playground with a slide and swings, a curved brick ledge, and pavement where Bruce walks. Click its left edge to go back to the path
- [x] At the playground, two children play tag and two take turns at hopscotch on the chalk squares at the front
- [x] Two children at the playground are kicking Bruce's red ball back and forth. Click either of them or the ball: the one clicked (or the nearest) says "Go away, this isn't your ball!", Bruce says "Yes it is!" and the other says "Too bad!". The lines are in `PLAYGROUND.ballGame` in `js/game.js`
- [x] The trick: open the backpack at the playground and click the RC car. Bruce puts the car down, drives it into the ball's path, the ball bounces back to him, and he picks up both and says "I'm taking my ball back now!". The ball and the car are both in his backpack afterwards, and the two kids climb over the ledge and run round the playground (their route is `runLoop`). The spots and timing are in `PLAYGROUND.ballGame.trick`
- [x] Giving Alex the ball: back on the path, open the backpack and click the ball. Bruce and Alex kick it back and forth, then the flying saucer swoops down, hovers over the ball and lifts it up with a tractor beam. A small piece of the saucer pops off and lands on the pavement, and the saucer zooms back behind the cloud. The timings are in `PATH.ballEvent` in `js/game.js`
- [x] Click an item in the backpack to use it. Using something where it does nothing makes Bruce say "I can't use that here."
- [x] On the path, Bruce's friend Alex stands by the wall playing with his blue toy figure. Click Alex and Bruce says "Hi Alex!", Alex asks "Can I borrow your ball?" and Bruce says he needs to find it first. The lines are in `PATH.alex.chat` in `js/game.js`
- [x] Every time Bruce arrives on the path, a little alien flying saucer zips across the sky and zooms off behind a cloud. Its path and timing are in `PATH.ufo` in `js/game.js`
- [ ] Dad, dialogue and the choice of where to go
