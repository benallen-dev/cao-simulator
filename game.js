const DEMANDS = [
  { t: "3% wage increase", w: "a 3% raise to keep up with inflation", d: "Inflation was 4%. This is honestly a pay cut.", v: 120 },
  { t: "Travel cost compensation", w: "a bit of help paying for their commute", d: "€0.23 per km so people can afford to get to work.", v: 60 },
  { t: "36-hour work week", w: "a slightly shorter work week", d: "Same pay, a bit more time for family and naps.", v: 150 },
  { t: "Pension top-up", w: "a pension they could actually retire on", d: "So retirement isn't just 'vibes'.", v: 110 },
  { t: "Working coffee machine", w: "a working coffee machine ☕", d: "It has been broken since 2019.", v: 15 },
  { t: "Training budget", w: "a little budget to learn new skills", d: "€500 per person per year to learn new skills.", v: 70 },
  { t: "Extra parental leave", w: "two more weeks with their newborns 👶", d: "Two more weeks for new parents.", v: 90 },
  { t: "Home office allowance", w: "€2 a day for internet and tea bags", d: "€2 a day for internet and tea bags.", v: 40 },
];
const EXTRA_DEMANDS = [
  { t: "Compensation for the delay", w: "to be compensated for your stalling", d: "You kept us waiting, so the waiting costs extra now.", v: 50 },
  { t: "An actual meeting schedule", w: "an actual meeting schedule", d: "Paid prep time so 'studying it' has a deadline.", v: 30 },
  { t: "Union consultation hours", w: "some time to talk to you", d: "Paid hours for reps to keep chasing you.", v: 40 },
  { t: "Better meeting snacks", w: "some stroopwafels at the meetings 🧇", d: "If we're stuck here forever, we want stroopwafels.", v: 20 },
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
const BOSS_LINES = {
  insult: ["I'll let the press handle this one. 📰", "No comment. Well, one comment. A mean one.", "My PR team will explain why you're wrong."],
  refuse: ["No.", "Absolutely not. Next!", "Hmm, let me think... no. 🙅"],
  stall: ["We need to study this. Thoroughly. For a while. 🐌", "Let's form a committee to discuss forming a committee.", "Great point! Let's circle back. Sometime. Eventually."],
  bamboozle: ["Instead, how about {perk}? Pretty generous, right? 😏", "Hear me out: {perk}! Basically the same thing.", "Forget that. I'm offering {perk}! You're welcome."],
  scabs: ["Oh, don't worry, I've found some... alternative staff. 🧹", "My nephew's friends can do your jobs for half."],
  rto: ["Maybe we should all come back to the office. Five days a week. 🏢", "Funny, I was just thinking about everyone's commute..."],
  lawyers: ["Excuse me, I need to make a quick call to my lawyers. 📞", "Let me introduce my friends in very expensive suits."],
  rush: ["Get me lawyers. ANY lawyers. NOW! 🚨", "Is there a lawyer in the building?! I'll pay extra!"],
  sue: ["See you in court! ⚖️", "My lawyers say this strike is illegal. Probably."],
};
function bossSay(txt) {
  const b = $("bossBubble");
  b.textContent = txt;
  b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
}
function offerLine(pct) {
  const p = Math.round(pct * 100);
  if (p >= 100) return "Fine, you get everything. Don't tell the shareholders. 🤫";
  if (p >= 70) return `I can do ${p}%. That's very generous of me.`;
  if (p >= 30) return `How about ${p}%? Take it or leave it.`;
  return `I'm offering ${p}%. Generous, I know. 🎩`;
}

let s;
const $ = (id) => document.getElementById(id);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function reset() {
  s = { worst: null, ctx: null, round: 0, anger: 0, saved: 0, demanded: 0, lawyerCost: 0, staff: 100, legal: 0, scabs: 0, stalls: 0, bamboozles: 0,
        rtoDiscount: 1, strike: false, finalOffers: 0, sued: false, over: false,
        queue: DEMANDS.map((d) => ({ ...d })) };
  $("log").innerHTML = "";
  $("end").classList.add("hidden");
  document.body.classList.remove("striking");
  say("Hi boss! We have some reasonable requests. 😊");
  bossSay("Welcome! Let's keep this short. ⏱️");
  render();
}

function demand() {
  if (s.strike) {
    const left = s.queue.slice(s.round);
    const list = left.length ? left : [s.queue[s.queue.length - 1]];
    return { t: `Everything still on the table (${list.length} demand${list.length === 1 ? "" : "s"})`,
             d: list.map((x) => x.t).join(", "), v: Math.round(list.reduce((sum, x) => sum + x.v, 0) * 1.2) };
  }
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
function popup(html) {
  $("popupBody").innerHTML = html;
  $("popup").classList.remove("hidden");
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
  s.ctx = { a, d, pct };
  if (a === "offer") bossSay(offerLine(pct));
  else if (a === "lawyers" && s.strike) bossSay(pick(BOSS_LINES.rush));
  else if (a !== "bamboozle" && BOSS_LINES[a]) bossSay(pick(BOSS_LINES[a]));
  if (s.strike) {
    if (a === "sue") return sue();
    if (a === "lawyers") {
      s.saved -= 50; s.legal += 25; s.lawyerCost += 50;
      log(`💼 Hired lawyers at last-minute rush rates. Legal power +25 (-€50k). They bill by the nanosecond.`);
      say("Oh, NOW you're calling lawyers? Bold. 😏");
      return render();
    }
    if (a !== "offer") return;
    s.demanded += d.v;
    return finalOffer(pct, d);
  }

  s.rtoDiscount = 1;
  if (a !== "lawyers" && a !== "stall") s.demanded += d.v;
  switch (a) {
    case "offer": {
      const saved = Math.round(d.v * (1 - pct));
      s.saved += saved;
      anger = pct >= 1 ? -10 : Math.round((1 - pct) * 45 - 5);
      log(`📝 Offered ${Math.round(pct * 100)}% on <b>${d.t}</b>. Saved €${saved}k.`);
      break;
    }
    case "insult":
      s.saved += d.v; anger = 35; s.insults = (s.insults || 0) + 1;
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
      s.ctx.perk = fake;
      bossSay(pick(BOSS_LINES.bamboozle).replace("{perk}", fake));
      const caught = Math.random() < 0.35 + s.bamboozles * 0.2;
      s.bamboozles++;
      const saved = Math.round(d.v * 0.9);
      s.saved += saved;
      if (caught) {
        anger = 30 + s.bamboozles * 10 + Math.round(s.anger * 0.2);
        log(`🎁 Offered <b>${fake}</b> instead of <b>${d.t}</b>. They saw right through it, and they're extra furious you tried to trick them. Saved €${saved}k.`);
        say(`${fake}?! You tried to TRICK us? Now we're really mad. 🤬`);
        return next(anger, true, true);
      }
      anger = 6;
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
      s.saved += Math.round(d.v * 0.5); anger = 18; s.staff -= 3; s.rtoDiscount = 0.75; s.rtos = (s.rtos || 0) + 1;
      bus();
      log(`🏢 Threatened return-to-office. Saved €${Math.round(d.v * 0.5)}k, the next demand shrinks, and 3% of staff quietly left.`);
      break;
    case "lawyers":
      s.saved -= 20; s.legal += 25; s.lawyerCost += 20; anger = 3;
      log(`💼 Hired lawyers in very shiny shoes. Legal power +25 (-€20k).`);
      say("Oh, are those... lawyers? 😐");
      return next(anger, false, true);
    default: return;
  }
  next(anger, true);
}

function next(anger, advance, quiet) {
  if (s.ctx && anger > (s.worst?.anger ?? 0)) s.worst = { ...s.ctx, anger };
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
  log(`✊ <b>THE UNION IS ON STRIKE.</b> Every remaining demand is now on the table. You get one final offer.`);
  s.staff -= 5; bus();
  log(`🚌 5% of staff used the strike to find a job somewhere nicer.`);
  if (s.legal === 0) popup(`
    <h2>⚖️ Psst, boss...</h2>
    <p>You're thinking of suing to ban the strike? Bold. But you have <b>zero legal power</b>, so the judge will laugh you out of court.</p>
    <p>You can still hire lawyers now, but at <b>last-minute rush rates</b>: <b>€50k</b> instead of €20k. 💼💸</p>`);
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
  if (pct >= 0.8) {
    s.saved += saved;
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
  let quit = Math.max(5, Math.round((0.8 - pct) * 120));
  s.saved += saved;
  const cushion = Math.min(15, s.scabs * 5);
  quit = Math.max(0, quit - cushion);
  s.staff -= quit;
  bus();
  log(`📝 Final offer of ${Math.round(pct * 100)}%. ${quit}% of staff waved goodbye and got on the bus. 🚌👋`);
  end(`Your final offer flopped. ${quit}% of the workforce quit.`);
}

function newspaper(lost, score) {
  const lostPct = 100 - s.staff;
  let head;
  if (!s.strike && s.anger < 40) head = "Surprisingly Civil CAO Talks End Without Drama";
  else if (!s.strike) head = "Union Grumbles As Stingy CAO Squeaks Through";
  else if (lostPct <= 5) head = "Strike Ends As Boss Finally Coughs Up";
  else if (lostPct < 40) head = `Strike Ends; ${lost} Workers Hop On Bus Out of Town`;
  else head = `MASS EXODUS: ${lost} Staff Quit, Boss Spotted Answering Phones Himself`;

  const unionQuotes = s.anger < 30
    ? ["Honestly? That went better than expected. We might even bring cake next time. 🎂",
       "We're cautiously optimistic. Emphasis on cautiously."]
    : s.anger < 70
    ? ["We got some of what we asked for, and a lot of what we didn't. Like headaches.",
       "Let's just say we've started a savings jar for next year's protest signs."]
    : ["We've never seen anything like it. And we once negotiated with a pigeon.",
       "Our members are furious. One of them wrote a whole folk song about it. It has 14 verses.",
       "If he offers us a pizza party ever again, we're bringing our own pineapple. On principle."];

  const employees = [
    ["Gerda, accounts payable", "Wait, there were negotiations? I thought the picket line was a fun run."],
    ["Henk, warehouse", "I just want to know if the coffee machine is fixed. It's not. Is it? It's not."],
    ["Priya, IT support", "I've been resetting the boss's password for 3 weeks. I know everything. I'm saying nothing."],
    ["Bas, intern", "Is 'unpaid' a salary bracket? Asking for me."],
    ["Fatima, customer service", "I'm the only one left on the phones. Hold music is now my personality."],
  ];
  const say1 = (who, lines) => employees.push([who, pick(lines)]);
  if (s.scabs) say1("Kevin, \"temporary\" hire", [
    "I was told this was a cooking class. Why am I driving a forklift?",
    "First day on the job! Also possibly last. What's a 'picket line'?",
    "They gave me a lanyard. Nobody gave me instructions. I've been guarding a stapler for six hours.",
    "I'm not a scab, I'm a 'flexible talent solution'. That's what the poster said.",
  ]);
  if (s.bamboozles) say1("Joop, sales", [
    "Free fruit Fridays! I've had one banana. It was a photo of a banana.",
    "The pizza party was one Margherita. For 375 people. I got a crust.",
    "The 'unlimited vacation' has a form. The form has a form. I'm still on page 3.",
    "Got my company hoodie! It says 'Proud To Be Here' and it's size XXS.",
  ]);
  if (s.stalls) say1("Annemiek, HR", [
    "The committee studying the study committee is very busy, thank you.",
    "We've scheduled a meeting to discuss when to schedule a meeting. It's in Q3.",
    "Our findings so far: more research is needed. Exciting times.",
    "I've made 14 PowerPoints about this. Nobody has opened them. Not even me.",
  ]);
  if (s.legal) say1("Ruud, reception", [
    "Lots of men in shiny shoes lately. They took all the biscuits.",
    "One of the lawyers asked me to sign an NDA about the coffee. It doesn't even work.",
    "They billed us for the time they spent waiting for the elevator.",
    "I asked a lawyer for directions and got an invoice.",
  ]);
  if (s.rtos) say1("Dirk, logistics", [
    "I sold my car for the remote job. Now I bike 40 km to an office with no coffee.",
    "Back in the office! My desk is now a beanbag. The beanbag is wet.",
    "Return to office? The office returned to me: as a leak in the ceiling.",
  ]);
  if (s.sued) say1("Mieke, legal department", [
    "I was not consulted. I would have said 'please don't'.",
    "The judge asked if the boss was serious. I couldn't answer, I was laughing too hard.",
  ]);
  if (s.insults) say1("Sanne, marketing", [
    "I spent three years building our brand. He spent 30 seconds wrecking it in a newspaper.",
    "Our Instagram comments are now 90% clown emojis. 🤡",
  ]);
  const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
  const specials = shuffle(employees.slice(5));
  const regulars = shuffle(employees.slice(0, 5));
  const picks = specials.length ? [specials[0], regulars[0]] : regulars.slice(0, 2);

  let photo, caption, img;
  if (!s.strike && s.anger < 40) [img, photo, caption] = ["civil", "🤝🎩👷☕", "Boss and union shake hands. Coffee machine still broken."];
  else if (!s.strike) [img, photo, caption] = ["grumble", "🎩😏 💼 😒👷", "Negotiators leave the building with very different facial expressions."];
  else if (lostPct <= 5) [img, photo, caption] = ["settled", "🎩💸 ✊👷👷✊", "Boss reluctantly reaches for his wallet as picketers cheer."];
  else if (lostPct < 40) [img, photo, caption] = ["bus", "🏢 🚌💨 👋👋", "Former employees wave goodbye from the 8:15 bus."];
  else [img, photo, caption] = ["exodus", "🎩📞📞📞😰", "The CEO, pictured answering the customer service line."];

  return `
    <div class="newspaper">
      <div class="masthead">📰 THE DAILY BOARDROOM <small>Price: one fair wage</small></div>
      <h3>${head}</h3>
      <figure class="photo">
        <img src="images/${img}.svg" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'), { className: 'emoji', textContent: '${photo}' }))" />
        <figcaption>${caption}</figcaption>
      </figure>
      <p class="byline">Final tally: ${score} points of corporate cunning</p>
      <p><b>Union spokesperson:</b> "${pick(unionQuotes)}"</p>
      ${picks.map(([who, q]) => `<p><b>${who}:</b> "${q}"</p>`).join("")}
    </div>`;
}

function psst() {
  const w = s.worst;
  if (!w) return "Psst: the workers just wanted a working coffee machine. And you actually listened. ☕";
  const what = w.d.w || w.d.t.toLowerCase();
  const did = {
    offer: `offered them ${Math.round(w.pct * 100)}%`,
    insult: "trashed them in the newspaper",
    refuse: "just said no",
    stall: "formed a committee to study it",
    bamboozle: `tried to fob them off with ${w.perk}`,
    scabs: "hired scabs instead",
    rto: "threatened to drag everyone back to the office",
    lawyers: "called your lawyers",
  }[w.a] || "made it weird";
  return `Psst: the workers just wanted ${what}. Instead, you ${did}. 🙃`;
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
  const strikeCost = s.strike ? 120 : 0;
  const score = Math.round(s.saved - inefficiency - scabPenalty - angerPenalty - strikeCost);
  const villainy = s.demanded ? (s.saved + s.lawyerCost) / s.demanded : 0;
  const lostPct = 100 - s.staff;
  const base = [
    [0.75, "🦹 Supreme Overlord of Austerity"],
    [0.55, "🐍 Certified Labor Supervillain"],
    [0.35, "🎩 Monocle-Polishing Tycoon"],
    [0.15, "🧾 Mildly Stingy Middle Manager"],
    [-Infinity, "🧁 Basically a Softie"],
  ].find(([min]) => villainy >= min)[1];
  const title = lostPct >= 40 ? `🤡 You Played Yourself (${base.replace(/^\S+ /, "")}, but alone)`
    : lostPct >= 15 ? `${base}... who kinda played himself 🤡`
    : base;
  setTimeout(() => {
    $("title").textContent = title;
    $("summary").innerHTML = `
      <p>${reason}</p>
      <p>😈 Hard-ass rating: you denied <b>${Math.round(villainy * 100)}%</b> of what they asked for</p>
      <p>💰 Money saved: €${s.saved}k<br />
      👥 Staff remaining: ${staffText()}<br />
      🧹 Scab productivity penalty: -${scabPenalty}<br />
      😤 Lingering resentment: -${angerPenalty}${strikeCost ? `<br />
      ✊ Production lost during the strike: -€${strikeCost}k` : ""}</p>
      <div class="damage">
        <b>📉 Cost of losing ${lost} employee${lost === 1 ? "" : "s"}</b><br>
        🐢 Inefficiency (work piling up, overtime, chaos): -€${inefficiency}k<br>
        😡 Customer satisfaction: 8.4 → ${csat} ${stars}<br>
        📞 Customer complaints this year: ${complaints.toLocaleString()}
      </div>
      <p><small>${psst()}</small></p>`;
    const paper = $("endPaper");
    $("paperContent").innerHTML = newspaper(lost, score);
    paper.classList.remove("hidden", "spin"); void paper.offsetWidth; paper.classList.add("spin");
    $("endCard").classList.add("hidden");
    $("end").classList.remove("hidden");
  }, 1500);
}

function debugNewspapers() {
  const scenarios = [
    { name: "civil", strike: false, anger: 20, staff: 100 },
    { name: "grumble", strike: false, anger: 60, staff: 97, rtos: 1, stalls: 2 },
    { name: "settled", strike: true, anger: 100, staff: 95, legal: 25, sued: true },
    { name: "bus", strike: true, anger: 100, staff: 75, scabs: 2, bamboozles: 1 },
    { name: "exodus", strike: true, anger: 100, staff: 40, insults: 3, scabs: 1 },
  ];
  reset();
  const base = { ...s };
  document.body.innerHTML = `<h1 style="text-align:center">🐞 Newspaper debug</h1><div id="debugGrid"></div>`;
  const grid = $("debugGrid");
  for (const sc of scenarios) {
    s = { ...base, ...sc };
    const lost = HEADCOUNT - Math.round((HEADCOUNT * s.staff) / 100);
    const cell = document.createElement("div");
    cell.innerHTML = `<h3>${sc.name} (lost ${lost})</h3>${newspaper(lost, 123)}`;
    grid.appendChild(cell);
  }
}

function render() {
  const d = demand();
  const total = s.queue.length;
  const n = Math.min(s.round + 1, total);
  $("demandTitle").textContent = s.strike ? `🪧 Final offer: ${d.t} (€${d.v}k)` : `Demand #${n}: ${d.t} (€${d.v}k)`;
  $("demandDesc").textContent = s.strike ? `${d.d}. They need at least ~80% or people start leaving. Offers left: ${s.finalOffers}` : d.d;
  const bar = $("angerBar");
  bar.style.width = s.anger + "%";
  bar.style.background = s.anger < 35 ? "#7bdcb5" : s.anger < 70 ? "#ffd166" : "#ff6b6b";
  $("repFace").textContent = s.anger < 35 ? "🙂" : s.anger < 70 ? "😠" : "🤬";
  $("rep").classList.toggle("mad", s.anger >= 50);
  $("saved").textContent = `€${s.saved}k`;
  $("staff").textContent = staffText();
  $("legal").textContent = s.legal;
  $("round").textContent = `${n}/${total}`;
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
$("popupOk").addEventListener("click", () => $("popup").classList.add("hidden"));
$("toReport").addEventListener("click", () => {
  $("endPaper").classList.add("hidden");
  $("endCard").classList.remove("hidden");
});
reset();
if (new URLSearchParams(location.search).has("debug")) debugNewspapers();
