# Add a management dashboard

**Version:** 1.0 · **Date:** 2026-11-30 · **Issue:** #16 · **Feature flag:** None. Kanban4sem/MTOGO-Backend#44 removed the ordering flag, and the views are complete when delivered

## Acceptance criteria

Copied from #16. The issue is the source: change the issue first, then this copy.

- [ ] Only admins can open the admin pages. A logged-out visitor is sent to login and back, and other roles see that access is denied
- [ ] The dashboard shows every figure from Kanban4sem/MTOGO-Backend#26 for all of MTOGO and for every restaurant, with whether that restaurant accepts orders
- [ ] A figure with no value is shown as "–"
- [ ] The admin can pick the period: day (1), week (7), month (30), quarter (90), half year (182) or year (365). Week is the default, and the period is kept in the address
- [ ] The admin can see the sales tiers and replace them: minimum sales, service fee and brackets per tier. The default scale's minimum and each scale's first lower limit are fixed at 0.00
- [ ] The admin can give any restaurant its own commission scale, including one that doesn't accept orders, change it, and remove it after confirming
- [ ] Each rule for a scale and the sales tiers is checked in the form before saving, with a message at the field in the user's language. When the backend still refuses a scale, the form says so and keeps the admin's input
- [ ] Saving the sales tiers or an own scale, and removing a tier, a bracket or an own scale, is confirmed in a pop-up first. A save with a broken rule lists the broken rules in a pop-up
- [ ] The minimum viable product matches the backend copy. The glossary matches it apart from Period, which Kanban4sem/MTOGO-Backend#103 copies

## Behaviour

1. An admin can open the admin pages: the dashboard and the commission scales.
2. A visitor who isn't logged in and opens an admin page is sent to login, and returns to the same address, period included, after logging in.
3. A customer, a restaurant manager and a delivery agent who open an admin page see that access is denied, inside the normal site layout.
4. The admin pages share a sidebar in the visual identity of the delivery agent's dashboard, titled "Admin", with the admin's name, the links Dashboard and Commission scales, the language and logout.
5. A logged-in admin sees a Dashboard link to the admin pages directly in the navigation bar, next to Restaurants, and in the account menu.
6. The admin sees the figures for all of MTOGO and a row for every restaurant, sorted by name as the backend sends them, including a restaurant that doesn't accept orders and one with no orders.
7. Each restaurant row shows whether the restaurant accepts orders.
8. For all of MTOGO and for each restaurant, the dashboard shows open orders, open orders per status (Placed, Accepted, Ready and PickedUp, with their status names), orders per 24 hours, rejected orders, sales, and the average delivery, acceptance, preparation, pickup and transit time.
9. Counts are shown as whole numbers, orders per 24 hours with 1 decimal, sales as a price in DKK, and each average time in whole minutes with a unit, all in the selected language's number format.
10. An average time with no value is shown as "–".
11. The admin can pick the period: day (1), week (7), month (30), quarter (90), half year (182) or year (365). The dashboard says which period the figures cover, in the singular for 1 day.
12. The chosen period is kept in the address, so a reload or a shared link shows the same period.
13. Without a period in the address, or with any value other than the six, the dashboard shows week (7).
14. Changing the period fetches the figures for that period.
15. The admin can refresh the figures. The dashboard doesn't update by itself.
16. On a narrow screen the restaurant table scrolls sideways, and the page doesn't.
17. When the figures can't be loaded, the dashboard shows the shared error state, with the error reference on a 5xx.
18. The admin sees every sales tier, sorted by minimum sales, each with its minimum sales, service fee and commission brackets.
19. The first tier is labelled as the default scale. Its minimum sales is fixed at 0.00 DKK and can't be edited, and it can't be removed.
20. The first commission bracket of every scale has a fixed lower limit of 0.00 DKK and can't be removed.
21. The admin can add tiers up to 5, remove any tier except the default scale, add brackets up to 10 per scale, and remove any bracket except the first.
22. The admin can change each minimum sales, service fee, lower limit and commission rate.
23. A new tier starts with a copy of the scale of the tier before it and an empty minimum sales. A new bracket starts empty.
24. Saving replaces the whole list of sales tiers. The admin then sees the tiers the backend saved.
25. The admin can discard their changes, which restores the tiers last loaded.
26. The admin sees every restaurant that has its own commission scale, sorted by name, with its scale.
27. The admin can give a restaurant its own scale. The admin picks from every restaurant that has none, including restaurants that don't accept orders.
28. A new own scale starts as a copy of the default scale.
29. The admin can change a restaurant's own scale, with the same form as a tier's scale.
30. The admin can remove a restaurant's own scale after confirming it, naming the restaurant. The restaurant then gets the sales tiers again.
31. Declining the confirmation keeps the scale.
32. Every field is required. An empty field gets a message at that field.
33. The service fee is from 0.00 to 1,000.00 DKK.
34. A commission rate is from 0.00 to 100.00 %.
35. A lower limit and a minimum sales are from 0.00 DKK.
36. Every amount and rate has at most 2 decimals. A lower limit has at most 8 digits before the decimal point, and a minimum sales at most 10.
37. A scale has 1 to 10 commission brackets, and there are 1 to 5 sales tiers. The form offers no way past these limits.
38. The lower limits of a scale's brackets strictly ascend. A lower limit equal to or below the one before it gets a message at that lower limit.
39. A commission rate is never higher than the rate of the bracket before it. A higher rate gets a message at that rate.
40. The minimum sales of the tiers strictly ascend. A minimum equal to or below the one before it gets a message at that minimum.
41. Every validation message is in the user's language.
42. A form with a broken rule isn't sent, and its messages are shown at the fields.
43. When the backend still refuses a scale or a tier list with 400, the form says in the user's language that it was refused and asks the admin to check the fields. It keeps the admin's input, and nothing is saved.
44. When saving, changing or removing fails for any other reason, the form shows the shared error message, with the error reference on a 5xx, and keeps the admin's input.
45. A successful save, change or removal is confirmed with a notification.
46. The minimum viable product is the same as the backend's copy, version 2.0.
47. The glossary is the same as the backend's copy, with its changelog, plus the term Period.
48. Saving the sales tiers or a restaurant's own scale first asks in a pop-up, saying what the save changes. Only Yes sends it. No keeps the form as it is.
49. Removing a tier or a bracket from the form first asks in a pop-up. No keeps it. The removal reaches the backend only when the form is saved, which asks again.
50. A save with a broken rule opens a pop-up that lists every broken rule with the field it belongs to, such as "Sales tier 2 › Bracket 3 › Commission rate (%)", and says nothing was saved. The messages also stay at the fields.
51. Every pop-up is in the user's language.

