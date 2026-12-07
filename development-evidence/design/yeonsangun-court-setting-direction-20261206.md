# A's court-setting direction and motion study, 6 December 2026

[SolomonXI] Imtj13, I reviewed your three written settings and made the attached original art-direction board. I recommend the palace threshold for the first visual pass because the opening line already begins at the door. The doorway gives the eunuch-to-king hand-off a clear spatial cause, and it keeps a simple silhouette that can survive phone and short-landscape crops.

![Three original Joseon court setting concepts: palace threshold, audience hall and royal archive](./yeonsangun-court-settings-concepts-20261206.png)

## What I took from the references

- [Pentiment's official art and accessibility notes](https://pentiment.obsidian.net/) show how a game's visual grammar can draw from period materials and how restrained animation can support that style. I am adapting the principle of keeping motion limited and legible, not its manuscript or woodcut look.
- [inkle's official 80 Days page](https://www.inklestudios.com/80days/) describes a strong sense of place and a story that remembers player decisions. I am adapting the emphasis on place and consequence, not its map, layout or art.

The concept image is AI-generated direction art, not a researched architectural plate and not a claim that this invented audience is documented history. Before final art, I will check palace details against Korean cultural heritage sources and keep the story's fiction label visible.

## How the three directions differ

- **Palace threshold:** an open gate divides cool courtyard light from a dark timber interior. The player crosses the sill between speakers. This is my recommended first build because the scene starts outside the audience room and uses the least screen space.
- **Audience hall:** a symmetrical dais and painted screen make rank the dominant idea. It is the clearest formal audience, but risks implying a documented meeting and needs careful phone cropping.
- **Royal archive:** a close writing table, document shelves and a single lamp make the record itself the focus. It feels private and risks implying a secret meeting, so it is a weaker match for this first audience.

## Motion prototype

I made `yeonsangun-threshold-motion-prototype.html` to test one deliberate hand-off: the light travels from the threshold into the room as the active speaker changes from the palace eunuch to Yeonsangun. The scene stays still while the player reads or types. Pause freezes the motion; reduced-motion settings use an immediate cut. The prototype is a direction test, not production animation.

## Next review

Imtj13, please review the board and the motion prototype against the short-landscape and phone captures in `development-evidence/gameplay/`. I recommend we use the threshold as the first art prototype, then test the crop and hand-off on desktop, phone and 844×390 before replacing the live background.

## Prototype checks I ran

I loaded the local HTML prototype in Chromium at desktop and phone sizes. I checked that the scene image loads, the door action changes the speaker and dialogue, the light transition can be paused, and reduced-motion mode uses a direct cut. All four checks passed. The labelled captures are `20261206T183506Z-solomonxi-threshold-motion-desktop-1440x900.png` and `20261206T183506Z-solomonxi-threshold-motion-phone-390x844.png`.
