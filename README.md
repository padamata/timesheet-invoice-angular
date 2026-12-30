# Angular frontend for Timesheet Invoice Spring Boot API

Angular 19 standalone frontend, with setup, timesheet/OCR review, and invoice generation screens.

## Run
- Install Node.js 20.11+ or 22+, npm.
- Start the companion Spring Boot API on `http://localhost:8080` with PostgreSQL running.
- In this folder run `npm install` then `npm start`.
- Open `http://localhost:4200`.
- Angular dev server proxies `/api` to `http://localhost:8080` using `proxy.conf.json`.

## Workflow
1. Create contractor and client, then project and assignment (or supply an existing assignment ID).
2. Create a timesheet, upload a PNG/JPEG screenshot, review OCR raw text.
3. Manually enter verified daily hours. Mark reviewed, then approve.
4. Generate invoice and download PDF. To resume an existing timesheet, enter its ID under **Open existing**.

## Backend integration notes
Uses only endpoints implemented in the companion Spring Boot starter. Backend does not yet provide lists, edit/delete entries, invoice search, OCR parsing into rows, authentication, or actual approval authorization. This frontend deliberately does not pretend those features exist. The estimate is based on the current UI rate; authoritative invoice amount is calculated by the backend. For production, add authentication, validation, audit trail, and rate snapshots. API errors are shown in the interface.
