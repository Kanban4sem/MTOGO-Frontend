# Validate addresses against the Danish address register

**Version:** 1.0 · **Date:** 2026-12-03 · **Issue:** #80 · **Feature flag:** None. The address register key in the build switches the suggestions on or off

## Acceptance criteria

Copied from #80. The issue is the source: change the issue first, then this copy.

- [ ] In checkout and customer settings, a customer who has typed at least 3 characters gets suggestions of real Danish addresses, and picking one fills the street, postal code and city
- [ ] When the build has no address register key, or the address register refuses or doesn't answer, the address fields work without suggestions and show no error
- [ ] In checkout and customer settings, a street without a house number from 1 to 999 after the street name is flagged at the street field before the customer submits
- [ ] When the backend refuses an address, the view shows a message at the field the backend names: street, postal code or country
- [ ] Registration flags a postal code that isn't four digits before sending it, and shows an error at the postal code field when the backend says the postal code doesn't exist
- [ ] Registration's country is Denmark and can't be changed
- [ ] The views that suggest addresses show the data credit: "Indeholder data fra Klimadatastyrelsen, anvendt under CC BY 4.0", or in English "Contains data from Klimadatastyrelsen, used under CC BY 4.0"
- [ ] No request to the address register carries the customer's MTOGO access token

## Behaviour

Behaviours 1–14 are the suggestions, 15–17 the checks before sending, 18–22 the refused addresses and 23–28 registration.

1. In checkout, a customer who enters a delivery address gets suggestions under the street field. In customer settings, a customer who adds or edits a saved delivery address gets them under that address's street field.
2. Suggestions are asked for when the street field holds at least 3 characters, not counting surrounding spaces, and the customer has stopped typing for 300 ms. Fewer than 3 characters close the list and ask for nothing.
3. Each keystroke within 300 ms of the next asks for nothing. Only the text the customer stopped at is looked up.
4. When the customer types on while suggestions are on their way, the outdated answer is dropped and never shown.
5. The list shows at most 5 suggestions, each as the address register's text for it, such as "Nørregade 10, 2791 Dragør".
6. Every suggestion is a whole address with a house number. A suggestion from the address register without a house number is left out.
7. Picking a suggestion fills the street with the street name and house number, followed by floor and door after a comma when the address has them, such as "Nørregade 10, 2. th". It fills the postal code and the city with the address register's postal code and its name, and closes the list.
8. After a pick, the address fields stay editable, and no new suggestions are asked for until the customer types in the street field again.
9. The customer can pick with the mouse, or move through the list with the arrow keys and pick with Enter. Escape closes the list and keeps what the customer typed. Leaving the field closes the list.
10. A screen reader announces the street field as a combobox, whether the list is open and which suggestion is active.
11. The open list ends with the data credit: "Indeholder data fra Klimadatastyrelsen, anvendt under CC BY 4.0" in Danish and "Contains data from Klimadatastyrelsen, used under CC BY 4.0" in English.
12. When the build has no address register key, the frontend never calls the address register, and the address fields work as plain fields.
13. When the address register refuses the call, such as a key that isn't valid from the domain or a used-up quota, answers with an error or can't be reached, the customer sees no suggestions and no error, and types the address as before.
14. A request to the address register carries the address register key and never the customer's MTOGO access token.
15. In checkout and customer settings, a street without a house number is flagged at the street field before the customer submits: "Skriv et husnummer fra 1 til 999 efter vejnavnet." or "Enter a house number from 1 to 999 after the street name."
16. A house number is a number from 1 to 999 after the street name and before any comma, optionally followed by a letter, as in "Nørregade 10" or "Nørregade 10B". Floor and door may follow after a comma, as in "Nørregade 10, 2. th". "Nørregade", "Nørregade 0", "Nørregade 1000", "Nørregade, 10" and "10 Nørregade" have none.
17. The other address rules are unchanged: the street and city must be filled in and at most 100 characters, and the postal code must be exactly four digits.
18. When the backend refuses a delivery address because the address register doesn't know it, checkout and customer settings show "Vi kan ikke finde adressen. Kontrollér vej og husnummer." or "We can't find this address. Check the street and house number." at the street field.
19. When the backend refuses a delivery address because the postal code differs from the address register's, the view shows "Postnummeret passer ikke til adressen." or "The postal code doesn't match the address." at the postal code field.
20. A refused address keeps everything the customer typed, and checkout keeps the basket, as spec 8 describes.
21. A refusal that names no address field shows the general message from spec 51, as before.
22. When the backend accepts an address with another city than the customer typed, the views show the city from the backend's answer without a notice. In customer settings, the saved row shows it after saving.
23. Registration flags a postal code that isn't exactly four digits before sending, with the same message as checkout. Spaces around it are ignored.
24. Registration may still leave the whole postal area empty. A postal code without a city, or a city without a postal code, is flagged as before.
25. When the backend says the postal code doesn't exist, registration shows "Postnummeret findes ikke." or "This postal code doesn't exist." at the postal code field.
26. Registration's country is Denmark, shown read-only in the customer's language as in checkout. It is sent only with a postal code and city.
27. When the backend refuses the country, registration shows "Kun adresser i Danmark." or "Only addresses in Denmark." at the country field.
28. Registration suggests no addresses.

