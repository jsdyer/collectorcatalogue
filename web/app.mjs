import { lookup } from "./numista.mjs";
import { validate, merge, totals } from "./model.mjs";
const $ = (id) => document.getElementById(id),
  form = $("entry"),
  key = "coolcode.collectorcatalogue.v1",
  q = new URLSearchParams(location.search);
lookup(form);
let rows = [],
  edit = null,
  locked = false,
  raw = null;
const el = (tag, text) =>
  Object.assign(document.createElement(tag), { textContent: text });
function reset() {
  edit = null;
  form.reset();
  $("action").textContent = "Add something";
  $("submit").textContent = "Save entry";
}
function save(next) {
  if (locked)
    throw Error("Your saved catalogue could not be opened. No changes made.");
  if (localStorage.getItem(key) !== raw)
    throw Error("The catalogue changed in another tab. Reload before editing.");
  const json = JSON.stringify({ version: 1, entries: next });
  localStorage.setItem(key, json);
  raw = json;
  rows = next;
  render();
}
function say(text) {
  $("message").textContent = text;
}
function render() {
  const { n, by, unknown } = totals(rows);
  $("summary").textContent = n + " items · " + rows.length + " entries";
  $("totals").textContent =
    Object.entries(by)
      .map(([k, v]) => k + " " + (v / 100).toFixed(2))
      .join(" · ") || "No purchase costs recorded.";
  if (unknown) $("totals").append(" · " + unknown + " entries without a price");
  const term = $("find").value.trim().toLowerCase(),
    matches = rows.filter((r) =>
      [r.item, r.kind, r.year, r.note, r.link]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  $("empty").hidden = matches.length > 0;
  $("empty").textContent = rows.length
    ? "No matches. Try another search."
    : "Start with a coin from your pocket, a postcard or an old computer.";
  $("list").replaceChildren(
    ...matches.map((r) => {
      let s = el("section", ""),
        e = el("button", "Edit"),
        d = el("button", "Remove");
      s.append(
        el("small", [r.kind, r.year].filter(Boolean).join(" · ")),
        el("h3", r.item),
        el(
          "p",
          "Quantity " +
            r.qty +
            " · " +
            (r.cost === ""
              ? "Cost unknown"
              : r.currency + " " + r.cost + " for the lot"),
        ),
        el("p", r.note),
      );
      if (r.link) {
        const n = /^https:\/\/en\.numista\.com\/(\d+)\/?$/.exec(r.link);
        let a = el("a", n ? "Numista N#" + n[1] + " ↗" : "Open reference ↗");
        a.href = r.link;
        a.rel = "noreferrer";
        a.target = "_blank";
        s.append(a);
      }
      e.onclick = () => {
        reset();
        edit = r.id;
        for (const [k, v] of Object.entries(r))
          if (k !== "id") form.elements.namedItem(k).value = v;
        $("action").textContent = "Edit entry";
        $("submit").textContent = "Save changes";
        form.querySelector("input").focus();
        say("");
      };
      d.onclick = () => {
        if (confirm("Remove " + r.item + " from this browser?"))
          try {
            save(rows.filter((x) => x.id !== r.id));
            if (edit === r.id) reset();
            say("Entry removed.");
          } catch (err) {
            say(err.message);
          }
      };
      const actions = el("p", "");
      actions.className = "row";
      actions.append(e, d);
      s.append(actions);
      return s;
    }),
  );
}
try {
  raw = localStorage.getItem(key);
  if (raw !== null) rows = validate(JSON.parse(raw));
} catch {
  locked = true;
  say(
    "Browser storage is unavailable or unreadable. Existing data will be left untouched.",
  );
}
for (const k of ["kind", "item"])
  form.elements.namedItem(k).value = (q.get(k) || "").slice(
    0,
    form.elements.namedItem(k).maxLength,
  );
if (q.has("item") || q.has("kind"))
  history.replaceState(null, "", location.pathname);
form.onsubmit = (e) => {
  e.preventDefault();
  try {
    const r = {
      ...Object.fromEntries(new FormData(form)),
      id: edit || crypto.randomUUID(),
    };
    const next = edit ? rows.map((x) => (x.id === edit ? r : x)) : [r, ...rows];
    $("find").value = "";
    save(validate({ version: 1, entries: next }));
    reset();
    say("Saved in this browser.");
    $("summary").scrollIntoView({ block: "center" });
  } catch (err) {
    say(err.message);
  }
};
$("cancel").onclick = () => {
  reset();
  say("");
};
$("find").oninput = render;
$("backup").onclick = () => {
  if (locked) return;
  const url = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 1, entries: rows }, null, 2)], {
      type: "application/json",
    }),
  );
  let a = document.createElement("a");
  a.href = url;
  a.download = "collector-catalogue.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};
$("merge").onclick = async () => {
  try {
    const f = $("file").files[0];
    if (!f || f.size > 10000000)
      throw Error("Choose a JSON backup under 10 MB.");
    const old = rows.length,
      extra = validate(JSON.parse(await f.text()));
    save(merge(rows, extra, () => crypto.randomUUID()));
    $("transfer").textContent =
      rows.length - old + " entries added. Existing entries preserved.";
  } catch (err) {
    $("transfer").textContent = "Import stopped. " + err.message;
  }
};
render();
