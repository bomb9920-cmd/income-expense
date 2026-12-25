# Income & Expenses

Personal income and expense tracker, in Lao and English, with a dashboard.

- **Live link:** https://income-expense.bom-accounting.workers.dev
- **Admin login:** username `admin` (stored as `admin@minimart.local`). Any active MiniMart Stock admin can also sign in as admin.
- **Hosting:** Cloudflare Workers static assets, serving `public/`. Deploy with `npx wrangler deploy` in this folder.
- **Data:** Firestore project `minimart-stock-bom` (shared with MiniMart Stock for logins).
  Security rules and indexes live in the MiniMart Stock folder (`firestore.rules`, `firestore.indexes.json`); deploy them with `npm run deploy:rules` there.

## Who sees what

| | Friend | Admin |
|---|---|---|
| Own book (dashboard + entries) | ✓ | ✓ |
| Other people's books, "Everyone" view | | ✓ |
| People page: create friend accounts, turn them off/on | | ✓ |
| MiniMart Stock shop | | ✓ (shop admins only) |

- Friends have a profile in `cashUsers/{uid}` (`email`, `name`, `active`), **not** in `users`, so they get no shop access.
- Every entry in `cashbook` has an `owner` (uid). The rules only let a friend read or write entries whose owner is themselves; their app always queries `where owner == me`.
- Friend logins are created from the People page (a second Firebase app instance, so the admin stays signed in). A forgotten password: turn the account off and create a new one.

## Data model

`cashbook` entry: `type` (`in`/`out`), `date` (YYYY-MM-DD), `cat`, `amount`, `method` (`Cash`/`Bank`), `note`, `owner`, `ownerName`, `by`, `byName`, `t`, `updatedAt`, optional `acct`.
Currencies: optional `cur` (`LAK`/`USD`/`THB`, missing = LAK) and `rate` (LAK per unit on the day it was saved); `amount` is in `cur`. In the app every total uses the LAK value (`amount × rate`). Places in the plan have an optional `cur` too and count in LAK at today's rate from `cashPlans.rates` ({USD, THB}, editable on the Plan page). `acctAmt` is the amount moved in the linked place's currency.
`acct` links the entry to a bank/cash place in the owner's plan: income adds to its `amount`, an expense takes it off. Edit and delete undo the old effect first; the entry and the plan are written in one batch. Older entries have no `acct` and never touch the plan.
`cashPlans/{uid}` (Plan tab, one per person, same visibility as their book): `accounts` [{id, name, kind cash/bank/saving/other, amount}], `budgets` {category: monthly amount}, `goals` [{id, kind?, name, target, saved, deadline YYYY-MM}], `updatedAt`, `updatedBy`. Saved on every field change.
"Usual" income/spending = average of the 3 months before the selected month that have entries. "Suggest a plan" sets each budget to usual spending (rounded up to 10,000 ₭) and adds an emergency-fund goal of 3 months of spending.

Index: `owner` ASC + `date` DESC. The app loads the 12 months ending at the selected month.
