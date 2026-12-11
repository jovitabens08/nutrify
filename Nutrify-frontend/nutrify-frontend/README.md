# Nutrify – frontend

React (`.jsx`) + plain CSS, built with Vite. Talks to your Express/MongoDB backend.

## Run it

```bash
# 1. backend (your existing project)
cd "Nutrify - Copy"
npm install
npm start                 # must listen on port 3000 (see "Backend notes" #1)

# 2. frontend (this folder)
npm install
npm run dev               # http://localhost:5173
```

In development Vite forwards every `/api/...` request to `http://localhost:3000`
(`vite.config.js`), so there are no CORS problems. If your backend uses another
port: `BACKEND_URL=http://localhost:4000 npm run dev`.

For production: `npm run build`, serve the `dist/` folder, and set
`VITE_API_URL=https://your-backend` before building (see `.env.example`).

## Pages

| Route | Who | What |
|---|---|---|
| `/login`, `/register` | guests | Landscape pages. Register signs the person in automatically. |
| `/` | members | Today: calorie ring, macros, last 7 days, what you ate. Goal is editable. |
| `/foods` | members | Search, filter by category / veg-non-veg, open a food, enter an amount, add it. |
| `/journal` | members | Any date: meal table plus the full 13-nutrient breakdown. |
| `/admin/add-food` | admins | Form for every field in `foodSchema`. |

## How it maps to your API

| Frontend call | Backend route |
|---|---|
| login / register | `POST /api/users/login`, `POST /api/users/register` |
| all foods / search | `GET /api/foods/foods`, `GET /api/foods/foods/:name` |
| add a food (admin) | `POST /api/foods/addNewfood` |
| log a meal | `POST /api/tracks//addfoodTrack` (double slash, see #2) |
| a day's meals | `GET /api/tracks/mytrack/:id/:date` |

All of it lives in `src/api/client.js`. The JWT is stored in `localStorage` and sent as
`Authorization: Bearer <token>`. `id`, `role` and `email` are read from the token payload.

**Amounts.** A food's numbers are for one serving (`servingSize` + `servingUnit`, usually 100 g).
`quantity` is the amount eaten in that same unit, so 150 g of a 100 g food = 1.5x every value.
(`src/utils/nutrition.js`)

## Folder map

```
src/
  api/client.js          every request, token handling, error mapping
  context/               AuthContext, ToastContext
  components/Landscape.jsx   the illustration (pure SVG, seeded, no images)
  components/            shells, cards, drawer, charts, form field
  pages/                 Login, Register, Dashboard, Foods, Journal, AddFood
  styles/                tokens.css (colours/fonts) · base.css · auth.css · app.css · landscape.css
```

## Backend notes (things I found while wiring this up)

1. **Port.** `server.js` reads `process.env.PORT` but `.env` defines `port`. That works on
   Windows (case-insensitive) but on Mac/Linux the server starts on a random port.
   Rename it to `PORT=3000`.
2. **`routes/trackRouter.js`** has `router.post("//addfoodTrack", ...)`. It works only with a
   double slash in the URL (I tested this on Express 5). Change it to `"/addfoodTrack"` and set
   `ADD_TRACK_PATH = '/api/tracks/addfoodTrack'` in `src/config.js`.
3. **Register never replies on failure.** If MongoDB rejects the data (duplicate email, bad
   field) the `await` inside the `bcrypt.hash` callback throws, nothing is sent, and Node can
   crash. Wrap it:
   ```js
   const Register = async (req, res) => {
     try {
       req.body.password = await bcrypt.hash(req.body.password, 10);
       await userModel.create(req.body);
       res.status(201).send({ message: "User Created Succesfully" });
     } catch (err) {
       res.status(err.code === 11000 ? 409 : 400).send({ message: err.message });
     }
   };
   ```
   The frontend already shows any `message` you send back.
4. **Anyone can register as admin** because `role` comes from the request body. The register
   page has an "Account type" menu only because the schema requires a role and you need an admin
   to add the first foods. For production, set `VITE_ALLOW_ADMIN_SIGNUP=false` and force
   `role: "user"` in the controller.
5. **Password hashes leak.** `myTrackDate` does `.populate('userId')`, which sends the user's
   hashed password to the browser. Use `.populate('userId', 'name age height weight')`.
6. **Track dates.** `trackSchema` sets `date` with a default computed once when the server
   starts, in the server's locale format, while the date lookup uses `d/m/yyyy`. The frontend
   always sends `date` explicitly in `d/m/yyyy`, so entries stay consistent.
7. **Not in the UI:** `/users` (admin list) exists only in the old `index.js`, not in the
   routers, and there is no route to delete a logged meal. Add those routes and I can add the pages.
8. Social buttons (X, Apple, Google) are visual only: there is no OAuth on the backend.
9. Your `.env` was inside the zip. If it has real MongoDB credentials, rotate them and keep
   `.env` out of anything you share.
