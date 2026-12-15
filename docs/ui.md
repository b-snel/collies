# Screens

- **Map** (`MAP`, `T.map`, drawing only): parchment till a dog's been within `r` m (`MAP.rv`, 2 m grid,
  `mapReveal`); the land inked round a ragged edge, grazed patches bare. Camera's way round. Camps,
  salt, graves once uncovered; the vagabond where he is once met (`VAG.seen`); flock, Hank, dogs always; predators only while a dog sees them. Each screen
  uncovers its own; a late friend gets the host's (`NET_TYPES.game.fog`). New journey: parchment (`mapReset`).
  Edge arrows keep clear of it (`mapDodge`). Touch: small (72 px, 112 tall screens), above the stick's rest (`mapLayout`). By his wares, the pen they go to ringed + 📍 (on the edge if off it). No trail bar.
- **Touch** (`TOUCH`, `touchRead`, `T.touch`): a floating stick on the left 55% (it rests where the thumb last was), buttons bottom right.
  ✊ ⚡ 💤: a tap (let go within `tap` s) latches (`.lock`, lit), held: while held (as a pad). Off: ✊ again or its mouth's empty (none in
  it after `bite` s and two frames: a guest, + the ping; `touchDog`); ⚡ again or the stick let go; 💤 again, a fresh push or another button (📣 not).
  Taps timed by the events' own stamps (slow frames don't make one a hold). Hints, the practice and the trials' cards say "tap" on touch (`TOUCH_HINTS`, `trialKeys`).
- **Menus** (`MENU`, `menuUp`, `menuTick`, `setPause`): each screen's own pause menu, barn and dawn card. Offline any of them stops
  the world. Online `G.paused` only once every connected screen's in one (a guest says so: `m`, `s.menu`), or held (`holdWorld`:
  the host's tab hidden, tests). Meanwhile their dogs lie down and wait (`menuInput`, `netReadInput`), ⏸ by the name (`G.menus`).
  The pause screen: "Menu" + ⏸ / ▶ chips while it goes on (`#pause.live`), "Paused" once it waits; over a barn / dawn card `#menuBadge`.
- **Hints** (`HINTS`, `hint`, `updateHints`): one at a time, queued; up `hintLen` s (12–22, by length), the clock waits while
  paused / a menu's up; a bar runs down; more waiting → `HINT_MIN` (12 s). The first ones `HINT_MIN` + 1 s apart. `TOUCH_HINTS` on touch.
  Button nudges over things (`nudge`): `NUDGE_DUR` (6.5 s) on screen, then retired. None in the practice (docs/tutorial.md: its card).
- **Toasts** (`toast`, `updateToasts`): one at a time, queued (≤4, no repeats); `TOAST_DUR` s, more waiting → `TOAST_BUSY`.
  One up: the hint steps aside (`#hint.wait`), its clock waits. None in the practice. One message on screen at a time.
