# I documented the public story contracts and remaining key transitions

I reviewed the exported conversation-engine functions, API/store entry points, React components and shared story types against the high-First maintainability criterion. The earlier focused audit had documented the main engine/API and game component; this follow-up added JSDoc to the shared route, condition, effect, choice, node, episode, state, scene and turn contracts. I also documented the missing scene-backdrop helper and the non-obvious matching, route eligibility, condition evaluation, bounded state application, question handling and modal focus helpers.

This is an entry-point audit, not a claim that every private helper needs a comment. I updated the acceptance map to record the scoped criterion as complete while keeping unrelated architecture, immersion, history and accessibility criteria open.

This change is comments and documentation only. I ran the full unit/API test suite, typecheck, lint, format check, content validation and production build on the branch before pushing. Hosted checks remain the final verification for the new exact head.
