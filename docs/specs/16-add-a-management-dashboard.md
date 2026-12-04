# Add a management dashboard

**Version:** 4.0 · **Date:** 2026-12-04 · **Issue:** #16, amended by #74, #75 and #67 · **Feature flag:** None. Kanban4sem/MTOGO-Backend#44 removed the ordering flag, and the views are complete when delivered. #74, #75 and #67 also ship without a flag

## Acceptance criteria

Copied from #16, #74, #75 and #67. The issues are the source: change the issue first, then this copy.

### From #16

The first criterion from #74 replaced the criterion that the dashboard shows every figure for all of MTOGO and every restaurant. #74 also adds the glossary term Restaurant view, which Kanban4sem/MTOGO-Backend#108 copies, so the glossary matches the backend apart from Period and Restaurant view until both copies are made.

- [ ] Only admins can open the admin pages. A logged-out visitor is sent to login and back, and other roles see that access is denied
- [ ] A figure with no value is shown as "–"
- [ ] The admin can pick the period: day (1), week (7), month (30), quarter (90), half year (182) or year (365). Week is the default, and the period is kept in the address
- [ ] The admin can see the sales tiers and replace them: minimum sales, service fee and brackets per tier. The default scale's minimum and each scale's first lower limit are fixed at 0.00
- [ ] The admin can give any restaurant its own commission scale, including one that doesn't accept orders, change it, and remove it after confirming
- [ ] Each rule for a scale and the sales tiers is checked in the form before saving, with a message at the field in the user's language. When the backend still refuses a scale, the form says so and keeps the admin's input
- [ ] Saving the sales tiers or an own scale, and removing a tier, a bracket or an own scale, is confirmed in a pop-up first. A save with a broken rule lists the broken rules in a pop-up
- [ ] The minimum viable product matches the backend copy. The glossary matches it apart from Period, which Kanban4sem/MTOGO-Backend#103 copies

### From #74

- [ ] The dashboard shows, for all of MTOGO and for each restaurant, only open orders, orders per 24 hours, rejected orders, sales and average delivery time, plus whether each restaurant accepts orders
- [ ] Clicking a restaurant opens its restaurant view at its own address, which keeps the period
- [ ] A restaurant view shows every figure for the restaurant, grouped into orders and sales, open orders per status, and delivery with the average time of each step
- [ ] The same details for all of MTOGO open from the dashboard at their own address, which keeps the period
- [ ] The admin can change the period on a detail page and go back to the dashboard with the same period
- [ ] A restaurant with no orders shows zeros and "–", and an unknown restaurant shows that it wasn't found

### From #75

- [ ] At 375 px wide, no admin page scrolls sideways
- [ ] All text is at least the site's body size and readable without zooming
- [ ] Every figure on the dashboard, in its detail views and in each restaurant view, and every field on the commission scales page, can be read and used on a phone
- [ ] The admin sidebar doesn't take the width from the content on a phone

### From #67

- [ ] Only admins can deactivate any restaurant, and a deactivation needs at least one reason
- [ ] A deactivation records the admin, the time and the reasons
- [ ] The restaurant manager can see the reasons for their restaurant's deactivation
- [ ] The restaurant view from #74 shows the email and phone of the restaurant's managers
- [ ] A restaurant deactivated by an admin can't be reactivated by its restaurant manager
- [ ] The admin deactivates a restaurant from its restaurant view

## Behaviour

Behaviours 1–51 come from #16, and #74 changed behaviour 8. Behaviours 52–67 come from #74. A detail page is a restaurant view or the details for all of MTOGO.

