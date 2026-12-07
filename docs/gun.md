# Gun

Hank's rifle 🔫 (`GUN`, section GUN, `T.gun`). Off in `?sim` (`T.gun.on`); `gun-test` turns it on.

## On his back

- Slung across Hank's back (`GUN.hank`; drawn on `HANK.model.torso`).
- A pounce into his back, or a bonk (a thrown bone, apple, poop) from behind, knocks it off (`gunBonked(dx, dz)`: the way it hit him, within
  `T.gun.back` of the way he faces). It lies behind him. First time: a nudge by his back, the `gun` hint.
- Left far behind (`T.gun.left` m off the flock, nobody near, out of sight), Hank alive: back on his back (`gunFetch`). At sea, off the deck: stowed (his).

## Carried

- As the rod: ✊ picks it up (`holdKind 'gun'`, `gunGrip`, `gunPick`), let go at its nose, on the run tossed (`gunLetGo`), lies, bounces,
  slides (`gunLie`). Not into water with it.
- Ⓑ / right click / a right-stick swing: `gunPress`. `T.gun.cd` s between shots.
- No rounds: a click. The first one, Hank: "Good luck shooter, she's bone dry." (`GUN.said.dry`; once he's said it).

## Rounds

- Starts empty (`T.gun.ammo0`), at most `T.gun.max`.
- Dug up: `gunDig` in `digUp`, before the llamas' finds: `T.gun.dig.p` of holes, `dig.n` rounds. Its own dice (`gunRng`).
- Bought: the vagabond's 🔫 mat (row 2, `ammo`): `T.vendor.ammo` (`n` rounds, `price` 🧶: dear), one box a pitch (`GUN.boxAt`), on land, room in it.

## A shot

- `gunTargets(d)`: everything alive, each a capsule (`len` along its yaw, `r`; `up`: a man, the yeti).
- `gunAim(d)`: the best one in a cone along its nose (`T.gun.aim` + its size): straight ahead first, then the nearer. The overlay draws it.
- Spread: `T.gun.spread` rad, near … at `T.gun.range`.
- `gunTrace`: the first target the ray enters (`u` along it: 0 tail … 1 nose; `lat` across); rock (`swimSdfAt`) stops it (a ricochet).
- `gunZone(t, u, v, lat)`, `v` rolled (−1 under … 1 over): `head`, `heart`, `body`, `leg`, `graze`.
  - A man: head up top, heart mid-chest, legs low.
  - Four legs: the head from the front, the heart behind it, legs under, a graze over its back.
- Head or heart: dead. Else `e.gunHp -= T.gun.dmg[zone] / T.gun.hp[kind]` (dogs: `hurtDog`); at 0: dead.
- The bang: sheep start (`startleSheep`), coyotes take fright, ducks fly (`gunScare`, `T.gun.scare` m). A shove back (`kick`).

## Dead

- Sheep: `killSheep(s, 'shot')` (`LOSS_KINDS`, its lines, 🔫 on the dawn card); hurt: bleeds (`T.gun.bleed` h; Hank's 🩹).
- Dogs: `d.dead` (and `ko`): Hank doesn't come, it doesn't come round, a 🕯️ over it. Hurt: `hurtDog`.
- Hank: `HANK.dead`: lies flat, says nothing (`hank`), sees nothing (`hankSees`), does nothing (`updateHank`); the rifle falls off. Hurt: he stumbles, curses; mends.
- The vagabond: `VAG.st 'dead'`: packs up, lies there, out of reach (`vagReach`), never sails. Hurt: he's off (`vagLeave`).
- Coyotes: gone (off its den and pack), a body (`BODIES`). Cougars: `k.dead`, never hunts again, a body. Falcons: a body; the wild one: another
  comes, in time; a canyon one: `F.dead`; THE GREAT FALCON: `bossBeaten`.
- Ducks (`duckDie`), cats (`catKilled`), mice, llamas (`llamaKilled`), wild rams, snakes (`n.dead`: under its rock for good).
- The yeti: a head or heart shot is one of his hearts (as fire, `T.yeti.hurt` s apart); the rest add up to one. 0: `yetiBeaten('shot')`.
- ECOSYSTEM: one fewer of the wild ones (`ecoAdd`).
- `reviveShot(e)`: the hook for bringing a dog, Hank, the vagabond back.

## Online, save

- `NET_TYPES.gun` (tag `3`): where, whose jaws, rounds, the bodies; `dead` on dogs and Hank. `gunFx` relayed.
- `onSave('gun', …, 36)`: rounds, said, where it lay; Hank, the vagabond, dogs, cougars, falcons dead; the bodies.

## Dev

- 🔫 button: `devGun()`: the rifle at the dog's nose, 5 rounds.
