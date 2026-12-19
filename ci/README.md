# Run ShopPlayground in CI

Start the whole shop (database, API, website) with one command, no setup and no shared data:

```sh
docker compose -f ci/docker-compose.yml up -d --wait
```

- Shop: http://localhost:8080, API docs: http://localhost:8080/api/docs/
- `POST /api/test/reset` puts the data back to the start (needs no login). It exists only because this compose file sets `ENABLE_TEST_API=true`; the public site does not have it.
- `GET /api/version` shows the commit of the running build, so a pipeline can check what it is testing.
- The request limit is off (`RATE_LIMIT=off`), so parallel tests are not refused.
- Accounts: `user@example.com` / `User123!`, `demo-admin@example.com` / `Demo123!`, `admin@example.com` / `Admin123!` (full admin; here it is yours alone).

A ready workflow for your own test repo is in `examples/github-actions-example.yml`. A small working test suite is in `e2e-live/`; run it with `npm run test:live` while the shop is up.
