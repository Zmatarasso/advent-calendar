# The birch calendar

A static Advent calendar for a small circle of friends. Twenty-five birch doors, December 1 through Christmas. Open a door and it stays open on that device. There is no account, no server, and no database.

Open `index.html` through any static file host. A double-click from the desktop is a poor fit: browsers often refuse cookies on `file://` pages. Use the tiny server below, GitHub Pages, or nginx.

```bash
python3 -m http.server 41773
```

Then visit [http://127.0.0.1:41773](http://127.0.0.1:41773).

## Edit what is behind each door

Everything a visitor can open lives in [`content.js`](content.js). Change the words, save, refresh. Pictures and GIFs go in `assets/`. Paths in `content.js` are relative to the site root, for example `assets/gifs/price-is-right.gif`.

The cookie and `localStorage` remember only which door numbers are open (`{"y":2026,"d":[1,2]}`). They never store titles, sentences, or file paths. Edit a door any time before someone opens it, and also after: an already-open door stays open and shows the new words on the next visit.

Each door can carry:

| Field | Role |
| --- | --- |
| `day` | 1–25 |
| `type` | `image`, `gif`, `text`, `mixed`, or `youtube` |
| `src` | Picture or GIF path |
| `text` | Words |
| `title` | Short heading |
| `caption` | Line under the content. `""` hides it |
| `alt` | Description of the picture |
| `url` | Link on a mixed door, or a YouTube link |
| `linkLabel` | The button text for that link |
| `presentation` | `tag`, `sun`, `wheel`, `gems`, or leave it off |

`year` at the top of the file is the December the doors belong to. A door opens on or after its date in the visitor's own time zone.

Some days share one definition on purpose. `spinDay`, `sunDay`, `showDay`, `shortDay`, and `cantStop` are functions near the top of `content.js`. Edit the function to change every day that uses it. December 25 is its own object, not `spinDay`.

### Day by day

| Day | Kind | What is inside |
| --- | --- | --- |
| 1 | GIF | The Price Is Right — placeholder, shared file |
| 2 | Image | Good morning sun |
| 3 | Text | Conversation starter — dinner guest |
| 4 | YouTube | Short coming soon |
| 5 | Text | Spin that wheel |
| 6 | GIF | Family Feud — placeholder, shared file |
| 7 | Text | Spin that wheel |
| 8 | Text | Conversation starter — a perfect day |
| 9 | YouTube | Short coming soon |
| 10 | Mixed | A pile of gems, and the word Everything |
| 11 | GIF | The Price Is Right — same placeholder file as day 1 |
| 12 | Image | Good morning sun |
| 13 | Mixed | Can't Stop, plus a link to Board Game Arena |
| 14 | Text | Conversation starter — a treasured memory |
| 15 | YouTube | Short coming soon |
| 16 | GIF | Family Feud — same placeholder file as day 6 |
| 17 | Text | Spin that wheel |
| 18 | YouTube | Short coming soon |
| 19 | Text | Conversation starter — a quality or ability |
| 20 | Image | Good morning sun |
| 21 | GIF | The Price Is Right — same placeholder file as day 1 |
| 22 | Mixed | Can't Stop, plus a link to Board Game Arena |
| 23 | YouTube | Short coming soon |
| 24 | Text | Conversation starter — a great accomplishment |
| 25 | Image | Finale: GOOD MORNING. HE IS BORN |

Counts: 5 game-show GIFs, 5 conversation starters, 3 good-morning suns, 2 Can't Stop, 5 YouTube Shorts, 1 gems door, 3 "Spin that wheel" doors (5, 7, and 17), and 1 Christmas finale. Nothing is left as an empty TBD slot. The five Shorts stay "coming soon" until a link is pasted in.

### Game-show GIFs

Days 1, 11, and 21 use `assets/gifs/price-is-right.gif`. Days 6 and 16 use `assets/gifs/family-feud.gif`. Both files are original placeholder cards marked "Placeholder GIF", because show footage is copyrighted and is not bundled here. Replace the file (keep the name) or point `src` at a new file under `assets/gifs/`. The caption on those doors is the TODO line.

### YouTube Shorts

Paste any of these into `url` on a `type: "youtube"` door:

```text
https://www.youtube.com/shorts/VIDEO_ID
https://youtu.be/VIDEO_ID
https://www.youtube.com/watch?v=VIDEO_ID
VIDEO_ID
```

Leave `url` as `""` and the door says "Short coming soon" without contacting YouTube. With an id, the door opens onto a poster. The player loads only after **Play short**, from `https://www.youtube-nocookie.com/embed/VIDEO_ID`, in a vertical 9:16 frame. A **Watch on YouTube** link sits underneath, because some videos refuse to be embedded. It opens in a new tab.

This is the only third-party request the site makes, and only after that click. The calendar's own cookie is a first-party memory of opened doors, so it does not need a consent banner. YouTube is a different tradeoff: once Play is pressed, YouTube can see that the browser asked for the video. `youtube-nocookie` avoids the cookie-setting domain until playback, but it is still YouTube. If that is too much, leave the link out and use the Watch on YouTube line only — or keep the door empty.

### Conversation starters

The five prompts are friendly ones from Aron et al., 1997. They are listed in [CREDITS.md](CREDITS.md). They render as a kraft gift tag. Romance, partner exercises, and the heavy prompts (death, family tragedy) are not used.

## Try a future day

Add a query to the address. A red banner explains that you are testing, and doors you open in that mode are **not** saved.

| Address | What it does |
| --- | --- |
| `?day=1` | Pretend today is December 1. Door 1 opens. The rest stay shut. |
| `?day=12` | December 12. Doors 1–12 open. |
| `?day=24` | December 24. Doors 1–24 open. Christmas still waits. |
| `?day=25` | Christmas included. |
| `?day=0` | A day before December. Every door stays shut. |
| `?preview=1` | Every door opens, and `?day=` is ignored for locking. |

Remove the query to use the real local date again. `year` in `content.js` picks which December. Before that December, the doors stay shut. After it, they are all open.

## Sound, reset, and the cookie

**Sound is off** until someone taps it. The chime is generated in the browser. The choice is stored in `localStorage` only.

**Reset my calendar** asks for a second tap, then forgets every opened door on this device.

Opened days are stored two ways, and either one is enough to restore them:

- Cookie `birch_advent`. First party, `Path=/`, `SameSite=Lax`, `Max-Age` of 60 days. `Secure` is added only when the page is https.
- The same JSON in `localStorage` under `birch_advent`, in case the cookie is missing.

The value looks like `{"y":2026,"d":[1,2]}`: the season year, then the opened day numbers and nothing else. A different year is ignored, so next December starts shut. Nothing is sent to a server. There is no analytics script.

## Edit content after the site is published

1. Change the door in `content.js`, or replace a file under `assets/` (keep the same path, or point `src` at the new file).
2. In `index.html`, bump the one version line: `window.ADVENT_VERSION = "1";` becomes `"2"`, then `"3"`, and so on.
3. Deploy `index.html`, `content.js`, and any new pictures together.

That version is added to `content.js`, `app.js`, `styles.css`, and every picture path (`assets/gifs/price-is-right.gif?v=2`). Browsers and GitHub Pages treat that as a new file, so an old cached copy cannot hide the edit. `content.js` and `app.js` are also fetched with `cache: "no-cache"`, so a reload asks the server again instead of trusting a stale script.

GitHub Pages may still hold the previous `index.html` for about ten minutes. After that, a normal visit picks up the new version. You do not reset the calendar: open doors stay open and render whatever `content.js` says now.

On nginx, you can also tell the browser to recheck the scripts:

```nginx
location ~* ^/(content\.js|app\.js|styles\.css)$ {
    add_header Cache-Control "no-cache";
}
```

## Deploy

The site is the files in this folder. There is no build step. `content.js`, `app.js`, `styles.css`, `index.html`, and `assets/` all need to be published together.

### GitHub Pages (free, and the one to use)

The folder is ready to publish as a project site. There is no build. Paths are relative (`content.js`, `assets/...`), so they resolve under `https://<user>.github.io/<repo>/` rather than the domain root. `.nojekyll` is included so GitHub does not run Jekyll. `404.html` is the missing-page fallback and links back to the calendar.

1. Push this folder to a GitHub repository. Do not add a build command.
2. Settings → Pages → Deploy from a branch → `main` → `/` (root) → Save.
3. Wait for the Pages site. It will be `https://<user>.github.io/<repo>/`.
4. HTTPS is on, so the progress cookie is marked `Secure`.

Open the address with the trailing slash. After you change a door, bump `ADVENT_VERSION` in `index.html` and push that file with `content.js` and any new pictures.

The site is public to anyone with the address. There is no login, by design. Do not put secrets in `content.js`.

### nginx, or a small static server

```nginx
server {
    listen 80;
    server_name calendar.example;
    root /var/www/birch-calendar;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

Add HTTPS (for example Certbot) if you want the `Secure` cookie flag. The cookie still works on plain HTTP; it is just not marked Secure, which is the right behavior. A useful header, once YouTube embeds are allowed:

```nginx
add_header Content-Security-Policy "default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'; frame-src https://www.youtube-nocookie.com https://www.youtube.com; connect-src 'self'; media-src 'self'; base-uri 'self'; object-src 'none'" always;
```

`styles.css` does not use inline style attributes, so `style-src 'self'` is enough.

## Accessibility

Doors are buttons. They open from the keyboard. The note sits in a dialog: Escape closes it, focus returns to the door, and the backdrop click closes it too. Pictures have alt text. The locked-door line is an aria-live status. `prefers-reduced-motion` turns off the snow, the twinkle, the door swing, the wiggle, and the spinning wheel.

## Screenshots

Checked views live in [`docs/screenshots/`](docs/screenshots/). Regenerate them with Chrome and Playwright (this is only for the screenshots — the site itself has no dependencies):

```bash
npm install playwright-core
node scripts/capture.mjs
```

The script expects this server on port 41773, or pass the origin:

```bash
BASE=http://127.0.0.1:41773 node scripts/capture.mjs
```
