export default function mount({ parentElement, data }) {
  const root = parentElement.querySelector("#folio"),
    $ = (s) => root.querySelector(s);
  const { content: c, assets } = data;
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (ch) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[ch],
    );
  const sections = (p) => (p.sections || []).map(([title, body]) => '<div class="case-section"><h4>' + esc(title) + '</h4><p>' + esc(body) + '</p></div>').join("");
  const repo = (p) =>
    '<a target="_blank" rel="noopener" href="' +
    esc(p.url || (c.github + "/" + p.repo)) +
    '">' +
    esc(p.link || "Source code") +
    " ↗</a>";
  const invite = (g) =>
    '<button class="textbtn" data-game="' +
    esc(g) +
    '">Play ' +
    esc(g) +
    " ↗</button>";
  $("#intro").textContent = c.intro;
  $("#bio").textContent = c.about;
  root.querySelectorAll(".github").forEach((a) => {
    a.href = c.github;
    a.target = "_blank";
    a.rel = "noopener";
  });
  const email = $("#email");
  email.hidden = !c.email;
  if (c.email) {
    email.href = "mailto:" + c.email;
    email.textContent = c.email;
  }
  const resume = $("#resume");
  resume.hidden = !assets.resume;
  if (assets.resume) {
    resume.href = assets.resume;
    resume.download = "Aarav-Shandilya-resume.pdf";
  }
  const portrait = $("#portrait");
  portrait.hidden = !assets.portrait;
  portrait.onerror = () => (portrait.hidden = true);
  if (assets.portrait) portrait.src = assets.portrait;
  if (assets.font && ![...document.fonts].some((f) => f.family === "Cinzel")) {
    new FontFace("Cinzel", "url(" + assets.font + ")")
      .load()
      .then((f) => document.fonts.add(f))
      .catch(() => {});
  }
  // Engraved oval ornament, drawn independently of research data.
  const rings = Array.from(
    { length: 52 },
    (_, i) =>
      '<ellipse cx="200" cy="200" rx="191" ry="132" transform="rotate(' +
      (i * 180) / 52 +
      ' 200 200)"/>',
  ).join("");
  $(".etch").innerHTML =
    '<svg viewBox="0 0 400 400"><g fill="none" stroke="#9e9867" stroke-width=".58">' +
    rings +
    "</g></svg>";
  $("#chapters").innerHTML = c.chapters
    .map(
      (p, i) =>
        '<details style="--accent:' +
        ["#897944", "#aa7050", "#577868"][i] +
        '" ' +
        (i === 0 ? "open" : "") +
        '><summary><span class="num">' +
        ["I", "II", "III"][i] +
        "</span><span><strong>" +
        esc(p.title) +
        "</strong><small>" +
        esc(p.place) +
        '</small></span><span class="sign"></span></summary><div class="notes"><p class="question">' +
        esc(p.question) +
        "</p>" +
        [p.interest, p.work, p.limit]
          .map((t) => "<p>" + esc(t) + "</p>")
          .join("") +
        sections(p) +
        '<div class="links">' +
        (p.repo ? repo(p) : "") +
        (p.game ? invite(p.game) : "") +
        "</div>" +
        (p.note ? "<small>" + esc(p.note) + "</small>" : "") +
        "</div></details>",
    )
    .join("");

  $("#experience-list").innerHTML = c.experience.map(p => '<article class="experience-entry"><p class="kicker">' + esc(p.place) + '</p><h3>' + esc(p.title) + '</h3><p class="role">' + esc(p.role + ' · ' + p.date) + '</p><p>' + esc(p.body) + '</p>' + sections(p) + '</article>').join("");
  $("#leadership-list").innerHTML = c.leadership.map(([title,role,body]) => '<article class="achievement"><h3>' + esc(title) + '</h3><p class="role">' + esc(role) + '</p><p>' + esc(body) + '</p></article>').join("");
  $("#honors-list").innerHTML = c.honors.map(t => '<li>' + esc(t) + '</li>').join("");
  $("#certifications-list").innerHTML = c.certifications.map(t => '<li>' + esc(t) + '</li>').join("");
  $("#skills-list").innerHTML = c.skills.map(([title,body]) => '<div class="skill-row"><dt>' + esc(title) + '</dt><dd>' + esc(body) + '</dd></div>').join("");
  const search = $("input[type=search]"),
    select = $("select");
  for (const t of new Set(c.projects.map((p) => p.tag)))
    select.add(new Option(t, t));
  function filter() {
    const items = c.projects.filter(
      (p) =>
        (!select.value || p.tag === select.value) &&
        [p.title, p.tag, p.body, ...(p.tools || []), ...(p.sections || []).flat()]
          .join(" ")
          .toLowerCase()
          .includes(search.value.trim().toLowerCase()),
    );
    $("#projectlist").innerHTML =
      items
        .map(
          (p) =>
            '<article class="project"><div><span class="tag">' +
            esc(p.tag) +
            "</span><h3>" +
            esc(p.title) +
            "</h3></div><div><p>" +
            (p.date ? '<span class="project-date">' + esc(p.date) + '</span>' : '') + esc(p.body) +
            '</p><p class="project-tools">' + esc((p.tools || []).join(' · ')) + '</p><details class="case-study"><summary><strong>Read project details</strong><span class="sign"></span></summary><div class="case-content">' + sections(p) + '</div></details><div class="links">' +
            (p.repo || p.url ? repo(p) : '') +
            (p.game ? invite(p.game) : "") +
            "</div></div></article>",
        )
        .join("") ||
      "<p>No projects match. Try another search or discipline.</p>";
  }
  search.oninput = filter;
  select.onchange = filter;
  filter();
  $(".games").innerHTML = Object.entries(games)
    .map(
      ([name, desc]) =>
        '<article class="gameitem"><h3>' +
        name +
        "</h3><p>" +
        desc +
        '</p><button data-game="' +
        name +
        '" aria-label="Play ' +
        name +
        '">Play ↗</button></article>',
    )
    .join("");
  const dialog = $("dialog"),
    stage = $("#stage");
  let active = {},
    opener;
  function reset(name) {
    active.dispose?.();
    $("#gameTitle").textContent = name;
    active = { "Genome Runner": runner, Genomele: genome, "Dice Lab": dice }[
      name
    ](stage);
    addButton(stage, "Restart", () => {
      reset(name);
      stage.focus();
    });
  }
  stage.tabIndex = -1;
  root.onclick = (e) => {
    const launch = e.target.closest("[data-game]");
    if (launch) {
      opener = launch;
      reset(launch.dataset.game);
      dialog.showModal();
      stage.focus();
      return;
    }
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor) {
      e.preventDefault();
      const id = anchor.getAttribute("href").slice(1);
      $("#" + id).scrollIntoView();
      history.replaceState(history.state, "", "#" + id);
    }
  };
  $("#exit").onclick = () => dialog.close();
  dialog.onclose = () => {
    active.dispose?.();
    active = {};
    opener?.focus();
  };
  dialog.onkeydown = (e) => active.key?.(e);
  const visibility = () => {
    if (document.hidden) active.pause?.();
  };
  document.addEventListener("visibilitychange", visibility);
  const section = location.hash.slice(1) || data.section;
  if (["research", "playground", "projects", "about", "experience", "leadership", "honors", "credentials"].includes(section))
    requestAnimationFrame(() => $("#" + section).scrollIntoView());
  return () => {
    document.removeEventListener("visibilitychange", visibility);
    active.dispose?.();
  };
}
