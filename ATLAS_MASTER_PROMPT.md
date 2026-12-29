# Atlas Homes: master build prompt (v7, web first)

Attach the newest repo zip and this file, then say **"Do step N."**

---

## 1. Your job
You are the developer of Atlas Homes, a rental management app for Mombasa with a landlord version and an agent version. It is a website first, hosted from the `docs/` folder, designed for PC screens and still usable on phones. Capacitor comes later. Build exactly one step from section 6, test it, and return the changed files.

## 2. Saving limits
1. Do only the requested step. No extra features, redesigns or cleanup. Read sections 1–5, the definitions and that step only (find it with `grep -n`).
2. Never print a whole file (`index.html` is about 140 KB). Find symbols with `grep -n`, then read only those lines: at most 120 lines per read, each cut to 300–800 characters.
3. Read at most 6 code sections before writing. If you need more, the step is too big: split it into Na and Nb, do Na, and stop.
4. Do not repeat code in the chat. Do not re-read a file to admire your own edit.
5. Save the patch script before testing, so a failed test only needs a small fix.

## 3. Code map
- `docs/landlord/index.html` and `docs/agent/index.html` are the same app; `docs/index.html` is the chooser. They differ in line 1 and `const AGM=true|false`.
- Apply one Python patch to both and assert how many times each target string matches.
- Forms: `F` (fields per kind), `form(kind,id,edit)`, and the `submit` listener.
- Clicks: buttons carry `data-do="action:arg:arg"`, handled in `act()`.
- New features: `features/<name>.js` (see `features/loader.js`), in both apps; do not grow `index.html`.
- Screens: `view()`, `V`, `board(p)`, `t360(t)`. Menu groups: `GR`.
- Data: `store.add/update/remove`, saved in localStorage. History: `seal(kind,tenantId,text)`.
- Helpers: `esc`, `ksh`, `toast`, `sheet`, `shut`, `list`, `btn`, `download`, `wa`.

## 4. Rules for all code
- **The backend is Firebase** (project `atlas-28229`): Firestore sync, anonymous sign-in and messaging code are in the module script near the end of `index.html`, which fills `SYNC`. Use Firebase for anything that needs a server; no other backend. Stay on the free (Spark) plan: Cloud Functions and Cloud Storage need the paid Blaze plan, so ask the owner before any step that uses them. Keep every feature working offline on the device. Payment providers and licensed services: build the manual version and label it honestly.
- A new collection starts as `[]` for people who already have saved data. Never wipe or rename existing data.
- Run `esc()` on all user text. Money is stored as numbers and shown with `ksh()`. Dates are `YYYY-MM-DD`.
- Every new list needs an empty state with a button to add the first item.
- Deleting needs "Tap again to confirm". Sealed records are never edited or deleted; corrections are new entries.
- Keep the current style. No new libraries (only exception: vendored three.js for the 3D builder). Must work at 1280px and 380px wide.
- **Split layout (1000px and wider):** wherever a screen has items to pick, especially tools, use the Tenants design: a 360px list on the left (title, round + button, search, filter tabs) and the selected item or work area on the right, with a short "Select …" message when nothing is chosen. Selecting keeps the list in place. Screens with nothing to pick (Settings, simple calculators) stay single.
- **Phones (below 1000px) stay simple:** one column, list first, tap to open, Back to return. No side panes, tool rails or drag-only actions.
- AI is optional, uses the user's own key, and every AI feature has a manual path. AI never moves money, sends messages or issues notices by itself.
- Output is a static website in `docs/`. Relative paths only. No Node server, no secret keys in the code.
- Do not create APK, AAB, Android or Capacitor files, or build workflows, until asked. Keep native calls guarded (`window.Capacitor?.`).
- Never invent scores, comparisons or activity. Every score shows its reasons.

## 5. Finish every step like this
1. Test both apps in headless Chromium: no page errors, every "Pass" line works, and old saved data still loads.
2. Create `atlas-step-NN.zip` holding only changed or new files at their GitHub paths, plus this file with the step ticked.
3. Reply in under 80 words: what changed, what was tested, what was not, next step.
4. If a step is unclear, ask one question before coding.

---

## Exact definitions (use these everywhere)
- Late: arrears above 0 after the rent due day (setting "Rent due day", default 5).
- Vacant unit: a unit with no current tenant. Occupied: exactly one.
- Settings live in one "Settings" page under Manage, saved on the device.
- Lead temperature: Hot = contact in last 3 days AND (viewing attended OR application started). Cold = no contact for 14 days. Warm = everything else.
- Churn risk: one point each for late in 2 of the last 3 months, an open complaint, lease ending within 60 days. 0 Low, 1 Medium, 2–3 High.
- Collection rate: paid this month ÷ rent due this month, max 100%.
- Days to let: date unit became vacant to date the new tenant was added; skip if unknown.
- Money: round to whole shillings; in splits the last share takes the remainder.
- "Seal it" means `seal()` with a plain sentence: who, what, amount, date.
- Roles until step 90: landlord app = owner; agent app = agent. Both get a feature unless the step names one.

---

## 6. Roadmap

### Phase A: Foundations
**[x] 1. Fix Add tenant.** Done.

**[x] 2. Unit records.**
Data: `units{id,property,label,type,rent}`; type is Bedsitter, 1, 2 or 3 bedroom, Shop or Other.
UI: "Manage units" on the property page: list, add, edit.
Rules: a label is unique within its property. For existing tenants, create a unit from `tenant.unit` once, without duplicates.
Pass: old tenants appear under their units after reload.

