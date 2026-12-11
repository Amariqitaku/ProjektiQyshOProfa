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
