# I verified that the HUD follows episode-defined stats

The game HUD already renders each entry in the active scene's `stats` object. I added a browser regression check using two differently named stats (`favour` and `house_regard`) and verified that both labels and values appear after save recovery. This guards against accidentally tying the HUD to a single story-specific stat.

## Verification

- `npm run test:browser`: passed. The technical fixture checked the two HUD entries alongside the existing responsive dialogue, save recovery and accessibility flows.
- The run explicitly skipped the Yeonsangun story because that episode is not present in this A branch.
