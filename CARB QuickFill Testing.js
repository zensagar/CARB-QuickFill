// ==UserScript==
// @name         CARB QuickFill Testing
// @namespace    http://tampermonkey.net/
// @version      2025.08.13
// @description  Draggable right-side panel to capture VIN/LP/Date and inject into page fields by label text
// @author       zensagar
// @match        https://anduril.cors.amazon.dev/v5/all-tasks/*
// @grant        GM_addStyle
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // ---------- Styles (GM_addStyle) ----------
  GM_addStyle(`

#vin-aap-popup {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 900px;
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 0 20px rgba(0,0,0,0.2);
  z-index: 2147483648;
  display: none;
  max-height: 80vh;
  flex-direction: column;
}

#vin-aap-container {
  overflow-y: auto;
  max-height: calc(80vh - 120px); /* Adjust for header and buttons */
  padding-right: 10px;
  margin-bottom: 15px;
}


/* Styling the scrollbar */
#vin-aap-container::-webkit-scrollbar {
  width: 8px;
}

#vin-aap-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

#vin-aap-container::-webkit-scrollbar-thumb {
  background: #FF4F00;
  border-radius: 4px;
}

#vin-aap-container::-webkit-scrollbar-thumb:hover {
  background: #dd4400;
}

.vin-aap-buttons {
  position: sticky;
  bottom: 0;
  background: #fff;
  padding-top: 10px;
  border-top: 1px solid #eee;
}

.vin-aap-row input[type="date"],
.vin-aap-row select {
  padding: 4px;
  margin-right: 5px;
}

.vin-aap-row .issue-date-input,
.vin-aap-row .expiry-date-input {
  width: 130px;
}

.vin-aap-row .lp-input {
  width: 80px;
}

.vin-aap-row {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  align-items: center;
  padding: 8px;
  border-bottom: 1px solid #eee;  /* Added */
}

.vin-aap-headers {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
  padding: 8px;
  background: #f8f8f8;
  border-bottom: 2px solid #FF4F00;
  font-weight: bold;
  color: #FF4F00;
}

.vin-aap-headers span {
  flex: 1;
  text-align: left;
}

/* AFC Type widths */
[data-ctc-type="AFC"] .vin-header { width: 300px; }
[data-ctc-type="AFC"] .aap-header { width: 100px; }
[data-ctc-type="AFC"] .date-header { width: 150px; }
[data-ctc-type="AFC"] .action-header { width: 100px; }

/* VCC Type widths */
[data-ctc-type="VCC"] .vin-header { width: 200px; }
[data-ctc-type="VCC"] .aap-header { width: 100px; }
[data-ctc-type="VCC"] .lp-header { width: 80px; }
[data-ctc-type="VCC"] .date-header { width: 130px; }
[data-ctc-type="VCC"] .expiry-header { width: 130px; }
[data-ctc-type="VCC"] .action-header { width: 80px; }

#vin-aap-popup {
  width: 800px !important; /* AFC */
}

#vin-aap-popup[data-ctc-type="VCC"] {
  width: 900px !important; /* VCC */
}


.vin-aap-row input[type="text"],
.vin-aap-row input[type="date"],
.vin-aap-row select {
  padding: 6px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 13px;
}

.vin-aap-row button {
  padding: 4px 12px;
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.vin-aap-row button:hover {
  background: #fff;
  color: #dc3545;
  border: 1px solid #dc3545;
}

#vin-aap-management-btn {
  width: 100%;
  margin-bottom: 10px;
  background: #FF4F00;
}


    #custom-popup {
      position: fixed;
      top: 10%;
      right: 0;
      width: 320px;
      height: 85vh;
      padding: 18px 18px 12px 18px;
      background: linear-gradient(135deg, #fff 0%, #f7f7f7 100%);
      border-left: 4px solid #FF4F00;
      box-shadow: 0 8px 32px rgba(255, 79, 0, 0.10), 0 1.5px 4px rgba(0,0,0,0.10);
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 13px;
      overflow-y: auto;
      z-index: 2147483647; /* max */
      border-radius: 12px 0 0 12px;
      transition: box-shadow 0.3s, border-color 0.3s, opacity 0.4s;
      cursor: move;
      opacity: 0;
    }
    #custom-popup:hover {
      box-shadow: 0 12px 32px rgba(255,79,0,0.18), 0 1.5px 4px rgba(0,0,0,0.13);
      border-left: 4px solid #FF4F00;
    }
    #custom-popup h4 {
      margin-top: 0;
      font-size: 16px;
      color: #FF4F00;
      letter-spacing: 0.5px;
    }
    #custom-popup label {
      cursor: pointer;
      color: #FF4F00;
      font-weight: 600;
    }
    #custom-popup input[type="text"],
    #custom-popup input[type="date"],
    #custom-popup select {
      width: 100%;
      padding: 7px 8px;
      font-size: 13px;
      border-radius: 6px;
      border: 1.5px solid #FF4F00;
      margin-top: 2px;
      margin-bottom: 8px;
      background: #fff;
      color: #FF4F00;
      transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
    }
    #custom-popup input:focus, #custom-popup select:focus {
      border-color: #FF4F00;
      box-shadow: 0 0 0 2px rgba(255,79,0,0.2);
      outline: none;
      background: #fff7f0;
      color: #FF4F00;
    }
    #custom-popup button {
      padding: 5px 12px;
      font-size: 13px;
      border-radius: 6px;
      border: none;
      background: #FF4F00;
      color: #fff;
      margin-right: 6px;
      margin-bottom: 6px;
      transition: background 0.2s, box-shadow 0.2s, color 0.2s;
      box-shadow: 0 1px 4px rgba(255,79,0,0.2);
      cursor: pointer;
      font-weight: bold;
    }
    #custom-popup button:hover {
      background: #fff !important;
      color: #FF4F00 !important;
      box-shadow: 0 2px 8px rgba(255,79,0,0.3);
      border: 1.5px solid #FF4F00;
    }
    #custom-popup button:active {
      background: #FF4F00 !important;
      color: #fff !important;
    }
    #custom-popup button:disabled {
      background: #f7f7f7 !important;
      color: #FF4F00 !important;
      cursor: not-allowed !important;
      opacity: 0.7;
    }
    #custom-popup .vin-input:hover,
    #custom-popup .lp-input:hover,
    #custom-popup .date-input:hover { border-color: #FF4F00; }
    #custom-popup .vin-input, #custom-popup .lp-input, #custom-popup .date-input {
      background: #fff; color: #FF4F00;
    }
    #custom-popup .remove-btn {
      background: #dc3545; color: #fff; border: none; border-radius: 4px;
      margin-left: 6px; font-size: 14px; padding: 0 6px; cursor: pointer;
      user-select: none; line-height: 1; height: 22px;
    }
    #custom-popup .remove-btn:hover {
      background: #fff; color: #dc3545; border: 1.5px solid #dc3545;
    }
    #custom-popup #message {
      margin-top: 10px; font-size: 12px; color: #FF4F00; background: #fff7f0;
      border-radius: 4px; padding: 6px 10px; border: 1px solid #FF4F00; display: none;
    }
    #custom-popup .required { color: #FF4F00; font-weight: bold; }
    #custom-popup.minimized { height: 40px !important; overflow: hidden !important; }
    #custom-popup.minimized *:not(#minimize-popup) { display: none !important; }
    #custom-popup.minimized { min-width: 120px !important; max-width: 200px !important; cursor: pointer; }
    #minimize-popup {
      position:absolute;top:8px;right:12px;background:none;border:none;font-size:18px;cursor:pointer;color:#FF4F00;
    }
  `);

  // ---------- Label map ----------
  const labelTextMap = {
    "ctc-type": "CTC Type",
    "status-select": "CTC status",
    "vin-lp-date": "Vin lp issuedate",
    "other-doc-breakup": "other doc breakup",
    "rejection-reason": "rejection reason code",
    "new-asset-created": "new asset created",
    "special-type": "special type",
    "root-cause": "root cause",
    "email-sent": "email sent",
    "final-expiry-date": "final expiry date",
    "flip-status": "Flip status",
    "flip-date": "flipped date",
    "match-rate": "Match Rate"
  };

  // ---------- Helpers ----------
  const toTitleCase = (str) =>
    (str || "").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

  function findInputByLabelText(expectedLabelText) {
    expectedLabelText = (expectedLabelText || "").toLowerCase().trim();
    const allFields = document.querySelectorAll('input, textarea, select');
    for (const field of allFields) {
      const labelId = field.getAttribute('aria-labelledby');
      if (!labelId) continue;
      const labelEl = document.getElementById(labelId);
      if (!labelEl) continue;
      const actualLabel = labelEl.textContent.trim().toLowerCase();
      if (actualLabel === expectedLabelText) return field;
    }
    return null;
  }

  function setFieldValueAndNotify(el, value) {
    if (!el) return;
    const tag = el.tagName;
    try {
      const proto =
        tag === 'TEXTAREA'
          ? window.HTMLTextAreaElement.prototype
          : tag === 'SELECT'
          ? window.HTMLSelectElement.prototype
          : window.HTMLInputElement.prototype;

      const desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) {
        desc.set.call(el, value);
      } else {
        el.value = value;
      }
    } catch {
      el.value = value;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function waitForInputAndInject(fieldKey, value) {
    const labelText = labelTextMap[fieldKey];
    if (!labelText) return;

    const tryInject = () => {
      const el = findInputByLabelText(labelText);
      if (el) {
        el.disabled = false;
        el.focus();
        setFieldValueAndNotify(el, value);
        return true;
      }
      return false;
    };

    if (tryInject()) return;

    const observer = new MutationObserver(() => {
      if (tryInject()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function createInput(type, placeholder = "", isDefault = false) {
    const wrapper = document.createElement("div");
    wrapper.style.display = "flex";
    wrapper.style.alignItems = "center";
    wrapper.style.marginBottom = "4px";

    if (type === "aap") {
        const select = document.createElement("select");
        select.className = "aap-input";
        select.style.cssText = "flex-grow:1; padding: 4px; font-size: 10px; border: 1px solid #ccc; border-radius: 4px;";

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.text = "Select Y/N";
        defaultOption.disabled = true;
        defaultOption.selected = true;

        const optionY = document.createElement("option");
        optionY.value = "Y";
        optionY.text = "Y";

        const optionN = document.createElement("option");
        optionN.value = "N";
        optionN.text = "N";

        select.appendChild(defaultOption);
        select.appendChild(optionY);
        select.appendChild(optionN);

        wrapper.appendChild(select);
    } else {
    const input = document.createElement("input");
    input.type = type === "date" ? "date" : "text";
    input.placeholder = placeholder;
    input.className = type === "date" ? "date-input" : (type === "vin" ? "vin-input" : "lp-input");
    input.style.cssText = "flex-grow:1; padding: 4px; font-size: 10px; border: 1px solid #ccc; border-radius: 4px;";

    if (type === "vin") input.maxLength = 17;
    if (type === "lp") input.maxLength = 6;

    wrapper.appendChild(input);
}
    if (!isDefault) {
      const removeBtn = document.createElement("button");
      removeBtn.textContent = "-";
      removeBtn.title = "Remove";
      removeBtn.className = "remove-ve-btn";
      removeBtn.addEventListener("click", () => {
        wrapper.remove();
        updateInputsDisabledState();
        const matchRate = calculateMatchRate();
        const matchRateInput = document.getElementById("match-rate");
        if (matchRateInput) {
            matchRateInput.value = matchRate;
        }
        waitForInputAndInject("match-rate", matchRate);
      });
      wrapper.appendChild(removeBtn);
    }
    return wrapper;
  }

  function initContainer(containerId, type, placeholder) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";
    container.appendChild(createInput(type, placeholder, true));
  }

function updateInputsDisabledState() {
    const status = document.getElementById("status-select").value;

    ["vin-container", "aap-container", "lp-container", "date-container", "expiry-container"].forEach(containerId => {
        const container = document.getElementById(containerId);
        if (container) {
            Array.from(container.querySelectorAll("input,select,button")).forEach(el => {
                el.disabled = (status !== "approve");
            });
        }
    });

    ["add-vin", "add-aap", "add-lp", "add-date", "add-expiry"].forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) btn.disabled = (status !== "approve");
    });


    ["other-doc-breakup", "new-asset-created"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = (status !== "approve");
    });

    const rootCause = document.getElementById("root-cause");
    if (rootCause) rootCause.disabled = false;

    ["vin-container", "lp-container", "date-container"].forEach(containerId => {
      const container = document.getElementById(containerId);
      if (container) {
        Array.from(container.querySelectorAll("input,button")).forEach(el => {
          el.disabled = (status !== "approve");
        });
      }
    });

    ["add-vin", "add-lp", "add-date"].forEach(btnId => {
      const btn = document.getElementById(btnId);
      if (btn) btn.disabled = (status !== "approve");
    });

    const statusSelect = document.getElementById("status-select");
    if (statusSelect) statusSelect.disabled = false;

    const rejectionReason = document.getElementById("rejection-reason");
    if (rejectionReason) rejectionReason.disabled = (status !== "reject");

    const expiryDate = document.getElementById("expiry-date");
    if (expiryDate) expiryDate.disabled = (status !== "approve");

    const finalExpiryDate = document.getElementById("final-expiry-date");
    if (finalExpiryDate) finalExpiryDate.disabled = true;  // Always disabled, it's read-only

const expiryContainer = document.getElementById("expiry-container");
if (expiryContainer) {
    Array.from(expiryContainer.querySelectorAll("input,button")).forEach(el => {
        el.disabled = (status !== "approve");
    });
}

  }

