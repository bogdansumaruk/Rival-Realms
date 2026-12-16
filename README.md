# Rival Realms | The Shattered Crown

Lead Humans, Orcs, Elves or Undead in a skirmish or a six-island campaign. Open **dist/index.html** to play. No packages, servers, keys or downloads are required after loading the page.

## Winning a battle

The clock counts down from ten minutes at normal speed. Use the speed button for 2x or 4x play.

- Hold the shrine for one point every four seconds. Control it at 7:00 and 4:00 remaining for 25 extra points each time.
- Breach a rival castle for 35 points. The defenders recover their health, gain 40 gold and receive a shield for up to 25 seconds.
- At 1:00 remaining, shields expire. Strongholds can now fall permanently. The shrine strikes enemy strongholds every three seconds, beginning 30 seconds earlier on Crownspire.
- The last surviving faction wins. If the clock expires first, the highest scoring survivor wins. Remaining health percentage, kills and shrine time break ties.

## Controls

Click a castle or the central shrine to issue orders. Select research with 1 to 3, use a hero power with 4, cycle orders with 5 and build with Q, W or E. Research starts automatically after eight idle seconds. Space pauses, Tab toggles the dock and L opens the battle log.

Saves stay in your browser. Use Saved Games to export a backup before switching devices or moving between offline and hosted play. Imported v8 battles keep their original rules.

## Development

Run **node build.cjs** to rebuild the offline page. Run **node checks.cjs** for all four factions, including save and replay checks. **node balance.cjs 4** simulates four battles per island.

## What's New in v8
- **Unique Faction Buildings (12 Distinct Structures + 4 Unique Strongholds):**
  - **Humans:** *Guard Spire*, *Knight Hall*, *Windmill*
  - **Orcs:** *Spike Tower*, *War Camp*, *Slag Forge*
  - **Elves:** *Moon Spire*, *Star Pavilion*, *Sun Well*
  - **Undead:** *Bone Obelisk*, *Crypt Vault*, *Soul Altar*
  - Each structure has custom animated pixel art on the battlefield, matching HUD build icons, and faction-themed tooltips & battle log entries.
- **Unique Faction Units (12 Distinct Unit Classes + 4 Heroes & Custom Projectiles):**
  - **Humans:** *Footman*, *Crossbowman* (steel bolts), *Templar*
  - **Orcs:** *Grunt*, *Headhunter* (spinning throwing axes), *Juggernaut*
  - **Elves:** *Bladedancer* (dual moon-blades), *Longbowman* (emerald arrows), *Grove Warden* (living Treant sentinel)
  - **Undead:** *Skeleton*, *Necro Acolyte* (floating staff-wielder firing purple orbs), *Death Knight*
- **Full-Screen Battlefield:**
  - Seamless edge-to-edge full-viewport battlefield with extended biome terrain & forests (zero letterboxing on any aspect ratio).
  - Sleek translucent floating HUD overlays with a **Fullscreen (`⛶`)** toggle and **Collapsible Research Dock (`▾` / `Tab`)**.

