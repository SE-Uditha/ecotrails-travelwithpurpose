(function () {
  "use strict";
  const form = document.querySelector("#login-form, #register-form");
  if (!form) return;
  const registration = form.id === "register-form";
  const alias = form.elements.alias;
  const password = form.elements.password;
  const error = document.getElementById("form-error");
  const params = new URLSearchParams(location.search);
  const role = params.get("role");
  if (role === "traveller" || role === "provider") form.querySelector('[name="role"][value="' + role + '"]').checked = true;

  function selectedRole() { return form.elements.role.value; }
  function demoPassword() { return selectedRole() === "provider" ? "provider2026" : "traveller2026"; }
  function updateRole() {
    document.querySelectorAll("[data-role-link]").forEach(function (link) {
      link.href = link.dataset.roleLink + "?role=" + selectedRole() + (params.get("return") ? "&return=" + encodeURIComponent(params.get("return")) : "");
    });
    const hint = document.getElementById("role-password");
    if (hint) hint.textContent = demoPassword();
  }
  form.querySelectorAll('[name="role"]').forEach(function (input) { input.addEventListener("change", updateRole); });
  updateRole();

  document.querySelectorAll("[data-password-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      const input = document.getElementById(button.dataset.passwordToggle);
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      button.setAttribute("aria-pressed", String(visible));
      button.setAttribute("aria-label", visible ? "Hide password" : "Show password");
      button.querySelector("i").className = visible ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
    });
  });

  function fieldError(input, message) {
    document.getElementById(input.id + "-error").textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }
  [alias, password].forEach(function (input) {
    if (input) input.addEventListener("input", function () { fieldError(input, ""); error.textContent = ""; });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    error.textContent = "";
    const value = alias.value.trim().toLowerCase();
    const aliasError = /^[a-z0-9_-]{3,20}$/.test(value) ? "" : "Use a fictional alias of 3–20 letters, numbers, underscores or hyphens.";
    fieldError(alias, aliasError);
    if (aliasError) { alias.focus(); return; }
    if (password && !password.value) {
      fieldError(password, "Enter the shared demonstration password.");
      password.focus();
      return;
    }
    try {
      const users = ETCP.readUsers();
      const existing = ETCP.demoUsers.concat(users).find(function (user) { return user.alias === value; });
      if (registration) {
        if (existing) {
          fieldError(alias, "This alias is already in use. Choose another or sign in.");
          alias.focus();
          return;
        }
        users.push({ alias: value, role: selectedRole() });
        localStorage.setItem(ETCP.usersKey, JSON.stringify(users));
      } else if (!existing || existing.role !== selectedRole() || password.value !== demoPassword()) {
        error.textContent = "Alias, account type or demonstration password is incorrect.";
        return;
      }
      localStorage.setItem(ETCP.sessionKey, JSON.stringify({ alias: value, role: selectedRole() }));
      const returnTo = params.get("return");
      const allowedReturn = returnTo && /^(booking\.html\?id=[a-z0-9-]+|checkout\.html|eco-passes\.html|experience\.html\?id=[a-z0-9-]+|voyager\.html(?:\?add=[a-z0-9-]+)?)$/.test(returnTo);
      location.href = selectedRole() === "traveller" && allowedReturn ? returnTo : (selectedRole() === "provider" ? "provider-dashboard.html" : "traveller-dashboard.html");
    } catch (exception) {
      error.textContent = "Unable to access browser storage. Check your browser settings and try again.";
    }
  });

  const forgot = document.getElementById("forgot-password");
  if (forgot) forgot.addEventListener("click", function () {
    ETCP.modal({ title: "Demonstration password", message: "No reset email is sent. The shared " + selectedRole() + " password is " + demoPassword() + ". Use your demo alias to sign in.", cancelLabel: "Close", confirmLabel: "Got it" });
  });
}());