function calculateFinalExpiryDate() {
    const ctcType = document.getElementById("ctc-type").value;
    const expiryContainer = document.getElementById("expiry-container");
    const dateContainer = document.getElementById("date-container");
    const finalExpiryDate = document.getElementById("final-expiry-date");

    const allDates = Array.from(dateContainer.querySelectorAll("input")).map(input => input.value);
    const allExpiryDates = Array.from(expiryContainer.querySelectorAll("input")).map(input => input.value);

    if (!ctcType) return;

    let baseDates = [];
    if (ctcType === "VCC") {
        baseDates = allExpiryDates.filter(date => date).map(date => new Date(date));
    } else if (ctcType === "AFC") {
        baseDates = allDates.filter(date => date).map(date => new Date(date));
    }

    if (baseDates.length > 0) {
        const finalDates = baseDates.map(baseDate => {
            const newDate = new Date(baseDate);
            if (ctcType === "VCC") {
                newDate.setMonth(newDate.getMonth() + 1);
                newDate.setDate(30);
            } else if (ctcType === "AFC") {
                newDate.setFullYear(newDate.getFullYear() + 1);
                newDate.setMonth(newDate.getMonth() + 1);
                newDate.setDate(15);
            }
            return newDate;
        });

        // Store all final expiry dates
        finalExpiryDate.dataset.allDates = JSON.stringify(finalDates.map(date => {
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const dd = String(date.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}`;
        }));

        // Show the first date in the input field for reference
        if (finalDates.length > 0) {
            const firstDate = finalDates[0];
            const yyyy = firstDate.getFullYear();
            const mm = String(firstDate.getMonth() + 1).padStart(2, '0');
            const dd = String(firstDate.getDate()).padStart(2, '0');
            finalExpiryDate.value = `${yyyy}-${mm}-${dd}`;
        }
    }
}


function calculateMatchRate() {
    const aapSelects = document.querySelectorAll('#aap-container select');
    const totalAAP = aapSelects.length;
    if (totalAAP === 0) return "0%";

    const yesCount = Array.from(aapSelects).filter(select => select.value === "Y").length;
    const matchRate = Math.round((yesCount / totalAAP) * 100);
    return `${matchRate}%`;
}

  function injectVinLpDate() {
    const ctcType = document.getElementById("ctc-type").value;
    const status = document.getElementById("status-select").value;

    const vinInputs = Array.from(document.querySelectorAll('#vin-container input')).map(i => i.value.trim());
    const aapInputs = Array.from(document.querySelectorAll('#aap-container select')).map(i => i.value.trim());
    const lpInputs  = Array.from(document.querySelectorAll('#lp-container input')).map(i => i.value.trim());
    const dateInputs = Array.from(document.querySelectorAll('#date-container input')).map(i => i.value.trim());
    const finalExpiryDate = document.getElementById("final-expiry-date").value;

    const maxRows = Math.max(vinInputs.length, aapInputs.length, lpInputs.length, dateInputs.length);
    const lines = [];


    const finalExpiryDates = JSON.parse(document.getElementById("final-expiry-date").dataset.allDates || "[]");

    for (let i = 0; i < maxRows; i++) {
      const vin = vinInputs[i] || "";
      const aap = aapInputs[i] || "";
      const lp  = lpInputs[i]  || "";
      let date  = dateInputs[i] || "";

      if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const [y, m, d] = date.split("-");
        date = `${y}/${m}/${d}`;
      }
      if (vin || aap || lp || date) {
            let line = `${i + 1}. VIN - ${vin}${aap ? ', ' + aap : ''}${lp ? ', LP - ' + lp : ''}${date ? ', ' + toTitleCase('issue date') + ' - ' + date : ''}`;
            if (finalExpiryDates[i]) {
                const [y, m, d] = finalExpiryDates[i].split("-");
                line += `, Final Expiry Date - ${y}/${m}/${d}`;
            }

            lines.push(line);
        }
    }

    const formattedLine = lines.join('\n');

    const specialTypeValue = document.getElementById("special-type")?.value || "";
    const rootCauseSelect = document.getElementById("root-cause");
    const rootCauseOther  = document.getElementById("root-cause-other");
    const rootCauseValue    = rootCauseSelect.value === "Others" ? (rootCauseOther.value || "") : (rootCauseSelect.value || "");
    const emailSentValue  = document.getElementById("email-sent")?.value || "";
    const otherDocBreakup = document.getElementById("other-doc-breakup")?.value || "";
    const rejectionReason = document.getElementById("rejection-reason")?.value || "";
    const newAssetCreated = document.getElementById("new-asset-created")?.value || "";
    const flipStatusValue = document.getElementById("flip-status")?.value || "";
    const flipDateValue = document.getElementById("flip-date")?.value || "";

    waitForInputAndInject("ctc-type", (ctcType || "").toUpperCase());
    waitForInputAndInject("status-select", toTitleCase(status));
    waitForInputAndInject("vin-lp-date", formattedLine);
    waitForInputAndInject("other-doc-breakup", otherDocBreakup);
    waitForInputAndInject("rejection-reason", rejectionReason);
    waitForInputAndInject("new-asset-created", newAssetCreated);
    waitForInputAndInject("root-cause", rootCauseValue);
    waitForInputAndInject("email-sent", emailSentValue);
    waitForInputAndInject("special-type", specialTypeValue);
    waitForInputAndInject("flip-status", flipStatusValue);
    waitForInputAndInject("flip-date", flipDateValue);
     }

  function createPopup() {
    if (document.getElementById('custom-popup')) return;

    const popup = document.createElement('div');
    popup.id = 'custom-popup';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-label', 'Vehicle Details');
    popup.innerHTML = `
      <h4>Vehicle Details</h4>

      <div id="rejection-reason-container" style="margin-bottom: 15px; display:none;">
        <label for="rejection-reason">Rejection Reason Code:</label><br>
        <select id="rejection-reason">
          <option value="" selected disabled>Select a reason</option>
          <option value="Invalid Document">Invalid Document</option>
          <option value="Expired Certifcate">Expired Certifcate</option>
          <option value="Incomplete Information">Incomplete Information</option>
          <option value="Not Aunthentic">Not Aunthentic</option>
          <option value="Unclear/Illegible">Unclear/Illegiable</option>
        </select>
      </div>

      <div style="margin-bottom: 15px;">
        <label for="status-select">Status:</label><br>
        <select id="status-select">
          <option value="" selected disabled>Select the status</option>
          <option value="approve">Approve</option>
          <option value="reject">Reject</option>
        </select>
      </div>

      <div style="margin-bottom: 15px;">
        <label for="ctc-type">CTC Type:</label><br>
        <select id="ctc-type">
          <option value="" selected disabled>Select CTC type</option>
          <option value="AFC">AFC</option>
          <option value="VCC">VCC</option>
          <option value="Others">Others</option>
        </select>
      </div>

      <div style="margin-bottom: 10px;">
        <label>VIN: <span class="required">*</span></label>
        <div id="vin-container"></div>
        <button id="add-vin">+</button>
      </div>

      <div style="margin-bottom: 10px;">
        <label>AAP:</label>
        <div id="aap-container"></div>
        <button id="add-aap">+</button>
      </div>


      <div style="margin-bottom: 10px;">
        <label>LP:</label>
        <div id="lp-container"></div>
        <button id="add-lp">+</button>
      </div>

      <div style="margin-bottom: 10px;">
        <label>Issue Date: <span class="required">*</span></label>
        <div id="date-container"></div>
        <button id="add-date">+</button>
      </div>

      <div id="expiry-date-section" style="margin-bottom: 10px; display: none;">
        <label for="expiry-date">Expiry Date: <span class="required">*</span></label>
        <div id="expiry-container"></div>
        <button id="add-expiry">+</button>
      </div>

      <div id="final-expiry-date-section" style="margin-bottom: 10px;">
        <label for="final-expiry-date">Final Expiry Date:</label>
        <input id="final-expiry-date" type="date" disabled />
      </div>

      <div id="special-type-section" style="margin-bottom: 10px; display: none;">
        <label for="special-type">Special Type:</label><br>
        <input id="special-type" type="text" placeholder="Enter special type">
      </div>

      <div style="margin-bottom: 10px;">
        <label for="root-cause">Root Cause:</label><br>
        <select id="root-cause">
          <option value="" selected disabled>Select a root cause</option>
          <option value="Company Name Mismatch">Company Name Mismatch</option>
          <option value="TBR">TBR</option>
          <option value="Cab Card">Cab Card</option>
          <option value="LP NA|PA|Others">LP NA|PA|Others</option>
          <option value="Others">Others</option>
        </select>
        <input id="root-cause-other" type="text" placeholder="Please specify" style="display:none; margin-top:6px;" />
      </div>

      <div style="margin-bottom: 10px;">
        <label for="other-doc-breakup">Other Doc Breakup:</label><br>
        <input id="other-doc-breakup" type="text" placeholder="Enter other doc breakup">
      </div>

      <div style="margin-bottom: 10px;">
        <label for="new-asset-created">New Asset Created:</label><br>
        <select id="new-asset-created">
          <option value="" selected disabled>Select Yes or No</option>
          <option value="Yes">Yes</option>
          <option value="No">No</option>
        </select>
      </div>

      <div style="margin-bottom: 10px;">
        <label for="email-sent">Email Sent: <span class="required">*</span></label><br>
        <select id="email-sent">
          <option value="" selected disabled>Select Yes or No</option>
          <option value="Yes">Yes</option>
          <option value="No">No</option>
        </select>
      </div>

      <!-- Added Flip Status dropdown with exact label text -->
      <div style="margin-bottom: 10px;">
        <label for="flip-status">Flip status:</label><br>
        <select id="flip-status">
          <option value="" selected disabled>Select Flip status</option>
          <option value="Yes- 100% match">Yes- 100% match</option>
          <option value="Yes- Already flipped">Yes- Already flipped</option>
          <option value="No- New AFC< 100% match">No- New AFC< 100% match</option>
        </select>
      </div>

      <div style="margin-bottom: 10px;">
        <label for="flip-date">Flip date:</label><br>
        <input type="date" id="flip-date">
      </div>

<div style="margin-bottom: 10px;">
    <label for="match-rate">Match Rate:</label><br>
    <input type="text" id="match-rate" disabled>
</div>

<button id="vin-aap-management-btn">VIN/AAP Management</button>

  <button id="submit" style="width: 100%;">Submit</button>
  <button id="reset" style="width: 100%; background: #64748b;">Reset</button>
  <p id="message">Values submitted successfully!</p>
  <button id="minimize-popup" title="Minimize">&#8211;</button>

<div id="vin-aap-popup">
  <h4>VIN/AAP Management</h4>
  <div id="vin-aap-container"></div>
  <div class="vin-aap-buttons">
  <button id="add-vin-aap-pair">Add Row</button>
  <button id="save-vin-aap">Save</button>
  <button id="close-vin-aap">Close</button>
</div>
    `;

    document.body.appendChild(popup);
    requestAnimationFrame(() => (popup.style.opacity = "1"));

    const statusSelect = document.getElementById("status-select");
    const rejectionReasonContainer = document.getElementById("rejection-reason-container");
    const ctcTypeSelect = document.getElementById("ctc-type");
    const expiryDateSection = document.getElementById("expiry-date-section");
    const specialTypeSection = document.getElementById("special-type-section");
    const rootCauseSelect = document.getElementById("root-cause");
    const rootCauseOther = document.getElementById("root-cause-other");

statusSelect.addEventListener("change", () => {
  if (statusSelect.value === "approve") {
    specialTypeSection.style.display = "block";
    // Hide root cause and clear its values when status is approve
    const rootCauseDiv = document.querySelector('div:has(>label[for="root-cause"])');

    if (rootCauseDiv) {
      rootCauseDiv.style.display = "none";
      rootCauseSelect.value = "";
      rootCauseOther.value = "";
    }
  } else {
    specialTypeSection.style.display = "none";
    // Show root cause for non-approve status
    const rootCauseDiv = document.querySelector('div:has(>label[for="root-cause"])');
    if (rootCauseDiv) {
      rootCauseDiv.style.display = "block";
    }
    const sp = document.getElementById("special-type");
    if (sp) sp.value = "";
  }
  if (statusSelect.value === "reject") {
    rejectionReasonContainer.style.display = "block";
  } else {
    rejectionReasonContainer.style.display = "none";
    const rr = document.getElementById("rejection-reason");
    if (rr) rr.value = "";
  }
  updateInputsDisabledState();
});

ctcTypeSelect.addEventListener("change", () => {
  const isAFC = ctcTypeSelect.value === "AFC";
  const isVCC = ctcTypeSelect.value === "VCC";

  // Add data attribute for styling
  const vinAapPopup = document.getElementById("vin-aap-popup");
  vinAapPopup.setAttribute('data-ctc-type', ctcTypeSelect.value);

  // Update fields in main popup
  const expirySection = document.getElementById("expiry-date-section");
  if (expirySection) {
      expirySection.style.display = isVCC ? "block" : "none";
  }

  // Update fields in VIN/AAP Management popup
  const rows = document.querySelectorAll(".vin-aap-row");
  rows.forEach(row => {
      const lpInput = row.querySelector(".lp-input");
      const expiryInput = row.querySelector(".expiry-date-input");
      if (lpInput) lpInput.style.display = isAFC ? "none" : "block";
      if (expiryInput) expiryInput.style.display = isAFC ? "none" : "block";
  });

  // Update headers based on CTC Type
  const headers = document.querySelector(".vin-aap-headers");
  if (headers) {
    if (isAFC) {
      headers.innerHTML = `
        <span class="vin-header">VIN</span>
        <span class="aap-header">AAP</span>
        <span class="date-header">Issue Date</span>
        <span class="action-header">Action</span>
      `;
    } else {
      headers.innerHTML = `
        <span class="vin-header">VIN</span>
        <span class="aap-header">AAP</span>
        <span class="lp-header">LP</span>
        <span class="date-header">Issue Date</span>
        <span class="expiry-header">Expiry Date</span>
        <span class="action-header">Action</span>
      `;
    }
  }

  if (!isVCC) {
    const expiryContainer = document.getElementById("expiry-container");
    if (expiryContainer) {
        expiryContainer.innerHTML = "";
        initContainer("expiry-container", "date", "");
    }
  }

  const lpSection = document.querySelector('div:has(>#lp-container)');
  if (lpSection) {
    lpSection.style.display = isAFC ? "none" : "block";
    // Clear LP values when switching to AFC
    if (isAFC) {
        const lpInputs = document.querySelectorAll('#lp-container input');
        lpInputs.forEach(input => input.value = '');
    }
  }

  calculateFinalExpiryDate();
});


// VIN/AAP Management functionality
function createVinAapRow(vin = "", aap = "", lp = "", issueDate = "", expiryDate = "") {
  const row = document.createElement("div");
  row.className = "vin-aap-row";

  const vinInput = document.createElement("input");
  vinInput.type = "text";
  vinInput.placeholder = "VIN";
  vinInput.maxLength = 17;
  vinInput.value = vin;
  vinInput.className = "vin-input";

  const aapSelect = document.createElement("select");
  aapSelect.className = "aap-input";
  const options = ["", "Y", "N"];
  options.forEach(opt => {
    const option = document.createElement("option");
    option.value = opt;
    option.text = opt || "Select Y/N";
    option.selected = opt === aap;
    aapSelect.appendChild(option);
  });

  const lpInput = document.createElement("input");
  lpInput.type = "text";
  lpInput.placeholder = "LP";
  lpInput.maxLength = 6;
  lpInput.value = lp;
  lpInput.className = "lp-input";

  const issueDateInput = document.createElement("input");
  issueDateInput.type = "date";
  issueDateInput.value = issueDate;
  issueDateInput.className = "issue-date-input";

  const expiryDateInput = document.createElement("input");
  expiryDateInput.type = "date";
  expiryDateInput.value = expiryDate;
  expiryDateInput.className = "expiry-date-input";

  const removeBtn = document.createElement("button");
  removeBtn.textContent = "Remove";
  removeBtn.onclick = () => row.remove();

  row.appendChild(vinInput);
  row.appendChild(aapSelect);
  row.appendChild(lpInput);
  row.appendChild(issueDateInput);
  row.appendChild(expiryDateInput);
  row.appendChild(removeBtn);

  // Handle AFC type visibility
  const ctcType = document.getElementById("ctc-type").value;
  if (ctcType === "AFC") {
    lpInput.style.display = "none";
    expiryDateInput.style.display = "none";
  }

  return row;
}

document.getElementById("vin-aap-management-btn").addEventListener("click", () => {
  const popup = document.getElementById("vin-aap-popup");
  popup.style.display = "flex";

  const ctcType = document.getElementById("ctc-type").value;

  // Add headers before the container
  const headers = document.createElement("div");
  headers.className = "vin-aap-headers";

  // Dynamic headers based on CTC Type
  if (ctcType === "AFC") {
    headers.innerHTML = `
      <span class="vin-header">VIN</span>
      <span class="aap-header">AAP</span>
      <span class="date-header">Issue Date</span>
      <span class="action-header">Action</span>
    `;
  } else {
    headers.innerHTML = `
      <span class="vin-header">VIN</span>
      <span class="aap-header">AAP</span>
      <span class="lp-header">LP</span>
      <span class="date-header">Issue Date</span>
      <span class="expiry-header">Expiry Date</span>
      <span class="action-header">Action</span>
    `;
  }

  // Clear container and add headers
  const container = document.getElementById("vin-aap-container");
  container.innerHTML = "";
  container.appendChild(headers);

  // Update popup width based on CTC Type
  popup.setAttribute('data-ctc-type', ctcType);

  const existingVins = Array.from(document.querySelectorAll('#vin-container input')).map(i => i.value);
  const existingAaps = Array.from(document.querySelectorAll('#aap-container select')).map(i => i.value);
  const existingLps = Array.from(document.querySelectorAll('#lp-container input')).map(i => i.value);
  const existingDates = Array.from(document.querySelectorAll('#date-container input')).map(i => i.value);
  const existingExpiry = Array.from(document.querySelectorAll('#expiry-container input')).map(i => i.value);

  existingVins.forEach((vin, idx) => {
    container.appendChild(createVinAapRow(
      vin,
      existingAaps[idx],
      existingLps[idx],
      existingDates[idx],
      existingExpiry[idx]
    ));
  });

  if (!existingVins.length) {
    container.appendChild(createVinAapRow());
  }
  container.scrollTop = 0;
});

document.getElementById("add-vin-aap-pair").addEventListener("click", () => {
  const container = document.getElementById("vin-aap-container");
  const newRow = createVinAapRow();
  container.appendChild(newRow);
 requestAnimationFrame(() => {
    newRow.scrollIntoView({ behavior: 'smooth', block: 'end' });
  });
});

document.getElementById("save-vin-aap").addEventListener("click", () => {
  const rows = document.querySelectorAll(".vin-aap-row");
  const vins = [];
  const aaps = [];
  const lps = [];
  const issueDates = [];
  const expiryDates = [];

  rows.forEach(row => {
    vins.push(row.querySelector(".vin-input").value);
    aaps.push(row.querySelector(".aap-input").value);
    lps.push(row.querySelector(".lp-input").value);
    issueDates.push(row.querySelector(".issue-date-input").value);
    expiryDates.push(row.querySelector(".expiry-date-input").value);
  });

  // Update main popup
  const vinContainer = document.getElementById("vin-container");
  const aapContainer = document.getElementById("aap-container");
  const lpContainer = document.getElementById("lp-container");
  const dateContainer = document.getElementById("date-container");
  const expiryContainer = document.getElementById("expiry-container");

  vinContainer.innerHTML = "";
  aapContainer.innerHTML = "";
  lpContainer.innerHTML = "";
  dateContainer.innerHTML = "";
  expiryContainer.innerHTML = "";

  vins.forEach((vin, idx) => {
    if (vin || aaps[idx] || lps[idx] || issueDates[idx] || expiryDates[idx]) {
      vinContainer.appendChild(createInput("vin", "VIN", idx === 0));
      aapContainer.appendChild(createInput("aap", "", idx === 0));
      lpContainer.appendChild(createInput("lp", "LP", idx === 0));
      dateContainer.appendChild(createInput("date", "", idx === 0));
      expiryContainer.appendChild(createInput("date", "", idx === 0));

      vinContainer.lastChild.querySelector("input").value = vin;
      aapContainer.lastChild.querySelector("select").value = aaps[idx];
      lpContainer.lastChild.querySelector("input").value = lps[idx];
      dateContainer.lastChild.querySelector("input").value = issueDates[idx];
      expiryContainer.lastChild.querySelector("input").value = expiryDates[idx];
    }
  });

  document.getElementById("vin-aap-popup").style.display = "none";
  calculateFinalExpiryDate();

  // Update match rate
  const matchRate = calculateMatchRate();
  const matchRateInput = document.getElementById("match-rate");
  if (matchRateInput) {
    matchRateInput.value = matchRate;
  }
  waitForInputAndInject("match-rate", matchRate);
});


document.getElementById("close-vin-aap").addEventListener("click", () => {
  document.getElementById("vin-aap-popup").style.display = "none";
});

    rootCauseSelect.addEventListener("change", () => {
      if (rootCauseSelect.value === "Others") {
        rootCauseOther.style.display = "block";
      } else {
        rootCauseOther.style.display = "none";
        rootCauseOther.value = "";
      }
    });


    document.getElementById("date-container").addEventListener("change", calculateFinalExpiryDate);


const expiryContainer = document.getElementById("expiry-container");
const dateContainer = document.getElementById("date-container");

if (expiryContainer) {
    expiryContainer.addEventListener("change", calculateFinalExpiryDate);
}
if (dateContainer) {
    dateContainer.addEventListener("change", calculateFinalExpiryDate);
}


    initContainer("vin-container", "vin", "VIN");
    initContainer("aap-container", "aap", "");
    initContainer("lp-container", "lp", "LP");
    initContainer("date-container", "date", "");
    initContainer("expiry-container", "date", "");


    document.getElementById("add-vin").addEventListener("click", () => {
      document.getElementById("vin-container").appendChild(createInput("vin", "VIN", false));
      updateInputsDisabledState();
    });

    document.getElementById("aap-container").addEventListener("change", () => {
        const matchRate = calculateMatchRate();
        const matchRateInput = document.getElementById("match-rate");
        if (matchRateInput) {
            matchRateInput.value = matchRate;
        }
        waitForInputAndInject("match-rate", matchRate);
    });


    document.getElementById("add-aap").addEventListener("click", () => {
        document.getElementById("aap-container").appendChild(createInput("aap", "", false));
        updateInputsDisabledState();
        const matchRate = calculateMatchRate();
        const matchRateInput = document.getElementById("match-rate");
        if (matchRateInput) {
            matchRateInput.value = matchRate;
        }
        waitForInputAndInject("match-rate", matchRate);
});

    document.getElementById("add-lp").addEventListener("click", () => {
      const lpContainer = document.getElementById("lp-container");
      if (lpContainer.querySelectorAll("input").length < 6) {
        lpContainer.appendChild(createInput("lp", "LP", false));
        updateInputsDisabledState();
      }
    });

    document.getElementById("add-date").addEventListener("click", () => {
      const dateContainer = document.getElementById("date-container");
      const newInputWrapper = createInput("date", "", false);
      dateContainer.appendChild(newInputWrapper);

      const ctcType = document.getElementById("ctc-type").value;
      if (ctcType === "AFC") {
        const firstDateInput = dateContainer.querySelector("input[type='date']");
        const newDateInput = newInputWrapper.querySelector("input[type='date']");
        if (firstDateInput && newDateInput) {
          newDateInput.value = firstDateInput.value;
        }
      }
      updateInputsDisabledState();
      calculateFinalExpiryDate();
    });


document.getElementById("add-expiry").addEventListener("click", () => {
  const expiryContainer = document.getElementById("expiry-container");
  const newInputWrapper = createInput("date", "", false);
  expiryContainer.appendChild(newInputWrapper);

  const ctcType = document.getElementById("ctc-type").value;
  if (ctcType === "VCC") {
    const firstExpiryInput = expiryContainer.querySelector("input[type='date']");
    const newExpiryInput = newInputWrapper.querySelector("input[type='date']");
    if (firstExpiryInput && newExpiryInput) {
      newExpiryInput.value = firstExpiryInput.value;
    }
  }
  updateInputsDisabledState();
  calculateFinalExpiryDate();
});

    function validateBeforeSubmit() {
      const status = statusSelect.value;

      if (status === "approve") {
        const vinInputs = document.querySelectorAll("#vin-container input");
        const vinValues = Array.from(vinInputs).map(i => i.value.trim());

        for (let i = 0; i < vinValues.length; i++) {
          if (!vinValues[i]) {
            alert(`Please fill VIN in row ${i + 1}.`);
            return false;
          }
          if (vinValues[i].length !== 17) {
            alert(`VIN in row ${i + 1} must be exactly 17 characters.`);
            return false;
          }
        }

        const dateInputs = document.querySelectorAll("#date-container input");
        const dateValues = Array.from(dateInputs).map(i => i.value.trim());
        for (let i = 0; i < dateValues.length; i++) {
          if (!dateValues[i]) {
            alert(`Please fill Issue Date in row ${i + 1}.`);
            return false;
          }
        }

if (document.getElementById("ctc-type").value === "VCC") {
    const expiryInputs = document.querySelectorAll("#expiry-container input");
    const expiryValues = Array.from(expiryInputs).map(i => i.value.trim());
    if (expiryValues.length === 0) {
        alert("Please add at least one Expiry Date for VCC.");
        return false;
    }
    for (let i = 0; i < expiryValues.length; i++) {
        if (!expiryValues[i]) {
            alert(`Please fill Expiry Date in row ${i + 1}.`);
            return false;
        }
    }
}

// In the validateBeforeSubmit function, replace the single expiry date check with:
if (document.getElementById("ctc-type").value === "VCC") {
    const expiryInputs = document.querySelectorAll("#expiry-container input");
    const expiryValues = Array.from(expiryInputs).map(i => i.value.trim());
    for (let i = 0; i < expiryValues.length; i++) {
        if (!expiryValues[i]) {
            alert(`Please fill Expiry Date in row ${i + 1}.`);
            return false;
        }
    }
}
        const emailSent = document.getElementById("email-sent").value;
        if (!emailSent) {
          alert("Please select a value for Email Sent.");
          return false;
        }
      }

      if (status === "reject") {
        const reason = document.getElementById("rejection-reason").value.trim();
        if (!reason) {
          alert("Please enter Rejection Reason Code.");
          return false;
        }
      }
      return true;
    }

    document.getElementById("submit").addEventListener("click", () => {
      if (!validateBeforeSubmit()) return;

      injectVinLpDate();

      const msg = document.getElementById("message");
      msg.style.display = "block";
      setTimeout(() => (msg.style.display = "none"), 3500);
    });

document.getElementById("reset").addEventListener("click", () => {
    // Add confirmation dialog
    if (!confirm("Are you sure you want to reset all fields?")) {
        return; // If user clicks Cancel, do nothing
    }
    // Reset all select and input values in main popup
    const fieldsToReset = [
        "status-select", "rejection-reason", "ctc-type", "root-cause",
        "other-doc-breakup", "new-asset-created", "email-sent", "expiry-date",
        "final-expiry-date", "flip-status", "flip-date", "root-cause-other",
        "special-type", "match-rate"
    ];

    fieldsToReset.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            if (element.tagName === 'SELECT') {
                element.selectedIndex = 0;
            } else {
                element.value = '';
            }
        }
    });

    // Reset display states
    const displayElements = [
        "rejection-reason-container", "root-cause-other",
        "special-type-section", "message", "expiry-date-section"
    ];

    displayElements.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.style.display = "none";
        }
    });

    // Reset all container contents
    ["vin-container", "aap-container", "lp-container", "date-container", "expiry-container"].forEach(containerId => {
        const container = document.getElementById(containerId);
        if (container) {
            // Clear existing content
            container.innerHTML = "";

            // Create new empty input
            const type = containerId.replace('-container', '');
            const defaultInput = createInput(
                type,
                type === "vin" ? "VIN" : "",
                true
            );
            container.appendChild(defaultInput);

            // Ensure the input/select is empty
            const inputElement = defaultInput.querySelector('input, select');
            if (inputElement) {
                inputElement.value = '';
                if (inputElement.tagName === 'SELECT') {
                    inputElement.selectedIndex = 0;
                }
            }
        }
    });

    // Reset VIN/AAP Management popup
    const vinAapPopup = document.getElementById("vin-aap-popup");
    const vinAapContainer = document.getElementById("vin-aap-container");

    if (vinAapContainer) {
        // Store headers
        const headers = vinAapContainer.querySelector(".vin-aap-headers");
        const headerContent = headers ? headers.innerHTML : '';

        // Clear and rebuild
        vinAapContainer.innerHTML = '';

        // Add headers back
        const newHeaders = document.createElement('div');
        newHeaders.className = 'vin-aap-headers';
        newHeaders.innerHTML = headerContent;
        vinAapContainer.appendChild(newHeaders);

        // Add empty row
        const emptyRow = createVinAapRow();
        vinAapContainer.appendChild(emptyRow);
    }

    if (vinAapPopup) {
        vinAapPopup.style.display = "none";
    }

    // Reset final expiry date
    const finalExpiryDate = document.getElementById("final-expiry-date");
    if (finalExpiryDate) {
        finalExpiryDate.value = "";
        finalExpiryDate.dataset.allDates = "[]";
    }

    // Reset match rate and inject
    const matchRateInput = document.getElementById("match-rate");
    if (matchRateInput) {
        matchRateInput.value = "";
        waitForInputAndInject("match-rate", "");
    }

    // Update disabled states
    updateInputsDisabledState();
});



    // Dragging
    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    popup.addEventListener('mousedown', function(e) {
      if (['INPUT', 'SELECT', 'BUTTON', 'TEXTAREA', 'LABEL'].includes(e.target.tagName)) return;
      isDragging = true;
      const rect = popup.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      popup.style.transition = 'none';
      document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', function(e) {
      if (isDragging) {
        popup.style.left = (e.clientX - offsetX) + 'px';
        popup.style.top = (e.clientY - offsetY) + 'px';
        popup.style.right = 'auto';
        popup.style.bottom = 'auto';
        popup.style.position = 'fixed';
      }
});

    document.addEventListener('mouseup', function() {
      isDragging = false;
      popup.style.transition = '';
      document.body.style.userSelect = '';
    });

    // Minimize
    const minimizeBtn = document.getElementById("minimize-popup");
    minimizeBtn.addEventListener("click", () => {
      const p = document.getElementById("custom-popup");
      if (!p) return;
      if (!p.classList.contains("minimized")) {
        p.classList.add("minimized");
        p.style.height = "40px";
        p.style.overflow = "hidden";
        minimizeBtn.innerHTML = "&#9633;"; // Restore icon
        minimizeBtn.title = "Restore";
      } else {
        p.classList.remove("minimized");
        p.style.height = "85vh";
        p.style.overflowY = "auto";
        minimizeBtn.innerHTML = "&#8211;"; // Minimize icon
        minimizeBtn.title = "Minimize";
      }
    });
  }

  // ---------- Bootstrapping & SPA resilience ----------
  function ensurePopup() {
    if (!document.getElementById('custom-popup')) createPopup();
  }

  function waitForBodyThenInit() {
    if (document.body) {
      ensurePopup();
    } else {
      const obs = new MutationObserver(() => {
        if (document.body) { obs.disconnect(); ensurePopup(); }
      });
      obs.observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  // Handle SPA route changes
  const spaObserver = new MutationObserver(() => {
    // If the page re-rendered and removed our node, re-add it.
    ensurePopup();
  });
  spaObserver.observe(document.documentElement, { childList: true, subtree: true });

  // Keyboard toggle (Alt+V)
  window.addEventListener('keydown', (e) => {
    if (e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'v') {
      const p = document.getElementById('custom-popup');
      if (p) {
        p.style.display = (p.style.display === 'none') ? '' : 'none';
      } else {
        createPopup();
      }
    }
  });

  // Start
  waitForBodyThenInit();
})();
