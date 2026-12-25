// Income & Expenses — personal cashbooks. Firebase Auth + Firestore (SDK from Google's CDN, no build step).
// Data lives in /cashbook of the minimart-stock-bom Firebase project. Each entry has an `owner`.
//  * Admins (shop admins in /users) see every book and create friend accounts (/cashUsers).
//  * Friends see and change only their own entries. firestore.rules enforces this on Google's servers.
import { initializeApp, deleteApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, getDoc, setDoc, updateDoc, onSnapshot, query, where, orderBy, writeBatch,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

/* ---------- Text ---------- */
const TXT = {
en: {
  app_name: 'Income & Expenses', login_title: 'Sign in', username: 'Username', password: 'Password', sign_in: 'Sign in', signing_in: 'Signing in…', logout: 'Log out',
  fill_all: 'Fill in every field.', bad_login: 'Wrong username or password.', network: 'No internet connection. Check it and try again.',
  too_many: 'Too many wrong tries. Wait 15 minutes and try again.', save_failed: 'Could not save. Check the connection and try again.',
  loading_title: 'Income & Expenses', loading_body: 'Loading…', noaccess_title: 'No access', noaccess_body: 'This account has no access, or it has been turned off. Ask the admin.',
  offline_title: 'Cannot reach your data', offline_body: 'Check the internet connection, then reload the page.',
  live: 'Live', offline: 'Offline · saved data', kip: 'Kip', month: 'Month', year_view: 'Year {y}', inc: 'Income', exp: 'Expense',
  total_in: 'Total income', total_out: 'Total expenses', net: 'Net (income − expenses)', profit: 'Profit', loss: 'Loss', entries: 'entries',
  add: 'Add entry', edit_entry: 'Edit entry', date: 'Date', category: 'Category', amount: 'Amount (₭)', method: 'Paid by', note: 'Note',
  m_Cash: 'Cash', m_Bank: 'Bank transfer', save: 'Save entry', save_changes: 'Save changes', cancel: 'Cancel', saved: 'Entry saved', deleted: 'Entry deleted',
  edit: 'Edit', del: 'Delete', confirm_del: 'Click again to delete', type: 'Type', by: 'By',
  by_cat_in: 'Income by category', by_cat_out: 'Expenses by category', none: 'No entries this month yet.', list: 'Entries',
  all_types: 'Income and expenses', search: 'Search category or note', csv: 'Download CSV', bad_amount: 'Enter an amount above 0.',
  year_total: 'Year total', pick_month: 'Click a month to open it.',
  c_sales: 'Sales', c_salary_in: 'Salary', c_business: 'Business income', c_gift: 'Gifts & support', c_other_in: 'Other income',
  c_food: 'Food & drinks', c_stock: 'Stock purchase', c_rent: 'Rent', c_power: 'Electricity & water', c_net: 'Internet & phone',
  c_transport: 'Transport & fuel', c_salary: 'Staff salaries', c_repair: 'Repairs', c_health: 'Health', c_edu: 'Education',
  c_family: 'Family', c_tax: 'Tax & fees', c_loan: 'Loan repayment', c_other_out: 'Other expense',
  tab_dash: 'Dashboard', tab_entries: 'Entries', last12: 'Last 12 months', total_12: '12-month total',
  net_month: 'Net this month', vs_last: 'vs last month', vs_same: 'vs same days last month', savings_rate: 'Kept', of_income: 'of income kept',
  day_of: 'Day {d} of {n}', month_done: 'Full month', avg_day: 'Average spend per day', top_cat: 'Biggest expense category',
  of_exp: '{p}% of expenses', chart_12: 'Income vs expenses', chart_balance: 'Running balance this month', chart_cats: 'Where the money went',
  chart_cal: 'Daily spending', biggest: 'Biggest expenses', recent: 'Latest entries', no_data: 'No data yet',
  less: 'Less', more: 'More', no_prev: 'No data last month', same: 'Same as last month', spent: 'Spent', earned: 'Earned',
  balance: 'Balance', see_all: 'See all entries', add_first: 'Add your first entry', tab_people: 'People', book: 'Book', my_book: 'My book', everyone: 'Everyone', whose: 'Whose', people_title: 'Friend accounts', add_person: 'Create an account for a friend', name: 'Name', create_acct: 'Create account', people_note: 'Your friend signs in at this same link with this username and password. They only see their own entries. You can see everyone\'s. If they forget the password, turn off the account and create a new one.', status: 'Status', active: 'Active', inactive: 'Turned off', deactivate: 'Turn off', reactivate: 'Turn on', view_book: 'View their book', taken: 'That username is already used.', bad_user: 'Use letters, numbers, dots or dashes for the username.', pw_short: 'Use at least 6 characters.', acct_created: 'Account created for {n}', no_people: 'No friend accounts yet.', role_admin: 'Admin', role_member: 'Member', entries_n: 'Entries', saved_ok: 'Saved', spendable: 'Spendable money', spendable_sub: 'bank + cash', owed_sub: '+{x} owed to you',
  assets_title: 'My assets', assets_note: 'Everything that is yours: money in the bank, cash, and money people owe you.',
  g_bank: 'In bank', g_cash: 'Cash', g_debtor: 'Debtors', n_bank: '{n} accounts', n_cash: '{n} places', n_debtor: '{n} people owe you',
  add_bank: 'Add bank account', add_cash: 'Add cash', no_bank: 'No bank accounts yet.', no_cash: 'No cash yet.', no_debtor: 'Nobody owes you money.',
  lend: 'Lend money', lend_hint: 'When you lend, the money moves out of the bank or cash place you choose, so it is not counted twice.',
  who: 'Who borrowed', lent_amt: 'Amount lent (₭)', from_acct: 'Taken from', to_acct: 'Put the money into', not_tracked: 'Don\'t change my bank or cash',
  lent_on: 'Lent on', due: 'Pay back by', save_loan: 'Save loan', still_owes: 'Still owes', paid_back: 'Paid back', record_pay: 'Record repayment',
  pay_amt: 'Amount paid back (₭)', ok: 'OK', overdue: 'Overdue {d} days', overdue_short: 'overdue', due_in: 'Due in {d} days', due_today: 'Due today',
  due_on: 'Due {d}', no_due: 'No due date', not_enough: 'Not enough money in that place.', loan_saved: 'Loan saved', pay_saved: 'Repayment saved',
  lent_col: 'Lent', repaid_col: 'Paid back',
  i_debt: '{n} people owe you {x} in total. It is your asset, but you cannot spend it until it is paid back.',
  i_overdue: 'Overdue loans: {names}. Remind them to pay back.',
  daily_title: 'Daily money calculator', daily_sub: 'How much can I spend each day, and how much will I keep?',
  d_money: 'Money I have (₭)', d_use_mine: 'Use my spendable money', d_until: 'It must last until', d_days: '{n} days', d_eom: 'End of month',
  d_income: 'Money still coming in before then (₭)', d_bills: 'Bills I must pay before then (₭)', d_keep: 'I want to keep at the end (₭)',
  d_can_spend: 'You can spend up to', d_day: 'day', d_max_sub: 'for {n} days, and still keep {k} at the end',
  d_not_enough: 'Not enough: you need {x} more to keep {k}.', d_if_spend: 'If I spend per day', d_you_keep: 'At the end I will keep',
  d_ok: 'You reach your target, with {x} extra.', d_below: 'Below your target by {x}.', d_runout: 'Your money runs out on {d} (after {n} days).',
  d_usual: 'You usually spend {u} a day.', d_set_max: 'Use the max', d_balance: 'Money left', d_target: 'Keep',
  d_today: 'Today', d_left_today: 'You can still use today', d_used_today: 'Used today', d_limit: 'Daily amount',
  d_over_today: 'You spent {x} more than the daily amount today. Tomorrow\'s amount will be lower.',
  d_spent_since: 'Since {d}: −{x} spent, +{y} received (from your entries)', d_open_plan: 'Open plan',
  d_linked: 'Linked: this is your bank + cash, and it changes by itself when you add income or expenses.',
  acct: 'Bank or cash', acct_none: 'Not linked (do not change my money)', acct_hint: 'Add your bank and cash in',
  acct_added: 'Saved: +{x} added to {p}', acct_taken: 'Saved: −{x} taken from {p}',
  mini_btn: 'Mini window', m_updated: 'Updated {t}',
  hi_m: 'Good morning', hi_a: 'Good afternoon', hi_e: 'Good evening', kept_pct: 'You kept {p}% of your income', spent_more: 'You spent {x} more than you earned',
  yday: 'Yesterday', spark_label: 'Money left over this month', dt_used: 'used', login_tag: 'Your money, clear and simple. Every kip, dollar and baht in one place.',
  currency: 'Currency', rates: 'Exchange rates', rates_note: 'Used to add up money in $ and ฿ as ₭. Each entry keeps the rate of the day it was saved.',
  acct_debt: '🧾 Not paid yet (customer owes me)', cust: 'Customer name', due_opt: 'Pay by (optional)', need_who: 'Enter the customer name.',
  owes_me: '{n} (owes me)', acct_debt_saved: 'Saved: {p} owes you {x}. When they pay, use Record repayment in Plan.', acct_debt_more: 'Saved: {p} now owes you {x} more',
  nc_title: '{n} entries are not counted in your bank and cash yet',
  nc_sub: 'Income +{i}, expenses −{o}. Count them only if the amounts in My assets do not include them yet.',
  nc_how: 'Cash entries go to {c}, bank entries go to {b}.', nc_btn: 'Count them', nc_confirm: 'Click again to count', nc_hide: 'Hide',
  nc_done: 'Counted {n} entries in your bank and cash', nc_badge: 'Not counted', nc_tip: 'This entry does not change your bank or cash. Click to choose where it goes.',
  tab_plan: 'Plan', plan_title: 'Money & plan', plan_pick: 'Choose one person\'s book to see their plan.',
  money_now: 'Money I have now', places: '{n} places', in_goals: 'Set aside for goals', in_goals_sub: 'part of the money you have',
  still_spend: 'Still to spend this month', still_spend_sub: 'left in this month\'s budget', after_plan: 'Free after the plan',
  enough: 'Enough', short_by: 'Short by {x}',
  where_money: 'Where my money is', place: 'Place', kind: 'Type', k_cash: 'Cash', k_bank: 'Bank account', k_saving: 'Savings', k_other: 'Other',
  add_place: 'Add a place', new_place: 'New place', total: 'Total', updated: 'Updated {d}', share: 'Share',
  budget_title: 'Monthly budget vs spent', budget: 'Budget', spent_col: 'Spent', left: 'Left', over_by: '{x} over',
  b_ok: 'On track', b_near: 'Near limit', b_over: 'Over budget', b_none: 'No budget',
  suggest: 'Suggest a plan for me', suggest_again: 'Click again to replace your budget', suggested: 'Plan suggested from your spending',
  add_budget: 'Add a budget line…', pace: 'Today', budget_vs_income: 'Your budget is {p}% of your usual income ({i} a month).',
  goals_title: 'Savings goals', goal_name: 'Goal', target: 'Target (₭)', saved_amt: 'Saved so far (₭)', deadline: 'By (month)',
  need_month: 'Save {x} a month', add_goal: 'Add a goal', new_goal: 'New goal', reached: 'Reached', emergency: 'Emergency fund',
  insights: 'What your plan says', usual_in: 'Usual income', usual_out: 'Usual spending', usual_keep: 'Usually kept', per_month: 'a month (average of the last 3 months)',
  i_short: 'Your money now ({n}) is not enough for your goals and the rest of this month\'s budget. You are short by {x}.',
  i_ok: 'Your money now ({n}) covers your goals and the rest of this month\'s budget, with {x} left over.',
  i_cap_ok: 'You usually keep {c} a month. Your goals need {g} a month, so you are on track.',
  i_cap_bad: 'You usually keep {c} a month, but your goals need {g} a month. Save {x} more each month, or move a goal\'s date later.',
  i_over: '{c} is over budget by {x}.', i_emerg: 'Tip: keep an emergency fund of about 3 months of spending ({x}).',
  i_rule: 'A common rule: save at least 20% of income. For you that is about {x} a month.',
  i_nohist: 'Add a few weeks of entries so the plan can learn your usual income and spending.',
  no_places: 'Add where your money is: cash, bank accounts, savings.', no_budget: 'No budget yet. Press "Suggest a plan for me", or add a line.',
  no_goals: 'No goals yet.', remove: 'Remove',
  net_short: 'Net', other: 'Other', income_minus: '{i} income − {o} expenses',
},
lo: {
  app_name: 'ລາຍຮັບ-ລາຍຈ່າຍ', login_title: 'ເຂົ້າສູ່ລະບົບ', username: 'ຊື່ຜູ້ໃຊ້', password: 'ລະຫັດຜ່ານ', sign_in: 'ເຂົ້າສູ່ລະບົບ', signing_in: 'ກຳລັງເຂົ້າ…', logout: 'ອອກຈາກລະບົບ',
  fill_all: 'ກະລຸນາໃສ່ຂໍ້ມູນໃຫ້ຄົບ.', bad_login: 'ຊື່ຜູ້ໃຊ້ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກ.', network: 'ບໍ່ມີອິນເຕີເນັດ. ກວດເບິ່ງແລ້ວລອງໃໝ່.',
  too_many: 'ໃສ່ຜິດຫຼາຍເທື່ອເກີນໄປ. ລໍຖ້າ 15 ນາທີ ແລ້ວລອງໃໝ່.', save_failed: 'ບັນທຶກບໍ່ໄດ້. ກວດອິນເຕີເນັດແລ້ວລອງໃໝ່.',
  loading_title: 'ລາຍຮັບ-ລາຍຈ່າຍ', loading_body: 'ກຳລັງໂຫຼດ…', noaccess_title: 'ບໍ່ມີສິດເຂົ້າ', noaccess_body: 'ບັນຊີນີ້ບໍ່ມີສິດເຂົ້າ ຫຼື ຖືກປິດແລ້ວ. ກະລຸນາຖາມຜູ້ດູແລ.',
  offline_title: 'ເຊື່ອມຕໍ່ຂໍ້ມູນບໍ່ໄດ້', offline_body: 'ກວດອິນເຕີເນັດ ແລ້ວໂຫຼດໜ້າໃໝ່.',
  live: 'ອອນລາຍ', offline: 'ອອບລາຍ · ຂໍ້ມູນທີ່ບັນທຶກໄວ້', kip: 'ກີບ', month: 'ເດືອນ', year_view: 'ປີ {y}', inc: 'ລາຍຮັບ', exp: 'ລາຍຈ່າຍ',
  total_in: 'ລາຍຮັບທັງໝົດ', total_out: 'ລາຍຈ່າຍທັງໝົດ', net: 'ຍອດສຸດທິ (ລາຍຮັບ − ລາຍຈ່າຍ)', profit: 'ກຳໄລ', loss: 'ຂາດທຶນ', entries: 'ລາຍການ',
  add: 'ເພີ່ມລາຍການ', edit_entry: 'ແກ້ໄຂລາຍການ', date: 'ວັນທີ', category: 'ໝວດ', amount: 'ຈຳນວນເງິນ (₭)', method: 'ຈ່າຍໂດຍ', note: 'ໝາຍເຫດ',
  m_Cash: 'ເງິນສົດ', m_Bank: 'ໂອນຜ່ານທະນາຄານ', save: 'ບັນທຶກລາຍການ', save_changes: 'ບັນທຶກການແກ້ໄຂ', cancel: 'ຍົກເລີກ', saved: 'ບັນທຶກແລ້ວ', deleted: 'ລຶບລາຍການແລ້ວ',
  edit: 'ແກ້ໄຂ', del: 'ລຶບ', confirm_del: 'ກົດອີກເທື່ອເພື່ອລຶບ', type: 'ປະເພດ', by: 'ໂດຍ',
  by_cat_in: 'ລາຍຮັບຕາມໝວດ', by_cat_out: 'ລາຍຈ່າຍຕາມໝວດ', none: 'ຍັງບໍ່ມີລາຍການໃນເດືອນນີ້.', list: 'ລາຍການທັງໝົດ',
  all_types: 'ລາຍຮັບ ແລະ ລາຍຈ່າຍ', search: 'ຄົ້ນຫາໝວດ ຫຼື ໝາຍເຫດ', csv: 'ດາວໂຫຼດ CSV', bad_amount: 'ໃສ່ຈຳນວນເງິນຫຼາຍກວ່າ 0.',
  year_total: 'ລວມທັງປີ', pick_month: 'ກົດເດືອນເພື່ອເປີດເບິ່ງ.',
  c_sales: 'ຍອດຂາຍ', c_salary_in: 'ເງິນເດືອນ', c_business: 'ລາຍຮັບທຸລະກິດ', c_gift: 'ເງິນຊ່ວຍເຫຼືອ', c_other_in: 'ລາຍຮັບອື່ນໆ',
  c_food: 'ອາຫານ ແລະ ເຄື່ອງດື່ມ', c_stock: 'ຊື້ສິນຄ້າ', c_rent: 'ຄ່າເຊົ່າ', c_power: 'ຄ່າໄຟ ແລະ ນ້ຳ', c_net: 'ຄ່າອິນເຕີເນັດ ແລະ ໂທລະສັບ',
  c_transport: 'ຄ່າເດີນທາງ ແລະ ນ້ຳມັນ', c_salary: 'ເງິນເດືອນພະນັກງານ', c_repair: 'ຄ່າສ້ອມແປງ', c_health: 'ສຸຂະພາບ', c_edu: 'ການສຶກສາ',
  c_family: 'ຄອບຄົວ', c_tax: 'ພາສີ ແລະ ຄ່າທຳນຽມ', c_loan: 'ຈ່າຍໜີ້', c_other_out: 'ລາຍຈ່າຍອື່ນໆ',
  tab_dash: 'ພາບລວມ', tab_entries: 'ລາຍການ', last12: '12 ເດືອນຫຼ້າສຸດ', total_12: 'ລວມ 12 ເດືອນ',
  net_month: 'ຍອດສຸດທິເດືອນນີ້', vs_last: 'ທຽບກັບເດືອນກ່ອນ', vs_same: 'ທຽບກັບຊ່ວງດຽວກັນເດືອນກ່ອນ', savings_rate: 'ເກັບໄວ້ໄດ້', of_income: 'ຂອງລາຍຮັບທີ່ເກັບໄວ້ໄດ້',
  day_of: 'ມື້ທີ {d} ຈາກ {n}', month_done: 'ຄົບເດືອນ', avg_day: 'ລາຍຈ່າຍສະເລ່ຍຕໍ່ມື້', top_cat: 'ໝວດລາຍຈ່າຍຫຼາຍສຸດ',
  of_exp: '{p}% ຂອງລາຍຈ່າຍ', chart_12: 'ລາຍຮັບ ທຽບກັບ ລາຍຈ່າຍ', chart_balance: 'ຍອດເງິນສະສົມເດືອນນີ້', chart_cats: 'ເງິນໄປໃສແດ່',
  chart_cal: 'ລາຍຈ່າຍແຕ່ລະມື້', biggest: 'ລາຍຈ່າຍໃຫຍ່ສຸດ', recent: 'ລາຍການຫຼ້າສຸດ', no_data: 'ຍັງບໍ່ມີຂໍ້ມູນ',
  less: 'ໜ້ອຍ', more: 'ຫຼາຍ', no_prev: 'ເດືອນກ່ອນບໍ່ມີຂໍ້ມູນ', same: 'ເທົ່າກັບເດືອນກ່ອນ', spent: 'ຈ່າຍ', earned: 'ຮັບ',
  balance: 'ຍອດເງິນ', see_all: 'ເບິ່ງລາຍການທັງໝົດ', add_first: 'ເພີ່ມລາຍການທຳອິດ', tab_people: 'ສະມາຊິກ', book: 'ບັນຊີ', my_book: 'ບັນຊີຂອງຂ້ອຍ', everyone: 'ທຸກຄົນ', whose: 'ຂອງໃຜ', people_title: 'ບັນຊີໝູ່', add_person: 'ສ້າງບັນຊີໃຫ້ໝູ່', name: 'ຊື່', create_acct: 'ສ້າງບັນຊີ', people_note: 'ໝູ່ຂອງທ່ານເຂົ້າສູ່ລະບົບຢູ່ລິ້ງດຽວກັນນີ້ ດ້ວຍຊື່ຜູ້ໃຊ້ ແລະ ລະຫັດຜ່ານນີ້. ເຂົາເຈົ້າເຫັນສະເພາະລາຍການຂອງຕົນເອງ. ທ່ານເຫັນຂອງທຸກຄົນ. ຖ້າລືມລະຫັດຜ່ານ, ໃຫ້ປິດບັນຊີເກົ່າ ແລ້ວສ້າງບັນຊີໃໝ່.', status: 'ສະຖານະ', active: 'ໃຊ້ງານ', inactive: 'ປິດແລ້ວ', deactivate: 'ປິດ', reactivate: 'ເປີດຄືນ', view_book: 'ເບິ່ງບັນຊີ', taken: 'ຊື່ຜູ້ໃຊ້ນີ້ມີຄົນໃຊ້ແລ້ວ.', bad_user: 'ໃຊ້ຕົວອັກສອນ, ຕົວເລກ, ຈຸດ ຫຼື ຂີດ ສຳລັບຊື່ຜູ້ໃຊ້.', pw_short: 'ໃຊ້ຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ.', acct_created: 'ສ້າງບັນຊີໃຫ້ {n} ແລ້ວ', no_people: 'ຍັງບໍ່ມີບັນຊີໝູ່.', role_admin: 'ຜູ້ດູແລ', role_member: 'ສະມາຊິກ', entries_n: 'ລາຍການ', saved_ok: 'ບັນທຶກແລ້ວ', viewing: 'ກຳລັງເບິ່ງບັນຊີຂອງ {n}', spendable: 'ເງິນທີ່ໃຊ້ໄດ້', spendable_sub: 'ທະນາຄານ + ເງິນສົດ', owed_sub: '+{x} ທີ່ຄົນຕິດໜີ້',
  assets_title: 'ຊັບສິນຂອງຂ້ອຍ', assets_note: 'ທຸກຢ່າງທີ່ເປັນຂອງທ່ານ: ເງິນໃນທະນາຄານ, ເງິນສົດ ແລະ ເງິນທີ່ຄົນອື່ນຕິດໜີ້ທ່ານ.',
  g_bank: 'ໃນທະນາຄານ', g_cash: 'ເງິນສົດ', g_debtor: 'ລູກໜີ້', n_bank: '{n} ບັນຊີ', n_cash: '{n} ບ່ອນ', n_debtor: '{n} ຄົນຕິດໜີ້',
  add_bank: 'ເພີ່ມບັນຊີທະນາຄານ', add_cash: 'ເພີ່ມເງິນສົດ', no_bank: 'ຍັງບໍ່ມີບັນຊີທະນາຄານ.', no_cash: 'ຍັງບໍ່ມີເງິນສົດ.', no_debtor: 'ບໍ່ມີໃຜຕິດໜີ້ທ່ານ.',
  lend: 'ໃຫ້ຢືມເງິນ', lend_hint: 'ເມື່ອໃຫ້ຢືມ, ເງິນຈະຖືກຫັກອອກຈາກບ່ອນທີ່ທ່ານເລືອກ (ທະນາຄານ ຫຼື ເງິນສົດ) ເພື່ອບໍ່ໃຫ້ນັບຊ້ຳ.',
  who: 'ຜູ້ຢືມ', lent_amt: 'ຈຳນວນທີ່ໃຫ້ຢືມ (₭)', from_acct: 'ເອົາເງິນຈາກ', to_acct: 'ເອົາເງິນເຂົ້າ', not_tracked: 'ບໍ່ຕ້ອງປ່ຽນເງິນໃນທະນາຄານ ຫຼື ເງິນສົດ',
  lent_on: 'ວັນທີໃຫ້ຢືມ', due: 'ກຳນົດສົ່ງຄືນ', save_loan: 'ບັນທຶກການໃຫ້ຢືມ', still_owes: 'ຍັງຕິດໜີ້', paid_back: 'ສົ່ງຄືນໝົດແລ້ວ', record_pay: 'ບັນທຶກການສົ່ງຄືນ',
  pay_amt: 'ຈຳນວນທີ່ສົ່ງຄືນ (₭)', ok: 'ຕົກລົງ', overdue: 'ກາຍກຳນົດ {d} ມື້', overdue_short: 'ກາຍກຳນົດ', due_in: 'ອີກ {d} ມື້ຮອດກຳນົດ', due_today: 'ຮອດກຳນົດມື້ນີ້',
  due_on: 'ກຳນົດ {d}', no_due: 'ບໍ່ມີກຳນົດ', not_enough: 'ເງິນໃນບ່ອນນັ້ນບໍ່ພໍ.', loan_saved: 'ບັນທຶກການໃຫ້ຢືມແລ້ວ', pay_saved: 'ບັນທຶກການສົ່ງຄືນແລ້ວ',
  lent_col: 'ໃຫ້ຢືມ', repaid_col: 'ສົ່ງຄືນແລ້ວ',
  i_debt: '{n} ຄົນຕິດໜີ້ທ່ານລວມ {x}. ນີ້ແມ່ນຊັບສິນຂອງທ່ານ, ແຕ່ໃຊ້ບໍ່ໄດ້ຈົນກວ່າຈະສົ່ງຄືນ.',
  i_overdue: 'ໜີ້ທີ່ກາຍກຳນົດ: {names}. ໃຫ້ທວງຄືນ.',
  daily_title: 'ຄິດໄລ່ເງິນໃຊ້ຕໍ່ມື້', daily_sub: 'ໃຊ້ໄດ້ມື້ລະເທົ່າໃດ ແລະ ຈະເຫຼືອເກັບເທົ່າໃດ?',
  d_money: 'ເງິນທີ່ມີ (₭)', d_use_mine: 'ໃຊ້ເງິນທີ່ໃຊ້ໄດ້ຂອງຂ້ອຍ', d_until: 'ຕ້ອງໃຊ້ໄປຮອດ', d_days: '{n} ມື້', d_eom: 'ທ້າຍເດືອນ',
  d_income: 'ເງິນທີ່ຈະເຂົ້າມາກ່ອນຮອດມື້ນັ້ນ (₭)', d_bills: 'ຄ່າໃຊ້ຈ່າຍທີ່ຕ້ອງຈ່າຍກ່ອນມື້ນັ້ນ (₭)', d_keep: 'ຢາກເຫຼືອເກັບໄວ້ຕອນທ້າຍ (₭)',
  d_can_spend: 'ທ່ານໃຊ້ໄດ້ສູງສຸດ', d_day: 'ມື້', d_max_sub: 'ເປັນເວລາ {n} ມື້, ແລະ ຍັງເຫຼືອເກັບ {k}',
  d_not_enough: 'ບໍ່ພໍ: ຕ້ອງການອີກ {x} ເພື່ອເຫຼືອເກັບ {k}.', d_if_spend: 'ຖ້າຂ້ອຍໃຊ້ມື້ລະ', d_you_keep: 'ຕອນທ້າຍຂ້ອຍຈະເຫຼືອ',
  d_ok: 'ຮອດເປົ້າໝາຍ, ເຫຼືອເກີນ {x}.', d_below: 'ຕ່ຳກວ່າເປົ້າໝາຍ {x}.', d_runout: 'ເງິນຈະໝົດໃນວັນທີ {d} (ຫຼັງຈາກ {n} ມື້).',
  d_usual: 'ປົກກະຕິທ່ານໃຊ້ມື້ລະ {u}.', d_set_max: 'ໃຊ້ສູງສຸດ', d_balance: 'ເງິນທີ່ເຫຼືອ', d_target: 'ເກັບ',
  d_today: 'ມື້ນີ້', d_left_today: 'ມື້ນີ້ຍັງໃຊ້ໄດ້ອີກ', d_used_today: 'ໃຊ້ໄປແລ້ວມື້ນີ້', d_limit: 'ໃຊ້ໄດ້ມື້ລະ',
  d_over_today: 'ມື້ນີ້ໃຊ້ເກີນ {x}. ມື້ອື່ນຈະໃຊ້ໄດ້ໜ້ອຍລົງ.',
  d_spent_since: 'ຕັ້ງແຕ່ {d}: ໃຊ້ໄປ −{x}, ໄດ້ຮັບ +{y} (ຈາກລາຍການ)', d_open_plan: 'ເບິ່ງແຜນ',
  d_linked: 'ເຊື່ອມແລ້ວ: ນີ້ແມ່ນເງິນໃນທະນາຄານ + ເງິນສົດ, ມັນຈະປ່ຽນເອງເມື່ອທ່ານໃສ່ລາຍຮັບ ຫຼື ລາຍຈ່າຍ.',
  acct: 'ທະນາຄານ ຫຼື ເງິນສົດ', acct_none: 'ບໍ່ເຊື່ອມ (ບໍ່ປ່ຽນເງິນຂອງຂ້ອຍ)', acct_hint: 'ເພີ່ມທະນາຄານ ແລະ ເງິນສົດຂອງທ່ານໃນ',
  acct_added: 'ບັນທຶກແລ້ວ: +{x} ເຂົ້າ {p}', acct_taken: 'ບັນທຶກແລ້ວ: −{x} ອອກຈາກ {p}',
  mini_btn: 'ໜ້າຕ່າງນ້ອຍ', m_updated: 'ອັບເດດ {t}',
  hi_m: 'ສະບາຍດີຕອນເຊົ້າ', hi_a: 'ສະບາຍດີຕອນບ່າຍ', hi_e: 'ສະບາຍດີຕອນແລງ', kept_pct: 'ທ່ານເກັບໄວ້ໄດ້ {p}% ຂອງລາຍຮັບ', spent_more: 'ທ່ານໃຊ້ຫຼາຍກວ່າລາຍຮັບ {x}',
  yday: 'ມື້ວານ', spark_label: 'ເງິນເຫຼືອສະສົມໃນເດືອນນີ້', dt_used: 'ໃຊ້ແລ້ວ', login_tag: 'ເງິນຂອງທ່ານ, ຊັດເຈນ ແລະ ງ່າຍ. ກີບ, ໂດລາ ແລະ ບາດ ຢູ່ບ່ອນດຽວ.',
  currency: 'ສະກຸນເງິນ', rates: 'ອັດຕາແລກປ່ຽນ', rates_note: 'ໃຊ້ເພື່ອລວມເງິນ $ ແລະ ฿ ເປັນ ₭. ແຕ່ລະລາຍການຈະໃຊ້ອັດຕາຂອງມື້ທີ່ບັນທຶກ.',
  acct_debt: '🧾 ຍັງບໍ່ທັນຈ່າຍ (ລູກຄ້າຕິດໜີ້)', cust: 'ຊື່ລູກຄ້າ', due_opt: 'ກຳນົດຈ່າຍ (ບໍ່ບັງຄັບ)', need_who: 'ໃສ່ຊື່ລູກຄ້າ.',
  owes_me: '{n} (ຕິດໜີ້ຂ້ອຍ)', acct_debt_saved: 'ບັນທຶກແລ້ວ: {p} ຕິດໜີ້ທ່ານ {x}. ເມື່ອລູກຄ້າຈ່າຍ, ກົດ ບັນທຶກການສົ່ງຄືນ ໃນໜ້າແຜນການເງິນ.', acct_debt_more: 'ບັນທຶກແລ້ວ: {p} ຕິດໜີ້ເພີ່ມ {x}',
  nc_title: 'ມີ {n} ລາຍການທີ່ຍັງບໍ່ນັບເຂົ້າເງິນທະນາຄານ ແລະ ເງິນສົດ',
  nc_sub: 'ລາຍຮັບ +{i}, ລາຍຈ່າຍ −{o}. ນັບສະເພາະຖ້າຈຳນວນໃນ ຊັບສິນຂອງຂ້ອຍ ຍັງບໍ່ລວມລາຍການເຫຼົ່ານີ້.',
  nc_how: 'ເງິນສົດເຂົ້າ {c}, ທະນາຄານເຂົ້າ {b}.', nc_btn: 'ນັບເຂົ້າ', nc_confirm: 'ກົດອີກເທື່ອເພື່ອນັບ', nc_hide: 'ເຊື່ອງ',
  nc_done: 'ນັບແລ້ວ {n} ລາຍການ ເຂົ້າເງິນທະນາຄານ ແລະ ເງິນສົດ', nc_badge: 'ຍັງບໍ່ນັບ', nc_tip: 'ລາຍການນີ້ຍັງບໍ່ປ່ຽນເງິນທະນາຄານ ຫຼື ເງິນສົດ. ກົດເພື່ອເລືອກບ່ອນ.',
  tab_plan: 'ແຜນການເງິນ', plan_title: 'ເງິນ ແລະ ແຜນການ', plan_pick: 'ເລືອກບັນຊີຂອງຄົນໃດໜຶ່ງເພື່ອເບິ່ງແຜນການ.',
  money_now: 'ເງິນທີ່ມີຕອນນີ້', places: '{n} ບ່ອນ', in_goals: 'ກັນໄວ້ສຳລັບເປົ້າໝາຍ', in_goals_sub: 'ເປັນສ່ວນໜຶ່ງຂອງເງິນທີ່ມີ',
  still_spend: 'ຍັງຈະຈ່າຍເດືອນນີ້', still_spend_sub: 'ທີ່ເຫຼືອໃນງົບເດືອນນີ້', after_plan: 'ເງິນເຫຼືອຫຼັງຈາກແຜນ',
  enough: 'ພໍ', short_by: 'ຂາດ {x}',
  where_money: 'ເງິນຂອງຂ້ອຍຢູ່ໃສ', place: 'ບ່ອນເກັບ', kind: 'ປະເພດ', k_cash: 'ເງິນສົດ', k_bank: 'ບັນຊີທະນາຄານ', k_saving: 'ເງິນຝາກປະຢັດ', k_other: 'ອື່ນໆ',
  add_place: 'ເພີ່ມບ່ອນເກັບເງິນ', new_place: 'ບ່ອນໃໝ່', total: 'ລວມ', updated: 'ອັບເດດ {d}', share: 'ສ່ວນແບ່ງ',
  budget_title: 'ງົບປະມານລາຍເດືອນ ທຽບກັບ ທີ່ຈ່າຍແລ້ວ', budget: 'ງົບ', spent_col: 'ຈ່າຍແລ້ວ', left: 'ເຫຼືອ', over_by: 'ເກີນ {x}',
  b_ok: 'ຕາມແຜນ', b_near: 'ໃກ້ເຕັມງົບ', b_over: 'ເກີນງົບ', b_none: 'ບໍ່ມີງົບ',
  suggest: 'ແນະນຳແຜນໃຫ້ຂ້ອຍ', suggest_again: 'ກົດອີກເທື່ອເພື່ອແທນງົບເກົ່າ', suggested: 'ແນະນຳແຜນຈາກການໃຊ້ຈ່າຍຂອງທ່ານແລ້ວ',
  add_budget: 'ເພີ່ມງົບໝວດ…', pace: 'ມື້ນີ້', budget_vs_income: 'ງົບຂອງທ່ານເທົ່າກັບ {p}% ຂອງລາຍຮັບປົກກະຕິ ({i} ຕໍ່ເດືອນ).',
  goals_title: 'ເປົ້າໝາຍການອອມ', goal_name: 'ເປົ້າໝາຍ', target: 'ເປົ້າ (₭)', saved_amt: 'ອອມໄດ້ແລ້ວ (₭)', deadline: 'ພາຍໃນ (ເດືອນ)',
  need_month: 'ອອມ {x} ຕໍ່ເດືອນ', add_goal: 'ເພີ່ມເປົ້າໝາຍ', new_goal: 'ເປົ້າໝາຍໃໝ່', reached: 'ສຳເລັດແລ້ວ', emergency: 'ເງິນສຳຮອງສຸກເສີນ',
  insights: 'ແຜນຂອງທ່ານບອກຫຍັງ', usual_in: 'ລາຍຮັບປົກກະຕິ', usual_out: 'ລາຍຈ່າຍປົກກະຕິ', usual_keep: 'ເກັບໄວ້ໄດ້ປົກກະຕິ', per_month: 'ຕໍ່ເດືອນ (ສະເລ່ຍ 3 ເດືອນຫຼ້າສຸດ)',
  i_short: 'ເງິນທີ່ມີຕອນນີ້ ({n}) ບໍ່ພໍສຳລັບເປົ້າໝາຍ ແລະ ງົບທີ່ເຫຼືອຂອງເດືອນນີ້. ຂາດ {x}.',
  i_ok: 'ເງິນທີ່ມີຕອນນີ້ ({n}) ພໍສຳລັບເປົ້າໝາຍ ແລະ ງົບທີ່ເຫຼືອຂອງເດືອນນີ້, ຍັງເຫຼືອ {x}.',
  i_cap_ok: 'ທ່ານເກັບໄວ້ໄດ້ປົກກະຕິ {c} ຕໍ່ເດືອນ. ເປົ້າໝາຍຕ້ອງການ {g} ຕໍ່ເດືອນ, ສະນັ້ນທ່ານຍັງຕາມແຜນ.',
  i_cap_bad: 'ທ່ານເກັບໄວ້ໄດ້ປົກກະຕິ {c} ຕໍ່ເດືອນ, ແຕ່ເປົ້າໝາຍຕ້ອງການ {g} ຕໍ່ເດືອນ. ໃຫ້ອອມເພີ່ມ {x} ທຸກເດືອນ, ຫຼື ເລື່ອນວັນທີຂອງເປົ້າໝາຍອອກໄປ.',
  i_over: '{c} ເກີນງົບ {x}.', i_emerg: 'ຄຳແນະນຳ: ຄວນມີເງິນສຳຮອງສຸກເສີນປະມານ 3 ເດືອນຂອງລາຍຈ່າຍ ({x}).',
  i_rule: 'ກົດທົ່ວໄປ: ອອມຢ່າງໜ້ອຍ 20% ຂອງລາຍຮັບ. ສຳລັບທ່ານແມ່ນປະມານ {x} ຕໍ່ເດືອນ.',
  i_nohist: 'ບັນທຶກລາຍການສອງສາມອາທິດກ່ອນ ເພື່ອໃຫ້ແຜນຮູ້ລາຍຮັບ ແລະ ລາຍຈ່າຍປົກກະຕິຂອງທ່ານ.',
  no_places: 'ເພີ່ມບ່ອນທີ່ທ່ານເກັບເງິນ: ເງິນສົດ, ບັນຊີທະນາຄານ, ເງິນຝາກປະຢັດ.', no_budget: 'ຍັງບໍ່ມີງົບ. ກົດ "ແນະນຳແຜນໃຫ້ຂ້ອຍ" ຫຼື ເພີ່ມງົບໝວດ.',
  no_goals: 'ຍັງບໍ່ມີເປົ້າໝາຍ.', remove: 'ລຶບ',
  net_short: 'ສຸດທິ', other: 'ອື່ນໆ', income_minus: 'ລາຍຮັບ {i} − ລາຍຈ່າຍ {o}',
},
};
let LANG = 'lo';
try { const l = localStorage.getItem('cash-lang'); if (l === 'lo' || l === 'en') LANG = l; } catch (e) {}
const t = (k, v = {}) => { let s = TXT[LANG][k] ?? TXT.en[k] ?? k; for (const [a, b] of Object.entries(v)) s = s.replaceAll('{' + a + '}', b); return s; };

/* ---------- Helpers ---------- */
const $ = id => document.getElementById(id);
const fmt = n => Math.round(Number(n) || 0).toLocaleString('en-US');
const money = n => fmt(n) + ' ₭';
// Currencies. Totals are in LAK; an entry keeps the rate of the day it was saved, places use today's rate (Plan).
const CURS = { LAK: { sym: '₭', dec: 0 }, USD: { sym: '$', dec: 2 }, THB: { sym: '฿', dec: 2 } };
const DEF_RATES = { USD: 22000, THB: 680 };
const rates = () => ({ ...DEF_RATES, ...((S.plan && S.plan.rates) || {}) });
const rateOf = c => (c && c !== 'LAK' && CURS[c] ? Number(rates()[c]) || DEF_RATES[c] : 1);
const curOf = a => (a && CURS[a.cur] ? a.cur : 'LAK');
const roundC = (n, c) => { const k = 10 ** (CURS[c] || CURS.LAK).dec; return Math.round((Number(n) || 0) * k) / k; };
const fmtC = (n, c = 'LAK') => (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: (CURS[c] || CURS.LAK).dec });
const moneyC = (n, c = 'LAK') => { const v = Number(n) || 0, s = v < 0 ? '−' : ''; return c === 'USD' ? `${s}$${fmtC(Math.abs(v), c)}` : `${s}${fmtC(Math.abs(v), c)} ${(CURS[c] || CURS.LAK).sym}`; };
// Converts an amount between currencies with today's rates
const conv = (n, from, to) => (from === to ? Number(n) || 0 : roundC((Number(n) || 0) * rateOf(from) / rateOf(to), to));
const curSelect = (id, sel, extra = '') => `<select id="${id}" class="cur" ${extra} aria-label="${esc(t('currency'))}">${Object.keys(CURS).map(c => `<option value="${c}" ${c === sel ? 'selected' : ''}>${CURS[c].sym} ${c}</option>`).join('')}</select>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const todayISO = () => iso(new Date());
const thisMonth = () => todayISO().slice(0, 7);
const toEmail = u => { u = u.trim().toLowerCase(); return u.includes('@') ? u : `${u}@minimart.local`; };
const monthName = m => new Date(m + '-15T12:00:00').toLocaleDateString(LANG === 'lo' ? 'lo-LA' : 'en-GB', { month: 'long', year: 'numeric' });
const fbCode = e => (e && e.code) || '';
function toast(msg) { const el = $('toast'); el.textContent = msg; el.hidden = false; clearTimeout(toast._h); toast._h = setTimeout(() => el.hidden = true, 2800); }
const show = id => ['loginScreen', 'msgScreen', 'appScreen'].forEach(s => $(s).hidden = s !== id);

const CATS = {
  in: ['sales', 'salary_in', 'business', 'gift', 'other_in'],
  out: ['food', 'stock', 'rent', 'power', 'net', 'transport', 'salary', 'repair', 'health', 'edu', 'family', 'tax', 'loan', 'other_out'],
};
const catName = c => TXT[LANG]['c_' + c] ?? TXT.en['c_' + c] ?? c;
const catOptions = (type, sel) => CATS[type].map(c => `<option value="${c}" ${c === sel ? 'selected' : ''}>${esc(catName(c))}</option>`).join('');
const CAT_IC = { sales: '🛒', salary_in: '💼', business: '🏪', gift: '🎁', other_in: '✨', food: '🍜', stock: '📦', rent: '🏠', power: '💡', net: '📶', transport: '🛵',
  salary: '👥', repair: '🔧', health: '💊', edu: '📚', family: '👨‍👩‍👧', tax: '🧾', loan: '🏦', other_out: '🧩' };
const catIc = c => CAT_IC[c] || '•';
// Category buttons (the hidden <select id="c-cat"> keeps the value)
const catChips = (type, sel) => {
  const list = CATS[type].includes(sel) || !sel ? CATS[type] : [...CATS[type], sel];
  const on = sel || list[0];
  return list.map(c => `<button type="button" class="cchip" data-cat="${esc(c)}" aria-pressed="${c === on}"><span aria-hidden="true">${catIc(c)}</span>${esc(catName(c))}</button>`).join('');
};

/* ---------- Firebase ---------- */
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

/* ---------- State ---------- */
const S = { me: null, role: null, ready: false, year: null, all: null, live: true, people: [] };
let month = thisMonth(), type = 'out', editId = null, filter = { type: '', q: '' }, armed = null, unsub = null;
let book = null; // whose entries are shown: a uid, or 'all' (admins only)
const myName = () => (S.me && (S.me.name || (S.me.email || '').split('@')[0])) || '';
const isAdmin = () => S.role === 'admin';
const userName = email => (email || '').split('@')[0];
const ownerLabel = uid => uid === S.me.uid ? myName() : (S.people.find(p => p.uid === uid)?.name || '');
const entryOwner = x => x.ownerName || ownerLabel(x.owner) || '';
// Book picker for admins: my book, each friend, everyone
const bookPicker = () => !isAdmin() ? '' : `<label class="muted" for="fbook">${t('book')}</label><select id="fbook">
  <option value="${esc(S.me.uid)}" ${book === S.me.uid ? 'selected' : ''}>${t('my_book')}</option>
  ${S.people.map(p => `<option value="${esc(p.uid)}" ${book === p.uid ? 'selected' : ''}>${esc(p.name)}${p.active ? '' : ' (' + t('inactive') + ')'}</option>`).join('')}
  <option value="all" ${book === 'all' ? 'selected' : ''}>${t('everyone')}</option></select>`;
function setBook(b) { book = b; editId = null; listenYear(); listenPlan(); render(true); }

// Month arithmetic on 'YYYY-MM' strings
const addMonths = (m, k) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + k, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const daysIn = m => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo, 0).getDate(); };
const last12 = () => Array.from({ length: 12 }, (_, i) => addMonths(month, i - 11));

// Loads the 12 months that end with the selected month
function listenYear() {
  const key = month + '|' + book;
  if (unsub && S.year === key) return;
  if (unsub) unsub();
  S.year = key; S.all = null;
  const range = [where('date', '>=', addMonths(month, -11) + '-01'), where('date', '<=', month + '-31'), orderBy('date', 'desc')];
  // Friends must always ask for their own entries only (the security rules refuse anything wider)
  const q = book === 'all' && isAdmin() ? query(collection(db, 'cashbook'), ...range) : query(collection(db, 'cashbook'), where('owner', '==', book), ...range);
  unsub = onSnapshot(q, { includeMetadataChanges: true }, s => {
    // amount = value in LAK (used by every total); orig + cur = what was typed
    S.all = s.docs.map(d => {
      const x = { id: d.id, ...d.data() };
      x.cur = CURS[x.cur] ? x.cur : 'LAK'; x.orig = x.amount;
      if (x.cur !== 'LAK') x.amount = Math.round(x.orig * (Number(x.rate) || rateOf(x.cur)));
      return x;
    }).sort((a, b) => b.date.localeCompare(a.date) || b.t - a.t);
    S.live = !s.metadata.fromCache;
    render();
  }, () => { S.all = S.all || []; S.live = false; render(); });
}
let peopleUnsub = null;
function listenPeople() {
  if (peopleUnsub || !isAdmin()) return;
  peopleUnsub = onSnapshot(collection(db, 'cashUsers'), s => {
    S.people = s.docs.map(d => ({ uid: d.id, ...d.data() })).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    render();
  }, () => {});
}
function stop() {
  if (unsub) unsub(); unsub = null; S.year = null; S.all = null;
  if (peopleUnsub) peopleUnsub(); peopleUnsub = null; S.people = [];
  if (planUnsub) planUnsub(); planUnsub = null; planKey = null; S.plan = null;
}

/* ---------- View ---------- */
// Currency for a new entry: the default place's currency, else the last one used
function entryCur() {
  const L = linkable();
  const def = L.find(a => a.id === lastAcct) || L.find(a => grp(a) === 'cash') || L[0];
  return def ? curOf(def) : lastCur;
}
// "Bank or cash" picker: lists the places in My assets, so saving updates that amount
function acctField(e, ty) {
  if (book === 'all' || !S.plan) {
    return `<label>${t('method')}<select id="c-method">${['Cash', 'Bank'].map(m => `<option value="${m}" ${e && e.method === m ? 'selected' : ''}>${t('m_' + m)}</option>`).join('')}</select></label>`;
  }
  const L = linkable();
  const byMethod = x => (L.find(a => methodOf(a) === x.method) || L[0] || {}).id || '';
  const def = e ? (e.acct || (linkPick ? byMethod(e) : '')) : (L.some(a => a.id === lastAcct) ? lastAcct : (L.find(a => grp(a) === 'cash') || L[0] || {}).id || '');
  const debtor = e && e.acct ? S.plan.accounts.find(a => a.id === e.acct && grp(a) === 'debtor') : null;
  const hint = L.length ? '' : `<span class="small muted">${t('acct_hint')} <a href="#plan">${t('tab_plan')}</a></span>`;
  return `<label>${t('acct')}<select id="c-acct">${L.map(a => `<option value="${esc(a.id)}" data-cur="${curOf(a)}" ${a.id === def ? 'selected' : ''}>${grp(a) === 'cash' ? '💵' : '🏦'} ${esc(a.name || t('k_' + (a.kind || 'bank')))} · ${moneyC(a.amount, curOf(a))}</option>`).join('')}
    ${debtor ? `<option value="${esc(debtor.id)}" selected>🧾 ${esc(t('owes_me', { n: debtor.name || '' }))}</option>` : ''}
    ${e ? '' : `<option value="__debt" ${ty === 'in' ? '' : 'hidden disabled'}>${t('acct_debt')}</option>`}
    <option value="" ${def === '' && !debtor ? 'selected' : ''}>${t('acct_none')}</option></select>${hint}</label>
    <label class="debtf" hidden>${t('cust')}<input id="c-who" maxlength="120" autocomplete="off"></label>
    <label class="debtf" hidden>${t('due_opt')}<input id="c-due" type="date"></label>`;
}
// Where a linked entry's money went: "🏦 BCEL", "💵 Cash", "🧾 Somsak"
const placeName = id => {
  const a = id && S.plan && S.plan.accounts.find(z => z.id === id);
  return a ? (grp(a) === 'debtor' ? '🧾 ' : grp(a) === 'cash' ? '💵 ' : '🏦 ') + (a.name || '') : '';
};
const dayLabel = d => d === todayISO() ? t('d_today') : d === addDaysISO(-1) ? t('yday')
  : new Date(d + 'T12:00:00').toLocaleDateString(LANG === 'lo' ? 'lo-LA' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
// Small area chart: money left over (income − expenses) building up day by day this month
function sparkNet(E) {
  const dim = daysIn(month), cur = thisMonth();
  const last = month === cur ? Number(todayISO().slice(8)) : month < cur ? dim : 0;
  if (last < 2 || !E.length) return '';
  let run = 0; const pts = [];
  for (let d = 1; d <= last; d++) {
    const k = `${month}-${String(d).padStart(2, '0')}`;
    E.forEach(x => { if (x.date === k) run += x.type === 'in' ? x.amount : -x.amount; });
    pts.push(run);
  }
  const lo = Math.min(0, ...pts), hi = Math.max(0, ...pts), rg = hi - lo || 1;
  const X = i => i / (last - 1) * 300, Y = v => 6 + (hi - v) / rg * 58; // days so far fill the width
  const line = pts.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const col = run < 0 ? 'var(--neg)' : 'var(--s3)';
  return `<div class="eh-spark"><span class="eyebrow">${t('spark_label')}</span>
    <svg viewBox="0 0 300 70" preserveAspectRatio="none" role="img" aria-label="${esc(t('spark_label') + ': ' + money(run))}">
      <defs><linearGradient id="gSp" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".4"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
      <line x1="0" x2="300" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="var(--axis)" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>
      <polygon points="0,${Y(0).toFixed(1)} ${line} ${X(last - 1).toFixed(1)},${Y(0).toFixed(1)}" fill="url(#gSp)"/>
      <polyline class="sp-line" pathLength="1" points="${line}" fill="none" stroke="${col}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>
    </svg></div>`;
}
function view() {
  const ALL = S.all || [];
  const E = ALL.filter(x => x.date.startsWith(month));
  const sum = (list, ty) => list.filter(x => x.type === ty).reduce((s, x) => s + x.amount, 0);
  const tin = sum(E, 'in'), tout = sum(E, 'out'), net = tin - tout;
  const bars = (ty, color) => {
    const m = {}; E.filter(x => x.type === ty).forEach(x => { m[x.cat] = (m[x.cat] || 0) + x.amount; });
    const rows = Object.entries(m).sort((a, b) => b[1] - a[1]); const max = rows.length ? rows[0][1] : 1;
    return rows.map(([c, v]) => `<div class="fbar"><span><span aria-hidden="true">${catIc(c)}</span> ${esc(catName(c))}</span><b>${money(v)}</b><i style="width:${Math.max(2, v / max * 100)}%;background:${color}"></i></div>`).join('') || `<p class="empty">${t('none')}</p>`;
  };
  const q = filter.q.toLowerCase();
  const rows = E.filter(x => (!filter.type || x.type === filter.type) && (!q || (catName(x.cat) + ' ' + (x.note || '')).toLowerCase().includes(q)));
  const e = editId ? ALL.find(x => x.id === editId) : null;
  const ty = e ? e.type : type;
  const isCur = month === thisMonth();
  // 12-month overview (table twin of the dashboard chart)
  const ym = last12().reverse().map(m => { const L = ALL.filter(x => x.date.startsWith(m)); return { m, i: sum(L, 'in'), o: sum(L, 'out') }; });
  const ymax = Math.max(1, ...ym.map(r => Math.max(r.i, r.o)));
  const yin = sum(ALL, 'in'), yout = sum(ALL, 'out');
  const signed = n => (n < 0 ? '−' : '') + fmt(Math.abs(n));
  const hr = new Date().getHours();
  const hello = t(hr < 12 ? 'hi_m' : hr < 17 ? 'hi_a' : 'hi_e');
  const keptPct = tin > 0 ? Math.round(net / tin * 100) : null;
  const canLink = book !== 'all' && S.plan && linkable().length;
  // Entries grouped by day, newest first
  const groups = [];
  rows.forEach(x => { const g = groups[groups.length - 1]; if (g && g.d === x.date) g.L.push(x); else groups.push({ d: x.date, L: [x] }); });
  const ICON_EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
  const ICON_DEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  const erow = x => {
    const meta = [x.note, placeName(x.acct) || t('m_' + x.method), book === 'all' ? entryOwner(x) : ''].filter(Boolean);
    return `<div class="erow">
      <span class="eic ${x.type}" aria-hidden="true">${catIc(x.cat)}</span>
      <div class="em"><b>${esc(catName(x.cat))}</b><span>${meta.map(esc).join(' · ')}${!x.acct && canLink ? ` <button class="pill nc" data-link="${esc(x.id)}" title="${esc(t('nc_tip'))}">${t('nc_badge')}</button>` : ''}</span></div>
      <div class="ev ${x.type}"><b>${x.type === 'in' ? '+' : '−'}${x.cur === 'LAK' ? fmt(x.amount) : moneyC(x.orig, x.cur)}</b>${x.cur === 'LAK' ? '' : `<small>≈ ${money(x.amount)}</small>`}</div>
      <div class="eact"><button class="ibtn" data-edit="${esc(x.id)}" title="${esc(t('edit'))}" aria-label="${esc(t('edit'))}">${ICON_EDIT}</button><button class="ibtn danger ${armed === x.id ? 'armed' : ''}" data-del="${esc(x.id)}" title="${esc(t('del'))}" aria-label="${esc(t('del'))}">${armed === x.id ? `<span>${t('confirm_del')}</span>` : ICON_DEL}</button></div>
    </div>`;
  };
  return `
  <section class="ehero">
    <div class="eh-top">
      <div><span class="eh-hi">${hello}${myName() ? ', ' + esc(myName()) : ''} 👋</span><h1 class="eh-month">${esc(monthName(month))}</h1></div>
      <div class="toolbar eh-tools">
        ${bookPicker()}
        <input id="fmonth" type="month" value="${esc(month)}" aria-label="${esc(t('month'))}">
        <button class="btn" id="fcsv" ${E.length ? '' : 'disabled'}>⬇ ${t('csv')}</button>
      </div>
    </div>
    <div class="eh-main">
      <div class="eh-net">
        <span class="eyebrow">${t('net')}</span>
        <div class="eh-n ${net < 0 ? 'neg' : ''}"><span data-count="${net}">${signed(net)}</span><small> ₭</small></div>
        ${keptPct == null ? '' : `<span class="eh-badge ${net < 0 ? 'neg' : ''}">${net >= 0 ? '▲ ' + t('kept_pct', { p: keptPct }) : '▼ ' + t('spent_more', { x: money(-net) })}</span>`}
      </div>
      <div class="eh-io">
        <div class="io in"><span class="io-ic" aria-hidden="true">↓</span><div><span>${t('total_in')}</span><b data-count="${tin}">${fmt(tin)}</b></div></div>
        <div class="io out"><span class="io-ic" aria-hidden="true">↑</span><div><span>${t('total_out')}</span><b data-count="${tout}">${fmt(tout)}</b></div></div>
        <div class="io-bar" role="img" aria-label="${esc(t('total_in') + ' ' + money(tin) + ', ' + t('total_out') + ' ' + money(tout))}">${tin + tout ? `<i class="in" style="flex:${tin}"></i><i class="out" style="flex:${tout}"></i>` : '<i></i>'}</div>
        <span class="eh-count">${E.length} ${t('entries')}</span>
      </div>
      ${sparkNet(E)}
    </div>
  </section>
  ${unlinkedHtml()}
  ${todayCard()}
  <section class="panel qadd ${ty}" id="qadd">
    <div class="qa-head">
      <p class="ptitle">${e ? '✎ ' + t('edit_entry') : '⚡ ' + t('add')}</p>
      <div class="seg big" role="group" aria-label="${esc(t('type'))}">
        <button type="button" data-ftype="in" aria-pressed="${ty === 'in'}" ${e ? 'disabled' : ''}>↓ ${t('inc')}</button>
        <button type="button" data-ftype="out" aria-pressed="${ty === 'out'}" ${e ? 'disabled' : ''}>↑ ${t('exp')}</button>
      </div>
    </div>
    <form id="fForm" class="qa-form">
      <div class="qa-amt"><span class="qa-sign" aria-hidden="true">${ty === 'in' ? '+' : '−'}</span><input id="c-amt" type="number" min="0" step="any" inputmode="decimal" required placeholder="0" aria-label="${esc(t('amount'))}" value="${e ? esc(e.orig) : ''}">${curSelect('c-cur', e ? e.cur : entryCur())}</div>
      <div class="cchips" id="c-chips" role="group" aria-label="${esc(t('category'))}">${catChips(ty, e && e.cat)}</div>
      <select id="c-cat" hidden aria-hidden="true">${catOptions(ty, e && e.cat)}${e && !CATS[ty].includes(e.cat) ? `<option value="${esc(e.cat)}" selected>${esc(catName(e.cat))}</option>` : ''}</select>
      <div class="form qa-grid">
        <label>${t('date')}<input id="c-date" type="date" required value="${esc(e ? e.date : isCur ? todayISO() : month + '-01')}"></label>
        ${acctField(e, ty)}
        <label class="wide">${t('note')}<input id="c-note" maxlength="300" value="${e ? esc(e.note || '') : ''}"></label>
      </div>
      <div class="qa-foot"><span class="err" id="c-err"></span>${e ? `<button class="btn" type="button" id="c-cancel">${t('cancel')}</button>` : ''}<button class="btn primary qa-save" type="submit" id="c-save">${e ? t('save_changes') : t('save')}</button></div>
    </form>
  </section>
  <div class="grid2">
    <div class="panel"><div class="panel-h"><p class="ptitle">${t('by_cat_in')}</p><b style="color:var(--s1)">${money(tin)}</b></div><div class="panel-b">${bars('in', 'var(--s1)')}</div></div>
    <div class="panel"><div class="panel-h"><p class="ptitle">${t('by_cat_out')}</p><b style="color:var(--s2)">${money(tout)}</b></div><div class="panel-b">${bars('out', 'var(--s2)')}</div></div>
  </div>
  <section class="panel elist">
    <div class="panel-h"><p class="ptitle">${t('list')}</p>
      <div class="toolbar">
        <input id="fq" type="search" placeholder="🔍 ${esc(t('search'))}" value="${esc(filter.q)}" aria-label="${esc(t('search'))}">
        <select id="ft" aria-label="${esc(t('type'))}"><option value="">${t('all_types')}</option><option value="in" ${filter.type === 'in' ? 'selected' : ''}>${t('inc')}</option><option value="out" ${filter.type === 'out' ? 'selected' : ''}>${t('exp')}</option></select>
        <span class="muted small">${rows.length} / ${E.length}</span>
      </div>
    </div>
    ${S.all == null ? `<p class="empty">${t('loading_body')}</p>` : groups.map(g => {
      const dn = g.L.reduce((s, x) => s + (x.type === 'in' ? x.amount : -x.amount), 0);
      return `<div class="day"><div class="day-h"><b>${esc(dayLabel(g.d))}</b><span class="${dn < 0 ? 'negt' : 'post'}">${dn < 0 ? '−' : '+'}${fmt(Math.abs(dn))} ₭</span></div>${g.L.map(erow).join('')}</div>`;
    }).join('') || `<div class="empty big"><span aria-hidden="true">🌱</span>${t('none')}</div>`}
  </section>
  <div class="panel">
    <div class="panel-h"><p class="ptitle">${t('last12')}</p><span class="muted" style="font-size:12px">${t('pick_month')}</span></div>
    <div class="tablewrap"><table>
      <thead><tr><th>${t('month')}</th><th></th><th class="num">${t('inc')}</th><th class="num">${t('exp')}</th><th class="num">${t('net')}</th></tr></thead>
      <tbody>${ym.map(r => `<tr class="pick ${r.m === month ? 'sel' : ''}" data-month="${r.m}">
        <td><b>${esc(monthName(r.m))}</b></td>
        <td><div class="mbar"><i style="width:${r.i / ymax * 100}%;background:var(--s1)"></i><i style="width:${r.o / ymax * 100}%;background:var(--s2)"></i></div></td>
        <td class="num" style="color:var(--s1)">${fmt(r.i)}</td><td class="num" style="color:var(--s2)">${fmt(r.o)}</td>
        <td class="num"><b style="color:${r.i - r.o >= 0 ? 'var(--accent)' : 'var(--bad)'}">${signed(r.i - r.o)}</b></td></tr>`).join('')}
        <tr><td><b>${t('total_12')}</b></td><td></td><td class="num"><b>${fmt(yin)}</b></td><td class="num"><b>${fmt(yout)}</b></td><td class="num"><b style="color:${yin - yout >= 0 ? 'var(--accent)' : 'var(--bad)'}">${signed(yin - yout)}</b></td></tr></tbody>
    </table></div>
  </div>`;
}

const d$ = s => document.querySelector(s);
// First time a month / book is shown: sections slide in and the big numbers count up
let animKey = null, animT = null;
function enterAnim(tb) {
  const key = tb + '|' + month + '|' + book + '|' + (S.all ? 'y' : 'n') + '|' + (S.plan ? 'p' : '');
  if (animKey === key || (!S.all && tb !== 'people')) return;
  animKey = key;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const v = $('view'); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter');
  // Stop afterwards, so live updates and redraws don't replay the entrance
  clearTimeout(animT); animT = setTimeout(() => v.classList.remove('enter'), 2200);
  document.querySelectorAll('[data-count]').forEach(el => {
    const to = Number(el.dataset.count) || 0, t0 = performance.now(), dur = 900, end = el.textContent;
    let done = false;
    const step = now => {
      if (done) return;
      const p = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3), v = Math.round(to * e);
      el.textContent = (v < 0 ? '−' : '') + fmt(Math.abs(v));
      if (p < 1 && el.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    // Always land on the real number, even if the browser pauses animation frames (hidden tab / window)
    setTimeout(() => { done = true; el.textContent = end; }, dur + 150);
  });
}
function bind() {
  $('fmonth').onchange = ev => setMonth(ev.target.value);
  if ($('fbook')) $('fbook').onchange = ev => setBook(ev.target.value);
  document.querySelectorAll('[data-month]').forEach(r => r.onclick = () => { setMonth(r.dataset.month); window.scrollTo(0, 0); });
  $('fq').oninput = ev => { filter.q = ev.target.value; render(); };
  $('ft').onchange = ev => { filter.type = ev.target.value; render(); };
  document.querySelectorAll('[data-ftype]').forEach(b => b.onclick = () => {
    type = b.dataset.ftype;
    document.querySelectorAll('[data-ftype]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('c-cat').innerHTML = catOptions(type); // keep what was typed in the other fields
    $('c-chips').innerHTML = catChips(type);
    $('qadd').classList.toggle('in', type === 'in'); $('qadd').classList.toggle('out', type === 'out');
    d$('.qa-sign').textContent = type === 'in' ? '+' : '−';
    // "Not paid yet" only makes sense for income
    const sel = $('c-acct'), dbt = sel && sel.querySelector('option[value="__debt"]');
    if (dbt) {
      dbt.hidden = dbt.disabled = type !== 'in';
      if (type !== 'in' && sel.value === '__debt') { sel.selectedIndex = 0; showDebt(); }
    }
  });
  const showDebt = () => { const on = $('c-acct') && $('c-acct').value === '__debt'; document.querySelectorAll('.debtf').forEach(l => l.hidden = !on); if (on) $('c-who').focus(); };
  // Picking a place sets the currency to that place's currency (it can still be changed)
  if ($('c-acct')) $('c-acct').onchange = () => { const o = $('c-acct').selectedOptions[0]; if (o && o.dataset.cur && $('c-cur')) $('c-cur').value = o.dataset.cur; showDebt(); };
  const toForm = () => { const f = $('qadd'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => $('c-amt') && $('c-amt').focus({ preventScroll: true }), 350); };
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => { editId = b.dataset.edit; linkPick = false; render(true); toForm(); });
  document.querySelectorAll('[data-link]').forEach(b => b.onclick = () => { editId = b.dataset.link; linkPick = true; render(true); toForm(); });
  bindUnlinked();
  // Category buttons set the hidden select
  $('c-chips').onclick = ev => {
    const b = ev.target.closest('[data-cat]'); if (!b) return;
    $('c-cat').value = b.dataset.cat;
    $('c-chips').querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  };
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    const id = b.dataset.del;
    if (armed !== id) { armed = id; render(); setTimeout(() => { if (armed === id) { armed = null; render(); } }, 4000); return; }
    armed = null; b.disabled = true;
    const x = (S.all || []).find(y => y.id === id);
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'cashbook', id));
      // Undo the entry's effect on its bank / cash place
      if (x && x.acct && S.plan && book !== 'all' && x.owner === book) {
        const accounts = S.plan.accounts.map(a => ({ ...a }));
        if (moveMoney(accounts, x.acct, -effect(x))) batch.set(doc(db, 'cashPlans', book), planDoc(tidy(accounts)));
      }
      await batch.commit();
      if (editId === id) editId = null; toast(t('deleted'));
    } catch (err) { toast(t('save_failed')); b.disabled = false; }
  });
  const cancel = $('c-cancel'); if (cancel) cancel.onclick = () => { editId = null; render(true); };
  $('fForm').onsubmit = async ev => {
    ev.preventDefault();
    const err = $('c-err'); err.textContent = '';
    const amount = Number($('c-amt').value), date = $('c-date').value;
    if (!(amount > 0)) { err.textContent = t('bad_amount'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { err.textContent = t('fill_all'); return; }
    const prev = editId ? (S.all || []).find(x => x.id === editId) : null;
    const sel = $('c-acct'), v = sel ? sel.value : '';
    const ety = prev ? prev.type : type;
    // "__debt": income the customer has not paid yet -> a new debtor in My assets
    const debt = v === '__debt' && ety === 'in';
    const who = debt ? $('c-who').value.trim() : '';
    if (debt && !who) { err.textContent = t('need_who'); $('c-who').focus(); return; }
    const place = v && !debt ? (S.plan.accounts.find(a => a.id === v) || null) : null;
    const cur = $('c-cur') && CURS[$('c-cur').value] ? $('c-cur').value : 'LAK';
    const data = {
      type: ety, date, cat: $('c-cat').value, amount: roundC(amount, cur),
      method: place && grp(place) !== 'debtor' ? methodOf(place) : $('c-method') ? $('c-method').value : prev ? prev.method : debt ? 'Bank' : 'Cash',
      note: $('c-note').value.trim(), by: S.me.uid, byName: myName(), t: prev ? prev.t : Date.now(), updatedAt: Date.now(),
    };
    // Foreign currency: keep the rate of the day it was saved (unchanged when editing in the same currency)
    if (cur !== 'LAK') { data.cur = cur; data.rate = prev && prev.cur === cur && Number(prev.rate) > 0 ? Number(prev.rate) : rateOf(cur); }
    if (place) { data.acct = place.id; data.acctAmt = amtFor(data.amount, cur, place); }
    else if (!sel && prev && prev.acct) { data.acct = prev.acct; if (prev.acctAmt != null) data.acctAmt = prev.acctAmt; } // no picker shown: keep the link as it was
    // Whose book the entry belongs to: unchanged when editing; otherwise the book being viewed ("Everyone" -> mine)
    const owner = prev ? (prev.owner || S.me.uid) : (book === 'all' || !isAdmin() ? S.me.uid : book);
    data.owner = owner;
    data.ownerName = prev && prev.ownerName ? prev.ownerName : ownerLabel(owner);
    if (prev && prev.src) data.src = prev.src;
    $('c-save').disabled = true;
    try {
      const batch = writeBatch(db);
      // Update the bank / cash / debtor amounts: undo the old entry, then apply the new one
      if (S.plan && book !== 'all' && owner === book && sel) {
        const accounts = S.plan.accounts.map(a => ({ ...a }));
        let changed = false;
        if (prev && prev.acct) changed = moveMoney(accounts, prev.acct, -effect(prev)) || changed;
        if (debt) {
          data.acct = newId(); data.acctAmt = data.amount;
          accounts.push({ id: data.acct, kind: 'debtor', name: who, cur, amount: data.amount, repaid: 0, lentOn: date, due: $('c-due').value || '', note: data.note || catName(data.cat) });
          changed = true;
        } else if (data.acct) changed = moveMoney(accounts, data.acct, effect(data)) || changed;
        if (changed) batch.set(doc(db, 'cashPlans', book), planDoc(tidy(accounts)));
      }
      batch.set(prev ? doc(db, 'cashbook', prev.id) : doc(collection(db, 'cashbook')), data);
      await batch.commit();
      linkPick = false;
      if (place && grp(place) !== 'debtor') lastAcct = place.id;
      lastCur = cur;
      toast(debt ? t('acct_debt_saved', { p: who, x: moneyC(data.amount, cur) })
        : place ? t(data.type === 'in' ? (grp(place) === 'debtor' ? 'acct_debt_more' : 'acct_added') : 'acct_taken', { x: moneyC(data.acctAmt, curOf(place)), p: place.name || '' }) : t('saved'));
      editId = null;
      if (date.slice(0, 7) !== month) { month = date.slice(0, 7); listenYear(); }
      render(true);
    } catch (ex) { $('c-save').disabled = false; err.textContent = t('save_failed'); }
  };
  $('fcsv').onclick = () => {
    const cell = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s; };
    const out = [[t('date'), t('type'), t('category'), t('note'), t('method'), t('amount') + ' (LAK)', t('amount'), t('currency'), t('by')].map(cell).join(',')];
    (S.all || []).filter(x => x.date.startsWith(month)).reverse().forEach(x => { const sg = x.type === 'in' ? 1 : -1; out.push([x.date, x.type === 'in' ? t('inc') : t('exp'), catName(x.cat), x.note || '', t('m_' + x.method), sg * x.amount, sg * x.orig, x.cur, x.byName || ''].map(cell).join(',')); });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + out.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = `income-expenses-${book === 'all' ? 'everyone' : (ownerLabel(book) || 'book').replace(/[^\w.-]+/g, '_')}-${month}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}

