# monologger

Your singular backlog, now tracked and remembered

**[Live demo →](https://monologger.vercel.app)**

![The My Games page showing game covers with status, hours and rating](docs/gameLibrary.png)
## About

monologger is an web application where you can keep track of your video gaming journey. If you play games, chances are you have a backlog of games. Even though you might not get to those games soon, you can at least keep track of them. When you do get to those games, you are able to add them to your library, track your hours, set your play status, rate it from 1 to 10, and write notes about the game.

## Features

- **Search powered by IGBD's Catalog:** You can search by title for a game in the IGDB catalog and you get to see the cover art, release year, and platforms the game has released on.
- **Add games to your collection:** When logged in, click add, and it will appear in your collection. Don't add a game twice however, it won't let you and report to you if the game already exist.
- **Track each game:** Once in your collection, you can change the status (Backlog, Playing, Completed, Dropped), hours played, a 1-10 rating, and personal notes you want to add to the game.
- **Filter your collection:** Too many games in your backlog? Change the filter by status.
- **Game detail pagees:** Each game has a detail page with a summary, genre list, and platforms the game is available on in case you want to double dip.
- **Home dashboard:** Tracks the amount of games you have in your collection, hours accumilated, and count per status.
- **Sign in with GitHub:** Every collectio is private to it's owner
- **Responsive Design:** From mobile to desktop, monologger is built with accessibility.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Route Handlers) |
| Database | PostgreSQL on Neon, queried with `pg` |
| Authentication | Auth.js (NextAuth v5) with GitHub OAuth |
| External API | IGDB, authenticated with a Twitch client-credentials token |
| Hosting | Vercel |
| Styling | CSS Grid and Flexbox, no CSS framework |

## Artitechture

Each request follows this path:
A route handler deals with HTTP, a controller validates input and applies the rules, and a model runs the SQL. Pages are Server Components that call the same controllers directly, so validation and ownershop checks live in one place.
```
Browser ──► app/api/**/route.js ──► controllers/ ──► model/ ──► PostgreSQL (Neon)
                                         │
                                         └──► lib/igdb.js ──► IGDB API
```
 
```
app/
├── page.js                  Home dashboard
├── games/                   My Games list, detail page, edit form, delete button
├── search/                  IGDB search page and Add button
└── api/
    ├── games/               Collection API (GET, POST, PUT, DELETE)
    ├── igdb/search/         IGDB search API
    └── auth/[...nextauth]/  Auth.js sign-in routes
controllers/                 Validation, ownership checks, status codes
model/                       SQL queries and table setup
lib/                         IGDB client, cover URLs, error helpers, current user
auth/                        Auth.js configuration
```

## API

All collection endpoints require a signed-in user. Errors are returned as JSON in the form `{ "error": "message" }`.

| Method | Endpoint | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/api/games?status=` | List your games, newest first, can be filtered by status | 200 | 400, 401 |
| POST | `/api/games` | Add a game by `igdbId`; title, cover and year come from IGDB | 201 | 400, 401, 404, 409, 502 |
| GET | `/api/games/:id` | Get one of your games for details page | 200 | 400, 401, 404 |
| PUT | `/api/games/:id` | Update `status`, `hoursPlayed`, `rating` and `notes` | 200 | 400, 401, 404 |
| DELETE | `/api/games/:id` | Remove a game from your collection | 204 | 400, 401, 404 |
| GET | `/api/igdb/search?query=` | Search IGDB by title | 200 | 400, 502 |

- **400**: invalid id, status, JSON body or field values
- **401**: not signed in
- **404**: the game isn't in your collection (or isn't on IGDB, when adding)
- **409**: the game is already in your collection
- **502**: IGDB couldn't be reached

## Data model

**users**: one row per GitHub account (`github_id` is unique), created or updated on every sign-in.
**game_entries**: one row per game in a user's collection.

| Column | Type | Rules |
|---|---|---|
| `id` | serial | primary key |
| `user_id` | integer | references `users(id)`, deleted along with the user |
| `igdb_id` | integer | the game's IGDB id |
| `title`, `cover_image_id`, `release_year` | text, text, integer | saved from IGDB when the game is added |
| `status` | text | one of `backlog`, `playing`, `completed`, `dropped`; defaults to `backlog` |
| `hours_played` | numeric(7,1) | 0 or more; defaults to 0 |
| `rating` | integer | empty, or 1 to 10 |
| `notes` | text | optional, up to 2,000 characters |
| `created_at`, `updated_at` | timestamp | set automatically |

A `UNIQUE (user_id, igdb_id)` constraint keeps each game in a collection only once.

## Getting started

**Prerequisites:** Node.js 20.9 or newer, a [Neon](https://neon.com) database, a GitHub OAuth app and a [Twitch developer](https://dev.twitch.tv/console) app (used for IGDB access).

```bash
git clone https://github.com/tutruong8/monologger.git
cd monologger
npm install
```

Create a `.env.local` file in the project root with the following variables:

| Variable | Where it comes from |
|---|---|
| `DATABASE_URL` | Neon dashboard → Connect → the pooled connection string |
| `AUTH_SECRET` | Generate one with `npx auth secret` |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | GitHub → Settings → Developer settings → OAuth Apps, with the callback `http://localhost:3000/api/auth/callback/github` |
| `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` | Your application in the Twitch developer console |

Then start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The database tables, upon first time, are created automatically.

### Deploying to Vercel

Import the repository into Vercel, add the same six environment variables, and add `https://<your-domain>/api/auth/callback/github` as a callback URL in your GitHub OAuth app.

## Accessibility and responsiveness

- Semantic landmarks (`header`, `nav`, `main`, `footer`) and one `h1` per page
- Every form control has a label; status messages ("Added", "Saved", errors) are announced through `aria-live` regions
- The current page and the active status filter are marked with `aria-current`
- Visible keyboard focus on links, buttons and form fields
- Every cover image has descriptive alt text
- Deleting a game takes two steps (Delete, then Confirm), so nothing is lost by accident
- The card grid adapts from one column on phones to several on desktop, and the header reflows on narrow screens

## Credits

- Game data and cover art provided by [IGDB](https://www.igdb.com/)
- Built as the final project for CSC 372 at UNCG (Fall 2026). Authentication, database setup and error-handling patterns are adapted from the course's [`next-ssr`](https://github.com/csc372uncg/next-ssr/tree/next-with-oauth) and [`express-server-demo`](https://github.com/csc372uncg/express-server-demo/tree/auth-local) examples.
- Authentication by [Auth.js](https://authjs.dev/)

## Author

Built by **Travis Tú Trương** · [GitHub: tutruong8](https://github.com/tutruong8)
