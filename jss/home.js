const feedFor = document.getElementById("feed-for-you");
const feedTrending = document.getElementById("feed-trending");
const profList = document.getElementById("prof-list");
const addForm = document.getElementById("add-prof-form");
const newReviewId = sessionStorage.getItem("qop_new");
function reviewCard(r) {
  const prof = Store.professor(r.profId);
  if (!prof) return "";
  const isNew = r.id === newReviewId;
  return `
    <article class="card ${isNew ? "featured" : ""}">
      <div class="avatar">${Store.esc(prof.name.charAt(6) || prof.name.charAt(0))}</div>
      <div class="card-body">
        <h3>${Store.esc(prof.name)} ${isNew ? '<span class="badge">I ri</span>' : ""}</h3>
        <p>${Store.esc(r.comment || "Pa koment.")}</p>
        <div class="meta">
          <button class="like-btn ${Store.isLiked(r.id) ? "liked" : ""}" data-like="${r.id}" aria-label="Pëlqe">👍 ${r.likes}</button>
          <span>${Store.esc(r.author)}</span>
          <span>${Store.timeAgo(r.createdAt)}</span>
        </div>
      </div>
      <span class="grade ${Store.gradeClass(r.stars)}">${r.stars.toFixed(1)}</span>
    </article>`;
}

function renderFeeds() {
  const reviews = Store.reviews();
  const latest = [...reviews].sort((a, b) => b.createdAt - a.createdAt);
  const trending = [...reviews].sort((a, b) => b.likes - a.likes);
  const empty =
    "<p>Ende nuk ka vlerësime. Bëhu i pari që vlerëson një profesor!</p>";
  feedFor.innerHTML = latest.map(reviewCard).join("") || empty;
  feedTrending.innerHTML = trending.map(reviewCard).join("") || empty;
}

function renderProfessors() {
  const list = Store.professors();
  profList.innerHTML =
    list
      .map((p) => {
        const avg = Store.average(p.id);
        return `
      <article class="card">
        <div class="card-body">
          <h3>${Store.esc(p.name)}</h3>
          <p>${Store.esc(p.subject)} · ${Store.esc(p.faculty)}</p>
          <a class="btn btn-small" href="vleresimi.html?prof=${p.id}">Vlerëso</a>
        </div>
        <span class="grade ${avg ? Store.gradeClass(avg) : ""}">${avg ? avg.toFixed(1) : "–"}</span>
      </article>`;
      })
      .join("") || "<p>Nuk ka profesorë ende.</p>";
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-like]");
  if (!btn) return;
  Store.toggleLike(btn.dataset.like);
  renderFeeds();
});

addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = document.getElementById("add-msg");
  const name = addForm.name.value.trim();
  const faculty = addForm.faculty.value;
  const subject = addForm.subject.value.trim();
  msg.className = "form-msg error";

  if (name.length < 3) {
    msg.textContent = "Shkruaj emrin e profesorit (min. 3 shkronja).";
    return;
  }
  if (!faculty) {
    msg.textContent = "Zgjidh fakultetin.";
    return;
  }
  if (!subject) {
    msg.textContent = "Shkruaj lëndën.";
    return;
  }

  const prof = Store.addProfessor({ name, faculty, subject });
  if (!prof) {
    msg.textContent = "Ky profesor ekziston tashmë.";
    return;
  }

  addForm.reset();
  msg.className = "form-msg success";
  msg.innerHTML = `U shtua ${Store.esc(prof.name)}! <a href="vleresimi.html?prof=${prof.id}" style="text-decoration:underline">Vlerëso tani</a>`;
  renderProfessors();
});

