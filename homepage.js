(() => {
  const sparks = [
    "What could a cello teach a daily routine about rhythm?",
    "Could a reading list grow like a little garden?",
    "How might a swimming lap become a tiny game?",
    "What would a wellness dashboard look like if it felt like a sketchbook?",
    "Can a small habit make an ordinary day feel different?",
    "What happens when you mix a good question with a simple tool?",
    "How could a book help someone imagine a completely new invention?"
  ];
  const output = document.getElementById("spark-prompt");
  const button = document.getElementById("spark-remix");
  if (!output || !button) return;
  let previous = -1;
  button.addEventListener("click", () => {
    let next = Math.floor(Math.random() * sparks.length);
    if (sparks.length > 1 && next === previous) next = (next + 1) % sparks.length;
    previous = next;
    output.textContent = sparks[next];
    output.classList.remove("is-remixing");
    void output.offsetWidth;
    output.classList.add("is-remixing");
    window.setTimeout(() => output.classList.remove("is-remixing"), 300);
  });
})();