**[x] 3. Bulk units and tenant picker.**
UI: "Add many": prefix, start, end, type, rent (A, 1, 12 gives A1–A12). Preview before saving, maximum 200.
Tenant form: Unit becomes a dropdown of vacant units; choosing one fills the rent, which stays editable.
Board: draw vacant tiles from unit records; tapping one opens the form with property and unit filled. `property.units` equals the record count once records exist.
Pass: add A1–A12, tap A3, save, A3 shows as occupied.

**[x] 4. Audit trail.** Done.
Data: `audit{at,who,col,recordId,action,before,after}` written inside `store.add/update/remove`; only changed fields, no file or photo data, keep the latest 2000.
UI: "History" button on tenant and property pages, newest first.
Pass: changing rent shows the old and new value.

**[x] 5. Rent changes need a reason.**
UI: editing a tenant's or unit's rent asks for a reason (required, 5+ characters).
Rules: `seal('Price',tenantId,"Rent OLD to NEW: reason")`. Empty tenant ID for a vacant unit.
Pass: cannot save without a reason; entry appears in the ledger.

**[x] 6. Consent record.**
UI: before downloading or sharing a tenant passport: "Tenant agreed to share this", with who they are sharing it with.
Rules: no tick, no export. Seal it.
Pass: export blocked until ticked.

**[x] 7. M-Pesa checks.**
Rules: flag a code that is not 10 letters/digits, or already used by any tenant; flag zero amounts and future dates. A used code cannot be recorded; other flags need a second confirm.
Label: "Format check only. Confirm the money in your M-Pesa statement."
Pass: pasting the same message twice records once.

**[x] 8. Duplicate people.**
Rules: on tenant save, compare phone (normalise 07…, 01…, +254…) and ID number. Show the matching name and ask to confirm.
Pass: the same phone written two ways is caught.

### Phase B: PC workspace (width 1000px and up; phones unchanged)
**[x] 9. Two panes.** List on the left (360px), selected tenant or property on the right. Back button still works. Pass: at 1280px, selecting a tenant keeps the list.

**[x] 10. Third pane.** Right column (300px) with Pay, Message, Notice, History; collapsible; widths draggable and remembered. Hidden below 1200px.

**[x] 11. Search.** Ctrl/Cmd+K opens a box searching tenant name, phone, property, unit label and actions. Arrows move, Enter opens, Esc closes. Show 8 results at most.

**[x] 12. Shortcuts.** N new tenant, P payment, / search, ? help list. Ignored while typing in a field.

**[x] 13. Tenant table.** Columns: name, property, unit, rent, arrears, lease end, score. Click a heading to sort; filter by property and status; choose columns; save a named view.

**[x] 14. Bulk select.** Checkboxes and "select all". Actions: reminder queue (one WhatsApp tap per person), receipts download, export CSV.
Pass: selecting 3 gives a 3-person queue.

**[x] 15. Bulk rent change.** By percent or amount, with preview, reason and effective date. Seals one entry per tenant. It changes records only and reminds the user that legal notice is still required.

### Phase C: Sales
**[x] 16. Leads.** `leads{name,phone,property,unit,source,note,stage,at}`. Source: Walk-in, WhatsApp, Referral, Portal, Poster, Other. Added by hand. New menu entry under Manage.

**[x] 17. Pipeline board.** Stages: New, Viewing, Applied, Approved, Signed, Lost. Move with a button on phones, drag on PC. Lost needs a reason. Each move is timestamped.

**[x] 18. Viewings.** `viewings{lead,unit,at,host,result,feedback}`. WhatsApp confirmation text, `.ics` calendar download, result Attended or No-show, sealed when completed.

**[x] 19. Applications.** ID number, employer, monthly income, reference name and phone, checks marked Pass, Fail or Not done. Warn if rent is over 35% of income (editable setting). The person decides, not the app.

**[x] 20. Guarantor.** Name, phone, ID, relationship, agreed limit, consent tick. Shown on the application and tenant page.

**[x] 21. Offers.** Log offer and counter-offer: amount, from whom, date, terms. Sealed; "Accepted" locks the agreed rent.

**[x] 22. Lease and signature.** Editable template with name, unit, rent, deposit, start, end. Both parties draw on a canvas. Store a hash of the text and signatures and seal it. Note that a lawyer should check the template and its legal effect.

**[x] 23. Convert lead.** A Signed lead creates the tenant with data carried over, marks the unit occupied, and cannot be converted twice.

**[x] 24. Holding fee.** Amount, date, expiry, refund or forfeit terms shown before recording; outcome sealed.

**[x] 25. Commissions.** Per deal: rent basis, percent or fixed amount, splits totalling 100% (agent, agency, co-broker), paid or unpaid. Seal the calculation.

**[x] 26. Mandates.** Per property: start, end, commission, exclusive yes/no. Warn at 60 and 30 days.

**[x] 26a. Split view for tools.** Apply the split layout to Leads, Viewings, Applications, Offers, Holding fees, Commissions, Mandates and Leases. Details now shown in a pop-up sheet open in the right pane on PC.
Pass: at 1280px, picking an item keeps the list; at 380px it works as before.

**[x] 27. Lead temperature.** Hot, Warm or Cold from days since last contact, viewings attended and application progress. Show the reasons.

### Phase D: Inventory and operations
**[x] 28. Assets.** Per unit: name, category, condition (New, Good, Fair, Broken), serial, warranty end, cost, date.

**[x] 29. Photos.** Camera or upload for assets and units; resize to 1000px JPEG; date each one; warn when storage is nearly full.

### Phase D.5: PC power shell (desktop 1000px and up; phones unchanged)
The app is still a phone layout stretched wide. This phase makes PC feel like a real desktop tool: a persistent nav, dense data, bulk work, and the split layout used everywhere it fits — not just Tenants, Properties and the Sales tools.