renderFeeds();
renderProfessors();
sessionStorage.removeItem("qop_new");
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = Store.esc;
  const account = Store.user();

  let newId = null;
  try {
    newId = sessionStorage.getItem("qop_new");
    sessionStorage.removeItem("qop_new");
  } catch {}

  $("scale-bad").innerHTML = `${UI.mark(1.8, "a", "sm")} nën 2.5: e vështirë`;
  $("scale-mid").innerHTML = `${UI.mark(3.2, "b", "sm")} 2.5 deri 3.9: e pranueshme`;
  $("scale-good").innerHTML = `${UI.mark(4.5, "c", "sm")} 4.0 e lart: e rekomanduar`;

=  function ranked() {
    return Store.professors()
      .map((p) => ({ p, s: Store.stats(p.id) }))
      .filter((x) => x.s.count > 0)
      .sort((a, b) => b.s.avg - a.s.avg || b.s.count - a.s.count);
  }

  function renderSpotlight() {
    const top = ranked()[0];
    const box = $("spotlight");
    if (!top) {
      box.innerHTML = `<div class="sheet"><p class="quote">Ende nuk ka vlerësime. Bëhu i pari.</p></div>`;
      return;
    }
    const best = Store.reviewsFor(top.p.id)
      .filter((r) => r.comment)
      .sort((a, b) => b.likes - a.likes)[0];
    box.innerHTML = `
      <div class="sheet">
        <p class="kicker">Më i vlerësuari tani</p>
        <h2><a href="profa.html?id=${esc(top.p.id)}">${esc(top.p.name)}</a></h2>
        <p class="sub" style="margin:0;line-height:32px">${esc(top.p.subject)}, ${esc(top.p.university)}</p>
        <span class="sheet-grade">${UI.mark(top.s.avg, top.p.id, "lg")}</span>
        ${best ? `<p class="quote">${esc(best.comment)}</p><p class="quote-meta">${esc(best.author)}, ${Store.timeAgo(best.createdAt)}</p>` : ""}
        <a class="link sheet-link" href="profa.html?id=${esc(top.p.id)}">Shiko të gjitha vlerësimet</a>
      </div>`;
  }

  function renderFeeds() {
    const all = Store.reviews();
    const latest = [...all].sort((a, b) => b.createdAt - a.createdAt);
    const trending = [...all].sort((a, b) => b.likes - a.likes);

    let forYou = latest;
    const note = $("feed-note");
    if (account && account.university) {
      const mine = (r) => (Store.professor(r.profId) || {}).university === account.university;
      forYou = [...latest.filter(mine), ...latest.filter((r) => !mine(r))];
      note.hidden = false;
      note.textContent = `Fillimisht ato nga ${account.university}, universiteti yt.`;
    }

    const empty = `<p class="empty">Ende nuk ka vlerësime. <a href="vleresimi.html">Vlerëso të parin profesor</a>.</p>`;
    const draw = (list) =>
      list.slice(0, 10).map((r) => UI.entry(r, { isNew: r.id === newId })).join("") || empty;
    $("feed-fyp").innerHTML = draw(forYou);
    $("feed-trending").innerHTML = draw(trending);
  }

  function renderProfessors() {
    const rows = ranked()
      .slice(0, 6)
      .map(
        ({ p, s }) => `
        <article class="prof-row">
          <div class="info">
            <h3><a href="profa.html?id=${esc(p.id)}">${esc(p.name)}</a></h3>
            <p class="sub">${esc(p.subject)}, ${esc(p.university)}</p>
          </div>
          ${UI.mark(s.avg, p.id, "sm")}
        </article>`,
      )
      .join("");
    $("profa-list").innerHTML =
      rows || `<p class="empty">Ende asnjë profesor i vlerësuar.</p>`;
  }

  const details = $("shto");
  const form = $("shto-profesor-form");
  const msg = $("add-msg");

  function openAddBox() {
    if (location.hash === "#shto") {
      details.open = true;
      form.elements['name'].focus({ preventScroll: true });
    }
  }
  window.addEventListener("hashchange", openAddBox);
  openAddBox();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const name = f['name'].value.trim();
    const subject = f['lenda'].value.trim();
... (29 lines left)