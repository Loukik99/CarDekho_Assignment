# Car Advisor

Link : CLIENT_ORIGIN=https://car-dekho-assignment-alpha.vercel.app

AI-assisted Car Advisor web app. React (Vite) frontend, Node.js/Express backend, MongoDB Atlas + Mongoose.

## Folder structure

```
car-advisor/
├── server/                        Express API
│   ├── config/db.js               Mongoose connection
│   ├── models/Car.js              Car schema
│   ├── controllers/               Route handlers (thin — delegate to services)
│   ├── routes/                    Route → controller mapping
│   ├── services/
│   │   ├── recommendationEngine.js   Pure scoring engine (filter + weight + rank), shared by recommend & compare
│   │   └── carQueryService.js        Search/filter/sort query building for GET /api/cars
│   ├── middleware/errorHandler.js 404 + centralized error handler
│   ├── seed/seed.js               Seeds ~29 realistic Indian-market cars
│   └── index.js                   App entrypoint
└── client/                        React (Vite) frontend
    └── src/
        ├── pages/                 CarsListPage, RecommendPage, ComparePage
        ├── components/            Navbar, CarTable, RecommendForm, ScoreBreakdown
        ├── api.js                 Axios client + centralized error normalization
        └── App.jsx                Routing
```

## API

- `GET /api/cars` — query params: `search`, `segment`, `fuelType`, `maxPrice`, `minSeats`, `minSafetyRating`, `sortBy`, `order`
- `POST /api/recommend` — body: `{ budget, segment, fuelType, mustHaves, limit }`. `mustHaves` values: `"7-seater"`, `"high-safety"`, `"high-mileage"`
- `POST /api/compare` — body: `{ carIds: [id1, id2, ...], mustHaves }`

## Local setup

### Backend
```bash
cd server
cp .env.example .env      # fill in your MongoDB Atlas URI
npm install
npm run seed               # populates the database
npm run dev                 # http://localhost:5000
```

### Frontend
```bash
cd client
cp .env.example .env      # defaults to localhost:5000/api
npm install
npm run dev                 # http://localhost:5173
```

## Deployment

- Backend → Railway (root directory: `server`, env vars: `MONGODB_URI`, `CLIENT_ORIGIN`)
- Frontend → Vercel (root directory: `client`, env var: `VITE_API_BASE_URL` pointing at the Railway URL + `/api`)

After both are deployed, set `CLIENT_ORIGIN` on Railway to the live Vercel URL so CORS allows requests through.

## Known tradeoffs (documented, not oversights)

- Recommend engine pulls the full car collection into memory and filters/scores in JS — fine at this dataset size (~29 cars), would need DB-side filtering + pagination at scale.
- `mustHaves` vocabulary (`7-seater`, `high-safety`, `high-mileage`) is config-driven, not hardcoded to any car — extending it requires no changes to scoring logic, only the config in `recommendationEngine.js`.
- `VALID_SEGMENTS`/`VALID_FUEL_TYPES` are currently duplicated between `models/Car.js` and `services/recommendationEngine.js` — a shared constants module would remove this, not done yet.
- Error responses currently include raw `err.message` for easier debugging; a hardened production build would gate this behind `NODE_ENV`.
