OFFERTRUST AI - BEGINNER SETUP

FILES
- index.html       Home page
- verify.html      Offer verification form
- dashboard.html   Saved report list
- report.html      Individual report (read, update notes, delete)
- resources.html   Safety resources and official links
- about.html       About page and demo contact form
- style.css        Shared design and responsive layout
- app.js           Website functionality and browser storage

HOW TO OPEN
1. Extract OfferTrust-AI.zip.
2. Open Visual Studio Code.
3. Select File > Open Folder.
4. Select the extracted OfferTrust-AI folder.
5. Open index.html.
6. Right-click inside the code editor and choose "Open with Live Server" if you have the Live Server extension.
   If you do not have Live Server, you can double-click index.html in File Explorer to open it in Chrome.
7. Navigate through the six pages using the menu.

HOW TO TEST CRUD
CREATE: Open Verify offer, enter a company and sample offer text, click Analyze offer, then Save report.
READ: Open My reports and click Open report.
UPDATE: On the report page, add text under Your notes and click Save changes.
DELETE: Delete the report from the dashboard or report page.

IMPORTANT LIMITATIONS
- This is a front-end hackathon prototype. Data is saved in localStorage in the current browser only.
- The first-check analysis uses JavaScript rules. It is not an AI model and does not prove a job offer is genuine or fraudulent.
- Only .txt uploads are read automatically. For PDF/image files, copy their text into the form. OCR/PDF extraction is not included.
- The contact form saves a message in this browser; it does not send an email.
- External photos and Google Fonts require internet access.
- Do not enter real identity documents, bank details, passwords, OTPs or confidential offer letters.
- Do not treat the risk label as a legal or definitive fraud verdict.

FOR A HACKATHON DEMO
Use dummy examples:
1. Suspicious: Gmail recruiter + "registration fee" + "send OTP".
2. Cautious: recruiter email supplied, no fee, but official job link missing.
3. Fewer indicators: company-style email, HTTPS link, no suspicious wording. Explain that this still does not prove authenticity.