1. An admin can open the admin pages: the dashboard and the commission scales.
2. A visitor who isn't logged in and opens an admin page is sent to login, and returns to the same address, period included, after logging in.
3. A customer, a restaurant manager and a delivery agent who open an admin page see that access is denied, inside the normal site layout.
4. The admin pages share a sidebar in the visual identity of the delivery agent's dashboard, titled "Admin", with the admin's name, the links Dashboard and Commission scales, the language and logout.
5. A logged-in admin sees a Dashboard link to the admin pages directly in the navigation bar, next to Restaurants, and in the account menu.
6. The admin sees the figures for all of MTOGO and a row for every restaurant, sorted by name as the backend sends them, including a restaurant that doesn't accept orders and one with no orders.
7. Each restaurant row shows whether the restaurant accepts orders.
8. For all of MTOGO and for each restaurant, the dashboard shows only open orders, orders per 24 hours, rejected orders, sales and the average delivery time. The other figures are on the detail pages.
9. Counts are shown as whole numbers, orders per 24 hours with 1 decimal, sales as a price in DKK, and each average time in whole minutes with a unit, all in the selected language's number format.
10. An average time with no value is shown as "–".
11. The admin can pick the period: day (1), week (7), month (30), quarter (90), half year (182) or year (365). The dashboard says which period the figures cover, in the singular for 1 day.
12. The chosen period is kept in the address, so a reload or a shared link shows the same period.
13. Without a period in the address, or with any value other than the six, the dashboard shows week (7).
14. Changing the period fetches the figures for that period.
15. The admin can refresh the figures. The dashboard doesn't update by itself.
16. At viewport widths below 48 rem, the sidebar becomes a header with a full-screen menu, figures fit the content column, restaurants appear as linked cards and commission bracket fields stack. Each card shows the same figures and order acceptance status as a table row.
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
47. The glossary is the same as the backend's copy, with its changelog, plus the terms Period and Restaurant view.
48. Saving the sales tiers or a restaurant's own scale first asks in a pop-up, saying what the save changes. Only Yes sends it. No keeps the form as it is.
49. Removing a tier or a bracket from the form first asks in a pop-up. No keeps it. The removal reaches the backend only when the form is saved, which asks again.
50. A save with a broken rule opens a pop-up that lists every broken rule with the field it belongs to, such as "Sales tier 2 › Bracket 3 › Commission rate (%)", and says nothing was saved. The messages also stay at the fields.
51. Every pop-up is in the user's language.
52. Each restaurant has a link to its restaurant view in the table or mobile card, with the dashboard's period.
53. Below the figures for all of MTOGO, a "Show details" link opens the details for all of MTOGO, with the dashboard's period.
54. A restaurant view has its own address, `/admin/restaurants/<id>?days=<period>`, and the details for all of MTOGO are at `/admin/mtogo?days=<period>`. A reload or a shared link shows the same page and period, and behaviours 2, 3 and 13 apply to both addresses.
55. A detail page is headed with the restaurant's name or "All of MTOGO". A restaurant view shows whether the restaurant accepts orders, also when it doesn't.
56. A detail page shows every figure for the restaurant or for all of MTOGO, in three sections, in this order:
    - **Orders and sales:** orders per 24 hours, rejected orders and sales.
    - **Open orders:** open orders, then open orders per status in the order Placed, Accepted, Ready and PickedUp, with their status names. The section says that open orders are counted right now, not for the period.
    - **Delivery:** the average delivery time, then the average acceptance, preparation, pickup and transit time in that order, each with a line saying from which status to which it runs.
