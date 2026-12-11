// OfferTrust AI demo: browser-only storage and transparent rule-based checks.
const STORE_KEY = "offertrust_reports_v1";
const readReports = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch { return []; } };
const writeReports = (items) => localStorage.setItem(STORE_KEY, JSON.stringify(items));
const esc = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateText = (v) => new Date(v).toLocaleString();
function analyzeOffer(data) {
    const message = (data.offerText || "").toLowerCase();
    const company = (data.company || "").trim();
    const email = (data.email || "").trim().toLowerCase();
    const website = (data.website || "").trim();
    const channel = (data.channel || "").toLowerCase();

    const findings = [];

    // 1. Check recruiter email
    const freeDomains = [
        "gmail.com",
        "yahoo.com",
        "outlook.com",
        "hotmail.com",
        "rediffmail.com"
    ];

    let emailDomain = "";

    if (email) {
        emailDomain = email.split("@")[1] || "";

        if (freeDomains.includes(emailDomain)) {
            findings.push({
                level: "warning",
                title: "Personal email address",
                detail: "The recruiter uses a personal email provider. Verify the recruiter's identity through the company's independently found official contact details."
            });
        } else {
            findings.push({
                level: "good",
                title: "Company-style email domain",
                detail: "The email uses a custom domain. This does not prove that the sender works for the company."
            });
        }
    } else {
        findings.push({
            level: "info",
            title: "Recruiter email missing",
            detail: "No recruiter email was provided. Ask for an independently verifiable company contact."
        });
    }

    // 2. Compare email domain with website domain
    if (emailDomain && website) {
        try {
            const websiteDomain = new URL(website).hostname
                .toLowerCase()
                .replace(/^www\./, "");

            const normalizedEmailDomain = emailDomain.replace(/^www\./, "");

            if (
                !freeDomains.includes(normalizedEmailDomain) &&
                normalizedEmailDomain !== websiteDomain &&
                !websiteDomain.endsWith("." + normalizedEmailDomain) &&
                !normalizedEmailDomain.endsWith("." + websiteDomain)
            ) {
                findings.push({
                    level: "warning",
                    title: "Email and website domain mismatch",
                    detail: "The recruiter email domain does not match the supplied website domain. Confirm both independently before proceeding."
                });
            }
        } catch {
            // Invalid website is handled in the website check below.
        }
    }

    // 3. Check payment requests
    const paymentPattern =
        /registration fee|registration charge|processing fee|security deposit|interview fee|training fee|joining fee|pay.{0,35}(fee|amount|money|rs\.?|₹)|₹\s*[\d,]+|rs\.?\s*[\d,]+/i;

    if (paymentPattern.test(message)) {
        findings.push({
            level: "warning",
            title: "Payment request detected",
            detail: "The offer mentions an upfront payment. Treat requests for registration or recruitment fees as a serious warning sign. Do not pay without independent verification."
        });
    }

    // 4. Check sensitive information requests
    const sensitivePattern =
        /\b(otp|one.time password|upi pin|atm pin|card pin|password|bank details)\b/i;

    if (sensitivePattern.test(message)) {
        findings.push({
            level: "warning",
            title: "Sensitive information request",
            detail: "The message mentions sensitive information. Never share OTPs, PINs, passwords or banking credentials."
        });
    }

    // 5. Check urgency and pressure
    const urgencyPattern =
        /urgent|immediately|within \d+ hours|limited seats|act now|last chance/i;

    if (urgencyPattern.test(message)) {
        findings.push({
            level: "warning",
            title: "Pressure or urgency language",
            detail: "The message creates urgency. Take time to verify the offer before responding."
        });
    }

    // 6. Check WhatsApp and Telegram-only communication
    const messagingPattern =
        /whatsapp only|telegram only|contact only on whatsapp|contact us on whatsapp|message us on whatsapp|reach us through whatsapp|contact via whatsapp|whatsapp for further details|telegram for further details/i;

    if (
        messagingPattern.test(message) ||
        channel === "whatsapp" ||
        channel === "telegram"
    ) {
        findings.push({
            level: "warning",
            title: "Messaging-based contact",
            detail: "The offer relies on WhatsApp or Telegram communication. Request an independently verifiable company email or official contact route."
        });
    }

    // 7. Check website
    if (website) {
        try {
            const url = new URL(website);

            if (url.protocol !== "https:") {
                findings.push({
                    level: "warning",
                    title: "Website is not HTTPS",
                    detail: "The supplied website does not use HTTPS. Find the company's official website independently."
                });
            } else {
                findings.push({
                    level: "info",
                    title: "Website provided",
                    detail: "A website link was supplied, but this demo has not confirmed its ownership or authenticity."
                });
            }
        } catch {
            findings.push({
                level: "warning",
                title: "Invalid website address",
                detail: "The website address could not be read. Check the URL independently."
            });
        }
    } else {
        findings.push({
            level: "info",
            title: "Website not provided",
            detail: "The official company website or job listing is missing. Check the company's official careers page."
        });
    }

    // 8. Check missing offer message
    if (!message.trim()) {
        findings.push({
            level: "info",
            title: "Offer message missing",
            detail: "No offer message was provided for analysis."
        });
    }

    // 9. Calculate risk level
    const warnings = findings.filter(
        finding => finding.level === "warning"
    ).length;

    const seriousPayment = paymentPattern.test(message);
    const sensitiveRequest = sensitivePattern.test(message);

    let risk;

    if (seriousPayment || sensitiveRequest || warnings >= 2) {
        risk = "High";
    } else if (warnings === 1) {
        risk = "Medium";
    } else {
        risk = "Low";
    }

    // 10. Recommended actions
    let recommendation;

    if (risk === "High") {
        recommendation =
            "High concern. Do not pay money or share sensitive information. Verify the recruiter and internship through the company's independently found official contact details.";
    } else if (risk === "Medium") {
        recommendation =
            "Be cautious. Important verification information is missing or a warning sign was detected. Request official recruiter details and verify the opportunity independently.";
    } else {
        recommendation =
            "Few common warning signs were detected. This does not mean the offer is genuine. Independently verify the recruiter, company and exact job listing before proceeding.";
    }

    return {
        findings,
        risk,
        recommendation,
        warnings
    };
}
function renderFindings(result){return result.findings.map(f=>`<div class="finding"><b>${f.level==="warning"?"⚠":f.level==="good"?"✓":"ⓘ"} ${esc(f.title)}</b><br>${esc(f.detail)}</div>`).join("");}

