const STORAGE_KEY = "htb_loan_applications_v1";

// Paste your deployed Google Apps Script Web App URL (/exec) here:
const API_ENDPOINT = "https://script.google.com/macros/s/AKfycbwdeGhR_9n41JbqYapztSKbRDwm8-yoUGXxnRH-G-jCeGjAQx6LdxyCvNbFUnv49RB-/exec";

const ANNUAL_INTEREST_RATE = 0.085; // 8.50% annual rate matching #interestRateDisplay

const loanForm = document.getElementById("loanForm");
const loanAmountInput = document.getElementById("loanAmount");
const loanTermSelect = document.getElementById("loanTerm");
const monthlyPaymentDisplay = document.getElementById("monthlyPaymentDisplay");
const printPdfBtn = document.getElementById("printPdfBtn");
const submitLoanBtn = document.getElementById("submitLoanBtn");

// 1. Dynamic Monthly Loan Payment Calculator (Standard Amortization Formula)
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

// 2. Print / Save as PDF Button
if (printPdfBtn) {
  printPdfBtn.addEventListener("click", () => {
    window.print();
  });
}

// 3. Status Banner Helper (Creates a confirmation box above the form if not already in HTML)
function showApplicationStatus(applicantName, appId, statusText, isError = false) {
  let banner = document.getElementById("loanStatusBanner");
  if (!banner && loanForm) {
    banner = document.createElement("div");
    banner.id = "loanStatusBanner";
    banner.style.padding = "14px 18px";
    banner.style.marginBottom = "18px";
    banner.style.borderRadius = "10px";
    banner.style.fontWeight = "600";
    loanForm.parentNode.insertBefore(banner, loanForm);
  }
  if (!banner) return;

  banner.style.background = isError ? "#fef2f2" : "#ecfdf5";
  banner.style.border = isError ? "1px solid #ef4444" : "1px solid #10b981";
  banner.style.color = isError ? "#991b1b" : "#065f46";
  banner.innerHTML = `
    <div>សូមអរគុណ / Thank you, <strong>${applicantName}</strong> (Ref: <code>${appId}</code>)</div>
    <div style="font-weight:400; font-size:0.92rem; margin-top:4px;">${statusText}</div>
  `;
  banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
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

async function sendLoanToGoogleSheets(record) {
  if (!API_ENDPOINT || API_ENDPOINT.includes("YOUR_SCRIPT_ID")) {
    return "Saved locally in browser. Add your Google Apps Script /exec URL to API_ENDPOINT in app.js.";
  }

  // text/plain avoids CORS preflight issues with Google Apps Script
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
    throw new Error(result.message || "Google Sheets failed to save row.");
  }

  return "ពាក្យស្នើសុំត្រូវបានរក្សាទុកដោយជោគជ័យ! / Application stored successfully!";
}

// 4. Form Submission Handler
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
      "កំពុងបញ្ជូនទិន្នន័យទៅកាន់ប្រព័ន្ធធនាគារ... / Sending..."
    );

    try {
      const message = await sendLoanToGoogleSheets(record);
      showApplicationStatus(fullName, applicationId, message, false);
    } catch (error) {
      showApplicationStatus(
        fullName,
        applicationId,
        `Saved in browser, but Google Sheets failed: ${error.message}`,
        true
      );
    } finally {
      if (submitLoanBtn) submitLoanBtn.disabled = false;
    }
  });
}

// Initialize calculation on page load
updateLoanEstimate();