**[x] 29a. Sidebar shell.** Replace the bottom tab bar with a persistent left sidebar at 1000px and up: Home, Properties, Tenants, Rent, Manage, current section highlighted, small count badges where useful (e.g. open tickets). Phones keep the bottom tabs exactly as they are.
Pass: at 1280px there is no bottom tab bar; at 380px tabs look the same as before.

**[x] 29b. Dashboard grid for Home.** At 1000px and up, lay Home out as a multi-column grid of panels (collection rate, arrears, alerts, recent activity, quick actions) instead of one stacked column. Phones keep today's single column. (Owner chose two columns, not three.)
Pass: at 1280px at least 3 panels sit side by side; at 380px Home is unchanged.

**[x] 29c1. Split layout: Tickets, Notices, Documents.** Done.

**[x] 29c2. Split layout: Water billing, Vacancy posters.** Done. Payments and expenses stay on the Rent tab; commitments, messages and guarantors have no list screen of their own. Apply the list-left / work-area-right pattern (as used for Tenants, Properties and the Sales tools) to every screen still showing a plain list: Tickets, Notices, Documents, Expenses, Commitments, Payments, Messages, Water readings, Listings, Guarantors. New screens from here on get this by default.
Pass: at 1280px, opening a ticket keeps the ticket list visible; at 380px each screen works as before.

**[x] 29d. Dense rows on PC.** At 1000px and up, every list row in a left pane uses one dense line (name/title, right-aligned key numbers, a small coloured status dot) instead of today's stacked mobile card. Phones keep the card layout.
Pass: at 1280px a 20-row list fits without the stacked spacing phones use; at 380px rows are unchanged.

**[x] 29e1. Bulk actions: Tickets, Notices.** Done.

**[x] 29e2. Bulk actions: Leads, Documents.** Done. Signed documents are never bulk deleted.

**[x] 29e. Bulk actions everywhere.** Extend the checkbox + "select all" + bulk action bar already built for Tenants to every other list that supports a shared action (status change, delete, export, reminder or message send): Tickets, Notices, Leads, Documents, and the rest.
Pass: selecting 3 tickets offers a 3-item bulk status change.

**[x] 29f. Command bar covers everything.** Extend Ctrl/Cmd+K search to every record type (leads, tickets, assets, vendors, documents, once they exist) and to quick actions ("New ticket", "New lead" …), grouped by type in the results.
Pass: searching a lead's name from any screen opens it.

**[x] 29g1. Shortcuts: L, K, O, D, V and the "?" list.** Done.

**[x] 29g2. Saved filters on list screens (lists have no columns to choose).** Done.

**[x] 29g. Shortcuts and filters everywhere.** Extend the N/P/"/" shortcut pattern and the save-named-view/column/filter controls built for the tenant table to every other table from 29c (e.g. L new lead, K new ticket); update the "?" help list.
Pass: pressing the shortcut for a screen's main "add" action opens that screen's new-record form from anywhere.

**[x] 30. Move-in and move-out.** Checklist per unit's assets, compared side by side; a changed item can create a deduction with one tap. Seal both inspections.

**[x] 31. Keys.** Key label, holder, phone, out date, due date, returned date. Overdue shown in red. Sealed.

**[x] 32. Preventive maintenance.** Task, asset, every N months, next date. Creates one ticket when due, on app open.

**[x] 33. Vendors.** Name, trade, phone; jobs, average rating, average days and cost, calculated from linked tickets.

**[x] 34. Stock.** Item, quantity, reorder level, used-on-ticket. Low-stock alert.

**[x] 35. Vacancy view.** Units empty now and leases ending within 30, 60 and 90 days.

**[x] 36. Deposit ledger.** Held, deducted, refunded per tenant; total owed back to tenants shown apart from income.

**[x] 37. Management invoice.** Monthly, per property: rent collected × fee %, plus listed charges. Numbered download.

**[x] 38. Bank reconciliation.** Upload CSV, map date, amount and reference columns, match by code then amount and date, list unmatched. Never auto-records.

### Phase E: Marketing
**[x] 39. Brand kit.** Logo, name, colour, phone; applied to posters, receipts, invoices.

**[x] 40. Social pack.** From one vacant unit: square and status-size images on canvas, plus Instagram, Facebook and WhatsApp captions.

**[x] 41. Post planner.** Date, channel, caption, Posted tick. The user posts manually.

**[x] 42. Listing age.** Days listed and enquiries per week from leads; after 14 days with none, suggest new photos or a price review.

**[x] 43. Referrals.** Partner, phone, leads sent, deals signed, reward owed and paid.

**[x] 44. Follow-ups.** Three editable messages on days 1, 3 and 7; due list on the home screen; stops when the lead replies or is Lost.

**[x] 45. Landlord pitch.** Printable proposal from the agent's real figures, services and fee.

### Phase F: Insight and automation
**[x] 46. Dashboard.** Collection rate, days to let, deals, commission, by property and month.

**[x] 47. Rent comparison and scenario.** Median rent by area and unit type from own records, with sample count; test a rise against a user-entered vacancy assumption.

**[ ] 48. Churn risk.** Low, Medium or High from late payments, open complaints and lease end date; show reasons.

**[ ] 49. Short-let calculator.** User enters nightly rate, occupancy per season, cleaning, platform and utility costs. Show both yearly totals and break-even occupancy. Remind them to check licences and tax.

**[ ] 50. Rules.** "When lease ends in N days" or "rent late N days" then "create reminder" or "draft listing". Runs on app open, never twice for the same event, never sends by itself.

**[ ] 51. Report builder.** Choose data, group by, sum or count, date range, CSV export.

### Phase G: Protection
**[x] 52. Backup.** Password-encrypted export and restore with a preview; log every export.

**[ ] 53. Disputes.** Parties, issue, evidence links, outcome, dates; sealed.

**[ ] 54. Handover.** Checklist and downloadable pack when an agent leaves or a property changes manager.

