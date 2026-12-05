(function () {
  "use strict";
  const form = document.querySelector("#login-form, #register-form");
  if (!form) return;
  const isRegistration = form.id === "register-form";
  const errorSummary = document.querySelector("#form-error");

  document.querySelectorAll("[data-password-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      const input = document.getElementById(button.dataset.passwordToggle);
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      button.setAttribute("aria-pressed", String(visible));
      button.setAttribute("aria-label", (visible ? "Hide " : "Show ") + (input.id === "confirm-password" ? "confirm password" : "password"));
      button.querySelector("i").className = visible ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
    });
  });

  function setError(input, message) {
    const target = document.getElementById(input.id + "-error");
    target.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validate() {
    let firstInvalid = null;
    const name = form.elements.name;
    const email = form.elements.email;
    const password = form.elements.password;
    const confirm = document.getElementById("confirm-password");
    const errors = [];
    if (isRegistration) errors.push([name, name.value.trim() ? "" : "Please enter your name."]);
    errors.push([email, !email.value.trim() ? "Please enter your email address." : (email.validity.typeMismatch ? "Please enter a valid email address." : "")]);
    errors.push([password, !password.value ? "Please enter your password." : (isRegistration && password.value.length < 8 ? "Use at least 8 characters." : "")]);
    if (confirm) errors.push([confirm, !confirm.value ? "Please confirm your password." : (confirm.value !== password.value ? "Passwords do not match." : "")]);
    errors.forEach(function (entry) {
      setError(entry[0], entry[1]);
      if (entry[1] && !firstInvalid) firstInvalid = entry[0];
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  form.querySelectorAll("input:not([type=radio])").forEach(function (input) {
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") setError(input, "");
      errorSummary.textContent = "";
    });
  });

  function bytesToHex(bytes) {
    return Array.from(new Uint8Array(bytes), function (byte) { return byte.toString(16).padStart(2, "0"); }).join("");
  }

  async function passwordHash(password, salt) {
    if (!window.crypto || !window.crypto.subtle) throw new Error("Secure browser cryptography is unavailable. Open the prototype using Live Server on localhost.");
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: encoder.encode(salt), iterations: 100000, hash: "SHA-256" }, key, 256);
    return bytesToHex(bits);
  }

  function setLoading(loading) {
    const button = form.querySelector('[type="submit"]');
    button.disabled = loading;
    button.setAttribute("aria-busy", String(loading));
    button.querySelector(".button-label").textContent = loading ? (isRegistration ? "Creating account..." : "Signing in...") : (isRegistration ? "Create account" : "Sign in");
    button.querySelector("i").className = loading ? "fa-solid fa-circle-notch fa-spin" : "fa-solid fa-arrow-right";
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    errorSummary.textContent = "";
    if (!validate()) return;
    setLoading(true);
    try {
      const email = form.elements.email.value.trim().toLowerCase();
      const password = form.elements.password.value;
      const users = ETCP.readUsers();
      const existing = users.find(function (user) { return user.email === email; });
      if (isRegistration) {
        if (existing) {
          setError(form.elements.email, "An account with this email already exists. Please sign in.");
          form.elements.email.focus();
          return;
        }
        if (!window.crypto || !window.crypto.subtle) throw new Error("Secure browser cryptography is unavailable. Open the prototype using Live Server on localhost.");
        const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
        const hash = await passwordHash(password, salt);
        users.push({ name: form.elements.name.value.trim(), email: email, role: form.elements.role.value, salt: salt, passwordHash: hash });
        localStorage.setItem(ETCP.usersKey, JSON.stringify(users));
        localStorage.setItem(ETCP.sessionKey, email);
        sessionStorage.setItem("etcp.v1.notice", "Your account is ready. Welcome to ETCP!");
      } else {
        if (!existing || await passwordHash(password, existing.salt) !== existing.passwordHash) {
          errorSummary.textContent = "Email or password is incorrect. Please try again.";
          return;
        }
        localStorage.setItem(ETCP.sessionKey, email);
        sessionStorage.setItem("etcp.v1.notice", "Welcome back, " + existing.name.split(/\s+/)[0] + "!");
      }
      window.location.href = "index.html";
    } catch (error) {
      errorSummary.textContent = error.message && error.message.indexOf("cryptography") !== -1 ? error.message : "Something went wrong accessing browser storage. Please check your settings and try again.";
    } finally {
      setLoading(false);
    }
  });
}());
