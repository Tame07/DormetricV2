DORMMETRIC — ORIGINAL DESIGN + INTERACTIVE MAP PATCH

This patch is intended to be copied over the EXISTING DormMetric project.
It preserves the original HTML layout, CSS theme, typography, colors, navigation, dashboards, and existing workflows. The only visual additions are map controls and map containers needed for the location feature.

FILES INCLUDED
- public/index.html — loads Leaflet map library
- public/script.js — shows the dorm map in View Details and adds an owner location picker
- public/styles.css — additive styles for map areas only
- src/adapters/output/database/sqlite-connection.js — safe migration adding nullable latitude/longitude columns
- src/adapters/input/http/routes/owner.js — saves map coordinates when owners create/edit listings
- src/adapters/output/database/SQLiteDormReadRepository.js — includes coordinates in student listing data
- src/models.js — includes coordinates in owner listing data
- src/validate.js — validates optional coordinate values

HOW TO APPLY
1. Extract this ZIP.
2. Open the extracted `dormmetric` folder.
3. Copy its `public` and `src` folders into your EXISTING DormMetric project folder.
4. If Windows asks, choose Replace files in the destination.
5. Do NOT replace or delete your existing .env, .git, data folder, or node_modules.
6. Open CMD in the existing project folder and run: npm run check
7. If checks pass, commit and push your changes:
   git add .
   git commit -m "Add interactive dormitory location maps"
   git push origin main
8. Render should deploy automatically if automatic deploy is enabled.

HOW THE MAP WORKS
- Owners open Owner Dashboard > Listings > Add/Edit listing.
- They click the map to place a pin, drag the pin to adjust it, or use the browser location button while physically at the property.
- The exact coordinates are saved in SQLite. Existing dormitory records are preserved; their new coordinate columns start empty.
- Students see an interactive OpenStreetMap/Leaflet map and Google Maps directions in View Details after the owner saves a pin.
- If a listing has no saved coordinates, View Details explains that the owner has not pinned its exact location; no location is guessed.

NOTES
- Leaflet is loaded from unpkg.com and map tiles are provided by OpenStreetMap, so the browser needs internet access to display map tiles.
- Browser geolocation generally requires HTTPS or localhost and user permission. Owners can always place the pin manually.
- Existing records are not assigned made-up coordinates.
