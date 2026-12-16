# The litter (the opening)

- **Every new journey opens in a puppy pen by the Desert Corral** (`G.litter` while it's on; `LITTER`, `T.litter`, THE LITTER).
  `startGame` → `litterDue` → `litterStart`, before the practice. Why: the rope's the key out of the first room; learnt by doing.
- **Pups**: every dog (sofa, online, a friend joining meanwhile: `updateLitter`) is one (`d.size` 0…1, undefined: grown). Drawn
  small (sync 11: the root scaled), slower, a weak bark, a low jump (`dogStats`: × `T.litter` speed / bark / jump), a yip (`barkFx`: pitch
  × `pitch`, "YIP!"), no fence hop (`freeToHop`). Rope grab at their size (`ropeMouth`: × `d.size`).
- **The pen** (`litterSpot`: south-west of the corral on screen, behind it, not on along the trail; nearest, then least turned; clear of fence, trail, water, rock, mud, things; no dice): a ring of
  rails (`LITTER.segs`), its gateway toward the trail, a gate (`gseg`, hinged at `hinge`, `gate` 0 shut…1 open). Its fence goes into
  `staticFences` while it's up (`litterCols`: every screen, so a guest's guess agrees), the gate's while it's under 0.3 open; pups
  are kept inside too (`updateLitter`: a jump doesn't clear it). Not in `pens`: the flock and pen logic don't see it. Drawn the
  first time (`litterBuild`: three.js takes dice), world gen never sees it.
- **Hank** (`litterHankGoal`, in `hankGoal` after the rope's): among the pups choosing one, from pup to pup (`hs`: look → walk → kneel), on his
  knees by one (`LITTER.kn`, drawn at sync 101); still and watching a pup with the rope. Nags: nobody on it (`nag`, `nagAgain` s).
  `hankWatch` is off; `HANK.str` the rig.
- **The rope** (`LITTER.R`, one of `ROPES`, `R.litter`; coiled on the pen's near side, screen down: Hank's bubbles go up; `R.off` while it's put away: no sim, no grab, not drawn). Out with `R.cue`
  (the "grab me" mark: ROPES). A pup brings it to him: his tug as ever (`hankRope`, `hankRopeFree`, `hankRopeGoal`: no marks of ours).
  Rigged: he's weak (`str`), pups on it drift back (`drift`) and never tire; won in `hold` s just holding on, sooner heaving
  (`heave`: × 1 + their heaves, `tugK`; on the beat most, a team heave more), he lurches in on a heave (`pull`). The knot near his line: theirs
  anyway. All let go: nobody's won, on again in a second. He never wins.
- **Won** (`litterLaugh`, from `hankTugEnd`): "Ho ho! Ye win!", then "What else could you use this rope for, I wonder?". `laugh` s
  on, he walks to the gate, opens it ("Off ye go!"), stands by it outside. A pup past the gateway grows up (`grow` s, a burst). All
  grown, `out` s on: `litterEnd`.
- **Meanwhile**: the sun waits (`stepClock`), no hints (`hint`), no flock chatter (`sheepSay`, `flockMind`), nothing saved (`journeyCan`),
  dens asleep (no clock), the camera in close (`litterView`), the HUD's compass swapped for ⏩ (`body.litter`, `#litSkip`).
- **Over** (`litterEnd`): every dog grown, Hank back to his strength, `rope` and `tug` hints learnt (won; not skipped), "Over here now!";
  then the practice if due (`tutStart`; its reset keeps the learnt hints: `LITTER.carry`), else day 1 as ever (banner, `hint('start')`). The pen
  and rope stay as scenery (`ph` 'done') till no dog's within `keep` m and they're off screen, or day 2, or 13:00 (`litterTidy`).
- **When**: a new journey (`litterDue`: no saved journey, not a guest, not at sea). Never under `?sim`, `?debug`, `?sea`, `?go`,
  `?join` (`LITTER.want`); `GAME.litterStart()` and the dev menu's 🐕 anyway (again: skips). Skip: ⏩ (HUD), the pause screen's ⏩ (Ⓨ there).
  A reset (`tutEnd`, a new journey) never replays it (`onReset` 7).
- **Online**: the host runs it; guests draw it (`litter` in `NET_TYPES`: `on`, `ph`, `gate` eased, `kn`, the rope out, its cue; a dog's
  `size`; `litterFx` relayed). Only the host can skip.
- Test: `tools/litter-test.mjs`.
