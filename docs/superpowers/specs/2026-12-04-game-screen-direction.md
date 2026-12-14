# First game screen direction

## Product brief

Build a playable deterministic conversation game in React, with an Express API and authored JSON. The player is present inside the scene. Their choices change dialogue and story state. The screen should read as a video game, not a website or chat service.

## Three materially different game directions

1. **Illustrated visual-novel RPG (chosen):** a full-screen painted palace location, in-world character art, a small game HUD, and a diegetic dialogue and choice panel. Conversation is the main gameplay loop, so this direction gives the player's decisions the most space while staying within a React and Express implementation.
2. **Court investigation adventure:** the player moves between room illustrations, examines hotspots and gathers evidence before speaking to characters. This gives exploration more weight, but needs an authored location and clue system that is outside the first vertical slice.
3. **Branching court chronicle:** decisions appear as scene cards connected by a visible path map, with the court's factions and consequences represented spatially. It makes long-term causality legible, but places the story map ahead of the character encounter.

## Research and adapted principles

- Inkle describes _80 Days_ as a flexible narrative with thousands of choices. We adapt the principle that a choice should move the story and its state, rather than serve as a decorative chat response. We do not copy its art, layout or text. [Official 80 Days page](https://www.inklestudios.com/80days/)
- Failbetter describes _Fallen London_ as a text-led adventure whose narrative evolves through player choices. We adapt the use of persistent qualities to make consequences and available options understandable. We will not add artificial action limits or copy its interface. [Official Fallen London page](https://www.failbettergames.com/games/fallen-london)
- The game catalogue _Episode_ demonstrates scene-led character dialogue. We adapt the close character presence and explicit decisions, while using original art, authored choices and a distinct full-screen HUD. [Official Episode store page](https://game.katygames.com/topgames/episode-choose-your-story)

## Selected screen composition

- Full-bleed 16:9 playable scene with illustrated kitchen environment and in-world character sprite.
- Small chapter and favour HUD at the top; pause opens accessible game controls.
- Dark dialogue panel anchored along the lower scene with speaker name, a scrollable transcript, and a required free-text input. Do not display suggested-reply buttons.
- Consequence feedback appears briefly beside the changed HUD value; no decorative site navigation, page header, sidebar or card grid.
- At narrow or portrait sizes, retain the scene as a cropped upper play area and move dialogue/choices into a scrollable lower game panel. Keep all choices reachable without covering the current speaker's face.

## Motion prototype specification

- The text field and send action receive a clear focus treatment. Keep the message counter visible and cap each player message at 240 characters.
- On a recognised authored intent, the message enters the transcript and the character answers. The HUD value changes only when the API commits the corresponding story action, making cause and effect clear.
- A help or clarification response does not advance the scene or animate state values.
- Endings use a distinct scene framing and keep restart/replay controls available.
- Motion uses short, interruptible transforms and opacity. Respect `prefers-reduced-motion`; reduced-motion mode updates immediately without scene travel or pulsing.

## Source-art status

The initial kitchen background and matron sprite are original generated game assets for an explicitly fictional encounter. They are atmosphere and a prototype, not evidence of historical accuracy. B owns research and will record sourced costume, setting and character claims separately. Replace or revise any asset that conflicts with verified research.

## Acceptance for this slice

- No browser or website frame; first screen is recognisably an active video game.
- A player can start either story route, type a short message that matches an authored intent, see the deterministic state change, ask for help without penalty and resume the saved session.
- The player can open a persistent recap listing previous decisions and their character or story consequences. Unknown, ambiguous and negated input clarifies without changing state.
- Keyboard and touch can operate all controls; focus and reduced motion are visible.
- Desktop and narrow/mobile screenshots are recorded in `development-evidence/` with a plain-English label and relevance note.
