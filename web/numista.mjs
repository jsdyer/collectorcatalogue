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
        preview(row, id, a.dataset.ticket, job.signal);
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
function preview(row, id, ticket, signal) {
  if (!ticket) return;
  const button = document.createElement("button"),
    panel = document.createElement("div");
  button.type = "button";
  button.textContent = "Specifications & available photos";
  panel.setAttribute("role", "status");
  row.append(" ", button, panel);
  button.onclick = async () => {
    button.disabled = true;
    panel.textContent = "Checking Numista…";
    try {
      const r = await fetch(endpoint.replace(/search$/, "detail"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: Number(id), ticket }),
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal,
      });
      if (r.status === 429) {
        panel.textContent =
          "Wait a few seconds and try again. If the shared allowance is used up, open the title on Numista.";
        button.disabled = false;
        return;
      }
      if (!r.ok) throw Error();
      const doc = new DOMParser().parseFromString(await r.text(), "text/html");
      const facts = doc.querySelectorAll("p")[1]?.textContent;
      if (!facts) throw Error();
      panel.textContent = facts;
      button.remove();
      for (const span of doc.querySelectorAll("[data-photo]")) {
        const { photo, side, credit, owner, license, label } = span.dataset;
        if (
          !/^https:\/\/([a-z0-9-]+\.)*numista\.com\//i.test(photo) ||
          !/^https:\/\/(www\.)?creativecommons\.org\//.test(license) ||
          !credit
        )
          continue;
        const fig = document.createElement("figure"),
          img = document.createElement("img"),
          cap = document.createElement("figcaption");
        img.alt = side + " of Numista N#" + id;
        img.referrerPolicy = "no-referrer";
        img.src = photo;
        img.onerror = () =>
          img.replaceWith("Photo unavailable here. Open the title on Numista.");
        cap.append(side + " · ");
        function link(text, url) {
          const a = document.createElement("a");
          a.textContent = text;
          a.rel = "noreferrer";
          a.href = url;
          return a;
        }
        cap.append(
          /^https:\/\//.test(owner) ? link(credit, owner) : credit,
          " · ",
          link(label, license),
        );
        fig.append(img, cap);
        panel.append(fig);
      }
      if (!panel.querySelector("figure"))
        panel.append(
          " No photo with a supported licence here. Open the title to check pictures on Numista.",
        );
    } catch {
      panel.textContent =
        "This preview is unavailable or has expired. Open the title on Numista or search again.";
      button.remove();
    }
  };
}
