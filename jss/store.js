const Store = (() => {
  const P = "qop_professors",
    R = "qop_reviews",
    L = "qop_liked";
  const hour = 3600 * 1000;

  const read = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
      return fallback;
    }
  };
  const write = (key, value) =>
    localStorage.setItem(key, JSON.stringify(value));

  if (!localStorage.getItem(P)) {
    const t = Date.now();
    write(P, [
      { id: "p1", name: "Prof. Filani", faculty: "FIEK", subject: "Programim" },
      { id: "p2", name: "Prof. Berisha", faculty: "FIEK", subject: "Databaza" },
      {
        id: "p3",
        name: "Prof. Krasniqi",
        faculty: "Ekonomi",
        subject: "Matematikë",
      },
    ]);
    write(R, [
      {
        id: "r1",
        profId: "p1",
        stars: 5,
        exam: 3,
        clarity: 5,
        workload: 3,
        comment: "Profa shumë i mirë, shumë i kuptueshëm. TOP!",
        author: "Anonim",
        likes: 25,
        mine: false,
        createdAt: t - 5 * hour,
      },
      {
        id: "r2",
        profId: "p2",
        stars: 3,
        exam: 4,
        clarity: 3,
        workload: 4,
        comment: "Shumë materie, por i drejtë në provim.",
        author: "Anonim",
        likes: 12,
        mine: false,
        createdAt: t - 9 * hour,
      },
      {
        id: "r3",
        profId: "p3",
        stars: 2,
        exam: 5,
        clarity: 2,
        workload: 4,
        comment: "Provimi shumë i vështirë.",
        author: "Anonim",
        likes: 7,
        mine: false,
        createdAt: t - 30 * hour,
      },
    ]);
  }

  const uid = (prefix) =>
    prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  return {
    esc: (s) =>
      String(s).replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c],
      ),

    professors: () => read(P, []),
    reviews: () => read(R, []),
    professor: (id) => read(P, []).find((p) => p.id === id),

    addProfessor({ name, faculty, subject }) {
      const list = read(P, []);
      if (list.some((p) => p.name.toLowerCase() === name.toLowerCase()))
        return null;
      const prof = { id: uid("p"), name, faculty, subject };
      list.push(prof);
      write(P, list);
      return prof;
    },

    addReview(data) {
      const list = read(R, []);
      const review = {
        id: uid("r"),
        likes: 0,
        mine: true,
        createdAt: Date.now(),
        ...data,
      };
      list.push(review);
      write(R, list);
      return review;
    },

    average(profId) {
      const rs = read(R, []).filter((r) => r.profId === profId);
      return rs.length
        ? rs.reduce((sum, r) => sum + r.stars, 0) / rs.length
        : null;
    },
    difficulty(profId) {
      const rs = read(R, []).filter((r) => r.profId === profId);
      if (!rs.length) return "";
      const avg = rs.reduce((sum, r) => sum + r.exam, 0) / rs.length;
      return avg < 2.5 ? "E lehtë" : avg <= 3.5 ? "Mesatare" : "E vështirë";
    },

    isLiked: (id) => read(L, []).includes(id),
    toggleLike(id) {
      const liked = read(L, []);
      const reviews = read(R, []);
      const review = reviews.find((r) => r.id === id);
      if (!review) return;
      const i = liked.indexOf(id);
      if (i >= 0) {
        liked.splice(i, 1);
        review.likes--;
      } else {
        liked.push(id);
        review.likes++;
      }
      write(L, liked);
      write(R, reviews);
    },

    gradeClass: (g) => (g >= 4 ? "g-green" : g >= 2.5 ? "g-yellow" : "g-red"),

    timeAgo(ts) {
      const m = Math.floor((Date.now() - ts) / 60000);
      if (m < 1) return "tani";
      if (m < 60) return `${m} min më parë`;
      const h = Math.floor(m / 60);
      if (h < 24) return `${h} orë më parë`;
      return `${Math.floor(h / 24)} ditë më parë`;
    },
  };
})();
