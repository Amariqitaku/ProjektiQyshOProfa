const mine = Store.reviews()
  .filter((r) => r.mine)
  .sort((a, b) => b.createdAt - a.createdAt);
document.getElementById("stat-reviews").textContent = mine.length;
document.getElementById("stat-likes").textContent = mine.reduce(
  (s, r) => s + r.likes,
  0,
);

document.getElementById("activity").innerHTML =
  mine
    .map((r) => {
      const p = Store.professor(r.profId);
      return `
    <article class="card">
      <div class="avatar">${Store.esc(p ? p.name.charAt(6) : "?")}</div>
      <div class="card-body">
        <h3>Vlerësimi yt për ${Store.esc(p ? p.name : "profesor")}</h3>
        <p>${Store.esc(r.comment || "Pa koment.")}</p>
        <small>${r.likes} pëlqime · ${Store.timeAgo(r.createdAt)}</small>
      </div>
      <span class="grade ${Store.gradeClass(r.stars)}">${r.stars.toFixed(1)}</span>
    </article>`;
    })
    .join("") ||
  '<p>Ende nuk ke vlerësuar asnjë profesor. <a href="vleresimi.html" style="text-decoration:underline">Vlerëso të parin</a>.</p>';
