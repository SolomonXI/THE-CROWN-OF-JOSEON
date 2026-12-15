# The Crown of Joseon: one six-minute video, two presenters

**Target runtime:** 5:55. **Absolute maximum:** 6:00, including opening, pauses, screen changes and closing. The timestamps below are the edit points. Keep the screen actions inside their allotted time; do not add a separate title sequence.

This is one continuous demonstration with two clearly assigned readouts. Presenter 1 is you; Presenter 2 is your teammate. The two companion files contain each person's lines in order: `GAME_VIDEO_PRESENTER_1_READOUT.md` and `GAME_VIDEO_PRESENTER_2_READOUT.md`.

## Recording rules

- This is a **screen recording of the running website**, not a narrated slide deck. Use the deployed build if it is available; otherwise record the live local game at `http://127.0.0.1:5173/`. Never show the concept board or motion prototype as if it were the finished application.
- Before recording, confirm the app and API load, start a fresh run of the selected chapter, and verify that the phrases below produce the expected responses. Hide unrelated desktop notifications. Keep captions on.
- Record the live game at desktop size first. At 4:18, switch the same running build to a 390 x 844 phone viewport or show it on a real phone. Keep the viewport change and resulting responsive reflow in the recording; do not replace it with a phone mock-up.
- Keep the actual text entry, Enter/send action, in-game reply, changed standing, source details and ending visible. Story replies are typed into the composer; do not use prepared dialogue-choice buttons, splice in another outcome or cut away before a state change can be seen.
- Aim for a clear, measured delivery near 140 words per minute. The timed actions provide the remaining demonstration time. Rehearse the full run with a stopwatch and keep the export below 6:00, without removing an interaction or its visible result.

## Timed master script

### 0:00-0:25 | Welcome to the live game

**Screen recording:** Begin on the running website's title screen at desktop size. Keep the cursor and game visible; do not begin on a title card or concept image.

**Presenter 1:**

“Welcome to _The Crown of Joseon_. This is a chat-first historical narrative game. You enter an imagined palace audience and write your own words. Our design goal is to let someone with no prior knowledge understand the situation, act freely, and see exactly what their words change.”

### 0:25-0:55 | Choose a chapter and story version

**Screen recording:** Open the chapter shelf, search for _The recorder and the king_, open its details and show the context. Select _History-inspired fiction (prototype)_ and click the control that begins the journey.

**Presenter 1:**

“The chapter shelf explains the premise before play and lets you search by title, historical note or source. I choose the history-inspired route. It keeps documented events fixed while our recorder, audience and dialogue are clearly fictional. The dramatic route, where available, allows a labelled imagined ending.”

### 0:55-1:25 | Show the Audience Stage and free-text composer

**Screen recording:** Hold on the live Audience Stage. Frame the palace scene and speaking character above the lower conversation dock, with the chapter toolbar still visible. Point to the single free-text composer; show that no story reply options are offered.

**Presenter 1:**

“The palace remains the stage, the character remains present, and the conversation sits in a dock below. Chapters, sources and the decision record open from the header when needed. There are no selectable replies. I type into this one composer, which accepts up to 240 characters.”

### 1:25-1:58 | Test an absurd, unrelated message

**Screen recording:** Click the composer, type `KFC, I come to report`, and press Enter. Keep the submitted text, clarification response, same character/scene and unchanged standing values in frame long enough to compare them.

**Presenter 2:**

“I deliberately add the absurd, out-of-period phrase ‘KFC’ to a sentence the game would otherwise recognise. The game calls out the unfamiliar part and asks me to clarify. The attendant stays in place, my standing does not change, and the decision record remains untouched. A familiar fragment cannot force an unrelated message through.”

### 1:58-2:35 | Orient a newcomer, then continue

**Screen recording:** Type `Who are you?` and submit; leave the reply readable. Then type `What is on your chest?` and submit; show the clue explanation while the scene remains unchanged. Finally type `I come to report` and submit, keeping the real character hand-off visible.

**Presenter 2:**

