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
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = Store.esc;
  const form = $("rate-form");
  const select = $("prof");
  const msg = $("rate-msg");
  const submitBtn = form.querySelector("button[type=submit]");
  const professors = Store.professors();
  const account = Store.user();

  select.innerHTML = professors
    .map((p) => `<option value="${esc(p.id)}">${esc(p.name)}, ${esc(p.subject)} (${esc(p.university)})</option>`)
    .join("");
  const wanted = new URLSearchParams(location.search).get("prof");
  if (wanted && Store.professor(wanted)) select.value = wanted;

  if (!professors.length) {
    msg.className = "form-msg error";
    msg.innerHTML = 'Nuk ka profesorë ende. <a href="index.html#shto">Shto një në Ballina</a>.';
    submitBtn.disabled = true;
    return;
  }

  $("tags").innerHTML = Store.TAGS.map(
    (t) => `<label class="chip"><input type="checkbox" name="tag" value="${esc(t)}" /><span>${esc(t)}</span></label>`,
  ).join("");

  const STAR_TEXT = {
    1: "1 – Shumë keq",
    2: "2 – Keq",
    3: "3 – Në rregull",
    4: "4 – Mirë",
    5: "5 – Shkëlqyeshëm",
  };
  form.addEventListener("change", (e) => {
    if (e.target.name === "stars") $("star-note").textContent = STAR_TEXT[e.target.value];
  });

  [1, 2, 3].forEach((i) => {
    const input = $("v" + i);
    const out = $("o" + i);
    const sync = () => (out.textContent = input.value);
    input.addEventListener("input", sync);
    sync();
  });
  const comment = $("koment");
  const count = $("count");
  const syncCount = () => (count.textContent = `${comment.value.length} / 500`);
  comment.addEventListener("input", syncCount);

  function fill(r) {
    form.querySelectorAll("input[name=stars]").forEach((i) => (i.checked = r ? Number(i.value) === r.stars : false));
    $("star-note").textContent = r ? STAR_TEXT[r.stars] : "";
    [1, 2, 3].forEach((i) => {
      $("v" + i).value = r ? [r.exam, r.clarity, r.workload][i - 1] : 3;
      $("o" + i).textContent = $("v" + i).value;
    });
    form.querySelectorAll("input[name=again]").forEach(
      (i) => (i.checked = !!r && typeof r.again === "boolean" && (i.value === "yes") === r.again),
    );
    form.querySelectorAll("input[name=tag]").forEach((i) => (i.checked = !!r && (r.tags || []).includes(i.value)));
    comment.value = r ? r.comment : "";
    $("anon").checked = r ? r.author === "Anonim" : true;
    syncCount();
  }

  function loadExisting() {
    const mine = Store.myReviewFor(select.value);
    fill(mine);
    const note = $("edit-note");
    note.hidden = !mine;
    if (mine) note.textContent = "E ke vlerësuar këtë profesor. Ruajtja do ta ndryshojë vlerësimin ekzistues.";
    submitBtn.textContent = mine ? "Ruaj ndryshimet" : "Posto vlerësimin";
    msg.textContent = "";
  }
  select.addEventListener("change", loadExisting);
  loadExisting();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const stars = form.querySelector("input[name=stars]:checked");
    msg.className = "form-msg error";
    if (!stars) {
      msg.textContent = "Zgjidh numrin e yjeve.";
      form.querySelector("input[name=stars]").focus();
      return;
    }
    const again = form.querySelector("input[name=again]:checked");
    const anon = $("anon").checked;

    const { review, updated } = Store.saveReview({
      profId: select.value,
      stars: Number(stars.value),
      exam: Number($("v1").value),
      clarity: Number($("v2").value),
      workload: Number($("v3").value),
      again: again ? again.value === "yes" : null,
      tags: [...form.querySelectorAll("input[name=tag]:checked")].map((i) => i.value),
      comment: comment.value.trim(),
      author: anon ? "Anonim" : account ? account.name : "Student",
... (14 lines left)