## Implementation decisions

- **Role:** the role codes get `ADMIN`. Both admin pages are guarded by the existing protected route with the admin role and the normal site layout for a denied role, as the delivery agent's layout does.
- **Routes:** the admin pages live under `/admin`: the dashboard is its index and the commission scales are at `/admin/commission-scales`. `/dashboard` stays the delivery agent's. Both addresses are constants in the shared paths.
- **Layout:** a new admin layout wraps the existing dashboard layout with the admin's label and links, like the delivery agent's layout. The navigation bar takes each role's links from one table: the admin's Dashboard link is an entry next to Restaurants and is also in the account menu.
- **Features:** two pages, an admin dashboard page and an admin commission page, each with its components, hooks and service in its own feature folder. Features don't import from each other.
- **API:** no change to paths, DTOs or status codes. A new admin endpoint module calls:
  - `GET /v1/admin/dashboard?days=` from Kanban4sem/MTOGO-Backend#26, with `cache: 'no-store'`
  - `GET /v1/admin/commission-scales`, `PUT /v1/admin/commission-scales/tiers`, `PUT /v1/admin/commission-scales/restaurants/{id}` and `DELETE /v1/admin/commission-scales/restaurants/{id}` from Kanban4sem/MTOGO-Backend#23
- **Every restaurant:** the commission page takes the restaurants it can pick from from the dashboard endpoint, with the shortest period, because it is the only endpoint that lists every restaurant, including those that don't accept orders. `GET /v1/restaurants` lists only restaurants that accept orders. The commission service says why in a comment. No follow-up issue: a dedicated admin restaurant list would only remove this dependency.
- **Period:** a pure function reads the period from the address and gives one of the six periods, or 7. The picker is the shared segmented control, and choosing a period replaces `days` in the address.
- **Figures:** the total is a grid of figure tiles, and the restaurants are one table with a row per restaurant and a column per figure plus whether it accepts orders. The column headers use the glossary's names. Pure formatting functions per figure type give "–" for `null` and use the language's number format, with the existing price formatting for sales.
- **Refresh:** a refresh button, as on the delivery agent's orders. No polling.
- **Scale form:** one form component edits a scale and is used for each tier and for a restaurant's own scale. Amounts and rates are number inputs with steps of 0.01, in DKK and %. The form says that lower limits are DKK excluding VAT. Values are sent as JSON numbers.
- **Validation:** pure validation functions for a scale and for the tier list check every rule in behaviours 32–40 and return each broken rule with the field it belongs to. The form shows a translated message at that field. The backend's `detail` is never shown, as the [frontend errors](../coding-standards.md#frontend-errors) rule requires, so the rules are checked in the form rather than taken from the backend's English text.
- **Errors:** a 400 gets the page's own translated message from behaviour 43, chosen by `status`. Every other error keeps the client's general message.
- **Notifications:** successful changes use the shared notification component from #41.
- **Pop-ups:** one modal confirm dialog in the commission feature asks before every save and removal, and lists the broken rules of a save. A pure function names a field from its path in the validation, and an own scale's field names start with the restaurant's name.
- **Glossary:** _Period_ is added under Operations, and the backend's changelog is copied with a row for 1.2. Kanban4sem/MTOGO-Backend#103 copies the term to the backend.
- **Minimum viable product:** replaced with the backend's version 2.0.
- **ADRs:** none.