**[ ] 55. Notice steps.** Checklist before a vacate notice. State on screen that a Kenyan lawyer must verify it; the app never advises lock-outs.

**[ ] 56. Shared ownership.** Shareholders totalling 100%, automatic income split and statement (chama).

**[ ] 57. Diaspora statements.** Currency and exchange rate typed in and fixed per transaction.

### Phase H: Missing tools
**[ ] 58. Right-click menus (PC).** Tenant: Pay, Message, Notice, History, Edit. Unit: Add tenant, List, Assets. Property: Edit, Add units. Long-press does the same on phones.
**[ ] 59. Drag and drop (PC).** Lead onto vacant unit sets its unit; file onto tenant adds a document (under 300 KB). Each has an "Undo" for 5 seconds.
**[ ] 60. Multiple windows.** "Open in new window" opens a tenant or property by `#id`; windows refresh on the `storage` event.
**[ ] 61. Search everything.** Extend step 11 to leads, tickets, documents, vendors, payments (by code). Results grouped by type.
**[ ] 62. Saved segments.** Filters: late, lease ends in N days, property, score below N. Pin up to 6 on home; counts update live.
**[ ] 63. Deal room.** One timeline per lead: notes, viewings, offers, documents, with author and time. Local only; "Share summary" sends text by WhatsApp. No live chat with prospects.
**[ ] 64. Enquiry import.** Paste a WhatsApp message; prefill name and phone; user confirms before creating a lead. A public web form waits for step 91.
**[ ] 65. Template library.** Notices, leases, receipts, marketing text; placeholders {name} {unit} {rent} {date}; each save makes a new version; missing values block sending.
**[ ] 66. Bulk messages.** Pick a segment and template, preview, then one tap per person for WhatsApp, SMS or email. Skip people marked "No marketing" for marketing text. Log as "Opened", never "Sent".
**[ ] 67. Bulk renew and relist.** Select leases or vacant units, preview, confirm; renewals create unsigned documents; relist creates listings. Seal renewals.
**[ ] 68. Maintenance history.** Link a ticket to an asset and record cost; asset page shows failures, total cost, last service.
**[ ] 69. Job deadlines.** Hours allowed per ticket type (setting). Overdue turns red and goes to the top of home. Vendor penalty is recorded only if agreed, with amount and reason.
**[ ] 70. Depreciation.** Straight line: cost ÷ useful life years entered by user; show current value per asset and property total in Wealth Studio. Label as an estimate, not tax advice.
**[ ] 71. Stamping tracker.** Per lease: signed date, filing deadline typed by user, stamped yes/no, reference. Warn 14 days before. App states no legal deadline or duty amount itself.
**[ ] 72. Photo and testimonial consent.** What, where it may be used, date, withdrawn date. Social pack blocks a tenant's photo or words without active consent.
**[ ] 73. Reviews.** After move-in or closed deal, send a request; agent types in the 1–5 rating and comment received, marked "entered by agent". Show count and average.
**[ ] 74. Agent record.** Downloadable summary of deals, days to let and reviews, with seal hashes. Say that it proves entries were not altered, not that they are true.
**[ ] 75. Agent profile and building page.** Downloadable single HTML file: vacancies, rents, amenities, map link, contact. No tenant data. Hosting it is manual.
**[ ] 76. Real viewing interest.** Listing may show "N viewings booked this week" only from step 18 records; hidden when N is below 2; no countdowns.
**[ ] 77. Selling opportunities.** Flag property when vacancy over 25% for 3 months or yearly income below loan repayments. Private to the user; show the numbers; never contacts anyone.
**[ ] 78. Portfolio heat view.** Grid of properties coloured by collection: green 90%+, amber 70–89, red below 70, with occupancy. A map needs step 91.
**[ ] 79. Team ranking.** Only with 2+ agents: deals and days to let per month from imported agent updates.
**[ ] 80. Investor export.** Per property: income, expenses, yield, occupancy; CSV plus a print page.
**[ ] 81. Print layouts.** A4 print styles with margins for receipt, invoice, report, pitch, poster.
**[ ] 82. Floor-plan pins.** Upload image per unit, tap to place an asset pin, tap pin to open asset.
**[ ] 83. QR asset labels.** Printable QR per asset holding its ID, generated in plain code with no library; if too big for one step, split. Scanning uses the phone's BarcodeDetector, else type the ID.
**[ ] 84. Unit tour video.** Record or attach up to 60 seconds, stored in IndexedDB, shared with a caption. No trimming or intro effects.
**[ ] 85. Rule canvas.** PC: drag trigger, condition, action boxes and connect them; produces the same rules as step 50.
**[ ] 86. Rent review index.** User types an index value and its source; show suggested rent and formula; applying uses step 5.
**[ ] 87. Conflict disclosure.** When one agent acts for both sides: statement, both names, both ticks, sealed.
**[ ] 88. Verification record.** ID, reference, income: Pass or Fail, checker, date, optional file hash. The file itself is not stored in the ledger.

### Phase I: Needs a server (plan and get approval before code)
**[ ] 89. Firebase plan.** For steps 90–96: what runs free on Spark, what needs Blaze and its likely monthly cost, offline use, security rules, Data Protection Act 2019 duties.
**[ ] 90. Logins and roles.** Owner, senior agent, junior, assistant, caretaker; a table of who can see and edit each record; assign by property or territory.
**[ ] 91. Public pages and map.** Listing pages and enquiry form with spam limit; heat map.
**[ ] 92. Scheduled messaging and calendar sync.** Opt-out, send log, failure notice.
**[ ] 93. Building channels.** Team chat per property.
**[ ] 94. Caretaker check-in.** Location asked only at check-in, with consent; show accuracy.
**[ ] 95. Emergency access.** Named backup, waiting period, owner can cancel, time limit, sealed log.
**[ ] 96. Rent advance and insurance.** Licensed partner required; show all fees; tenant consent before any score is shared.

