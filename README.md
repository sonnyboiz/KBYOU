# KBYOU — More Than Classmates
Ready-to-open static frontend. Extract the ZIP and open index.html in a modern browser. For a local web server, run `python -m http.server 8000` in this folder and visit http://localhost:8000. Deploy the folder to any static web host. No npm install required.

Six views: Landing, Home, Explore, Community, Messages, Profile. Create, details, authentication, notifications and editing use dialogs. Mock data and interactions persist in browser localStorage. No real authentication, server, or live messaging. Do not enter real passwords. Google Fonts are optional online resources; system fonts are fallback.

The interactive playground uses shaded Canvas 2D illustrations with drag, toss, gravity, bounce and grass motion, not actual Three.js geometry. The project uses plain HTML/CSS/JS for zero-install portability, rather than the previously proposed React stack. Activity graphics use emoji and CSS. No uploaded photos or real participant identities. The prototype has not been browser-tested in this environment.

### Blind-shot playground
On desktop, flick any sports object from the right toward the left hoop behind the central hero text. Rim and backboard collisions, gravity and snow-floor bounces keep objects in play; successful baskets increment the counter. On narrow screens the playground sits below the hero copy for usability. No new dependencies.

Main-page flight and bounce physics run at 75% of the original speed, preserving approximate shot range and arc. Successful net passes still take 650 ms.
