const currentPage = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav-links a").forEach((link) => {
  if (link.getAttribute("href") === currentPage) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
});
document.querySelectorAll(".toggle-pw").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    const hidden = input.type === "password";
    input.type = hidden ? "text" : "password";
    btn.textContent = hidden ? "Fshih" : "Shfaq";
  });
});

const slider = document.querySelector(".slider");
if (slider) {
  const track = slider.querySelector(".slides");
  const total = slider.querySelectorAll(".slide").length;
  const dotsBox = slider.querySelector(".dots");
  let index = 0;

  for (let i = 0; i < total; i++) {
    const dot = document.createElement("button");
    dot.className = "dot";
    dot.setAttribute("aria-label", `Slide ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsBox.appendChild(dot);
  }

  function goTo(i) {
    index = (i + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;
    dotsBox
      .querySelectorAll(".dot")
      .forEach((d, n) => d.classList.toggle("active", n === index));
  }

  slider
    .querySelector(".prev")
    .addEventListener("click", () => goTo(index - 1));
  slider
    .querySelector(".next")
    .addEventListener("click", () => goTo(index + 1));
  setInterval(() => goTo(index + 1), 5000);
  goTo(0);
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document
      .querySelectorAll(".tab")
      .forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll("[data-panel]").forEach((p) => {
      p.hidden = p.dataset.panel !== tab.dataset.tab;
    });
  });
});

const authForm = document.querySelector("form[data-auth]");
if (authForm) {
  authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = authForm.querySelector(".form-msg");
    const email = authForm.querySelector("[type=email]").value.trim();
    const pass = authForm.querySelector("[type=password]").value;
    msg.className = "form-msg error";

    if (!email.includes("@")) {
      msg.textContent = "Shkruaj një email të vlefshëm.";
      return;
    }
    if (pass.length < 6) {
      msg.textContent = "Fjalëkalimi duhet të ketë të paktën 6 karaktere.";
      return;
    }

    const confirm = authForm.querySelector("#confirm");
    if (confirm && confirm.value !== pass) {
      msg.textContent = "Fjalëkalimet nuk përputhen.";
      return;
    }

    const terms = authForm.querySelector("#terms");
    if (terms && !terms.checked) {
      msg.textContent = "Duhet të pranosh kushtet.";
      return;
    }

    msg.className = "form-msg success";
    msg.textContent =
      authForm.dataset.auth === "login"
        ? "U kyçe me sukses!"
        : "Llogaria u krijua me sukses!";
  });
}
