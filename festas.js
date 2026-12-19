// KASAKA · Aparência de Natal e Ano Novo.
// Liga-se sozinha de 1 de dezembro a 6 de janeiro (hora de Luanda) e desliga-se depois, sem mexer no site.
//   1–25 dez: Natal · 26 dez–6 jan: Ano Novo.
// Para ver antes: ?festas=natal ou ?festas=anonovo  ·  para desligar: ?festas=off
(() => {
  const forced = new URLSearchParams(location.search).get("festas");
  const [m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Luanda", month: "numeric", day: "numeric" })
    .formatToParts(new Date()).filter((p) => p.type !== "literal").map((p) => +p.value);
  let mode = m === 12 && d <= 25 ? "natal" : (m === 12 || (m === 1 && d <= 6)) ? "anonovo" : null;
  if (forced === "off") mode = null;
  else if (forced === "natal" || forced === "anonovo") mode = forced;
  if (!mode) return;

  const now = new Date();
  const year = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TXT = {
    natal: ["Boas Festas!", "A equipa KASAKA deseja-lhe um Natal feliz e em paz."],
    anonovo: [`Feliz ${year}!`, "Obrigado por estar connosco. Vem aí um grande ano."],
  }[mode];

  const css = `
.fx-bar{position:relative;z-index:21;display:flex;align-items:center;justify-content:center;gap:12px;padding:9px 46px;
  background:linear-gradient(90deg,#7a1f1f,#b8862b 50%,#1d6b4f);color:#fff;font:600 14px/1.35 Poppins,system-ui,sans-serif;text-align:center}
.fx-anonovo.fx-bar{background:linear-gradient(90deg,#0b2545,#3a2a7a 50%,#b8862b)}
.fx-bar b{font-weight:700;color:#ffe9a8;white-space:nowrap}
.fx-bar button{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:34px;height:34px;border:0;border-radius:50%;
  background:rgba(255,255,255,.15);color:#fff;font-size:18px;line-height:1;cursor:pointer}
.fx-bar button:focus-visible{outline:2px solid #ffe9a8;outline-offset:2px}
.fx-lights{position:absolute;left:0;right:0;bottom:-11px;height:16px;pointer-events:none;overflow:hidden;
  background:radial-gradient(circle at 50% 2px,rgba(255,255,255,.35) 1px,transparent 1.5px) 0 0/34px 6px repeat-x}
.fx-lights i{position:absolute;top:3px;width:8px;height:11px;border-radius:50% 50% 45% 45%;box-shadow:0 0 8px currentColor;background:currentColor}
.fx-lights i:nth-child(4n+1){color:#ff6b5b}.fx-lights i:nth-child(4n+2){color:#ffd166}.fx-lights i:nth-child(4n+3){color:#00d8a4}.fx-lights i:nth-child(4n){color:#4da3ff}
@keyframes fx-blink{50%{opacity:.35;box-shadow:none}}
.fx-on .fx-lights i{animation:fx-blink 1.6s ease-in-out infinite}
.fx-sky{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}
.fx-sky span{position:absolute;top:-30px;color:#ffe08a;opacity:.85;text-shadow:0 0 8px rgba(255,224,138,.8)}
@keyframes fx-fall{to{transform:translateY(var(--y)) rotate(200deg);opacity:0}}
.fx-on .fx-sky span{animation:fx-fall var(--t) linear var(--d) infinite}
.hero>*:not(.fx-sky){position:relative;z-index:1}
.fx-burst{position:fixed;inset:0;pointer-events:none;z-index:50}
.fx-burst i{position:absolute;width:8px;height:14px;border-radius:2px;opacity:0}
@keyframes fx-pop{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r))}}
.fx-burst i{animation:fx-pop 1.8s cubic-bezier(.15,.7,.3,1) var(--d) forwards}
@media(max-width:600px){.fx-bar{font-size:13px;padding:8px 44px 8px 14px;text-align:left}}
@media(prefers-reduced-motion:reduce){.fx-on .fx-lights i,.fx-on .fx-sky span{animation:none}.fx-burst{display:none}}`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  if (!calm) document.documentElement.classList.add("fx-on");

  // Faixa no topo (pode fechar-se; fica fechada nesta época).
  const key = `kasaka-festas-${mode}-${year}`;
  let closed = false;
  try { closed = localStorage.getItem(key) === "1"; } catch { /* sem armazenamento */ }
  const nav = document.querySelector(".nav");
  if (!closed && nav) {
    const bar = document.createElement("div");
    bar.className = `fx-bar fx-${mode}`;
    bar.setAttribute("role", "note");
    const icon = mode === "natal" ? "🎄" : "✨";
    const strong = document.createElement("b");
    strong.textContent = `${icon} ${TXT[0]}`;
    const span = document.createElement("span");
    span.textContent = TXT[1];
    const x = document.createElement("button");
    x.type = "button";
    x.setAttribute("aria-label", "Fechar mensagem de festas");
    x.textContent = "×";
    x.onclick = () => { bar.remove(); try { localStorage.setItem(key, "1"); } catch { /* sem armazenamento */ } };
    bar.append(strong, span, x);
    nav.before(bar);
  }

  // Luzes por baixo do menu.
  if (nav) {
    const lights = document.createElement("div");
    lights.className = "fx-lights";
    lights.setAttribute("aria-hidden", "true");
    const n = Math.ceil(innerWidth / 34) + 2;
    for (let i = 0; i < n; i++) {
      const b = document.createElement("i");
      b.style.left = `${i * 34 + 13}px`;
      b.style.animationDelay = `${(i % 5) * 0.3}s`;
      lights.appendChild(b);
    }
    nav.appendChild(lights);
  }

  // Estrelas douradas a cair devagar, só na primeira secção.
  const hero = document.querySelector(".hero");
  if (hero && !calm) {
    const sky = document.createElement("div");
    sky.className = "fx-sky";
    sky.setAttribute("aria-hidden", "true");
    const marks = mode === "natal" ? ["✦", "✧", "❄", "★"] : ["✦", "✧", "★", "•"];
    const count = innerWidth < 600 ? 12 : 22;
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.textContent = marks[i % marks.length];
      s.style.left = `${(i * 97) % 100}%`;
      s.style.fontSize = `${10 + (i * 7) % 12}px`;
      s.style.setProperty("--t", `${9 + (i * 3) % 8}s`);
      s.style.setProperty("--d", `${-((i * 1.7) % 12)}s`);
      s.style.setProperty("--y", `${hero.offsetHeight + 60}px`);
      sky.appendChild(s);
    }
    hero.prepend(sky);
  }

  // Ano Novo: uma chuva de papelinhos ao abrir a página, uma vez por visita.
  if (mode === "anonovo" && !calm) {
    let shown = false;
    try { shown = sessionStorage.getItem("kasaka-confetes") === "1"; sessionStorage.setItem("kasaka-confetes", "1"); } catch { /* sem armazenamento */ }
    if (!shown) {
      const burst = document.createElement("div");
      burst.className = "fx-burst";
      burst.setAttribute("aria-hidden", "true");
      const colors = ["#ffd166", "#00d8a4", "#4da3ff", "#ff6b5b", "#ffffff"];
      for (let i = 0; i < 60; i++) {
        const c = document.createElement("i");
        c.style.left = "50%";
        c.style.top = "38%";
        c.style.background = colors[i % colors.length];
        const a = (i / 60) * Math.PI * 2, r = 180 + (i * 37) % 260;
        c.style.setProperty("--x", `${Math.cos(a) * r}px`);
        c.style.setProperty("--y", `${Math.sin(a) * r + 220}px`);
        c.style.setProperty("--r", `${(i * 53) % 720}deg`);
        c.style.setProperty("--d", `${(i % 6) * 0.04}s`);
        burst.appendChild(c);
      }
      document.body.appendChild(burst);
      setTimeout(() => burst.remove(), 2600);
    }
  }
})();
