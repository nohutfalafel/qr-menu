# Nohut Falafel QR menu

Official customer menu: https://nohutfalafel.github.io/qr-menu/
Short address: https://nohutfalafel.github.io/

A read-only restaurant menu in Turkish, English and Arabic. Contact links lead to the restaurant's Maps, Instagram, telephone, Trendyol Go, Yemeksepeti and Migros Yemek. The Migros link temporarily points to its platform homepage until the Serdivan restaurant URL is confirmed. No customer cart, ordering form, payment processing or private POS data is hosted here.

## Menu and asset layout

- `index.html`, `menu.css`, `fonts.css`, `menu.js`, `menu-data.js`, `menu-ar.js`: customer interface, language/category links, search and offline catalog fallback. Porsiyonlar is the default category.
- `campaigns-data.js`, `campaigns.js`, `campaigns.css`: campaign display.
- `cms/`, `cms-live.js`, `cms-pos-live.js`, `.pages.yml`: Pages CMS and POS-managed menu data. See [CMS_SETUP.md](CMS_SETUP.md) and [CATALOG_V1.md](CATALOG_V1.md).
- `services/qr-publisher/`: Windows-local publisher bridge. See its README. Never commit credentials.
- `assets/`: menu photography, cutouts, fonts and source records. The live hero and menu reference use WebP; original source files and font licence notices are retained. The original logo photo and supplied visual references are retained for design provenance. Original hero art was generated from the supplied design; the interface text is live HTML.
- `adminfalafel/`: legacy browser-only draft interface and Pages CMS link; not the authoritative live publisher.
- `2li-menu-a3.html`: print layout retained for restaurant marketing.

## Validation

```sh
node scripts/generate-catalog.mjs --check
node --test scripts/catalog.test.mjs
```

The catalog consistency workflow checks stable product IDs, languages, prices, images, generated catalog parity and local resource references. Do not remove any asset referenced by the website, current or fallback catalog, campaign, print page or source records.

## Cleanup

Phase 1 retains a full pre-cleanup snapshot at commit `cd0ce6a74bbea87d097e30938a2d4898e9b72b80` on branch `backup/qr-menu-before-cleanup-20261217`. Old unreferenced images and the obsolete one-time folder migration workflow were removed from the working tree; historical commits are not rewritten. This backup remains the restore source.
