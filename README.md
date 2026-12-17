# proxy.monster Proxy Generator

Generate ready-to-use proxy lines from your [proxy.monster](https://proxy.monster) account: residential, unlimited residential, ISP, datacenter, rotating datacenter and IPv6 proxies, with **country, state and city targeting** and **rotating or sticky sessions**. Get them as a dataset (CSV, JSON, Excel) or as a plain `proxies.txt` file, ready for Scrapy, Playwright, Puppeteer, curl, antidetect browsers or another Actor.

## What it does

1. Reads your proxy.monster services with your API token.
2. Picks the service you give (or your first active one of the chosen product).
3. Generates the number of lines you ask for, in the format and protocol you want.
4. Saves one dataset row per proxy and a `proxies.txt` file in the key-value store.

## Input

| Field | What it does |
|---|---|
| `apiToken` | Your proxy.monster API token (secret). Create it at **dashboard.proxy.monster → Developers → API tokens**, scope `read`. |
| `serviceId` | Service to use. Empty = first active service of `product`. |
| `count` | Number of lines for gateway products (1-10,000). Sticky sessions get one session per line. |
| `country`, `state`, `city` | Targeting, e.g. `US`, `california`, `new york`. |
| `session`, `sessionMinutes` | `rotating` (new IP per request) or `sticky` (keep the IP 1-1440 minutes). |
| `protocol` | `http`, `https` or `socks5`. |
| `format` | `host:port:user:pass`, `user:pass@host:port`, URL, or `host:port` for allowed-IP authentication. |

## Output

Dataset rows:

```json
{ "proxy": "gw.example:port:user:pass", "service_id": "svc_…", "product": "residential", "protocol": "http", "country": "US", "session": "sticky" }
```

Key-value store: `proxies.txt` (one line per proxy) and `OUTPUT` (summary and warnings).

Proxy lines contain your proxy password: keep the run's storage private.

## Pricing

The Actor itself is free and uses almost no compute. Proxies are billed by proxy.monster: residential per GB (traffic never expires), ISP and datacenter per IP per month, IPv6 per thread, unlimited plans per speed and day. See [proxy.monster/pricing](https://proxy.monster/pricing/). No KYC; pay by card or crypto.

## Use with other Actors

Chain it before a scraper: run this Actor, then read `proxies.txt` from its default key-value store, or pass the dataset to your crawler's proxy configuration.

## Links

- [proxy.monster API docs](https://github.com/proxy-monster/docs)
- [MCP server for Claude, ChatGPT, Cursor](https://github.com/proxy-monster/mcp)
- [n8n node](https://github.com/proxy-monster/n8n-nodes-proxy-monster)
- Postman workspace: https://www.postman.com/proxy-monster/proxy-monster-api
- Source: [proxy-monster/apify-proxy-generator](https://github.com/proxy-monster/apify-proxy-generator)
- Contact: contact@proxy.monster