57. The Delivery section doesn't present the step times as adding up to the delivery time.
58. Each section has its own heading and a short lead sentence that says what it shows.
59. Figures on a detail page are formatted as in behaviours 9 and 10. A restaurant with no orders shows 0 for each count and sales, and "–" for each average time.
60. A detail page has the same period picker and period note as the dashboard, and behaviours 11–14 apply to it.
61. A detail page has a refresh button and doesn't update by itself.
62. A "Back to dashboard" link on a detail page opens the dashboard with the detail page's current period.
63. The sidebar marks Dashboard as the current page on the dashboard and on both detail pages, and not on the commission scales.
64. When the restaurant in the address isn't among the restaurants on the dashboard, the restaurant view says that the restaurant wasn't found and links back to the dashboard with the period. It isn't shown as a failed request.
65. When the figures can't be loaded, a detail page shows the shared error state, with the error reference on a 5xx.
66. On a narrow screen a detail page fits the screen, without the page scrolling sideways.
67. Every text on the detail pages is in the user's language.
68. The restaurant view shows the activation state, and each manager's email and phone number when available.
69. An admin can deactivate an active or self-deactivated restaurant with one to ten non-blank reasons, each up to 1000 characters. The reasons keep their order and the form trims surrounding whitespace.
70. The successful action shows the recorded admin, time and reasons, and the restaurant view updates its status and order acceptance. A deactivation by another admin also updates the status when the server reports a conflict.
71. A restaurant manager reads the reasons for an admin deactivation in the restaurant's settings. The activation action is unavailable while the restaurant has that status.
72. An admin can start a support conversation by choosing a restaurant and manager from Support, or by selecting a manager in the restaurant view. The subject and first message are required. The form opens the new conversation after sending.
73. Admins have a Support link in the dashboard navigation. Restaurant managers find Support under Administration and see their own conversations at `/support`. A conversation at `/support/:id` opens directly for a signed-in account with access. The backend checks that access and allows the conversation owner and admins.
74. A conversation shows the latest page of messages initially and lets users browse earlier pages. The owner and admins can reply while it is open. An admin can close it, and both sides can still read its message history.
75. Restaurant managers can start a support conversation from the support list with a subject and first message. The new conversation opens when the message is sent.
76. A restaurant manager's default login destination and the Dashboard link in the public account menu both open `/restaurant/dashboard`. It shows the orders view. Existing links to `/restaurant/orders` redirect there with their query and fragment.
77. In a support thread, the other participant appears as MTOGO Support or the restaurant's name when the admin can look it up.
78. The restaurant manager's notification bell on the public site links to recent conversations whose latest message came from MTOGO Support. Read status is saved per account in the browser.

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
- **Figures:** the total is a grid of figure tiles, and the restaurants are one table with a row per restaurant and a column per figure on the dashboard plus whether it accepts orders. Since #74, one table of figure definitions says which figures the dashboard shows and which section each one belongs to on a detail page. The column headers use the glossary's names. Pure formatting functions per figure type give "–" for `null` and use the language's number format, with the existing price formatting for sales.
- **Refresh:** a refresh button, as on the delivery agent's orders. No polling.
- **Scale form:** one form component edits a scale and is used for each tier and for a restaurant's own scale. Amounts and rates are number inputs with steps of 0.01, in DKK and %. The form says that lower limits are DKK excluding VAT. Values are sent as JSON numbers.
- **Validation:** pure validation functions for a scale and for the tier list check every rule in behaviours 32–40 and return each broken rule with the field it belongs to. The form shows a translated message at that field. The backend's `detail` is never shown, as the [frontend errors](../coding-standards.md#frontend-errors) rule requires, so the rules are checked in the form rather than taken from the backend's English text.
- **Errors:** a 400 gets the page's own translated message from behaviour 43, chosen by `status`. Every other error keeps the client's general message.
- **Notifications:** successful changes use the shared notification component from #41.
- **Pop-ups:** one modal confirm dialog in the commission feature asks before every save and removal, and lists the broken rules of a save. A pure function names a field from its path in the validation, and an own scale's field names start with the restaurant's name.
- **Glossary:** _Period_ is added under Operations, and the backend's changelog is copied with a row for 1.2. Kanban4sem/MTOGO-Backend#103 copies the term to the backend.
- **Minimum viable product:** replaced with the backend's version 2.0.
- **ADRs:** none.

### Detail pages (#74)

- **Routes:** the shared paths get `/admin/mtogo` and the route `/admin/restaurants/:restaurantId`, with builder functions for these two pages and the dashboard that take the period and put it in `days`. Both routes are lazy children of the admin layout, so they keep the admin guard and the sidebar.
- **Feature:** the detail pages live in the admin dashboard feature, because they share its period, formatting and service. One detail component renders both pages and takes whether it shows a restaurant or all of MTOGO. A restaurant view takes the restaurant from the route. #61, #63 and #67 add their sections to this component.
- **Period:** reading and replacing `days` moves out of the dashboard hook into a hook that the dashboard and the detail pages share.
- **Data:** a detail page calls the same `GET /v1/admin/dashboard?days=` as the dashboard. A pure function takes the response and the restaurant id from the route, compared as text, and gives the total, the matching restaurant, or nothing when no restaurant matches. Nothing means the not-found state from behaviour 64.
- **Sections:** each section is a list of figure tiles with a heading and a lead sentence. The open statuses and the steps are ordered lists in lifecycle order. Each step's line takes its wording from the glossary's definition of that time.
- **Sidebar:** the Dashboard link must be marked on `/admin`, `/admin/mtogo` and `/admin/restaurants/…`, but not on `/admin/commission-scales`, which is also below `/admin`. If the shared sub-navigation links can't express this, they get an opt-in way to mark a link for more paths, and the delivery agent's sidebar stays as it is.
- **Not found:** the shared request state with a translated title and a link back to the dashboard.
- **Glossary:** _Restaurant view_ is added, with a row for 1.3, and the code names the page after it. Kanban4sem/MTOGO-Backend#108 copies the term to the backend.
- **API:** no change.
- **ADRs:** none.

