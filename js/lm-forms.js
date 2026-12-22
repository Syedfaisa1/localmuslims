(function (global) {
  "use strict";

  // Pabbly Connect Webhook Configuration
  // Leave NOTIFY_WEBHOOK_URL empty to route both forms through LISTING_WEBHOOK_URL
  // using a Pabbly Router filter on `form_type` ("listing" vs "waitlist_lead").
  // Or paste a second dedicated Pabbly webhook URL into NOTIFY_WEBHOOK_URL.
  var CONFIG = {
    LISTING_WEBHOOK_URL: "https://connect.pabbly.com/webhook-listener/webhook/IjU3NjUwNTZiMDYzNjA0MzE1MjZkNTUzMCI_3D_pc/IjU3NjcwNTZhMDYzNTA0MzM1MjY5NTUzYzUxM2Ei_pc",
    NOTIFY_WEBHOOK_URL: ""
  };

  global.LM_FORMS_CONFIG = CONFIG;

  var toastTimer = null;
  function showToast(msg) {
    var toast = document.getElementById("lm-toast");
    var toastMsg = document.getElementById("lm-toast-msg");
    if (!toast || !toastMsg) return;
    toastMsg.textContent = msg;
    toast.style.display = "flex";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.style.display = "none";
    }, 4500);
  }

  function buildListingPayload(formEl) {
    var payload = new URLSearchParams();
    var fd = new FormData(formEl);
    payload.append("form_type", "listing");
    payload.append("contact_name", String(fd.get("contact_name") || "").trim());
    payload.append("email", String(fd.get("email") || "").trim());
    payload.append("org_name", String(fd.get("org_name") || "").trim());
    payload.append("category", String(fd.get("category") || "").trim());
    payload.append("city", String(fd.get("city") || "").trim());
    payload.append("details", String(fd.get("details") || "").trim());
    payload.append("page_path", (global.location && global.location.pathname) || "/index.html");
    payload.append("source", "Local Muslims - Listing Form");
    payload.append("submitted_at", new Date().toISOString());
    return payload;
  }

  function buildNotifyPayload(formEl) {
    var payload = new URLSearchParams();
    var fd = new FormData(formEl);
    var interests = fd.getAll("interest").map(function (v) { return String(v).trim(); }).filter(Boolean);
    payload.append("form_type", "waitlist_lead");
    payload.append("name", String(fd.get("name") || "").trim());
    payload.append("email", String(fd.get("email") || "").trim());
    payload.append("city", String(fd.get("city") || "").trim());
    payload.append("interests", interests.join(", "));
    payload.append("message", String(fd.get("message") || "").trim());
    payload.append("page_path", (global.location && global.location.pathname) || "/index.html");
    payload.append("source", "Local Muslims - Notify Modal");
    payload.append("submitted_at", new Date().toISOString());
    return payload;
  }

  async function postPabbly(url, payload) {
    if (!url) return;
    var res = await fetch(url, {
      method: "POST",
      body: payload
    });
    if (!res.ok) {
      throw new Error("Webhook returned status " + res.status);
    }
  }

  function bindListingForm() {
    var listingForm = document.getElementById("listingForm");
    if (!listingForm || listingForm.dataset.lmBound === "1") return;
    listingForm.dataset.lmBound = "1";

    listingForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      var submitBtn = listingForm.querySelector('button[type="submit"]');
      var btnTitle = submitBtn ? submitBtn.querySelector(".btn-title") : null;
      var originalText = btnTitle ? btnTitle.textContent : "";
      var payload = buildListingPayload(listingForm);

      if (submitBtn) submitBtn.disabled = true;
      if (btnTitle) btnTitle.textContent = "Submitting Listing...";

      try {
        await postPabbly(CONFIG.LISTING_WEBHOOK_URL, payload);
        showToast("JazakAllahu Khayran! Listing info submitted. Our DFW team will verify it soon.");
        listingForm.reset();
      } catch (err) {
        showToast("Could not send right now. Please try again or email hello@localmuslims.com.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnTitle) btnTitle.textContent = originalText;
      }
    });
  }

  function bindNotifyForm() {
    var notifyForm = document.getElementById("notifyForm");
    var notifySuccessEl = document.getElementById("lmNotifySuccess");
    if (!notifyForm || notifyForm.dataset.lmBound === "1") return;
    notifyForm.dataset.lmBound = "1";

    notifyForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      var submitBtn = notifyForm.querySelector('button[type="submit"]');
      var btnSpan = submitBtn ? submitBtn.querySelector("span") : null;
      var originalText = btnSpan ? btnSpan.textContent : "";
      var payload = buildNotifyPayload(notifyForm);
      var targetUrl = CONFIG.NOTIFY_WEBHOOK_URL || CONFIG.LISTING_WEBHOOK_URL;

      if (submitBtn) submitBtn.disabled = true;
      if (btnSpan) btnSpan.textContent = "Submitting...";

      try {
        await postPabbly(targetUrl, payload);
        if (notifySuccessEl) {
          notifyForm.style.display = "none";
          notifySuccessEl.classList.add("is-visible");
        }
        showToast("JazakAllahu Khayran! You're on the Dallas-Fort Worth early access list.");
        notifyForm.reset();
      } catch (err) {
        showToast("Could not send right now. Please try again or email hello@localmuslims.com.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnSpan) btnSpan.textContent = originalText;
      }
    });
  }

  function init() {
    bindListingForm();
    bindNotifyForm();
  }

  global.LMForms = {
    CONFIG: CONFIG,
    showToast: showToast,
    buildListingPayload: buildListingPayload,
    buildNotifyPayload: buildNotifyPayload,
    init: init
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
