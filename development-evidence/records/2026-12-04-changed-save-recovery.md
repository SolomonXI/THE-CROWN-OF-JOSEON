# Changed-story save recovery

## Finding

When a saved journey referred to story content that had since changed, the API correctly returned `content_changed` and said the old save was retained. The web app treated that response like a network outage, which gave the player the wrong next step.

## Fix and check

The restore flow now displays the API's specific changed-story message and keeps the saved session ID in local storage. The browser check simulates the conflict, confirms that the message says the save is retained, and verifies that the local ID remains available. `npm run test:browser` passed at 360×640 after the fix.

The first run of the new browser check failed because Chromium logged the two deliberately mocked HTTP 409 responses as console errors. That was a test-harness false alarm, not an application exception. The assertion now permits only those expected conflict-response console messages; page exceptions and other console errors still fail the check. The rerun passed.

## Reproduction

1. Start a journey and save its session ID in the browser.
2. Change the story content so the saved session's content hash no longer matches.
3. Send a line or reload the saved journey.
4. Confirm the game explains that the prior save is retained, and that the local session ID remains present for recovery.

This does not yet provide a migration or resume path for incompatible story content. Starting a new journey remains the available in-game route while the saved ID is retained for recovery.
