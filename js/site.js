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
  const revise = document.getElementById("form-revise");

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

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validate()) {
      const first = form.querySelector("[aria-invalid='true']");
      if (first) first.focus();
      return;
    }
    form.hidden = true;
    if (result) {
      result.hidden = false;
      result.focus();
    }
  });

  form.addEventListener("input", function (event) {
    const field = event.target;
    if (field instanceof HTMLElement && field.id && field.getAttribute("aria-invalid") === "true") {
      setError(field, "");
    }
  });

  if (revise) {
    revise.addEventListener("click", function () {
      if (result) result.hidden = true;
      form.hidden = false;
      form.name.focus();
    });
  }
})();
