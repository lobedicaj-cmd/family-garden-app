# Family Garden

A small app for one family's tablet. Kids do small real jobs at home, a parent says Yes, and each kid's pet grows up as the good days add up. Every good day also plants a flower in a shared family garden.

Ideas from Japanese preschools:
- **Tōban (helper jobs):** small, real, everyday jobs, the same for every kid.
- **Mimamoru (watching over):** a daily reminder for parents to let kids try before stepping in.
- **Hansei (looking back):** big kids can write "What was hard today?", and only parents read it.
- **Shūdan seikatsu (life together):** the family garden belongs to everyone. A day when every kid did it adds a butterfly.

## Privacy

- Everything is saved only in this browser on this device (IndexedDB). There are no accounts, no server, no analytics and no tracking.
- The app's code is public on GitHub. Your family's names, pets, jobs and notes are not. They're typed in on the device and stay there.
- The only way data leaves the device is a backup file, and only when a parent taps **Save backup file**.
- The parent PIN and the big kid's secret shape keep curious little fingers out. They are not security locks.

## How it works

- **Who's playing?** Each kid taps their pet. Big kids (6 to 12) tap their secret shape first.
- **Little ones (3 to 6)** see 1 to 3 picture jobs with a big "I did it!" button.
- **Big kids (6 to 12)** see 1 to 6 jobs, how their pet is growing, their four paths and "What was hard today?".
- **Parent (PIN):** say Yes or Not yet to each job, see what was hard, give a sticker (2 a week per kid), read the day's reminder, edit kids and jobs, and save or restore a backup.
- **Good day:** every one of that kid's jobs got a Yes. Pets become Little after 7 good days, Big after 21 and Grown after 45. Both kids grow at the same pace, however many jobs they have. A pet never shrinks or gets sick; a missed day only pauses it.
- **Paths:** every Yes adds to a path: Helper, Tidy, Garden or Maker.

## Install on the tablet

1. Open the app's address in Chrome: https://lobedicaj-cmd.github.io/family-garden-app/
2. Open Chrome's menu (three dots), then tap **Add to Home screen** or **Install app**.
3. Open it from the home screen. After the first visit it also works without internet.

For a little one, Android's **App pinning** (Settings, Security) keeps them inside the app.

## Backups

Clearing Chrome's data for the site, or resetting the tablet, erases everything. In Parent, then Backup, tap **Save backup file** about once a week and keep the file somewhere safe. To move to a new device, install the app there and use **Restore from a backup**.

## For whoever changes the code

- Plain HTML, CSS and JavaScript modules. No build step.
- Rules (days, Yes, good days, growth, stickers, garden) are in `src/logic.js`. Run the tests with `npm test` (Node 20 or newer).
- When you change any file, bump `VERSION` in `sw.js` so installed copies pick up the new files.
- Fonts: Nunito, under the SIL Open Font License (`fonts/OFL.txt`).
