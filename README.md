# Otto Clothing – Jobwork MIS Report

Shirt and Trouser jobwork MIS (C&B theme). Live link: https://candbotto.github.io/jobwork-mis/

Data refreshes live from the two Google Sheets when they are shared as "Anyone with the link – Viewer".

## FG Stock Ageing Report

Open fg-stock-ageing.html, or https://candbotto.github.io/jobwork-mis/fg-stock-ageing.html

## Store Stock Ageing Report

Drop the Stock Ageing Detail Report (.xlsx). Filtering, grouping, age slabs and highlights run in the browser; downloads in Excel, PDF and PPT.
Open store-stock-ageing.html, or https://candbotto.github.io/jobwork-mis/store-stock-ageing.html

## Admin Reports

Scrap Movement, Scrap Inward, Boiler, Genset, Canteen and Transport MIS in one page (C&B theme), with Excel, PDF, PowerPoint and CSV downloads, and a separate MIS Download (month, year to date, last year).
Open https://candbotto.github.io/jobwork-mis/admin-mis/ (the older admin-mis.html and admin-reports.html forward there). The summary PDF has 2 pages; its Read more links open the matching part of the page.
Each sheet is read live when it is shared as "Anyone with the link – Viewer"; otherwise the saved copy inside the page is shown. E-mail ids, fuel card numbers, driver names, repair descriptions, bill photos and ledger remarks are not stored in the page or shown.

## Security notes (index.html)
- Static site: no server, no login, no cookies, no forms.
- Content-Security-Policy limits scripts to this page (hash-pinned) and the `lib/` folder; data may only be fetched from Google Sheets.
- Export libraries in `lib/` (JSZip 3.10.1, pdf-lib 1.17.1, PptxGenJS 4.0.1) are checked with SHA-384 Subresource Integrity; jsDelivr is used only as a checked fallback.
- All sheet text is escaped before display; Excel exports write sheet text as plain text, never as formulas.
- Note: this repository is public and the page embeds a saved copy of the data. Anyone with the link can read it.
