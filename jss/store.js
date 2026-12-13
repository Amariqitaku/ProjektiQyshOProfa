const Store = (() => {
  const K = {
    P: "qop2_professors",
    R: "qop2_reviews",
    L: "qop2_liked",
    A: "qop2_accounts",
    U: "qop2_user",
  };
  const hour = 3600 * 1000;
  const day = 24 * hour;

  const UNIVERSITIES = ["UBT", "UP", "AAB", "Universum", "Heimerer"];
  const PROGRAMS = [
    "Shkenca Kompjuterike",
    "Inxhinieri",
    "Dizajn Grafik",
    "Ekonomi",
    "Drejtësi",
    "Arkitekturë",
  ];
  const TAGS = [
    "Shpjegon qartë",
    "Provim i drejtë",
    "Materiale të mira",
    "Ndihmon jashtë ore",
    "Shumë detyra",
    "Notim i rreptë",
    "Frekuenca e detyrueshme",
    "Ligjëratat mërzitin",
  ];

  const memory = {};
  const storage = (() => {
    try {
      localStorage.setItem("__qop", "1");
      localStorage.removeItem("__qop");
      return localStorage;
    } catch {
      return {
        getItem: (k) => (k in memory ? memory[k] : null),
        setItem: (k, v) => {
          memory[k] = String(v);
        },
        removeItem: (k) => {
          delete memory[k];
        },
      };
    }
  })();

  let cacheP = null;
  let cacheR = null;
  const resetCache = () => {
    cacheP = null;
    cacheR = null;
  };
  window.addEventListener("storage", resetCache);

  const read = (key, fallback) => {
    try {
      const v = JSON.parse(storage.getItem(key));
      return v === null || v === undefined ? fallback : v;
    } catch {
      return fallback;
    }
  };
  const write = (key, value) => {
    storage.setItem(key, JSON.stringify(value));
    resetCache();
  };

  const professors = () => (cacheP ||= read(K.P, []));
  const reviews = () => (cacheR ||= read(K.R, []));

  const norm = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  const uid = (prefix) =>
    prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function seed() {
    if (storage.getItem(K.P)) return;
    const t = Date.now();
    write(K.P, [
      {
        id: "p1",
        name: "Prof. Filani",
        university: "UBT",
        program: "Shkenca Kompjuterike",
        subject: "Programim",
      },
      {
        id: "p2",
        name: "Prof. Berisha",
        university: "UBT",
        program: "Shkenca Kompjuterike",
        subject: "Databaza",
      },
      {
        id: "p3",
        name: "Prof. Krasniqi",
        university: "UP",
        program: "Ekonomi",
        subject: "Matematikë",
      },
      {
        id: "p4",
        name: "Prof. Gashi",
        university: "AAB",
        program: "Drejtësi",
        subject: "E drejta civile",
      },
      {
        id: "p5",
        name: "Prof. Hoxha",
        university: "UBT",
        program: "Inxhinieri",
        subject: "Fizikë",
      },
      {
        id: "p6",
        name: "Prof. Morina",
        university: "Universum",
        program: "Dizajn Grafik",
        subject: "Tipografi",
      },
      {
        id: "p7",
        name: "Prof. Shala",
        university: "Heimerer",
        program: "Ekonomi",
        subject: "Kontabilitet",
      },
      {
        id: "p8",
        name: "Prof. Kelmendi",
        university: "UP",
        program: "Shkenca Kompjuterike",
        subject: "Rrjeta kompjuterike",
      },
    ]);

    const rev = (
      id,
      profId,
      stars,
      exam,
      clarity,
      workload,
      again,
      tags,
      comment,
      likes,
      ago,
    ) => ({
      id,
      profId,
      stars,
      exam,
      clarity,
      workload,
      again,
      tags,
      comment,
      author: "Anonim",
      likes,
      mine: false,
      createdAt: t - ago,
    });

    write(K.R, [
      rev(
        "r1",
        "p1",
        5,
        3,
        5,
        3,
        true,
        ["Shpjegon qartë", "Ndihmon jashtë ore"],
        "Profa shumë i mirë, shumë i kuptueshëm. TOP!",
        25,
        5 * hour,
      ),
      rev(
        "r2",
        "p2",
        3,
        4,
        3,
        4,
        true,
        ["Provim i drejtë"],
        "Shumë materie, por i drejtë në provim.",
        12,
        9 * hour,
      ),
      rev(
        "r3",
        "p3",
        2,
        5,
        2,
        4,
        false,
        ["Notim i rreptë", "Ligjëratat mërzitin"],
        "Provimi shumë i vështirë.",
        7,
        30 * hour,
      ),
      rev(
        "r4",
        "p4",
        4,
        4,
        4,
        3,
        true,
        ["Shpjegon qartë", "Materiale të mira"],
        "Mbajtje e shkëlqyer, plot raste praktike. Provimi është i vështirë por del çka e punojmë.",
        11,
        1 * day,
      ),
      rev(
        "r5",
        "p6",
        5,
        2,
        5,
        3,
        true,
        ["Ndihmon jashtë ore"],
        "Seminare të lira, shumë kreativitet. Të le hapësirë me punu.",
        10,
        2 * day,
      ),
      rev(
        "r6",
        "p2",
        3,
        4,
        3,
        5,
        false,
        ["Shumë detyra", "Frekuenca e detyrueshme"],
        "Projekti i semestrit të merr shumë kohë. Fillo herët.",
        8,
        2 * day + 4 * hour,
      ),
      rev(
        "r7",
        "p1",
        4,
        3,
        4,
        4,
        true,
        ["Provim i drejtë", "Shumë detyra"],
        "Detyrat janë shumë, por mëson vërtet. Provimi del pikërisht çka e punojmë në ushtrime.",
        14,
        3 * day,
      ),
      rev(
        "r8",
        "p5",
        4,
        3,
        4,
        2,
        true,
        ["Provim i drejtë"],
        "Fillon në kohë, mbaron në kohë. E qartë dhe e drejtë.",
        6,
        4 * day,
      ),
      rev(
        "r9",
        "p3",
        2,
        5,
        2,
        3,
        false,
        ["Notim i rreptë"],
        "Mëso nga provimet e vitit të kaluar, ndryshe nuk ka shans.",
        15,
        5 * day,
      ),
      rev(
        "r10",
        "p1",
        5,
        2,
        5,
        2,
        true,
        ["Shpjegon qartë", "Materiale të mira"],
        "Nëse s'ke programuar kurrë, prapë e kap. Ka durim me pyetje.",
        9,
        6 * day,
      ),
      rev(
        "r11",
        "p8",
        4,
        4,
        3,
        3,
        true,
        ["Materiale të mira"],
        "Rrjetat janë të vështira, por laboratori ndihmon shumë.",
        5,
        7 * day,
      ),
      rev(
        "r12",
        "p3",
        3,
        4,
        3,
        3,
        true,
        [],
        "Në fund del e kalueshme nëse ndjek ushtrimet.",
        3,
        8 * day,
      ),
    ]);
  }
  seed();

  const reviewsFor = (profId) => reviews().filter((r) => r.profId === profId);

  const difficultyKey = (exam) =>
    exam == null ? "" : exam < 2.5 ? "easy" : exam <= 3.5 ? "mid" : "hard";
  const DIFFICULTY_LABEL = {
    easy: "E lehtë",
    mid: "Mesatare",
    hard: "E vështirë",
    "": "Pa vlerësime",
  };

  function stats(profId) {
    const rs = reviewsFor(profId);
    const n = rs.length;
    const mean = (k) =>
      n ? rs.reduce((s, r) => s + (r[k] || 0), 0) / n : null;
    const dist = [0, 0, 0, 0, 0];
    rs.forEach((r) => {
      if (r.stars >= 1 && r.stars <= 5) dist[r.stars - 1]++;
    });
    const answered = rs.filter((r) => typeof r.again === "boolean");
    const againPct = answered.length
      ? Math.round(
          (100 * answered.filter((r) => r.again).length) / answered.length,
        )
      : null;
    const tagCount = {};
    rs.forEach((r) =>
      (r.tags || []).forEach((t) => (tagCount[t] = (tagCount[t] || 0) + 1)),
    );
    const tags = Object.entries(tagCount)
      .sort((a, b) => b[1] - a[1])
      .map(([tag, count]) => ({ tag, count }));
    const exam = mean("exam");
    return {
      count: n,
      avg: mean("stars"),
      exam,
      clarity: mean("clarity"),
      workload: mean("workload"),
      dist,
      againPct,
      againCount: answered.length,
      tags,
      difficulty: difficultyKey(exam),
    };
  }

  const accounts = () => read(K.A, []);
  const user = () => {
    const email = read(K.U, null);
    return email ? accounts().find((a) => a.email === email) || null : null;
  };

  return {
    UNIVERSITIES,
    PROGRAMS,
    TAGS,
    DIFFICULTY_LABEL,
    esc,
    norm,

    professors,
    reviews,
    professor: (id) => professors().find((p) => p.id === id),
    reviewsFor,
    stats,

    addProfessor({ name, university, program, subject }) {
      const existing = professors().find((p) => norm(p.name) === norm(name));
      if (existing) return { ok: false, existing };
      const prof = { id: uid("p"), name, university, program, subject };
      write(K.P, [...professors(), prof]);
      return { ok: true, prof };
    },

    myReviewFor: (profId) =>
      reviews().find((r) => r.profId === profId && r.mine),

    saveReview(data) {
      const list = [...reviews()];
      const i = list.findIndex((r) => r.profId === data.profId && r.mine);
      if (i >= 0) {
        list[i] = { ...list[i], ...data, editedAt: Date.now() };
        write(K.R, list);
        return { review: list[i], updated: true };
      }
      const review = {
        id: uid("r"),
        likes: 0,
        mine: true,
        createdAt: Date.now(),
        ...data,
      };
      list.push(review);
      write(K.R, list);
      return { review, updated: false };
    },

    deleteReview(id) {
      const list = reviews();
      const r = list.find((x) => x.id === id);
      if (!r || !r.mine) return false;
      write(
        K.R,
        list.filter((x) => x.id !== id),
      );
      write(
        K.L,
        read(K.L, []).filter((x) => x !== id),
      );
      return true;
    },

    isLiked: (id) => read(K.L, []).includes(id),
    toggleLike(id) {
      const liked = read(K.L, []);
      const list = reviews().map((r) => ({ ...r }));
      const review = list.find((r) => r.id === id);
      if (!review) return false;
      const i = liked.indexOf(id);
      if (i >= 0) {
        liked.splice(i, 1);
        review.likes = Math.max(0, review.likes - 1);
      } else {
        liked.push(id);
        review.likes++;
      }
      write(K.L, liked);
      write(K.R, list);
      return i < 0;
    },

    difficultyKey,
    difficulty: (profId) => DIFFICULTY_LABEL[stats(profId).difficulty],
    gradeClass: (g) => (g >= 4 ? "g-good" : g >= 2.5 ? "g-mid" : "g-bad"),

    user,
    register({ name, email, university, year }) {
      const mail = email.trim().toLowerCase();
      const list = accounts();
      if (list.some((a) => a.email === mail))
        return { ok: false, error: "exists" };
      const account = { name: name.trim(), email: mail, university, year };
      write(K.A, [...list, account]);
      write(K.U, mail);
      return { ok: true, account };
    },
    login(email) {
      const mail = email.trim().toLowerCase();
      const account = accounts().find((a) => a.email === mail);
      if (!account) return null;
      write(K.U, mail);
      return account;
    },
    logout: () => storage.removeItem(K.U),

    timeAgo(ts) {
      const m = Math.floor((Date.now() - ts) / 60000);
      if (m < 1) return "tani";
      if (m < 60) return `${m} min më parë`;
      const h = Math.floor(m / 60);
      if (h < 24) return `${h} orë më parë`;
      const d = Math.floor(h / 24);
      if (d < 30) return d === 1 ? "1 ditë më parë" : `${d} ditë më parë`;
      const mo = Math.floor(d / 30);
      return mo === 1 ? "1 muaj më parë" : `${mo} muaj më parë`;
    },

    initial: (name) =>
      (
        String(name || "?")
          .replace(/^prof\.?\s*/i, "")
          .trim()
          .charAt(0) || "?"
      ).toUpperCase(),
  };
})();
