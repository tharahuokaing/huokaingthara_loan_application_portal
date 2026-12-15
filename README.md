# 🏦 HUOKAING THARA BANK — Loan Application Gateway (ធនាគារ ហួកាំង ថារ៉ា)

![Bank](https://img.shields.io/badge/Institution-Huokaing%20Thara%20Bank-c5a059?style=for-the-badge)
![Integration](https://img.shields.io/badge/Backend-Google%20Sheets%20%28POST%29-10b981?style=for-the-badge)
![Redirect](https://img.shields.io/badge/Post--Submit-Facebook%20Redirect-0f2b46?style=for-the-badge)

Bilingual (Khmer & English) web portal for submitting credit and loan applications to **Huokaing Thara Bank (ធនាគារ ហួកាំង ថារ៉ា)**, storing records in Google Sheets via a Google Apps Script Web App (`POST`), displaying a bilingual confirmation banner, and redirecting to Facebook after successful submission.

## ✨ Key Features

- **Bilingual Loan Application Form (`index.html`):** Collects personal information, loan requirements (USD amount, term in months, purpose), and terms agreement in Khmer and English.
- **Live Amortization Estimator (`app.js`):** Dynamically calculates estimated monthly payments at an `8.50%` annual interest rate as the user updates the loan amount or term.
- **Google Sheets Storage + Local Backup (`app.js`):** Saves a local copy in `localStorage` (`htb_loan_applications_v1`) and sends a `POST` payload (`text/plain;charset=utf-8`) to `API_ENDPOINT`.
- **Confirmation Banner & Facebook Redirect:** Displays `"ពាក្យស្នើសុំត្រូវបានរក្សាទុកក្នុង Google Sheets ដោយជោគជ័យ! / Application stored in Google Sheets successfully!"` inside `#loanStatusBanner` and redirects via `window.location.href` after a `1500ms` delay (`data-facebook-url` with fallback to `DEFAULT_FACEBOOK_URL`).
- **Print / PDF Support (`style.css` & `app.js`):** Includes a print button (`#printPdfBtn`) and `@media print` styling for clean document printing or saving as PDF.

## 📂 Repository Structure

├── index.html            # Loan application gateway markup, status banner, and data attributes
├── style.css             # Responsive styling, status banner states, and print layout
├── app.js                # Loan calculator, Google Sheets POST logic, status banner, and redirect
├── ultra_secure_mode.js  # Security script hook
├── music.js              # Audio/music script hook
├── bank.jpg              # Bank icon / favicon asset
├── borrow.jpg            # Hero banner image asset
└── README.md             # Repository documentation
⚙️ Configuration & Deployment
Google Apps Script Web App: Deploy your Google Apps Script as a Web App and paste the /exec URL into API_ENDPOINT in app.js (or configure data-google-script-url on #loanForm).

Facebook Redirect URL: Set data-facebook-url on <form id="loanForm" ...> in index.html (and optionally update DEFAULT_FACEBOOK_URL in app.js).

GitHub Pages:

Upload index.html, style.css, app.js, and your image/script assets to your GitHub repository.

Go to Settings > Pages, choose the main branch and / (root) folder, and click Save.

🏷️ Tags
#HuokaingTharaBank #LoanApplication #GoogleSheets #FacebookRedirect #ធនាគារហួកាំងថារ៉ា #ប្រាក់កម្ចី
