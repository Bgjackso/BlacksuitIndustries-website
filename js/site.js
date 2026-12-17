(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  function setOpen(open) {
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);
    const label = toggle.querySelector(".sr-only");
    if (label) label.textContent = open ? "Close menu" : "Open menu";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!document.body.classList.contains("nav-open")) return;
      if (toggle.contains(event.target) || nav.contains(event.target)) return;
      setOpen(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 880) setOpen(false);
    });
  }

  const form = document.getElementById("repair-form");
  if (!form) return;

  const result = document.getElementById("form-result");
  const again = document.getElementById("form-again");
  const status = document.getElementById("form-status");
  const submitBtn = form.querySelector("[type='submit']");
  const submitLabel = submitBtn ? submitBtn.textContent : "Send request";
  const inbox = "info@blacksuitindustries.com";
  const subject = "New repair & IT request — Blacksuit Industries";

  function setError(field, message) {
    const error = document.getElementById(field.id + "-error");
    field.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message || "";
    return !message;
  }

  function validate() {
    const nameOk = setError(
      form.name,
      form.name.value.trim() ? "" : "Add your name."
    );
    const email = form.email.value.trim();
    let emailMessage = "";
    if (!email) emailMessage = "Enter an email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailMessage = "That email does not look complete.";
    }
    const emailOk = setError(form.email, emailMessage);

    const phone = form.phone.value.trim();
    const digits = phone.replace(/\D/g, "");
    const phoneOk = setError(
      form.phone,
      phone && digits.length < 7
        ? "That phone number looks incomplete. Add the full number, or leave it blank."
        : ""
    );

    const serviceOk = setError(
      form.service,
      form.service.value ? "" : "Choose the kind of help you need."
    );
    const messageOk = setError(
      form.message,
      form.message.value.trim() ? "" : "Tell us what needs attention."
    );

    return nameOk && emailOk && phoneOk && serviceOk && messageOk;
  }

  function hideStatus() {
    if (!status) return;
    status.hidden = true;
    status.classList.remove("is-error");
    status.replaceChildren();
  }

  function mailtoFallback() {
    const lines = [
      "Name: " + form.name.value.trim(),
      "Email: " + form.email.value.trim(),
      "Phone: " + (form.phone.value.trim() || "(not given)"),
      "What needs help: " + form.service.value,
      "",
      form.message.value.trim()
    ];
    return (
      "mailto:" + inbox +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n").slice(0, 1200))
    );
  }

  function showError() {
    if (!status) return;
    status.classList.add("is-error");
    status.replaceChildren();
    status.append("Something got in the way, and the note did not send. Try again, or email ");
    const link = document.createElement("a");
    link.href = mailtoFallback();
    link.textContent = inbox;
    status.append(link);
    status.append(" and we'll take it from there.");
    status.hidden = false;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (form._honey && form._honey.value) return;
    if (!validate()) {
      const first = form.querySelector("[aria-invalid='true']");
      if (first) first.focus();
      return;
    }
    hideStatus();
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
    }

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      service: form.service.value,
      message: form.message.value.trim(),
      _subject: subject,
      _template: "table",
      _honey: form._honey ? form._honey.value : ""
    };

    fetch("https://formsubmit.co/ajax/" + inbox, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        if (!response.ok) throw new Error("Request failed");
        return response.json();
      })
      .then(function (data) {
        if (data && (data.success === false || data.success === "false")) {
          throw new Error("Rejected");
        }
        form.reset();
        form.hidden = true;
        if (result) {
          result.hidden = false;
          result.focus();
        }
      })
      .catch(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
        }
        showError();
      });
  });

  form.addEventListener("input", function (event) {
    const field = event.target;
    if (field instanceof HTMLElement && field.id && field.getAttribute("aria-invalid") === "true") {
      setError(field, "");
    }
  });

  if (again) {
    again.addEventListener("click", function () {
      if (result) result.hidden = true;
      hideStatus();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = submitLabel;
      }
      form.hidden = false;
      form.name.focus();
    });
  }
})();
