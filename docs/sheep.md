# Sheep

- **Lambs.** Ewes under `T.breedHunger` from 16:00, courted in a shut pen,
  lamb at dawn (`T.lambChance`; `lambsAtDawn`, one at a time: `lambBorn`). A ram over `T.readyLose` eats before he courts.
  Each lamb's mum and sire are kept; close kin breed weak lambs, fewer of them (docs/kin.md).
- **Age** (`s.age` days, `ageAtDawn`, `oldK(s)` from `T.oldDays`); dies of age
  at dawn past `s.life`.
- **Forage.** Run over plants to carry (`T.forage.carryCap`), walk to a trough
  to tip in. The fence by the troughs can't be hopped (`byTrough`); tip over it.
- **Trough mayhem.** Penned sheep eat/lick till full; no place → shove the
  weakest (`shoveStr`: small, old, lambs lose; rams win) off it (`barge`, `T.shove`).
  Needier shoves harder (`desp`); not one just arrived (`hold`); nearer beats one
  still on its way (`beatsTo`). All hungry ones crowd in behind, hungriest
  shoulder to the front (`heft`); non-feeders keep off the feeding line; feeders
  stand shoulder to shoulder (`side`). Night fast-forward waits for supper.
- **Hungry ones eat through barks.** Food in its pen's troughs (penned, or making for it) and hungry past
  `T.hungry.from` (water and thirsty: the same): set on it (`troughSet` 0…1, full at `full`). Barks don't shift it
  (`bark`: one flicks an ear, 🌾), a dog's pressure barely once penned (up to `resolve`); at sea the ride never panics it off it
  (`seaSheepDeck`, `T.sea.deck.hungry`).
- **Hungry shove on grass.** A hungry grazer barges a fuller one off better
  grass next to it, harder the hungrier (`grassShove`, `T.grassShove`).
- **Grass dash.** Hungry and boxed in on stubble (`T.grassDash`) → runs to the
  best green patch near a flockmate, not by a den or brambles, shouldering
  through (`grassDash`, `heft`). Hungry on good grass: less flock pull (`stay`),
  lets a calm drift go by (`tuck`), food beats flock (`want`).
- **The bell ewe** (`s.bell`, `bellPull`): on the move, fed ones within `T.bellR` behind and beside her go her way; not one
  over `T.bellAhead` m ahead (she's coming to it: back to the flock, it'd go off ahead of her, on and on).
- **Scared sheep poop** (`T.poop`, `poopFx`, `POOP`, drawing only): past `at` stress or panic, now and then a few pellets out the back
  (`Sound.prrt`); they bounce, lie `life` s, shrink away. Each screen its own; `poopFx` is an fx (guests get it).
- **Lost sheep panic.** No flockmate within `T.lonely.far` (fences don't
  count) → `s.anx` builds: stress, wants its flock, trots back bleating, to the
  main flock however far.
- **Lost knots** (`T.lonely.knot`, `k.home`, `k.few`): a few left behind (a group of ≤ `n` or `share` of the free flock,
  smaller than the main group) over `far` m off it: lost too (less stress: `cap`), back to the main group's nearest knot,
  anxious till `near` m. Not asleep, at a fire, or hungry and grazing (past `T.grassDash.hunger`: fed, then); an anxious one doesn't nod off. A split near the middle: the player's.
- **Round what'd eat it** (`T.lonely.avoid`, `strayHaz`, `strayAvoid`): on its way back (`stray`) a sheep keeps out of a zone round a
  sleeping den, a coyote about, a cougar out, a rattlesnake: its A* pays to go in (`findPath`'s `haz`, `path`), in one it's pushed out
  and turned round it (toward its goal). Not a zone its goal's in.
- **Over the river** (`riverBetween`, `launcherGoal`): the flock a sheep wants is across the river → onto its own spot
  on the launcher's low end (round by the funnel's mouth); from the bank with no launcher: nowhere, no fuss.
- **Shared stores** (`STORE`, `shareStores`, `storeReset`): food, water and salt are one pool each across every pen ashore
  (not the deck). Put in or eaten anywhere: the pool; each pen shows as much as it holds. Start: the most any pen had.
- **Salt** (`s.salt`) runs down slowly (~8 days); out too long = death. Camp
  licks start stocked (`campStock`); sheep lick rocks in passing; lumps go to
  the pen's lick. Salty ones step livelier (`saltPep`), not one only tagging along (`tag`: the movers' pace × 0.88, else it never dies out).
- **Water** (`s.thirst` 0…1, `T.water`): rises daily; parched too long =
  death. Each pen: a water trough (`pen.water`, on the side facing the nearest water: `waterDir`, `kitRing`) and a bucket (`BUCKETS`). Hold
  grab to carry a bucket (one per dog, mouth full); let go: set down
  (`dropBucket`); Ⓑ sloshes some out (`bucketSlosh`). A lying one gets shoved by dogs running into it, flies (spilling)
  when pounced (`bucketPhysics`, `T.water.kick`). Wade/swim to fill, walk up to any water trough to tip in.
  Penned thirsty sheep drink;
  a few crowd behind and barge (`T.water.hold`, `crowd`). First camp starts full.
- **Shut pens hold.** A crush (dog in the pen, a crammed flock) can shove a sheep's middle over a fence line:
  it goes back the side it stood on at its last check (`s.fenX`/`fenZ`/`fenT`, `PREV`, `collideFences(e, r, px, pz)`),
  not out. Troughs and licks collide as whole boxes, before the fence (`p.solids`; their `box` segs skipped):
  nobody's rolled round a corner and out the back, and a box's push can't put anything (dogs too) over the
  fence. Not after air, a carry, a gate's sweep (`fenT = -1`) or a move further than a shove.
- **An open gate leaf** (`p.gateSeg`): pressed into it, a sheep slides along it off its free end, not into the hinge
  corner; past the end, round it (`T.gateRound`), not shoved on out. Each A* search (`findPath`) fences it where it hangs
  (`navLeaf`; the grid has gates shut): a way round the pen goes round its free end, not through it.
- **Ram bravery** (`s.brave` 0…1, `T.brave`): under `ramMin` a ram never
  fights, braver ones charge more and further, past `cougar` cougars too.
  Lambs take mostly the sire's (`sireBrave`). Scales everyone's stress gain.
- **Ram nads** (`s.nads`, `T.nads`, drawing only): a cord and a pair on springs,
  stepped in world space (`nadsStep`); belly, hind legs, ground and each other
  collide (a slow touch doesn't bounce: `T.nads.rest`, else one resting on a leg buzzes). Size by `s.brave` (`nadsK`). Cold, wet, scared, charging: tucked;
  desert sun, age: lower (`nadsHang`).