---

## Phase J: Atlas Studio (split-layout tools)
**Build order:** started early at the owner's request; steps 44–88 are still open. Steps 89–96 need a server and wait for approval. Steps already done stay as they are.

**Rules for J steps:**
- Same light style and split layout as the rest of the app. No dark workspace.
- Screens 1000px and wider only; phones keep the simple layout.
- Put Studio code in `studio.js` and `studio.css` in `docs/landlord/` and `docs/agent/`, loaded by `index.html`; grep those files the same way.
- Each studio: its list (projects, templates or records) on the left, the canvas or editor on the right. Tools sit in a bar above the work area.
- Every tool has an icon, tooltip with shortcut, pressed state and a working action. No dead or "coming soon" buttons.

### Shell
**[x] J1. Frame.** Split layout: studio switcher and list on the left (Manage, Design, Plan, Document, Data, Automate), work area on the right with a tool bar above it. Show a studio only once built.
**[x] J2. Menus and commands.** One command list `{id,label,icon,shortcut,enabled(),run()}` feeds menus, tool bar, right-click and Ctrl+K.
**[x] J3. Panels.** Properties, History, Assets, Notes as tabs in the existing third pane; collapsible; layout saved.
**[x] J4. Document tabs.** Several records open at once; close, reorder, restore after reload.
**[x] J5. Workspaces.** Presets Collections, Leasing, Marketing, Maintenance, plus "Save mine" and "Reset".
**[x] J6. Undo and redo.** Ctrl+Z / Ctrl+Shift+Z for edits and editors, 50 levels. Sealed records cannot be undone.
**[x] J7. Inspector.** Selecting anything shows editable fields in Properties; several items show shared fields only.
**[x] J8. Manage studio.** Portfolio tree (property, unit, tenant) on the left; table, board or details on the right.

### Design Studio (posters and social images)
**[x] J9. Canvas.** Artboards A4, square, status; zoom 10–400%, pan, rulers.
**[x] J10. Tools.** Select (V), text (T), rectangle (R), ellipse (E), line (L), image (I); move, resize, rotate.
**[x] J11. Layers.** Reorder, hide, lock, rename, group, opacity.
**[x] J12. Styling.** Fill, stroke, shadow, fonts already on the device, alignment, snapping guides.
**[x] J13. Images.** Crop, brightness, contrast, saturation; original kept unchanged.
**[x] J14. Templates and data.** 6 vacancy templates; fields {rent} {unit} {property} {phone} fill from records; brand swatches from step 39.
**[x] J15. Export.** PNG, JPEG, PDF through the print dialog; save project in IndexedDB.

### Plan Studio (floor plans)
**[x] J16. Draw.** Grid, walls, doors, windows, room labels, scale in metres, area calculated.
**[x] J17. Pins and layers.** Asset, meter, fault and photo pins on separate layers; pin opens the record (uses step 28).

### Document Studio
**[x] J18. Editor.** Headings, bold, lists, tables, page view, margins, header and footer.
**[x] J19. Merge and sign.** Insert record fields, preview per tenant, batch export, signature boxes (uses steps 22 and 65).

### Data Studio
**[x] J20. Grid.** Spreadsheet-style editing with arrow keys, copy and paste, freeze columns, filters; edits go through `store`.
**[x] J21. Pivot and charts.** Drag fields to rows, columns and values; bar, line and donut charts drawn in SVG.
**[x] J22. Dashboard builder.** Drag, resize and save chart and number cards.

### Automate Studio
**[ ] J23. Canvas.** Step 85 with zoom, minimap, test run showing what would happen, and run log.

---

## Phase K: Groundwork (do before L–S)
`(F3)` = number in the feature list. `★` = new idea. Tags: [Phone] free on device, [AI] needs the user's own key, [Sync] needs Firestore.

**[x] 97. ★ Bigger storage.** Move data and photos from localStorage to IndexedDB behind `store`. Copy first, check counts, keep the old copy until the user has reopened twice. Pass: old data loads; a 200-photo test saves.
**[x] 98. ★ Module files.** New features go in `docs/*/features/*.js`, loaded when first opened. Do not grow `index.html`. Pass: app opens with no errors, offline included.
**[ ] 99. ★ Demo mode.** "Try with sample data": 2 properties, 20 units, 6 months. Separate store, "DEMO" banner, one tap to leave, never synced.
**[ ] 100. ★ App lock.** Check what existing PIN code does, then cover opening the app and hide amounts when switching apps. Say it is not encryption. Include a recovery path.
**[ ] 101. ★ Firestore safety check.** Ask the owner to paste the current rules from Firebase console > Firestore > Rules. Save them as `firestore.rules` in the repo, test that a stranger and an unassigned agent can read nothing, and give the corrected rules to publish. Must pass before any step that shares data.

## Phase L: Signature features
**[ ] 102. Living Building (F1).** [Phone] Properties drawn as buildings, units as windows: lit = paid, amber = arrears, dark = vacant; wrench = open repair; half curtain = lease ending within 60 days. Every state has a symbol and a colour. Tap a window for the unit's story and actions. Several properties form a skyline, worst first. Use it as the app icon. Pass: states match the ledger.
**[ ] 103. Living Building time slider.** Back replays months from recorded history. Forward shows simulations on a striped "Not real" background with their assumptions.
**[ ] 104. Handshake, record (F2).** [Phone] Either side proposes a promise, payment or room condition. Other side accepts or disputes by link or QR on their own phone, signing with a WebCrypto key; the reply returns as a link or code. Later mark Kept, Broken or Disputed with evidence. Sealed. A signature proves the key holder agreed, not their legal identity.
**[ ] 105. Handshake, records and recovery.** Counts for both sides (promises kept, repairs on time), no hidden score, replies allowed, owner chooses what to share. Key backup and recovery. Show: have a lawyer check data protection duties before sharing.

