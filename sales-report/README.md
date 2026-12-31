# Otto sales report

One page for everyone: the monthly sales report and return report.

- People with the report link see the latest report. The report data is locked (AES-256-GCM); the key is only in the link.
- The owner, with the upload link, adds the monthly ERP "Sales Invoice Report" Excel. The sales rows are held in a Cloudflare Worker (`otto-sales-report`) until they are moved to Drive for Sales MIS, and the new report is shown to everyone.
- `months.enc` is a locked copy used when the server does not answer.

**This repository is public. Never commit keys, links with keys, Excel files or backup files.**
