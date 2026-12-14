# Immersion and scene pacing

Immersion is a product requirement, not a layer of decoration. The player should feel that they are addressing a particular person in a particular moment, not querying a general-purpose chatbot. The first playable story is planned around Yeonsangun. Historical claims must be sourced; authored dramatic dialogue must be clearly distinguished from historical quotation.

## Conversation rhythm

Build each scene from short dramatic beats rather than a long block of exposition:

1. Establish where the player is and what is happening through one or two concrete details.
2. Let the current speaker express a clear intention, concern or change in mood.
3. Give the player room to type a short, natural response. Do not show suggested replies.
4. Resolve only a well-supported authored intent. Ambiguous, negated or unsupported wording receives a natural in-character clarification and leaves story state unchanged.
5. Let the character react in a voice consistent with their role and current relationship to the player. Show a concise consequence when the player's action changes trust, suspicion or another authored state.
6. Pause or shift the scene only when a decision, reveal, interruption or change of speaker gives the transition a reason.

Vary the rhythm. A quiet observation, an interruption, a refusal, a question and a consequential decision should not all receive identical-length replies or identical transitions. Avoid forcing a major decision every turn. Use silence and clarification as legitimate beats, but keep all state changes explicit and testable in the authored content.

## Character and group presence

- Every line has a declared speaker identity and a purpose in the scene. Distinct characters should not share one interchangeable voice.
- Mood and delivery are authored per line or scene, such as restrained, uneasy or openly hostile. The mood must fit the character, the known facts and the current state.
- When the speaker changes, identify the new person through a name, entrance, reaction or spatial cue before their line. Do not make the transcript appear to have changed speakers accidentally.
- In a group exchange, keep turn order legible. Each voice is named; interruptions and reactions are represented as authored events, not a wall of unlabeled text.
- Retain relevant decision memory so a returning character can refer to what the player actually did. Do not claim a character remembers an action that the engine did not commit.

## Scene artwork contract

An episode can provide a default local background image, and an individual story node can override that image for a location change within the same saved conversation. The node override lets the first audience begin at the palace threshold and move into the chamber without splitting the story or losing its decision recap. Artwork paths must resolve to local `/assets/` files; external URLs and traversal paths are rejected.

## Later audiovisual polish

This work follows the functional text-first slice. Generated images may provide distinct character art. Start with restrained 2D idle and blink loops, glances or turns that respond to authored scene/speaker events, and a small number of environmental motions such as lantern flicker or drifting mist. Add richer movement only where it clarifies who is speaking, what changed or where attention should go; a 3D engine is not required.

Sound is optional and should reinforce location, emotion and transitions. Plan ambience, discrete scene cues and possible ElevenLabs voice performances for a later stage. Keep the text transcript available, provide captions or equivalent readable dialogue, expose mute/volume controls, avoid surprise loud playback, and request playback only after the player chooses to begin. Do not make audio necessary to understand a plot point.

For both character animation and scenery, honour reduced-motion preferences, provide a calm/static alternative, avoid looping distractions behind long dialogue and check frame rate, battery use and asset loading on mobile devices. Motion must clarify hierarchy, causality, state or spatial continuity.

## Review checks

- Can a first-time player tell who is speaking and why this person is addressing them?
- Does each exchange have a clear emotional or informational purpose and a believable pace?
- Can the player type a response in their own words without the interface suggesting a line for them?
- Does a character's response and memory reflect only the state that was actually committed?
- Is every switch to another speaker or group understandable from the transcript and scene?
- Are fact, paraphrase and invention distinguishable in the historical route?
- Do visual and sound cues strengthen the moment, remain optional and work on desktop and mobile?