## Implementation decisions

- **Decision:** the frontend calls DanskAdresseAPI's autocomplete itself, as [ADR-012](https://github.com/Kanban4sem/MTOGO-Backend/blob/main/docs/adr/012-address-register.md) in `MTOGO-Backend` decides. No frontend ADR, since ADR-012 records the trade-off.
- **Address register client:** a module of its own in the API layer, beside the API client and not through it, since the API client puts `/v1` in front of every path and sends the MTOGO access token. It has one operation: suggest addresses for a text, with an abort signal. It sends `GET https://api.danskadresseapi.dk/dawa/autocomplete` with `q`, `type=adresse` and `per_side=5`, and the key as `Authorization: Bearer <key>`. The API allows that header from any origin (`Access-Control-Allow-Origin: *`, checked 2026-12-03).
- **Its answer:** a list of suggestions, each with its display text and the street, postal code and city to fill in. The display text is the register's `forslagstekst`. The street is `vejnavn husnr`, followed by `, etage. dør` when the address has a floor or door. The postal code is `postnr` and the city `postnrnavn`. The register answers `type=adresse` with suggestions of type `adresse` or `adgangsadresse`, both with `husnr`. A suggestion without `husnr` is skipped (behaviour 6).
- **Failing quietly:** without a key the client answers an empty list and doesn't call `fetch`. Any refusal (`401`, `403` such as `origin_not_allowed` from prod, `429`), any `5xx`, a network error or an answer that isn't a list also gives an empty list. The client never throws, except for an abort, which the caller ignores.
- **The key:** read at build time from `VITE_ADDRESS_REGISTER_PUB_KEY`. The Deploy to stage workflow passes it from the repository variable `ADDRESS_REGISTER_PUB_KEY` to the build of the app. It is a variable rather than a secret because Vite writes it into the bundle, and it is set for the repository because the build job doesn't run in the `stage` environment. The ready flow has no key. Developers put it in `.env.local`. Vite reads `.env.local` for a build too, so Playwright's web server builds with `VITE_ADDRESS_REGISTER_PUB_KEY` set empty in its environment, which wins over the file, and the Playwright build never has a key. Both are described in [Deployment](../deployment.md#address-register-key) and [Local development](../local-development.md#address-suggestions).
- **Prod:** prod runs the image stage built, so prod's bundle carries the key and the address register refuses it from prod's domain with `403`. Prod shows plain fields until #81.
- **Suggestion service and combobox:** a shared service wraps the client, so components never call `fetch`. A shared address-suggestion component renders the street field as a WAI-ARIA combobox with a listbox. It waits for 300 ms with at least 3 characters, cancels an outdated request with an abort signal, and shows the credit at the end of the open list. Checkout and customer settings use it for their street field. Its messages are in Danish and English, as described in spec 18.
- **House number:** the shared delivery address validation gets the backend's street rule, `AddressFieldRules.STREET_PATTERN` in `MTOGO-Backend`, so the frontend flags exactly what the backend refuses. The rule matches the whole street, as Bean Validation's `@Pattern` does.
- **Field errors:** a shared mapping turns a `400` whose `errors` name an address field into a message key per form field. `street` and `deliveryAddress.street` become the street field, `postalCode` and `deliveryAddress.postalCode` the postal code field, and `country` the country field. Each view chooses the text for its field: registration's postal code message differs from a delivery address's. A `400` without one of these fields falls back to the general message from spec 51. The views branch on `status` and `errors[].field`, never on the backend's `message`.
- **Registration:** the postal code field is four digits with a numeric keyboard. The country field is read-only, shows Denmark in the customer's language and sends `Denmark`.
- **API:** no change to paths, DTOs or status codes. The `400` cases with `errors[].field` come from Kanban4sem/MTOGO-Backend#111, which is on `main`. The address register is outside the OpenAPI contract.
- **Coding standards:** the frontend structure rule "`client.js`: the only place that talks HTTP" changes to name the address register client as the one other module that talks HTTP, linking to ADR-012. A rule change, so the coding standards get a new major version and a changelog row for #80. The section is frontend-only, so the backend needs no linked issue.
- **Spec 8:** behaviour 17 and its address validation check point here for the house number. Spec 8 is at 10.0.
- **Glossary:** "Delivery address" includes the house number and is checked against the address register, and "Address register" is new. Copied from Kanban4sem/MTOGO-Backend#111 at 2.0.

## Testing decisions

Vitest with `fetch` stubbed through `vi.stubGlobal`, as the coding standards describe. Prior art: `test/validate-scale.test.js` for pure tables, `test/client-error-message.test.js` for `fetch` stubs and `test/restaurant-management.test.jsx` for views.

- **Address register client**, `test/address-register-request.test.js`. EP over the key and the answer:
  - With a key: one `GET` to the address register with `q`, `type=adresse` and `per_side=5`, the key as Bearer and no MTOGO access token, even with one in `localStorage` (behaviour 14).
  - Without a key: no call to `fetch` and an empty list (12).
  - `200` with suggestions; `200` that isn't a list; `401`, `403`, `429` and `500`; a network error. All but the first give an empty list without an error (13).
- **Filling in from a suggestion**, `test/address-suggestion-fields.test.js`. EP over a suggestion of type `adresse` with floor and door, with floor only, with door only, an `adgangsadresse` without either, a house number with a letter and a suggestion without `husnr` (6–7).
- **Address suggestions component**, `test/address-suggestions.test.jsx`, with fake timers. BVA on 2 and 3 characters and on 299 and 300 ms after the last keystroke, and spaces that don't count (2–3). An outdated answer arriving after a newer one isn't shown (4). Picking by mouse and by arrow keys and Enter fills the three fields and closes the list, and no request follows until the customer types again (7–9). Escape closes the list and keeps the text (9). The combobox's role, `aria-expanded` and active suggestion (10). The credit in both languages (11). A failing register shows no list and no error (13).
- **Delivery address validation**, `test/validate-delivery-address.test.js`. EP and BVA on the house number, the backend's cases: no number, `0`, `1`, `2`, `998`, `999`, `1000`, `10B`, `10, 2. th`, `Nørregade, 10` and a number before the street name. The existing rules: blank street and city, 100 and 101 characters, and postal codes `123`, `1234`, `12345` and `12a4` (15–17).
- **Field errors**, `test/address-field-errors.test.js`. EP over `errors[].field`: `street`, `deliveryAddress.street`, `postalCode`, `deliveryAddress.postalCode`, `country`, another field and no `errors` (18–19, 21, 25, 27).
- **Refusals in the views**, `test/address-refusal.test.jsx`. One row per view with a stubbed `400`: checkout with `deliveryAddress.street` and `deliveryAddress.postalCode`, customer settings with `street` and `postalCode`, and registration with `postalCode` and `country`. Each shows its message at the named field and keeps what was typed (18–20, 25, 27). One row in customer settings shows the backend's city after saving (22).
- **Registration postal code**, `test/register-postal-code.test.jsx`. EP and BVA: 3, 4 and 5 digits, letters, spaces around four digits, an empty postal area, and a postal code without a city. One row checks that the country is read-only and sent as `Denmark` only with a postal area (23–24, 26).
- **End to end:** the stub in `e2e/support/` also catches every request to `api.danskadresseapi.dk` and fails the test with it. The Playwright build has no key, so the existing specs show that a build without a key never calls the address register (12).
- **Manual checks**, against the running backend:
  1. On stage, suggestions appear in checkout and customer settings, and the browser's network tab shows the request to `api.danskadresseapi.dk` with the pub key and without the MTOGO access token (1, 7, 11, 14).
  2. On stage, an unknown address and a wrong postal code are refused at their fields (18–19).
  3. On prod, the address fields work without suggestions and show no error (13).
  4. On stage, registration with a postal code that doesn't exist, such as `0000`, shows the error at the postal code field (25).

## Out of scope

- Suggestions on prod: #81, in the backlog.
- Suggestions at registration and for the postal area alone.
- Telling the customer that the backend changed the city.
- Marking addresses the backend accepted unchecked, which the backend doesn't report.

## Further notes

The address register's answers were checked with the pub key on 2026-12-03: `type=adresse` gave `adgangsadresse` suggestions with `vejnavn`, `husnr`, `postnr`, `postnrnavn` and `forslagstekst`, and a call from prod's origin gave `403` with `origin_not_allowed`. The vendor's documentation doesn't show the autocomplete fields or this refusal. Every suggestion request counts against the 1,000 calls a month that stage's backend also uses.

## Implementation notes

<!-- Written by /mtogo-implement and /mtogo-review. -->

### Spec 1.0 - 2026-12-03 - #80

- **Built:** An address register client, `src/api/addressRegisterClient.js`, beside the API client, and a shared `addressSuggestionService.js` over it. A shared `AddressSuggestions` component renders the street field as a combobox with a listbox and the data credit, and renders a plain field when the build has no key. Checkout and customer settings use it for their street field, and checkout's address fields are now controlled so a pick can fill all three. The shared delivery address validation has the backend's street rule. A shared `getRefusedAddressFields` maps a `400`'s `errors[].field` to the form's fields, and checkout, customer settings and registration show their own message at the refused field and in a warning notification. Registration checks the postal code for four digits, shows Denmark read-only and sends `Denmark` only with a postal area. The Deploy to stage workflow passes the repository variable to the build, and Playwright's build sets the key empty. The coding standards are at 12.0.
- **Deviations:** Address field errors in checkout, customer settings and registration are now shown under the field, not only to screen readers, so a refusal at a field is visible where it applies. The client has a second operation, `hasAddressRegisterKey`, which the service offers as `canSuggestAddresses`, so the street field renders a plain field without a key. The street rule spells out Java's `\s` and `.` instead of JavaScript's, which also match a no-break space, so the frontend flags exactly what the backend refuses. With a key, the street field turns off the browser's own autofill, which would cover the suggestions. Checkout focuses a refused field after the next render, since the form is disabled while the order is sent. Registration's message for an incomplete postal area no longer names the country, which the customer can no longer change. `FormFields` gained a `component` option for the street field. A shared `DENMARK` constant names the country in checkout and registration. Vitest sets the key empty before each test, so a developer's `.env.local` doesn't change the results. Playwright starts the browser without the `DISPLAY` that VS Code forwards into the dev container. Headless Chromium otherwise connects to that display, renders no frames and times out on every click, so the end-to-end tests couldn't run.
- **Tests:** Vitest tables in `test/address-register-request.test.js`, `test/address-suggestion-fields.test.js`, `test/address-suggestions.test.jsx`, `test/validate-delivery-address.test.js`, `test/address-field-errors.test.js`, `test/address-refusal.test.jsx` and `test/register-postal-code.test.jsx`. The end-to-end stub fails a test on any request to `api.danskadresseapi.dk`, and all 92 end-to-end tests pass with a build that was checked to hold no key. `npm run lint` and `npm test` pass. The developer ran the four manual checks above on 2026-12-03, and they pass. A Playwright run against the dev server, with the MTOGO API stubbed and the real address register, showed the suggestions, the pick and the credit in customer settings and checkout, and requests with the pub key and without the access token.
- **Follow-up:** None.

## Changelog

| Version | Date       | Change        | Issue |
| ------- | ---------- | ------------- | ----- |
| 1.0     | 2026-12-03 | First version | #80   |