## Testing decisions

There is no frontend test framework yet (#52), but `npm test` runs `node:test` on pure modules from `src/`. The pure functions below are tested there, with [test/localization.test.js](../../test/localization.test.js) as prior art. Each rule set is a table of rows in its test file, named after the rule set.

- **Period from the address:** EP over the six periods, a missing value, `abc` and `7.5`, plus BVA at 0, 1, 365 and 366, where 0 and 366 give 7. Rule set `read-period`. Catches a period that isn't offered reaching the API, and a lost default.
- **Figure formatting:** EP over a count, orders per 24 hours, sales and minutes, with `null` minutes, in Danish and English. Rule set `format-figure`. Catches a missing "–" and the wrong decimals or unit.
- **Scale validation:** BVA on the service fee at −0.01, 0.00, 1,000.00 and 1,000.01, a rate at −0.01, 0.00, 100.00 and 100.01, a lower limit with 8 and 9 digits before the decimal point and with 2 and 3 decimals, and 1, 10 and 11 brackets. EP on an empty field. A lower limit equal to, 0.01 above and 0.01 below the one before it, and a rate 0.01 above, equal to and 0.01 below the one before it. `expected` is `ACCEPT`, or the field and the broken rule. Rule set `validate-scale`. Catches a form that sends what the backend refuses, refuses a valid scale, or puts the message at the wrong field.
- **Tier validation:** BVA on 1, 5 and 6 tiers, a minimum equal to, 0.01 above and 0.01 below the one before it, a minimum with 10 and 11 digits before the decimal point and with 3 decimals, and one tier with an invalid scale. `expected` as for `validate-scale`. Rule set `validate-tiers`. Catches a tier list the backend refuses, and a tier's invalid scale left unreported.
- **Localization:** the existing localization test finds every message file, so it checks that the new files have the same keys and placeholders in Danish and English.
- **Lint and build:** `npm run lint`, `npm test` and `npm run build` pass.
- **Field names:** EP over every field path: the list paths, the default scale and a later tier, the first and last bracket, a restaurant's own scale and a new own scale. Rule set `field-name`. Catches a broken rule listed under the wrong tier, bracket or field.
- **Manual checks against the running API** (behaviours 1–45 and 48–51):
  - the seeded admin logs in and opens `/admin`
  - a customer, a restaurant manager and a delivery agent see that access is denied
  - a logged-out visitor goes to login and returns to `/admin?days=30`
  - each of the six periods sends its `days`, and an invalid `?days=` shows week
  - a `null` average time shows "–"
  - a restaurant that doesn't accept orders is listed and marked
  - a restaurant with no orders shows zeros and "–"
  - the table scrolls sideways at phone width
  - a failed load shows the shared error state
  - a valid tier list is saved and is still there after a reload
  - each comparison rule and each field rule shows its message at the right field, and a 6th tier and an 11th bracket can't be added
  - a restaurant that doesn't accept orders is given its own scale, which is then changed
  - Remove with No keeps the scale, and with Yes removes it
  - a 400 from the backend, provoked by changing a request in the browser's developer tools, shows the refused message and keeps the input
  - a failure other than 400 keeps the input
  - saving tiers and an own scale asks first, and No sends nothing
  - removing a tier and a bracket asks first, and No keeps it
  - a save with broken rules lists them in a pop-up, with their fields
  - the period note is in the singular for a day, in both languages
  - the admin's Dashboard link is in the navigation bar
  - both pages work in Danish and English

## Out of scope

- Orders per channel on the dashboard (#61).
- MTOGO's revenue on the dashboard (#62).
- Browsing orders as an admin (#63).
- Deactivating restaurants and contacting their managers (#67).
- Restaurant managers seeing the commission and service fee on their orders (#71).
- The delivery agent dashboard's divider between shared and personal views (#72).
- Live updates, all-time figures and calendar-day periods.
- A history of scale changes.
- An admin endpoint that lists every restaurant.

## Further notes

The issue was kept as one, with the dashboard and the commission scales together, because of the time constraint.

## Implementation notes

<!-- Written by /mtogo-implement and /mtogo-review. -->

### Spec 1.0 - 2026-11-30 - #16

- **Built:** The admin role and the admin pages under `/admin`, guarded for admins with the admin sidebar and a Dashboard link in the navigation bar. The dashboard shows every figure as tiles for all of MTOGO and as a table row per restaurant, with whether it accepts orders, for the period picked in the address, and has a refresh button. The commission scales page edits and replaces the sales tiers, and gives, changes and removes a restaurant's own scale after confirming. Every rule is checked in the form, with a message at the field in the user's language. The minimum viable product is the backend's version 2.0.
- **Deviations:**
  - The shared input can now show its message visibly with an opt-in flag. Before, it only gave the message to screen readers, and the other forms still do.
  - Choosing a period replaces the current history entry, so going back leaves the dashboard rather than stepping through periods.
  - A form with a broken rule also says above its buttons that some fields need correcting. The messages themselves stay at the fields.
  - In English, an average time reads "45 mins", which is the browser's own short unit for minutes.
  - The tests' `@/` import hooks moved from the localization test to a shared helper in `test/support/`, so every test file can use them.
  - A few things the spec doesn't ask for:
    - The dashboard notes that open orders are counted right now and the other figures cover the period.
    - The commission page has a retry button when it fails to load.
    - The dashboard says so when there are no restaurants, and the commission page says so when every restaurant has its own scale.
  - Text the browser can't read as a number in an amount field gets the message to enter a number, not the message for an empty field.
  - The default scale's minimum sales and each scale's first lower limit are set to 0.00 when the form loads, so the form sends 0.00 even if the stored value differs.
- **Tests:** `node:test` tables for the rule sets `read-period`, `format-figure`, `validate-scale` and `validate-tiers` in files named after them, and the localization test covers the new message files. The extra rule set `commission-drafts` covers changing, adding and removing brackets, the fixed 0.00 values on load, and keeping one message per field. `npm run lint`, `npm test` and `npm run build` pass. The manual checks against the running API were run after the manual review, below.
- **Follow-up:** None.

#### Changes after the manual review

- **Built:** behaviours 48–51. Every save of the sales tiers or an own scale asks in a pop-up first, removing a tier or a bracket asks first, and a save with a broken rule lists the broken rules with their fields in a pop-up. The admin's Dashboard link is also directly in the navigation bar, and the period note is in the singular for a day.
- **Deviations:** the dialog that asked before removing an own scale became the shared confirm dialog of the commission page, with a unique title id per dialog.
- **Tests:** the rule set `field-name`. `npm run lint`, `npm test` and `npm run build` pass. The API checks passed against the running backend with the `local` profile: login, the six periods, the restaurants and `null` averages, saving tiers, a 400 that saves nothing, and giving, changing and removing an own scale. The developer ran the UI checks, apart from part of the commission scales.

#### Changes after review round 2

- **Built:** the list pop-up shows every broken rule, not only the first per field, and an own scale's field names start with the restaurant's name, or "New own scale" before a restaurant is chosen. Removing a tier, a bracket or an own scale shares one pending-removal hook, and tiers and brackets share one removal pop-up. The default scale can't be removed in the pure `removeTier`, as the first bracket can't in `removeBracket`. The admin's navigation entry comes from the same per-role table as the account menus. The English period note for a day reads "the last day", as the Danish does.
- **Deviations:** None.
- **Tests:** `commission-drafts` gains rows for removing the default scale, a middle tier and the last tier. `field-name` tests `fieldNameParts`, which replaced `fieldName`. `npm run lint`, `npm test` and `npm run build` pass. The UI checks for the commission scales weren't all run before this round, and this round changed the pop-ups, so these manual checks are still open:
  - saving tiers and an own scale asks first, and No sends nothing
  - removing a tier, a bracket and an own scale asks first, and No keeps it
  - a save with broken rules lists every broken rule with its field, with the restaurant's name first for an own scale
  - the period note is in the singular for a day, in both languages
  - the admin's Dashboard link is in the navigation bar and the account menu, and the restaurant manager's menu is unchanged
  - every pop-up in Danish and English
- **Follow-up:** None.

## Changelog

| Version | Date       | Change        | Issue |
| ------- | ---------- | ------------- | ----- |
| 1.0     | 2026-11-30 | First version | #16   |
