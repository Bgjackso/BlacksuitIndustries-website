# Blacksuit Industries

A static redesign of the public site at [blacksuitindustries.com](https://blacksuitindustries.com). Three pages, no build step, no database.

- **Home** — who the company is, and a short pass over blockchain, IT consulting, computer repair, and the ventures still ahead.
- **Future Plans** — Black’s Game Lounge, the community marketplace, agriculture (info coming soon), and the published concepts for the company and the lounge.
- **Computer Repair** — the repair and consulting desk, with a contact form that is deliberately not wired up.

Copy stays with what the current site actually says. Prices, a phone number, an address, and testimonials are not invented. Contact details are marked placeholders.

## Demo

This repository is the demo. GitHub Pages serves the `main` branch from the repository root:

https://bgjackso.github.io/BlacksuitIndustries-website/

Paths are relative, so the same files work on that subpath and on a domain root.

## Porkbun

The site is already in the shape Porkbun Static Hosting expects. `index.html` is at the root of `main`, next to the other pages and the `css`, `js`, `images`, and `fonts` folders. There is no build step and no server code. Every file uses an extension Porkbun’s static host accepts (`html`, `css`, `js`, `png`, `jpg`, `woff2`, `txt`, `xml`, `md`).

When Static Hosting is turned on for the domain, connect GitHub and choose this repository and the `main` branch. Porkbun publishes whatever is at the root of that branch. Later pushes to `main` update the live site.

To upload by hand instead, use the release zip `blacksuit-industries-porkbun.zip`. Its top level is `index.html`, not a wrapper folder. In the Static Hosting panel, upload that zip, or unzip it and put those files in the hosting root over FTP. Do not upload the `.git` directory.

`404.html` is the unknown-page screen. Point the host at it if the panel has a custom 404 setting.

The contact form still does not send mail. Replace the placeholder email, phone, and service area, and connect the form to an inbox, before treating the domain as the public desk.

## Owner feedback

Visitors never see this. The feedback key is not in this repository. You keep it in your browser.

To pair this browser, open any page with `#feedback-key=` and your key immediately after the equals sign:

`https://bgjackso.github.io/BlacksuitIndustries-website/#feedback-key=`

The page stores the key, turns feedback mode on, and removes the key from the address bar. A fragment is not sent to the server. You can also turn the tool on without a key by opening `?feedback=1`. **Send to my assistant** then asks you to paste the key once. **Forget key** removes it.

https://bgjackso.github.io/BlacksuitIndustries-website/?feedback=1

**Mark the page** sits at the bottom right. Draw circles, scribbles, or arrows. **Scroll** lets the page move; **Draw** returns to the pen. **Undo** and **Clear** edit the marks. **Write note** is where you say what should change. A note with no marks is about the whole page.

**Send to my assistant** posts the note, the page address, each mark’s box and the text inside it, and a small picture of the marked screen. When it works, the panel says “Sent! Your assistant got it.” If the key is rejected, it is forgotten and you can paste it again. **Or open a GitHub issue instead** is only a backup.

Turn the tool off with the × (it asks you to confirm), or open any page with `?feedback=0`. That does not forget the key.

The picture helper is [html2canvas](https://html2canvas.hertzen.com) 1.4.1 (MIT). It is loaded only after feedback mode is on. See `js/html2canvas.LICENSE.txt`.

## Preview locally

From this folder:

```bash
python3 -m http.server 8742
```

Open [http://127.0.0.1:8742](http://127.0.0.1:8742).

## Images

Every distinct image in the WordPress media library was downloaded. WordPress size variants were left out. Two uploads were byte-for-byte copies of others (the July logo matches the March site logo, and one cyberpunk study was uploaded twice), so one file of each pair is kept. Transparent padding around the two logos was cropped so the mark reads at header size. The artwork is unchanged.

| File | Original |
| --- | --- |
| `images/logo.png` | [smaller-logo.png](https://blacksuitindustries.com/wp-content/uploads/2025/03/smaller-logo.png) (site logo; the July copy is identical) |
| `images/logo-mark.png` | [smaller-logo2.png](https://blacksuitindustries.com/wp-content/uploads/2025/03/smaller-logo2.png) |
| `images/concept-sunny-san-diego.jpg` | [Sunny San Diego study](https://blacksuitindustries.com/wp-content/uploads/2025/07/Sunny-San-Diego-futuristic-themed-city-with-a-building-sign-at-the-top-_Blacksuit-Industires_.-Add-a-store-underneath-the-building-called-_Blacks-Game-Lounge_.jpg) |
| `images/concept-game-lounge-interior.jpg` | [Game lounge interior](https://blacksuitindustries.com/wp-content/uploads/2025/07/The-inside-of-a-computer-arcade-called-_Blacks-Game-Lounge_.-Include-VR-headsets-gaming-computers-and-racing-simulators.jpg) |
| `images/concept-cyberpunk.jpg` | [Cyberpunk tower study](https://blacksuitindustries.com/wp-content/uploads/2025/07/Cyberpunk-themed-city-with-a-building-sign-at-the-top-_Blacksuit-Industires_.-Add-a-store-underneath-the-building-called-_Blacks-Game-Lounge_2.jpg) |
| `images/concept-cyberpunk-lounge.jpg` | [Street-level lounge study](https://blacksuitindustries.com/wp-content/uploads/2025/07/Cyberpunk-themed-city-with-a-building-called-_Blacksuit-Industires_.-Add-a-store-underneath-the-building-called-_Blacks-Lounge_.jpg) |

The photos are concept studies the company already published. Captions on the site say so, so they are not presented as pictures of an open location.

## Type

[Outfit](https://github.com/Outfitio/Outfit-Fonts) and [Syne](https://gitlab.com/bonjour-monde/fonderie/syne-typeface) are self-hosted (latin subset only). Both are under the SIL Open Font License; see `fonts/OFL-Outfit.txt` and `fonts/OFL-Syne.txt`.
