# MikuMath 🎵

A maths practice web app for NZ Years 5–9, built for an iPad or Chromebook, with a Hatsune Miku look.

**Play:** https://davidjcrawford.github.io/Mathu/

- **102 skills in 5 levels:** Level 0 to Level 3 (Years 5 to 8) and High School Ready (a Year 9 preview). The student sees levels, not school years. They follow the refreshed NZ Curriculum (Te Mātaiaho, Mathematics and statistics).
- **Fresh questions every time:** questions are generated, not stored. Every question has a hint and a worked explanation.
- **Duolingo-style motivation:** XP, a daily goal, streaks with freezes, daily quests, and Rewards: 48 stickers, 10 characters (the Starlight Crew), 12 original chiptune songs and 10 colour themes. Each Fact warm-up unlocks a game of **Star Blaster**, a retro space shooter where every right answer earns a screen-clearing megabomb. Meeting the daily goal unlocks one flight a day of **Star Cruiser**, a cave-flying game that gets faster and narrower the further you go.
- **Learning features:**
  - a placement check that starts at Level 0 and moves up a level at a time
  - spaced review
  - a Fact warm-up that teaches times-table *strategies* instead of rote
  - mixed challenges
- **Parent area** (PIN): time spent, accuracy, skills that need attention, a times-table heat-map, and every skill against the curriculum.
- **Saved on the device:** progress saves automatically in the browser (no account). "Save backup" exports a file to the Files app.

## Docs

- [docs/research.md](docs/research.md): what NZ students should know at the start of Years 6, 7, 8 and 9, with sources.
- [docs/spec.md](docs/spec.md): the app spec, kept up to date as the app changes.

## Running it

It's a static site with no build step. Serve the folder and open it:

```bash
python3 -m http.server 8765
```

Run the generator tests (about 122 000 questions):

```bash
npm test
```

To see a sample question from every skill, open `tests/gallery.html` (add `?visual=1` to see only questions with diagrams).

**On a Chromebook or laptop:** open the site in Chrome. To install it, use the install icon in the address bar (or ⋮ → Cast, save and share → Install page as app).

**On the iPad:** open the site in Safari, then Share → Add to Home Screen. It then works offline like an app. The home-screen app keeps its own storage, separate from Safari, so pick one and stick with it, or move progress with a backup file.

## Credits

Hatsune Miku art © Crypton Future Media, INC. ([piapro.net](https://piapro.net)). Used as non-commercial fan content under the Piapro Character License. The other nine characters are original, from art supplied by the family, and all songs are original to MikuMath. MikuMath is a personal learning project and is not affiliated with Crypton.
