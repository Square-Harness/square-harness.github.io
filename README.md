# Square Harness website

The organization website: <https://squareharness.org/>.
The hosted application: <https://app.squareharness.org/>.

GitHub Pages publishes the root of `main`. The site uses plain HTML, CSS and
JavaScript with no build step. “Download the app” opens the desktop page.
“Open web app” leads to the separate, invitation-only service. The `CNAME`
file attaches `squareharness.org` to GitHub Pages. Cloudflare manages DNS.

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
  installation steps. All links, checksums and commands work without JavaScript.
- `download.js` adds Copy command buttons for published commands. If clipboard
  access fails, it selects the command for manual copying.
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

The eight tasks and examples follow `frontend/src/whatItCanDo.ts` in the
[Square Harness repository](https://github.com/Square-Harness/Square-Harness).
Each task’s example is in the `data-example` attribute of its list item.
Update the miniature and “New in version” against the web app’s changelog and
`frontend/src/whatsNew.ts` at each web release. The desktop version is tracked
separately by the release tool.

## Desktop releases

Follow the [Desktop release guide](https://github.com/Square-Harness/Square-Harness/blob/main/desktop/release/RUNBOOK.md)
in the Square Harness repository. From its `desktop/` directory, run
`cargo xtask check-site <website-folder>` before a public build and again
before publishing the draft. Keep one pair each of the `downloads` and
`commands` comment markers in `download.html`. Before the first public
promotion, the page shows availability and requirements without installer links.

After publication, `cargo xtask promote <feed> <site>` verifies the public
files and updates the feeds. A preview updates only `desktop/preview.json`.
Add `--public-beta` to offer a beta on the download page before the first
stable release. A stable promotion updates the download page by default.
Review the generated changes together. Never edit the generated parts or
the feeds by hand.

- A public beta displays a “Public beta” badge and a Mac warning. The Mac
  action points to the Terminal command. A stable release offers a disk image.
- Commands use the IDs `install-mac`, `install-deb` and `install-appimage`.
  The page copies the displayed text from each `pre` verbatim. It does not
  fetch or run installation scripts.
- Check the page with and without JavaScript. Test the Mac anchor, copy each
  command into a text editor, compare its checksum with the download card,
  and check that each link matches the published release.

Installed apps have their channel’s feed address built in. Keep
`desktop/stable.json`, `desktop/preview.json` and the domain available once
published.

## Logo, fonts and licences

The current app is available under the
[PolyForm Noncommercial License 1.0.0](https://github.com/Square-Harness/Square-Harness/blob/main/LICENSE.md).
Keep the homepage’s metadata and the download page in sync with that licence.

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

The HTML pages load `style.css`, `site.js`, `download.js`, `contact.js` and the icons with a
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