// FEATURE 1: OFFER COMPLETENESS CHECKER

function getOfferCompleteness(data) {
    const message = (data.offerText || "").toLowerCase();

    const checks = [
        {
            label: "Company name",
            found: Boolean(data.company)
        },
        {
            label: "Recruiter email",
            found: Boolean(data.email)
        },
        {
            label: "Official website",
            found: Boolean(data.website)
        },
        {
            label: "Job role",
            found: /\b(intern|developer|engineer|analyst|designer|position|role)\b/i.test(message)
        },
        {
            label: "Internship duration",
            found: /\b(duration|months?|weeks?|days?)\b/i.test(message)
        },
        {
            label: "Stipend or salary",
            found: /\b(stipend|salary|paid|unpaid|per month|monthly)\b|₹|rs\.?/i.test(message)
        },
        {
            label: "Work location",
            found: /\b(location|remote|hybrid|onsite|on-site)\b/i.test(message)
        },
        {
            label: "Joining date",
            found: /\b(joining date|start date|starting date|commencement)\b/i.test(message)
        }
    ];

    return checks;
}

function renderCompleteness(data) {
    const checks = getOfferCompleteness(data);
    const found = checks.filter(item => item.found).length;

    return `
        <div class="completeness-card">
            <h3>📋 Offer Completeness Checker</h3>

            <p>${found} out of ${checks.length} important details found.</p>

            <div class="completeness-list">
                ${checks.map(item => `
                    <div class="completeness-item">
                        <span>${esc(item.label)}</span>
                        <b class="${item.found ? "found" : "missing"}">
                            ${item.found ? "✓ Found" : "○ Not found"}
                        </b>
                    </div>
                `).join("")}
            </div>

            <p class="muted">
                Missing information should be clarified with the recruiter.
                This check does not establish whether an offer is genuine.
            </p>
        </div>
    `;
}

