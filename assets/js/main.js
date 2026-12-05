(function () {
  "use strict";
  const current = document.querySelector('.navigation a[href="index.html"]');
  if (current) current.setAttribute("aria-current", "page");
}());
