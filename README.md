# Museum

*Feelings are art.*

Museum is a small daily check-in app for your phone. You pick the word that fits how you feel, rate the moment, and the app keeps it. Over time your days fill a color-coded calendar, and the best ones get framed in a gallery.

![Today, calendar, gallery and practices screens](docs/screens.png)

*Screenshots use made-up check-ins and come from the web build, so spacing differs slightly on a phone.*

## What it does

- **Check in** by narrowing down a feeling in three taps (Good → Peaceful → Calm), then rate it from 1 to 10 and add a note if you want. Check in as often as you like in a day.
- **Quick rate** when you only have a few seconds.
- **Go a little deeper** with a few optional questions after a check-in, ending in a short reflection.
- **Calendar** colors each day by its average rating and shows your month at a glance.
- **Gallery** frames your best days.
- **Intentions** are a few small things you'd like today to include.
- **Practices** are short guided exercises: breathing, body scan, gratitude, 5-4-3-2-1 grounding, muscle relaxation and Wim Hof breathing.
- **Reminders**, either once a day at a time you choose or a one-time nudge from the opening screen.
- **Seasonal colors** and falling leaves change through the year.

![Opening screen, feelings wheel, rating and the deeper question](docs/checkin.png)

## Privacy

There is no account, server or analytics. Check-ins, notes, intentions and your name are saved only in the app's storage on your phone. They are not encrypted by the app, and deleting the app deletes them. **Settings → Reset all data** clears everything.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

```
git clone https://github.com/rumelahm/museum.git
cd museum
npm install
npx expo start
```

Then press `w` to open it in a browser, or `i` / `a` for an iOS simulator or Android emulator. Expo Go works only if its version supports Expo SDK 54. Reminders and haptics need a phone.

### Build it for iPhone

You need a Mac with Xcode and CocoaPods.

1. In `app.json`, change `com.example.museum` to your own bundle ID.
2. Run `npm run rebuild-ios`. This **deletes and recreates** the `ios` folder, then applies the two patches below.
3. Open `ios/Museum.xcworkspace` in Xcode, pick your signing team, and run.

| Script | Why it exists |
| --- | --- |
| `scripts/fix-entitlements.js` | Removes the push notification entitlement that `expo-notifications` adds. Museum only uses local reminders. |
| `scripts/fix-fmt-consteval.js` | Works around a build error in the `fmt` library with recent Xcode versions. |

## How it's organized

```
app/                 screens (each file is a route, using Expo Router)
  (tabs)/            Today, Calendar, Gallery, Settings
  day/[date].js      one day's check-ins
src/components/      falling leaves, rating slider, time picker and other shared pieces
src/data/            feelings, practices, saved check-ins, preferences, reminders
src/theme.js         seasonal colors and fonts
scripts/             iOS build patches
```

Built with Expo SDK 54, React Native, Expo Router and AsyncStorage.

## Please note

Museum is for reflection. It isn't medical advice, a diagnosis or a replacement for professional care. If you're struggling, please reach out to someone you trust or a mental health professional.

Wim Hof breathing involves holding your breath and can cause lightheadedness or fainting. Read the in-app warning first, and never do it in or near water, while driving or standing up.

## License

[MIT](LICENSE)
