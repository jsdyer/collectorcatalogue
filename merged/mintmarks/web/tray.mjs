import { face } from "./model.mjs";
import { rounds, pick, guesses, address, slots } from "./tray-model.mjs";

const $ = id => document.getElementById(id);
const put = (id, value) => { $(id).textContent = value; };
const fmt = n => n.toLocaleString("en-CA");
const money = cents => "$" + (cents / 100).toLocaleString("en-CA", {
  minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2,
});
const share = n => n > 0 && n < .005 ? "<0.01%" : n.toFixed(2) + "%";
const names = { 1: "Penny", 5: "Nickel", 10: "Dime", 25: "Quarter", 100: "Loonie", 200: "Toonie" };
const plurals = { 1: "pennies", 5: "nickels", 10: "dimes", 25: "quarters", 100: "loonies", 200: "toonies" };
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });

export function mountTray(coins, params) {
  const deck = rounds(coins);
  if (!deck.length) return;
  const state = pick(deck, params);
  const years = [...new Set(deck.map(r => r.year))].sort().reverse();
  const dots = Array.from({ length: 100 }, (_, i) => {
    const dot = el("div", "");
    dot.style.setProperty("--delay", ((i % 10) + Math.floor(i / 10)) * 17 + "ms");
    dot.setAttribute("aria-hidden", "true");
    return dot;
  });
  $("dots").append(...dots);
  $("open-game").hidden = true;
  $("cover").classList.add("compact");
  $("cover-nav").hidden = $("explore").hidden = $("game").hidden = false;
  $("explore").append($("denominations"));
  for (const year of years) $("mint-year").add(new Option(year, year));

  function sync() {
    history.replaceState(null, "", address(state));
    put("shared", "");
  }

  function draw(flip = false) {
    const { round, byValue, answered } = state;
    const { target } = round;
    const tokens = slots(round, byValue);
    const n = tokens.filter(k => k === target.kind).length;
    const measure = byValue ? "face value" : "coins";
    const actual = share(byValue ? target.valueShare : target.countShare);
    put("metric", byValue ? "Out of $100 in face value" : "Out of 100 coins");
    put("display-note", byValue ? "Each spot is $1. The label shows which coin contributed it." : "Each spot is one coin in 100, rounded.");
    const caption = round.year + " · " + face(target.kind) + " accounts for " + actual +
      " of " + measure + ". " + n + " of 100 spots after rounding.";
    $("dots").setAttribute("aria-label", caption);
    put("spoken", caption);
    const animate = flip && matchMedia("(prefers-reduced-motion: no-preference)").matches;
    for (const [i, dot] of dots.entries()) {
      // The old face stays visible until this spot's turn in the wave.
      const prior = dot.lastElementChild;
      const token = el("span", face(tokens[i]));
      token.dataset.kind = tokens[i];
      token.classList.toggle("spotlight", tokens[i] === target.kind);
      if (animate && prior) {
        prior.classList.remove("front");
        prior.classList.add("back");
        token.classList.add("front");
        dot.replaceChildren(prior, token);
      } else {
        dot.replaceChildren(token);
      }
    }
    $("count").setAttribute("aria-pressed", String(!byValue));
    $("value").setAttribute("aria-pressed", String(byValue));
    $("challenge").hidden = answered;
    $("reveal").hidden = !answered;
  }

  function evidence() {
    const { year, rows, pieces, cents, target, missing } = state.round;
    const omissions = missing.length ? " No figure here for " + missing.map(face).join(", ") + "." : "";
    put("scope", year + " · " + rows.length + " selected denominations." + (coins[50] ? "" : " Excludes 50¢ pieces.") +
      omissions + " Shares use Mint circulation counts and the amounts stamped on the coins. Collector prices can differ.");
    put("ledger-title", "Mint sources and calculation for " + year);
    $("figures").replaceChildren();
    for (const [kind, coin] of Object.entries(coins)) {
      const row = rows.find(r => r.kind === kind);
      const tr = document.createElement("tr"), th = document.createElement("th");
      th.scope = "row";
      const link = el("a", face(kind) + " ↗");
      link.href = coin.source;
      link.setAttribute("aria-label", "Royal Canadian Mint · " + coin.label);
      th.append(link);
      tr.append(th, el("td", row ? fmt(row.pieces) : "—"), el("td", row ? money(row.cents) : "—"));
      tr.classList.toggle("picked", kind === target.kind);
      $("figures").append(tr);
    }
    put("total-count", fmt(pieces));
    put("total-value", money(cents));
    put("working", fmt(target.pieces) + " × " + face(target.kind) + " = " + money(target.cents) +
      ". Divide that by " + money(cents) + " to get " + share(target.valueShare) + " of face value.");
    $("open-year").href = "?coin=" + target.kind + "&year=" + year + "&view=year";
  }

  function answer(guess) {
    const { target, cents } = state.round;
    const { correct } = guesses(state.round);
    const feedback = guess == null ? "" : guess === correct ? "Right! " : "You picked " + money(guess) + ". ";
    put("verdict", feedback + money(correct) + " of every $100");
    put("count-figure", share(target.countShare));
    put("value-figure", share(target.valueShare));
    put("payoff", fmt(target.pieces) + " × " + face(target.kind) + " = " + money(target.cents) +
      " out of " + money(cents) + ".");
  }

  function flip(guess) {
    state.byValue = true;
    state.answered = true;
    answer(guess);
    draw(true);
    sync();
    $("verdict").focus({ preventScroll: true });
    $("board").scrollIntoView({ block: "nearest" });
  }

  function render() {
    const { year, target, rows, pieces } = state.round;
    $("mint-year").value = year;
    $("mint-kind").replaceChildren(...rows.filter(r => r.pieces > 0).map(r =>
      new Option((names[r.kind] || coins[r.kind].label) + " · " + face(r.kind), r.kind)));
    $("mint-kind").value = target.kind;
    const plural = plurals[target.kind] || face(target.kind) + " coins";
    put("tray-summary", year + " · Of " + fmt(pieces) + " coins in this selection, " +
      share(target.countShare) + " were " + plural + ".");
    put("ask", "How much of every $100 in face value came from " + plural + "?");
    $("choices").replaceChildren(...guesses(state.round).choices.map(n => {
      const button = el("button", money(n));
      button.onclick = () => flip(n);
      return button;
    }));
    if (state.answered) answer();
    draw();
    evidence();
  }

  function play(round, focus = false) {
    state.round = round;
    state.answered = state.byValue = false;
    $("ledger").open = false;
    render();
    sync();
    if (focus) {
      $("choices").firstChild.focus({ preventScroll: true });
      $("board").scrollIntoView({ block: "nearest" });
    }
  }

  $("mint-year").onchange = e => {
    const matches = deck.filter(r => r.year === e.target.value);
    play(matches.find(r => r.target.kind === state.round.target.kind) || matches[0]);
  };
  $("mint-kind").onchange = e => play(deck.find(r =>
    r.year === state.round.year && r.target.kind === e.target.value));
  $("next-tray").onclick = () => play(deck[(deck.indexOf(state.round) + 1) % deck.length], true);
  $("retry").onclick = () => play(state.round, true);
  $("show-tray").onclick = () => flip();
  for (const id of ["count", "value"]) {
    $(id).onclick = () => {
      if (state.byValue === (id === "value")) return;
      state.byValue = id === "value";
      draw(true);
      sync();
      $("board").scrollIntoView({ block: "nearest" });
    };
  }
  $("copy").onclick = async () => {
    sync();
    try {
      await navigator.clipboard.writeText(location.href);
      put("shared", "Link copied");
    } catch {
      put("shared", "Copy the address above.");
    }
  };
  $("math").onclick = () => {
    $("ledger").open = true;
    $("ledger-title").focus({ preventScroll: true });
    $("ledger").scrollIntoView({ block: "start" });
  };
  render();
}
