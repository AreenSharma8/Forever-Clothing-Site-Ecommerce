# Deployment Guide (Vercel)

The site is three separate Vercel projects from this one repo:

| Vercel project | Root directory | What it is |
|---|---|---|
| Backend | `Backend` | Express API + MongoDB |
| Frontend | `Frontend` | The shop (React + Vite) |
| Admin | `admin` | The admin panel (React + Vite) |

If a project is connected to this GitHub repo (**Settings → Git**), every push to `main` redeploys it automatically.

---

## 1. Backend environment variables

| Variable | What to put | Where to get it |
|---|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string (see notes below) | Atlas → your cluster → **Connect → Drivers** |
| `JWT_SECRET` | Long random string (32+ characters) | Any password generator |
| `ADMIN_EMAIL` | Email used to sign in to the admin panel | You choose |
| `ADMIN_PASSWORD` | Admin panel password | You choose (make it strong) |
| `CLOUDINARY_NAME` | Cloud name | Cloudinary dashboard → **Product Environment** |
| `CLOUDINARY_API_KEY` | API key | Same page |
| `CLOUDINARY_SECRET_KEY` | API secret | Same page |
| `STRIPE_SECRET_KEY` | `sk_test_…` (testing) or `sk_live_…` (real payments) | Stripe → **Developers → API keys** |
| `RAZORPAY_KEY_ID` | `rzp_test_…` or `rzp_live_…` | Razorpay → **Account & Settings → API Keys** |
| `RAZORPAY_SECRET_KEY` | Secret paired with the key ID | Same page (shown only once when generated) |

Do **not** set `PORT` — Vercel provides it.

### `MONGODB_URI` notes

1. **Paste the string exactly as Atlas gives it** (e.g. `mongodb+srv://USER:PASSWORD@cluster1.abcde.mongodb.net/?retryWrites=true&w=majority`). The app always uses the `e-commerce` database.
2. **Replace `<db_password>`** with the database user's real password. If it contains special characters (`@ : / ? # [ ] %`), either change it to letters and numbers or URL-encode them (e.g. `@` → `%40`).
3. **Allow Vercel to connect:** Atlas → **Network Access** → add `0.0.0.0/0`. Vercel has no fixed IP.
4. A local address like `mongodb://127.0.0.1:27017` only works on your own computer, never on Vercel.
5. After changing it on Vercel, **Redeploy** the backend.

---

## 2. Frontend environment variables

| Variable | What to put |
|---|---|
| `VITE_BACKEND_URL` | Deployed backend address, e.g. `https://your-backend.vercel.app` — **no slash at the end** |
| `VITE_RAZORPAY_KEY_ID` | Same value as the backend's `RAZORPAY_KEY_ID` (public, safe in the browser) |

## 3. Admin environment variables

| Variable | What to put |
|---|---|
| `VITE_BACKEND_URL` | Same backend address as above |

> `VITE_` variables are baked into the site when it's built. After changing one, click **Redeploy**.

---

## 4. Deployment order

1. **Database** — create the Atlas cluster, copy the connection string (trimmed as above), allow `0.0.0.0/0`.
2. **Seed products** — temporarily put the new `MONGODB_URI` in your local `Backend/.env`, then run:
   ```bash
   cd Backend
   node scripts/seedProducts.js
   ```
   This uploads the product photos to Cloudinary and adds the 52 demo products with ratings, prices and colours. Switch `.env` back afterwards.

   Other seed options:
   ```bash
   node scripts/seedProducts.js --force    # wipe products and re-seed
   node scripts/seedProducts.js --ratings  # add ratings / M.R.P. to products missing them
   node scripts/seedProducts.js --prices   # reset demo products to the realistic prices
   node scripts/seedProducts.js --colors   # set colour options from the photo colours
   ```
3. **Backend** — set its variables, deploy, copy its live address.
4. **Frontend & Admin** — set `VITE_BACKEND_URL` in both, then **Redeploy**.
5. **Check the backend** — open `https://your-backend.vercel.app/api/health`. It shows `"ok": true` and `"database": "connected"` when everything is set up. It lists each setting as `true`/`false` (set or missing) — never the values.
6. **Test** — open the shop, create an account, place a Cash on Delivery order, check it shows in the admin panel.

---

## 5. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Operation products.find() buffering timed out after 10000ms` | Backend can't reach MongoDB | Check `MONGODB_URI` (new cluster, correct password), Atlas **Network Access** allows `0.0.0.0/0`, then Redeploy |
| `/api/health` shows `"database": "disconnected"` | Same as above | Same as above. The backend's **Logs** tab on Vercel shows the exact error (`Could not connect to MongoDB: …`) |
| `/api/health` shows a setting as `false` | That environment variable is missing on the backend project | Add it under **Settings → Environment Variables**, then Redeploy |
| Sign up / login says "Cannot reach the server" | Shop's `VITE_BACKEND_URL` is wrong or missing | Set it to the backend address (no trailing `/`) and Redeploy the shop |
| `bad auth : authentication failed` in logs | Wrong database username or password | Atlas → **Database Access** → reset the user's password, update `MONGODB_URI` |

---

## 6. Things set in code (not on Vercel)

| What | File |
|---|---|
| Store email, phone, location, support hours | `Frontend/src/assets/store.js` |
| Delivery fee (₹79) and free-delivery threshold (₹1,500) | `Frontend/src/assets/shipping.js` **and** `Backend/config/shipping.js` — keep both the same |
| Offers in the top announcement bar (incl. Cyber Monday dates) | `Frontend/src/components/AnnouncementBar.jsx` |
| Hero slides | `Frontend/src/components/Hero.jsx` |

## 7. Payments

- Use **test** keys (`sk_test_`, `rzp_test_`) until you're ready to take real money.
- Stripe and Razorpay should both be test keys, or both live keys.
- Never commit `.env` files — they're already ignored by git.
