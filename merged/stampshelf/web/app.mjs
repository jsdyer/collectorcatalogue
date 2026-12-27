import {start, quote} from "./duel.mjs";
import { packets, choose, bill } from "./model.mjs";
const $ = (id) => document.getElementById(id),
  money = (n) => "$" + (n / 100).toFixed(2),
  selected = new Set();
function make(tag, text) {
  let e = document.createElement(tag);
  e.textContent = text;
  return e;
}
function toggle(id) {
  selected.has(id) ? selected.delete(id) : selected.add(id);
  show();
  ($("p" + id) || $("fits")).focus({ preventScroll: true });
}
function readBudget() {
  return $("budget").checkValidity() && $("budget").value
      ? Math.round(+$("budget").value * 100)
      : null;
}
function show() {
  const budget = readBudget();
  const cart = packets.filter((p) => selected.has(p.id)),
    { total, n } = bill(cart),
    left = budget - total;
  quote(cart, budget);
  $("balance").textContent =
    budget === null
      ? "Enter a positive budget in dollars and cents."
      : money(total) + " · " + n + " listed · " +
        (left < 0 ? money(-left) + " over budget" : money(left) + " left") +
        (left === 0 && cart.length >= 3 ? " · You solved it!" : "");
  $("meter").max = budget || 1;
  $("meter").value = total;
  $("cart").replaceChildren(
    ...cart.map((p) => {
      let li = make(
          "li",
          "#" + p.id + " " + p.title + " · " + money(p.cost) + " ",
        ),
        b = make("button", "Remove");
      b.setAttribute("aria-label", "Remove packet " + p.id);
      b.onclick = () => toggle(p.id);
      li.append(b);
      return li;
    }),
  );
  $("total").textContent =
    cart.length +
    " packets · " +
    n +
    " advertised varieties before overlaps · " +
    money(total);
  const rows = choose(
    packets,
    $("filter").value,
    $("order").value,
    $("fits").checked && budget !== null ? left : Infinity,
  );
  $("count").textContent = rows.length
    ? rows.length +
      " of " +
      packets.length +
      " packets. Tap one to add or remove it."
    : "No matching packets. Clear the search or change your budget.";
  $("packets").replaceChildren(
    ...rows.map((p) => {
      const b = make("button", "");
      b.id = "p" + p.id;
      b.setAttribute("aria-pressed", String(selected.has(p.id)));
      b.append(
        make("small", "No. " + p.id + " · " + p.size + " varieties"),
        make("b", p.title),
        make("span", p.note),
        make("small", (p.cost / p.size).toFixed(2) + "¢ per listed variety"),
        make(
          "strong",
          (selected.has(p.id) ? "✓ In order · Remove" : "Add") +
            " · " +
            money(p.cost),
        ),
      );
      b.onclick = () => toggle(p.id);
      return b;
    }),
  );
}
for (const id of ["budget", "filter", "order", "fits"]) $(id).oninput = show;
for (const [id, v] of [
  ["dime", ".10"],
  ["dollar", "1"],
  ["ten", "10"],
])
  $(id).onclick = () => {
    $("budget").value = v;
    show();
  };
$("clear").onclick = () => {
  selected.clear();
  $("filter").value = "";
  $("fits").checked = false;
  show();
};
show();

let snapshot;
function load(ids, cap) {
  selected.clear();
  for (const id of ids) selected.add(id);
  $("budget").value=cap;
  $("filter").value="";
  $("fits").checked=false;
  show();
}
function replaceCart(ids, cap) {
  snapshot={ids:[...selected],budget:$("budget").value};
  $("undo").hidden=false;
  load(ids,cap/100);
}
function undo() {
  if (!snapshot) return;
  load(snapshot.ids,snapshot.budget);
  snapshot=null;
  $("undo").hidden=true;
}
start({replaceCart,undo,budget:readBudget});