function initVerify(){
  const form = document.getElementById("verifyForm");
  if (!form) return;

  const file = document.getElementById("offerFile");

  file.addEventListener("change", () => {
    const f = file.files[0];
    document.getElementById("fileName").textContent =
      f ? f.name + " selected" : "No file selected";

    if (f && f.name.toLowerCase().endsWith(".txt")) {
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById("offerText").value +=
          "\n" + reader.result;
      };
      reader.readAsText(f);
    } else if (f) {
      alert("For PDF or image files, copy the offer text into the text box.");
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      company: document.getElementById("company").value.trim(),
      email: document.getElementById("email").value.trim(),
      channel: document.getElementById("channel").value,
      website: document.getElementById("website").value.trim(),
      offerText: document.getElementById("offerText").value.trim()
    };

    if (!data.company) {
      alert("Please enter the company name.");
      return;
    }

    const result = analyzeOffer(data);

    window.currentOffer = {
      ...data,
      ...result,
      aiAnalysis: "",
      createdAt: new Date().toISOString(),
      id: "r" + Date.now()
    };

    const box = document.getElementById("result");
    box.classList.remove("hidden");

    box.innerHTML = `
      <div class="result-head">
        <div>
          <span class="eyebrow">YOUR FIRST-CHECK REPORT</span>
          <h2>${esc(data.company)}</h2>
        </div>
        <span class="risk-pill risk-${result.risk}">
          ${result.risk} indicators
        </span>
      </div>

      <p class="muted">
        ${result.warnings} warning sign(s) found
      </p>

      ${renderFindings(result)}
      ${renderCompleteness(window.currentOffer)}

      <div class="recommendation">
        <b>Recommended next step</b><br>
        ${esc(result.recommendation)}
      </div>

      

      <div class="save-row">
        <button class="btn" id="saveReport" >
          Save report →
        </button>
      </div>
    `;

    box.scrollIntoView({ behavior: "smooth", block: "start" });

    
   const saveButton = document.getElementById("saveReport");

saveButton.addEventListener("click", () => {
    if (!window.currentOffer) {
        alert("Please analyze an offer first.");
        return;
    }

    const all = readReports();

    const reportToSave = {
        ...window.currentOffer
    };

    all.unshift(reportToSave);

    writeReports(all);

    alert("Report saved successfully!");

    location.href = "dashboard.html";
});
    

  });
}
function initDashboard(){
 const list=document.getElementById("reportList");if(!list)return;
 const search=document.getElementById("searchReports"),filter=document.getElementById("filterReports");
 function render(){const all=readReports();document.getElementById("totalReports").textContent=all.length;document.getElementById("highReports").textContent=all.filter(r=>r.risk==="High").length;document.getElementById("lastCheck").textContent=all.length?new Date(all[0].createdAt).toLocaleDateString():"—";const q=search.value.toLowerCase();const f=filter.value;const shown=all.filter(r=>r.company.toLowerCase().includes(q)&&(f==="all"||r.risk===f));list.innerHTML=shown.map(r=>`<article class="report-item"><div><h3>${esc(r.company)}</h3><p>${dateText(r.createdAt)} · ${r.warnings} warning(s) · ${esc(r.channel||"Channel not specified")}</p></div><div class="report-item-actions"><span class="risk-pill risk-${r.risk}">${r.risk}</span><a class="small-action" href="report.html?id=${encodeURIComponent(r.id)}">Open report ↗</a><button class="small-action" data-delete="${esc(r.id)}">Delete</button></div></article>`).join("");document.getElementById("emptyState").classList.toggle("hidden",shown.length!==0);if(all.length===0)document.getElementById("emptyState").classList.remove("hidden");}
 search.addEventListener("input",render);filter.addEventListener("change",render);list.addEventListener("click",e=>{const id=e.target.dataset.delete;if(id&&confirm("Delete this saved report?")){writeReports(readReports().filter(r=>r.id!==id));render();}});render();
}
function initReportDetail(){
 const root=document.getElementById("reportDetail");
 if(!root)return;const id=new URLSearchParams(location.search).get("id");const report=readReports().find(r=>r.id===id);if(!report){root.innerHTML='<div class="empty-state"><h2>Report not found</h2><p>It may have been deleted or saved in another browser.</p><a class="btn" href="dashboard.html">Back to reports</a></div>';return;}
 root.innerHTML=`<article class="detail-card"><span class="eyebrow">SAVED VERIFICATION REPORT</span><div class="result-head"><h1>${esc(report.company)}</h1><span class="risk-pill risk-${report.risk}">${report.risk} indicators</span></div><p class="detail-meta">Created ${dateText(report.createdAt)} · ${report.warnings} warning(s)</p><div class="detail-actions"><button class="small-action" id="deleteDetail">Delete report</button><button class="small-action" onclick="window.print()">Print report</button></div><h3>Information provided</h3><div class="finding"><b>Recruiter email</b><br>${esc(report.email||"Not provided")}</div><div class="finding"><b>Contact channel</b><br>${esc(report.channel||"Not provided")}</div><div class="finding"><b>Website / job link</b><br>${esc(report.website||"Not provided")}</div><h3>Findings</h3>
${renderFindings(report)}
${renderCompleteness(report)}
<button class="small-action" onclick="window.print()">
    Download PDF / Print
</button>
   <div class="recommendation"><b>Recommended next step</b><br>${esc(report.recommendation)}</div><h3>Your notes (Update)</h3><textarea id="reportNotes" class="notes-area" placeholder="Add what you found after checking the company independently...">${esc(report.notes||"")}</textarea><button class="btn" id="updateNotes">Save changes →</button><p id="updateStatus" class="form-status"></p><p class="muted">This is a rule-based prototype. It does not confirm that a company, recruiter or offer is genuine.</p></article>`;
 document.getElementById("updateNotes").addEventListener("click",()=>{const all=readReports();const i=all.findIndex(r=>r.id===id);if(i>=0){all[i].notes=document.getElementById("reportNotes").value;writeReports(all);document.getElementById("updateStatus").textContent="Your notes have been updated.";}});document.getElementById("deleteDetail").addEventListener("click",()=>{if(confirm("Permanently delete this report from this browser?")){writeReports(readReports().filter(r=>r.id!==id));location.href="dashboard.html";}});
}
function initContact(){const f=document.getElementById("contactForm");if(!f)return;f.addEventListener("submit",e=>{e.preventDefault();const messages=JSON.parse(localStorage.getItem("offertrust_messages")||"[]");messages.push({name:document.getElementById("contactName").value,email:document.getElementById("contactEmail").value,message:document.getElementById("contactMessage").value,date:new Date().toISOString()});localStorage.setItem("offertrust_messages",JSON.stringify(messages));f.reset();document.getElementById("contactStatus").textContent="Thanks! Your message was saved in this browser (not emailed).";});}
document.addEventListener("DOMContentLoaded",()=>{initVerify();initDashboard();initReportDetail();initContact();const menu=document.querySelector(".menu-btn"),nav=document.querySelector(".topbar nav");if(menu&&nav)menu.addEventListener("click",()=>nav.classList.toggle("open"));});