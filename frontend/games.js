function scoreBases(target, guess) {
  const remaining = [...target],
    marks = Array(5).fill("absent");
  for (let i = 0; i < 5; i++)
    if (target[i] === guess[i]) {
      marks[i] = "exact";
      remaining[i] = null;
    }
  for (let i = 0; i < 5; i++) {
    const j = remaining.indexOf(guess[i]);
    if (marks[i] === "absent" && j >= 0) {
      marks[i] = "present";
      remaining[j] = null;
    }
  }
  return marks;
}
function counts(a, b) {
  const sums = {};
  for (const x of a) for (const y of b) sums[x + y] = (sums[x + y] || 0) + 1;
  return sums;
}
const ordinary = [1, 2, 3, 4, 5, 6];
const games = {
  Genomele: "Find a hidden five-base sequence in six guesses.",
  "Genome Runner": "Read the next fork before your particle reaches it.",
  "Dice Lab": "Change the faces. Can you keep the sums?",
};
function genome(stage) {
  const target = Array.from(
    { length: 5 },
    () => "ACGT"[Math.floor(Math.random() * 4)],
  ).join("");
  let entry = "",
    rows = [],
    finished = false;
  stage.innerHTML =
    '<p>Guess five bases. ✓ means right position, ~ means elsewhere, and · means absent. A sequence-comparison puzzle inspired by my genomics work.</p><div class="board"></div><div class="keys"></div><p aria-live="polite" class="status"></p>';
  const board = stage.querySelector(".board"),
    status = stage.querySelector(".status");
  function draw() {
    board.replaceChildren();
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 5; c++) {
        const base =
          (rows[r]?.word || (r === rows.length ? entry : ""))[c] || "";
        const mark = rows[r]?.marks[c],
          cell = document.createElement("span");
        cell.className = "cell " + (mark || "");
        cell.textContent =
          base + ({ exact: "✓", present: "~", absent: "·" }[mark] || "\u00a0");
        if (mark) cell.setAttribute("aria-label", base + " " + mark);
        board.append(cell);
      }
  }
  function play(key) {
    if (finished) return;
    if (key === "Hint") {
      status.textContent = "The middle base is " + target[2] + ".";
      return;
    }
    if (key === "Enter") {
      if (entry.length !== 5) {
        status.textContent = "Enter five bases first.";
        return;
      }
      const marks = scoreBases(target, entry);
      rows.push({ word: entry, marks });
      finished = entry === target || rows.length === 6;
      status.textContent =
        entry === target
          ? "Sequence found in " + rows.length + "!"
          : finished
            ? "Sequence was " + target + "."
            : marks.join(", ") + ". Guess again.";
      entry = "";
    } else if (key === "Delete") entry = entry.slice(0, -1);
    else if (/^[ACGT]$/.test(key) && entry.length < 5) entry += key;
    draw();
  }
  for (const key of ["A", "C", "G", "T", "Delete", "Enter", "Hint"])
    addButton(stage.querySelector(".keys"), key, () => play(key));
  draw();
  return {
    key(e) {
      const k = e.key.toUpperCase();
      if (/^[ACGT]$/.test(k)) play(k);
      else if (e.key === "Backspace") play("Delete");
      else if (e.key === "Enter" && e.target.tagName !== "BUTTON")
        play("Enter");
      else return;
      e.preventDefault();
    },
  };
}
function addButton(parent, label, action) {
  const button = document.createElement("button");
  button.textContent = label;
  button.onclick = action;
  parent.append(button);
  return button;
}
function dice(stage) {
  stage.innerHTML =
    '<p>Edit six positive faces per die (1–20), separated by commas. Can a different pair reproduce ordinary dice?</p><div class="diceinputs"><label>Die A<input value="1,2,3,4,5,6"></label><label>Die B<input value="1,2,3,4,5,6"></label></div><p class="status" aria-live="polite"></p><div class="dicebars" aria-hidden="true"></div><details><summary>Exact counts by sum</summary><div class="values"></div></details><div class="keys"></div><p class="hint" aria-live="polite"></p><p>I enumerate all 36 ordered outcomes. An optimization model can penalize differences between these counts and the target counts.</p>';
  const inputs = [...stage.querySelectorAll("input")],
    hint = stage.querySelector(".hint");
  const read = () =>
    inputs.map((input) => input.value.split(",").map((v) => Number(v.trim())));
  const valid = (d) =>
    d.every(
      (a) =>
        a.length === 6 &&
        a.every((x) => Number.isInteger(x) && x >= 1 && x <= 20),
    );
  function draw() {
    const d = read(),
      status = stage.querySelector(".status"),
      bars = stage.querySelector(".dicebars"),
      values = stage.querySelector(".values");
    bars.replaceChildren();
    values.replaceChildren();
    hint.textContent = "";
    if (!valid(d)) {
      status.textContent = "Each die needs six whole numbers from 1 to 20.";
      return;
    }
    const actual = counts(...d),
      expected = counts(ordinary, ordinary);
    const keys = [
      ...new Set([...Object.keys(actual), ...Object.keys(expected)]),
    ]
      .map(Number)
      .sort((a, b) => a - b);
    status.textContent = keys.every((k) => actual[k] === expected[k])
      ? "Exact match across all 36 outcomes."
      : "The distributions differ.";
    for (const k of keys) {
      const n = actual[k] || 0,
        bar = document.createElement("div");
      bar.className = "bar";
      bar.style.height = (n / Math.max(...Object.values(actual))) * 76 + "%";
      bar.innerHTML = "<span>" + k + "</span>";
      bars.append(bar);
      const row = document.createElement("div");
      row.textContent =
        "Sum " + k + " · " + n + " outcomes · ordinary " + (expected[k] || 0);
      values.append(row);
    }
  }
  inputs.forEach((input) => (input.oninput = draw));
  const keys = stage.querySelector(".keys");
  addButton(
    keys,
    "Hint",
    () => (hint.textContent = "Try repeating 2 and 3 on the first die."),
  );
  addButton(keys, "Reveal solution", () => {
    inputs[0].value = "1,2,2,3,3,4";
    inputs[1].value = "1,3,4,5,6,8";
    draw();
  });
  addButton(keys, "Roll once", () => {
    const d = read();
    if (!valid(d)) return;
    const [a, b] = d.map((v) => v[Math.floor(Math.random() * 6)]);
    hint.textContent = "Random roll: " + a + " + " + b + " = " + (a + b);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      hint.animate([{ opacity: 0.3 }, { opacity: 1 }], 250);
  });
  draw();
  return {};
}
function runner(stage) {
  stage.innerHTML =
    '<p>Choose ↑ upper or ↓ lower before each fork. Diamonds hold fragments. Crosses are dead ends. Collect 8 of 12 fragments in 36 seconds. Three dead ends finish the round. This is a playful analogy for graph traversal.</p><svg class="runner" viewBox="0 0 400 145" role="img" aria-label="Branching route"><g fill="none" stroke="#a6b29a" stroke-width="3"><path d="M15 72 H125 L220 28 H380"/><path d="M125 72 L220 116 H380"/></g><g fill="#edce89" font-size="25" text-anchor="middle"><text x="337" y="25"></text><text x="337" y="112"></text></g><circle r="9" fill="#fff5cd" cx="15" cy="72"/></svg><p class="route"></p><div class="keys"></div><p class="status" aria-live="polite"></p>';
  const keys = stage.querySelector(".keys"),
    status = stage.querySelector(".status"),
    labels = stage.querySelectorAll("svg text"),
    dot = stage.querySelector("circle");
  let choice = 0,
    good = 0,
    forks = 0,
    score = 0,
    misses = 0,
    elapsed = 0,
    last = 0,
    frame = 0,
    running = false,
    done = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function route() {
    good = Math.random() < 0.5 ? 0 : 1;
    choice = 0;
    labels.forEach((t, i) => (t.textContent = i === good ? "◆" : "×"));
    describe();
  }
  function describe() {
    stage.querySelector(".route").textContent =
      "Fork " +
      (forks + 1) +
      "/12 · Fragment " +
      (good ? "lower" : "upper") +
      " · Selected " +
      (choice ? "lower" : "upper");
  }
  function choose(i) {
    if (running) {
      choice = i;
      describe();
    }
  }
  const pauseButton = addButton(keys, "Start round", () =>
    running ? pause() : start(),
  );
  addButton(keys, "↑ Upper", () => choose(0));
  addButton(keys, "↓ Lower", () => choose(1));
  function pause() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(frame);
    pauseButton.textContent = "Resume";
    status.textContent = "Paused · " + score + " fragments";
  }
  function start() {
    if (done) return;
    running = true;
    last = performance.now();
    pauseButton.textContent = "Pause";
    status.textContent = score + " fragments · " + misses + " dead ends";
    frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!running) return;
    elapsed += now - last;
    last = now;
    if (elapsed >= 3000) {
      if (choice === good) score++;
      else misses++;
      forks++;
      elapsed = 0;
      if (forks === 12 || misses === 3) {
        done = true;
        running = false;
        pauseButton.disabled = true;
        status.textContent =
          (score >= 8 && misses < 3 ? "Course complete!" : "Round over.") +
          " " +
          score +
          " fragments.";
        return;
      }
      route();
      status.textContent = score + " fragments · " + misses + " dead ends";
    }
    const t = reduced.matches ? Math.floor(elapsed / 750) / 4 : elapsed / 3000;
    const x = 15 + 355 * t,
      y = 72 + (choice ? 44 : -44) * Math.max(0, Math.min(1, (x - 125) / 95));
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
    frame = requestAnimationFrame(tick);
  }
  route();
  return {
    pause,
    dispose: pause,
    key(e) {
      if (running && ["ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        choose(Number(e.key === "ArrowDown"));
      }
    },
  };
}
