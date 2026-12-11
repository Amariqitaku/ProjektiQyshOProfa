const list = document.getElementById("results");
const fields = ["q", "faculty", "difficulty"].map((id) =>
  document.getElementById(id),
);

function render() {
  const [q, faculty, difficulty] = fields.map((f) =>
    f.value.trim().toLowerCase(),
  );
  const found = Store.professors().filter(
    (p) =>
      (p.name + p.subject).toLowerCase().includes(q) &&
      (!faculty || p.faculty.toLowerCase() === faculty) &&
      (!difficulty || Store.difficulty(p.id).toLowerCase() === difficulty),
  );

  list.innerHTML = found.length
    ? found
        .map((p) => {
          const avg = Store.average(p.id);
          return `
        <article class="card">
          <div class="avatar">${Store.esc(p.name.charAt(6) || p.name.charAt(0))}</div>
          <div class="card-body">
            <h3>${Store.esc(p.name)}</h3>
            <p>${Store.esc(p.subject)} · ${Store.esc(p.faculty)} · ${Store.difficulty(p.id) || "Pa vlerësime"}</p>
            <a class="btn btn-small" href="vleresimi.html?prof=${p.id}">Vlerëso</a>
          </div>
          <span class="grade ${avg ? Store.gradeClass(avg) : ""}">${avg ? avg.toFixed(1) : "–"}</span>
        </article>`;
        })
        .join("")
    : "<p>Nuk u gjet asnjë profesor. Provo filtra të tjerë ose shtoje në Ballina.</p>";
}

fields.forEach((f) => f.addEventListener("input", render));
render();
