// Keep remote results outside the entry form. Only an explicitly chosen N# link crosses over.
const endpoint =
  "https://coolcode-visitor-api.jeffdyer.workers.dev/api/mintmarks/search";
export function lookup(entry) {
  const form = document.querySelector("#lookup"),
    field = form.querySelector("input"),
    results = document.querySelector("#matches"),
    status = document.querySelector("#notice"),
    submit = form.querySelector("button");
  let pending;
  function clear() {
    pending?.abort();
    pending = undefined;
    submit.disabled = false;
    status.textContent = "";
    results.replaceChildren();
  }
  field.addEventListener("input", clear);
  form.onsubmit = async (e) => {
    e.preventDefault();
    clear();
    const q = field.value.trim();
    if (q.length < 2) {
      status.textContent = "Enter at least two characters.";
      return;
    }
    const job = (pending = new AbortController());
    submit.disabled = true;
    status.textContent = "Looking up coin types on Numista…";
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q }),
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: job.signal,
      });
      if (job !== pending) return;
      if (!r.ok) {
        status.textContent =
          r.status === 429
            ? "The shared search limit has been reached. Open Numista directly or paste a reference link below."
            : "Search unavailable. Try a shorter coin description or paste a link below.";
        return;
      }
      const html = await r.text();
      if (job !== pending) return;
      const doc = new DOMParser().parseFromString(html, "text/html");
      for (const a of doc.querySelectorAll("a[data-n]")) {
        const id = a.dataset.n;
        if (!/^[1-9]\d{0,10}$/.test(id)) continue;
        const row = document.createElement("li"),
          link = document.createElement("a"),
          use = document.createElement("button");
        const url = "https://en.numista.com/" + id;
        link.href = url;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = a.textContent;
        use.type = "button";
        use.textContent = "Use N#" + id;
        use.onclick = () => {
          const dest = entry.elements.namedItem("link");
          if (
            dest.value &&
            dest.value !== url &&
            !confirm(
              "Replace the current reference link with Numista N#" + id + "?",
            )
          )
            return;
          dest.value = url;
          if (!entry.elements.namedItem("kind").value)
            entry.elements.namedItem("kind").value = "Coin";
          results.replaceChildren();
          status.textContent =
            "N#" +
            id +
            " is in the reference field. Give the item your own name and save the entry.";
          (entry.elements.namedItem("item").value
            ? dest
            : entry.elements.namedItem("item")
          ).focus();
        };
        row.append(link, " ", use);
        results.append(row);
      }
      status.textContent = results.children.length
        ? "Matches from Numista. Open a title to check the design, then choose its number."
        : "No matches. Try fewer words, a country or a denomination.";
    } catch {
      if (job === pending)
        status.textContent =
          "Could not reach Numista. You can still enter a reference by hand.";
    } finally {
      if (job === pending) {
        pending = undefined;
        submit.disabled = false;
      }
    }
  };
  function reset() {
    clear();
    form.reset();
    form.closest("details").open = false;
  }
  addEventListener("pagehide", reset);
  entry.addEventListener("reset", reset);
}
