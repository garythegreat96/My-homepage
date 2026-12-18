(() => {
  const questions = [
    { q: "A group of flamingos is called a flamboyance.", a: true, why: "That’s the wonderfully fitting collective noun." },
    { q: "The shortest war in recorded history lasted less than an hour.", a: true, why: "The Anglo-Zanzibar War in 1896 lasted around 38 minutes." },
    { q: "A day on Venus is shorter than its year.", a: false, why: "Venus takes about 243 Earth days to rotate, and 225 to orbit the Sun." },
    { q: "Wombats make cube-shaped poop.", a: true, why: "The shape helps it stay put when wombats mark territory." },
    { q: "Lightning never strikes the same place twice.", a: false, why: "Tall structures can be struck many times." },
    { q: "The dot over a lowercase i or j is called a tittle.", a: true, why: "Tittle is the name for that small diacritic mark." },
    { q: "Octopuses have three hearts.", a: true, why: "Two pump blood to the gills; one pumps it to the body." },
    { q: "Bananas grow on trees.", a: false, why: "The banana plant is a giant herb, not a woody tree." },
    { q: "The Eiffel Tower can get slightly taller in hot weather.", a: true, why: "Heat makes its iron expand a little." }
  ];
  const words = [
    { word: "planet", hint: "A world that orbits a star" },
    { word: "cello", hint: "A string instrument played sitting down" },
    { word: "garden", hint: "A place where plants grow" },
    { word: "puzzle", hint: "A challenge made of pieces or clues" },
    { word: "comet", hint: "An icy visitor with a tail" },
    { word: "piano", hint: "An instrument with keys and strings" },
    { word: "island", hint: "Land surrounded by water" }
  ];
  const day = new Date();
  const dayKey = [day.getFullYear(), String(day.getMonth()+1).padStart(2,"0"), String(day.getDate()).padStart(2,"0")].join("-");
  const dayNumber = Math.floor(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate()) / 86400000);
  const dailyQuestions = [0,1,2].map(i => questions[(dayNumber * 3 + i) % questions.length]);
  const word = words[(dayNumber % words.length + words.length) % words.length];
  const target = ((dayNumber * 7 + 11) % 20) + 1;
  const key = "gary-daily-play-v1";
  let store = {};
  try { store = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch {}
  store.days ||= {};
  store.completed ||= [];
  const state = store.days[dayKey] ||= { qi: 0, qAnswered: false, qCorrect: 0, wordDone: false, wordSolved: false, wordTries: 0, guessDone: false, guessWon: false, guessTries: 0 };
  const $ = id => document.getElementById(id);
  function save() {
    try {
      store.completed = [...new Set(store.completed)];
      localStorage.setItem(key, JSON.stringify(store));
    } catch {}
  }
  function consecutiveStreak() {
    let n = 0, cursor = new Date(day.getFullYear(),day.getMonth(),day.getDate());
    const completed = new Set(store.completed);
    while (completed.has([cursor.getFullYear(),String(cursor.getMonth()+1).padStart(2,"0"),String(cursor.getDate()).padStart(2,"0")].join("-"))) {
      n++; cursor.setDate(cursor.getDate()-1);
    }
    return n;
  }
  function points() {
    return state.qCorrect * 10 + (state.wordSolved ? 10 : 0) + (state.guessWon ? Math.max(2, 8-state.guessTries) : 0);
  }
  function completeIfReady() {
    if (state.qi >= 3 && state.wordDone && state.guessDone) {
      if (!store.completed.includes(dayKey)) store.completed.push(dayKey);
      $("finish-note").textContent = "All done for today. Nice work — come back tomorrow for a new set.";
    }
    $("streak-count").textContent = consecutiveStreak();
    $("points-count").textContent = points();
    save();
  }
  function setFeedback(el, text, kind="") { el.textContent = text; el.className = "game-feedback" + (kind ? " " + kind : ""); }
  function shuffle(text, seed) {
    const chars = text.split("");
    for (let i=chars.length-1;i>0;i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = Math.floor((seed / 233280) * (i+1));
      [chars[i],chars[j]] = [chars[j],chars[i]];
    }
    if (chars.join("") === text) chars.push(chars.shift());
    return chars.join("").toUpperCase();
  }
  function render() {
    $("today-label").textContent = new Intl.DateTimeFormat(undefined,{weekday:"long",month:"long",day:"numeric"}).format(day);
    $("trivia-question").textContent = state.qi < 3 ? dailyQuestions[state.qi].q : "That’s the quiz finished for today.";
    $("trivia-progress").textContent = state.qi < 3 ? (state.qi+1) + " of 3" : "Done";
    $("trivia-answers").hidden = state.qi >= 3;
    $("trivia-answers").querySelectorAll("button").forEach(b => b.disabled = state.qAnswered);
    $("trivia-next").hidden = !state.qAnswered || state.qi >= 3;
    $("trivia-next").textContent = state.qi === 2 ? "Finish quiz ✓" : "Next question →";
    if (state.qAnswered && state.qi < 3) {
      const q = dailyQuestions[state.qi];
      setFeedback($("trivia-feedback"), (state.lastCorrect ? "Correct! " : "Not quite. ") + q.why, state.lastCorrect ? "success" : "");
    } else if (state.qi >= 3) setFeedback($("trivia-feedback"), state.qCorrect + " of 3 correct.", "success");
    $("trivia-game").classList.toggle("is-done", state.qi >= 3);

    $("scrambled-word").textContent = shuffle(word.word, dayNumber % 1000 + 1);
    $("word-hint").textContent = word.hint;
    $("word-form").hidden = state.wordDone;
    if (state.wordDone) setFeedback($("word-feedback"), state.wordSolved ? "Solved in " + state.wordTries + (state.wordTries === 1 ? " try." : " tries.") : "The word was " + word.word + ".", state.wordSolved ? "success" : "");
    $("word-game").classList.toggle("is-done",state.wordDone);

    $("guess-progress").textContent = state.guessDone ? "Done" : Math.max(0,6-state.guessTries) + " tries left";
    $("guess-form").hidden = state.guessDone;
    if (state.guessDone) setFeedback($("guess-feedback"), state.guessWon ? "You got it in " + state.guessTries + (state.guessTries === 1 ? " try!" : " tries!") : "The number was " + target + ".", state.guessWon ? "success" : "");
    $("number-game").classList.toggle("is-done",state.guessDone);
    completeIfReady();
  }
  $("trivia-answers").addEventListener("click",e => {
    const button = e.target.closest("[data-answer]");
    if (!button || state.qAnswered || state.qi >= 3) return;
    state.lastCorrect = (button.dataset.answer === "true") === dailyQuestions[state.qi].a;
    if (state.lastCorrect) state.qCorrect++;
    state.qAnswered = true; save(); render();
  });
  $("trivia-next").addEventListener("click",() => {
    if (!state.qAnswered) return;
    state.qi++; state.qAnswered = false; save(); render();
  });
  $("word-form").addEventListener("submit",e => {
    e.preventDefault();
    if (state.wordDone) return;
    const guess = $("word-guess").value.trim().toLowerCase();
    if (!guess) return;
    state.wordTries++;
    if (guess === word.word) { state.wordSolved = true; state.wordDone = true; }
    else if (state.wordTries >= 3) state.wordDone = true;
    save(); render();
    if (!state.wordDone) {
      setFeedback($("word-feedback"),"Not that one — try again.", "error");
      $("word-guess").value = "";
      $("word-guess").focus();
    }
  });
  $("guess-form").addEventListener("submit",e => {
    e.preventDefault();
    if (state.guessDone) return;
    const guess = Number($("number-guess").value);
    if (!Number.isInteger(guess) || guess < 1 || guess > 20) return;
    state.guessTries++;
    if (guess === target) state.guessWon = state.guessDone = true;
    else if (state.guessTries >= 6) state.guessDone = true;
    save(); render();
    if (!state.guessDone) {
      setFeedback($("guess-feedback"),guess < target ? "A little higher." : "A little lower.");
      $("number-guess").value = "";
      $("number-guess").focus();
    }
  });
  render();
})();
