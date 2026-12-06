# FlowCRM

Full-stack CRM (Contacts + Interactive Kanban Deals Pipeline) integrated with a visual workflow automation engine built with **Laravel 11 (PHP 8.3)**, **React + TypeScript + Inertia.js + Tailwind CSS**, **`@xyflow/react`**, **PostgreSQL (`JSONB`)**, and **Redis** queues.

## Architecture
- **CRM Module:** Multi-workspace `Contacts` (`tags`, `custom_fields` JSONB) and `Deals` (`lead`, `contacted`, `proposal`, `won`, `lost`) with drag-and-drop Kanban reordering.
- **Automation Engine (Strategy Pattern):**
  - Public trigger endpoint: `POST /api/webhooks/{webhook_token}`
  - Queued execution via Redis (`App\Jobs\ExecuteWorkflowJob` -> `App\WorkflowEngine\WorkflowRunner`)
  - `NodeHandlerInterface` implementations:
    - `webhook_trigger` (`WebhookTriggerNode`)
    - `create_contact` (`CreateContactNode`)
    - `create_deal` (`CreateDealNode`)
    - `condition` (`ConditionNode` with `true` / `false` branching)
    - `http_request` (`HttpRequestNode` with encrypted `Credential` injection)
  - `VariableResolver` supporting `{{trigger.*}}` and `{{steps.<node_id>.*}}` expressions.
  - Per-step execution audit saved in `workflow_executions.step_logs` (`JSONB`).

## Local Development (Docker Compose)
```bash
docker compose up --build -d
docker compose exec app php artisan db:seed
```

- Local URL (no port when `APP_PORT=80`): `http://app.flowcrm.localhost/`
- Demo user: `admin@flowcrm.local` / `password`
- Run test suite:
```bash
docker compose exec -T app php artisan test
```

## Share Publicly Right Now (Cloudflare Tunnel)
To generate a public HTTPS URL anyone on the internet can open while your local Docker stack is running:
```bash
docker compose stop vite
rm -f public/hot
docker compose exec -T vite npm run build || true
docker compose --profile tunnel up -d tunnel
docker compose logs -f tunnel
```
Copy the generated `https://*.trycloudflare.com` URL from the logs. When done sharing, stop the tunnel and start Vite again (`docker compose --profile tunnel stop tunnel && docker compose start vite`).

## Cloud Deployment (Render Free Tier / Railway)
1. Initialize Git and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial FlowCRM release"
   git branch -M main
   git remote add origin https://github.com/<your-user>/<your-repo>.git
   git push -u origin main
   ```
2. **Render:** Create a **Blueprint** from `render.yaml` (`flowcrm-web` with embedded worker + `RUN_MIGRATIONS=true` + `SEED_DEMO=true`, PostgreSQL, Redis). Render automatically injects `RENDER_EXTERNAL_URL` and `RENDER_EXTERNAL_HOSTNAME`.
3. **Railway:** Deploy from `Dockerfile` (`railway.toml`), attach PostgreSQL + Redis plugins, and set `RUN_MIGRATIONS=true`, `SEED_DEMO=true`, `EMBED_WORKER=true`, `APP_KEY` (generated via `php artisan key:generate --show`).

## Custom Domain (`APP_DOMAIN`)
Configure your custom domain in Render/Railway (`Settings -> Custom Domains`, add the `CNAME` record in your DNS provider) and set `APP_DOMAIN=app.yourdomain.com`, `APP_URL=https://app.yourdomain.com`.
Nginx (`docker/nginx/default.conf.template`) automatically binds `server_name ${APP_DOMAIN} app.flowcrm.localhost localhost _;`.

## Triggering a Workflow via Webhook
```bash
curl -X POST https://<your-domain>/api/webhooks/<webhook_token> \
  -H "Content-Type: application/json" \
  -d '{
    "email": "lead@acme.test",
    "first_name": "Elena",
    "last_name": "Rostova",
    "company": "Acme Cloud",
    "amount": 2500
  }'
```
