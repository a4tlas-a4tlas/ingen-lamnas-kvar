# Ingen lämnas kvar – design

A melancholic, poetic roguelite card game in Swedish. It's inspired by the TV show *De vilda djurens flykt*, but all names and places are original.
A group of animals flees a glen that is being destroyed, heading for a forest where they can live free.

This is the living design document. It came out of a 7-part design interview and is updated as the game grows.

## 1. Design pillars (from the interview)

**The player is Eden (the Oath).** You have no body. You're the promise holding the group together.
- **The Oath's health is each animal's belief (Tro, 0–10).** An animal at 0 leaves the group, and the run ends when no one believes anymore.
- **Hope** is the slow clock of the run. It drains with hardship and cold, and quiet moments restore it.
- **The truce:** predators (fox, owl, adder…) don't hunt the prey animals *only because of the Oath*. If a predator's belief drops, its own intents turn hungry.
- **The emotions get jobs:** triage happens in encounters, the truce is the threat from inside, grief is a resource, and hope is the clock. There is no hunger system.

**The cards work in two layers:**
1. **The poem (Eden's verses):** run-wide rules and powers.
   - **Sources:** 3 opening verses chosen at the swearing ceremony, verses animals propose (accept = belief up but you're bound, reject = belief down), newcomers' verses, places that speak, and deaths.
   - **Breaking a verse rewrites the story.** It turns into its inverse: "Ingen lämnas kvar" (no one is left behind) becomes "Någon lämnades kvar" (someone was left behind). The flipped verse carries new, darker effects (less hope, a weaker truce…).
2. **The bonds:** every pair of animals has a bond that strengthens or weakens. Strong bonds give combos, and broken bonds give trauma.

**The deck** = 3 cards per living animal. Animals are **not locked to an archetype.** Each one is built from:
- 1 species card
- 2 cards from a personality pool, so you can get a cowardly fox or a brave mouse

The cast **mixes** echoes of the show (fox, badger, toad, owl, adder, a mouse family) with surprising Nordic species. There are **at most 10 members** per run, and some are **swarms** (a mouse family, a flock of birds) whose count shrinks instead of dying all at once.

**Animal will:** every animal shows an intent each turn.
- Calm animals with high belief mostly follow you.
- Frightened or doubting animals show their own intents ("Haren tänker fly", the hare is going to flee; "Räven betraktar sorkarna", the fox is eyeing the voles). You spend cards to change them.

**Encounters:**
- The board is a **papercut scene split into zones**, such as the ditch, a lane, the median, a culvert, or tall grass.
- Hazards sweep zones with **telegraphed intents**.
- There is **no fighting back, ever.** You only hide, distract, carry, endure and sacrifice.
- **Goals vary by hazard:** the road = get across, the hunter = hide, the fire = outrun it, the dogs = mislead them.

**Death is layered:**
- **Wounds** are the default. They change the animal's cards, and the third wound is lethal.
- A lethal hit usually triggers the **last moment**: another animal throws itself in the way, a verse is broken, or you let them go.
- Rare **sudden** deaths happen at signature moments.
- **The dead leave all of these behind:**
  - a verse named after them
  - 1 memory card fused from their 3 cards (strong, but it reopens the wound)
  - grief in the animals bonded to them
  - a landmark in the forest

**Recruiting:** rescues mid-encounter, swearing in newcomers at the campfire, young born on the way, and strangers with agendas.

**The journey:**
- The map is the **guide's hand-drawn, foggy memory** of the way: free movement, uncertain or wrong parts, and birds or the owl reveal the truth.
- You choose **day or night** for each leg.
- **Seasons** run late summer → autumn rain → frost → snow.
- **The campfire:** choose who sits with whom (bonds and dialogue), mourn and bury, rest and tend wounds.
- A run lasts **1.5–2 hours**, with save and continue.

**Meta-progression:**
- **The forest is built from what arrives.** It's a living diorama that grows between runs, with landmarks for the dead.
- **The forest gives back:** unlocks of species, verse fragments and map knowledge.
- **The poem of all runs:** one long epic whose old verses can be invoked again.

**Presentation:**
- Papercut folk art in layered SVG.
- The Oath narrates in **"vi" (we)**, plus the animals' own short lines.
- Sound is generated in the browser: a nyckelharpa-like folk drone plus wind, rain and night sounds.

---

## 2. First playable slice: "Vägen om natten" (the road at night)
This is the goal of milestone 1. It's about 10 minutes of play and tests zones + intents + belief + flipping a verse.

- **The opening oath:** pick 3 of 6 verses, for example:
  - *Ingen lämnas kvar* (no one is left behind)
  - *Vi jagar inte varandra* (we do not hunt each other): this is the truce verse
  - *Den starke bär den svage* (the strong carry the weak)
  - *Vi lyssnar på den äldste* (we listen to the eldest)
  - *Vi går när månen gömmer sig* (we walk when the moon hides)
  - *Ingen går ensam* (no one walks alone)
- **The cast (5 members, placeholder names):** Sotfot the fox, Gamla Ljung the badger, Kvarn the toad, Skymning the owl, and Fröna, a mouse family swarm (×6).
- **The scene's zones:** the ditch (start, cover) → lane 1 → the median → lane 2 → the far ditch (goal). There's also the **culvert**, a hidden, slow, safe route that the toad can reveal.
- **The car:** headlights in the distance telegraph which lane gets hit next turn. One car without lights can cause a sudden death.
- **Each turn:** 3 Kraft (energy), draw 5 cards, intents shown above every animal and hazard, and play cards to move, hide, carry, comfort or change intents.
- **What the slice shows:**
  - the last moment choice
  - wounds
  - a broken verse flipping, with consequences for belief and the truce
  - an end screen with the poem so far and a memorial for the fallen

---

## 3. Tech architecture
- **Vite + TypeScript**, plain DOM + SVG with no framework (add Preact only if the UI gets heavy).
- **A pure, deterministic engine:** `step(state, action) → { state, events }` with a seeded RNG. The UI only renders state and plays back the events, which carry the narration text, animations and sound.
- **Data-driven content** in TS files, with all Swedish text in `text.sv.ts`.
- **Saving** to localStorage, wrapped in try/catch.
- **Tests** with Vitest for the engine and a Playwright smoke test (Chromium is preinstalled).
- **CI:** GitHub Actions runs test → build → GitHub Pages.

```
src/engine/   rng.ts state.ts step.ts zones.ts intents.ts belief.ts poem.ts bonds.ts death.ts
src/data/     animals.ts traits.ts cards.ts verses.ts hazards/road-night.ts text.sv.ts
src/ui/       render/ (scene svg, hand, intents, poem), screens/ (oath, encounter, end)
src/audio/    drone.ts ambience.ts (WebAudio)
tests/        engine/*.test.ts  e2e/smoke.spec.ts
DESIGN.md     (this design, kept living)
.github/workflows/deploy.yml
```

---

## 4. Milestones (one PR per milestone)
0. **Setup:** create the repo, scaffold Vite/TS/Vitest, deploy to Pages, and commit DESIGN.md.
1. **The slice, "Vägen om natten":** see section 2. ← *you play it and give feedback before we go on*
2. **Death & legacy:** memory cards, grief in the bonded, the memorial, and a campfire (who sits with whom, mourning, rest).
3. **The journey:** the foggy map, day and night, seasons, save and continue.
4. **Recruiting & proposed verses:** rescues, swearing in, births, strangers, places that speak.
5. **Content for a full run:** 5 regions, about 10 hazards, the cast, and a final boss (for example the forest fire).
6. **Meta:** the forest diorama, the forest giving back, and the poem of all runs.
7. **Feel & balance:** the folk drone, ambience, animations, and tuning.

---

---

## 5. Status
- **Milestone 0 (setup)** – done: Vite + TypeScript, Vitest, Playwright, GitHub Actions → Pages.
- **Milestone 1 (the slice "Vägen om natten")** – first playable version is done. Waiting for play feedback.

### Balance notes (slice)
- A naive bot that only uses *Led* (no cards) and perfectly dodges telegraphed lanes saves on average 3.2 of 5 animals over 300 seeds. About 19% of its nights save everyone.
- Cards, verses and the culvert should lift a thoughtful player above that. Deaths should still be common.

### Playtest round 1 → changes
Feedback: it was unclear which animals could move, and the cards weren't clear enough. The scenario itself worked.
- **Animal-first control:** tap an animal to select it. Animals that can move have a light ring and a dot. Frozen animals are greyed out. Animals in the culvert or already safe show a badge. A selected animal lights up its zones and its own cards, and an info panel says why it can't move, if it can't.
- **Cards:** each card shows the owner's silhouette and name, a type (Rörelse / Skydd / Tröst / Insikt / Minne) with a colour stripe, and shorter text. Unplayable cards say why ("Sotfot fryser", "Behöver ◆1"). Hovering a card lights up its owner on the board.
- **Size:** animals are small, medium or large. Only small animals (the toad, the mice) fit through the culvert.
- **Flight:** fliers (the owl) take off whenever they move. They can be led up to 2 steps and can't be hit while airborne, but a flier sitting still on the road has landed and can be hit. Flying doesn't break "Vi går när månen gömmer sig". The owl's card is now *Spana från ovan* (scout from above): it reveals dark cars and the next hour's traffic.

### Playtest round 2 → changes
Feedback: the cards themselves were fine, but it was still hard to see who a card belongs to.
- **Colour identity per animal:** each animal's paper colour (fox red-brown, badger grey, toad olive, owl brown, mice beige) is its identity. Every card's top is a band in the owner's colour, with the owner's silhouette in ink and their name. The animal's name tag on the board is the same colour.
- **The hand is grouped by animal:** each animal's cards sit together (display only).
- The card type is now a small coloured word (● Rörelse, ● Skydd …) instead of a competing colour stripe.

### Layout: one screen
Feedback: the UI should fit on one screen. On desktop the road now fills the screen height on the left. Everything else sits in a panel to its right, with no page scrolling at 1280×720 and up:
- the actions and hint
- the hand, as a grid
- the info panel for the selected animal
- the poem and the night's log, side by side, each scrolling on its own

On phones and narrow windows the layout stays stacked, and the hand scrolls sideways.

### Playtest round 3 → changes
Feedback: the night didn't end by getting everyone across, and the states (fryser and so on) need to be clearer.
- **The night ends when the last animal is across.** There's no need to let the hour pass.
- **Status chips:** every state has one name, symbol and colour, used the same way everywhere:
  - red = danger: ❄ fryser, ✕ lämnar oss, ⚠ jagar, ⁄ deep wounds
  - gold = warning: ↩ vill tillbaka, » tänker rusa, ✶ tvivlar
  - green = protection: ⇡ flyger, ⛨ skyddas av, ◈ biter ihop, ✓ över
  - blue = ◌ kryper (in the culvert)

  Own-will states show their name on the board. The info panel lists every state with what it means and how to break it.
- **"När timmen går" (forecast):** before you let the hour pass, it shows what will happen: who backs off or rushes out, who attacks, which car hits whom and how hard, whether a hit is deadly, and when dawn is near. Dark cars stay hidden until the owl has scouted.
- **Symbols, then a hover explanation:** on the board the states are clear symbols only, and the danger states are larger. Hovering a symbol shows a tooltip with its name, what it does and how to break it. On touch screens, tap the animal to see the same text in the info panel.
- **A new predator: Sicksack the huggorm (adder).** Sicksack is small (fits through the culvert alongside the mice) and *hungry*: `hunger` 2 means it turns to hunting at 2 more belief than the others, so even while "Vi jagar inte varandra" holds. Its card *Gift i reserv* (venom in reserve) is a promise not to bite: Sicksack +2 belief, prey in the same zone −1 belief.
- **Predators only hunt their own size or smaller**, so nobody hunts the badger.
- Balance with 6 animals: a lead-only bot saves on average 4.0 of 6 animals, and a hunt happens about 1.5 times per night.
- **Hopp and Kraft live in the play area:** two large paper tags in the sky of the scene (Hopp to the left, Kraft to the right, the moon between them). They scale with the screen. Low hope (under 4) turns the tag red, with "Lågt hopp – vi drar 4 kort". Hovering a tag explains it.
- **Speech bubbles when hope sinks:** the engine reports *why* hope moved (`hope` event with a reason: death, flip, hunt, leave, dawn, memory, laugh). The UI lets the animal most affected speak about it: the one closest to the dead, a prey animal when a predator hunts, and so on. The bubble carries a "−1 hopp" tag, and the Hopp tag shakes. A laugh gives a gentle bubble with "+1 hopp". When kraft runs out, an animal says so ("Vi orkar inte mer den här timmen").

### Playtest round 5 → changes
- **One oath, not three.** In the glen we swear a single verse, chosen from the six. The rest of the poem is meant to grow during the journey: verses the animals propose, newcomers' verses, places that speak (milestones 2–4). The engine's `OATH_VERSES` is 1.
  - Balance, lead-only bot over 300 nights: 3.4–4.0 of 6 animals saved, depending on the verse. "Vi jagar inte varandra" protects the most, and "Vi går när månen gömmer sig" the least, because the bot ignores the moon.
- **Deck checker ("Leken"):** buttons under the hand open three views:
  - the draw pile, sorted per animal so the order stays secret
  - the discard pile, most recent first
  - the whole deck grouped by animal, with where each card is (in hand, draw pile or discard), and what became of the dead (only the memory remains) and of those who left

## Milestone 2 – death, legacy and the campfire (done)
Design from the milestone 2 interview, part 1. The run becomes: oath → map → Vägen om natten → map → campfire → map → Gårdshundarna → end.

### Step 1: injuries and generalised encounters (done)
- **The danger decides, telegraphed in advance:**
  - car = *skadar* (injures)
  - truck = *dödar* (kills)
  - dark car = kills suddenly, with no last moment
- **A killing hit gives the last moment:**
  - *Kasta sig emellan*: the shielder pushes the victim away and takes an injury instead of dying.
  - *Låt gå*: the victim dies.
- **Verses can't be spent to save a life.** They are lasting modifiers and storytelling. They still flip by themselves when something happens (someone is left behind, a predator hunts, the elder dies).
- **Injuries are lasting states, not counters.** They don't kill by themselves:
  - ≀ **haltar** (limping): 1 step at a time, and leading costs ◆2. Never heals.
  - ⌁ **bruten vinge/tass** (broken wing/paw): no flying, and the species card is blocked. Never heals.
  - ❢ **blöder** (bleeding): −1 belief every hour. Heals at the campfire.
  - ≋ **chock** (shock): doubts and freezes much more easily. Heals at the campfire.
- **Where injuries come from:**
  - vehicles → halt or broken
  - bites → bleeding
  - seeing someone die in your own zone → shock
- **Swarms** lose 1 member to an injuring hit and 3 to a killing one.
- **Predators:** a first bite causes bleeding, and an attack on an already injured animal kills.
- **Encounters are data** (`src/engine/encounters/`): zones with layout rectangles and flags (`start`, `goal`, `road`, `exposed`, `hidden`, `smallOnly`, `slow`), plus paths toward the goal. Movement, bolting and fleeing, distances, the culvert rule and the board layout all come from this data, so a new encounter is mostly a new definition.
- Balance (lead-only bot, 300 nights): 3.2–4.0 of 6 saved depending on the verse, and about 0.9 survivors per night carry an injury onward.

### Step 2: the map, the campfire, the run from place to place (done)
- **The run:** oath → **map** (Dalen) → Vägen → map → **Granbacken** (campfire) → map → Åkrarna (end of this chapter: "fortsättning följer").
- **The map** (`src/data/journey.ts`) is a graph of places and paths, drawn as the toad's pencil map:
  - unvisited places sit in fog under half-remembered names ("Ett skydd under granarna?")
  - paw prints mark the way we've walked
  - the forest waits far up in the fog
  - **Alternate routes are just more paths:** a place with several onward paths lets you choose, and a path can carry a note.
  - A "Kartan" button opens the map read-only during encounters.
- **Each encounter starts fresh:** everyone alive starts at its start, and the whole deck is shuffled. Injuries, grief, bonds, belief, hope and the poem carry over. If no one crosses, the oath falls and the run ends.
- **The campfire:** you plan everything, then "Låt natten gå" plays it out.
  - **Mourning, per death:** the closest animal tells a memory and **inherits one of the dead's traits** and its card (shown as "Kvarns minne" on the card). Then:
    - **Begrav** (bury): the memory card gets gentler (+1 belief, no hope lost).
    - **Bär med oss** (carry with us): the card stays strong, but the closest get **❦ sörjer** (mourning), which adds +15% doubt per grief.
  - **Watch:** one animal stays awake and doesn't heal. A hungry predator on watch is a **test of trust**, a 50/50 chance: it hunts a sleeping prey animal, or it gets +2 belief and stronger bonds with the prey.
  - **The embers:** 2 pairs, each gets bond +1 and belief +1. Whoever has no place sits **alone in the dark** (−1 belief).
  - **Rest:** bleeding and shock heal for all but the watcher. The fire gives +1 hope.
  - A suggested seating is filled in (a calm watcher who doesn't need rest, and the closest pairs). The player changes it per animal: Vakt / Glöd 1 / Glöd 2 / Mörkret.
- **Minnesstenen** shows the names and verses of the fallen on the map, at the fire and on the end screen.

### Step 3: Gårdshundarna, the farm at dawn (done)
- **The run:** … → Granbacken → map → **Gården** ("Ett hus? Kvarn minns inte.") → map → Åkrarna.
- **The board** (`src/engine/encounters/farm.ts`), 8 hours, daylight (so the moon verse has no effect):
  - Snåret (the thicket, start, cover)
  - Högt gräs (tall grass, cover, breaks scent)
  - Gårdsplanen (the yard, open, the kennel)
  - Hönshuset (the hen house)
  - Bäcken (the stream, breaks scent)
  - Gödselstacken (the manure heap, breaks scent)
  - Stenmuren (the stone wall, the goal)
  - **The barn stands between the yard and the wall,** so every way over is three steps: grass → stream → wall, or yard → manure heap → wall.
- **Scent (0–3):** fades by 1 every hour, and +2 in every zone where we end the hour. Grass, the stream and the manure heap hide it. It shows as paw prints (hover explains).
- **Two dogs (Rapp and Tass)** sleep for the first hour.
  - Then each hour they follow the strongest trail (the second dog takes the second strongest) and run up to 2 steps.
  - The zone where they stop is marked "Rapp · skadar". They bite everyone there who isn't in the air: an injuring hit that gives bleeding.
  - The dogs can never be fought.
- **The alarm (0–5)** sits in the HUD:
  - +1 when the dogs bite
  - +1 for each lure
  - +3 when a predator takes a hen
  - **When it's full, the farmer comes out.** Each hour the flashlight aims at the open zone with the most of us ("Ficklampan · dödar"), and whoever stands there is killed (the last moment applies). Cover protects.
- **Locka hundarna** (lure the dogs, ◆1): select the fox or the owl and press the button. The bait moves up to 2 steps, the dogs turn toward it, and the alarm gets +1. If the bait then gets away, the dogs bite nothing.
- **The hen house:** a predator within one step of it, with belief ≤ its hunt line + 2, goes for the hens instead of one of us (⚑ "går mot hönsen"). It gets +2 belief, and the alarm gets +3. It's the lesser evil.
- The forecast "När timmen går" shows where each dog ends up and whom it bites, the hen raid, the alarm, and the flashlight's victims.
- Balance (lead-only bot, 200 whole runs, verse *Ingen lämnas kvar*):
  - 4.6 of 6 reach the farm
  - 3.4 cross the wall
  - 0.4 die on the farm
  - the farmer comes out in about 1 run in 3
  - about 1.5 survivors reach Åkrarna injured
  - Before the barn blocked the yard, a straight rush crossed 4.1 with almost no losses.

### Guiden (the guide): how to play each area
- A **"Guide"** button in the top bar opens a rulebook card for the area we're in. It **opens by itself the first time** you enter an area, remembered per browser in localStorage `ingen-lamnas-kvar/guides-seen`.
- **Sections:**
  - **Målet** (the goal)
  - **Kartskiss** (map sketch): drawn from the encounter's own zones and coloured by role (start / goal / cover / open danger / hidden). Hidden zones show as "?" until found.
  - **Så går en timme** (how an hour goes): shared by all areas
  - **Faror** (dangers): each row says whether it injures or kills
  - **Skydd & knep** (shelter and tricks)
  - **Tips**
- **The text** lives in `src/data/guides.sv.ts`. Numbers (hours, alarm, scent) come from the rules, and a test checks that every encounter has a guide.

## Milestone 3 – the journey (done)
Design from the milestone 3 interview:
- **Path choice** mixes three things: fog (Kvarn sometimes remembers wrong), visible cost, and the animals' voices.
- **Day/night:** the same place plays with other rules.
- **New area:** Ån (the river), with slippery stones, a current that carries you away, and a beaver dam.
- **Seasons** come in a later milestone.

### Step 1: day and night (done)
- **The time follows the journey:** the glen's last night → the road at night → the fire, "Vid gryningen släckte vi elden" → the next place by day. After each encounter the clock flips.
- **"Vänta till natten/dagen"** on the map costs **−1 hope**, so the other time of day is a choice with a price. Each option on the map shows what the time changes.
- **The road:**
  - **by day:** more cars (fewer quiet hours, both lanes more often), no dark cars, no moon
  - **at night:** as before
- **The farm:**
  - **by day:** as before
  - **at night:** the farmer sleeps deep (the alarm goes up to 7). The dogs can't see a lure, so *Locka hundarna* doesn't work. Scent fades only every other hour in the cold air.
- **The moon only matters over the road at night.**
- **The art:**
  - the road by day: a grey morning palette via CSS variables
  - the farm at night: a dark blue veil, stars, and lit windows that shine through when the farmer comes out
- **The guide** has a "Dag och natt" section that marks the current time.
- **Balance** (lead-only bot, 300 runs), saved animals:

  | Leg | Night | Day |
  |---|---|---|
  | Road | 4.5 | 4.6 |
  | Farm | 3.4 | 3.4 |

  Neither time dominates. The difference is in what a human can do: a lure by day, peeking at traffic by night.

### Step 2: Ån, the fork and the voices (done)
- **The fork:** from Granbacken the way splits: **Gården** ("Fast mark och en mur – men hundar") or **Ån** ("Inga hundar – men vattnet väntar inte på någon"). Both lead on to Åkrarna. The map shows each place's kind (road / farm / river).
- **Ån** (`src/engine/encounters/river.ts`), 8 hours, start at Strandbrinken, goal at Andra stranden:
  - **Routes across** (updated in step 3: three stones, four steps):
    - **over the stones:** 3 steps (Första stenen → Andra stenen → the far bank)
    - **through the current:** 3 steps (a stone → Strömmen → the far bank)
    - **over the beaver dam:** 2 steps
  - **Hala stenar** (slippery stones): each hour 0–2 stones are telegraphed as wet. Whoever stands there when the hour passes slips into Strömmen. *Bita ihop* (brace) holds you on the stone. Since 7.2 the old card is gone: the guard skills that brace do it instead (Gräva ner sig, Gömma sig, Frysa stilla, Hacka, Stå som en sten, Stampa varning).
  - **Strömmen** (the current): calm or strong hour by hour (50%, never in the first hour).
    - A strong current carries small and medium animals toward the rapids. That's a killing hit with a last moment: "X grep tag i Y och höll emot".
    - **Who isn't carried away:**
      - the large (Gamla Ljung), and anyone in the current next to the large one
      - the toad: Kvarn swims
      - fliers with a whole wing
  - **Bäverdammen** (the beaver dam): "Dammen n/4", +1 per step, +2 for the large.
    - At 4 it breaks: whoever is on it falls into the current, the dam closes (`s.closed`), and the flood wave keeps the current strong for 2 hours.
    - The forecast warns before the last step.
  - **By day, the heron** watches the stone where most small animals stand and pecks them (injures: bleeding).
  - **At night, the cold:** anyone in the water (a stone or the current) loses 1 belief.
- **The voices** (`src/engine/voices.ts`, `src/data/voices.sv.ts`): at a fork, up to two animals speak up, preferably for different paths.
  - **Nature (weight 1):**
    - Kvarn and Gamla Ljung want the river
    - Fröna fear the water
    - Sotfot and Skymning fear the dogs
  - **The body speaks louder (weight 2):**
    - limping → afraid of the stones
    - bleeding → "Hundarna känner lukten av mitt blod"
    - hungry predator → wants the hens
  - **Effect:** going their way gives +1 belief, going against them gives −1. Under *Vi lyssnar på den äldste* the elder counts double.
- Balance (lead-only bot, 300 runs from the fork):

  | Route | Saved, of 4.5 who arrive |
  |---|---|
  | farm | 3.3–3.4 |
  | river | 3.4–3.7 |

  The routes are close; the difference lies in how you play.

### Step 3: Kvarn's foggy memory and the owl scouting (done)
- **Every place but the road has a true variant**, rolled from its own stream of the seed (`rollMemory`), so the rest of the run plays out the same:
  - **Gården:** *hundarna sover* (the dogs sleep) / *gården är vaken* (the farm is awake: the alarm starts at 3 and the dogs are up from the first hour)
  - **Ån:** *ån är lugn* (calm) / *ån svämmar över* (in flood):
    - 6 hours instead of 8
    - a strong current in 75% of hours, from the first one
    - every strong hour washes over all three stones
    - the dam starts at 3/4
  - Hard with p 0.4.
- **Kvarn's guess** matches the truth in 2 of 3 places. The map shows "Kvarn tror: hundarna sover?" under fogged places and in the path notes.
  - **On arrival:** "Det var som Kvarn mindes …" or "Kvarn mindes fel: ån svämmar över."
  - The top bar names a hard variant ("Ån i dagsljus · ån svämmar över").
- **Skymning scouts at the campfire:** a new seat, "Spanar", only for a flier with a whole wing.
  - The scout reveals the true variant of every place within two paths ("Skymning såg: … ✓").
  - In return Skymning doesn't heal, gets no place by the embers, and isn't counted as alone in the dark.
- **The river got its third stone:** over the stones or through the current is now four steps, as on the road, so no one gets across in a single hour. Before, a lead-only bot carried one animal all the way over per hour, and the stones and the current never mattered.
- **Balance** (lead-only bot, 300 runs; saved, of about 4.6 who reach the fork):

  | Route | Normal | Hard |
  |---|---|---|
  | Gården | 3.43 | 2.93 (awake) |
  | Ån | 3.57 | 3.14 (flood) |

  The hard variants hurt clearly but aren't hopeless, which makes scouting worth its price.

## Milestone 4 – newcomers and proposed verses (done)
Design from the milestone 4 interview:
- **Newcomers:** rescued mid-danger, and strangers with an agenda.
- **The rescue:** built on trust, with a special action card that is always in hand while someone needs saving.
- **The stranger:** knows the way, for a price.
- **Proposed verses:** born from a death, from a bond, from fear, plus crisis promises. Mostly proposed at the fire, rarely in the last moment.
- **No group limit.** The hand stays 5 cards whatever the size, so hope is shared thin.
- **First new species:** the hare.

### Step 1: the rescue – Tistel the hare (done)
- **Where Tistel waits:** the first time we come to Gården or Ån, someone is trapped there. Tistel, a young hare, sits in a snare by Hönshuset (close to the dogs) or stranded on Tredje stenen. There's only one per run (`s.met`).
- **The special card:** a card of its own lies beside the hand while Tistel waits (no owner colour, never discarded):
  - **Nå fram** (◆1): an animal within one step gives +1 trust. A predator only frightens Tistel.
  - At **2/2 trust** it becomes **Befria** (◆1): an animal beside Tistel frees Tistel.
- **Once freed,** Tistel is one of us:
  - belief 4, the *skygg* trait plus one random
  - three cards straight into the discard pile
  - bond +1 with the one who freed Tistel
  - just as vulnerable as the rest of us
- **The hare:** runs 2 steps when led, bolts easily (+2), and has the species card **Språng** (◆1, up to 3 steps).
- **Left behind:** "Vi lämnade Tistel i snaran vid hönshuset." costs −1 hope. No verse breaks, because Tistel wasn't one of us yet.
- **UI:** a trembling Tistel token with trust in the name tag, the card beside the hand, a forecast line, and a "Någon att rädda" section in the guide. With 7 or more in one zone, the tokens shrink so they fit.
- **Balance** (bot, 300 runs; a rescuing bot vs one that ignores Tistel). Ours saved, of 4.6 who arrive:

  | Route | Ignore Tistel | Rescue Tistel | Tistel saved |
  |---|---|---|---|
  | Gården | 3.15 | 2.35 | 44% of the time |
  | Ån | 3.39 | 3.16 | 66% of the time |

  The rescue is a real dilemma: on the farm, the hen house lies in the dogs' path.

### Step 2: the crow at the campfire – a meeting in frames (done)
- **When it comes:** we arrive at the fire, and something ahead is still only Kvarn's memory. A crow lands on a branch, and the meeting plays out frame by frame before the seating.
  - Each frame shows the crow on its branch, the last of us who spoke facing it, and the words.
  - Our replies are buttons in the speaker's colour.
  - A reply only appears if its animal is with us.
- **The frames** (`src/data/meetings/crow.sv.ts`, data with conditions and effects):
  - **Eden:** "Vad vill du ha?" → **the price**. Give a card (picked from the deck, gone for good) or a place by the embers (only one pair tonight). Either way, the crow tells us. Or say "Det är för dyrt."
  - **Kvarn:** "Jag minns vägen själv." → the crow says *how many* places Kvarn remembers wrong, but not which. Kvarn gets +1 belief if Kvarn was right everywhere, −1 otherwise.
  - **Sotfot:** "Vi kanske kan hjälpa varandra…" → the fox's two offers:
    - **a trick:** the chance is Sotfot's belief ×10%, shown on the reply. If it works, the crow tells for free and Sotfot gets +1 belief. If it fails, the crow snatches one of Sotfot's cards and flies off.
    - **giving up a place:** Sotfot sits in the dark tonight, and the crow tells.
  - **Skymning** (wing whole) lifts its wings → crows hate owls. Skymning can scare the crow away (Skymning +1 belief, no knowledge), offer to fly there itself (the crow leaves offended), or draw back.
  - **Gamla Ljung:** "Varför sitter du här ensam?" → the crow's flock lived in the glen. Ljung tells the crow about the glen: Ljung sits apart all night (no rest, no embers, but not alone), and the crow tells.
  - **Sicksack**, when hungry: "Kom lite närmare, fågel." → the crow flees.
  - **"Nej tack. Flyg vidare."** → the crow leaves.
- **The cost lingers into the night:** `s.fireDebt` (fewer embers, someone apart, someone in the dark) shapes the seating. We can't rest until the crow has had its answer.
- **The seating is dragged:** we drag the animals to spots in the fire scene (Vakten, Glöd 1 and 2, Spanar, Mörkret), or tap an animal and then a spot.
  - Dropping on someone swaps the two.
  - A spot that can't take the animal refuses it, with a line why ("Bara den som kan flyga kan spana").
  - Those the crow has placed are locked.
  - The side panel only shows information.

### Step 3: proposed verses – promises the animals ask of us (done)
- **The meeting system is shared:** `src/data/meetings/` holds a registry with `crow` and `proposal`. Replies can name their speaker by who is with us, so whoever speaks for or against a promise depends on the group.
- **At the fire,** at most one promise a night (after the crow, if it comes), from the strongest reason:
  - **A death:** the one who stood closest asks.
    - after a car, truck or the flashlight: *"Vi går aldrig ut i ljuset"*
    - after the rapids: *"Vi går aldrig i strid ström"*
    - after any other death: *"Ingen sitter ensam i mörkret"*
  - **A bond at 3:** *"{A} och {B} lämnar aldrig varandra"*.
  - **Fear** (shock, or belief ≤ 3):
    - Fröna, with water ahead: *"Vi går aldrig över vatten"*
    - Sotfot, with a farm ahead: *"Vi går aldrig in på en gård"*
    - otherwise: *"Vi går bara i mörkret"*
- **The frames:** the one asking stands in the picture, the promise lies on a paper card (what it binds us to, what it gives), and then:
  - **Eden:** "Vi lovar." or "Det kan vi inte lova."
  - **A close friend** (bond ≥ 2): "Jag lovar också." If we promise, the friend gets +1 belief.
  - **The one it would cost:**
    - Kvarn against water
    - Sicksack against the farm
    - Ljung against the light
    - Skymning against "Ingen sitter ensam"
    - Fröna against the dark

    If we promise anyway, the objector gets −1 belief. If we refuse, +1.
  - **A hungry predator mocks it:** the one asking gets −1 belief.
- **In the last moment** (50%, seeded), the one just saved by someone throwing themselves in the way may ask: *"Jag lämnar dig aldrig, {B}."* It's asked right there, mid-encounter, and nothing else happens until it's answered.
- **The rule:**
  - **Accept:** the one asking gets +2 belief.
  - **Refuse:** they get −2.
  - **While a promise holds,** its asker never doubts below 3, and the fire gives +1 more hope if every promise is kept.
  - **Broken,** the words turn ("Vi gick över vattnet."), with −1 hope and −2 belief for the asker.
- **The breaks hook in:**
  - hits from the light, and the rapids, in `processHits`
  - deaths and those left behind, for bonds and crisis promises
  - sitting alone at the fire
  - travel: the river, the farm, going by day
- **Warnings:** the map warns on any path that would break a promise ("⚠ Bryter Frönas löfte"), and so does the fire before someone sits alone. Promises show in the poem in the asker's colour.

## Milestone 5 – the full journey (in progress: region 1 done)
Design from the milestone 5 interview:
- **The run:** 5 regions, 1.5–2 h.
  - Dalen first, Skogsbrynet last.
  - In between, after each boss, we choose between **2 regions drawn at random** from Åkrarna, Stadens utkant, Mossen and Höglandet.
- **Each region is a map like Slay the Spire's,** drawn as Kvarn's sketch: **6 rows and a boss**.
- **Places come in four kinds:**
  - **Faror** (dangers, the encounters)
  - **Möten** (meetings)
  - **Fynd** (finds)
  - **Lägereld** (a campfire)
- **Story parts both give and take:** cards, belief, bonds, hope, injuries and healing, newcomers, knowledge.
- **There's no clock across the run.** Each region ends with its own boss:

  | Region | Boss |
  |---|---|
  | Dalen | Maskinerna |
  | Åkrarna | Skördetröskan |
  | Stadens utkant | Natten i staden |
  | Mossen | Dimman |
  | Höglandet | Stormen |
  | Skogsbrynet | **Jägaren**, the final boss |

- **Seasons** wait for later.

### Step 1: Kvarns karta – the region of Dalen (done)
- **Drawn anew every run** (`src/engine/regions.ts`, seeded with its own RNG stream) from the region's places (`src/data/regions/dalen.ts`):

  | Row | What's there |
  |---|---|
  | 1 | **Vägen** (the glen's last night, always first) |
  | 2–5 | 2–3 places each, mixed danger 42 %, meeting 33 %, find 17 %, fire 8 % (the fire only in rows 3–4) |
  | 6 | **Granbacken**, the last fire |
  | 7 | **Åsen**, where the machines wait |

- **Paths run to the nearest places in the next row,** and sometimes to a neighbour too. Every place can be reached.
- **Every way through keeps these rules** (otherwise it's redrawn):
  - at least 2 dangers
  - at least 1 meeting or find
  - at most one fire along the way
  - never two finds in a row
  - never the same danger twice in a row
  - places side by side differ where they can
- **Dalen's places:**
  - **Dangers:** Vägen, Gården, Ån and Landsvägen.
  - **Story:** *Koltrasten* (a meeting in Björkdungen) and *Det ihåliga trädet* (a find).
  - **A fire:** Gläntan.
- **On the map:**
  - Each place has a symbol for its kind (road, farm, river, two figures, a leaf, the fire, the machines).
  - Only the places we can go to next are named; the rest lie faded in the fog.
  - Kvarn's memory, the owl and the crow, day and night, the voices and the promise warnings all work as before, now reaching the next rows.
- **Meetings and finds** open as frames on the map when we arrive, and nothing else happens until they're answered:
  - **Koltrasten:**
    - Listen: +1 hope, and everyone +1 belief.
    - The owl hunts it: Skymning +2 belief, −1 hope.
    - Fröna urges us on.
  - **Det ihåliga trädet:** bleeding and shock heal for everyone but the one who keeps watch (−1 belief).
- **For now,** Åsen ends the run ("Åsen" on the end screen). Maskinerna come in step 3.

### Step 2: Dalen's finds and meetings (done)
Every story part is a meeting in frames (`src/data/meetings/dalen.sv.ts`). Replies are spoken by whoever is with us, and some are gambles whose odds show on the reply.

**Finds** (short):

| Find | What happens |
|---|---|
| **Det ihåliga trädet** | Rest. Bleeding and shock heal, but whoever keeps watch outside gets −1 belief. |
| **Ett bärsnår** | +1 hope and +1 belief for everyone. Fröna eat themselves sick (shock), unless Gamla Ljung stops them, which brings Ljung and Fröna closer. |
| **En gammal stig** | Whoever goes first learns a new card from a trait they don't have. |
| **Ett övergivet gryt** | Everyone heals, but Gamla Ljung grieves for the glen and doubts more easily. Or Ljung searches the passages and learns a card. |

**Meetings:**
- **Koltrasten:** listen, or the owl hunts the blackbird.
- **Den döende hjorten:**
  - Stay with it: every bond +1, −1 hope.
  - Ljung comforts it: Ljung +2 belief.
  - A hungry predator is tempted, a gamble on its belief:
    - It resists: +2 belief.
    - It eats: −1 hope, and the prey lose belief and their bond to it.
- **Människorna med maten:**
  - Sneak in (60 %): +2 hope; if it fails, +1 hope and a dog bite.
  - Sotfot steals (Sotfot's belief ×10 %): if it fails, Sotfot is bitten.
  - Fröna in the basket: +1 hope, but shock.
- **Den hungriga främlingen:** give the starved fox a card and it tells you what's ahead, the same reveal as the crow's. Chasing it off costs Sotfot 1 belief.
- **Grävskopans spår:** Kvarn reads the tracks, or we follow them (and the diesel frightens Fröna). Either way we learn how the machines move (`s.knowledge`), and the boss will use that.
- **Kvarns tvekan:**
  - Trust Kvarn: +1 belief.
  - Or Skymning flies ahead: the reveal, but Kvarn −2.
  - Without Kvarn we can only guess: −1 hope.

**The map:** no fork offers the same danger twice. Dalen has 6 meetings and 4 finds, so most maps show at least three different story parts.

### Step 3: Maskinerna – Dalens sista morgon, the glen's boss (done)
- **Åsen is the last place on Dalen's map,** and it isn't a quiet end any more. Below the ridge the machines start at dawn: the boss is always by day, and we can't wait for the night.
- **The board** (`src/engine/encounters/machines.ts`), 8 hours:
  - Gläntan (start)
  - Björkdungen (birches), Hygget (the clear-cut) and Stenröset (the stone pile)
  - Västra and Östra granridån (two curtains of spruce)
  - Åsen (the goal)

  Every way up is three steps.
- **Fällaren (the felling machine):** each hour it turns to a zone with trees (Björkdungen or one of the spruce curtains), never the same twice in a row. When the hour passes, the trees there fall on anyone standing under them. That kills, with a last moment.
- **Bruset (the roar):** anyone in the open (Hygget, Stenröset, Gläntan) next to the felling gets shock. Among the trees you don't hear it, but the trees are what the feller wants. Fliers aren't affected.
- **Schaktaren (the bulldozer):** it takes the ground behind us.
  - Gläntan goes after hour 3, then Björkdungen and Stenröset (in either order) after hours 5 and 7. The clear-cut, where both ways up meet, is never taken.
  - That ground is gone for good. Anyone still on it gets a killing hit with a last moment, and survivors are pushed up out of the mud the next hour.
- **Grävskopans spår pays off here:** if we read the tracks, we see where the feller turns next hour and the whole order the bulldozer takes. Without them, only Gläntan is known.
- **When the last of us is over the ridge,** the run ends with the epilogue ("fortsättning följer").
- **Balance:** a lead-only bot, with no cards, no comforting and always letting go, brings 3.6 of 6 over the ridge on average. A human with cards and last moments should do better, but rarely bring everyone.

## Milestone 6 – Åkrarna, Stadens utkant, and the choice between them (done)
Design from the milestone 6 interview:
- **Two regions first:** Åkrarna and Stadens utkant. After that, the choice between 2 random regions.
- **Each region has at least 4 different scenarios and a boss,** all of them feeling different. Each has 6 rows plus the boss, like Dalen.
- **The bosses:**
  - **Åkrarna: Skördetröskan,** with the hedgehog (an earlier meeting decides whether it trusts us).
  - **Stadens utkant: Fyrverkerinatten,** where the danger is fear itself.
- **Between two regions comes an interlude:** looking back, a proposed verse, and choosing the way.
- **One PR per piece.**

### Step 1: regions and the interlude (done)
- **Regions in a registry** (`src/data/regions/`). Each one has its places and its boss, a fog name, an epilogue, and the promise it leaves in someone.
- **A run remembers its regions** (`s.run`): the ones we have walked, the ones offered, and whether we stand between two. A new region is a new map from Kvarn (`regionJourney`). The animals, deck, poem, bonds, injuries, grief and knowledge all come along.
- **When a region's last place is behind us** (the boss, or its end), its epilogue is told, and then *Mellan två landskap* follows:
  1. **We look back.** Anyone still with us can say something about what we leave (+1 belief). Whoever grieves the region lets go a little.
  2. **The region's promise.** After Dalen, the one who grieves the glen (otherwise the eldest) asks *"Vi går aldrig dit där maskinerna bor"*. It breaks if we choose the way toward the city. Sotfot speaks against it.
  3. **Vilken väg?** The regions not yet walked are drawn, up to two, and we choose among them. Until a second one exists, Kvarn "remembers only one way".
- **Åkrarna, for now:** a map with old dangers in new places (Grusvägen, Gården vid åkern, Kanalen), a few of the story parts that travel, the fires Halmstacken and Vindskyddet, and the end *Bortom åkrarna*, where the run ends for now. Its own dangers and boss come in the next steps.
- **Hovering a button brightens it instead of lifting it.** A lifting button could slip out from under the pointer at its edge and flicker; the browser test caught it.

### Step 2: Rovfåglarna – Fältet under himlen (done)
Åkrarna's first danger of its own (`src/engine/encounters/raptor.ts`), 8 hours.
- **The board,** from the start up to the goal (every way up is three steps):

  | Zone | What it is |
  |---|---|
  | **Åkerrenen** | start, cover for all |
  | **Första, Andra and Tredje fåran** | the furrows: cover only for the small |
  | **Öppna fältet** | open |
  | **Stenröset** | cover for the small and medium |
  | **Häcken** | the goal |

  A new zone flag, `coverFor`, gives cover by size.
- **By day: Vråken (the buzzard).**
  - Its shadow is shown where it will strike, and it glides at most one zone an hour, toward whoever of us stands most exposed. The first hour it only circles.
  - When the hour passes it takes the smallest one without cover:
    - a small one is carried off (kills, with a last moment)
    - a medium one is clawed (bleeding)
    - a large one it can't lift
- **At night: Berguven (the eagle owl).** It isn't seen, only heard: the wingbeats over one of two places, and it strikes in one of them. It hears wings first, so a flying Skymning becomes its target (injured), and the rest of us are spared that hour. Skymning can choose to be the decoy.
- **The air belongs to the birds here:** lifting off is no escape. A shield from a large animal ("Ta emot" from Gamla Ljung) makes the bird let go.
- **Kvarn's memory:**
  - *"en vråk kretsar"* (normal)
  - *"ett vråkpar jagar"* (hard): two birds, two strikes, never over the same place
- **On the map:** *Fälten* is one of Åkrarna's dangers. Skymning and Fröna speak against it at forks.
- **Balance:** a lead-only bot, without cards or comforting, brings 4.5 of 6 across by day and 5.1 at night (4.6 and 4.8 with the pair). The bird kills about one animal in two runs.

### Step 3: Sprutan – Det besprutade fältet (done)
Åkrarna's second danger, 8 hours. A tractor drives the crop rows and leaves a sweet, poisoned mist that the wind carries over the field.

| Row | West | East | Side |
|---|---|---|---|
| goal | **Dungen** | | |
| 3 | Tredje raden | Tredje raden, öst | **Bäcken, övre** (water) |
| 2 | Andra raden | **Ogräset** (cover) | |
| 1 | Första raden | Första raden, öst | **Bäcken** (water) |
| start | **Dikesrenen** | | |

- **The way across:** four steps up through the rows, or three up the stream. The water holds everyone an hour in each part, except those who swim.
- **The tractor** (by day) drives one row per hour, back and forth on a seeded plan, telegraphed.
  - **Who it hits:** whoever stands in that row when the hour passes is run over, a killing hit with a last moment.
  - **Where it never drives:** the stream and the weeds. It passes over the dug-in and under the flying.
  - **The spray:** it leaves mist in its row (on the hard field, *två sprutor*, in the next row too).
- **The mist:**
  - **The wind** is telegraphed each hour (norr, söder, öster, väster), and every patch drifts one zone with it.
  - **Where it ends:** mist that drifts into the stream, the weeds, the ditch, the grove or off the field is gone.
  - **Whoever ends the hour in the mist** is **förgiftad**. That includes the flying and the climbing, since the spray rises to the treetops.
  - **It never kills,** not even a swarm.
- **Förgiftad** (a new injury): the animal's own cards can't be played ("Allt är för tungt"). It can still be led and carried. It heals at the fire.
- **Answers to the mist:**
  - **Swimmers** (the toad, the beaver) wash it off in the stream, and the stream doesn't hold them.
  - **Those dug into the ground** (the mole's Under jord and Gräva gång, the badger's Gräva ner sig) are reached by neither the mist nor the tractor.
- **At night:** no tractor. Three patches of the day's mist lie in the rows, and one more rises each hour.
  - **What we see:** only the wind and about half the mist.
  - **Reading the night** (Läsa natten, Lyssna i marken, Vittring …) shows all of it.
- **Voices:**
  - **Want it:** the toad and the beaver (the stream) and the mole (under the ground).
  - **Fear it:** the mice and the fawn.
- **Save version 22.**

### Step 4: Diket och grinden (done)
Åkrarna's third danger, 9 hours: a ditch that fills, an electric fence, and three ways through it.

| Row | West | Middle | East |
|---|---|---|---|
| goal | **Betet** (beyond the fence) | | |
| fence | **Stängslet** (wire) | **Grinden** (wire) | **Kaninhålet** (small only, slow) |
| ditch | **Diket** (water) | **Spången** (dry plank) | **Diket, öst** (water) |
| start | **Åkerkanten** | | |

- **The way across:** three steps, but the fence stands between the fence row and the pasture. You can move along the fence, from the wire to the gate and from the gate to the hole.
- **Through the fence:**
  - **The gate:** a large one pushes it open, or two of us standing there together *(added so a group without a large animal isn't stuck)*. It costs ◆2 on top of the step, and the gate then stays open for all.
  - **Kaninhålet:** for the small, an hour under the wire.
  - **Over it:** the fliers. The owl's Bära liten takes a small one along.
  - **Under it:** the mole's Gräva gång, with the small ones of its zone.
- **The ditch:**
  - **The level** starts at 0 and rises one most hours, telegraphed.
  - **At 2** it takes the small in the water; **at 3** the medium too. Each is a killing hit with a last moment; a swarm loses members.
  - **Who stands:** the large and swimmers. Beside a large one in the same stretch, the others hold on.
  - **The beaver:** Laga dammen and Fälla träd lower it a level.
- **The wire** hums in about two hours of five, never in the first. When it's on at the hour's end:
  - the **small** at Stängslet or Grinden **die** (last moment)
  - the rest get shock
  - those in the air, the dug-in, and those in the hole are spared
- **Day / night:** by day this hour's pulse and the next are shown. At night only the hum of this hour, and the ditch water is cold (−1 belief).
- **Hard** (*diket är fullt*): the water starts at 1.
- **Voices:**
  - **Want it:** the beaver and the mole.
  - **Fear it:** the mice and the hare (the wire).
- **Tuning:**
  - **Fewer steps:** the board first had a bank row (4 steps, 8 hours). With the gate's ◆2 that needed more Kraft than six animals have, so it is 3 steps and 9 hours.
  - **A slower pulse:** the wire's chance went from 55 % to 40 %.
- **Save version 23.**

### Step 5: Åkrarna's story parts, and Grusvägen (done)
Åkrarna stops borrowing Dalen's story parts: it has six of its own (plus Dalen's *Människorna med maten* and *Den gamla stigen*).

| Part | Kind | What happens |
|---|---|---|
| **Igelkotten i fåran** | meeting | A hedgehog stuck in a deep furrow. Help it up (a large one lifts), then it may join us (belief at most 4, its cards to the discard pile) or go in peace (+1 hope). Or leave it (the eldest −1 belief). If a hedgehog is already one of us, the one in the furrow is someone else. Remembered for the boss (`faranHjalpt` / `faranLamnad`, `igelkottHjalpt`). |
| **Fågelskrämman** | find | Rest in its shade: the hurt heal. The crows remember the crow at our fire: kind crows let us be, cruel ones peck (an injury, or a card taken). |
| **Kråkflocken** | meeting | The crow's family. To friends they tell the way ahead. At the cruel they scream: an owl or the fox scares them off, or we walk on with our heads low (−1 hope). To strangers they name a price: a card, for the way. |
| **Spillsäd** | find | Spilled grain: +2 hope, everyone +1 belief. The mice want to stay. Let them, and they leave us (that breaks *Ingen lämnas kvar*). Or the eldest asks them to come (mice −2 belief), or they carry what they can (mice +1, hope −1). |
| **Den övergivna traktorn** | find | Sleep in the cab: bleeding, shock and poison heal for all. But the most fearful one dreams of the machines (−1 belief). |
| **Haren på åkern** | meeting | Only with a hare among us; otherwise just tracks (+1 hope). One of its kin can join us, or our hare stays with them (that breaks *Ingen lämnas kvar*; the rest +1 hope), or says goodbye (+2 belief). |

- **The crow's memory:** what we did at the fire is recorded (`krakanBetald`, `krakanLurad`, `krakanSkramd`), and the crows of Åkrarna act on it.
- **Staying behind** is a new way to leave us: no grief and no lost hope, but *Ingen lämnas kvar* breaks, because we let them go.
- **Grusvägen** (Åkrarna's first danger) is gravel now:
  - tractors fill both lanes in about a third of the hours, and kill
  - a car now and then
  - nothing unlit, and the next hour is always known, since the tractors are heard long before they come
- **Save version 24.**

### Step 6: Skördetröskan – Åkrarna's boss (done)
The last field of Åkrarna, by day only, 8 hours.

| Row | | | |
|---|---|---|---|
| goal | **Häcken** | | |
| back | Bakre vetet, väst | Bakre vetet, mitten | Bakre vetet, öst |
| front | Vetet, väst | Vetet, mitten | Vetet, öst |
| start | **Fältkanten** | | |

- **The way across:** three steps up through the wheat, and you can move sideways within a row to get out of the way.
- **The harvester** starts its engine in the first hour.
  - **From the second hour** it cuts **two stands an hour**, round the edge from a random corner and either way round, so by the fourth hour the wheat is gone.
  - **Telegraphed:** this hour's strip and the next.
  - **Whoever stands in the strip** is run over (last moment). Only those in the air escape.
- **The stubble:** cut wheat becomes stubble, and standing wheat hides everyone.
  - **The buzzard follows the harvester.** Its shadow falls on the stubble, toward where most of the small and medium stand.
  - **When the hour passes** it takes the smallest there: a small one is carried off (last moment), a medium one clawed, the large never.
- **No hedgehog** in the boss (your choice). The furrow's memory gets one line on arrival.
- **After it:** the run ends with "Fortsättning följer" (no third region yet), and the end screen reads **Bortom åkrarna** (`RegionDef.beyond`).
- **Bot:** 3.58 of 6 safe with the reading bot, about Dalen's machines (3.5–3.9).
- **Save version 25.**

### Step 7: Stadens utkant, and its first danger – Gatlyktorna (done)
- **The third region**, *Stadens utkant* (`src/data/regions/staden.ts`):
  - **Its places:** from *Stadsgränsen* through Gatlyktorna (always first), *Villagatan* (the lamps again), *Infartsvägen* (the asphalt road) and *Ån genom stan* (the river). The fires are *Under bron* and *Skjulet*.
  - **For now:** story parts borrowed from the glen and the fields, and a plain end at *Stadens bortre kant* until the boss Fyrverkerinatten.
- **The order:** until the real choice between two (6.12), the city comes after the fields (`RegionDef.after`), so a run goes Dalen → Åkrarna → the city.
- **Dalen's promise** "Vi går aldrig dit där maskinerna bor" now breaks when we choose the city.
- **Åkrarna has no verse of its own** (your choice).
- **Gatlyktorna** (night only, 8 hours, three steps):

  | Row | | | |
  |---|---|---|---|
  | goal | **Trädgårdarna** | | |
  | yards | Framgården, väst | **Soptunnorna** (dark) | Framgården, öst |
  | street | Gatan, väst | **Busskuren** (dark) | Gatan, öst |
  | start | **Dikeskanten** | | |

  - **The lamps:** each lamp over the street and the yards comes on at its own hour (2–6) and stays on. Each shows "tänds om N timmar". The bus shelter and the bins are always dark.
  - **The man with the dog:** he walks his round (gatan väst → gatan öst → framgården öst → framgården väst …), one zone an hour, telegraphed.
    - **In the light,** the dog finds us where he stands: it bites the smallest (bleeding) and chases the rest back.
    - **In the dark** he sees no one, and the hidden and the flying are never found.
  - **Hard** (*två hundägare*): two walkers, going opposite ways.
- **Bot:** 4.9 of 6 safe, the gentlest so far, as the city's opening.
- **Save version 26.**

### Step 8: Katterna – Bakgården (done)
The city's second danger of its own (`src/engine/encounters/cats.ts`, id `cats`, 8 hours, by day or night). On the city's maps it is *Bakgården* (memory "en katt" / "katterna är tre").
- **The board:** an inner courtyard, three steps. Källartrappan (start) → Cykelstället · Sandlådan · Soprummet → Rabatten · Gräsmattan · Lönnen → Porten (goal). Forward, and sideways within each row.
- **The cats lie in wait:** two (three when hard), each in its own place in the yard. At the start of every hour from the second, each slips to a neighbouring place (seeded, never onto another cat).
  - **By day** we see where each one lies.
  - **At night** only eyes: two places for each cat, one of them real. Insight that reveals the dark (`darkRevealed`) shows the real one.
- **The pounce:** when the hour passes, each cat strikes the smallest of us where it lies. A small one is killed (last moment, source `katt`), a medium one scratched (bleeding). The large are never taken.
- **Our answers:**
  - **Our predators:** one of ours on the ground where the cat lies makes it hiss and back off. No pounce, and next hour it hides two places away.
  - **The large stand guard:** no cat strikes where one of the large stands.
  - **Kasta mat (◆1):** a special card beside the hand, once in the courtyard (`{ type: 'throwFood' }`). That hour the cats fight over the food and strike no one.
  - **The air:** fliers are safe. **Up the maple is not:** cats climb, so the climbing squirrel is taken.
  - **Hidden and curled:** `katt` is among the hunters (the hidden aren't found, a threatened zone is avoided) and the claws (the spines stop it).
- **State:** `s.cats = { at, eyes, scared, fed, foodUsed }`, with save version 27.
- **Bot balance:** the reading bot over 300 seeds keeps 4.9 of 6 (4.94 day, 4.94 night, 4.91 hard day, 4.82 hard night). Gatlyktorna scores 5.0 under the same bot.

### Step 9: Affärsgatan – the shopping street (done)
The city's third danger of its own (`src/engine/encounters/street.ts`, id `street`, 10 hours, by day or night). On the city's maps it is *Affärsgatan* (memory "en vanlig vardag" / "lördag, rusning").
- **The board:** we cross the street, four steps. Gränden (start) → Butiksdörren · Trottoaren · Cykelbanan → Spåret → Cykelbanan · Trottoaren · Bänken → Parken (goal). Forward, and sideways along each sidewalk. It runs 10 hours rather than 8, because four steps for six animals need 24 of the 30 Kraft.
- **The crowd (by day):** each hour it surges along one sidewalk (both on a Saturday), shown this hour and the next.
  - **The small** are stepped on: halt or a broken limb (source `fötter`).
  - **The medium** are kicked aside into a neighbouring zone on the same side, perhaps into the bike lane.
  - **A large one** is seen: people scream, and everyone of ours within one step loses 1 belief.
- **The bikes:** each hour one of the two bike lanes is busy, and it is shown. Whoever stands there is run down (halt or broken, source `cykel`). At night only some hours bring a bike.
- **The tram:**
  - **The timetable:** by day every 2–3 hours, read in advance ("spårvagnen om N timmar"). At night every 3–4 hours, and heard only by its bell, the hour before. On a Saturday every 2 hours.
  - **Whoever is on Spåret when it passes** is killed, with a last moment (source `spårvagn`).
- **At night:** no crowd, but one drunk (two on a Saturday) staggers each hour in one of the open zones. We hear only which side of the tracks; insight that reveals the dark shows where.
- **Shelter:**
  - **Butiksdörren:** neither the crowd nor the bikes pass there.
  - **Bänken:** small only, an hour to crawl out, and safe from feet and bikes.
  - **The air:** fliers are safe from all of it, by the usual rule.
- **State:** `s.street = { crowdPlan, bikePlan, tramAt, drunks }`, with save version 28.
- **Bot balance:** the reading bot over 300 seeds keeps, of 6:

  | | Normal | Saturday (hard) |
  |---|---|---|
  | Day | 4.12 | 3.99 |
  | Night | 4.24 | 3.95 |

  That's close to the fields, and the hardest of the city's dangers. Most losses are animals still on the street when time runs out (about 1.1 a run); the tram and the rest kill about 0.75.

### Step 10: Avloppet – under the city (done)
The city's fourth danger of its own (`src/engine/encounters/sewer.ts`, id `sewer`, 8 hours, by day or night). On the city's maps it is *Avloppet* (memory "det har regnat lite" / "skyfall").
- **The board:** three steps. Brunnen (start) → Tunnel 1 · 2 · 3 → Tunnel 4 · 5 · 6 → Utloppet (goal). Forward, and sideways through the side passages.
- **Each tunnel has a hidden kind,** seeded, two of each:
  - **lågt rör:** the water stands one deeper
  - **gång:** as deep as the level
  - **kant:** one shallower
- **The dark:** a tunnel we haven't found shows only fog and "?".
  - **Found:** a tunnel is found for good once one of us stands in it or beside it. From the shaft the front row is found at once.
  - **Heard:** each hour we hear two tunnels not yet found, and what we hear is true: "det porlar" (low), "steg som ekar" (walkway), "torrt eko" (ledge), "det piper" (rats).
  - **Insight:** cards that show the dark (`darkRevealed`: Känna skakningar, Lyssna i marken, Vittring) show all.
- **The rain:**
  - **The level** starts at 0 (1 after a cloudburst) and rises on a seeded plan: by day half the hours (the storm), at night a third (soft rain), never the first hour.
  - **Swept away:** at depth 2 the small, at depth 3 the medium. It's a killing hit with a last moment (source `avloppet`), reusing `sweptAt` from the ditch.
  - **Who stands:** swimmers and the large, and anyone beside a large one in the same tunnel holds on.
- **The rats** hold one junction (two at night) in any tunnel.
  - **The bite:** when the hour passes they bite the smallest there (bleeding, source `råttor`), unless the toll is paid. The hidden aren't found, and the curled are let go.
  - **Betala tull (◆0):** a special card beside the hand. Choose it, then a card in the hand; that card goes to the rats, and that hour they bite no one. It can be paid every hour.
- **State:** `s.sewer = { kinds, rats, found, heard, level, risePlan, paid }`, the action `{ type: 'payToll', uid }`, and save version 29.
- **Bot balance:** the reading bot over 300 seeds keeps, of 6:

  | | Normal | Cloudburst (hard) |
  |---|---|---|
  | Day | 3.96 | 3.43 |
  | Night | 4.37 | 3.87 |

  Tuned from a daytime rise of 0.6 (which gave 3.80) down to 0.5. It is about as hard as the fields; by day it's the city's hardest.

### Step 11: Fyrverkerinatten – the city's boss (done)
New Year's Eve in the city park (`src/engine/encounters/fireworks.ts`, id `fireworks`, always at night, 8 hours). It is now the city's `end` node, *Stadsparken*, instead of the plain *Stadens bortre kant*. Memory: "några raketer" / "hela stan skjuter".
- **The board:** three steps. Parkgrinden (start, cover) → Buskarna (cover) · Gången · Dammen → Musikpaviljongen (cover) · Gräsplanen · Lekplatsen → Banvallen (goal). Forward, and sideways in each row.
- **The danger is fear:** nothing here kills by itself. Each hour's bursts are telegraphed, with a zone and a strength.
  - **Strength 1** reaches its own zone; **strength 2** also reaches the zones next to it.
  - **The build-up:**

    | Hours | Bursts |
    |---|---|
    | 1–4 | one (strength 1 in the first hour, then 1 or 2) |
    | 5–7 | two |
    | 8, midnight | three, all strength 2 |

    When the whole city fires (hard), there is one more each hour from the fourth.
  - **A bang pushes:** whoever it reaches is driven one zone away from it (seeded, never onto the embankment or into the crowd) and loses 1 belief. Fliers too.
  - **The real threat** is the clock: whoever is still in the park at midnight is left behind.
- **The crowd:** people with sparklers fill one zone of the park each hour (never the same twice running), shown this hour and the next. No one can walk in, but those already there can walk out (`s.closed` for the hour).
- **What helps:**
  - **Bonds hold:** two of us with bond ≥ 2 in the same zone hold each other, and neither is pushed.
  - **Comfort reaches the zone:** Trösta and Tålamod give their belief to everyone in the target's zone.
  - **Cover dampens:** in the bushes, the bandstand and at the gate, only a burst right overhead reaches.
- **State:** `s.fireworks = { plan, crowdPlan }`, with save version 30.
- **After the boss:** the city ends. The end screen says "Bortom staden", and as no regions are left the run ends with "fortsättning följer".
- **Bot balance:** the reading bot over 300 seeds keeps 4.16 of 6 on the normal night, 3.49 when the whole city fires. Skördetröskan scores 4.46 with the same bot. The hard version first added a rocket every hour, which gave 2.83; from the fourth hour on it gives 3.49.

### Step 12: Stadens berättelser – the city's own story parts (done)
The city stops borrowing story parts from Dalen and Åkrarna. It has six of its own, and nothing borrowed (your choice). They live in `src/data/meetings/staden.sv.ts`.

| Part | Kind | What happens |
|---|---|---|
| **Duvorna** (*Takrännan*) | meeting | Pigeons who know the roofs. They won't come down while a predator is near: one steps back (−1 belief to it). For a card they show the way **over the roofs**: our next step on the map may go to any place in the next row, not only the connected ones. The map draws those ways as blue dotted lines. |
| **Barnet vid fönstret** (*Fönstret*) | meeting | A child at a window sees us. **Stand still:** it puts out water and an old sweater (the hurt heal, +1 hope), and remembers us (`barnetSag`). **Hide:** the fawn, or else the most trusting of the prey, −1 belief ("Det ville bara titta"). |
| **Stadsräven** (*Bakom slaktaren*) | meeting | A fat city fox behind the butcher's tempts our predator **least sure of us** (on a tie, the hungriest) to stay, with meat every night. At belief 5+ it refuses by itself (+1), and our hunters eat anyway (hunger 0). Below 5 we answer: **"Vi behöver dig"** (only someone with a bond of 2+ can say it; −1 belief), **"Ät, och följ med oss"** (every predator's hunger 0, the tempted one −2), or **"Stanna då"** (it stays, *Ingen lämnas kvar* breaks, +1 hope). With no predators among us it only looks at our small ones, and the eldest −1 belief. |
| **Soptunnan** | find | Tip it over: +2 hope and every predator's hunger 0, but the greediest (*Hungrig* first, then the hungriest, then a predator) is poisoned half the time. Or a nose (badger, mice or fox) picks the good food: +1 hope, hunger 0, no poison. |
| **Kolonilotten** (*Kolonilotterna*) | find | Sleep in the warm compost: the hurt heal, and it counts as a night by the embers for fading bad traits. But we sleep too long: the next place comes at the other time of day. |
| **Parkdammen** | find | Drink and wash: poison and shock heal, and swimmers +1 belief. The swan guards its nest: a large one stands in its way (+1 belief), and with no large one it bites one of the small (bleeding). |

- **The child in Stadsparken:** with `barnetSag`, the child is in the park with its family. Once, in the first hour their crowd would come right up to us (in a zone next to one of ours), they step aside, and that hour has no crowd (`s.fireworks.childHour`).
- **Paying with a card:** a reply that asks for a card (the crow, the hungry stranger, the crows, the pigeons) is now offered only if we hold a card we can give. Until now, a group left with only memories could get stuck at the crow; the whole-run walker found it on the city's new maps.
- **Save version 31.**

### Step 13: Vägvalet – the choice between the ways (done)
- **One way or the other (your choice):**
  - After Dalen the interlude offers both Åkrarna and the city. We can walk only one, and the other is passed by for good: "Vägen mot … går vi aldrig." (`s.run.skipped`).
  - `RegionDef.after` is gone, so the city may come straight after the glen. Dalen's promise "Vi går aldrig dit där maskinerna bor" still breaks when we choose it.
- **The animals speak at the crossroads,** as at a fork on the map. Up to two voices, for different ways if anyone disagrees, are shown in the way frame. Going their way gives +belief; going the other, −belief (double for the eldest under *Den äldste*).

  | Who | Wants |
  |---|---|
  | badger, toad, adder, hare | the fields |
  | fox, owl, hedgehog, squirrel | the city |
  | mice, mole, beaver, fawn | anywhere but the city |
  | someone grieving the glen | anywhere but the city ("Där bor maskinerna."), weighs double |
  | a hungry predator | the city ("Det luktar mat därifrån…"), weighs double |

- **Arrival by where we came from:** a region may greet us differently depending on the region behind us (`RegionDef.arriveFrom`). The city from the glen: "Dalen ligger bakom oss … Det var härifrån maskinerna kom." The old "Åkrarna tar slut vid en skylt" is kept for a city that comes after the fields.
- **Looking back at the very end:** when no way is left, the interlude still lets everyone look back, and then the story stops ("Fortsättning följer"). Åkrarna and the city have their own look-back line for every kind.
- **Harder the later it comes:** the chance that a place is harder than it looks is 0.4, plus 0.15 for each middle region already walked. Today only one middle region is walked per run, so this starts to count with the next region.
- **Save version 32.**

## Milestone 8 – hope and the group (in progress)
### Step 1: Hoppet väger – hope with more weight (done)
Until now hope only changed the hand size. Now it is the group's **mood**, named in the hope meter, and it reaches will, Kraft, belief and traits (your choice: all four, and no new ways to win hope back).

| | Förtvivlan (0–2) | Oro (3–6) | Tillit (7–10) |
|---|---|---|---|
| **Own will** begins below | 6 | 5 | 4 |
| **Kraft each hour** | −1 | ±0 | +1 |
| **Bad traits by the embers** | never fade; at each fire the weakest who isn't already *Tvivlande* begins to doubt (−1 belief) | fade after 2 nights | fade after 1 night |
| **Hand size** | 3–4 cards | 5 (4 at hope 3) | 5 |

- **Drift at the fire:** as we sit down, anyone whose belief lies 3 or more from our hope moves one step toward it. High hope lifts the doubting, and despair wears down even the faithful. It comes before the embers' own +1.
- **The thresholds follow the moods** *(my proposal)*: every Tillit effect starts at 7 and every Förtvivlan effect at 2 or less, so one word in the meter explains it.
- **The narration** marks a change of mood ("Förtvivlan tar oss." / "Något har lättat. Vi litar på varandra."), and the fire says which way it pulls.
- **The meter** reads "Hopp 8 · Tillit", tinted by mood. Its tooltip says what this mood does, and the Kraft tooltip names the mood's share.
- **Bot:** the crude whole-run walker over 150 seeds per group, keeping this share of the group (before → after): Dalens sista 7.6 → 6.8 %, Rovdjurens pakt 7.1 → 6.5 %, De små 7.9 → 8.7 %, Slumpad 11.3 → 9.3 %. That's about the same: the walker sits in despair (hope ~2 at the end), so it feels the costs, and the drift partly makes up for them.

## Milestone 9 – Mossen (done)
Design from the milestone 9 interview:
- **The third middle region:** the great bog. No people, only water, moss and silence. Its mood is **lost and lonely**.
- **Its four dangers:**
  1. **Gungflyet**, the quaking bog
  2. **Irrbloss**, lights that lure
  3. **Tranorna**, the cranes' dance
  4. **Torvtäkten**, the peat cutting
- **The boss, Dimman:** we lose each other. Only bonds let us lead.
- **One PR per piece,** as for the city.

### Step 1: Mossen, and Gungflyet (done)
- **The region** (`src/data/regions/mossen.ts`):
  - **Its places:** from *Myrkanten* through Gungflyet (always first), *Den stora mossen* (the bog again), *Myrbäcken* (the river) and *Det öppna kärret* (the raptors, a harrier).
  - **The fires:** *Den torra holmen* and *Under granen*.
  - **For now:** story parts borrowed from Dalen, and a plain end, *Mossens slut*.
  - **Text by where we came from:** `arriveFrom` for the fields and the city; the default is from the glen.
  - **Look-back lines:** a lonely one for every kind.
- **The run now holds two middle regions:** after Dalen we are offered two of the three and pass one by. After the chosen region, the last one is the only way on (at the higher hard chance), and after it, "fortsättning följer".
- **The voices:**
  - **At the crossroads:** the toad and the beaver want the bog; the badger and the fawn fear it.
  - **At a fork:** the toad and the beaver want Gungflyet, and the badger doesn't.
- **Gungflyet** (`src/engine/encounters/bog.ts`, id `bog`, day or night, 8 hours, three steps):

  | Row | | | |
  |---|---|---|---|
  | goal | **Tallholmen** | | |
  | 3 | Dyn (soft) | **Spången** | Vitmossan (soft) |
  | 2 | Gölen (soft, water) | Gungflyet (soft) | **Tuvorna** |
  | 1 | Starrkärret, väst (soft) | **Tuvan** (cover) | Starrkärret, öst (soft) |
  | start | **Myrkanten** | | |

  - **Stand still and you sink** (counted in half-steps, `a.sink`): whoever ends an hour on soft moss in the zone they began it in, and isn't flying, sinks.

    | Who | Each hour |
    |---|---|
    | small, the hare, the fawn | ½ step |
    | medium | 1 step |
    | large | 2 steps |

  - **Stuck at 2 steps:** it can't move or be led on its own. A large one in the same zone pulls it free (◆1 more), and *Bära* lifts it out.
  - **Pulled under at 3 steps:** a lethal hit with a last moment. Swimmers float instead, stuck but alive.
  - **Moving, or a firm zone,** lets go.
  - **After rain (hard):** Tuvorna is soft too, and everyone sinks ½ a step more each hour.
  - **Kvarn's memory:** "mossan bär" / "det har regnat".
- **The UI:**
  - **The board:** soft zones are hatched and marked "mjuk mossa · sjunker"; firm ones are marked "bär".
  - **The chips:** "sjunker 1/3", "fast".
  - **The forecast:** who sinks, who gets stuck, who is pulled under, and who floats.
- **Bot:** 5.15 of 6 safe on a normal bog, 4.35 after rain. That's the gentlest opening yet, near Gatlyktorna.
- **Save version 33.**

### Step 2: Irrbloss (done)
*Irrblosskärret* (`src/engine/encounters/wisps.ts`, id `wisps`, always at night, 8 hours, three steps). Memory: "ett irrbloss" / "många irrbloss".

| Row | | | |
|---|---|---|---|
| goal | **Granskogen** | | |
| 3 | Starren (soft) | **Kavelbron** | **Tuvbacken** |
| 2 | Svartgölen (pool) | Mossen (soft) | Djupgölen (pool) |
| 1 | Kärret, väst (soft) | **Stenen** (cover) | Kärret, öst (soft) |
| start | **Ljungkanten** | | |

- **The lights:** each hour one light (two or three when there are many) hangs over a pool or soft moss, shown for that hour.
- **The pull** (your choice: *they pull the doubting*):
  - Whoever has a will of their own (below the mood's line) and stands in or beside a light is drawn to it. A new intent, *lockas mot ljuset*, replaces their own, and when the hour goes they walk one step into the light.
  - Comfort breaks it; the stuck can't follow.
- **The pools:** whoever stands in one when the hour goes is chilled (−1 belief). The small who can't swim drown, with a last moment. Swimmers, and fliers in the air, are fine.
- **The soft moss** sinks us as on Gungflyet: the sinking is now a shared rule for any `soft` zone.
- **One light is true** (your choice): once a night (hour 2–7) a light hangs over firm ground.
  - Whoever stands there when the hour goes gets +1 belief.
  - The toad knows it and says so.
  - The cards that sense the dark (Känna skakningar, Lyssna i marken, Vittring) show it too.
- **Voices at a fork:** the toad and the owl want it; the mice fear the pools.
- **Bot:** 4.77 of 6 on a normal night, 4.89 with many lights. More lights hardly matter to a bot that keeps the doubters off the pools.
- **Save version 34.**

### Step 3: Tranorna (done)
*Tranmyren* (`src/engine/encounters/cranes.ts`, id `cranes`, always at dawn, 8 hours, three steps). Memory: "några tranor" / "en hel dans". Firm ground: no sinking here.

| Row | | | |
|---|---|---|---|
| goal | **Björkbacken** | | |
| 3 | **Videsnåret** (cover) | Starrmyren | **Björkdungen** (cover) |
| 2 | Tranbotten, väst | Dansplatsen | Tranbotten, öst |
| 1 | Kärrkanten, väst | Myrslogen | Kärrkanten, öst |
| start | **Myrkanten** | | |

- **The flock** (your choice: *a flock that dances across*):
  - It dances in one zone of the open bog and moves one step an hour along the edges, never straight back.
  - Its zone is shown this hour and the next.
  - **Hard:** two flocks, starting at opposite ends.
  - It never dances in the thickets.
- **The dance:** whoever stands in it when the hour goes is driven out one zone, aside or ahead but never back, and loses 1 belief. The small are trampled (shock). No one dies; the cost is time.
- **Their call** (your choice): the first hour the flock dances two or more steps from all of us, its call carries, and we hear what lies ahead on the map, as when the crow tells. Once per danger.
- **Voices at a fork:** the hare wants the open bog; the mice and the fawn fear the dance.
- **Bot:** 4.76 of 6 with one flock, 4.25 with two.
- **Save version 35.**

### Step 4: Torvtäkten (done)
*Torvtäkten* (`src/engine/encounters/peat.ts`, id `peat`, always by day, 8 hours, three steps). Memory: "maskinen vilar ibland" / "de arbetar i skift". It's just a danger, with no tie to Dalen (your choice).

| Row | | | |
|---|---|---|---|
| goal | **Tallmon** | | |
| 3 | Myren, väst | **Torvstacken** | Myren, öst |
| 2 | Täkten, väst | Täkten | **Torvstacken, öst** |
| 1 | **Torvstacken, väst** | Torvfältet | Torvfältet, öst |
| start | **Täktkanten** | | |

- **The machine** (your choice: *it cuts ditches that fill*):
  - It drives back and forth over the rows, one row an hour, shown this hour and the next.
  - Whoever stands in its row when the hour goes is run over (it kills, with a last moment).
  - It never cuts the peat stacks, one in each row and offset, so going stack to stack takes sideways steps.
- **The ditches:** behind the machine the row becomes a ditch that fills one level an hour. A full ditch stops the small who can neither swim nor fly.
- **Rests** *(my change after the bot)*: the machine rests every other hour; in shifts (hard), every third hour. The first version (rest every third hour, never in shifts, ditches filling twice as fast) was far too harsh: 3.75 / 1.71.
- **Voices at a fork:** the beaver wants it; the mice and the fawn don't.
- **Bot:** 3.86 of 6 normal, 3.75 in shifts.
- **Save version 36.**

### Step 5: Mossens berättelser (done)
Mossen stops borrowing: seven story parts of its own (`src/data/meetings/mossen.sv.ts`), all about being lost and found (your choice: three meetings, all four finds).

| Part | Kind | What happens |
|---|---|---|
| **Den vilsna** | meeting | Someone of a kind not with us calls in the mist. **Search:** our weakest gets lost a moment (−1 belief); then the stranger joins us, or we lead it home (+1 hope). **Walk on:** the eldest −1 belief. |
| **Eremiten** | meeting | An old one alone on an islet asks for company. **The eldest sits with it:** +1 belief, and learns a skill. **The one least sure of us stays:** it leaves us, *Ingen lämnas kvar* breaks, and +2 hope. **Or we go.** |
| **Ekot** | meeting | Our calls come back in the voices of the dead. The one grieving most **answers** (one grief lets go, +1 belief) or **follows** the voice (all grief lets go; −1 belief, −1 hope). With no one grieving, it only mocks us. |
| **Hjortronmyren** | find | Cloudberries: +2 hope, everyone +1 belief. But we scatter: at the next fire, no bonds grow (`fireDebt.noBonds`). |
| **Det tomma boet** | find | A crane's empty nest: the hurt heal; pairs with a bond of 2+ grow closer (+1); whoever has no one close sleeps alone (−1 belief). |
| **Ryggsäcken** | find | A lost hiker's pack: a map shows the way ahead; the most fearful smells people (−1 belief); the hungriest hunter eats the sandwich (hunger 0). |
| **Myrstjärnan** | find | A still pool: the grieving let go of one grief each, the rest +1 belief. It costs time: the next place comes at the other time of day. |

- **Save version 37.**

### Step 6: Dimman – Mossen's boss (done)
Mossen's end is now its boss, *Dimman* (`src/engine/encounters/fog.ts`, id `fog`, any time of day, 10 hours, three steps). Memory: "dimman lättar ibland" / "tjock som mjölk".
- **The fog** (your choice: *bonds lead, the alone drift*):
  - **What we see:** only where we stand and the zones beside it. Normally the fog lifts every third hour and we see everything. Thick fog never lifts, and from the fourth hour shows only our own zones.
  - **Who can be led:** only an animal that hears someone. That is anyone in the same zone, or one it has a bond of 2+ with in the next zone. In thick fog, from the fourth hour, only the same zone counts.
  - **The lone drift:** whoever hears no one drifts one zone aside when the hour goes. Never back, and never into a pool.
- **Under the fog** (your choice: *the bog itself*):
  - Each row has one firm zone; there are two deep pools, and the rest is soft moss. It is drawn anew every time, so the guide's sketch doesn't give it away.
  - We learn what a zone is by coming close.
  - Sinking and drowning work as in the earlier dangers.
- **Den vilsna remembered** (your choice): if we searched for the lost one on the bog (`vilsnaHittad`), it has found its home and calls to us from the far side. The last row is always seen, and no one there is alone.
- **My changes after the bot:**
  - Ten hours instead of eight.
  - The same zone always hears; bond 2+ only for the next zone.
  - The lone drift aside and never into pools.
- **Bot:** a convoy bot keeps 3.23 of 6 (4.33 with the lost one found); in thick fog 2.32 (2.97). It's crude; see HANDOFF.
- **Save version 38.**

## Milestone 10 – Skogsbrynet and Jägaren (done)
Design from the milestone 10 interview:
- **A short last stretch, not a full region.**
- **Jägaren is a hunt with a dog.**
- **The run ends in the forest, with the poem.**
- **No memories from earlier choices, for now.**

A run is now: Dalen → two of the three middle regions → Skogsbrynet → (Jägaren) → the forest.

### Step 1: Skogsbrynet, the last stretch (done)
- **The route:** once no middle region is left, the interlude offers only Skogsbrynet (`FINAL_REGION`): "Det finns bara en väg kvar nu. Mot skogen." Beyond it, "Vi går in i skogen", and the run ends. "Fortsättning följer" is gone from the main path.
- **A short region:** `RegionDef.middleRows` (Skogsbrynet: 1). The map is the road, one row of 2–3 places to choose between, the last fire, then the end. The fairness rules relax for a single row.
- **Its places** *(my proposal)*:
  - **The first danger:** *Skogsvägen*, the road again ("Vi började med en väg. Vi slutar med en.").
  - **The other dangers:** *Den sista gården*, *Skogsbäcken*.
  - **The fires:** *Under granarna* and *Den sista elden*.
  - **Text by where we came from:** `arriveFrom` for each middle region.
  - **The hard chance:** 0.7, as the third region after the glen.
- **Two story parts** *(my proposal)*:
  - **Skogens doft:** we smell the forest; everyone says what they hope for (+1 belief), and the eldest reminds us how many we were (+1 hope).
  - **Den sista bärbusken:** +2 hope, the hurt heal, and the night falls (the clock flips).
- **For now** the end is a plain *Skogen*. Step 2 makes it Jägaren.

### Step 2: Jägaren, and the ending (done)
Skogsbrynet's end is the final boss, *Jägaren* (`src/engine/encounters/hunt.ts`, id `hunt`, always by day, 10 hours, three steps). Memory: "en jägare" / "ett jaktlag".

| Row | | | |
|---|---|---|---|
| goal | **Skogen** | | |
| 3 | Vindfället (cover) | Gläntan (open) | Mossbacken |
| 2 | Granplanteringen (cover) | Stigen (open) | Bäcken (water, breaks scent) |
| 1 | Ormbunkarna (cover) | Kalhygget (open) | Stenröset (cover) |
| start | **Vägkanten** | | |

- **The hunter:** each hour he looks over a row or a column, shown this hour and the next. With a hunting party (hard), a row and a column. Whoever stands where he looks when the hour goes is shot (it kills, with a last moment), unless they are hidden or in cover.
- **The dog** (your choice: *a hunt with a dog*):
  - It follows our scent with the farm's scent rules, two steps an hour.
  - Where it finds one of us it barks, and next hour the hunter looks there too, *into cover as well*. Without that, a column of cover would lead safely to the forest.
  - Water breaks the scent, the fox or the owl can lure it (◆1), and the hidden are never found.
  - It is leashed for the first hour.
  - A hunting party has two dogs.
- **The ending** (your choice: *the forest, and the poem*): past the hunter, "Vi går in i skogen". The end screen is titled *Ingen lämnades kvar* (no one dead or left), *N av oss kom fram*, or *Eden föll*. It shows the survivors, the memorial stone, the poem, and the promises, kept or broken.
- **No memories** from earlier choices, for now (your choice).
- **Bot:** 3.81 of 6 normally, 3.26 with a hunting party; with comforted animals, 5.00 / 4.00.
- **Save version 39.**

## Milestone 11 – the playtest pass (in progress)
### Step 1: the playtest bot and its report (done)
- **The careful player** (`tests/playtest/player.ts`) plays whole runs through the real engine.
  - **Each hour:** it tries every lead and every card it could play on a copy, lets the hour go in the copy, and keeps whichever leaves us best off. That repeats until nothing beats letting the hour go.
  - **The score:** those alive and with us; minus injuries and the distance to the goal; plus belief and hope; minus a heavy cost for anyone further from the goal than hours remain.
  - **The rest:** in a last moment it picks the better of a shield and letting go. In meetings it avoids the replies that send one of us away.
  - **The caveat:** the dice live in the state, so the lookahead sees each hour's rolls. Its numbers are a floor on difficulty.
- **The report** (`PLAYTEST=1 npx vitest run tests/playtest`, written to `playtest-report.md`): per group, per danger, how we were lost, and where runs fell. A smoke test (one run per group) is in the normal suite.
- **What it found:** see HANDOFF. In short, a careful player nearly always reaches the forest, and the cost of the way is time, not death. Most bosses barely bite; Dimman and Torvtäkten do.
- **Small fixes:** Dimman's first row is *Kärret* (no more "hamnar i dimman"), and the hermit's picture no longer shows a hare.

### Step 2: Avvägningen – a fair bot, and bosses that half hide their blow (done)
**What the user asked for:**
- Blind the bot first.
- Some deaths, mostly at the bosses: each boss should take someone about half the time, and a careful run should reach the forest with 3–4 of 6.
- Tune the bosses that don't bite, and look at Mossen being chosen too seldom.
- Leave Dimman, Torvtäkten and the roads as they are.

**A fair bot** (`tests/playtest/player.ts`):
- **Blind:** each choice is judged over 3 imagined futures with fresh dice (`s.rng` replaced), not the hour's real rolls. It doesn't know which of a boss's two places is real either (`swapFeint`).
- **The clock:** it counts its Kraft against the clock. If the steps left to the goal are more than the Kraft left, someone will be left behind, and the score says so.
- **The crossroads:** it picks a way in turn, not always the first offered. *Mossen chosen too seldom* was this bot artifact, not the game: now each middle region is walked about a third of the time.
- **New report columns:** per danger, *Took someone*, *Dead* and *Left*.
- **A boss harness** (`tests/playtest/bosses.test.ts`): each region's boss alone, from its last fire. Use `PLAYTEST_GROUP` (default 4, about what a run brings), `PLAYTEST_ONLY` and `PLAYTEST_HARD`.

**What measuring showed:**
- A careful reader steps out of every telegraphed blow, and with four of us, time doesn't bind either. Even 4-hour bosses took someone only 13–23 % of the time.
- Most losses are not at bosses at all: people are left behind on the roads when time runs out, which the user chose to keep.

**The feint, the user's choice** (`src/engine/encounters/feint.ts`):
- Each hour, a boss shows two places for its blow, and only one is real. `s.feint[hour]` holds the false one, planned with the real plan.
- **Revealed** this hour by a card that sees the hidden (`s.darkRevealed`: Spana från ovan, Lyssna i marken, Känna skakningar, Vittring …). At the machines, the tracks reveal it too.
- **On screen:** both places are drawn alike, dashed: "Fällaren? · dödar kanske". The forecast and the chips say "X eller Y". Names come in a fixed order (`maybeZones` sorts, `eitherOf` follows the map), so order tells nothing. The next-hour hints are hidden while the next hour is still half-hidden.

| Boss | The feint | The clock (old → new) |
|---|---|---|
| **Maskinerna** | "Fällaren vänder sig mot X eller Y": another standing tree, a spruce line when one stands, since every way up passes one | 8 → 6 hours; the bulldozer at 3, 5, 7 → 2, 4, 6 |
| **Skördetröskan** | At each edge it may go on round or turn back, a real choice each hour; we see both ways. The first cut could have been the far side. | 8 → 5 hours; cutting from hour 2 → 1 |
| **Jägaren** | "Han spanar över … – eller över …": two rows-and-columns. Barked zones stay certain. | 10 → 6 hours; always a row *and* a column (was only with a hunting party); *Vindfället* is no longer cover, so the last row before the forest is open |
| **Fyrverkerinatten** | "En raket stiger … över X eller Y"; midnight is certain. Still never kills. | unchanged, 8 hours |

**The result** (whole runs, 50 seeds per group; before → after):

| Boss | Took someone | Dead per visit |
|---|---|---|
| Åsen | 14 % → 26 % | 0.10 → 0.18 |
| Vetefältet | 1 % → 16 % | 0.01 → 0.10 |
| Stadsparken | 1 % → 3 % | 0 → 0 |
| Jägaren | 9 % → 17 % | 0.05 → 0.17 |

- **Survivors at the forest** (blind bot, before → after): Dalens sista 3.17 → 2.77, Rovdjurens pakt 2.78 → 2.71, De små 4.39 → 3.82, Slumpad 3.48 → 3.13.
- **Short of half:** the bosses fall short of "half the time" for this bot. Pushing them further would take survivors below 3, because the roads already take about 0.6 per crossing in Dalen. Humans read less perfectly than the bot, so in play the bosses should bite harder.
- **Save version 40.**

## Milestone 12 – Ljud och känsla (done)
The user's choices:
- **Music:** the drone follows hope.
- **Ambience:** by region and time of day.
- **Effects:** all four groups – the bosses' blows; cards and leading; hope and belief; the map and the end.
- **Animation:** all four groups – animals walk, blows land, hope and Kraft pulse, the fire and the map.

It comes in two steps. Everything stays synthesised in WebAudio, with no sound files.

### Step 1: Ljudet (done)
**Three buses under the master** (`src/audio/sound.ts`): music, ambience and effects. The scene comes from the state: `sceneOf(s)` in `src/audio/scene.ts` (phase, region, day/night, mood, boss). `App.render()` sets it every time; only a change does anything, crossfading over a second or two.

**Music: the drone follows hope:**

| Mood | The drone |
|---|---|
| Förtvivlan | thin: the low D and a minor third, the filter closed |
| Oro | as before: D, A and the octave |
| Tillit | fuller: a fifth and an octave added, the filter open; every 20–40 s a few slow notes of D pentatonic |

- **A shift of mood:** a short chord, rising into trust or falling into despair.
- **A boss:** a heartbeat under it all, about 50 a minute.
- **At the fire:** the drone sinks and softens.

**Ambience:** the wind as before, a noise bed shaped per region and time, and life now and then:
- **Dalen:** chirps by day, an owl at night.
- **Åkrarna:** larks by day, crickets at night.
- **The city:** a far hum, a siren at night.
- **Mossen:** frogs and cranes; drips at night.
- **Skogsbrynet:** wind in the spruce.
- **The fire** crackles.

**Effects:**
- **Blows:** a new engine event `{ kind: 'blow', what, zone }` (`BlowKind` in `src/engine/types.ts`), pushed by the hazards:
  - the feller and the bulldozer
  - the harvester and the peat machine (`cut`)
  - small and big bursts
  - the shot and the bark
  - the bog's suck, the cranes and the lights

  They play in order, 0.35 s apart.
- **Our own acts** (`App.cue`):
  - a step when we lead (higher for the small, lower for the large)
  - a card's flick
  - a hollow chime when Kraft runs out
  - footsteps on the map
  - a motif when a meeting opens (brighter for a find)
- **Hope and belief:** two notes up or down for hope; one soft note for belief.
- **The end:**
  - *Ingen lämnades kvar*: a full cadence and the melody
  - losses: the same, in minor and slower
  - *Eden föll*: the drone dies away alone

**Settings and debugging:**
- **"Musik på/av"** beside "Ljud på/av" turns off the music alone. It is kept in `localStorage['ingen-lamnas-kvar/music']`.
- **`?debug`** exposes `window.ilkSound`; its `trace` lists what played (for the browser test).

### Step 2: Känslan (done)
All in `src/ui/app.ts` and `src/style.css`, with no engine change.

**Animals walk:**
- Tokens already glided between zones. Now, when a token's zone changes, it walks: the silhouette bobs as it goes.
- A move caused by the hour going (pushed, drifted, a will of its own) sways and slides slower.
- Fliers arc.
- The board remembers each animal's last zone (`lastZone`, cleared on a new board); `moveKind` comes from the action.

**Blows land:**
- `App.play()` holds the board for cars, and now for the `blow` events too: each gets a CSS overlay on its zone in `.sweeps`, 650 ms apart (`BLOW_GAP`), heard at the same moment. Then the hits, the new board and any last moment.

| Blow | On the board |
|---|---|
| `fell` | trunks topple, then dust |
| `doze` | a mud wave |
| `cut` | a band mows across |
| `burst` / `bigBurst` | rings of sparks (three for a big one) |
| `shot` | a muzzle flash and a ring |
| `bark` | ripples |
| `suck` | a closing ring |
| `crane` | wings sweep past |
| `light` | a blue glow |

**Hope and Kraft:**
- The hope pips flash when hope rises; the meter shakes when it falls.
- The mood's name fades in when the mood shifts.
- Kraft diamonds dim as they are spent and pop when refilled.
- A token's belief flashes up or down when it moves.

**The fire and the map:**
- At the fire, a breathing glow and eight sparks rising on staggered delays.
- On the map, the way we just came draws itself and the paw prints appear one by one, once per new place (`freshPath`).

**Reduced motion:** under `prefers-reduced-motion`, the global rule cuts every animation short. The blows become a brief still highlight of their zone, the sparks are hidden and the path is simply drawn.

## Milestone 14 – Pappersdioramat (in progress)
**What the user chose:**
- **Better graphics:** a 3D web version in Three.js, rather than a move to Unreal.
- **The look:** a paper diorama. After the user's reference pictures, that means a **paper shadow box**:
  - a deep frame
  - layers of cut card one behind another, each casting a soft shadow on the next
  - ribbed and furrowed card, grass fringes, puffy paper clouds
  - warm muted colours by day, a deep teal sky at night
- **The animals:** cut-out standees.
- **The camera:** fixed, with gentle parallax.
- **The pilot:** Dalen's road, behind a toggle.

### Step 1: the road (done)
**How it fits the game:**
- `three` (0.186.1) is loaded only when the diorama is on (a separate chunk, about 136 kB gzipped). The flat game is unchanged and is still the default.
- A **"Diorama / Platt"** button on boards that have one (only the road so far). It is remembered in `localStorage['ingen-lamnas-kvar/diorama']`. Without WebGL the button doesn't show.
- **The overlays stay as they are.** The flat board's zone, marker and sweep layers are laid onto the paper ground with a CSS `matrix3d` homography that matches the camera (`src/ui/diorama/layout.ts`), recomputed every frame. So clicks, lead targets, telegraph marks and car sweeps work unchanged, drawn in perspective on the paper.
- The DOM tokens keep the names, belief and chips, and stand over the 3D standees (`Frame.tokens`). Their own silhouettes are hidden.

**The scene** (`src/ui/diorama/road.ts`, `paper.ts`, `diorama.ts`):
- **The stage:** the board is raked about 34° toward the back, like a theatre floor, and seen almost straight on.
  - Each zone is a strip of card overlapping the one behind it: ribbed for the verges, plain grey (or gravel) for the lanes, with white dashes.
  - Grass fringes stand along the verges, and the culvert is an arch at the edge.
- **The box around it:**
  - birch wings at the sides, and a fringe of grass and flowers along the front
  - behind: a pine row, three rolling hills (two furrowed), two ranges of blue mountains, paper clouds, the sky, and the moon at night
  - an orange card frame with an inner shadow (CSS)
- **Cut-outs** are canvas drawings with a thin cut edge (cream by day, grey-green at night) on alpha-tested planes, so their shadows keep their shape. The standees are the existing silhouettes (`silhouetteSvg`).
- **Light:** a warm key from the upper left (a cool moon at night) with shadows, plus a soft front fill. The sky and the moon are unlit, so they keep their colours.
- **Motion:**
  - standees hop when led, and sway and slide when pushed
  - a hit makes them shudder; a death makes them tip backwards; when gone, they vanish
  - paper cars drive across their lane, with a headlight cone unless dark
  - lanes where a visible car will come glow faintly
  - the camera drifts a little with the pointer
  - rendering happens on demand: it idles when nothing moves
- **Reduced motion:** no parallax and no hops.

**Testing:**
- `tests/engine/diorama-layout.test.ts` checks the mapping and the homography.
- `tests/e2e/diorama.spec.ts` turns the diorama on, checks the canvas and the labels, leads an animal by clicking its lane on the 3D board (`?debug` exposes `ilkDiorama.zoneCenter`), and turns it off again.
- **Headless runs** need software WebGL: `playwright.config.ts` passes SwiftShader flags. `PW_CHROMIUM` can point at another Chromium build.
- **Also:** the page gained an inline favicon, because full Chrome asks for `/favicon.ico` and logs a 404 otherwise.

### Step 1b: a polish pass (done)
The user said it could look better. Compared with their references, the road was evenly lit, flat in colour, sparse, and didn't feel miniature.

**Light:**
- a low, warm key raking in from the upper left (moonlight from the right at night)
- soft VSM shadows
- Neutral tone mapping, which keeps the colours true
- a weaker ambient light, for contrast

**Post-processing** (`post.ts`):

| Quality | Who gets it | The chain |
|---|---|---|
| `full` | desktop | ambient occlusion (GTAO), a shallow depth of field focused on the board (the miniature look), bloom on the moon, the lamp and the headlights, a vignette and fine grain |
| `light` | phones | bloom and vignette only, at a pixel ratio of at most 1.5 |
| `off` | automated browsers (`navigator.webdriver`) | nothing |

`?post=full|light|off` overrides the choice.

**Paper** (`paper.ts`):
- a generated fibre normal map on every sheet, and a small tone jitter from sheet to sheet
- every cut-out has a darker card backing just behind it, so it has thickness
- the big flats (hills, mountains, clouds) curl gently
- the clouds glow a little, like tissue

**A real box:** the orange frame is in the scene now, just in front of the flowers. Its bevelled inner walls run back round the scene: the top wall falls in shadow and the left one catches the light.

**Dressing** (`road.ts`):
- worn asphalt with cracks and broken edge lines
- a post-and-rail fence along the far verge, with stones and bushes beyond it
- roadside reflector posts, and the yellow moose-warning sign
- a second row of grass
- at night, a street lamp pooling warm light
- among the hills, the glen's last farm: a red cottage with white trim, its windows lit at night, and a barn

**The animals:** each standee has a second, darker layer of card offset behind it, and a soft contact shadow at its feet.

**Cost:** the scene builds in about 0.4 s. In the container's software WebGL a frame takes about half a second, so the browser test waits up to 20 s for the canvas. On a GPU a frame takes milliseconds. `?debug` shows `ilkDiorama.timings()`.

## Milestone 7 – the animals rethought (done)
Your direction:
- **Animals are species, not named characters.** No one has special cards for being who they are.
- **Cards are each species' skills,** Darkest Dungeon-style: 6 per species, 3 equipped. Skills are unlocked by surviving dangers, from story parts, and by being taught.
- **Traits are modifiers,** good and bad, and are gained along the way.
- **The group is chosen from 3 combinations,** This War of Mine-style.
- **Those we rescue are random animals.**

### Step 1: individuals instead of characters (done)
- **Every run, each of us is someone new of our kind** (`src/data/animals.ts`).
  - **Species and names.** A species has its size, nature (predator, flier, swimmer, swarm), starting belief and its own names, with the old names among them. The name is drawn from the seed, on its own stream, so the rest of the run plays out the same.
  - **Ids.** An animal's id is its kind (`badger`, `toad`, `fox` …), numbered if two share a kind.
  - **The group.** The start group is a list of kinds, with two roles:
    - **the eldest** (called "Gamla …"), the one *Vi lyssnar på den äldste* is about
    - **the guide**, whose memory the map is
  - **Starting bonds** are between kinds.
- **The story speaks to roles, not names** (`src/engine/roles.ts`): one of a kind, the guide, the eldest, whoever can fly, the hungriest predator.
  - **Replies:** the crow's and the glen's meetings, the promise objectors, the voices at forks and the looking back all answer by role. A reply is only offered when someone of that kind or role is with us.
  - **Texts:** Kvarn's memory is now *the guide's* memory, and the map, the arrivals and the crow say the guide's name ("er padda" by the guide's kind).
- **Own will** (`src/engine/will.ts`):

  | Belief | Will |
  |---|---|
  | 5 and up | follows |
  | below 5 | own will, mostly hesitating and freezing (35 % at 4, 55 % at 3) |
  | below 3 | worse: fleeing back and bolting (85 %) |
  | 0 | leaves |

  - **Traits move the lines:** *Modig* holds out to 4; *Skygg* gives way already below 6 in daylight.
  - **Shock and grief weigh like a point of belief less each.**
  - Predators still hunt by the truce's own threshold.
- **Rescues are someone new:** whoever is trapped has a kind and a name drawn when we arrive. For now always a hare; random kinds come in step 6.
- **Balance:** a lead-only bot brings 3.8 of 6 over the ridge (was 3.6). Those at 5–6 belief now always follow.

### Step 2: the species' skills (done)
- **Each kind knows six things** (`src/data/skills.ts`): four first skills and two that are learned on the way.

  | Kind | First skills | Learned on the way |
  |---|---|---|
  | Grävling | Bära, Ta emot, Trösta, Gräva ner sig | Den gamles röst, Stå som en sten |
  | Padda | Gamla vägar, Simma, Läsa natten, Tålamod | Lyssna i marken, Gift i huden |
  | Räv | Snabba tassar, Smyga, Gå först, Lockbete | List, Mätt för stunden |
  | Uggla | Spana från ovan, Flyga, Tyst vinge, Vaka | Rop i natten, Bära liten |
  | Huggorm | Ringla, Gift i reserv, Gömma sig under sten, Hota | Värma sig, Ömsa skinn |
  | Möss | Små steg, Sprida sig, Krypa in, Pip i mörkret | Bära ihop, Många ögon |
  | Hare | Språng, Hacka, Frysa stilla, Stampa varning | Locka bort, Vidöga |

- **Each of us starts knowing three of its kind's first four** and carries all three. The cards in the deck are what we carry: three per animal. The traits no longer give cards.
- ***Förmågor*** (the skills screen, on the map and at the fire, never in danger):
  - each animal's six skills: carried ones lit, resting ones faded, unknown ones a "?"
  - a tap carries a skill or puts it down, 1–3 at a time
  - the deck is rebuilt to match
- **New ways to play:**
  - **Hidden** (Smyga, Krypa in, Tyst vinge): not found by dogs, the farmer, the heron or the birds, and leaves no scent.
  - **Dug in or holding still** (Gräva ner sig, Gömma sig, Frysa stilla): can't be hit, but can't move this hour.
  - **The whole zone braces** (Stå som en sten, Stampa varning).
  - **A scattered swarm** loses only one.
  - **Hota:** hunters back off from that zone.
  - **Gift i huden:** a hunt in its zone is given up, and the hunter loses 2 belief.
  - **Mätt för stunden:** won't hunt in this danger.
  - **Calling the frightened back** (Rop i natten, Den gamles röst).
  - **Bait** (Lockbete, Locka bort): the dogs turn to it, and the birds' shadow glides after it.
  - **Swimming:** 2 steps in water.
- **A broken limb** blocks the animal's moving skills (and the owl's flight).
- **Learning and losing:**
  - A story part teaches a skill of the kind. If the animal already carries three, it learns now and chooses on the map.
  - A card the crow or the starving fox takes is a skill its owner forgets.
- **Mourning:** the closest carries on a trait of the dead, without a card.

### Step 3: learning on the way (done)
- **From what we live through.** Every danger survived counts. At 3, two skills of the kind the animal doesn't know are offered; we choose one under *Förmågor* (map or fire). It's carried at once if there is room, otherwise it waits to be chosen. *Förmågor* is marked ● while someone has something to learn, and shows how many dangers are left until the next.
- **From story parts.** *En gammal stig*, *Grytet* and others teach a skill of the kind directly.
- **From each other, by the fire.** Two who share the embers, with bond ≥ 2, can spend the night teaching:
  - **within a kind:** any skill
  - **across kinds:** only comfort and insight (Trösta, Läsa natten, Gamla vägar …)
  - **the cost:** neither of them rests, so the wounds wait. A skill from another kind shows up under *Förmågor* as "lärd av en annan".

### Step 4: traits as modifiers (done)
Traits are who an animal is, not cards. Each new individual rolls **one good and one bad**; the run can add more.

| Good | Effect |
|---|---|
| **Modig** | own will only below 4 (instead of 5); a death hardens it (+1 belief instead of −1) |
| **Lugn** | never bolts |
| **Omtänksam** | Trösta and Tålamod give +1 more |
| **Seglivad** | the first injury in each danger misses |
| **Snabbfotad** | the first step in each danger is free |
| **Klok** | its insight cards draw one more |

| Bad | Effect |
|---|---|
| **Skygg** | own will already below 6 by day; freezes more readily |
| **Hetsig** | bolts rather than freezes, and doesn't freeze near the eldest either *(fades)* |
| **Hungrig** | predators only: hunts at one belief higher, from the second hour of a danger |
| **Tvivlande** | starts with −1 belief; only rolled for animals that start at 5 or more, so no one begins the run hunting or bolting *(fades)* |
| **Ensamvarg** | bonds never grow above 0 |
| **Klumpig** | the first step in each danger costs ◆1 more |

**Earned on the way:**
- *Härdad* (good): saved in a last moment. Works like Modig.
- *Trogen* (good): threw itself in the way. Never flees back.
- *Sörjande* (bad): lost someone with bond ≥ 2. Own will below 6. *(fades)*
- *Ärrad* (bad): broken or halt. Freezes more readily.

**Fading:** a bad trait marked *fades* goes away after two nights in a row by the embers ("Glöden tog Rosts tvivel.").

**The mourning:** the closest animal inherits the dead's first good trait that it lacks (no more inherited cards).

**In the UI:** traits are shown as gold (good) and grey (bad) tags on the oath screen's cast, and with their effect in the inspect panel.

### Step 5: who goes – choosing the group (done)
Before the oath comes **Vilka går?**: four groups side by side, each shown as they would be this run (names, traits, belief, the three skills carried, who is eldest and who remembers the way). You tap one, then swear the oath. Until you swear, *Välj en annan grupp* takes you back.

| Group | Who | The feel |
|---|---|---|
| **Dalens sista** | grävling (eldest), padda (guide), räv, uggla, huggorm, möss | the glen's own six, balanced |
| **Rovdjurens pakt** | räv (eldest), padda (guide), räv, uggla, huggorm, möss | four predators, two prey: the truce is everything |
| **De små** | grävling (eldest, the only large one), padda (guide), möss, möss, hare | many to carry, no hunters among us |
| **Slumpad** | 5–6 drawn from the seed | at most 3 predators, at least 2 prey, at most two of a kind; the eldest is the one with the highest starting belief, the guide a prey animal that isn't the eldest |

- **The kinds are fixed per group;** who they are is rolled from the run's seed. The same kind gets the same individual in every group that has one: they are the glen's animals, and you choose which of them go.
- **Two of a kind** are numbered (`räv`, `räv-2`), get different names, and start with bond +1.
- **Starting bonds** come from the kinds of each pair.
- **A group that already has a hare** meets a second one in the snare.
- **No reroll.** *Slumpad* is the random alternative.
- **Save version 20** (`cast`). The end screen names the group.

### Step 6: new kinds, and whoever waits to be rescued (done)
Five new kinds join the seven. None is a predator; each plays differently.

| Kind | Body | Skills (basic · *advanced*) | Its own rule |
|---|---|---|---|
| **Igelkott** (tro 6) | small | Rulla ihop · Taggar · Snoka · Tyst gång · *Vintersömn* · *Trygg rygg* | **Curled:** bites, claws and talons miss. A predator that hunts it pricks itself (−1 belief). Cars and machines still hit. |
| **Ekorre** (tro 5) | small | Klättra · Hoppa · Gömma förråd · Varna · *Kasta kottar* · *Pigg* | **Up a tree:** nothing on the ground reaches it, but birds do, and a felled or bulldozed tree takes it down. No climbing in water. |
| **Mullvad** (tro 6) | small | Gräva gång · Under jord · Känna skakningar · Mjuk jord · *Gamla gångar* · *Fast mark* | **Nearly blind:** it feels the dark cars and the hidden ways, but never sees the next hour. Gräva gång takes the small ones in its zone along, unseen. |
| **Bäver** (tro 7) | large, swims | Bära · Simma · Laga dammen · Svansslag · *Fälla träd* · *Ta emot* | **Fälla träd:** everyone in its zone crosses one step together, protected. **Laga dammen:** −2 creak at the river. |
| **Rådjurskid** (tro 4) | medium, fast | Språng · Frysa stilla · Små steg · Pipa · *Vittring* · *Leda flocken* | **Led two steps,** like the hare. **Its fear spreads:** when it freezes or bolts, everyone in its zone loses 1 belief. |

- **The fixed groups stay as they were.** *Slumpad* can draw the new kinds.
- **Voices and looking back:** each new kind has its own leaning at the fork (the beaver wants the river, the mole fears it, the squirrel fears the open fields, the fawn the farm, the hedgehog likes it) and its own line looking back on the glen.

**Who waits to be rescued** (at the farm's snare, on the river's third stone):
- someone of a **kind not with us and not met before**, drawn from the seed
- at the river, never a swimmer or a flier
- **predators too:** a trapped predator needs trust 3 instead of 2, and our own predators still give it no trust
- the rescued start at **belief 4 at most**
- **once in each region,** at its first farm or river (before: once per run)

Save version 21.
