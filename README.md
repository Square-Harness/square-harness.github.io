# Square Harness website

The organization website: <https://squareharness.org/>.
The hosted application: <https://app.squareharness.org/>.

GitHub Pages publishes the root of `main`. The site is plain HTML, CSS and two
small scripts, with no build step. The Open Square Harness buttons lead to the
separate, protected app subdomain. The `CNAME` file attaches `squareharness.org`
to this GitHub Pages deployment; Cloudflare manages DNS.

## Files

- `index.html`: the page, its text and its search metadata. Everything meant to
  be read on the homepage is in this file, so it works without JavaScript.
- `style.css`: the presentation. It follows the reader's system: the app's Paper
  theme when it is light, Blue when it is dark.
- `site.js`: the page's motion. It replays a conversation in the miniature,
  cycles the examples of "What you can ask", and turns the square off the right
  edge as the page scrolls. With reduced motion it shows the finished
  conversation, still, and neither cycles the examples nor turns the square.
- `download.html` lists the desktop app's requirements, installers and
  installation steps. The entire page works without JavaScript.
- Installed apps check `desktop/stable.json` or `desktop/preview.json` for
  updates. Promotion creates the feed for each channel.
- `contact.js`: the contact dialog.
- `contact-sent.html`: the page shown after a message is submitted.
- `assets/`: icons, fonts and their licences.

## The miniature

The large picture under the introduction is not a screenshot. It is a scripted
reconstruction of the interface, drawn in HTML and CSS. Its text and its start
state are in `index.html` (the figure with `id="stage"`); the script of the
conversation, with its timings and the states it goes through, is in `site.js`.
The miniature is decorative for assistive technology; its caption describes it.
Below 752 px of viewport width it shows the conversation alone.

## Content that comes from the app

The skills' names, summaries and examples come from the app:
`frontend/src/modeCalls.ts` and `frontend/src/views/StartPage.tsx` in the
[Square Harness repository](https://github.com/Square-Harness/Square-Harness).
Each skill's example is in the `data-example` attribute of its list item.
"New in version" comes from `frontend/src/whatsNew.ts`. Update both, and the
version number, at each release.

## Desktop releases

Follow the [Desktop release guide](https://github.com/Square-Harness/Square-Harness/blob/main/desktop/release/RUNBOOK.md)
in the Square Harness repository. From its `desktop/` directory, run
`cargo xtask check-site <website-folder>` before a stable build and again
before publishing the draft. Keep one pair each of the `downloads` and
`commands` comment markers in `download.html`.

After publication, `cargo xtask promote <feed-url> <website-folder>` checks
the public files. A prerelease only updates `desktop/preview.json`. A stable
release writes the feeds and replaces the marked parts of `download.html`.
Review those changes together before merging. Never edit the generated parts
or the feeds by hand.

For the first stable promotion, also add a “Download the app” link to
`/download.html` beside “Open Square Harness” in `index.html`. Until then,
the homepage links to the desktop information page without offering a download.
If you withdraw the first release, revert that link with the feeds and page.

Installed apps have the address of the feeds built in. Moving or deleting
`desktop/stable.json` or the domain stops their updates.

## Logo, fonts and licences

The logo, palette and fonts come from the
[Square Harness interface](https://github.com/Square-Harness/Square-Harness/tree/main/frontend).
The icons (`assets/icon.svg`, the PNG icons and `favicon.ico`) show the flat
mark: an ink square with a small white square.

`assets/fonts/` holds Square Concrete (regular, italic, bold), Square
Typewriter (regular) and Atkinson Hyperlegible Next. Square Concrete and Square
Typewriter are subset and renamed versions of Computer Modern Unicode, under
the SIL Open Font License 1.1 in `OFL-square-concrete.txt`; Atkinson
Hyperlegible Next has its own licence file. The copied interface assets retain
their upstream licence and notice in `assets/`.

## Cache values

The HTML pages load `style.css`, `site.js`, `contact.js` and the icons with a
`v` query value, such as `style.css?v=20261205-redesign`. When you change one of
these files, change its `v` value in every HTML page so that returning browsers
fetch the new version.

## Search

`robots.txt` and `sitemap.xml` allow discovery of the homepage and the download page.
Search engines decide when to crawl and index it.

## Contact

Three buttons open the contact dialog: Contact in the header, Contact us in
the Help us section, and Contact in the footer. The dialog is a native dialog:
close it with the close button, Escape, or a click outside the window; the
browser provides modal focus management. `contact.js` handles opening, closing
and sending. The buttons are shown only when the script runs; without
JavaScript, email links are shown instead.

The contact form posts JSON to a server-side relay hosted with Sites. The relay
keeps its Slack incoming webhook in secret runtime configuration and forwards
submissions to the private `contact-sh` channel. The browser shows success only
after Slack acknowledges delivery, keeps the entered message on errors, and
disables the send button while waiting. A hidden honeypot and bounded requests
help filter spam. The relay has its own tests and documentation in the adjacent
`organization-contact-relay` checkout. Its allowed browser origin must match
`https://squareharness.org`. No Slack credentials belong in this repo.
Team names and personal website links are maintained in `index.html`.
