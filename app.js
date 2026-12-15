const STORAGE_KEY = "htb_loan_applications_v1";

// 1. Replace with your deployed Google Apps Script Web App URL (/exec)
const API_ENDPOINT = "https://script.google.com/macros/s/AKfycbwdeGhR_9n41JbqYapztSKbRDwm8-yoUGXxnRH-G-jCeGjAQx6LdxyCvNbFUnv49RB-/exec";

// 2. Fallback Facebook URL if data-facebook-url is not set on #loanForm
const DEFAULT_FACEBOOK_URL = "https://www.facebook.com/share/1En8EptTVD/";
const FACEBOOK_REDIRECT_DELAY_MS = 1500;
const ANNUAL_INTEREST_RATE = 0.085; // 8.50% annual interest rate

const loanForm = document.getElementById("loanForm");
const loanAmountInput = document.getElementById("loanAmount");
const loanTermSelect = document.getElementById("loanTerm");
const monthlyPaymentDisplay = document.getElementById("monthlyPaymentDisplay");
const printPdfBtn = document.getElementById("printPdfBtn");
const submitLoanBtn = document.getElementById("submitLoanBtn");
const loanStatusBanner = document.getElementById("loanStatusBanner");
const loanStatusTitle = document.getElementById("loanStatusTitle");
const loanStatusMessage = document.getElementById("loanStatusMessage");

// Dynamic Monthly Loan Payment Calculator (Standard Amortization Formula)
function calculateMonthlyPayment(principal, months, annualRate) {
  if (!principal || principal <= 0 || !months || months <= 0) return 0;
  const monthlyRate = annualRate / 12;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * (monthlyRate * factor)) / (factor - 1);
}

function updateLoanEstimate() {
  const amount = parseFloat(loanAmountInput?.value) || 0;
  const months = parseInt(loanTermSelect?.value, 10) || 12;
  const monthly = calculateMonthlyPayment(amount, months, ANNUAL_INTEREST_RATE);

  if (monthlyPaymentDisplay) {
    monthlyPaymentDisplay.textContent = `$${monthly.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }
}

if (loanAmountInput) loanAmountInput.addEventListener("input", updateLoanEstimate);
if (loanTermSelect) loanTermSelect.addEventListener("change", updateLoanEstimate);

// Print / Save as PDF Button
if (printPdfBtn) {
  printPdfBtn.addEventListener("click", () => {
    window.print();
  });
}

// Show Status Banner in index.html
function showApplicationStatus(applicantName, appId, statusText, isError = false) {
  if (!loanStatusBanner || !loanStatusTitle || !loanStatusMessage) return;

  loanStatusBanner.classList.remove("hidden");
  loanStatusBanner.classList.toggle("is-error", Boolean(isError));

  loanStatusTitle.textContent = `សូមអរគុណ / Thank you, ${applicantName} (Ref: ${appId})`;
  loanStatusMessage.textContent = statusText;
  loanStatusBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function saveApplicationLocally(record) {
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    existing.unshift(record);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota errors
  }
}

function getTargetFacebookUrl() {
  const fromForm = loanForm && loanForm.dataset ? (loanForm.dataset.facebookUrl || "").trim() : "";
  const candidate = fromForm || DEFAULT_FACEBOOK_URL;
  return /^https?:\/\/(www\.|m\.|mbasic\.)?facebook\.com\/.+/i.test(candidate) ? candidate : "";
}

async function sendLoanToGoogleSheets(record) {
  if (!API_ENDPOINT || API_ENDPOINT.includes("YOUR_SCRIPT_ID")) {
    throw new Error("API_ENDPOINT is not configured in app.js.");
  }

  // text/plain avoids CORS preflight issues with Google Apps Script Web Apps
  const response = await fetch(API_ENDPOINT, {
    method: "POST",
    redirect: "follow",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(record)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const result = await response.json();
  if (result.status !== "success") {
    throw new Error(result.message || "Google Sheets did not confirm save.");
  }

  return "ពាក្យស្នើសុំត្រូវបានរក្សាទុកដោយជោគជ័យ! / Application stored successfully!";
}

// Handle Form Submit -> Save to Google Sheets -> Show Message -> Redirect to Facebook
if (loanForm) {
  loanForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const nationalId = document.getElementById("nationalId").value.trim();
    const phoneNumber = document.getElementById("phoneNumber").value.trim();
    const emailAddress = document.getElementById("emailAddress").value.trim();
    const loanAmount = parseFloat(loanAmountInput.value) || 0;
    const loanTerm = parseInt(loanTermSelect.value, 10) || 12;
    const loanPurpose = document.getElementById("loanPurpose").value.trim();
    const termsAccepted = document.getElementById("termsAgreement").checked;
    const monthlyPayment = monthlyPaymentDisplay ? monthlyPaymentDisplay.textContent : "$0.00";

    const applicationId = `HTB-${Date.now().toString().slice(-6)}`;

    const record = {
      applicationId,
      fullName,
      nationalId,
      phoneNumber,
      emailAddress,
      loanAmount,
      loanTerm,
      loanPurpose,
      interestRate: "8.50%",
      monthlyPayment,
      termsAccepted,
      submittedAt: new Date().toISOString()
    };

    if (submitLoanBtn) submitLoanBtn.disabled = true;
    saveApplicationLocally(record);
    showApplicationStatus(
      fullName,
      applicationId,
      "កំពុងបញ្ជូនទិន្នន័យទៅកាន់ប្រព័ន្ធធនាគារ... / Saving application to the banking system...",
      false
    );

    try {
      const successMsg = await sendLoanToGoogleSheets(record);
      const facebookUrl = getTargetFacebookUrl();

      if (facebookUrl) {
        showApplicationStatus(
          fullName,
          applicationId,
          `${successMsg} — កំពុងបញ្ជូនទៅកាន់ Facebook... / Redirecting to Facebook...`,
          false
        );
        setTimeout(() => {
          window.location.href = facebookUrl;
        }, FACEBOOK_REDIRECT_DELAY_MS);
      } else {
        showApplicationStatus(fullName, applicationId, successMsg, false);
        if (submitLoanBtn) submitLoanBtn.disabled = false;
      }
    } catch (error) {
      showApplicationStatus(
        fullName,
        applicationId,
        `Saved in browser, but Google Sheets failed: ${error.message}`,
        true
      );
      if (submitLoanBtn) submitLoanBtn.disabled = false;
    }
  });
}

updateLoanEstimate();