“I ask, ‘Who are you?’ and ‘What is on your chest?’ The replies introduce me as a fictional recorder and explain the documented warning plaque. Questions give context without advancing the scene. When ready, I type ‘I come to report’ and meet the king.”

### 2:35-3:10 | Let the player's meaning change the story

**Screen recording:** Type `The hour and who attended` into the same composer and press Enter. Hold on the player's message, the king's answer and the visible Candour change.

**Presenter 1:**

“The king asks what I wrote. I answer in my own words: ‘The hour and who attended.’ This matches an authored action for the current scene. The king responds to it, Candour rises, and the conversation moves forward. The same phrase in another scene would not automatically have the same effect.”

### 3:10-3:45 | Show consequence and remembered decisions

**Screen recording:** Type `Hand him the draft` and submit; keep the Royal favour change visible. Type `Record what was said and done` and submit. Hold on the ending, then open the decision record and show the actions from this run.

**Presenter 2:**

“I hand over the draft. Royal favour rises, and that decision is remembered. I finish by asking to record what was said and done. The ending follows the path I actually took. In the decision record, I can review each action and its consequence, so the route is visible rather than an unexplained branch.”

### 3:45-4:18 | Check the historical evidence and its limits

**Screen recording:** Use the in-game _History and sources_ control. Open the primary Annals citation, scroll only if needed, and hold on the citation, source note and evidence-versus-fiction explanation so the text can be read.

**Presenter 1:**

“The Annals citation supports a 1504 order for palace eunuchs to wear a wooden warning plaque. It does not prove our fictional recorder, meeting or dialogue. The source panel shows both evidence and limits, so players can inspect the record without mistaking dramatic writing for historical quotation.”

### 4:18-4:58 | Demonstrate the mobile interface

**Screen recording:** Return to the conversation, then show the same running website reflow at 390 x 844 or on a real phone. Keep the character and lower chat visible. Tap the composer, type `Who are you?`, submit and hold on the reply. Then open and close the labelled source sheet using its visible controls.

**Presenter 2:**

“On mobile the palace and chat stay together. The composer still accepts free text, while labelled chapter and source sheets keep context close. The layout reflows without losing the story.”

### 4:58-5:22 | Explain how the application works and is checked

**Screen recording:** Make one brief, truthful cut from the game to the real project structure and a terminal capture of checks actually run on the submitted revision. Return to the live game before the next segment; do not present a fabricated test result or spend longer than this segment away from the interface.

**Presenter 1:**

“React presents the game, Express manages sessions, and the shared TypeScript engine applies each turn. Chapter JSON stores scenes, accepted phrases, conditions, effects, sources and endings. Unit, API and browser checks test paths, clarification, persistence and responsive layouts.”

### 5:22-5:42 | Future development

**Screen:** Return to the live game title or hold the completed ending. If using text, label it _Possible future work_.

**Presenter 2:**

“Next, we could add more sourced chapters, reviewed Korean translations, portable saves and more accessibility options. We would grow the phrase library with tests for ambiguous and unrelated messages. These are future plans, not current features.”

### 5:42-5:55 | Close together

**Screen:** Hold the real game title and the project address for thirteen seconds: <https://github.com/SolomonXI/THE-CROWN-OF-JOSEON>.

**Presenter 1:** “Our aim is a story shaped by what you say, with the evidence kept in view.”

**Presenter 2:** “Thank you for playing _The Crown of Joseon_.”

## Final recording checklist

- Rehearse both readouts and every screen action together against the timestamps; keep the final export below 6:00.
- Use the live site for every interaction, including the absurd-message clarification, newcomer questions, meaningful actions, ending and source inspection.
- Keep the unclear message, unchanged state, accepted message, consequence and source readable long enough to see. Do not cut away before an outcome appears.
- Verify the mobile view is the same running build and show the actual reflow, a typed message, its reply and a panel opening and closing.
- If the project has a deployed address, use that address in the recording and final card. The local URL above is a recording fallback, not a production deployment claim.
- Show only checks actually run on the code being submitted. The detailed logs, repository activity and development evidence belong in the written submission; do not imply the video alone proves every rubric item.