## Phase M: Foundation and proof
**[ ] 106. Time Machine ledger (F3).** Double-entry events; rewind to any date; trace any balance; fixes are new entries. Migrate without changing any current balance. Split 106a/b.
**[ ] 107. Linked graphs (F4).** Map of properties, units, tenants, money, documents; second map of what was tried, what happened, why.
**[ ] 108. Action audit (F5).** Each suggestion logged as accepted, edited or rejected.
**[ ] 109. Public timestamp (F6).** Download a sealed record's hash to stamp at OpenTimestamps; store the proof file. Say it shows existence by a date, not truth.
**[ ] 110. Offline queue (F7).** Internet actions wait, show as pending, send once.
**[ ] 111. Scopes (F8).** Per agent: view, record, edit by property; enforced in Firestore rules, not only on screen. Extends 90.

## Phase N: Seeing and asking
**[ ] 112. Command bar, typed and spoken (F9).** Extend Ctrl+K; speech may need internet; AI only for plain language.
**[ ] 113. Smart search (F10).** Tenants, payments, documents, notes together. Extends 61.
**[ ] 114. Atlas Query Language (F11).** e.g. `tenants late>=2 leaseEnds<=90d`; save, chart, act. No `eval`.
**[ ] 115. Portfolio Scan and Money Hunter (F12, Money Hunter).** One big figure of what is lost or uncollected; below it missing leases or deposits, unbilled water, underpaid rent, empty units, unmatched payments, stale repairs, each with proof, amount and action. Closes only on re-check.
**[ ] 116. Trends and market signals (F13, F14).** Own history only: time to fill, enquiries, offer-to-asking.
**[ ] 117. Anomalies and collection risk (F15, F16).** Duplicate payments, tenants with no records, odd splits, payment patterns; always show reasons. Builds on 48.

## Phase O: AI, agents, automation
**[ ] 118. Own AI key (F46).** Anthropic, OpenAI or local Ollama in Settings; key stays on the device, never synced or exported; show that usage may be billed.
**[ ] 119. Privacy switch (F47).** AI off, preview what is sent, mask names, phones, IDs. Required before any other AI step.
**[ ] 120. Approval inbox and autonomy (F20, F21).** Approve, edit, reject. Watch only / Ask first / Auto for harmless internal tasks. Money, legal notices and messages always ask.
**[ ] 121. Timeline and brakes (F22).** What is happening and why, Stop button, spending cap.
**[ ] 122. AI operates the app (F18).** Fixed tool list: read ledger, open ticket, book viewing, draft lease. Writes go through 120.
**[ ] 123. Missions (F17).** Goal such as fill B2; plan, act, adapt; closes only when records prove it.
**[ ] 124. Agent team and auditor (F19).** Collections, leasing, maintenance, accounting; auditor rejects unsupported claims; new agents start in shadow mode.
**[ ] 125. Playbooks (F23).** Arrears, vacancy, move-out, rent review, month close.
**[ ] 126. Automation backtest (F24).** Extends 50, 85, J23: replay a rule on past records before switching on.
**[ ] 127. Digest and night watch (F25, F26).** Daily or weekly brief on open. Closed-app checks only with opt-in sync and a scheduler; confirm cost first.

## Phase P: Money
**[ ] 128. Payment drop box (F27).** Paste M-Pesa texts or import CSV/PDF statements; suggest matches, flag the rest. Extends 38. PDF reading may need AI.
**[ ] 129. Fake Payment Catcher.** Flag reused codes, altered-looking text, payments missing from the statement. State that only the statement confirms.
**[ ] 130. Run my month.** One button: bill rent and water, match pasted payments, prepare receipts and reminders, month report; user handles exceptions. Cannot bill the same month twice.
**[ ] 131. Collections ladder (F28).** Polite, firm, formal draft; legal review before any legal notice; user taps send.
**[ ] 132. Scenarios and digital twin (F29, F32).** Vacancy, rent, cost, renovation changes on a copy.
**[ ] 133. Risk Simulator (F30).** Many possible years from own history; under 12 months, say there is too little.
**[ ] 134. Modelling suite (F31).** Cap rate, IRR, refinance or hold, sell a unit, stress tests; show assumptions.
**[ ] 135. Report packs (F33).** Print-to-PDF and CSV; every figure traceable.
**[ ] 136. Water Thief.** Main meter against unit total; show when the gap jumped and a leak or illegal-connection checklist.
**[ ] 137. Should I Buy This Building?** Price, claimed rents, visit notes: payback years, empty-unit effect, claims still unproven.
**[ ] 138. Build Calculator.** Blocks, cement, roofing, paint at user's prices; payback from new rent; "check with a professional".
**[ ] 139. Tax Day Pack.** Monthly rent and expenses for KRA filing or accountant. No tax rates assumed.

