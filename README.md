# The Daily Type

## Introduction / Summary

A typing game for Topia worlds with a newspaper theme: the player is a reporter typing up a story before the deadline. Players share standings with everyone who uses the same key asset. Built for [EXP-253](https://linear.app/team-topia/issue/EXP-253/typing-game-with-leaderboard).

## Key Features

### Canvas elements & interactions

- **Key Asset:** When clicked, this asset opens the game. It can open in the drawer or a larger modal window; the layout adapts to either.
- A sparkle effect plays on the player's avatar when they beat their best score.

### Game content

- **Speed test:** Type as much as possible before time runs out. The clock starts on the first character. Results are ranked.
- **Practice:** Type one whole story with no clock. Nothing is saved.
- Easy, Medium and Hard levels
- Top 10 standings for each level, plus the player's own rank

### Admin features

- **Access:** Open the game and select the settings icon. Changes only affect this copy of the game.
- **Speed test length:** 30, 60, 90 or 120 seconds. Each length has its own standings.
- **Stories:** Write stories for any level: a headline, the story on the next line, and a blank line between stories. Limits are in `STORY_LIMITS`. An empty level uses the built-in stories in `server/utils/defaultStories.ts`.
- **Reset standings:** Delete every score, for every level and length.

### Scoring

- **Correct words** decide the ranking. A word counts if it's typed exactly right.
- **Accuracy** breaks ties. It's correct characters ÷ every character typed, so corrected mistakes still count, and so do letters left out of a word.
- Only a player's best result per level and length is kept.

The server picks the stories, signs them, and calculates the result. It rejects altered or expired rounds, tests sent before their time is up, and speeds above 250 words per minute. The countdown runs in the browser, so a determined player could still give themselves extra time.

## Design

The app has its own design and doesn't load the Topia SDK stylesheet. Colors and fonts are in `client/src/styles/tokens.css`, and classes (prefixed `tg-`) in `client/src/styles/components.css`. Fonts are bundled with the app. The original mockup is `design/daily-type-mockup.html`.

`PageContainer.tsx`, a protected file in the boilerplate, was changed here with permission.

## Required Assets with Unique Names

None. The game uses whichever asset opened it, so any asset can be the key asset.

## Technical Architecture

### Data Objects

#### Key Asset

Deleted if the key asset is removed from the world.

```ts
{
  speedTestSeconds: 30 | 60 | 90 | 120,
  standings: {
    [`s${seconds}`]: { [difficulty]: { [profileId]: "displayName|words|accuracy" } }
  },
  stories?: { easy: string, medium: string, hard: string }
}
```

An asset used with the first version of the game may also have `leaderboard` and `prompts`. They are no longer read.

The app doesn't store anything on the visitor or world.

## API Endpoints

| Method | Route                          | Description                                                                 |
| ------ | ------------------------------ | --------------------------------------------------------------------------- |
| `GET`  | `/api/game-state`              | Speed test length, standings, admin status (plus custom stories for admins) |
| `POST` | `/api/rounds`                  | Start a round: returns stories and a signed token                           |
| `POST` | `/api/rounds/complete`         | Score a round, and save a speed test if it's the player's best              |
| `PUT`  | `/api/admin/settings`          | Change the speed test length (admin only)                                   |
| `PUT`  | `/api/admin/stories`           | Replace the custom stories (admin only)                                     |
| `POST` | `/api/admin/reset-leaderboard` | Delete every score (admin only)                                             |
| `GET`  | `/api/system/health`           | Health check                                                                |

## Analytics

| Event         | Fired when                 | Where                       |
| ------------- | -------------------------- | --------------------------- |
| `starts`      | A player starts a round.   | `POST /api/rounds`          |
| `completions` | A player finishes a round. | `POST /api/rounds/complete` |

## Environment Variables

Create a `.env` file in the root directory. See `.env-example` for a template.

| Variable             | Description                                                                        | Required |
| -------------------- | ---------------------------------------------------------------------------------- | -------- |
| `INTERACTIVE_KEY`    | Topia interactive app key                                                          | Yes      |
| `INTERACTIVE_SECRET` | Topia interactive app secret. Also signs rounds.                                   | Yes      |
| `INSTANCE_DOMAIN`    | Topia API domain (`api.topia.io` for production, `api-stage.topia.io` for staging) | No       |
| `INSTANCE_PROTOCOL`  | Defaults to `https`                                                                | No       |
| `NODE_ENV`           | Set to `development` for local work                                                | No       |
| `PORT`               | Server port (defaults to `3000`)                                                   | No       |

Find your key and secret on the [Topia integrations page](https://topia.io/t/dashboard/integrations).

## Getting Started

```bash
npm install
cp .env-example .env   # then add your key and secret
npm run dev            # client on :3001, server on :3000
```

To play in a world, give an asset a link to the client's address, then add your public key and turn on "Add player session credentials to asset interactions" in the asset's Integrations tab.

## For Developers

React, Vite and Tailwind on the client; Node and Express on the server; types and scoring shared in `shared/types/TypingGame.ts`.

```bash
npm test -w server
npm run build
```

See [DEPLOY.md](DEPLOY.md) for deployment.

- [SDK Developer docs](https://metaversecloud-com.github.io/mc-sdk-js/index.html)
