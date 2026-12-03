# Blacksuit Industries

A static redesign of the public site at [blacksuitindustries.com](https://blacksuitindustries.com). Three pages, no build step, no database.

- **Home** — who the company is, and a short pass over blockchain, IT consulting, computer repair, and the ventures still ahead.
- **Future Plans** — Black’s Game Lounge, the community marketplace, agriculture (info coming soon), and the published concepts for the company and the lounge.
- **Computer Repair** — the repair and consulting desk, with a contact form that is deliberately not wired up.

Copy stays with what the current site actually says. Prices, a phone number, an address, and testimonials are not invented. Contact details are marked placeholders.

## Preview

From this folder:

```bash
python3 -m http.server 8742
```

Open [http://127.0.0.1:8742](http://127.0.0.1:8742).

## Host it

Upload the folder as-is to any static host: GitHub Pages, Netlify, Cloudflare Pages, S3, or nginx. Paths are relative, so the site also works in a subfolder.

Point the host’s 404 page at `404.html` if you want unknown URLs to stay on-brand. Python’s built-in server does not do that on its own.

Before publishing, replace the placeholder email, phone, and service area on the repair page, and connect the form to a real inbox. Until then the form only checks the fields in the browser and tells the visitor that nothing was sent.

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