### Restaurant deactivation and support (#67)

- The restaurant view reads the activation and manager contacts from the dashboard. The deactivation action uses `POST /v1/admin/restaurants/{restaurantId}/deactivations`. Its receipt uses the response from that action, and the restaurant's settings read deactivation reasons from `GET /v1/restaurant/profile`.
- The admin's Support form gets restaurant contacts from the dashboard with a one-day period. Both admin entry points use the manager-specific opening endpoint. A restaurant manager opens a conversation through `POST /v1/support-conversations`. The support list, thread, messages and closure use the support endpoints in [backend #97](https://github.com/Kanban4sem/MTOGO-Backend/issues/97). They follow the API's one-based pagination and access rules. Users can refresh a conversation to see new activity.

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
  - at 375 px the dashboard uses restaurant cards and the admin pages fit without sideways scrolling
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

### Tests for the detail pages (#74)

- **Finding a detail page's figures:** EP over the total, a known restaurant id, an unknown id, a malformed id such as `abc`, and an empty restaurant list. Rule set `find-detail-figures`. Catches the wrong restaurant being shown, and a crash instead of the not-found state.
- **Paths with the period:** the restaurant view, the details for all of MTOGO and the dashboard for each of the six periods. Rule set `admin-detail-path`. Catches a link that drops or changes the period.
- **Localization:** the existing localization test checks the new messages in Danish and English.
- **Lint and build:** `npm run lint`, `npm test` and `npm run build` pass.
- **Manual checks against the running API** (behaviours 8 and 52–67):
  - the dashboard's tiles and table show only open orders, orders per 24 hours, rejected orders, sales and average delivery time
  - a restaurant's name opens its restaurant view with the same `days`
  - "Show details" opens the details for all of MTOGO with the same `days`
  - each section shows the right figures in the right order, with the status names, in Danish and English
  - changing the period on a detail page sends the new `days`, and "Back to dashboard" returns with that period
  - a reload and a shared link keep the page and the period
  - a restaurant with no orders shows 0 and "–"
  - a restaurant that doesn't accept orders shows so in its view
  - an unknown id shows that the restaurant wasn't found, with a working link back
  - a failed load shows the shared error state
  - the sidebar marks Dashboard on both detail pages and not on the commission scales
  - a detail page fits a phone-width screen
  - a logged-out visitor who opens a restaurant view returns to it, period included, after logging in

### Tests for restaurant deactivation and support (#67)

- Component tests cover eligible and ineligible activation states, validation, the audit receipt, manager contacts, conflicts, server errors and manager-side reasons.
- Component tests cover the contact request, reply, latest page and older messages, signed-out and inaccessible visits, and closed conversation history.
- Playwright covers the admin and manager support navigation at 375 px in Chromium and Firefox, including starting a conversation directly from Support in both roles, a direct reload and closing it as an admin. It checks the restaurant login destination and the Dashboard link in the public account menu.

## Out of scope

