# Doomsday Spoiler Shield

This shield keeps *Avengers: Doomsday* spoilers away until you see the movie on Dec 21. It turns itself off at 12:00 am on Dec 22, 2026.

---

## 1. Chrome on your Mac (do this in every Chrome profile)

1. Open `chrome://extensions` in a profile.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose this `doomsday-shield` folder.
4. Pin it with the puzzle-piece icon › 📌. Click it and check that the badge says **Active**.
5. Switch to your next Chrome profile (top-right avatar) and repeat steps 1–4.

Each profile is protected right away, with no setup. The extension has the same ID in every profile, so any **Extra keywords** you save sync between Chromes signed in to the same Google account.

**What it does**
- On X, YouTube, Reddit, Instagram, Facebook and Google, any post, video, comment, trend, search suggestion or result that mentions the film, Marvel/MCU, the cast or a likely cameo is **removed completely**. There is no reveal button.
- Feed items stay invisible until they've been checked, so spoilers never flash on screen.
- If a whole page is about the film, it's replaced with a "Spoiler shield is on" screen and any video is paused. That covers a YouTube video, a Reddit thread, r/MarvelStudios, a Google or X search, or a news article.
- On every other website, matching headlines and list items are removed.
- These are never touched, so tickets and email keep working: Gmail, Google Calendar, Docs and Drive, Fandango, AMC, Regal, Cinemark, Atom and a few other ticket sites. You can add more under **Sites to leave alone** in the popup.

**Pause:** if you need to, type `I accept spoilers` in the popup to pause for 10 minutes.

**Keep this folder where it is until Dec 22.** Chrome loads the extension from it.

---

## 2. iPhone / iPad (do this before the film opens Dec 18)

1. **Offload the social apps** until Dec 22. Go to Settings › General › iPhone Storage, then tap each app › **Offload App**. Do this for X, YouTube, Instagram, Reddit, Facebook, Threads, TikTok and Google. Offloading keeps your data and logins, so reinstalling on the 22nd puts everything back.
2. **Install "Filtre – Keyword Filter"** from the App Store (needs iOS 26).
   - Start the 7-day free trial yourself. It syncs to your Mac and iPad through iCloud.
   - Make one filter set that applies to **all websites** and paste in everything from `keywords.txt`.
   - Set the display to **hide**, not blur, and turn on **Block Page** if you want.
   - Go to Settings › Apps › Safari › Extensions › Filtre: turn it on and set **All Websites › Allow**.
   - Set a reminder to cancel the trial around **Dec 23** if you don't want to keep it.
3. **Turn on each service's own mutes as backup.** These work even if you log in from another device.
   - **X** (in Safari at x.com): Settings › Privacy and safety › Mute and block › Muted words. Add `Doomsday`, `Avengers`, `Doctor Doom`, `Marvel`, `MCU`, `RDJ`. Choose **From anyone**, **Home timeline + Notifications**, and **7 days**.
   - **Instagram** (instagram.com): Settings › Hidden Words › add the same words and turn on hiding for comments and message requests.
   - **YouTube**: pause Watch History so Marvel videos don't take over your recommendations.
4. **Close the side doors.**
   - In Safari's Start Page (Edit), turn off **Suggestions** / **Siri Suggestions**.
   - Turn off notifications for Apple News, news apps, Fandango, IMDb, Letterboxd and Disney+.
   - Hide the Google Discover feed (google.com › menu › Settings › Discover off) and the Google widget.
   - Mute any group chats where friends will discuss the movie. No filter can catch those.

## 3. Safari on your Mac
Filtre runs on Mac too, under the same subscription. Install it from the Mac App Store, then go to Safari › Settings › Extensions › Filtre › enable it and allow it on all websites. It syncs your filter set from the iPhone.

---

## Files
- `manifest.json`: Chrome extension manifest (MV3). The `key` field pins the extension ID.
- `src/keywords.js`: the keyword lists and the expiry date. Edit this to change what's blocked.
- `src/matcher.js`: matching rules.
  - **Strong** words always hide.
  - **Weak** words ("Thor", "Doom") only hide when paired with a spoiler word ("dies", "ending", "cameo") or with another weak word.
- `src/sites.js`: which card to remove on each site.
- `src/content.js`: the page scanner.
- `popup.html`, `popup.js`: the toolbar popup.
- `keywords.txt`: the same list, ready to paste into Filtre.
- `test/`: unit tests (`node --test test/`) and fixture pages.
