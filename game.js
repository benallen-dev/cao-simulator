const DEMANDS = [
  { t: "3% wage increase", d: "Inflation was 4%. This is honestly a pay cut.", v: 120 },
  { t: "Travel cost compensation", d: "€0.23 per km so people can afford to get to work.", v: 60 },
  { t: "36-hour work week", d: "Same pay, a bit more time for family and naps.", v: 150 },
  { t: "Pension top-up", d: "So retirement isn't just 'vibes'.", v: 110 },
  { t: "Working coffee machine", d: "It has been broken since 2019.", v: 15 },
  { t: "Training budget", d: "€500 per person per year to learn new skills.", v: 70 },
  { t: "Extra parental leave", d: "Two more weeks for new parents.", v: 90 },
  { t: "Home office allowance", d: "€2 a day for internet and tea bags.", v: 40 },
];
const EXTRA_DEMANDS = [
  { t: "Compensation for the delay", d: "You kept us waiting, so the waiting costs extra now.", v: 50 },
  { t: "An actual meeting schedule", d: "Paid prep time so 'studying it' has a deadline.", v: 30 },
  { t: "Union consultation hours", d: "Paid hours for reps to keep chasing you.", v: 40 },
  { t: "Better meeting snacks", d: "If we're stuck here forever, we want stroopwafels.", v: 20 },
];

const REP_LINES = [
  [0, ["Thank you! That's genuinely fair. 😊", "Wow, a reasonable boss? We'll take it!", "Our members will be happy with this. 🙌"]],
  [10, ["Hmm, it's a start, we suppose. 🙂", "Not great, but we can work with that.", "Okay... we'll keep talking."]],
  [25, ["That's pretty disappointing. 😕", "Our members aren't thrilled with that.", "Really? That's all you've got?"]],
  [Infinity, ["Are you serious right now?! 😠", "That's insulting. Our members are NOT amused.", "We're printing the protest signs as we speak. 🪧"]],
];
const HEADLINES = [
  "CEO calls workers 'too fond of lunch breaks'",
  "Boss: 'Coffee is a privilege, not a right'",
  "CEO suggests staff 'just be richer'",
  "Executive claims union 'mostly vibes and sandwiches'",
  "Top hat man says pensions are 'very 1990s'",
  "CEO: 'In my day we worked for exposure'",
];
const SIGNS = ["Fair Pay! 🍞", "We Like Lunch!", "Fix the Coffee ☕", "Pensions 4 All", "36h = 💖", "Be Nice 🌈", "Respect! ✊"];

const FAKE_PERKS = [
  "Free Fruit Fridays 🍌", "a pizza party 🍕", "a heartfelt thank-you email 💌",
  "\"unlimited\" vacation 🏖️", "a ping-pong table 🏓", "Employee of the Month parking 🅿️",
  "a branded company hoodie 👕", "mandatory fun team-building 🎳",
];
let s;
const $ = (id) => document.getElementById(id);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function reset() {
  s = { round: 0, anger: 0, saved: 0, staff: 100, legal: 0, scabs: 0, stalls: 0, bamboozles: 0,
        rtoDiscount: 1, strike: false, finalOffers: 0, sued: false, over: false,
        queue: DEMANDS.map((d) => ({ ...d })) };
  $("log").innerHTML = "";
  $("end").classList.add("hidden");
  document.body.classList.remove("striking");
  say("Hi boss! We have some reasonable requests. 😊");
  render();
}

function demand() {
  const d = s.queue[Math.min(s.round, s.queue.length - 1)];
  return { ...d, v: Math.round(d.v * s.rtoDiscount) };
}

const HEADCOUNT = 375;
function staffText() {
  const pct = Math.max(0, s.staff);
  return `${Math.round((HEADCOUNT * pct) / 100)} (${pct}%)`;
}
function say(txt) { $("bubble").textContent = txt; }
function log(txt) {
  const el = document.createElement("div");
  el.innerHTML = txt;
  $("log").prepend(el);
}
function headline(txt) {
  $("headline").textContent = txt;
  $("news").classList.add("show");
  setTimeout(() => $("news").classList.remove("show"), 4400);
}
function bus() {
  const b = $("bus");
  b.classList.remove("go"); void b.offsetWidth; b.classList.add("go");
}

