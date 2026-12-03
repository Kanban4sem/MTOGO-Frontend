# Local Development

How to run the frontend on your own machine against the backend. Set up the dev container first, as described in [Getting started](getting-started.md).

## Run the frontend

```bash
npm run dev      # dev server on http://localhost:5173
```

The app calls the API on the relative path `/v1` (set in `src/api/client.js`). In development, the Vite dev server forwards `/v1` to the backend on `http://localhost:8080`, so start the backend first, as described in the backend's [local development](https://github.com/Kanban4sem/MTOGO-Backend/blob/main/docs/local-development.md) guide.

## Address suggestions

Checkout and customer settings suggest real Danish addresses as the customer types. The suggestions come straight from [DanskAdresseAPI](https://danskadresseapi.dk) with a pub key, as decided in the backend's [ADR-012](https://github.com/Kanban4sem/MTOGO-Backend/blob/main/docs/adr/012-address-register.md). The behaviour is in [spec 80](specs/80-validate-addresses-against-the-danish-address-register.md).

Without a key, the frontend never calls the address register and the address fields work without suggestions. To try the suggestions, put the team's pub key in `.env.local` in the repository root. Git ignores that file. The key is stored in the repository variable `ADDRESS_REGISTER_PUB_KEY`, so you can write it from there:

```bash
echo "VITE_ADDRESS_REGISTER_PUB_KEY=$(gh variable get ADDRESS_REGISTER_PUB_KEY)" >> .env.local
```

Then restart `npm run dev`, because Vite reads `.env.local` only when it starts.

- The pub key works only from `localhost` and the stage domain. From any other domain the address register refuses it, and the fields work without suggestions.
- Stage's backend, the suggestions on stage and every developer with the key share one free account of 1,000 calls a month. Every suggestion request counts, so leave the key out of `.env.local` when you don't work on addresses. When the quota is spent, stage's backend accepts addresses unchecked until the next month.
- Never commit the key, and never put the backend's live key in the frontend.

## Feature flags

The backend declares the feature flags, and the frontend reads them from `GET /v1/features` at startup. How the frontend uses them is described in the [coding standards](coding-standards.md#feature-flags). No feature is behind a flag right now. To try one that is, switch it on in the backend's `.env` as described under [Feature flags and login](https://github.com/Kanban4sem/MTOGO-Backend/blob/main/docs/local-development.md#feature-flags-and-login), restart the backend and reload the page.

## Try the API

The API the frontend calls is documented in Swagger UI, as described under [API documentation](coding-standards.md#api-documentation). The behaviour behind the pages is in the specs in [`docs/specs/`](specs/), such as [restaurants and their menus](specs/7-show-restaurants-and-their-menus.md) and [placing and paying for an order](specs/8-place-and-pay-for-an-order.md).

## Docker image

Build the app first, then the image:

```bash
npm run build
docker build -t mtogo-frontend .
docker run -p 8081:80 mtogo-frontend
```

The app is now on `http://localhost:8081`. nginx serves `dist/` and sends unknown paths to `index.html`, so React Router handles deep links. After a few seconds `docker ps` shows the container as `healthy`. API calls to `/v1` only work behind the reverse proxy on the server.
