const form = document.getElementById("rate-form");
const select = document.getElementById("prof");
const msg = document.getElementById("rate-msg");
const professors = Store.professors();

select.innerHTML = professors
  .map(
    (p) =>
      `<option value="${p.id}">${Store.esc(p.name)} (${Store.esc(p.subject)})</option>`,
  )
  .join("");
const wanted = new URLSearchParams(location.search).get("prof");
if (wanted) select.value = wanted;

if (!professors.length) {
  msg.className = "error";
  msg.innerHTML =
    'Nuk ka profesorë. <a href="index.html" style="text-decoration:underline">Shto një në Ballina</a>.';
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const stars = form.querySelector("input[name=stars]:checked");
  if (!select.value) return;
  if (!stars) {
    msg.className = "error";
    msg.textContent = "Zgjidh numrin e yjeve.";
    return;
  }

  const review = Store.addReview({
    profId: select.value,
    stars: Number(stars.value),
    exam: Number(form.v1.value),
    clarity: Number(form.v2.value),
    workload: Number(form.v3.value),
    comment: form.koment.value.trim(),
    author: form.anon.checked ? "Anonim" : "Studenti",
  });

  sessionStorage.setItem("qop_new", review.id); // për ta theksuar në feed
  msg.className = "success";
  msg.textContent = "Faleminderit! Po të çojmë te feed-i...";
  setTimeout(() => {
    location.href = "index.html";
  }, 900);
});