function react(delta) {
  say(pick(REP_LINES.find(([max]) => delta <= max)[1]));
}

function act(a) {
  if (s.over) return;
  const d = demand();
  const pct = +$("pct").value / 100;
  let anger = 0;

  if (s.strike) {
    if (a === "sue") return sue();
    if (a === "lawyers") {
      s.saved -= 50; s.legal += 25;
      log(`💼 Hired lawyers at last-minute rush rates. Legal power +25 (-€50k). They bill by the nanosecond.`);
      say("Oh, NOW you're calling lawyers? Bold. 😏");
      return render();
    }
    if (a !== "offer") return;
    return finalOffer(pct, d);
  }

  s.rtoDiscount = 1;
  switch (a) {
    case "offer": {
      const saved = Math.round(d.v * (1 - pct));
      s.saved += saved;
      anger = pct >= 1 ? -10 : Math.round((1 - pct) * 45 - 5);
      log(`📝 Offered ${Math.round(pct * 100)}% on <b>${d.t}</b>. Saved €${saved}k.`);
      break;
    }
    case "insult":
      s.saved += d.v; anger = 35;
      headline(pick(HEADLINES));
      log(`📰 You trashed them in the press instead of discussing <b>${d.t}</b>. Saved €${d.v}k.`);
      break;
    case "refuse":
      s.saved += d.v; anger = 28;
      log(`🙅 Flat-out refused <b>${d.t}</b>. Saved €${d.v}k.`);
      break;
    case "stall": {
      s.stalls++;
      anger = Math.round(3 + s.anger * 0.35 + s.stalls * 3);
      const extra = { ...pick(EXTRA_DEMANDS) };
      s.queue.push(extra);
      let msg = `🐌 "Studying" <b>${d.t}</b>. Nothing paid for now, but the union added <b>${extra.t}</b> to the list.`;
      if (Math.random() < 0.5) {
        const back = { ...d, t: `${d.t.replace(/ \(again.*\)$/, "")} (again, bigger)`, v: Math.round(d.v * 1.5),
          d: `Remember this one? It's back, and it grew while you were "studying" it.` };
        const at = Math.min(s.queue.length, s.round + 2 + Math.floor(Math.random() * 2));
        s.queue.splice(at, 0, back);
        msg += ` They'll also bring <b>${d.t}</b> back later, 50% bigger. 📈`;
      }
      log(msg);
      break;
    }
    case "bamboozle": {
      const fake = pick(FAKE_PERKS);
      const caught = Math.random() < 0.25 + s.bamboozles * 0.2;
      s.bamboozles++;
      const saved = Math.round(d.v * 0.9);
      s.saved += saved;
      if (caught) {
        anger = 32;
        log(`🎁 Offered <b>${fake}</b> instead of <b>${d.t}</b>. They saw right through it. Saved €${saved}k.`);
        say(`${fake}?! Do you think we were born yesterday? 🙄`);
        return next(anger, true, true);
      }
      anger = 2;
      log(`🎁 Offered <b>${fake}</b> instead of <b>${d.t}</b>. They bought it! Saved €${saved}k.`);
      say(`Ooh, ${fake}! That's... nice, I guess? 🤔`);
      return next(anger, true, true);
    }
    case "scabs": {
      const saved = Math.round(d.v * 0.8);
      s.saved += saved; s.scabs++; anger = 30;
      log(`🧹 Hired scabs to dodge <b>${d.t}</b>. Saved €${saved}k. They seem... enthusiastic?`);
      break;
    }
    case "rto":
      s.saved += Math.round(d.v * 0.5); anger = 18; s.staff -= 3; s.rtoDiscount = 0.75;
      bus();
      log(`🏢 Threatened return-to-office. Saved €${Math.round(d.v * 0.5)}k, the next demand shrinks, and 3% of staff quietly left.`);
      break;
    case "lawyers":
      s.saved -= 20; s.legal += 25; anger = 3;
      log(`💼 Hired lawyers in very shiny shoes. Legal power +25 (-€20k).`);
      say("Oh, are those... lawyers? 😐");
      return next(anger, false, true);
    default: return;
  }
  next(anger, true);
}

