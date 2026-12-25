<img src="public/og.jpg" alt="TeamFlow: a board with three columns of paper cards under the words Finish it and watch it fly" width="100%" />

# TeamFlow

A task board for small teams. Tasks are paper cards. Finish one and it folds into a paper plane and flies off the screen.

## What you can do

- Keep a board for each project, with To do, Doing and Done. Drag cards with a mouse, a finger or the keyboard.
- Give each card a priority, a due date and a person. The colour is the priority: rose is urgent, beige is normal, tan can wait.
- Make each person an admin or a member, project by project. Members move cards. Admins also edit, assign and delete them, and manage people.
- Open your desk to see what is late, what is yours next, how each project is doing and who is carrying the most.
- Find cards by word or by person.

## Two ways to run it

**In the browser.** This is the default. There is no account and no server, and everything is saved on your device. Use "Viewing as" at the top to see the same board as another person, with their role.

**On your own server.** `backend/` is an Express and MongoDB API with sign-up, JWT login and the same role rules. Point the board at it and people log in and share projects.

## Run it

```bash
npm install
npm run dev
npm test
```

To use the server as well:

```bash
cd backend
cp .env.example .env   # fill in the MongoDB address and a JWT secret
npm install
npm run dev            # http://localhost:4000
```

Then put `VITE_API_URL=http://localhost:4000` in a `.env` file at the top of the project and restart `npm run dev`.

## How it's built

| Where | What |
| --- | --- |
| `src/Board.tsx` | The three columns, with dnd-kit for dragging and keyboard moves |
| `src/fly.ts` | Folds a finished card into a plane, using the Web Animations API |
| `src/rules.ts` | Roles, due dates and card order. Tested in `rules.test.ts` |
| `src/store.ts` | One store with two back ends: this browser, or the API. A change shows at once and is taken back if the server refuses it |
| `backend/src` | Routes, role checks and Zod validation |

React, TypeScript, Vite, Tailwind CSS, dnd-kit, Express, MongoDB.

Made by [Akash Lakhwan](https://akash-portfolio-ashy.vercel.app/).
