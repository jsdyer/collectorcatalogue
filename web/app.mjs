import { lookup } from "./numista.mjs";
import { validate, merge, entryCount, inventorySummary, shelfView, shelfTypes } from "./model.mjs?v=shelf";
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
function save(next, resetView = false) {
  if (locked)
    throw Error("Your saved catalogue could not be opened. No changes made.");
  if (localStorage.getItem(key) !== raw)
    throw Error("The catalogue changed in another tab. Reload before editing.");
  const json = JSON.stringify({ version: 1, entries: next });
  localStorage.setItem(key, json);
  raw = json;
  rows = next;
  if (resetView || !rows.length) clearView();
  updateTypes();
  render();
}
function say(text) {
  $("message").textContent = text;
}
const typeFilter = $("shelf-type");
function updateTypes() {
  const previous = typeFilter.value;
  const options = shelfTypes(rows).map(({key, label}) => new Option(label, key));
  typeFilter.replaceChildren(new Option("All types", ""), ...options);
  typeFilter.value = options.some(o => o.value === previous) ? previous : "";
  $("shelf-tools").hidden = !rows.length;
}
function clearView() {
  $("find").value = typeFilter.value = "";
  $("order").value = "catalogue";
  $("unpriced").checked = false;
}
function render() {
  const { summary, totals } = inventorySummary(rows);
  $("summary").textContent = summary;
  $("totals").textContent = totals;
  const view = {
    query: $("find").value, type: typeFilter.value,
    order: $("order").value, unpriced: $("unpriced").checked,
  };
  const matches = shelfView(rows, view);
  const filtered = Boolean(view.query.trim() || view.type || view.unpriced);
  $("clear-view").hidden = !filtered && view.order === "catalogue";
  $("selection").textContent = "";
  if (filtered && matches.length) {
    const subset = inventorySummary(matches);
    $("selection").textContent = "Showing " + subset.summary + " · " + subset.totals;
  }
  $("empty").hidden = matches.length > 0;
  $("empty").textContent = rows.length
    ? "No matches. Try another search or reset the view."
    : "Your shelves are empty. Save your first entry or merge a backup below.";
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
        let a = el("a", n ? "Numista N#" + n[1] : "Open reference");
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
        form.elements.namedItem("item").focus();
        if (!$("coin-search").open) $("action").scrollIntoView({ block: "start" });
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
    const validated = validate({ version: 1, entries: next });
    save(validated, true);
    reset();
    say("Saved in this browser.");
    $("shelves").focus();
    $("shelves").scrollIntoView({ block: "start" });
  } catch (err) {
    say(err.message);
  }
};
$("cancel").onclick = () => {
  reset();
  say("");
};
$("find").oninput = render;
for (const id of ["shelf-type", "unpriced", "order"]) $(id).onchange = render;
$("clear-view").onclick = () => {
  clearView();
  render();
  $("find").focus();
};
for (const button of $("tray").querySelectorAll("button")) {
  button.onclick = () => {
    form.elements.namedItem("kind").value = button.value;
    form.elements.namedItem("item").focus();
    if (!$("coin-search").open) $("action").scrollIntoView({ block: "start" });
  };
}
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
      entryCount(rows.length - old) + " added. Existing entries preserved.";
  } catch (err) {
    $("transfer").textContent = "Import stopped. " + err.message;
  }
};
// Leave a draft entry intact when opening a section. No form values leave this page.
for (const id of ["stamp-challenge", "coin-challenge", "coin-compare", "brick-compare"]) {
  $(id).addEventListener("click", (event) => {
    const draft = [...form.elements].some(field => field.value !== field.defaultValue && field.defaultValue !== undefined);
    event.currentTarget.target = draft ? "_blank" : "_self";
  });
}
updateTypes();
render();
