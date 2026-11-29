import React, {useEffect, useRef, useState} from "react";
import "./winter.css";

const motionQuery = "(prefers-reduced-motion: reduce)";

export default function WinterScene() {
  const canvas = useRef(null);
  const engine = useRef(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(() => window.matchMedia(motionQuery).matches);

  useEffect(() => {
    const media = window.matchMedia(motionQuery);
    const followPreference = event => setPaused(event.matches);
    media.addEventListener("change", followPreference);
    return () => media.removeEventListener("change", followPreference);
  }, []);

  useEffect(() => {
    let active = true;
    function showPoster() {
      engine.current?.dispose();
      engine.current = null;
      if (active) setReady(false);
    }
    import("./scene.js").then(({mountWinterScene}) => {
      if (!active) return;
      engine.current = mountWinterScene(canvas.current, showPoster);
      setReady(true);
    }).catch(showPoster);
    return () => {
      active = false;
      showPoster();
    };
  }, []);
  useEffect(() => {
    engine.current?.play(!paused);
  }, [paused, ready]);

  return <figure className="winter-display" aria-label="Зимова ялинка">
    <div className="winter-stage" role="img" aria-label="Святий Миколай у синій ризі із золотим посохом летить навколо засніженої ялинки. На верхівці сяє зірка, а внизу стоять подарунки.">
      {!ready && <img className="winter-poster" src="/winter-tree.webp" alt="" />}
      <canvas ref={canvas} aria-hidden="true" />
    </div>
    <figcaption className="winter-caption">
      <strong>Ялинка Святого Миколая</strong>
      {ready && <div className="winter-controls" role="group" aria-label="Керування ялинкою">
        <button type="button" aria-label="Повернути ялинку ліворуч" title="Повернути ліворуч" onClick={() => engine.current?.turn(-1)}>↶</button>
        <button type="button" className="winter-play" onClick={() => setPaused(value => !value)}>{paused ? "Продовжити політ" : "Пауза"}</button>
        <button type="button" aria-label="Повернути ялинку праворуч" title="Повернути праворуч" onClick={() => engine.current?.turn(1)}>↷</button>
      </div>}
    </figcaption>
  </figure>;
}

export function WinterQuestion() {
  return <details className="winter-question">
    <summary>Чому сніг білий, якщо крижинка прозора?</summary>
    <p>Один кристал льоду пропускає світло. У кучугурі промінь багато разів змінює напрямок на межах льоду й повітря. До очей разом повертаються різні кольори денного світла, і сніг здається білим.</p>
  </details>;
}