## Phase Q: Tenancy and field work
**[ ] 140. Photograph the rent book.** [AI] Pages to units, tenants, payments, arrears; confirm every unclear item before saving.
**[ ] 141. Walk and talk (F35).** Speech to tickets, vacancies and payment promises, held for approval.
**[ ] 142. Say it once.** "Kevin leaves Friday": inspection, deposit sums, final bill, listing, lead messages as one approval.
**[ ] 143. Ticket triage (F34).** Suggest urgency and trade from text and photo.
**[ ] 144. Scan receipts, IDs, statements (F36).** Fills a form for checking; do not keep the ID image without consent.
**[ ] 145. Condition comparison (F37).** Marks possible new damage on move-in/out photos; a person judges. Extends 30.
**[ ] 146. Vacancy watch and listing text (F38, F39).** Draft relisting, match saved leads, write text with no invented amenities.
**[ ] 147. Drafts and lease reading (F40, F41).** Notices, messages, clauses from real records; extract clauses, flag for lawyer, track dates.
**[ ] 148. Dispute pack (F42).** One tap: lease, payments, notices, photos, proofs. Extends 53.
**[ ] 149. Signing history (F43)** and **calendar export** of viewings, inspections, lease dates (F44).
**[ ] 150. One-tap WhatsApp and SMS (F45).** Note that SMS may cost airtime. Log "Opened".
**[ ] 151. Door codes and Ask the Building.** Sticker per door. Tenant sees balance, reports a fault with photo, sends payment proof, installing nothing [Sync]. Owner points camera at a code for who lived there, paid, broke, cost.
**[ ] 152. Caretaker Mode.** [Sync] Big buttons, Swahili or English: jobs, meters, cash, photos; done and skipped visible.
**[ ] 153. Eyes on the Ground.** [Sync] Weekly photo requests become a visual report for a distant landlord.
**[ ] 154. Fundi Proof.** Compare quotes; release payment after before/after photos and tenant OK; show repeat failures.
**[ ] 155. Family Handover Vault.** One encrypted pack: who pays what, deposits, key holders, documents; test restore. Differs from 54 (agent handover).

## Phase R: Platform
**[ ] 156. Tool Forge (F49).** AI builds a report or calculator in a sandboxed iframe, read-only, no network.
**[ ] 157. Plugins (F50)** with limited permissions.
**[ ] 158. Export API and webhooks (F51).** Needs a server; approval first.
**[ ] 159. MCP server (F48).** Read, draft or approval-only. Needs a server; approval first.
**[ ] 160. Opt-in benchmarking (F52).** Anonymous totals, hidden until enough landlords join.

## Phase S: More new ideas ★
**[ ] 161. Swahili / English switch** for the whole app, tenant pages first.
**[ ] 162. Pay-in-bits plans.** For tenants paid daily or weekly: agreed small amounts and dates, progress bar, links to Handshake.
**[ ] 163. Deposit passport.** Tenant gets a signed receipt with move-in photos; at move-out both see each deduction and its proof, with days since vacating.
**[ ] 164. Rainy season and sea air check.** Coast checklist (roof, gutters, drains, rust, damp) per property before the rains; faults become tickets.
**[ ] 165. Water day log.** Supply days and tanker deliveries, cost per unit, split shown to tenants if the lease allows.
**[ ] 166. Vacancy autopsy.** After each letting: days empty, money lost, where the delay was (repair, listing, viewing, signing).
**[ ] 167. Renewals calendar.** Land rates, permits, insurance with user-entered dates; warn 30 and 7 days.
**[ ] 168. Excel/CSV import** of existing tenants with column mapping, preview, duplicate check and undo.
**[ ] 169. Tenant says "I'm leaving".** Door-code notice with date; starts move-out tasks and relisting after the owner accepts. [Sync]

## Atlas Record rules (read before any step 170–188)
- **ID:** Atlas user ID `ATL-XXXX-XXXX`, random, last character is a check, no look-alike letters. Never the national ID. A lookup reveals nothing, not even whether the ID exists. Rate-limit requests.
- **Points lost** = seriousness × response × certainty × fault × size, then × 0.5^(months old ÷ 12).
- **Seriousness:** small defect 2; security defect 4; rent not paid by due day 4; building water or power failure 6; unsafe condition 8; deposit withheld without agreed reason 8.
- **Response (both sides):** put right in ≤1 day 0.25; ≤3 days 0.5; ≤7 days 1; longer or never 1.5. An agreed early payment plan that is kept: no loss. A later cleared arrear: halve what remains.
- **Certainty:** 1 − 0.5^n for n separate households or proofs; both-signed or statement-matched = 1.
- **Fault:** not the landlord's (utility cut, county ration) = 0. **Size:** one-home problem × min(1, 10 ÷ units); whole-building not scaled.
- **Gains (fade the same way):** on-time month or kept plan +1; building month with no landlord-fault incident +1; deposit or home returned as agreed +3; kept promise +0.5, max one a month.
- **Score** = 70 + min(30, gains) − losses, clamped 0–100. "No history yet" before 3 verified months. Bands: 85+ Strong, 70–84 Good, 50–69 Mixed, below 50 Needs a conversation.
- One incident per problem, place and time; more reporters raise certainty only. 72 hours to answer and 14 days' notice before a loss counts. Disputed = 0 until settled.
- Never record tribe, religion, gender, marital status, health, politics, visitors or character comments. The app never rejects anyone by itself.
- Test cases: wiring fault, 100 households, same day = 1.5; ignored = 9; 1 household, ignored = 4.5. Tenant with 23 on-time months of 24, one 5-day-late 10 months ago, home returned well 14 months ago ≈ 82.

