# Beacon website

The marketing site for Beacon, live at [beacon.tarunya.me](https://beacon.tarunya.me). Beacon is free and open source; the site links to the [GitHub release](https://github.com/TarunyaProgrammer/Dynamic_Island/releases/latest) and has no checkout or licence keys.

This folder is a copy of [Dynamic_Island_Website-Beacon](https://github.com/TarunyaProgrammer/Dynamic_Island_Website-Beacon), which is the source of the live site. Changes made here do not deploy on their own.

## Development

```bash
cd apps/web
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

## Routes

| Path | Page |
|---|---|
| `/` | Product overview and download |
| `/about`, `/principles`, `/contact` | Project background and contact |
| `/welcome` | Quick start after downloading |

## Content rules

- Describe only what the current release does.
- The assistant uses the AI provider the user configures. Do not call it offline or on-device.
- No countdowns, customer counts, or other figures that are not real.
