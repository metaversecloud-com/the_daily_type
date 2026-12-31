# Deploying The Daily Type

The app uses this repository's existing pipeline: a push to `dev` builds the dev image, and a published release builds the production image. This page covers what the app needs from its environment.

One Node process serves the API and the built client on port 3000. It doesn't need a database, S3 or any other AWS resource, so `services` in `tofu/variables.tf` can stay empty.

## Environment variables

| Variable             | Value                                                                     |
| -------------------- | ------------------------------------------------------------------------- |
| `INTERACTIVE_KEY`    | Topia public key. Must match the key set on the asset.                    |
| `INTERACTIVE_SECRET` | Topia secret key. Also signs rounds, so every replica needs the same one. |
| `INSTANCE_DOMAIN`    | `api.topia.io` for production, `api-stage.topia.io` for staging           |
| `INSTANCE_PROTOCOL`  | `https`                                                                   |
| `NODE_ENV`           | `production`                                                              |
| `PORT`               | Optional. Defaults to `3000`.                                             |

The server stops at startup if `INTERACTIVE_KEY` or `INTERACTIVE_SECRET` is missing. Don't copy `NODE_ENV` from `.env-example`: with `development`, the server doesn't serve the client.

## Hosting requirements

- HTTPS, because Topia loads the app in an iframe on an HTTPS page.
- No `X-Frame-Options` or `frame-ancestors` header that would stop Topia from embedding it.
- Outgoing access to `INSTANCE_DOMAIN`.
- Health check: `GET /api/system/health`.
- Any number of replicas. Rounds are signed rather than stored, and scores are saved on the Topia asset.

## After deploying

1. Set the asset's link to the deployed address.
2. In the asset's Integrations tab, check that the public key matches `INTERACTIVE_KEY` and that "Add player session credentials to asset interactions" is on.
3. Finish a speed test, reopen the game, and check that the score is still there.
4. Open the game as an admin and as a regular player. Only the admin should see the settings icon.
