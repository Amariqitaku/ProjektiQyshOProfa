(() => {
  const $ = (id) => document.getElementById(id);
  const account = Store.user();

  if (account) {
    $("p-name").textContent = account.name;
    $("avatar").textContent = Store.initial(account.name);
    $("p-sub").textContent =
      `${account.university}, viti ${account.year === "4" ? "4+" : account.year}`;
  } else {
    $("avatar").textContent = "S";
    $("p-sub").innerHTML =
      'Nuk je kyçur. <a class="link" href="kycu.html">Kyçu</a> ose <a class="link" href="regjistrohu.html">regjistrohu</a> për ta ruajtur profilin.';
  }

  function render() {
    const mine = Store.reviews()
      .filter((r) => r.mine)
      .sort((a, b) => b.createdAt - a.createdAt);

    $("stat-reviews").textContent = mine.length;
    $("stat-profs").textContent = new Set(mine.map((r) => r.profId)).size;
    $("stat-likes").textContent = mine.reduce((sum, r) => sum + r.likes, 0);

    $("activity").innerHTML =
      mine.map((r) => UI.entry(r, { owner: true })).join("") ||
      '<p class="empty">Ende nuk ke vlerësuar asnjë profesor. <a href="vleresimi.html">Vlerëso të parin</a>.</p>';
  }

  document.addEventListener("click", (e) => {
    const del = e.target.closest("[data-delete]");
    if (!del) return;
    if (!del.dataset.armed) {
      del.dataset.armed = "1";
      del.textContent = "Konfirmo fshirjen";
      setTimeout(() => {
        if (del.isConnected) {
          delete del.dataset.armed;
          del.textContent = "Fshij";
        }
      }, 4000);
      return;
    }
    Store.deleteReview(del.dataset.delete);
    render();
    UI.toast("Vlerësimi u fshi");
  });

  render();
})();
