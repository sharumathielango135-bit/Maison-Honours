(() => {
  const h = new Date().getHours();
  const hi = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const box = document.getElementById("welcome");

  if (!localStorage.getItem("ot_seen")) {
    // first visit: greet the new visitor
    document.getElementById("wHi").textContent = hi + "! 👋";
    box.classList.add("open");
    document.getElementById("wGo").onclick = () => {
      const n = document.getElementById("wName").value.trim();
      if (n) localStorage.setItem("ot_name", n);
      localStorage.setItem("ot_seen", "1");
      box.classList.remove("open");
    };
  } else if (localStorage.getItem("ot_name")) {
    // returning visitor who told us their name
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = hi + ", " + localStorage.getItem("ot_name") + " 👋";
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }
})();
