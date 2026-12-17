# Itzling & Grödig Check-in Board

Check-ins, check-outs and the cleaning plan for both hotels, with automatic import from Everest (booking.onestephost.com).

## Use it online (GitHub Pages)

The board also runs as a plain web page: **https://naimparves.github.io/Hotel-Management/** (after GitHub Pages is switched on, see below). No server and no installation needed; it works in any browser, also on a phone.

- **Import:** drag the **⇪ Send to board** button from the import panel to your bookmarks bar (once). Log in to Everest in your own browser, open the planning page and click the bookmark. It asks how many past months to send as well, opens the board and fills it in. The first time, the board asks whether the rooms belong to Itzling or Grödig and remembers it.
- **PDF report:** *Save as PDF…* opens the print window with the report; choose **Save as PDF**.
- **Data** is saved in the browser you use. To move it (for example from the laptop board to the online board, or to another computer), use **Download backup** in one and **Load backup** in the other.

To switch GitHub Pages on: repository **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main`, folder `/ (root)` → Save**. A minute later the board is live at the address above.

## Start (laptop, fully automatic import)

1. Install [Node.js](https://nodejs.org) (once).
2. Double-click **start.bat**. The first start installs everything (takes a few minutes), then the board opens at <http://localhost:3000>.
   Or from a terminal: `npm run setup` once, then `npm start`.
3. Keep the black server window open while you use the board.

## Automatic import

Each hotel has its own Everest account, so there are two login boxes: **Itzling login** and **Grödig login**.

1. Enter username and password for one hotel or both.
2. Click **Log in & import both hotels**.
   For each hotel a hidden browser logs in to Everest, lands on that account's planning page, reads the grid and fills the board.
3. **Google Authenticator code:** if Everest asks for a code (usually only the first time), an Everest window opens by itself. Type the code from the app there and click Login; the import then continues. After that Everest remembers the browser (saved in `.browser-profile/`).

Under **More settings**:
- **Months to import** — 1 month (this month) or 2 months (this month + next month). For 2 months the importer clicks the next-month arrow on the planning page by itself.
- **Past months to import** — 3, 6, 12 or 24 months back, for the Analysis tab. The importer clicks the previous-month arrow that many times, then reads each month going forward. Past months are kept, so after one long import you can set this back to None.
- If an import fails, a screenshot of the Everest page is saved in `debug/`.

Logins are only sent to the local server on this computer. Passwords are not saved unless you tick *Remember passwords on this computer*.

## Cleaning plan

Assign people in the **Week overview**: click a person's day to switch Itzling (I) → Grödig (G) → both hotels (IG) → Frei (F) → empty. If someone starts later, pick the time under that day (e.g. "from 12:00"); it shows in the Week plan and the downloaded image. Click a name to rename it.

## Analysis

The **Analysis** tab (next to *Cleaning plan*) works from the imported bookings:
- Tiles: booked nights, occupancy, check-ins and average stay for the chosen year, with the change against the same months last year.
- Chart: booked nights, occupancy %, check-ins or average stay per month, last year next to this year. Hover a month for the numbers; *Show as table* lists them.
- Booked days per room: every apartment × month, shaded by how full it was.
- Filter by Both hotels / Itzling / Grödig and pick the year.

**PDF report:** pick *Both hotels*, *Itzling* or *Grödig* next to **Download PDF**. The PDF (A4 landscape, 3 pages) has the headline numbers, four monthly charts, a month-by-month table and the booked days per room, for the chosen year against the year before. The board server makes the PDF, so it must be running.

To compare with last year, import past months first (*More settings → Past months to import → Last 24 months*).

## Clear all data

**Clear all data** (top right of the import panel, click twice) deletes all imported bookings and the cleaning plans (in this browser) so you can import fresh data. The board stays empty until the next import. Staff names and the bin-day setting are kept.