- **Barn**: Dogs (first; opens on it unless a sheep's asked for), Sheep, Llamas and Cats (only once one's ours: `barnLlamas`, `barnCats`, `barnTabOK`; LT/RT walk them) tabs; icon chips, no paragraphs. Dogs: a card each for the dogs playing on this screen (`barnDogs`; the title: P1's), 2×2 (a portrait: `THUMB`, `dogThumb`, one a frame, none in the barn's or the picker's first two (`BARN.fr`), drawn by the barn's renderer in a corner of its canvas, a PNG off the main thread (`toBlob`); pick: `barnPickDog`, hop, sparks, bark; the turntable dog hops and spins on a new look). Breed: ‹ ▦ › → the picker (`breedPickOpen`, L3): the live dog, name, tags; filters (`BREED_FILTERS`: group, coat `BREED_COAT`, size `breedSize`); every breed a tile (`THUMB.bq`), its own lit; arrows / D-pad walk it, Esc / Ⓑ done.
  Set up behind the title (`barnWarm`, after `warmShaders`: its WebGL context, a dog and a sheep compiled, P1's portrait): the first open makes none of it.
  Every screen its own (Tab / View / 🏚️ / pause). A guest dresses its own dogs (`barnDogs`: DOGS.looks[k] → its k-th dog, colours `barnSlot`;
  saved on its device; sent as `dl`, `netLookOut`: a coat or collar never picked (`pick`) takes its slot's colours there) and renames /
  dresses any sheep (`barnEdit` → `sh`, checked: `cleanSheepEdit`); the host lists only its own dogs. Open while the world goes on:
  `barnSync`. A friend's dig find goes to their wardrobe (`find`).
  Llamas (LLAMA WARDROBE): a row each (coat, name, ♂ / ♀ / 🍼; `barnPickLlama`), Coat, Colour, Hat, Kit (locked till dug up); on the turntable
  in its gear, its pack showing what's in it; info: age, fleece, 🎒, ❄️. Pad: D-pad pick / hat, Ⓧ coat, Ⓨ colour, LB/RB kit (`LLAMA_OUTFITS`), Ⓐ name.
  A guest dresses the host's (`llamaSet` → `ll`; what's found: `LWARD.net`).
  Cats (MICE & CATS: ours only, `barnCats`; opens on one asked for): a row each (its coat, name, ♂ / ♀ / 🍼; `barnPickCat`), its card
  (breed and coat, `CAT_BREED_NAMES`; age; 🐟 ✔ / … / ❗ how fed; 🐭 mice caught, `c.caught`; 🍼 kittens with her; 💓 one coming), 🎲 a name,
  Collar (`CAT_COLLARS`, `c.collar`: CAT LOOKS builds it in, `catLookKey`); sat on the turntable, looking about, tail up (its own copy:
  `B.catC`, `catModel` + `catSync`). Pad: ↑↓ pick, Ⓨ collar, Ⓐ a name. A guest's edit: `catEdit` → `ct`. Saved with ours.
- **Barn 🌳 Family** (docs/kin.md): the picked sheep's family tree (`kinTreeHTML`), ♥ its mates; a node: its tree, ↶ back.
- **Dawn report** (`DAWN`, `dawnReport`, after `lambsAtDawn`): lambs born (rename, 🎲, ✏️ → barn, 🌳 its tree over the card: `dawnTree`;
  🧬 inbred; new blood with its source: TRIALS' champion ram 🏆, the vagabond's 🎒, wild 🌿, the castaway 🏖) and
  a eulogy per sheep lost since last dawn (`eulogy`, by `s.brave`). Every screen gets it (`dawnShare`, an effect) and goes on from its own;
  a guest's names go to the host. Waits while the barn's open (`DAWN.pending`). `?sim` only fills `G.dawnReport`. Eulogies are seeded
  (name, day, cause): same everywhere. Never scrolls (`dawnFit`: wide, compact, small, then zoomed; again on a resize, and when its size really changes: a `ResizeObserver`).
  Held to go on (`T.dawn`: Ⓐ / Start, Enter / Space / Esc, ▶; `dawnHoldStart`, timed by press and let-go, `padT`); nothing in the first `grace` s; mashing never skips it.
- **End screen** (`finishGame`): ★ score (🐑 there vs start), 🐣 🛟 🕯️ ☀️ chips,
  an obituary for every sheep lost this journey (`endObit`, `G.lost`).
- **Journey save** (`JOURNEY`, `localStorage['collies.journey']`): a reload carries on; it never undoes. Written every `T.save.every` s
  of play, at dawn, when the tab hides, and at once on a death (`mournSheep`): no save-scumming. No save / load button: the title shows
  ▶ day · flock (`#tSave`; ✖ forgets it), the first dog in resumes (`startGame` → `journeyResume`). Gone on a new journey, at the end,
  "Start a fresh flock". Host / offline only. Beside it, Hard reset (`hardReset`, ×2 to confirm): every `collies.*` key, then a reload. Closed tab: the world waits (nothing runs). Not in the practice (docs/tutorial.md).
  Each section keeps its own (`onSave`): `core` (clock, `G.time`, tally, wool, hints, lost, training), `flock` (every living sheep's plain
  fields, look, mum, spot), `dogs`, `hank` (spot, kit), `pass` (fuel, ice gate, walls, yeti), `graves`, `yards` (cemeteries: built, rows, `Y.n`), `where` (land: `devJump` to the
  flock's s, then every saved spot that fits; sea: `seaStart` alongside the last island reached, `SEA.saved`), `pens` (gates, bought kit,
  `STORE`), `map` (fog, `G.visited`), `llamas` (seed, herds found, guards: name, look, pack, cold), `falcon`, `sea` (hold, hull, deck troughs), `coyotes` / `cougars` (still
  hunting: back). Not kept: what's mid-air or in a mouth, the vagabond's mood (he's at his next pitch), dens, grass, melted snow, ropes.
  New builds: each part loads alone (one that throws keeps its fresh state); `loadPlain` copies a field only onto the same type or a
  field the code doesn't set yet; a spot that's not walkable or `T.save.lag` m off along the trail goes by the flock (`journeyPlace`).
  A change of meaning: bump `JOURNEY_V`, add its step to `JOURNEY_UP`.
- **Home Screen tip** (`#tHome`): iPhone / iPad Safari can't go fullscreen; outside the Home Screen app the title shows 📲 (tap: Share ⬆️ → Add to Home Screen).
  Open on the first visit (localStorage `collies.homeTip`), then just 📲.