function next(anger, advance, quiet) {
  s.anger = Math.max(0, Math.min(100, s.anger + anger));
  if (advance) s.round++;
  if (s.anger >= 100) return startStrike();
  if (!quiet) react(anger);
  if (s.round >= s.queue.length) return end("The negotiation season is over!");
  render();
}

function startStrike() {
  s.strike = true; s.finalOffers = 1;
  document.body.classList.add("striking");
  $("parade").innerHTML = Array.from({ length: 14 }, () =>
    `<span style="animation-delay:${Math.random()}s"><small>${pick(SIGNS)}</small>👷</span>`).join("");
  say("That's it, we're on STRIKE! One last offer, boss. Make it count. ✊");
  log(`✊ <b>THE UNION IS ON STRIKE.</b> You get one final offer.`);
  if (s.legal === 0) log(`💡 <b>Tip:</b> suing with zero legal power is hopeless. You can still hire lawyers now, but they charge rush rates (€50k instead of €20k).`);
  render();
}

function sue() {
  if (s.sued) return;
  s.sued = true;
  const chance = Math.min(0.7, s.legal / 120);
  if (Math.random() < chance) {
    s.finalOffers++;
    headline("Judge grants delay! Union mildly inconvenienced");
    say("A court order?! Fine... but we're still not happy. 😤");
    log(`⚖️ Lawsuit worked (${Math.round(chance * 100)}% odds)! You get an extra offer round.`);
  } else {
    s.staff -= 15; bus();
    headline("Judge laughs CEO out of court");
    say("You tried to SUE us? Wow. Some folks are packing up. 🚌");
    log(`⚖️ Lawsuit failed (${Math.round(chance * 100)}% odds). 15% of staff quit in disgust.`);
  }
  render();
}

function finalOffer(pct, d) {
  s.finalOffers--;
  const saved = Math.round(d.v * (1 - pct));
  s.saved += saved;
  if (pct >= 0.8) {
    log(`📝 Final offer of ${Math.round(pct * 100)}%. The union accepts. Phew.`);
    return end("The union accepted your final offer. Strike over!");
  }
  if (s.finalOffers > 0) {
    const leave = Math.round((0.8 - pct) * 20);
    s.staff -= leave; if (leave) bus();
    say("Still not good enough. Try again! 😠");
    log(`📝 Offered ${Math.round(pct * 100)}%. Rejected. ${leave}% of staff left.`);
    return render();
  }
  let quit = Math.round((0.8 - pct) * 100);
  const cushion = Math.min(15, s.scabs * 5);
  quit = Math.max(0, quit - cushion);
  s.staff -= quit;
  bus();
  log(`📝 Final offer of ${Math.round(pct * 100)}%. ${quit}% of staff waved goodbye and got on the bus. 🚌👋`);
  end(`Your final offer flopped. ${quit}% of the workforce quit.`);
}