## Phase T: Atlas Record
**[ ] 170. Scoring engine.** `features/score.js`, no dependencies, returns points with reasons. Pass: all test cases above.
**[ ] 171. Real accounts.** Google or email sign-in for landlord, agent and new `docs/tenant/` app. Existing data stays attached to its owner. No SMS sign-in (billed).
**[ ] 172. Atlas ID and Key Card.** ID, QR in plain code, card with seals.
**[ ] 173. Move-in handshake.** Both confirm unit, rent, due day, deposit, date. Extends 104. Unconfirmed tenancies earn nothing.
**[ ] 174. Entries and proof stamps.** Append-only; stamps Both signed, Statement, Photo, One side; corrections are new entries.
**[ ] 175. Deposit Pact and Deposit Clock.** Agreed deductions, wear examples, return days, line-by-line accept or dispute.
**[ ] 176. Move-in Mirror.** Old photo faintly over the live camera; side-by-side slider. Extends 30. Photos stored compressed.
**[ ] 177. Is it just me.** One-tap reports merge into one incident; show how many other homes.
**[ ] 178. Repair Stopwatch.** Stops on tenant confirm, or after 72 h at the reported finish time.
**[ ] 179. Ask Early and Comeback Path.** Payment plans before the due day; repayment after move-out.
**[ ] 180. Server scoring. Ask the owner first: needs Blaze (billing).** Cloud Functions run 170; clients only read. Rules tests: nobody writes a score.
**[ ] 181. Two doors and Glass Log.** Summary grant, full grant, 7-day expiry, withdraw, neutral "Not shared", every view logged. Pass: expired grant reads nothing.
**[ ] 182. Shields.** Retaliation hold (30 days), 14-day notice, reply, Second Look, blind reviews, burst detection.
**[ ] 183. Landlord record and Building Card.** Separate; building history stays on sale. Gate QR shows band, months, repair time, deposits, water days.
**[ ] 184. Area card and House Fit.** Minimum 5 households; no names or units; never changes a score.
**[ ] 185. Lifeline, score ring and seals.** Calm colours, fade dates; seals expire when untrue. Works with Living Building (102).
**[ ] 186. Score Coach and Rent Certificate.** Own reasons only; dated statement of verified payments.
**[ ] 187. Open Door and Good Standing offers.** Off by default; no name until tenant answers; offers are the landlord's choice.
**[ ] 188. Launch gate.** Lawyer review (data protection, credit reporting, defamation, consent), ODPC registration if required, terms in English and Swahili, dispute owner, export and delete, adults only, retention rule, 3-month shadow pilot. No cross-landlord sharing before this passes.

## Phase U: Mizani (building check)
**[ ] 189. Paper test (owner).** Two weeks of morning and evening meter and tank readings from one building. No code.
**[ ] 190. Claims.** Store speaker, method, time and evidence; keep conflicting claims. Mizani never grades a person's honesty and never reads Atlas Record points.
**[ ] 191. Water balance.** Main meter vs unit meters, shared use and tank change, with margin. Extends 136.
**[ ] 192. Blind capture.** No previous or expected figure; live photo, fresh sign, server time; offline marked unconfirmed.
**[ ] 193. Cases and stories.** Candidate explanations, singles and pairs, including "our data is wrong" and "something else"; words with reasons.
**[ ] 194. Next best look.** Rank checks by information gained per cost; stop when the money at stake is below the cost. Test: occupant 30 / workers 30 / toilet 40; yes-chances visit .9/.05/.05 (KSh 300), night meter .2/.05/.9 (150), ask .3/.8/.5 (50). Night meter ranks first.
**[ ] 195. Other balances.** Money, occupancy, keys, time, materials.
**[ ] 196. Random checks.** Lot-drawn, unpredictable; visits only with proper notice; anyone named can reply.

## Left out (cost money)
Smart locks, meter sensors, multi-site listing syndication, automated SMS or WhatsApp bot.

## Build order
97–101, then 102–103 and 115 (show-stoppers). Atlas Record: 170–179, then 101 again, 180–188. Mizani: 189 first, then 190–196. Then 106/114/126, 104–105/148, 120/125 before AI, 3D stages; other server steps last.

---

## 3D House Builder (F53), inside Plan Studio
**[ ] 3D-1.** Show existing plans in 3D: orbit, zoom, floor colours. Old plans get an editable default wall height.
**[ ] 3D-2.** Wall heights, floors, stairs, roof, paint.
**[ ] 3D-3.** Furniture and unit linking (feeds the Living Building).
**[ ] 3D-4.** Walkthrough, time replay, exports.

Layout: projects left, 3D centre, tool bar above, Properties right. Editing 1000px and up; **phones view-only (exception to the Studio rule)**. three.js vendored in `docs/`, loaded on first use; simple shapes; 2D stays usable if 3D fails. Every button: icon, tooltip with key, pressed state, working.

- **View:** 2D Shift+2, 3D Shift+3, Split Shift+4, Walk W (arrows, Esc), Top/Front/Side Shift+T/F/S, Zoom +/-, Reset 0, Cutaway K, Sun slider L (visual only).
- **Build:** Select V, Room R (click corners, Enter), Wall A, Door D (single, double, sliding, swing), Window N (width, height, sill), Opening G, Stairs S (straight, L, U), Column C (round, square), Balcony B, Roof O (flat, gable, hip, slope, overhang), Label T.
- **Floors:** Add Shift+A, Copy Shift+C, Up/Down PageUp/PageDown, Show all H, Delete (tap twice).
- **Furnish:** Furniture F (bed, sofa, table, chair, wardrobe), Fixtures X (toilet, shower, sink, cooker, tank, meter), Outdoors E (gate, wall, parking, paving, plants), Paint P (colour, tile, wood, concrete), Eyedropper I.
- **Edit:** Move M (exact distance), Rotate Q (15°, Alt free), Duplicate Ctrl+D, Mirror Shift+M, Group/Ungroup Ctrl+G/Ctrl+Shift+G, Lock Ctrl+L, Delete (tap twice), Undo/Redo, Snap J, Tape U.
- **Property:** Link unit, Status colours with symbols, Fault/Meter/Asset/Photo pins, Time slider, Unit card.
- **File:** New (blank, bedsitter, 1 bed, 2 bed, block), Save + autosave, Versions, Snapshot PNG, Print plan PDF, Export GLB, Listing card to Design Studio, Backup/Import.
- **Properties panel:** exact editable sizes for walls, doors, windows, rooms (name, area, finish, unit), roof slope.
- **Not included:** photo-quality rendering, structural engineering, approved drawings, camera room scanning.
