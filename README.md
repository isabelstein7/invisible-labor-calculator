# Invisible Labor Calculator

A static web app (no build step, no AI, no API key). Pick a state, enter weekly hours per household task, see the market value, and download an invoice or job-description PDF.

## Run locally
```bash
python3 -m http.server 8000
```
Open http://localhost:8000

## Deploy free on Cloudflare Pages
1. Push this folder to a GitHub repo.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo.
3. Build command: none. Output directory: `/`.

## Data
`js/data.js` holds state median hourly wages from the BLS OEWS May 2024 state estimates (https://www.bls.gov/oes/tables.htm) for 10 occupations × 50 states + DC. One cell (DC, tutors) isn't published by BLS and is estimated. To refresh, download the newer state file and regenerate the `WAGES` table.

## Roadmap
- v2: retirement-growth calculator (years of work × invested annual value)
