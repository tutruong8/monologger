# monologger
 
Your singular backlog, now tracked and remembered
 
**[Live demo →](https://monologger.vercel.app)**
 
![The My Games page showing game covers with status, hours and rating](docs/gameLibrary.png)
 
## About
 
monologger is a web application where you can keep track of your video gaming journey. If you play games, chances are you have a backlog of games. Even though you might not get to those games soon, you can at least keep track of them. When you do get to those games, you are able to add them to your library, track your hours, set your play status, rate it from 1 to 10, and write notes about the game.
 
## Features
 
- **Search powered by IGDB's Catalog:** You can search by title for a game in the IGDB catalog and you get to see the cover art, release year, and platforms the game has released on.
- **Add games to your collection:** When logged in, click add, and it will appear in your collection. Don't add a game twice however, it won't let you and report to you if the game already exists.
- **Track each game:** Once in your collection, you can change the status (Backlog, Playing, Completed, Dropped), hours played, a 1-10 rating, and personal notes you want to add to the game.
- **Filter your collection:** Too many games in your backlog? Change the filter by status.
- **Game detail pages:** Each game has a detail page with a summary, genre list, and platforms the game is available on in case you want to double dip.
- **Home dashboard:** Tracks the amount of games you have in your collection, hours accumulated, and count per status.
- **Sign in with GitHub:** Every collection is private to its owner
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
 
## Architecture
 
Each request follows this path:
A route handler deals with HTTP, a controller validates input and applies the rules, and a model runs the SQL. Pages are Server Components that call the same controllers directly, so validation and ownership checks live in one place.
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
 
## Reflection
 
For CSC372, I decided to make my term project a video game tracker made in Next.js called ‘monologger.’ It’s a web application that lets users and I keep a track on our video game libraries. Games can be added to one’s collection thanks to using the IGDB API and within your collection of games you can write down the hours you spent, the play status of the game (backlog, playing, completed, dropped), a rating from 1 to 10, or any personal notes you have of the game. This is all connected to a PostgreSQL database on Neon and the application itself is deployed on Vercel.
 
### Design choices
 
In monologger, I decided to use Next.js. Next.js lets me structure the project in a file-based routing which I found more organized than other solutions. This also allowed me to deploy one singular project instead of a separate front and backend. Speaking of deploying, I used Vercel since it runs Next.js apps with no extra configurations.
 
I also opted to use GitHub sign-ins instead of passwords because I didn’t want to store or hash passwords. Lastly, I chose IGDB as the external API because it has one of the largest game databases and it is actively maintained.
 
For the backend, it is split between route, controller and model, which each has one job. An example is when adding a game, the browser only sends `{ igdbId }` to `POST /api/games`. The route (`app/api/games/route.js`) handles the HTTP side: it gets the signed-in user, reads the JSON body (a broken body gets a 400), then calls the controller. The controller (the `add` function in `gameEntriesController.js`) applies the rule: it checks if the id is a positive whole number, then if it is, looks the game up on IGDB. If the game is unknown, a 404 is returned. The title, cover, and release year come from IGDB, not the browser, so no one can save a fake game. The model (`createGameEntry`) runs one `INSERT` with `$1`-`$5` placeholders and returns the new row. The route returns a 201 with that row, and the button shows the game is added.
 
Each model query that reads, edits, or deletes a game filters by `user_id` as well as the entry id. If someone tries to request another user’s game, it simply isn’t found (returning a 404, which doesn’t reveal that it exists.) There are also some rules that the database enforces. One is `UNIQUE (user_id, igdb_id)`: adding the same game twice makes Postgres raise error `23505`, which the controller turns into a 409 error, telling the user that the game is already in the collection. There are also `CHECK` constraints on status, hours, and rating, which act as another line of defense behind the controller’s own checks.
 
### Challenges
 
This app wasn’t completely smooth sailing in development; there were times I was putting files in the wrong place, which of course caused some problems. I put my `route.js` file in `app/games` at one point, which also had the `page.js`. This led to a “Conflicting route and page at /games” message. I had to move it to `app/api/` instead, which fixed it. This taught me that in the App Router, a folder is a URL and it can be a page or an API route, not both. I also made smaller mistakes, like forgetting a keyword such as `await`.
 
Another challenge came when I clicked a game in my library to test its detail page. Even though the game was in my collection, the page showed "default export is not a React Component." It turned out to be my `not-found.js` being empty. Taking it out actually did make the page load and then I wrote the file properly and put it back. This taught me that Next.js loads `not-found.js` for every page in that folder, and removing the file was how I isolated the cause.
 
### What I learned
 
I also learned that where the data comes from shapes how I name it. I learned to keep track of what names go with what. I kept mixing up my Postgres rows with IGDB objects. Postgres rows use column names (e.g. `cover_image_id`), while IGDB results go through `toGame` and use camelCase (e.g. `coverImageId`). Mixing them up led to empty values in the cards. So with cover images, it doesn’t render. Before using a field, I should always ask myself where the object comes from.
 
Another thing I learned is regarding sessions and cookies. In class, we discussed how after sign-in, the server remembers you through cookies. In monologger, after GitHub sign-in, Auth.js keeps the session in an encrypted cookie. But that session only has GitHub details (name, email, picture, and the `githubId` added in callbacks) and no database id. My initial `/games` page passed `session.user` straight to `list`, so `user.id` was `undefined` and the list came back empty. What I learned is that “signed in” and “a database row” are different. The function `getCurrentUser()` connects them, and it returns a 401 when either one is missing. I also saw the cookie in action when I used console tests, which worked because the browser sent it automatically, but in a private window I got a 401 instead.
 
### What's next
 
In the future, I think I would like a way to import an existing library so that everyone who starts using this app doesn’t start from zero. I could use Steam’s Web API to import my game collection for example. I also would like to filter out DLC or bundles. When I tried to search for Persona 3 Reload, I saw DLC before the actual game itself. Lastly, I would like to add a sorting functionality to both search and the game collection page because it only sorts by what is recently added.
 
## Credits
 
- Game data and cover art provided by [IGDB](https://www.igdb.com/)
- Built as the final project for CSC 372 at UNCG (Fall 2026). Authentication, database setup and error-handling patterns are adapted from the course's [`next-ssr`](https://github.com/csc372uncg/next-ssr/tree/next-with-oauth) and [`express-server-demo`](https://github.com/csc372uncg/express-server-demo/tree/auth-local) examples.
- Authentication by [Auth.js](https://authjs.dev/)
 
## Author
 
Built by **Travis Tú Trương** · [GitHub: tutruong8](https://github.com/tutruong8)
