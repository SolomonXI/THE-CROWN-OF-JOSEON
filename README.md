# The Crown of Joseon

A responsive React and Express conversational game. Its forty-eight public chapters and two routes are authored in JSON and resolved by deterministic intent matching; the game does not call an AI model at runtime. Players can search chapter titles, historical summaries, dates and cited-source details, see which citation matched a source search, type free-form messages, inspect sources and story notes, and review saved decisions in a local journal. Chapter-authored standing labels and explanations appear in the HUD and Help panel, so the game makes its choice tracking explicit. Documented context and invented dialogue are distinguished in the game, with pre-play content notes for sensitive topics including coercive questioning, executions and punishment of relatives.

Players can also download a Markdown copy of their current journey from the pause menu. It includes the conversation, recorded choices, route, historical context and cited sources; it is generated in the browser and is not uploaded.

**The recorder and the king** opens the sequence with an Annals entry about Yeonsangun's order that palace eunuchs wear a wooden plaque bearing a four-line warning. Institutional histories also document the political purges of 1498 and 1504.

**A Line in the Annals** follows the 1498 order to bring Kim Il-son's draft histories into the palace. The chapter keeps the historiographers' objection and the sealed selection distinct from the later royal-family request.

**Five Hundred for the Hall** follows an invented junior clerk's abstract of a 1502 request for soldiers to help repaint Injeongjeon. The primary source records the request and approval, not the later work or soldiers' experience. The chapter keeps that limit visible in its source note and endings.

**Ten Matters Before the Throne** follows an invented copyist indexing a 1503 memorial. It attributes the petition's claims to its authors and does not invent a royal answer or implementation.

**A Question in the Hall** follows a 1504 court report about an official who had died after receiving a royal death sentence. Its pre-play content note is followed by a non-graphic account that does not reenact the death.

**The Day Was Kept** follows a 1505 entry about observances for deceased rulers. It distinguishes the proposed order, officials' assent and the Annals' retrospective note that observances later ceased even for Lady Yun, without inventing a reason.

**The Last Entry** concludes the sequence with the _Daily Records of King Yeonsangun_ entry for the second day of the ninth lunar month of 1506. It records Jungjong's enthronement and Yeonsangun's transfer to Gyodong; its invented copyist and private margin do not change that record.

The later chapters continue into Jungjong's reign, following dated discussions of appointments, historical commentary, study and court service. **Summoning the Unseen Scholars** follows an August 1517 discussion about examining scholars gathered at Sungkyunkwan and summoning those who had kept away. It separates the proposals, the king's agreement and the appended historian's report, and does not claim the examination or summons took place. **A Mission Not Sent** links two August 1518 entries: the first records debate and an order to consult again over a proposed capture; the second records the censors' memorial and the king's decision not to send the officer. **The King's Account** links three 1519 entries: officials object to proposed severe punishment in November; in December, Chief Inspector Yi Hang argues for broader punishment while Jungjong warns against condemning an entire group; and the king's later proclamation accepts a share of responsibility while offering his own retrospective explanation. **The List Remains** continues into January 1520, with Jungjong refusing to cancel the previous year's special-examination list while officials dispute its fairness, followed by Nam Se-jun and others' broad indictment of Cho Gwangjo's circle. Both scenes keep the claims attributed to their speakers rather than presenting either entry as a neutral verdict. **The Annalist's Margin** follows a September 1520 court discussion of factional labels and frank counsel into the same entry's appended historian's assessment of the 1519 purge, clearly separating the court debate from the retrospective note. **The Charge in the Record** continues into October, keeping Seohu's accusations, an appended historian's rebuttal, and a later royal discussion about how the case may be remembered in distinct voices. The chapter omits personal ridicule recorded in the source. **The School Is Remembered** follows a November 1520 decision to increase senior officials' turns at Sungkyunkwan after Pak Ho worried that the previous schedule might make students think the court valued their school less. It records the king's agreement to monthly attendance, without claiming the later visits were made. **A Case Marked Uncertain** follows a December court debate about training younger military commanders and the continued censure of Lee Jang-gil. It distinguishes Go Hyeongsan's qualified defence, the censors' objection and Jungjong's refusal of their petition, while leaving the case's broader evidentiary limits visible. **The Arrow and Its Measure** follows Seo Hu's January 1521 presentation of new bows and weapons, preserving the difference between a reported range, a royal order to train and manufacture, and any later trial that the entry does not document. **Salt for the Relief Stores** follows a brief February 1521 entry recording Gyeonggi Governor Seong Un's request for salt and soy sauce for relief and Jungjong's assent. **Fields Before Famine** continues in the third lunar month of 1521 with Jeju Governor Lee Un's request to cultivate idle land in Jeongui and Daejeong as military farms for famine relief. The king agrees to the proposal, but the source does not establish that cultivation began or that relief succeeded.

**The Silver Must Be Measured** follows Jungjong's 15 December 1521 remarks on two unfrozen shaded streams and the scarce gold and silver spent to receive Ming envoys. It keeps the king's political reading of the weather attributed, and distinguishes his instruction to avoid excess from the ministers' proposed rule, which the entry says they would discuss and report but does not record as completed.

**A Memorial Answers the Winter** follows on 16 December with the Royal Lecture Hall's long petition about self-cultivation, study, appointments, royal-household spending and popular burdens. It keeps the memorial's historical cosmology and criticisms attributed to its authors, and does not invent an answer from the king absent from the cited entry.

