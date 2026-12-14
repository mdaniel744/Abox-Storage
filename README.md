# Abox Storage

A self-contained French Next.js storefront for local review. The application reads its public records from data/catalogue.json and all storefront imagery from public/. Running it requires no WordPress, ECOM, payment or email credentials.

## Open the storefront on Windows

Extract the entire project before running Start-Abox.cmd. The launcher uses the installed Node.js runtime and the existing project dependencies if present. Otherwise it runs npm ci and builds the storefront. The first installation on a new computer needs internet access. Keep the launcher window open. Use Ctrl+C to stop.

The preferred address is http://127.0.0.1:4396/. If another process has that port, the launcher selects 4398 or another available loopback port. Its window displays the actual URL. It also saves the address and startup log under .local.

## Development

Use Node.js 22.12 or newer. This project was built with Node 24.18.1 and Next.js 16.4.6.

- Install with `npm ci`.
- Develop with `npm run dev`.
- After editing, run `npm run build`, then `npm test`. Run `npm start` for the local production build.
- The test suite runs a separate loopback server on port 4399. It verifies catalogue and page routes, sitemap, internal links, images, server prices, valid form submissions, and invalid orders. It writes synthetic examples under .local/checks.

## Migration scope

The December 2026 snapshot contains 123 WooCommerce products, 20 categories, 296 linked product tags, 15 published WordPress pages, 16 storage posts and two blog category archives. Legacy product/category paths, accented URLs and the original cart and checkout addresses remain available. The site uses the original published prices in euro cents. Delivery is included for France, Monaco, Belgium and Switzerland. See the imported shipping policy for exceptions.

- The new homepage leads with a generated container scene and uses original WordPress photos for the other slides and product imagery. The Abox mark is redrawn for the horizontal header.
- The import uses a strict set of HTML elements. WordPress scripts, plugins, credentials, users, orders, payment data and private content are excluded. A local content review list is in data/review.json. It records three unrelated casino posts, two outbound links left as plain text, and two blank SVG gallery entries. No WordPress content was deleted.
- The original English template on /services/ and the unrelated English testimonials on /about/ remain for editorial review. The testimonials are collapsed. Services is excluded from the sitemap. Some old links that had no matching published page are mapped to the closest published page or relevant category in data/catalogue.json.
- The 635 usable product photo positions share images across listings. The media folder includes 501 WebP files in total, including supporting page imagery. Existing page metadata, product titles, descriptions, image titles, alternative text, categories and tag references are included. Where SEO fields were empty, the app uses the page name or short description.
- The local preview uses the intended public canonical domain. Only product, information and content pages should be published when the site is ready.

## Local test transactions

The cart persists in browser storage. Contact, quote and checkout requests are test records stored in .local/requests. Use fictional data only. Checkout validates quantities, products, address fields, payment selection and terms, and computes totals from the server catalogue. PayPal and bank transfer are choices for testing only. No real orders, messages or charges are sent. The endpoint accepts loopback origins only.

## Source refresh

The distributed project already contains the prepared catalogue and optimized assets. The following optional migration tools are for a developer refreshing the snapshot in a separate working copy. Do not put WordPress archives in public/ or commit raw exports.

1. Run `npm run import` in a network-enabled environment to stage the public records.
2. Run `python scripts/backup.py <backup-folder>` against one matching three-part Abox WPvivid backup. It reads only selected metadata, category associations, font and public image files for the records in the snapshot.
3. Run `node scripts/images.mjs` and `npm run prepare-data`. Check the homepage block order and the review list before accepting a changed export. Template sections use the source ordering from this snapshot.
4. Rebuild and test. Keep the .local directory private and out of source control.

Source repository [mdaniel744/Abox-Storage](https://github.com/mdaniel744/Abox-Storage). Public deployment, ECOM sync, analytics and payment integration remain unconfigured.