/* ---------- Dashboard ---------- */
const compact = n => { const a = Math.abs(n), s = n < 0 ? '−' : ''; return s + (a >= 1e9 ? +(a / 1e9).toFixed(1) + 'B' : a >= 1e6 ? +(a / 1e6).toFixed(1) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : Math.round(a)); };
const signed = n => (n < 0 ? '−' : '') + fmt(Math.abs(n));
const shortMonth = m => new Date(m + '-15T12:00:00').toLocaleDateString(LANG === 'lo' ? 'lo-LA' : 'en-GB', { month: 'short' });
const sumT = (L, ty) => L.filter(x => x.type === ty).reduce((s, x) => s + x.amount, 0);
const niceStep = r => { const p = Math.pow(10, Math.floor(Math.log10(r || 1))); const f = r / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };
// Tooltip HTML: a title and rows of [color, label, value]
const tipHtml = (title, rows) => `<b>${esc(title)}</b>` + rows.map(([c, l, v]) => `<div class="tr">${c ? `<i style="background:${c}"></i>` : ''}<span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('');
const tipAttr = (title, rows) => `data-tip="${esc(tipHtml(title, rows))}"`;

function stats() {
  const ALL = S.all || [];
  const months = last12().map(m => { const L = ALL.filter(x => x.date.startsWith(m)); return { m, L, i: sumT(L, 'in'), o: sumT(L, 'out') }; });
  return { ALL, months, cur: months[11], prev: months[10] };
}
const daysSoFar = () => month === thisMonth() ? Number(todayISO().slice(8)) : daysIn(month);

// "▲ 12% vs last month" — arrow + words, so meaning never rests on color alone
function delta(cur, prev, upIsGood, asAmount) {
  if (!prev && !cur) return `<span class="muted">${t('no_prev')}</span>`;
  if (!asAmount && !prev) return `<span class="muted">${t('no_prev')}</span>`;
  if (cur === prev) return `<span class="muted">${t('same')}</span>`;
  const up = cur > prev, good = up === upIsGood;
  const txt = asAmount ? compact(Math.abs(cur - prev)) + ' ₭' : Math.round(Math.abs(cur - prev) / Math.abs(prev) * 100) + '%';
  return `<span class="delta ${good ? 'pos' : 'neg'}">${up ? '▲' : '▼'} ${txt}</span> <span class="muted">${month === thisMonth() ? t('vs_same') : t('vs_last')}</span>`;
}
function spark(vals, color) {
  const w = 120, h = 34, max = Math.max(1, ...vals), min = Math.min(0, ...vals);
  const pts = vals.map((v, k) => [k * (w - 8) / (vals.length - 1) + 4, h - 4 - (v - min) / (max - min || 1) * (h - 8)]);
  const line = pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  const [lx, ly] = pts[pts.length - 1];
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <polygon points="4,${h} ${line} ${lx.toFixed(1)},${h}" fill="${color}" opacity=".12"/>
    <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${lx}" cy="${ly}" r="3.5" fill="${color}" stroke="var(--panel)" stroke-width="2"/></svg>`;
}

