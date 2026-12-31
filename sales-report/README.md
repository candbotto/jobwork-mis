# Otto sales report

Web page that turns the monthly ERP "Sales Invoice Report" Excel into a sales report and a return report.

- Open the page, press **Choose Excel**, and the report appears.
- The Excel is read inside the browser. Nothing is uploaded.
- Months you add are saved in the browser. **Save backup** and **Load backup** move them to another computer.
- Past months are in `months.enc`, encrypted with AES-256-GCM. The key is only in the shared link, never here.

**This repository is public. Do not commit Excel files or backup files here.**