**The Earthquake in One Line** follows a short 16 December 1521 notice of an earthquake in Haeju, Hwanghae Province. It preserves the place and date while leaving duration, scale and effects unstated; the entry’s silence is not treated as proof that there was no damage.

**Before the Next Envoy** follows the Office of Interpreters' 11 December 1522 proposal to send people who had escaped captivity to Joseon with an escort official rather than wait for the next year's envoy. It records Jungjong's approval without claiming the people later travelled, and does not invent their names or individual experiences.

**A Meal in the Courtyard** follows a one-line entry from 1 January 1523: food was served to elderly people in the palace courtyard. The chapter keeps the short notice's place and action while leaving attendees, numbers, ages, menu and occasion undescribed.

**A Ring Around the Sun** follows the same day's third article, a one-line observation that a halo appeared around the sun. It does not assign a cause, omen or forecast to the observation. The imagined copyist and any marginal question are identified as fiction.

## Run the game locally

Use Node 26.14.0 and npm 11.19.0. From the repository root:

```sh
npm ci
npm run dev
```

The React game is at http://127.0.0.1:5173 and the Express API listens on http://127.0.0.1:3001. The API stores saves in `data/sessions.sqlite` on that device. Resume or remove individual chapter-and-route saves from the chapter list; confirmed removal also deletes that conversation and its replay receipts from the local database. Treat session IDs as bearer secrets. The development server binds to localhost; this prototype does not provide a public deployment or authentication system.

## Run a second local preview

These overrides let two checked-out branches run side by side on one development machine. Choose different free ports if these examples are already in use:

```sh
PORT=3002 npm run dev:api
API_PROXY_TARGET=http://127.0.0.1:3002 npm run dev --workspace=@joseon/web -- --port 5174
```

The second preview is at http://127.0.0.1:5174. The API port and Vite proxy target must match. Each checkout keeps its own local save database.

## Capture labelled evidence

With the intended preview running, capture a screen and a JSON manifest that records the viewport, local URL, code revision, author, and why the image matters:

```sh
npm run evidence:capture -- --author SolomonXI --name yeonsangun-opening --why "Check the typed speaker hand-off on a short phone screen" --flow play --message "Your Majesty, I come to report." --width 375 --height 667

# Capture the player-facing historical note and source links
npm run evidence:capture -- --author SolomonXI --name history-and-sources --why "Check the scrollable citations on a short phone screen" --flow sources --width 320 --height 568
```

Use `--url http://127.0.0.1:5174/` for the second preview. Screenshots and manifests are saved under `development-evidence/gameplay/`.

## Verify changes

```sh
npm test
npm run typecheck
npm run lint
npm run format:check
npm run validate:content
npm run build
npm run test:browser
```

The browser test needs the API and web preview running. It exercises source links and keyboard focus, the technical test fixture, and the public chapters across their historical and dramatic routes. It also verifies independent resume and removal of saved routes, plus the two 1 January 1523 chapters' source notes, exact links and mobile endings. Chapter selection must keep the focused Begin journey action visible on the smallest supported 280 by 480 viewport. A story-flow skip means the story file was unavailable; it is not a pass for that story.

The completed-ending replay flow and its phone/short-landscape screenshots are recorded in [`development-evidence/records/2026-12-12-a-ending-replay.md`](development-evidence/records/2026-12-12-a-ending-replay.md).

**When the Petition Reached the Ministry** continues Lee Un's March 1521 report with the Ministry of Revenue's itemised reply: debt remission awaits a register, a horse-hide grain request is refused, and specified dues are remitted. The chapter distinguishes these rulings without claiming later implementation or effects.

**When the Court Read the Sky** follows a March 1521 report of a solar anomaly and earthquake into the councillors' attributed interpretation, their resignation offers and Jungjong's refusal. It records the court's reading without presenting it as a modern causal explanation.

**The Names Under Accusation** continues into October 1521, keeping the treason allegation attributed, noting that the Annals describe coercive questioning, and recording executions and punishment of relatives without graphic detail. Its final entry preserves Jungjong's later argument about coerced followers as a position in court debate, not a finding that independently resolves the case.

**Who Is Named, Who Is Heard** follows a 1 November 1521 court entry that records debate about punishment in the An Cheo-gyeom case and a separate allegation against magistrate Jo Hyeonbeom. It attributes the speakers' positions, preserves Jungjong's caution about hearsay and does not treat either report as independent proof.

**The Day and the Night** follows two separate 11 November 1521 entries: Jungjong's instruction to Kim An-ro about guidance for a princess's future household, and a short notice that an earthquake occurred in the capital that night. It attributes the gendered advice, does not claim it reached the princess and keeps the earthquake notice's missing details unstated.

**A Poem Before the Envoy's Departure** follows an 11 December 1521 report about a feast held for a departing Ming envoy and a poem the vice envoy sent to Jungjong. It attributes the compliments to the envoy as reported by Yun Hui-in, rather than treating formal diplomatic praise as independently verified private feeling.

**A Petition Entered Again** follows brief entries from 12 and 13 December 1521 naming officials in matters raised by the Censors and Office of the Inspector-General. It records Jungjong's refusals without inventing the allegations or treating either decision as proof of guilt or innocence.

**A Winter Without Ice** follows two 14 December 1521 entries. It attributes the councillors' reading of unusual winter weather as a heavenly rebuke, distinguishes Jungjong's reply and the separate order to provincial governors, and does not turn the court's cosmology into a modern causal claim.