// Glowing page header: greeting, title, tools (same look on every page)
const greeting = () => { const hr = new Date().getHours(); return t(hr < 12 ? 'hi_m' : hr < 17 ? 'hi_a' : 'hi_e') + (myName() ? ', ' + esc(myName()) : '') + ' 👋'; };
const headTop = (title, tools) => `<div class="eh-top"><div><span class="eh-hi">${greeting()}</span><h1 class="eh-month">${title}</h1></div><div class="toolbar eh-tools">${tools}</div></div>`;
const pageHead = (title, tools = '') => `<section class="ehero phead">${headTop(title, tools)}</section>`;
const monthTools = () => `${bookPicker()}<input id="fmonth" type="month" value="${esc(month)}" aria-label="${esc(t('month'))}">`;
function dash() {
  const { ALL, months, cur, prev } = stats();
  const E = cur.L, net = cur.i - cur.o;
  const loading = S.all == null;
  const rate = cur.i > 0 ? net / cur.i : null;
  const days = daysSoFar(), dim = daysIn(month), isCur = month === thisMonth();
  // Mid-month, compare with the same days of last month (not the whole of it)
  const PL = isCur ? prev.L.filter(x => Number(x.date.slice(8)) <= days) : prev.L;
  const pi = sumT(PL, 'in'), po = sumT(PL, 'out'), pnet = pi - po;
  const avg = cur.o / days, pavg = po / (isCur ? Math.min(days, daysIn(prev.m)) : daysIn(prev.m));
  const last6 = months.slice(6);
  // Expense categories, top 5 + Other
  const cm = {}; E.filter(x => x.type === 'out').forEach(x => { cm[x.cat] = (cm[x.cat] || 0) + x.amount; });
  let cats = Object.entries(cm).sort((a, b) => b[1] - a[1]);
  if (cats.length > 6) cats = [...cats.slice(0, 5), ['__other', cats.slice(5).reduce((s, c) => s + c[1], 0)]];
  const cmax = cats.length ? cats[0][1] : 1;
  const top = cats[0];
  // Ring gauge for the share of income kept
  const R = 46, C = 2 * Math.PI * R, arc = rate == null ? 0 : Math.max(0, Math.min(1, rate));
  // Calendar (weeks start Monday)
  const dayData = Array.from({ length: dim }, (_, k) => { const d = `${month}-${String(k + 1).padStart(2, '0')}`; const L = E.filter(x => x.date === d); return { d, o: sumT(L, 'out'), i: sumT(L, 'in') }; });
  const dmax = Math.max(1, ...dayData.map(x => x.o));
  const lead = (new Date(month + '-01T12:00:00').getDay() + 6) % 7;
  const wk = Array.from({ length: 7 }, (_, k) => new Date(2024, 0, 1 + k).toLocaleDateString(LANG === 'lo' ? 'lo-LA' : 'en-GB', { weekday: 'narrow' }));
  const today = todayISO();
  const big = E.filter(x => x.type === 'out').sort((a, b) => b.amount - a.amount).slice(0, 5);
  const bmax = big.length ? big[0].amount : 1;
  const recent = [...ALL].sort((a, b) => b.date.localeCompare(a.date) || b.t - a.t).slice(0, 6);
  const sw = c => `<i class="sw" style="background:${c}"></i>`;
  return `
  <section class="ehero ${loading ? 'dim' : ''}">
    ${headTop(esc(monthName(month)), monthTools())}
    <div class="dh-body">
    <div class="hero-main">
      <span class="eyebrow">${t('net_month')}</span>
      <div class="eh-n ${net < 0 ? 'neg' : ''}"><span data-count="${net}">${signed(net)}</span><small> ₭</small></div>
      <div class="hero-sub">${esc(t('income_minus', { i: money(cur.i), o: money(cur.o) }))}</div>
      <div class="hero-delta">${delta(net, pnet, true, true)}</div>
    </div>
    <div class="hero-side">
      <div class="ring">
        <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label="${esc(rate == null ? t('no_data') : Math.round(rate * 100) + '% ' + t('of_income'))}">
          <circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--track)" stroke-width="10"/>
          ${arc > 0 ? `<circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--s3)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(C * arc).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)" class="ring-arc"/>` : ''}
        </svg>
        <div class="ring-t"><b class="${rate != null && rate < 0 ? 'negt' : ''}">${rate == null ? '—' : Math.round(rate * 100) + '%'}</b><span>${t('savings_rate')}</span></div>
      </div>
      <div class="prog">
        <div class="prog-l"><span>${isCur ? t('day_of', { d: days, n: dim }) : t('month_done')}</span><b>${Math.round(days / dim * 100)}%</b></div>
        <div class="prog-t"><i style="width:${days / dim * 100}%"></i></div>
        <span class="muted small">${rate == null ? '' : esc(Math.round(rate * 100) + '% ' + t('of_income'))}</span>
      </div>
    </div>
    </div>
  </section>
  ${!loading && !ALL.length ? `<div class="panel panel-b callout"><span>${t('none')}</span><a class="btn primary" href="#entries">${t('add_first')}</a></div>` : ''}
  <div class="kpis">
    <div class="kpi" style="--c:var(--s1)"><div class="kpi-h">${sw('var(--s1)')}${t('total_in')}</div><div class="kpi-n"><span data-count="${cur.i}">${fmt(cur.i)}</span><small> ₭</small></div>
      <div class="kpi-f"><span>${delta(cur.i, pi, true)}</span>${spark(last6.map(x => x.i), 'var(--s1)')}</div></div>
    <div class="kpi" style="--c:var(--s2)"><div class="kpi-h">${sw('var(--s2)')}${t('total_out')}</div><div class="kpi-n"><span data-count="${cur.o}">${fmt(cur.o)}</span><small> ₭</small></div>
      <div class="kpi-f"><span>${delta(cur.o, po, false)}</span>${spark(last6.map(x => x.o), 'var(--s2)')}</div></div>
    <div class="kpi" style="--c:var(--s2)"><div class="kpi-h">${sw('var(--s2)')}${t('avg_day')}</div><div class="kpi-n"><span data-count="${Math.round(avg)}">${fmt(avg)}</span><small> ₭</small></div>
      <div class="kpi-f"><span>${delta(Math.round(avg), Math.round(pavg), false)}</span>${spark(last6.map(x => x.o / (x.m === thisMonth() ? Number(todayISO().slice(8)) : daysIn(x.m))), 'var(--s2)')}</div></div>
    <div class="kpi" style="--c:var(--s3)"><div class="kpi-h">${sw('var(--s2)')}${t('top_cat')}</div>
      <div class="kpi-n kpi-cat">${top ? `<span aria-hidden="true">${top[0] === '__other' ? '🧩' : catIc(top[0])}</span> ` + esc(top[0] === '__other' ? t('other') : catName(top[0])) : '—'}</div>
      <div class="kpi-f col"><span class="muted">${top ? money(top[1]) + ' · ' + t('of_exp', { p: Math.round(top[1] / cur.o * 100) }) : t('no_data')}</span>
        <div class="share"><i style="width:${top ? top[1] / cur.o * 100 : 0}%"></i></div></div></div>
  </div>
  <div class="dgrid">
    <div class="panel">
      <div class="panel-h"><p class="ptitle">${t('chart_12')}</p>
        <div class="legend"><span>${sw('var(--s1)')}${t('inc')}</span><span>${sw('var(--s2)')}${t('exp')}</span><span><i class="sw line" style="background:var(--s3)"></i>${t('net_short')}</span></div></div>
      <div class="chart" id="ch12" style="height:270px"></div>
    </div>
    <div class="panel">
      <div class="panel-h"><p class="ptitle">${t('chart_cats')}</p><b>${money(cur.o)}</b></div>
      <div class="panel-b cats">${cats.map(([c, v]) => { const n = c === '__other' ? t('other') : catName(c); const p = Math.round(v / cur.o * 100);
        return `<div class="cat" tabindex="0" ${tipAttr(n, [['var(--s2)', t('spent'), money(v)], ['', '%', p + '%']])}><div class="cat-l"><span>${esc(n)}</span><b>${compact(v)}</b><em>${p}%</em></div><div class="cat-t"><i style="width:${Math.max(2, v / cmax * 100)}%"></i></div></div>`; }).join('') || `<p class="empty">${t('none')}</p>`}</div>
    </div>
  </div>
  <div class="dgrid">
    <div class="panel">
      <div class="panel-h"><p class="ptitle">${t('chart_balance')}</p><div class="legend"><span><i class="sw line" style="background:var(--s3)"></i>${t('balance')}</span></div></div>
      <div class="chart" id="chBal" style="height:230px"></div>
    </div>
    <div class="panel">
      <div class="panel-h"><p class="ptitle">${t('chart_cal')}</p>
        <div class="scale"><span>${t('less')}</span><i style="background:var(--cal0)"></i><i style="background:color-mix(in oklab,var(--s2) 30%,var(--panel))"></i><i style="background:color-mix(in oklab,var(--s2) 60%,var(--panel))"></i><i style="background:var(--s2)"></i><span>${t('more')}</span></div></div>
      <div class="panel-b"><div class="cal">
        ${wk.map(w => `<span class="cal-w">${esc(w)}</span>`).join('')}
        ${'<span></span>'.repeat(lead)}
        ${dayData.map((x, k) => { const p = x.o ? 22 + 78 * x.o / dmax : 0; const future = x.d > today;
          return `<div class="cal-c ${x.d === today ? 'today' : ''} ${future ? 'fut' : ''} ${p > 60 ? 'inv' : ''}" tabindex="0" style="--i:${k};background:${p ? `color-mix(in oklab,var(--s2) ${p.toFixed(0)}%,var(--panel))` : 'var(--cal0)'}" ${tipAttr(x.d, [['var(--s2)', t('spent'), money(x.o)], ['var(--s1)', t('earned'), money(x.i)]])}>${k + 1}</div>`; }).join('')}
      </div></div>
    </div>
  </div>
  <div class="grid2">
    <div class="panel">
      <div class="panel-h"><p class="ptitle">${t('biggest')}</p></div>
      <div class="panel-b list">${big.map(x => `<div class="li"><span class="eic out sm" aria-hidden="true">${catIc(x.cat)}</span><div class="li-m"><b>${esc(catName(x.cat))}</b><span class="muted">${esc(x.date)}${x.note ? ' · ' + esc(x.note) : ''}</span><div class="cat-t thin"><i style="width:${x.amount / bmax * 100}%"></i></div></div><b class="li-v">−${fmt(x.amount)}</b></div>`).join('') || `<p class="empty">${t('none')}</p>`}</div>
    </div>
    <div class="panel">
      <div class="panel-h"><p class="ptitle">${t('recent')}</p><a href="#entries" class="link">${t('see_all')} →</a></div>
      <div class="panel-b list">${recent.map(x => `<div class="li"><span class="eic ${x.type} sm" aria-hidden="true">${catIc(x.cat)}</span><div class="li-m"><b>${esc(catName(x.cat))}</b><span class="muted">${esc(x.date)} · ${x.type === 'in' ? t('inc') : t('exp')}${x.note ? ' · ' + esc(x.note) : ''}</span></div><b class="li-v">${x.type === 'in' ? '+' : '−'}${fmt(x.amount)}</b></div>`).join('') || `<p class="empty">${t('no_data')}</p>`}</div>
    </div>
  </div>`;
}

// Charts that need the real width are drawn after the HTML is in place
function drawCharts() {
  const { months, cur } = stats();
  const c12 = $('ch12'); if (c12) drawBars(c12, months);
  const cb = $('chBal'); if (cb) drawBalance(cb, cur.L);
}
function axisY(min, max, n = 4) {
  const step = niceStep((max - min) / n || 1);
  const top = Math.ceil(max / step) * step || step, bot = Math.floor(min / step) * step;
  const ticks = []; for (let v = bot; v <= top + step / 2; v += step) ticks.push(v);
  return { top, bot, ticks };
}
// Bar with 4px rounded data-end, square at the baseline
function barPath(x, y0, y1, w) {
  const h = Math.abs(y0 - y1); if (h < 0.5) return '';
  const r = Math.min(4, w / 2, h), up = y1 < y0, yt = Math.min(y0, y1), yb = Math.max(y0, y1);
  return up
    ? `M${x},${yb}V${yt + r}Q${x},${yt} ${x + r},${yt}H${x + w - r}Q${x + w},${yt} ${x + w},${yt + r}V${yb}Z`
    : `M${x},${yt}V${yb - r}Q${x},${yb} ${x + r},${yb}H${x + w - r}Q${x + w},${yb} ${x + w},${yb - r}V${yt}Z`;
}
function drawBars(el, months) {
  const W = el.clientWidth, H = el.clientHeight, m = { l: 50, r: 30, t: 14, b: 30 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const nets = months.map(x => x.i - x.o);
  const { top, bot, ticks } = axisY(Math.min(0, ...nets), Math.max(1, ...months.map(x => Math.max(x.i, x.o)), ...nets));
  const y = v => m.t + (top - v) / (top - bot) * ih;
  const gw = iw / 12, bw = Math.max(3, Math.min(16, (gw - 10) / 2));
  const cx = k => m.l + k * gw + gw / 2;
  const narrow = W < 520;
  let s = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(t('chart_12'))}">`;
  s += `<rect x="${cx(11) - gw / 2 + 2}" y="${m.t - 6}" width="${gw - 4}" height="${ih + 6}" rx="6" fill="var(--sel)"/>`;
  ticks.forEach(v => { s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? 'var(--axis)' : 'var(--grid)'}" stroke-width="1"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end" class="tick">${compact(v)}</text>`; });
  months.forEach((x, k) => {
    const dl = `style="animation-delay:${k * 45}ms"`;
    s += `<path class="bar" ${dl} d="${barPath(cx(k) - bw - 1, y(0), y(x.i), bw)}" fill="var(--s1)"/><path class="bar" ${dl} d="${barPath(cx(k) + 1, y(0), y(x.o), bw)}" fill="var(--s2)"/>`;
    if (!narrow || k % 2 === 1) s += `<text x="${cx(k)}" y="${H - 9}" text-anchor="middle" class="tick ${k === 11 ? 'on' : ''}">${esc(shortMonth(x.m))}</text>`;
  });
  const pts = nets.map((v, k) => `${cx(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  s += `<polyline class="draw" pathLength="1" points="${pts}" fill="none" stroke="var(--s3)" stroke-width="2" stroke-linejoin="round"/>`;
  nets.forEach((v, k) => { s += `<circle class="pop" style="animation-delay:${600 + k * 60}ms" cx="${cx(k)}" cy="${y(v)}" r="${k === 11 ? 5 : 3.5}" fill="var(--s3)" stroke="var(--panel)" stroke-width="2"/>`; });
  s += `<text x="${cx(11) + 9}" y="${y(nets[11]) - 8}" class="dlabel">${compact(nets[11])}</text>`;
  months.forEach((x, k) => {
    s += `<rect class="hit" x="${m.l + k * gw}" y="0" width="${gw}" height="${H}" fill="transparent" tabindex="0" data-month="${x.m}" ${tipAttr(monthName(x.m), [['var(--s1)', t('inc'), money(x.i)], ['var(--s2)', t('exp'), money(x.o)], ['var(--s3)', t('net_short'), signed(x.i - x.o) + ' ₭']])}/>`;
  });
  el.innerHTML = s + '</svg>';
  el.querySelectorAll('[data-month]').forEach(r => { r.onclick = () => setMonth(r.dataset.month); r.onkeydown = e => { if (e.key === 'Enter') setMonth(r.dataset.month); }; });
}
function drawBalance(el, L) {
  const W = el.clientWidth, H = el.clientHeight, m = { l: 50, r: 40, t: 16, b: 28 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const dim = daysIn(month), D = daysSoFar();
  const cum = []; let run = 0;
  for (let d = 1; d <= D; d++) { const k = `${month}-${String(d).padStart(2, '0')}`; L.filter(x => x.date === k).forEach(x => { run += x.type === 'in' ? x.amount : -x.amount; }); cum.push(run); }
  const { top, bot, ticks } = axisY(Math.min(0, ...cum), Math.max(1, ...cum));
  const x = d => m.l + (d - 1) / Math.max(1, dim - 1) * iw, y = v => m.t + (top - v) / (top - bot) * ih;
  const line = cum.map((v, k) => `${x(k + 1).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  let s = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(t('chart_balance'))}"><defs><linearGradient id="gBal" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--s3)" stop-opacity=".28"/><stop offset="1" stop-color="var(--s3)" stop-opacity="0"/></linearGradient></defs>`;
  ticks.forEach(v => { s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? 'var(--axis)' : 'var(--grid)'}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end" class="tick">${compact(v)}</text>`; });
  [1, 8, 15, 22, dim].forEach(d => { s += `<text x="${x(d)}" y="${H - 8}" text-anchor="middle" class="tick">${d}</text>`; });
  if (cum.length > 1) s += `<polygon class="fadein" points="${x(1)},${y(0)} ${line} ${x(D)},${y(0)}" fill="url(#gBal)"/>`;
  s += `<polyline class="draw" pathLength="1" points="${line}" fill="none" stroke="var(--s3)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<circle class="pop" style="animation-delay:1.3s" cx="${x(D)}" cy="${y(run)}" r="5" fill="var(--s3)" stroke="var(--panel)" stroke-width="2"/><text x="${Math.min(x(D) + 9, W - 4)}" y="${y(run) - 9}" text-anchor="${x(D) + 40 > W ? 'end' : 'start'}" class="dlabel">${compact(run)}</text>`;
  s += `<line id="xh" x1="0" x2="0" y1="${m.t}" y2="${m.t + ih}" stroke="var(--axis)" visibility="hidden"/><circle id="xd" r="5" fill="var(--s3)" stroke="var(--panel)" stroke-width="2" visibility="hidden"/>`;
  el.innerHTML = s + '</svg>';
  const svg = el.firstChild, xh = svg.querySelector('#xh'), xd = svg.querySelector('#xd');
  svg.onpointermove = e => {
    const r = svg.getBoundingClientRect();
    const d = Math.max(1, Math.min(D, Math.round((e.clientX - r.left - m.l) / iw * (dim - 1)) + 1));
    const k = `${month}-${String(d).padStart(2, '0')}`, dayL = L.filter(z => z.date === k);
    xh.setAttribute('x1', x(d)); xh.setAttribute('x2', x(d)); xh.setAttribute('visibility', 'visible');
    xd.setAttribute('cx', x(d)); xd.setAttribute('cy', y(cum[d - 1])); xd.setAttribute('visibility', 'visible');
    e.tipShown = true;
    showTip(tipHtml(k, [['var(--s3)', t('balance'), signed(cum[d - 1]) + ' ₭'], ['var(--s1)', t('earned'), money(sumT(dayL, 'in'))], ['var(--s2)', t('spent'), money(sumT(dayL, 'out'))]]), e.clientX, e.clientY);
  };
  svg.onpointerleave = () => { xh.setAttribute('visibility', 'hidden'); xd.setAttribute('visibility', 'hidden'); hideTip(); };
}

/* ---------- Tooltip ---------- */
function showTip(html, cx, cy) {
  const tip = $('tip'); tip.innerHTML = html; tip.hidden = false;
  const r = tip.getBoundingClientRect();
  let L = cx + 14, T = cy + 14;
  if (L + r.width > innerWidth - 8) L = cx - r.width - 14;
  if (T + r.height > innerHeight - 8) T = cy - r.height - 14;
  tip.style.left = Math.max(8, L) + 'px'; tip.style.top = Math.max(8, T) + 'px';
}
const hideTip = () => { $('tip').hidden = true; };
document.addEventListener('pointermove', e => {
  if (e.tipShown) return;
  const el = e.target.closest && e.target.closest('[data-tip]');
  if (el) showTip(el.dataset.tip, e.clientX, e.clientY); else hideTip();
});
document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) { const r = el.getBoundingClientRect(); showTip(el.dataset.tip, r.left + r.width / 2, r.bottom); } });
document.addEventListener('focusout', hideTip);
document.addEventListener('scroll', hideTip, { passive: true });

function setMonth(m) { if (!/^\d{4}-\d{2}$/.test(m)) return; month = m; editId = null; listenYear(); render(true); }
function bindDash() {
  $('fmonth').onchange = ev => setMonth(ev.target.value);
  if ($('fbook')) $('fbook').onchange = ev => setBook(ev.target.value);
}

/* ---------- Plan: money I have, monthly budget, savings goals ---------- */
// One document per person: /cashPlans/{uid} = { accounts: [], budgets: {cat: amount}, goals: [] }. Saved on every change.
let planUnsub = null, planKey = null, armedSuggest = false;
const EMPTY_PLAN = () => ({ accounts: [], budgets: {}, goals: [] });
function listenPlan() {
  if (planUnsub && planKey === book) return;
  if (planUnsub) planUnsub();
  planUnsub = null; planKey = book; S.plan = null;
  if (!book || book === 'all') return;
  planUnsub = onSnapshot(doc(db, 'cashPlans', book), s => {
    S.plan = s.exists() ? { ...EMPTY_PLAN(), ...s.data() } : EMPTY_PLAN();
    render();
  }, () => { S.plan = S.plan || EMPTY_PLAN(); render(); });
}
async function savePlan(p) {
  // Render after the browser has moved focus (Tab), so the cursor lands in the next field
  S.plan = p; setTimeout(() => render(true), 0);
  try {
    await setDoc(doc(db, 'cashPlans', book), { accounts: p.accounts, budgets: p.budgets, goals: p.goals, rates: { ...DEF_RATES, ...(p.rates || {}) }, updatedAt: Date.now(), updatedBy: S.me.uid });
  } catch (e) { toast(t('save_failed')); }
}
// Entries are linked to a bank / cash place in My assets: income adds to it, an expense takes it off.
// Editing or deleting an entry first undoes its old effect. Entry + plan are written in one batch.
const linkable = () => (book !== 'all' && S.plan ? S.plan.accounts.filter(a => grp(a) !== 'debtor') : []);
const methodOf = a => (grp(a) === 'cash' ? 'Cash' : 'Bank');
// Change to the linked place, in the place's currency (acctAmt is stored on the entry so undo is exact)
const effect = x => (x.type === 'in' ? 1 : -1) * (x.acctAmt != null ? Number(x.acctAmt) : x.orig != null ? x.orig : x.amount);
// Amount of an entry (typed amount + currency) in a place's currency
const amtFor = (amount, cur, a) => conv(amount, cur, curOf(a));
// Works for bank / cash and for debtors (income the customer has not paid yet raises what they owe)
function moveMoney(accounts, id, delta) {
  const a = id && accounts.find(x => x.id === id);
  if (!a) return false;
  a.amount = roundC((Number(a.amount) || 0) + delta, curOf(a));
  return true;
}
// After undo / redo: a debtor that no longer owes anything and never paid is removed; never owe less than was repaid
const tidy = accounts => accounts.filter(a => grp(a) !== 'debtor' || Number(a.amount) > 0 || num0(a.repaid) > 0)
  .map(a => (grp(a) === 'debtor' && Number(a.amount) < num0(a.repaid) ? { ...a, amount: num0(a.repaid) } : a));
// Entries of this book that do not change any bank / cash amount yet (made before linking, or "Not linked")
const ncHidden = () => { try { return new Set(JSON.parse(localStorage.getItem('cash-nc-' + book)) || []); } catch (e) { return new Set(); } };
function unlinked() {
  if (book === 'all' || !S.plan || !S.all) return null;
  const L = linkable(); if (!L.length) return null;
  const hid = ncHidden();
  const E = S.all.filter(e => !e.acct && (e.owner || '') === book && !hid.has(e.id));
  if (!E.length) return null;
  const cash = L.find(a => grp(a) === 'cash') || L[0], bank = L.find(a => grp(a) === 'bank') || L[0];
  const sum = ty => E.filter(e => e.type === ty).reduce((s, e) => s + num0(e.amount), 0);
  return { E, cash, bank, i: sum('in'), o: sum('out') };
}
let ncArmed = false, linkPick = false;
function unlinkedHtml() {
  const U = unlinked(); if (!U) return '';
  const nm = a => esc(a.name || t('k_' + (a.kind || 'bank')));
  return `<div class="ncbar" role="status"><div class="nc-text"><b>⚠ ${t('nc_title', { n: U.E.length })}</b>
    <span class="small muted">${t('nc_sub', { i: money(U.i), o: money(U.o) })} ${t('nc_how', { c: nm(U.cash), b: nm(U.bank) })}</span></div>
    <div class="toolbar"><button class="btn small" id="ncHide">${t('nc_hide')}</button><button class="btn primary small ${ncArmed ? 'armed' : ''}" id="ncBtn">${ncArmed ? t('nc_confirm') : t('nc_btn')}</button></div></div>`;
}
function bindUnlinked() {
  const b = $('ncBtn'); if (!b) return;
  $('ncHide').onclick = () => {
    const U = unlinked(); if (!U) return;
    const hid = ncHidden(); U.E.forEach(e => hid.add(e.id));
    try { localStorage.setItem('cash-nc-' + book, JSON.stringify([...hid])); } catch (e) {}
    render(true);
  };
  b.onclick = async () => {
    if (!ncArmed) { ncArmed = true; render(true); setTimeout(() => { if (ncArmed) { ncArmed = false; render(true); } }, 5000); return; }
    ncArmed = false; b.disabled = true;
    const U = unlinked(); if (!U) return;
    const E = U.E.slice(0, 400); // one batch holds at most 500 writes
    let accounts = S.plan.accounts.map(a => ({ ...a }));
    const batch = writeBatch(db);
    E.forEach(e => {
      const to = e.method === 'Cash' ? U.cash : U.bank;
      const { id, orig, ...rest } = e;
      const acctAmt = amtFor(orig, e.cur, to);
      batch.set(doc(db, 'cashbook', id), { ...rest, amount: orig, acct: to.id, acctAmt, by: S.me.uid, byName: myName(), updatedAt: Date.now() });
      moveMoney(accounts, to.id, (e.type === 'in' ? 1 : -1) * acctAmt);
    });
    accounts = tidy(accounts);
    batch.set(doc(db, 'cashPlans', book), planDoc(accounts));
    try { await batch.commit(); toast(t('nc_done', { n: E.length })); } catch (err) { toast(t('save_failed')); b.disabled = false; }
  };
}
const planDoc = accounts => ({ accounts, budgets: S.plan.budgets, goals: S.plan.goals, rates: rates(), updatedAt: Date.now(), updatedBy: S.me.uid });
let lastAcct = null, lastCur = 'LAK';
const newId = () => Math.random().toString(36).slice(2, 9);
const num0 = v => Math.max(0, Number(v) || 0);
const monthsBetween = (a, b) => { const [y1, m1] = a.split('-').map(Number), [y2, m2] = b.split('-').map(Number); return (y2 - y1) * 12 + (m2 - m1); };
const roundUp = (n, step) => Math.ceil(n / step) * step;
const status = (kind, label) => `<span class="st ${kind}"><b aria-hidden="true">${{ ok: '✓', warn: '!', bad: '✕' }[kind]}</b>${esc(label)}</span>`;

// Asset groups. Older plans used kinds saving/other: they count as "In bank".
const grp = a => a.kind === 'cash' ? 'cash' : a.kind === 'debtor' ? 'debtor' : 'bank';
const owedBy = a => Math.max(0, num0(a.amount) - num0(a.repaid));
function debtStatus(a) {
  if (owedBy(a) <= 0) return ['ok', t('paid_back')];
  if (!a.due) return [null, t('no_due')];
  const d = Math.round((new Date(a.due + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / 864e5);
  if (d < 0) return ['bad', t('overdue', { d: -d })];
  if (d === 0) return ['warn', t('due_today')];
  if (d <= 7) return ['warn', t('due_in', { d })];
  return [null, t('due_on', { d: a.due })];
}
const GROUPS = [
  { k: 'bank', color: 'var(--s1)', icon: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20.5h18"/>' },
  { k: 'cash', color: 'var(--s3)', icon: '<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5h.01M18 14.5h.01"/>' },
  { k: 'debtor', color: 'var(--s2)', icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2.8 20c.6-3.4 3-5.5 6.2-5.5 1.5 0 2.8.4 3.9 1.2"/><path d="M21 17h-6M18 14l-3 3 3 3"/>' },
];
let assetTab = 'bank', lendOpen = false, repayOpen = null;
const initials = n => (n || '?').trim().split(/\s+/).map(w => [...w][0] || '').join('').slice(0, 2).toUpperCase() || '?';
// Bank and cash places, for "taken from" / "put into"
const placeOptions = (P, sel) => P.accounts.filter(a => grp(a) !== 'debtor').map(a => `<option value="${esc(a.id)}" ${a.id === sel ? 'selected' : ''}>${esc(a.name)} · ${moneyC(a.amount, curOf(a))}</option>`).join('') + `<option value="">${t('not_tracked')}</option>`;

function assetsHtml(X) {
  const P = X.P, G = X.G, tot = X.assets;
  const list = P.accounts.filter(a => grp(a) === assetTab);
  const seg = GROUPS.filter(g => G[g.k] > 0).map(g => {
    const p = G[g.k] / tot * 100;
    return `<i tabindex="0" style="flex:${G[g.k]};background:${g.color}" ${tipAttr(t('g_' + g.k), [[g.color, t('amount'), money(G[g.k])], ['', '%', Math.round(p) + '%']])}>${p >= 12 ? `<span>${Math.round(p)}%</span>` : ''}</i>`;
  }).join('');
  const cards = GROUPS.map(g => { const n = P.accounts.filter(a => grp(a) === g.k && (g.k !== 'debtor' || owedBy(a) > 0)).length; const on = assetTab === g.k;
    return `<button class="acard ${on ? 'on' : ''}" role="tab" aria-selected="${on}" data-atab="${g.k}" style="--c:${g.color}">
      <span class="aicon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g.icon}</svg></span>
      <span class="aname">${t('g_' + g.k)}</span>
      <span class="aval"><span data-count="${Math.round(G[g.k])}">${fmt(G[g.k])}</span><small> ₭</small></span>
      <span class="asub">${t('n_' + g.k, { n })}${tot ? ' · ' + Math.round(G[g.k] / tot * 100) + '%' : ''}</span>
      ${g.k === 'debtor' && X.overdue.length ? `<span class="abadge">${X.overdue.length} ${t('overdue_short')}</span>` : ''}
    </button>`; }).join('');
  let body;
  if (assetTab !== 'debtor') {
    const color = GROUPS.find(g => g.k === assetTab).color;
    body = list.map(a => `<div class="arow">
        <span class="adot" style="background:${color}"></span>
        <input class="aname-in" id="an-${a.id}" data-a="${a.id}" data-f="name" maxlength="60" value="${esc(a.name)}" aria-label="${esc(t('place'))}">
        ${assetTab === 'bank' ? `<select id="ak-${a.id}" data-a="${a.id}" data-f="kind" aria-label="${esc(t('kind'))}">${['bank', 'saving', 'other'].map(k => `<option value="${k}" ${a.kind === k ? 'selected' : ''}>${t('k_' + k)}</option>`).join('')}</select>` : ''}
        <input class="money" id="aa-${a.id}" data-a="${a.id}" data-f="amount" type="number" min="0" step="any" inputmode="decimal" value="${num0(a.amount)}" aria-label="${esc(t('amount'))}">
        ${curSelect('ac-' + a.id, curOf(a), `data-a="${a.id}" data-f="cur"`)}
        <button class="btn small" data-adel="${a.id}" aria-label="${esc(t('remove'))}">✕</button></div>`).join('') || `<p class="empty">${t('no_' + assetTab)}</p>`;
    body += `<div class="toolbar"><button class="btn" id="addAsset">+ ${t('add_' + assetTab)}</button></div>`;
  } else {
    const sorted = [...list].sort((a, b) => (owedBy(b) > 0) - (owedBy(a) > 0) || (a.due || '9999').localeCompare(b.due || '9999'));
    body = `<div class="toolbar" style="justify-content:space-between"><span class="muted small" style="flex:1;min-width:200px">${t('lend_hint')}</span><button class="btn primary" id="lendBtn">${lendOpen ? t('cancel') : '+ ' + t('lend')}</button></div>`;
    if (lendOpen) body += `<form class="form lend" id="lendForm">
        <label>${t('who')}<input id="d-name" required maxlength="60"></label>
        <label>${t('lent_amt')}<span class="inrow"><input id="d-amt" type="number" min="0" step="any" inputmode="decimal" required>${curSelect('d-cur', 'LAK')}</span></label>
        <label>${t('from_acct')}<select id="d-from">${placeOptions(P)}</select></label>
        <label>${t('lent_on')}<input id="d-lent" type="date" value="${todayISO()}"></label>
        <label>${t('due')}<input id="d-due" type="date"></label>
        <label>${t('note')}<input id="d-note" maxlength="120"></label>
        <div class="toolbar"><button class="btn primary" type="submit">${t('save_loan')}</button></div>
        <span class="err" id="d-err"></span></form>`;
    body += sorted.map(a => {
      const owe = owedBy(a), lent = num0(a.amount), rep = Math.min(lent, num0(a.repaid)), [k, label] = debtStatus(a), dc = curOf(a);
      return `<div class="debtor ${owe <= 0 ? 'paid' : ''} ${k === 'bad' ? 'late' : ''}">
        <div class="av" aria-hidden="true">${esc(initials(a.name))}</div>
        <div class="d-main">
          <input class="d-name" id="an-${a.id}" data-a="${a.id}" data-f="name" maxlength="60" value="${esc(a.name)}" aria-label="${esc(t('who'))}">
          <div class="d-meta"><span>${t('lent_on')} ${esc(a.lentOn || '—')}</span><label>${t('due')} <input type="date" id="ad-${a.id}" data-a="${a.id}" data-f="due" value="${esc(a.due || '')}"></label>${a.note ? `<span>${esc(a.note)}</span>` : ''}</div>
          <div class="pbar debt" title="${esc(t('repaid_col'))}"><i style="width:${lent ? rep / lent * 100 : 0}%"></i></div>
          <div class="d-nums"><span>${t('lent_col')} <b>${moneyC(lent, dc)}</b></span><span>${t('repaid_col')} <b>${moneyC(rep, dc)}</b></span></div>
        </div>
        <div class="d-side">
          <span class="eyebrow">${t('still_owes')}</span>
          <b class="d-owe">${dc === 'USD' ? '$' + fmtC(owe, dc) : fmtC(owe, dc)}<small>${dc === 'USD' ? '' : ' ' + CURS[dc].sym}</small></b>${dc === 'LAK' || !owe ? '' : `<span class="muted small">≈ ${money(owe * rateOf(dc))}</span>`}
          ${k ? status(k, label) : `<span class="muted small">${esc(label)}</span>`}
          <div class="toolbar">${owe > 0 ? `<button class="btn small primary" data-repay="${a.id}">${t('record_pay')}</button>` : ''}<button class="btn small" data-adel="${a.id}" aria-label="${esc(t('remove'))}">✕</button></div>
        </div>
        ${repayOpen === a.id ? `<form class="repay" data-rform="${a.id}">
          <label>${t('pay_amt')} (${CURS[dc].sym})<input id="r-amt" type="number" min="0" max="${owe}" step="any" inputmode="decimal" value="${owe}" required></label>
          <label>${t('to_acct')}<select id="r-to">${placeOptions(P)}</select></label>
          <button class="btn primary" type="submit">${t('ok')}</button><button class="btn" type="button" data-rcancel>${t('cancel')}</button></form>` : ''}
      </div>`; }).join('') || (lendOpen ? '' : `<p class="empty">${t('no_debtor')}</p>`);
  }
  return `<section class="assets">
    <div class="assets-top">
      <div><span class="eyebrow">${t('assets_title')}</span><div class="hero-n eh-n"><span data-count="${Math.round(tot)}">${fmt(tot)}</span><small> ₭</small></div>
        <div class="hero-sub">${t('spendable')} <b>${money(X.now)}</b>${G.debtor ? ` · ${t('g_debtor')} <b>${money(G.debtor)}</b>` : ''}</div>
        ${curBreakdown(P)}</div>
      <div class="legend">${GROUPS.map(g => `<span><i class="sw" style="background:${g.color}"></i>${t('g_' + g.k)}</span>`).join('')}</div>
    </div>
    ${tot ? `<div class="segbar" role="img" aria-label="${esc(GROUPS.map(g => t('g_' + g.k) + ' ' + money(G[g.k])).join(', '))}">${seg}</div>` : `<p class="muted small" style="margin:0">${t('assets_note')}</p>`}
    <div class="acards" role="tablist">${cards}</div>
    <div class="alist" role="tabpanel">${body}</div>
    <div class="rates"><span class="eyebrow">💱 ${t('rates')}</span>
      ${Object.keys(DEF_RATES).map(c => `<label>${c === 'USD' ? '$1' : '1 ' + CURS[c].sym} =<input class="money" id="rate-${c}" data-rate="${c}" type="number" min="0" step="any" inputmode="decimal" value="${rateOf(c)}"> ₭</label>`).join('')}
      <span class="muted small">${t('rates_note')}</span></div>
  </section>`;
}
// What I have in each currency (bank + cash + still owed to me), shown only when more than LAK is used
function curBreakdown(P) {
  const by = {};
  P.accounts.forEach(a => { const c = curOf(a), v = grp(a) === 'debtor' ? owedBy(a) : num0(a.amount); if (v) by[c] = (by[c] || 0) + v; });
  const keys = Object.keys(CURS).filter(c => by[c]);
  if (!keys.some(c => c !== 'LAK')) return '';
  return `<div class="curs">${keys.map(c => `<span class="curchip"><b>${moneyC(by[c], c)}</b>${c === 'LAK' ? '' : `<small>≈ ${money(by[c] * rateOf(c))}</small>`}</span>`).join('')}</div>`;
}

/* ---------- Daily money calculator ---------- */
// "I have M; it must last until a date; I want to keep K" -> max per day = (M + income − bills − K) / days
// "If I spend S per day"                               -> I keep = M + income − bills − S × days
let daily = null, dailyBook = null;
const DAY = 864e5;
const endOfMonth = () => `${thisMonth()}-${String(daysIn(thisMonth())).padStart(2, '0')}`;
const addDaysISO = n => iso(new Date(Date.now() + n * DAY));
function dailyState(X) {
  if (!daily || dailyBook !== book) {
    dailyBook = book;
    let saved = null; try { saved = JSON.parse(localStorage.getItem('cash-daily-' + book)); } catch (e) {}
    daily = { money: X.now, moneyAuto: true, until: endOfMonth(), income: 0, bills: 0, keep: 0, perDay: null, ...(saved || {}) };
    if (!daily.from) daily.from = todayISO();
  }
  // Auto: the money is bank + cash from My assets, which linked entries already update.
  // Typed by hand: "from" is the day it was typed; entries since then are added / taken off.
  if (daily.moneyAuto) daily.money = X.now;
  if (!daily.until || daily.until < todayISO()) daily.until = endOfMonth();
  daily.usual = X.avgOut / 30.4;
  return daily;
}
// Expenses from the entries (this person's book), from day a to day b inclusive
const sumBetween = (ty, a, b, linkedOnly) => (S.all || []).reduce((s, e) => s + (e.type === ty && e.date >= a && e.date <= b && (!linkedOnly || e.acct) ? num0(e.amount) : 0), 0);
function dailyCalc(D) {
  const today = todayISO(), yday = addDaysISO(-1);
  const days = Math.max(1, Math.round((new Date(D.until + 'T00:00:00') - new Date(today + 'T00:00:00')) / DAY) + 1);
  const spentToday = sumBetween('out', today, today);
  let spentBefore = 0, gotSince = 0, base;
  if (D.moneyAuto) {
    // Bank + cash already had today's linked expenses taken off: add them back to get the money at the start of today
    base = num0(D.money) + sumBetween('out', today, today, true);
  } else {
    const from = D.from || today;
    spentBefore = from < today ? sumBetween('out', from, yday) : 0;
    gotSince = sumBetween('in', from, today);
    base = num0(D.money) - spentBefore + gotSince;
  }
  // Money at the start of today (plus any income received today)
  const avail = base + num0(D.income) - num0(D.bills);
  const maxPerDay = Math.max(0, (avail - num0(D.keep)) / days);
  const per = D.perDay == null ? Math.floor(maxPerDay / 1000) * 1000 : num0(D.perDay);
  // Today counts what was really spent if that is more than the daily amount
  const keepRes = avail - Math.max(per, spentToday) - per * (days - 1);
  const lasts = per > 0 && keepRes < 0 ? Math.floor(Math.max(0, avail) / per) : null;
  return { days, avail, maxPerDay, per, keepRes, lasts, spentBefore, gotSince, spentToday, leftToday: per - spentToday };
}
function saveDaily() { try { const { usual, ...d } = daily; localStorage.setItem('cash-daily-' + book, JSON.stringify(d)); } catch (e) {} }
// "Today" card: daily amount vs what the entries say was spent today
function todayHtml(C, link) {
  const over = C.leftToday < 0, pct = C.per > 0 ? Math.min(100, C.spentToday / C.per * 100) : (C.spentToday > 0 ? 100 : 0);
  // Ring: how much of today's amount is used
  const R = 50, CIRC = 2 * Math.PI * R, len = pct / 100 * CIRC;
  return `<div class="dtoday ${over ? 'over' : ''}">
    <div class="dt-ring" role="img" aria-label="${esc(t('d_used_today'))} ${fmt(C.spentToday)} / ${fmt(C.per)} ₭">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}" class="dt-trk"/>${len > 0 ? `<circle cx="60" cy="60" r="${R}" class="dt-arc" stroke-dasharray="${len.toFixed(1)} ${CIRC.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ''}</svg>
      <div class="dt-center"><b>${Math.round(pct)}%</b><small>${t('dt_used')}</small></div>
    </div>
    <div class="dt-side">
      <div class="dt-top"><span class="eyebrow">📅 ${t('d_today')} · ${esc(todayISO())}</span>${link ? `<a class="btn small" href="#plan">${t('d_open_plan')} →</a>` : ''}</div>
      <div class="dt-nums">
        <div><span class="muted small">${t('d_left_today')}</span><b class="dt-left ${over ? 'negt' : ''}">${signed(C.leftToday)}<small> ₭</small></b></div>
        <div><span class="muted small">${t('d_used_today')}</span><b>${fmt(C.spentToday)}<small> ₭</small></b></div>
        <div><span class="muted small">${t('d_limit')}</span><b>${fmt(C.per)}<small> ₭</small></b></div>
      </div>
      ${over ? status('bad', t('d_over_today', { x: money(-C.leftToday) })) : ''}
    </div>
  </div>`;
}
// Shown on the Entries page when a plan exists for this book and the current month is open
function todayCard() {
  if (book === 'all' || !S.plan || S.all == null || month !== thisMonth()) return '';
  const D = dailyState(planStats());
  return todayHtml(dailyCalc(D), true);
}
function dailyHtml(X) {
  const D = dailyState(X);
  const inp = (id, key, label) => `<label>${label}<input class="money" id="${id}" type="number" min="0" step="1000" inputmode="numeric" value="${num0(D[key])}"></label>`;
  return `<section class="panel daily">
    <div class="panel-h"><p class="ptitle">🧮 ${t('daily_title')}</p><span class="muted small">${t('daily_sub')}</span></div>
    <div class="daily-grid">
      <div class="daily-in">
        <label>${t('d_money')}<span class="inrow"><input class="money" id="dl-money" type="number" min="0" step="1000" inputmode="numeric" value="${num0(D.money)}"><button type="button" class="btn small ${D.moneyAuto ? 'on' : ''}" id="dl-reset">${t('d_use_mine')}</button></span></label>
        <span class="small muted" id="dl-since"></span>
        <label>${t('d_until')}<input id="dl-until" type="date" min="${todayISO()}" value="${esc(D.until)}"></label>
        <div class="chips">${[7, 14, 30].map(n => `<button type="button" class="chip" data-dl-days="${n}">${t('d_days', { n })}</button>`).join('')}<button type="button" class="chip" data-dl-days="eom">${t('d_eom')}</button></div>
        ${inp('dl-income', 'income', t('d_income'))}
        ${inp('dl-bills', 'bills', t('d_bills'))}
        ${inp('dl-keep', 'keep', t('d_keep'))}
      </div>
      <div class="daily-out">
        <div id="dl-today"></div>
        <div class="dres">
          <span class="eyebrow">${t('d_can_spend')}</span>
          <div class="dbig"><b id="dl-max">0</b><small> ₭ / ${t('d_day')}</small></div>
          <span class="small" id="dl-max-sub"></span>
        </div>
        <div class="dres sim">
          <div class="simhead"><span class="eyebrow">${t('d_if_spend')}</span><button type="button" class="btn small" id="dl-usemax">${t('d_set_max')}</button></div>
          <div class="simrow"><input type="range" id="dl-slider" min="0" step="1000" aria-label="${esc(t('d_if_spend'))}"><input class="money" id="dl-per" type="number" min="0" step="1000" inputmode="numeric" aria-label="${esc(t('d_if_spend'))}"></div>
          <div class="dkeep"><span class="muted small">${t('d_you_keep')}</span><b id="dl-keepres">0</b><small> ₭</small></div>
          <div id="dl-status"></div>
          <span class="muted small" id="dl-usual"></span>
        </div>
      </div>
    </div>
    <div class="chart" id="dl-chart" style="height:190px"></div>
  </section>`;
}
// Updates the numbers and chart in place (no full re-render, so the slider drags smoothly)
function updateDaily() {
  if (!$('dl-max') || !daily) return;
  const D = daily, C = dailyCalc(D);
  $('dl-today').innerHTML = month === thisMonth() ? todayHtml(C, false) : '';
  $('dl-since').textContent = D.moneyAuto ? '🔗 ' + t('d_linked')
    : C.spentBefore > 0 || C.gotSince > 0 ? t('d_spent_since', { d: D.from, x: money(C.spentBefore), y: money(C.gotSince) }) : '';
  $('dl-max').textContent = fmt(C.maxPerDay);
  $('dl-max-sub').innerHTML = C.avail - num0(D.keep) < 0 ? status('bad', t('d_not_enough', { x: money(num0(D.keep) - C.avail), k: money(D.keep) })) : `<span class="muted">${esc(t('d_max_sub', { n: C.days, k: money(D.keep) }))}</span>`;
  const sl = $('dl-slider'), per = $('dl-per');
  sl.max = roundUp(Math.max(C.maxPerDay * 2, D.usual * 2, C.per * 1.2, 50000), 10000);
  sl.value = C.per; if (document.activeElement !== per) per.value = C.per;
  sl.style.setProperty('--p', Math.min(100, C.per / sl.max * 100) + '%');
  sl.style.setProperty('--m', Math.min(100, C.maxPerDay / sl.max * 100) + '%');
  const kr = $('dl-keepres'); kr.textContent = signed(C.keepRes); kr.className = C.keepRes < 0 ? 'negt' : '';
  $('dl-status').innerHTML = C.keepRes < 0 ? status('bad', t('d_runout', { d: addDaysISO(C.lasts), n: C.lasts }))
    : C.keepRes < num0(D.keep) ? status('warn', t('d_below', { x: money(num0(D.keep) - C.keepRes) })) : status('ok', t('d_ok', { x: money(C.keepRes - num0(D.keep)) }));
  $('dl-usual').textContent = D.usual > 0 ? t('d_usual', { u: money(D.usual) }) : '';
  drawDaily($('dl-chart'), D, C);
}
function drawDaily(el, D, C) {
  const W = el.clientWidth, H = el.clientHeight, m = { l: 54, r: 16, t: 14, b: 26 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b, n = C.days;
  const bal = Array.from({ length: n + 1 }, (_, d) => C.avail - C.per * d);
  const { top, bot, ticks } = axisY(Math.min(0, ...bal, num0(D.keep)), Math.max(1, C.avail, num0(D.keep)));
  const x = d => m.l + d / n * iw, y = v => m.t + (top - v) / (top - bot) * ih;
  const line = bal.map((v, d) => `${x(d).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  let s = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(t('d_balance'))}"><defs><linearGradient id="gDl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--s1)" stop-opacity=".25"/><stop offset="1" stop-color="var(--s1)" stop-opacity="0"/></linearGradient></defs>`;
  ticks.forEach(v => { s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? 'var(--axis)' : 'var(--grid)'}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end" class="tick">${compact(v)}</text>`; });
  [0, Math.round(n / 2), n].forEach(d => { s += `<text x="${x(d)}" y="${H - 7}" text-anchor="${d === 0 ? 'start' : d === n ? 'end' : 'middle'}" class="tick">${esc(addDaysISO(d).slice(5))}</text>`; });
  s += `<polygon points="${x(0)},${y(Math.max(0, bot))} ${line} ${x(n)},${y(Math.max(0, bot))}" fill="url(#gDl)"/>`;
  if (num0(D.keep) > 0) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(D.keep)}" y2="${y(D.keep)}" stroke="var(--s3)" stroke-width="2"/><text x="${W - m.r}" y="${y(D.keep) - 6}" text-anchor="end" class="dlabel">${t('d_target')} ${compact(D.keep)}</text>`;
  s += `<polyline class="draw" pathLength="1" points="${line}" fill="none" stroke="var(--s1)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (C.lasts != null && C.lasts < n) s += `<circle cx="${x(C.lasts)}" cy="${y(bal[C.lasts])}" r="5" fill="var(--neg)" stroke="var(--panel)" stroke-width="2"/>`;
  s += `<circle cx="${x(n)}" cy="${y(bal[n])}" r="5" fill="var(--s1)" stroke="var(--panel)" stroke-width="2"/>`;
  s += `<line id="dxh" y1="${m.t}" y2="${m.t + ih}" stroke="var(--axis)" visibility="hidden"/><circle id="dxd" r="5" fill="var(--s1)" stroke="var(--panel)" stroke-width="2" visibility="hidden"/>`;
  el.innerHTML = s + '</svg>';
  const svg = el.firstChild, xh = svg.querySelector('#dxh'), xd = svg.querySelector('#dxd');
  svg.onpointermove = e => {
    const r = svg.getBoundingClientRect(), d = Math.max(0, Math.min(n, Math.round((e.clientX - r.left - m.l) / iw * n)));
    xh.setAttribute('x1', x(d)); xh.setAttribute('x2', x(d)); xh.setAttribute('visibility', 'visible');
    xd.setAttribute('cx', x(d)); xd.setAttribute('cy', y(bal[d])); xd.setAttribute('visibility', 'visible');
    e.tipShown = true;
    showTip(tipHtml(addDaysISO(d), [['var(--s1)', t('d_balance'), signed(bal[d]) + ' ₭'], ['', t('spent'), money(C.per * d)]]), e.clientX, e.clientY);
  };
  svg.onpointerleave = () => { xh.setAttribute('visibility', 'hidden'); xd.setAttribute('visibility', 'hidden'); hideTip(); };
}
function bindDaily(X) {
  if (!$('dl-max')) return;
  const set = (k, v) => { daily[k] = v; saveDaily(); updateDaily(); };
  $('dl-money').oninput = e => { daily.moneyAuto = false; daily.from = todayISO(); $('dl-reset').classList.remove('on'); set('money', num0(e.target.value)); };
  $('dl-reset').onclick = () => { daily.moneyAuto = true; daily.from = todayISO(); $('dl-money').value = X.now; $('dl-reset').classList.add('on'); set('money', X.now); };
  $('dl-until').onchange = e => { if (e.target.value) set('until', e.target.value < todayISO() ? todayISO() : e.target.value); };
  document.querySelectorAll('[data-dl-days]').forEach(b => b.onclick = () => {
    const v = b.dataset.dlDays === 'eom' ? endOfMonth() : addDaysISO(Number(b.dataset.dlDays) - 1);
    $('dl-until').value = v; set('until', v);
  });
  $('dl-income').oninput = e => set('income', num0(e.target.value));
  $('dl-bills').oninput = e => set('bills', num0(e.target.value));
  $('dl-keep').oninput = e => set('keep', num0(e.target.value));
  $('dl-slider').oninput = e => set('perDay', num0(e.target.value));
  $('dl-per').oninput = e => set('perDay', num0(e.target.value));
  $('dl-usemax').onclick = () => { daily.perDay = null; saveDaily(); $('dl-per').value = ''; updateDaily(); };
  updateDaily();
}

function planStats() {
  const P = S.plan || EMPTY_PLAN();
  const { months, cur } = stats();
  // "Usual" = average of the 3 months before the selected one that have entries
  const hist = months.slice(8, 11).filter(x => x.L.length);
  const base = hist.length ? hist : [cur];
  const avgIn = base.reduce((s, x) => s + x.i, 0) / base.length, avgOut = base.reduce((s, x) => s + x.o, 0) / base.length;
  const catAvg = {}; base.forEach(x => x.L.filter(e => e.type === 'out').forEach(e => { catAvg[e.cat] = (catAvg[e.cat] || 0) + e.amount / base.length; }));
  const spent = {}; cur.L.filter(e => e.type === 'out').forEach(e => { spent[e.cat] = (spent[e.cat] || 0) + e.amount; });
  // Assets: bank + cash are spendable; money lent out (debtors) is an asset but not spendable
  const G = { bank: 0, cash: 0, debtor: 0 };
  // Every place counts in LAK at today's rate
  P.accounts.forEach(a => { const g = grp(a); G[g] += (g === 'debtor' ? owedBy(a) : num0(a.amount)) * rateOf(curOf(a)); });
  const now = G.bank + G.cash;
  const overdue = P.accounts.filter(a => grp(a) === 'debtor' && debtStatus(a)[0] === 'bad');
  const inGoals = P.goals.reduce((s, g) => s + num0(g.saved), 0);
  const budgetTotal = Object.values(P.budgets).reduce((s, v) => s + num0(v), 0);
  const isCur = month === thisMonth();
  const stillToSpend = isCur ? Object.entries(P.budgets).reduce((s, [c, v]) => s + Math.max(0, num0(v) - (spent[c] || 0)), 0) : 0;
  const goalNeed = g => { const left = Math.max(0, num0(g.target) - num0(g.saved)); const ml = g.deadline ? Math.max(1, monthsBetween(thisMonth(), g.deadline)) : 12; return left / ml; };
  const needPerMonth = P.goals.reduce((s, g) => s + goalNeed(g), 0);
  return { P, cur, G, assets: now + G.debtor, overdue, avgIn, avgOut, avgKeep: avgIn - avgOut, catAvg, spent, now, inGoals, budgetTotal, stillToSpend, after: now - inGoals - stillToSpend, goalNeed, needPerMonth, hasHist: hist.length > 0, isCur };
}

function plan() {
  const head = pageHead(t('plan_title'), monthTools());
  if (book === 'all') return head + `<div class="panel panel-b callout"><span>${t('plan_pick')}</span></div>`;
  if (!S.plan || S.all == null) return head + `<p class="empty">${t('loading_body')}</p>`;
  const X = planStats(), P = X.P;
  const dim = daysIn(month), pace = X.isCur ? Number(todayISO().slice(8)) / dim : 1;
  // Budget rows: budgeted categories first, then spending that has no budget yet
  const cats = [...Object.keys(P.budgets), ...Object.keys(X.spent).filter(c => !(c in P.budgets))];
  const spentTotal = Object.values(X.spent).reduce((s, v) => s + v, 0);
  const unusedCats = CATS.out.filter(c => !cats.includes(c));
  const lines = cats.map(c => {
    const b = c in P.budgets ? num0(P.budgets[c]) : null, sp = X.spent[c] || 0;
    const r = b ? sp / b : null;
    const kind = b == null ? null : r > 1 ? 'bad' : r >= 0.8 ? 'warn' : 'ok';
    const label = b == null ? t('b_none') : { ok: t('b_ok'), warn: t('b_near'), bad: t('b_over') }[kind];
    return `<tr>
      <td><b>${esc(catName(c))}</b></td>
      <td class="num"><input class="money" type="number" min="0" step="1000" inputmode="numeric" id="b-${esc(c)}" data-b="${esc(c)}" value="${b == null ? '' : b}" placeholder="—" aria-label="${esc(t('budget') + ' ' + catName(c))}"></td>
      <td class="num">${fmt(sp)}</td>
      <td class="num">${b == null ? '—' : sp > b ? `<span class="negt">${esc(t('over_by', { x: fmt(sp - b) }))}</span>` : fmt(b - sp)}</td>
      <td class="barcell"><div class="pbar ${kind || 'none'}"><i style="width:${b ? Math.min(100, sp / b * 100) : 0}%"></i>${b && X.isCur ? `<em style="left:${pace * 100}%" title="${esc(t('pace'))}"></em>` : ''}</div></td>
      <td>${kind ? status(kind, label) : `<span class="muted small">${label}</span>`}</td>
      <td>${b != null ? `<button class="btn small" data-bdel="${esc(c)}" aria-label="${esc(t('remove') + ' ' + catName(c))}">✕</button>` : ''}</td></tr>`;
  }).join('');
  // Advice, in plain sentences
  const ins = [];
  if (!X.hasHist) ins.push(['warn', t('i_nohist')]);
  if (P.accounts.length) ins.push(X.after < 0 ? ['bad', t('i_short', { n: money(X.now), x: money(-X.after) })] : ['ok', t('i_ok', { n: money(X.now), x: money(X.after) })]);
  if (P.goals.length) ins.push(X.avgKeep >= X.needPerMonth ? ['ok', t('i_cap_ok', { c: money(X.avgKeep), g: money(X.needPerMonth) })] : ['bad', t('i_cap_bad', { c: money(Math.max(0, X.avgKeep)), g: money(X.needPerMonth), x: money(X.needPerMonth - Math.max(0, X.avgKeep)) })]);
  cats.filter(c => c in P.budgets && (X.spent[c] || 0) > num0(P.budgets[c])).forEach(c => ins.push(['bad', t('i_over', { c: catName(c), x: money(X.spent[c] - num0(P.budgets[c])) })]));
  if (X.avgIn > 0 && X.budgetTotal > 0) ins.push([X.budgetTotal <= X.avgIn * 0.8 ? 'ok' : 'warn', t('budget_vs_income', { p: Math.round(X.budgetTotal / X.avgIn * 100), i: money(X.avgIn) })]);
  if (X.avgIn > 0) ins.push(['hint', t('i_rule', { x: money(roundUp(X.avgIn * 0.2, 10000)) })]);
  if (X.avgOut > 0 && !P.goals.some(g => g.kind === 'emergency')) ins.push(['hint', t('i_emerg', { x: money(roundUp(X.avgOut * 3, 100000)) })]);
  const owing = P.accounts.filter(a => grp(a) === 'debtor' && owedBy(a) > 0);
  if (X.overdue.length) ins.unshift(['bad', t('i_overdue', { names: X.overdue.map(a => a.name).join(', ') })]);
  if (owing.length) ins.push(['hint', t('i_debt', { n: owing.length, x: money(X.G.debtor) })]);
  const tileAfter = X.after < 0 ? status('bad', t('short_by', { x: money(-X.after) })) : status('ok', t('enough'));
  return head + unlinkedHtml() + assetsHtml(X) + dailyHtml(X) + `
  <div class="kpis">
    <div class="kpi"><div class="kpi-h">${t('spendable')}</div><div class="kpi-n">${fmt(X.now)}<small> ₭</small></div><div class="kpi-f"><span class="muted">${t('spendable_sub')}${X.G.debtor ? ' · ' + t('owed_sub', { x: compact(X.G.debtor) }) : ''}</span></div></div>
    <div class="kpi"><div class="kpi-h">${t('in_goals')}</div><div class="kpi-n">${fmt(X.inGoals)}<small> ₭</small></div><div class="kpi-f"><span class="muted">${t('in_goals_sub')}</span></div></div>
    <div class="kpi"><div class="kpi-h">${t('still_spend')}</div><div class="kpi-n">${fmt(X.stillToSpend)}<small> ₭</small></div><div class="kpi-f"><span class="muted">${t('still_spend_sub')}</span></div></div>
    <div class="kpi hl ${X.after < 0 ? 'bad' : ''}"><div class="kpi-h">${t('after_plan')}</div><div class="kpi-n">${signed(X.after)}<small> ₭</small></div><div class="kpi-f">${tileAfter}</div></div>
  </div>
  <div class="panel">
    <div class="panel-h"><p class="ptitle">${t('insights')}</p>
      <div class="usual"><span>${t('usual_in')} <b>${compact(X.avgIn)}</b></span><span>${t('usual_out')} <b>${compact(X.avgOut)}</b></span><span>${t('usual_keep')} <b>${compact(X.avgKeep)}</b></span><span class="muted small">${t('per_month')}</span></div></div>
    <ul class="ins">${ins.map(([k, s]) => `<li class="${k}"><b aria-hidden="true">${{ ok: '✓', warn: '!', bad: '✕', hint: '💡' }[k]}</b><span>${esc(s)}</span></li>`).join('')}</ul>
  </div>
  <div class="panel">
    <div class="panel-h"><p class="ptitle">${t('budget_title')} · ${esc(monthName(month))}</p>
      <button class="btn small ${armedSuggest ? 'armed-ok' : 'primary'}" id="suggest">${armedSuggest ? t('suggest_again') : '✨ ' + t('suggest')}</button></div>
    <div class="tablewrap"><table class="edit">
      <thead><tr><th>${t('category')}</th><th class="num">${t('budget')}</th><th class="num">${t('spent_col')}</th><th class="num">${t('left')}</th><th></th><th>${t('status')}</th><th></th></tr></thead>
      <tbody>${lines || `<tr><td colspan="7" class="empty">${t('no_budget')}</td></tr>`}
        ${cats.length ? `<tr class="tot"><td><b>${t('total')}</b></td><td class="num"><b>${fmt(X.budgetTotal)}</b></td><td class="num"><b>${fmt(spentTotal)}</b></td><td class="num"><b>${X.budgetTotal >= spentTotal ? fmt(X.budgetTotal - spentTotal) : '−' + fmt(spentTotal - X.budgetTotal)}</b></td><td colspan="3"></td></tr>` : ''}</tbody>
    </table></div>
    <div class="panel-b toolbar" style="justify-content:space-between">
      <select id="addBudget" aria-label="${esc(t('add_budget'))}"><option value="">${t('add_budget')}</option>${unusedCats.map(c => `<option value="${c}">${esc(catName(c))}</option>`).join('')}</select>
      ${X.isCur ? `<span class="muted small"><i class="pace-key"></i> ${t('pace')}: ${t('day_of', { d: Number(todayISO().slice(8)), n: dim })}</span>` : ''}
    </div>
  </div>
  <div class="panel">
    <div class="panel-h"><p class="ptitle">${t('goals_title')}</p><span class="muted small">${t('need_month', { x: money(X.needPerMonth) })}</span></div>
    <div class="panel-b goals">${P.goals.map(g => {
      const tg = num0(g.target), sv = num0(g.saved), pct = tg ? Math.min(1, sv / tg) : 0, done = tg > 0 && sv >= tg;
      return `<div class="goal">
        <div class="goal-h"><input id="gn-${g.id}" data-g="${g.id}" data-f="name" maxlength="60" value="${esc(g.name)}" aria-label="${esc(t('goal_name'))}"><button class="btn small" data-gdel="${g.id}" aria-label="${esc(t('remove'))}">✕</button></div>
        <div class="goal-ring"><svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="var(--track)" stroke-width="8"/>${pct > 0 ? `<circle cx="42" cy="42" r="34" fill="none" stroke="var(--s3)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * 34 * pct).toFixed(1)} 999" transform="rotate(-90 42 42)"/>` : ''}</svg><b>${Math.round(pct * 100)}%</b></div>
        <div class="goal-f">
          <label>${t('target')}<input class="money" id="gt-${g.id}" data-g="${g.id}" data-f="target" type="number" min="0" step="10000" inputmode="numeric" value="${tg}"></label>
          <label>${t('saved_amt')}<input class="money" id="gs-${g.id}" data-g="${g.id}" data-f="saved" type="number" min="0" step="10000" inputmode="numeric" value="${sv}"></label>
          <label>${t('deadline')}<input id="gd-${g.id}" data-g="${g.id}" data-f="deadline" type="month" value="${esc(g.deadline || '')}"></label>
        </div>
        <div class="goal-s">${done ? status('ok', t('reached')) : `<span>${esc(t('need_month', { x: money(X.goalNeed(g)) }))}</span>`}</div>
      </div>`; }).join('') || `<p class="empty" style="grid-column:1/-1">${t('no_goals')}</p>`}
      <button class="goal add" id="addGoal">+ ${t('add_goal')}</button>
    </div>
  </div>`;
}

function bindPlan() {
  $('fmonth').onchange = ev => setMonth(ev.target.value);
  bindUnlinked();
  if ($('fbook')) $('fbook').onchange = ev => setBook(ev.target.value);
  if (book === 'all' || !S.plan) return;
  const copy = () => JSON.parse(JSON.stringify(S.plan));
  // Every field saves when it is changed (on leaving it or pressing Enter)
  const field = (sel, list, key) => document.querySelectorAll(sel).forEach(el => el.onchange = () => {
    const p = copy(), item = p[list].find(x => x.id === el.dataset[key]); if (!item) return;
    const f = el.dataset.f; item[f] = ['amount', 'target', 'saved'].includes(f) ? num0(el.value) : el.value.trim();
    savePlan(p);
  });
  field('[data-a]', 'accounts', 'a');
  document.querySelectorAll('[data-rate]').forEach(el => el.onchange = () => {
    const v = Number(el.value); if (!(v > 0)) { el.value = rateOf(el.dataset.rate); return; }
    const p = copy(); p.rates = { ...rates(), [el.dataset.rate]: v }; savePlan(p);
  });
  field('[data-g]', 'goals', 'g');
  document.querySelectorAll('[data-b]').forEach(el => el.onchange = () => {
    const p = copy(); if (el.value === '') delete p.budgets[el.dataset.b]; else p.budgets[el.dataset.b] = num0(el.value);
    savePlan(p);
  });
  document.querySelectorAll('[data-adel]').forEach(b => b.onclick = () => { const p = copy(); p.accounts = p.accounts.filter(x => x.id !== b.dataset.adel); savePlan(p); });
  document.querySelectorAll('[data-gdel]').forEach(b => b.onclick = () => { const p = copy(); p.goals = p.goals.filter(x => x.id !== b.dataset.gdel); savePlan(p); });
  document.querySelectorAll('[data-bdel]').forEach(b => b.onclick = () => { const p = copy(); delete p.budgets[b.dataset.bdel]; savePlan(p); });
  // Asset cards switch the list below
  document.querySelectorAll('[data-atab]').forEach(b => b.onclick = () => { assetTab = b.dataset.atab; lendOpen = false; repayOpen = null; render(true); });
  const addAsset = $('addAsset');
  if (addAsset) addAsset.onclick = () => {
    const p = copy(), id = newId(), kind = assetTab === 'cash' ? 'cash' : 'bank';
    p.accounts.push({ id, name: t('k_' + kind), kind, amount: 0 });
    savePlan(p); setTimeout(() => { const el = $('aa-' + id); if (el) { el.focus(); el.select(); } }, 0);
  };
  const lendBtn = $('lendBtn');
  if (lendBtn) lendBtn.onclick = () => { lendOpen = !lendOpen; repayOpen = null; render(true); if (lendOpen) setTimeout(() => $('d-name') && $('d-name').focus(), 0); };
  const lendForm = $('lendForm');
  if (lendForm) lendForm.onsubmit = ev => {
    ev.preventDefault();
    const err = $('d-err'); err.textContent = '';
    const name = $('d-name').value.trim(), amt = num0($('d-amt').value), from = $('d-from').value;
    if (!name || !(amt > 0)) { err.textContent = t('fill_all'); return; }
    const p = copy(), dcur = CURS[$('d-cur').value] ? $('d-cur').value : 'LAK';
    // Taken from a place: in that place's currency
    if (from) { const src = p.accounts.find(a => a.id === from), take = src ? amtFor(amt, dcur, src) : 0; if (!src || num0(src.amount) < take) { err.textContent = t('not_enough'); return; } src.amount = roundC(num0(src.amount) - take, curOf(src)); }
    p.accounts.push({ id: newId(), kind: 'debtor', name, cur: dcur, amount: roundC(amt, dcur), repaid: 0, lentOn: $('d-lent').value || todayISO(), due: $('d-due').value || '', note: $('d-note').value.trim() });
    lendOpen = false; savePlan(p); toast(t('loan_saved'));
  };
  document.querySelectorAll('[data-repay]').forEach(b => b.onclick = () => { repayOpen = b.dataset.repay; render(true); setTimeout(() => { const el = $('r-amt'); if (el) { el.focus(); el.select(); } }, 0); });
  document.querySelectorAll('[data-rcancel]').forEach(b => b.onclick = () => { repayOpen = null; render(true); });
  document.querySelectorAll('[data-rform]').forEach(f => f.onsubmit = ev => {
    ev.preventDefault();
    const p = copy(), d = p.accounts.find(a => a.id === f.dataset.rform); if (!d) return;
    const amt = Math.min(owedBy(d), num0($('r-amt').value)); if (!(amt > 0)) return;
    d.repaid = roundC(num0(d.repaid) + amt, curOf(d));
    // Paid into a place: converted to that place's currency
    const to = p.accounts.find(a => a.id === $('r-to').value); if (to) to.amount = roundC(num0(to.amount) + amtFor(amt, curOf(d), to), curOf(to));
    repayOpen = null; savePlan(p); toast(t('pay_saved'));
  });
  $('addGoal').onclick = () => {
    const p = copy(), id = newId();
    p.goals.push({ id, name: t('new_goal'), target: 0, saved: 0, deadline: addMonths(thisMonth(), 12) });
    savePlan(p); setTimeout(() => { const el = $('gn-' + id); if (el) { el.focus(); el.select(); } }, 0);
  };
  $('addBudget').onchange = ev => {
    const c = ev.target.value; if (!c) return;
    const p = copy(), X = planStats(); p.budgets[c] = roundUp(X.catAvg[c] || 0, 10000);
    savePlan(p); setTimeout(() => { const el = $('b-' + c); if (el) { el.focus(); el.select(); } }, 0);
  };
  // Suggest: budget = usual spending per category (rounded up); add an emergency-fund goal of 3 months of spending
  $('suggest').onclick = () => {
    const p = copy();
    if (Object.keys(p.budgets).length && !armedSuggest) { armedSuggest = true; render(true); setTimeout(() => { if (armedSuggest) { armedSuggest = false; render(); } }, 4000); return; }
    armedSuggest = false;
    const X = planStats();
    const src = Object.keys(X.catAvg).length ? X.catAvg : X.spent;
    p.budgets = {}; Object.entries(src).forEach(([c, v]) => { if (v > 0) p.budgets[c] = roundUp(v, 10000); });
    if (X.avgOut > 0 && !p.goals.some(g => g.kind === 'emergency')) p.goals.unshift({ id: newId(), kind: 'emergency', name: t('emergency'), target: roundUp(X.avgOut * 3, 100000), saved: 0, deadline: addMonths(thisMonth(), 12) });
    savePlan(p); toast(t('suggested'));
  };
}

/* ---------- People (admins only): friend accounts ---------- */
let pArmed = null;
async function createLogin(email, password) {
  // A second Firebase app creates the login without signing the admin out
  const second = initializeApp(firebaseConfig, 'friend-' + Date.now());
  try {
    const a2 = getAuth(second);
    const cred = await createUserWithEmailAndPassword(a2, email, password);
    await signOut(a2);
    return cred.user.uid;
  } finally { await deleteApp(second); }
}
function people() {
  if (!isAdmin()) return `<div class="gate"><p>${t('noaccess_body')}</p></div>`;
  return `
  ${pageHead(t('people_title'), `<span class="eh-badge">👥 ${S.people.filter(p => p.active).length} ${t('active')}</span>`)}
  <div class="panel">
    <div class="panel-h"><p class="ptitle">${t('add_person')}</p></div>
    <div class="panel-b">
      <form class="form" id="pForm" autocomplete="off">
        <label>${t('name')}<input id="p-name" required maxlength="120"></label>
        <label>${t('username')}<input id="p-user" required autocapitalize="none" spellcheck="false" maxlength="60" autocomplete="off"></label>
        <label>${t('password')}<input id="p-pass" type="text" required minlength="6" autocomplete="new-password"></label>
        <div class="toolbar"><button class="btn primary" type="submit" id="p-save">${t('create_acct')}</button></div>
        <span class="err" id="p-err"></span>
      </form>
      <p class="muted" style="margin:14px 0 0;line-height:1.6">${t('people_note')}</p>
    </div>
  </div>
  <div class="panel tablewrap"><table>
    <thead><tr><th>${t('name')}</th><th>${t('username')}</th><th>${t('status')}</th><th></th></tr></thead>
    <tbody>${S.people.map(p => `<tr>
      <td><span class="pname"><span class="av sm" aria-hidden="true">${esc(initials(p.name))}</span><b>${esc(p.name)}</b></span></td><td>${esc(userName(p.email))}</td>
      <td><span class="pill ${p.active ? 'good' : 'bad'}">${p.active ? t('active') : t('inactive')}</span></td>
      <td><button class="btn small" data-view="${esc(p.uid)}">${t('view_book')}</button> <button class="btn small ${p.active ? 'danger' : ''} ${pArmed === p.uid ? 'armed' : ''}" data-active="${esc(p.uid)}">${pArmed === p.uid ? t('confirm_del').replace(/delete|ລຶບ/, p.active ? t('deactivate').toLowerCase() : t('reactivate').toLowerCase()) : p.active ? t('deactivate') : t('reactivate')}</button></td></tr>`).join('') || `<tr><td colspan="4" class="empty">${t('no_people')}</td></tr>`}</tbody>
  </table></div>`;
}
function bindPeople() {
  if (!isAdmin()) return;
  $('pForm').onsubmit = async ev => {
    ev.preventDefault();
    const err = $('p-err'); err.textContent = '';
    const name = $('p-name').value.trim(), user = $('p-user').value.trim().toLowerCase(), pass = $('p-pass').value;
    if (!name || !user || !pass) { err.textContent = t('fill_all'); return; }
    if (!/^[a-z0-9._-]{2,60}$/.test(user)) { err.textContent = t('bad_user'); return; }
    if (pass.length < 6) { err.textContent = t('pw_short'); return; }
    const email = toEmail(user);
    $('p-save').disabled = true;
    try {
      const uid = await createLogin(email, pass);
      await setDoc(doc(db, 'cashUsers', uid), { email, name, active: true, createdAt: Date.now() });
      toast(t('acct_created', { n: name })); ev.target.reset();
    } catch (ex) {
      const c = fbCode(ex);
      err.textContent = c === 'auth/email-already-in-use' ? t('taken') : c === 'auth/invalid-email' ? t('bad_user') : c === 'auth/network-request-failed' ? t('network') : t('save_failed');
    }
    $('p-save').disabled = false;
  };
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { book = b.dataset.view; editId = null; listenYear(); listenPlan(); location.hash = 'dashboard'; });
  document.querySelectorAll('[data-active]').forEach(b => b.onclick = async () => {
    const uid = b.dataset.active, p = S.people.find(x => x.uid === uid);
    if (pArmed !== uid) { pArmed = uid; render(); setTimeout(() => { if (pArmed === uid) { pArmed = null; render(); } }, 4000); return; }
    pArmed = null; b.disabled = true;
    try { await updateDoc(doc(db, 'cashUsers', uid), { active: !p.active }); toast(t('saved_ok')); } catch (e) { toast(t('save_failed')); b.disabled = false; }
  });
}

const tab = () => location.hash === '#entries' ? 'entries' : location.hash === '#plan' ? 'plan' : location.hash === '#people' && isAdmin() ? 'people' : location.hash === '#mini' ? 'mini' : 'dashboard';

/* ---------- Mini window: today + this month, live, small enough to keep beside other work ---------- */
// Edge / Chrome: a floating window that stays on top (Document Picture-in-Picture). Elsewhere: a small popup at #mini.
let pipWin = null;
function miniHtml() {
  const cur = thisMonth(), L = (S.all || []).filter(x => x.date.startsWith(cur));
  const tin = sumT(L, 'in'), tout = sumT(L, 'out'), net = tin - tout;
  const own = book !== 'all' && S.plan && S.all != null && month === cur;
  const today = own ? todayHtml(dailyCalc(dailyState(planStats())), false) : '';
  const time = new Date().toLocaleTimeString(LANG === 'lo' ? 'lo-LA' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  const recent = L.slice(0, 4).map(x => `<div class="m-row"><span class="eic ${x.type}" aria-hidden="true">${catIc(x.cat)}</span>
    <span class="m-cat">${esc(catName(x.cat))}<small>${esc(dayLabel(x.date))}${x.note ? ' · ' + esc(x.note) : ''}</small></span>
    <b class="ev ${x.type}">${x.type === 'in' ? '+' : '−'}${x.cur === 'LAK' ? fmt(x.amount) : moneyC(x.orig, x.cur)}</b></div>`).join('');
  return `<div class="m-top"><span class="m-brand">💳 ${esc(t('app_name'))}</span><span class="live ${S.live ? '' : 'slow'}">${S.live ? t('live') : t('offline')}</span></div>
    ${S.all == null ? `<p class="empty">${t('loading_body')}</p>` : `
    ${today}
    <div class="m-month">
      <span class="eyebrow">${esc(monthName(cur))} · ${t('net')}</span>
      <div class="m-net ${net < 0 ? 'negt' : ''}">${signed(net)}<small> ₭</small></div>
      <div class="m-io"><span class="in">↓ ${fmt(tin)}</span><span class="out">↑ ${fmt(tout)}</span></div>
      <div class="io-bar">${tin + tout ? `<i class="in" style="flex:${tin}"></i><i class="out" style="flex:${tout}"></i>` : '<i></i>'}</div>
    </div>
    ${recent ? `<div class="m-list">${recent}</div>` : ''}`}
    <div class="m-foot"><button class="btn primary" type="button" data-mini="add">+ ${t('add')}</button><span class="muted small">${t('m_updated', { t: time })}</span></div>`;
}
function bindMini(doc) {
  const b = doc.querySelector('[data-mini="add"]'); if (!b) return;
  b.onclick = () => {
    window.focus();
    if (pipWin || tab() !== 'mini') { location.hash = 'entries'; setTimeout(() => { const f = $('qadd'); if (f) f.scrollIntoView({ block: 'start' }); $('c-amt') && $('c-amt').focus(); }, 80); }
    else window.open('/#entries', 'cash-main');
  };
}
function drawMini() {
  if (!pipWin) return;
  const d = pipWin.document;
  d.documentElement.lang = LANG;
  d.body.innerHTML = `<div class="mini">${miniHtml()}</div>`;
  bindMini(d);
}
async function openMini() {
  if ('documentPictureInPicture' in window) {
    try {
      if (pipWin) { pipWin.focus(); return; }
      pipWin = await documentPictureInPicture.requestWindow({ width: 360, height: 560 });
      const d = pipWin.document;
      document.querySelectorAll('link[rel="stylesheet"]').forEach(l => { const n = d.createElement('link'); n.rel = 'stylesheet'; n.href = l.href; d.head.appendChild(n); });
      d.title = t('app_name'); d.body.className = 'mini-body';
      pipWin.addEventListener('pagehide', () => { pipWin = null; });
      drawMini();
      return;
    } catch (e) { pipWin = null; }
  }
  window.open('/#mini', 'cash-mini', 'popup,width=380,height=600');
}
// Desktop widget (#mini opened as its own app window): once per open, if the window is big,
// shrink it to a narrow panel on the right edge of the screen. Ignored by normal browser tabs.
let sized = false;
function widgetSize() {
  if (sized) return; sized = true;
  if (window.outerWidth < 640) return;
  try {
    const w = 390, h = Math.min(900, screen.availHeight - 32);
    window.resizeTo(w, h);
    window.moveTo((screen.availLeft || 0) + screen.availWidth - w - 16, (screen.availTop || 0) + 16);
  } catch (e) {}
}
// Keep the clock and "today" right even when no data changes
setInterval(() => { if (S.ready && (pipWin || tab() === 'mini')) render(); }, 60000);
window.addEventListener('hashchange', () => { render(true); window.scrollTo(0, 0); });
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (S.ready && tab() === 'dashboard') drawCharts(); }, 120); });

/* ---------- Render ---------- */
let pending = false;
function render(force) {
  if (!S.ready) return;
  if (pipWin) drawMini(); // the floating window always shows the newest data
  const v = $('view'), a = document.activeElement;
  // Don't wipe a half-filled form when live data arrives
  if (!force && editing(a)) { pending = true; return; }
  pending = false;
  const focusId = a && v.contains(a) ? a.id : null;
  const sel = focusId && a.selectionStart != null ? a.selectionStart : null;
  hideTip();
  const tb = tab();
  document.body.classList.toggle('minimode', tb === 'mini');
  if (tb === 'mini') {
    if (month !== thisMonth()) { month = thisMonth(); listenYear(); }
    v.innerHTML = `<div class="mini">${miniHtml()}</div>`; bindMini(document);
    widgetSize();
  } else if (tb === 'entries') { v.innerHTML = view(); bind(); }
  else if (tb === 'people') { v.innerHTML = people(); bindPeople(); }
  else if (tb === 'plan') { v.innerHTML = plan(); bindPlan(); if (S.plan && book !== 'all' && S.all != null) bindDaily(planStats()); }
  else { v.innerHTML = dash(); bindDash(); drawCharts(); }
  if (tb !== 'mini') enterAnim(tb);
  document.querySelectorAll('[data-tab]').forEach(a => a.setAttribute('aria-current', a.dataset.tab === tb ? 'page' : 'false'));
  const live = $('live'); live.textContent = S.live ? t('live') : t('offline'); live.className = 'live' + (S.live ? '' : ' slow');
  if (focusId) { const el = $(focusId); if (el) { el.focus(); if (sel != null && el.setSelectionRange) try { el.setSelectionRange(sel, sel); } catch (e) {} } }
}
$('view').addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (pending && !editing(a)) render(); }, 0));
// Someone is typing in the page: in a form, or in any text/number field (the plan page saves fields on change)
function editing(a) { return !!(a && a.closest && a.closest('#view') && (a.closest('form') || (a.tagName === 'INPUT' && !['month', 'date', 'checkbox', 'radio', 'button'].includes(a.type)))); }

let msgKey = 'loading';
function chrome() {
  document.documentElement.lang = LANG;
  document.title = t('app_name');
  document.querySelectorAll('[data-i]').forEach(el => el.textContent = t(el.dataset.i));
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
  $('who').innerHTML = S.me ? `${esc(myName())} <span class="role ${isAdmin() ? 'admin' : ''}">${isAdmin() ? t('role_admin') : t('role_member')}</span>` : '';
  const pt = document.querySelector('[data-tab="people"]'); if (pt) pt.hidden = !isAdmin();
  $('msgTitle').textContent = t(msgKey + '_title'); $('msgBody').textContent = t(msgKey + '_body');
}
function message(key, canLogout) { msgKey = key; chrome(); $('msgLogout').hidden = !canLogout; show('msgScreen'); }
document.querySelectorAll('.lang button').forEach(b => b.onclick = () => {
  LANG = b.dataset.lang; try { localStorage.setItem('cash-lang', LANG); } catch (e) {}
  chrome(); render(true);
});

/* ---------- Login ---------- */
const LOCK = 'cash-login-fails';
const lockState = () => { try { return JSON.parse(localStorage.getItem(LOCK)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } };
const saveLock = s => { try { localStorage.setItem(LOCK, JSON.stringify(s)); } catch (e) {} };
$('loginForm').onsubmit = async e => {
  e.preventDefault();
  const btn = $('l-btn'), err = $('l-err'); err.textContent = '';
  const user = $('l-user').value.trim(), pass = $('l-pass').value;
  if (!user || !pass) { err.textContent = t('fill_all'); return; }
  const lock = lockState();
  if (lock.until > Date.now()) { err.textContent = t('too_many'); return; }
  btn.disabled = true; btn.textContent = t('signing_in');
  try {
    await signInWithEmailAndPassword(auth, toEmail(user), pass);
    saveLock({ n: 0, until: 0 }); $('l-pass').value = '';
  } catch (ex) {
    const c = fbCode(ex);
    if (c === 'auth/network-request-failed') err.textContent = t('network');
    else if (c === 'auth/too-many-requests') err.textContent = t('too_many');
    else { const n = lock.n + 1; saveLock(n >= 5 ? { n: 0, until: Date.now() + 15 * 60000 } : { n, until: 0 }); err.textContent = n >= 5 ? t('too_many') : t('bad_login'); }
  }
  btn.disabled = false; btn.textContent = t('sign_in');
};
const logout = () => { stop(); S.ready = false; S.me = null; S.role = null; book = null; signOut(auth); };
$('logout').onclick = logout; $('msgLogout').onclick = logout;
$('miniBtn').onclick = openMini;

/* ---------- Start ---------- */
message('loading', false);
onAuthStateChanged(auth, async user => {
  if (!user) { stop(); S.ready = false; S.me = null; S.role = null; book = null; chrome(); show('loginScreen'); return; }
  // Returns the profile, false (missing / not allowed to read), or null (no connection)
  const load = async col => {
    for (let i = 0; i < 3; i++) {
      try { const s = await getDoc(doc(db, col, user.uid)); return s.exists() ? s.data() : false; }
      catch (e) { if (fbCode(e) === 'permission-denied') return false; await new Promise(r => setTimeout(r, 800)); }
    }
    return null;
  };
  let role = null, profile = await load('users');
  if (profile && profile.active && profile.role === 'admin') role = 'admin';
  else {
    const friend = await load('cashUsers');
    if (friend && friend.active) { profile = friend; role = 'member'; }
    else if (profile === null || friend === null) { message('offline', true); return; }
  }
  if (!role) { message('noaccess', true); return; }
  S.me = { uid: user.uid, ...profile }; S.role = role; S.ready = true;
  book = user.uid; // everyone starts on their own book
  chrome(); show('appScreen'); listenYear(); listenPeople(); listenPlan(); render(true);
});