- Orders per channel on the dashboard (#61).
- MTOGO's revenue on the dashboard (#62).
- Browsing orders as an admin (#63).
- Restaurant managers seeing the commission and service fee on their orders (#71).
- The delivery agent dashboard's divider between shared and personal views (#72).
- Live updates, all-time figures and calendar-day periods.
- A history of scale changes.
- An admin endpoint that lists every restaurant.
- An admin endpoint for one restaurant's figures. A detail page picks its figures from the whole dashboard (#74).
- Orders per channel (#61) and a restaurant's orders (#63) in the restaurant view.

## Further notes

The issue was kept as one, with the dashboard and the commission scales together, because of the time constraint.

Issue #74 groups a detail page's figures into sections that follow an order's life, so the page reads from top to bottom instead of showing every figure at once. The glossary avoids "overview" and "key figure", so the slimmed page is still the dashboard, and its figures are the dashboard's figures.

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

### Spec 2.0 - 2026-12-01 - #74

- **Built:** The dashboard's tiles and table show only open orders, orders per 24 hours, rejected orders, sales and the average delivery time, plus whether each restaurant accepts orders. Each restaurant's name links to its restaurant view at `/admin/restaurants/<id>?days=<period>`, and "Show details" below the tiles links to the details for all of MTOGO at `/admin/mtogo?days=<period>`. One detail component shows both pages. It has the restaurant's name or "All of MTOGO" as its heading and browser-tab title, and the restaurant view shows whether the restaurant accepts orders. It shows the sections Orders and sales, Open orders and Delivery, each with a heading and a lead sentence. The open statuses and the steps are ordered lists, and each step has a line taken from the glossary. A detail page has the same period picker, period note and refresh button as the dashboard, plus a "Back to dashboard" link that keeps the period. An unknown restaurant shows that it wasn't found, with a link back. The sidebar marks Dashboard on both detail pages through a new opt-in `currentOn` on the shared sub-navigation links. The dashboard and the detail pages share one heading with the refresh button and one loading and error state. The glossary has the term Restaurant view, which Kanban4sem/MTOGO-Backend#108 copies.
- **Deviations:**
  - The figure tiles moved from a description list to a list, so that the open statuses and the steps can be ordered lists. The dashboard's tiles use the same component.
  - On a detail page, the open orders per status are labelled with the status name alone, because the section heading already says Open orders. The message for "Open: <status>" is gone.
  - The Delivery section's lead sentence says that each step is averaged over the orders that reached it, so the steps don't add up to the delivery time. This is how behaviour 57 is met.
  - The restaurant view is headed and titled "Restaurant view" while it loads and when the restaurant isn't found.
  - The restaurant names in the dashboard's table are underlined, so they read as links in a table of figures.
  - `formatFigure.js` moved to the `FigureTiles` folder and `dashboardPeriod.js` to the `DashboardPeriod` folder, and their tests' imports followed them. The `days` parameter's name moved to the shared paths as `ADMIN_PERIOD_PARAMETER`, so that the path builders and the period hook share it.
- **Tests:** the rule sets `admin-detail-path` and `find-detail-figures` in files named after them, and the localization test covers the new messages. `npm run lint`, `npm test` and `npm run build` pass. The developer ran the manual checks against the running API in [Tests for the detail pages](#tests-for-the-detail-pages-74) after review round 1, and they all passed.
- **Follow-up:** None.

### Spec 3.0 - 2026-12-04 - #75

- **Built:** The admin, restaurant and delivery agent dashboards and the public site share a full-screen navigation dialog at widths below 48 rem. The close button occupies the hamburger's position, with the language selector beside it and the account name on the left in dashboards. The dashboard links form one column, with logout in a separate area underneath. Dashboard sub-navigation options scroll horizontally when they exceed the available width. The public account dropdown expands within the menu. The admin dashboard shows a card for every restaurant at phone width and keeps the selected period in each details link. Figure text wraps, and commission bracket fields stack.
- **Tests:** Component tests cover the four menus, the public account dropdown and restaurant card links and figures. Playwright checks all admin pages at 375 px, tests a commission field edit, and checks menu dismissal and control placement.

### Spec 4.0 - 2026-12-04 - #67

- **Built** — Restaurant activation and manager contacts in the admin restaurant view, deactivation reasons in the manager's settings, and support conversations with replies and admin closure. Support is in both dashboards' navigation. Admins can choose a restaurant and manager there, and restaurant managers can open conversations with MTOGO. The restaurant login and account menu lead to `/restaurant/dashboard`.
- **Deviations** — Participants refresh the conversation to see new activity.
- **Tests** — The `admin-restaurant-deactivation`, `restaurant-management` and `support-conversation` component tests, plus the `restaurant-support` and `login-landing` Playwright tests.
- **Follow-up** — None.

## Changelog

| Version | Date       | Change                                                                            | Issue |
| ------- | ---------- | --------------------------------------------------------------------------------- | ----- |
| 1.0     | 2026-11-30 | First version                                                                     | #16   |
| 2.0     | 2026-12-01 | The dashboard is slimmed, with a restaurant view and the details for all of MTOGO | #74   |
| 3.0     | 2026-12-04 | Admin pages and shared navigation work at phone width                             | #75   |
| 4.0     | 2026-12-04 | Restaurant deactivation, manager contacts and their support conversations         | #67   |
