import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const MOVES = {
  rock: { icon: "✊", beats: "scissors", key: "r" },
  paper: { icon: "✋", beats: "rock", key: "p" },
  scissors: { icon: "✌️", beats: "paper", key: "s" },
};
const WIN_SCORE = 5;

function judge(you, cpu) {
  if (you === cpu) return "draw";
  return MOVES[you].beats === cpu ? "you" : "cpu";
}

export default function App() {
  const [hands, setHands] = useState({ you: "rock", cpu: "rock" });
  const [score, setScore] = useState({ you: 0, cpu: 0 });
  const [message, setMessage] = useState("Pick your move");
  const [busy, setBusy] = useState(false);
  const root = useRef(null);
  const ctx = useRef(null);
  const locked = useRef(false);
  const over = score.you === WIN_SCORE || score.cpu === WIN_SCORE;

  // Intro animation + cleanup
  useEffect(() => {
    ctx.current = gsap.context(() => {
      gsap.from("h1", { y: -60, opacity: 0, duration: 0.8, ease: "bounce.out" });
      gsap.from(".you", { x: -200, opacity: 0, duration: 0.7, ease: "back.out" });
      gsap.from(".cpu", { x: 200, opacity: 0, duration: 0.7, ease: "back.out" });
    }, root);
    return () => ctx.current.revert();
  }, []);

  function play(choice) {
    if (locked.current || over) return;
    locked.current = true;
    setBusy(true);
    setHands({ you: "rock", cpu: "rock" });
    setMessage("Rock… paper… scissors…");
    const keys = Object.keys(MOVES);
    const cpu = keys[Math.floor(Math.random() * keys.length)];

    ctx.current.add(() => {
      gsap.timeline()
        .to(".hand", { y: -40, duration: 0.18, yoyo: true, repeat: 5, ease: "power1.inOut" })
        .add(() => {
          const result = judge(choice, cpu);
          setHands({ you: choice, cpu });
          setMessage(
            result === "draw" ? "It's a draw" : result === "you" ? "You win the round" : "Computer wins the round"
          );
          if (result !== "draw") {
            setScore((s) => ({ ...s, [result]: s[result] + 1 }));
            gsap.fromTo(`.${result}`, { scale: 1 }, { scale: 1.12, duration: 0.2, yoyo: true, repeat: 1 });
            const loser = result === "you" ? ".cpu" : ".you";
            gsap.fromTo(loser, { x: -12 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.2)" });
          }
          locked.current = false;
          setBusy(false);
        })
        .fromTo(".hand", { scale: 0.4 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" });
    });
  }

  function reset() {
    setScore({ you: 0, cpu: 0 });
    setHands({ you: "rock", cpu: "rock" });
    setMessage("Pick your move");
  }

  // Keyboard controls: R, P, S
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const found = Object.keys(MOVES).find((m) => MOVES[m].key === e.key.toLowerCase());
      if (found) play(found);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <main ref={root}>
      <h1>Rock Paper Scissors</h1>
      <p className="rule">First to {WIN_SCORE} wins the match</p>

      <section className="arena">
        {["you", "cpu"].map((side) => (
          <div key={side} className={`side ${side}`}>
            <h2>{side === "you" ? "You" : "Computer"}</h2>
            <div className="hand" aria-label={hands[side]}>
              <span>{MOVES[hands[side]].icon}</span>
            </div>
            <strong>{score[side]}</strong>
          </div>
        ))}
      </section>

      <p className="message" role="status">
        {over ? (score.you === WIN_SCORE ? "🏆 You won the match!" : "The computer won the match") : message}
      </p>

      {over ? (
        <button className="again" onClick={reset}>Play again</button>
      ) : (
        <div className="choices">
          {Object.entries(MOVES).map(([name, m]) => (
            <button key={name} onClick={() => play(name)} disabled={busy}>
              <span>{m.icon}</span>
              {name} ({m.key.toUpperCase()})
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
