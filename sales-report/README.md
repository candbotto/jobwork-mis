# Otto sales report

One page for everyone: the monthly sales report and return report.

- People with the report link see the latest report. The report data is locked (AES-256-GCM); the key is only in the link.
- The owner, with the upload link, adds the monthly ERP "Sales Invoice Report" Excel. The sales rows go through a Cloudflare Worker (`otto-sales-report`) to the owner's Apps Script, which fills Sales MIS in Drive, and the new report is shown to everyone.
- Agent, state, department and day details are locked with the owner's upload key. The team link cannot open them.
- `months.enc` and `details.enc` are locked copies used when the server does not answer.

**This repository is public. Never commit keys, links with keys, Excel files or backup files.**