function end(reason) {
  s.over = true;
  s.staff = Math.max(0, s.staff);
  render();
  const staffFactor = s.staff / 100;
  const lost = HEADCOUNT - Math.round((HEADCOUNT * s.staff) / 100);
  const inefficiency = Math.max(0, Math.round(s.saved * (1 - staffFactor)));
  const csat = Math.max(1, 8.4 - (100 - s.staff) * 0.08 - s.scabs * 0.3).toFixed(1);
  const complaints = Math.round(lost * 12 + s.scabs * 40);
  const stars = "⭐".repeat(Math.round(csat / 2)) || "💀";
  const scabPenalty = s.scabs * 10;
  const angerPenalty = Math.round(s.anger / 2);
  const score = Math.round(s.saved - inefficiency - scabPenalty - angerPenalty);
  const titles = [
    [600, "🦹 Supreme Overlord of Austerity"],
    [400, "🐍 Certified Labor Supervillain"],
    [250, "🎩 Monocle-Polishing Tycoon"],
    [120, "🧾 Mildly Stingy Middle Manager"],
    [0, "🧁 Basically a Softie"],
    [-Infinity, "💸 Bankrupt by Your Own Pettiness"],
  ];
  const title = titles.find(([min]) => score >= min)[1];
  setTimeout(() => {
    $("title").textContent = title;
    $("summary").innerHTML = `
      <p>${reason}</p>
      <p>💰 Money saved: €${s.saved}k<br>
      👥 Staff remaining: ${staffText()}</p>
      <div class="damage">
        <b>📉 Cost of losing ${lost} employee${lost === 1 ? "" : "s"}</b><br>
        🐢 Inefficiency (work piling up, overtime, chaos): -€${inefficiency}k<br>
        😡 Customer satisfaction: 8.4 → ${csat} ${stars}<br>
        📞 Customer complaints this year: ${complaints.toLocaleString()}
      </div>
      <p>🧹 Scab productivity penalty: -${scabPenalty}<br>
      😤 Lingering resentment: -${angerPenalty}</p>
      <h2>Score: ${score}</h2>
      <p><small>Psst: the workers just wanted a working coffee machine. ☕</small></p>`;
    $("end").classList.remove("hidden");
  }, 1500);
}

function render() {
  const d = demand();
  const total = s.queue.length;
  const n = Math.min(s.round + 1, total);
  $("demandTitle").textContent = s.strike ? `🪧 Final offer: ${d.t}` : `Demand #${n}: ${d.t} (€${d.v}k)`;
  $("demandDesc").textContent = s.strike ? `They need at least ~80% or people start leaving. Offers left: ${s.finalOffers}` : d.d;
  const bar = $("angerBar");
  bar.style.width = s.anger + "%";
  bar.style.background = s.anger < 35 ? "#7bdcb5" : s.anger < 70 ? "#ffd166" : "#ff6b6b";
  $("repFace").textContent = s.anger < 35 ? "🙂" : s.anger < 70 ? "😠" : "🤬";
  $("rep").classList.toggle("mad", s.anger >= 50);
  $("saved").textContent = `€${s.saved}k`;
  $("staff").textContent = staffText();
  $("legal").textContent = s.legal;
  $("round").textContent = `${n}/${total}`;
  const stallAnger = Math.round(3 + s.anger * 0.35 + (s.stalls + 1) * 3);
  document.querySelector('[data-a="stall"]').textContent = `🐌 "We need to study this" (risk: ${stallAnger < 12 ? "low" : stallAnger < 25 ? "medium" : "high"})`;
  document.querySelectorAll("#actions button").forEach((b) => {
    const a = b.dataset.a;
    b.disabled = s.over || (s.strike ? !(a === "sue" || a === "lawyers") || s.sued : a === "sue");
  });
  document.querySelector('[data-a="lawyers"]').textContent = s.strike
    ? "🚨 Rush-hire lawyers (-€50k)"
    : "💼 Hire more lawyers (-€20k)";
  const odds = Math.round(Math.min(0.7, s.legal / 120) * 100);
  $("sueBtn").textContent = `⚖️ Sue to ban the strike (${odds}% odds)`;
  document.querySelector('[data-a="offer"]').disabled = s.over;
}

document.querySelectorAll("button[data-a]").forEach((b) => b.addEventListener("click", () => act(b.dataset.a)));
$("pct").addEventListener("input", (e) => ($("pctLabel").textContent = e.target.value + "%"));
$("again").addEventListener("click", reset);
reset();
