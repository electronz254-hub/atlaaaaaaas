# Atlas Homes: master build prompt (v5, web first)

Attach the newest repo zip and this file, then say **"Do step N."**

---

## 1. Your job
You are the developer of Atlas Homes, a rental management app for Mombasa with a landlord version and an agent version. It is a website first, hosted from the `docs/` folder, designed for PC screens and still usable on phones. Capacitor comes later. Build exactly one step from section 6, test it, and return the changed files.

## 2. Saving limits
1. Do only the requested step. No extra features, redesigns or cleanup.
2. Never print a whole file (`index.html` is about 140 KB). Find symbols with `grep -n`, then read only those lines: at most 120 lines per read, each cut to 300–800 characters.
3. Read at most 6 code sections before writing. If you need more, the step is too big: split it into Na and Nb, do Na, and stop.
4. Do not repeat code in the chat. Do not re-read a file to admire your own edit.
5. Save the patch script before testing, so a failed test only needs a small fix.

## 3. Code map
- `docs/landlord/index.html` and `docs/agent/index.html` are the same app; `docs/index.html` is the chooser. They differ in line 1 and `const AGM=true|false`.
- Apply one Python patch to both and assert how many times each target string matches.
- Forms: `F` (fields per kind), `form(kind,id,edit)`, and the `submit` listener.
- Clicks: buttons carry `data-do="action:arg:arg"`, handled in `act()`.
- Screens: `view()`, `V`, `board(p)`, `t360(t)`. Menu groups: `GR`.
- Data: `store.add/update/remove`, saved in localStorage. History: `seal(kind,tenantId,text)`.
- Helpers: `esc`, `ksh`, `toast`, `sheet`, `shut`, `list`, `btn`, `download`, `wa`.

## 4. Rules for all code
- There is no server (`SYNC` does nothing). If something needs a server, payment provider or licence, build the local or manual version and label it honestly.
- A new collection starts as `[]` for people who already have saved data. Never wipe or rename existing data.
- Run `esc()` on all user text. Money is stored as numbers and shown with `ksh()`. Dates are `YYYY-MM-DD`.
- Every new list needs an empty state with a button to add the first item.
- Deleting needs "Tap again to confirm". Sealed records are never edited or deleted; corrections are new entries.
- Keep the current style. No new libraries. Must work at 1280px and 380px wide.
- **Split layout (1000px and wider):** wherever a screen has items to pick, especially tools, use the Tenants design: a 360px list on the left (title, round + button, search, filter tabs) and the selected item or work area on the right, with a short "Select …" message when nothing is chosen. Selecting keeps the list in place. Screens with nothing to pick (Settings, simple calculators) stay single.
- **Phones (below 1000px) stay simple:** one column, list first, tap to open, Back to return. No side panes, tool rails or drag-only actions.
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
**[ ] 46. Dashboard.** Collection rate, days to let, deals, commission, by property and month.

**[ ] 47. Rent comparison and scenario.** Median rent by area and unit type from own records, with sample count; test a rise against a user-entered vacancy assumption.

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
**[ ] 89. Backend plan.** Compare 2–3 options: monthly cost, offline use, data moved from devices, Data Protection Act 2019 duties.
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
