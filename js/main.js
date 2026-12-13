const UI = (() => {
  const esc = Store.esc;

  const LOOPS = [
    "M32 5C16 4 5 17 6 31c1 16 14 25 28 23 14-2 22-14 20-28C52 13 42 6 27 8",
    "M27 5C12 8 4 22 8 37c4 13 18 20 31 15 14-5 19-20 13-32C47 10 36 4 21 10",
    "M33 4C17 3 6 16 6 30c0 16 13 27 27 25 14-2 23-14 21-27-2-12-10-19-25-21",
  ];
  const seedOf = (s) => [...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0);

  function mark(grade, seed = "x", size = "") {
    const has = typeof grade === "number" && !Number.isNaN(grade);
    const tone = has ? Store.gradeClass(grade) : "g-none";
    const loop = LOOPS[seedOf(seed) % LOOPS.length];
    return `<span class="mark ${tone} ${size}">
      <svg viewBox="0 0 60 60" aria-hidden="true"><path d="${loop}" pathLength="100"/></svg>
      <b><span class="sr">Nota </span>${has ? grade.toFixed(1) : "–"}</b>
    </span>`;
  }

  function tagList(tags) {
    return tags && tags.length
      ? `<ul class="tag-list">${tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
      : "";
  }

  function entry(r, { showProf = true, isNew = false, owner = false } = {}) {
    const prof = Store.professor(r.profId);
    if (!prof) return "";
    const liked = Store.isLiked(r.id);
    return `
    <article class="entry ${isNew ? "is-new" : ""}" id="r-${esc(r.id)}">
      <div class="entry-main">
        ${
          showProf
            ? `<h3><a href="profa.html?id=${esc(prof.id)}">${esc(prof.name)}</a></h3>
               <p class="sub">${esc(prof.subject)}, ${esc(prof.university)}</p>`
            : ""
        }
        <p class="comment">${esc(r.comment || "Pa koment.")}</p>
        ${tagList(r.tags)}
        <div class="entry-meta">
          <button type="button" class="helpful ${liked ? "liked" : ""}" data-like="${esc(r.id)}" aria-pressed="${liked}">
            Më ndihmoi <span class="count">${r.likes}</span>
          </button>
          <span>${esc(r.author)}</span>
          <span>${Store.timeAgo(r.createdAt)}${r.editedAt ? ", e ndryshuar" : ""}</span>
          ${isNew ? '<mark class="new">i ri</mark>' : ""}
          ${
            owner
              ? `<a class="link" href="vleresimi.html?prof=${esc(prof.id)}">Ndrysho</a>
                 <button type="button" class="link-btn danger" data-delete="${esc(r.id)}">Fshij</button>`
              : ""
          }
        </div>
      </div>
      ${mark(r.stars, r.id)}
    </article>`;
  }

  function toast(text) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  return { mark, entry, tagList, toast, plural };
})();

(() => {
  const icons = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  };
  const NAV = [
    { href: "index.html", label: "Ballina", icon: "home" },
    { href: "search.html", label: "Kërko", icon: "search" },
    { href: "vleresimi.html", label: "Vlerëso", icon: "star" },
    { href: "profili.html", label: "Profili", icon: "user" },
  ];
  const svg = (name) =>
    `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;

  const file = (
    location.pathname.split("/").pop() || "index.html"
  ).toLowerCase();
  const GROUP = { "profa.html": "search.html", "krahaso.html": "search.html" };
  const here = GROUP[file] || file;
  const cur = (href) => (href === here ? ' aria-current="page"' : "");

  const account = Store.user();
  const authHtml = account
    ? `<a class="who" href="profili.html" title="Profili im">${Store.esc(account.name)}</a>
       <button type="button" class="link-btn" data-logout>Dil</button>`
    : `<a class="link" href="kycu.html"${cur("kycu.html")}>Kyçu</a>
       <a class="btn btn-small" href="regjistrohu.html"${cur("regjistrohu.html")}>Regjistrohu</a>`;

  const header = document.getElementById("site-header");
  if (header) {
    header.innerHTML = `
      <div class="bar">
        <a class="logo" href="index.html" aria-label="Qysh o Profa? – ballina">
          <img src="logoqyshoprofa-small.png" width="240" height="206" alt="Qysh o Profa?" />
        </a>
        <nav class="main-nav" aria-label="Navigimi kryesor">
          <ul class="nav-links">
            ${NAV.map((n) => `<li><a href="${n.href}"${cur(n.href)}>${n.label}</a></li>`).join("")}
          </ul>
        </nav>
        <div class="auth">${authHtml}</div>
      </div>`;
  }

  const tabbar = document.createElement("nav");
  tabbar.className = "tabbar";
  tabbar.setAttribute("aria-label", "Navigimi i shpejtë");
  tabbar.innerHTML = NAV.map(
    (n) =>
      `<a href="${n.href}"${cur(n.href)}>${svg(n.icon)}<span>${n.label}</span></a>`,
  ).join("");
  document.body.appendChild(tabbar);

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.innerHTML = `<p>&copy; 2026 Qysh o Profa? &ndash; Vlerësoni profesorët. Ndani përvojat. Mbijetoni së bashku!</p>`;
  }

  const skip = document.createElement("a");
  skip.className = "skip";
  skip.href = "#main";
  skip.textContent = "Kalo te përmbajtja";
  document.body.prepend(skip);

  document.querySelectorAll("select[data-options]").forEach((sel) => {
    const list =
      sel.dataset.options === "universities"
        ? Store.UNIVERSITIES
        : Store.PROGRAMS;
    const first = sel.dataset.placeholder
      ? `<option value="">${Store.esc(sel.dataset.placeholder)}</option>`
      : "";
    sel.innerHTML =
      first + list.map((x) => `<option>${Store.esc(x)}</option>`).join("");
  });

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-logout]")) {
      Store.logout();
      location.href = "index.html";
    }
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-like]");
    if (!btn) return;
    const on = Store.toggleLike(btn.dataset.like);
    const review = Store.reviews().find((r) => r.id === btn.dataset.like);
    btn.classList.toggle("liked", on);
    btn.setAttribute("aria-pressed", on);
    if (review) btn.querySelector(".count").textContent = review.likes;
  });

  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next =
          tabs[
            (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length
          ];
        select(next);
        next.focus();
      });
    });
  });

  document.querySelectorAll(".toggle-pw").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.target);
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      btn.textContent = hidden ? "Fshih" : "Shfaq";
      btn.setAttribute("aria-pressed", hidden);
    });
  });

  const form = document.querySelector("form[data-auth]");
  if (form) {
    const msg = form.querySelector(".form-msg");
    const fail = (text, field) => {
      msg.className = "form-msg error";
      msg.textContent = text;
      if (field) field.focus();
    };
    const val = (id) => (form.querySelector("#" + id) || {}).value || "";

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const isRegister = form.dataset.auth === "register";
      const email = val("email").trim();
      const pass = val("password");

      if (isRegister && val("emri").trim().length < 2)
        return fail(
          "Shkruaj emrin ose nofkën tënde.",
          form.querySelector("#emri"),
        );
      if (!/^\S+@\S+\.\S+$/.test(email))
        return fail(
          "Shkruaj një email të vlefshëm.",
          form.querySelector("#email"),
        );
      if (pass.length < 6)
        return fail(
          "Fjalëkalimi duhet të ketë të paktën 6 karaktere.",
          form.querySelector("#password"),
        );

      if (isRegister) {
        if (val("confirm") !== pass)
          return fail(
            "Fjalëkalimet nuk përputhen.",
            form.querySelector("#confirm"),
          );
        if (!val("uni"))
          return fail("Zgjidh universitetin.", form.querySelector("#uni"));
        if (!form.querySelector("#terms").checked)
          return fail(
            "Duhet të pranosh kushtet e përdorimit.",
            form.querySelector("#terms"),
          );

        const year =
          (form.querySelector("input[name=viti]:checked") || {}).value || "1";
        const res = Store.register({
          name: val("emri"),
          email,
          university: val("uni"),
          year,
        });
        if (!res.ok)
          return fail(
            "Ky email është regjistruar tashmë. Provo të kyçesh.",
            form.querySelector("#email"),
          );
        msg.className = "form-msg success";
        msg.textContent = "Llogaria u krijua. Po të çojmë te profili...";
        setTimeout(() => (location.href = "profili.html"), 700);
      } else {
        const account = Store.login(email);
        if (!account)
          return fail(
            "Nuk ka llogari me këtë email në këtë shfletues. Regjistrohu së pari.",
            form.querySelector("#email"),
          );
        msg.className = "form-msg success";
        msg.textContent = `Mirë se u ktheve, ${account.name}!`;
        setTimeout(() => (location.href = "index.html"), 600);
      }
    });
  }
})();
