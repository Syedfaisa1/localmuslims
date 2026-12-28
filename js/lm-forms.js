(function (global) {
  "use strict";

  // Webhooks intentionally disabled until the product owner confirms where
  // submissions should be stored and who can access them.
  // While empty, both forms direct visitors to hello@localmuslims.com.
  var CONFIG = {
    LISTING_WEBHOOK_URL: "",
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
    }, 5500);
  }

  function buildMailtoHref(subject, lines) {
    var body = lines.filter(Boolean).join("\n");
    return (
      "mailto:hello@localmuslims.com?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body)
    );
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

  async function postWebhook(url, payload) {
    if (!url) return false;
    var res = await fetch(url, {
      method: "POST",
      body: payload
    });
    if (!res.ok) {
      throw new Error("Webhook returned status " + res.status);
    }
    return true;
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

      if (!CONFIG.LISTING_WEBHOOK_URL) {
        var fd = new FormData(listingForm);
        var mailtoUrl = buildMailtoHref("Local Muslims Listing Submission", [
          "Contact Name: " + String(fd.get("contact_name") || "").trim(),
          "Email: " + String(fd.get("email") || "").trim(),
          "Masjid / Business: " + String(fd.get("org_name") || "").trim(),
          "Category: " + String(fd.get("category") || "").trim(),
          "City: " + String(fd.get("city") || "").trim(),
          "Details: " + String(fd.get("details") || "").trim()
        ]);
        showToast("Online form is paused for privacy. Opening email to hello@localmuslims.com.");
        global.location.href = mailtoUrl;
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (btnTitle) btnTitle.textContent = "Submitting...";

      try {
        await postWebhook(CONFIG.LISTING_WEBHOOK_URL, payload);
        showToast("JazakAllahu Khayran! Listing info received.");
        listingForm.reset();
      } catch (err) {
        showToast("Could not send right now. Please email hello@localmuslims.com.");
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

      if (!targetUrl) {
        var fd = new FormData(notifyForm);
        var interests = fd.getAll("interest").map(function (v) { return String(v).trim(); }).filter(Boolean);
        var mailtoUrl = buildMailtoHref("Local Muslims Launch Update Request", [
          "Name: " + String(fd.get("name") || "").trim(),
          "Email: " + String(fd.get("email") || "").trim(),
          "Area: " + String(fd.get("city") || "").trim(),
          interests.length ? ("Interests: " + interests.join(", ")) : "",
          fd.get("message") ? ("Note: " + String(fd.get("message") || "").trim()) : ""
        ]);
        showToast("Email collection is paused. Please email hello@localmuslims.com instead.");
        global.location.href = mailtoUrl;
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (btnSpan) btnSpan.textContent = "Submitting...";

      try {
        await postWebhook(targetUrl, payload);
        if (notifySuccessEl) {
          notifyForm.style.display = "none";
          notifySuccessEl.classList.add("is-visible");
        }
        showToast("JazakAllahu Khayran! Launch request received.");
        notifyForm.reset();
      } catch (err) {
        showToast("Could not send right now. Please email hello@localmuslims.com.");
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
