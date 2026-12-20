# ParkWise Nagpur — Integrated Public & Private Smart Parking Platform

**Tagline:** Find parking. Reduce congestion. Move smarter.

An integrated urban parking platform combining **government-authorized municipal parking** and **privately offered shopkeeper parking spaces** on a single digital ecosystem, featuring **flexible tiered pricing** for:
- **Shop Owners**
- **Staff Members**
- **Regular Weekly Customers**
- **General Visitors**

## Three Portals Included
1. **Citizen App (`/app`)** — Mobile-first parking discovery with search, Nagpur Leaflet map (Green/Amber/Red/Grey markers), public vs. private shop filters, tiered pricing selector, bottom-sheet details card with "Get Directions", and interactive availability reporting with slider + toggle.
2. **Shopkeeper Portal (`/shopkeeper`)** — Register unused space near your shop as a paid parking facility, toggle availability, configure flexible 4-tier pricing (Shop Owner, Staff, Regular Weekly Customer, General Visitor), and view earnings/space utilization.
3. **Municipal Admin Portal (`/admin`)** — Dark-navy sidebar (`#0F1B2D`) operations suite with KPI overview, Nagpur congestion & demand map, ward-wise statistics, Parking Zones Management (filter tabs + "Verify Zone" confirmation modal), Report Moderation, Demand Analytics (Bar, Area Line, Donut freshness charts), Data Sources integration cards, Audit Logs, and Settings.

## Quick Start on Ubuntu
```bash
sudo apt update && sudo apt install -y nodejs npm unzip
unzip parkwise-nagpur-v2.zip
cd parkwise-nagpur-v2
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.
