# Instance Down

A browser game for practising the ServiceNow Certified System Administrator (CSA) exam. Restore a blacked-out city, one exam area at a time.

- **First check:** 30 questions, weighted like the exam, with a confidence rating on each answer
- **CI Detective:** CMDB classes, relationships and health
- **Board Rush:** freeform, flexible and guided Visual Task Boards
- **Catalog Kitchen:** items, record producers, order guides, variable sets and user criteria
- **Live missions:** real tasks in your own PDI, checked with read-only calls
- **Final inspection:** 60 questions in 90 minutes
- **Learn:** short lessons with YouTube videos, loaded only when played
- **Weak spots:** topics ranked by misses, exam weight and misplaced confidence

## Run it

There's no build step. Open `index.html`, or publish the repository with GitHub Pages. Connecting a PDI only works on the hosted https version.

## Connect a PDI

Open Settings in the game and follow the setup steps. The PDI address can be changed at any time. The sign-in uses OAuth with PKCE, and tokens are kept in the tab's session storage, which clears when the tab closes. Never commit credentials to this repository.

## Edit the content

- Questions: `js/questions.js` and `js/questions-more.js` (add new ones at the end)
- Lessons and videos: `js/videos.js`
- Cases, cards, orders and missions: `js/games.js`

The questions are original and were written from public documentation. Exam weights follow the January 2026 blueprint, as reported by third-party guides. Check them against the blueprint on ServiceNow University.

This is an unofficial study aid. It is not affiliated with or endorsed by ServiceNow.
