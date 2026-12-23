import React, {useEffect, useRef, useState} from "react";
import "./winter.css";

import {useSky} from '../Atmosphere.jsx';

export default function WinterScene() {
  const canvas = useRef(null);
  const engine = useRef(null);
  const [ready, setReady] = useState(false);
  const {paused,pause,calm}=useSky();

  useEffect(() => {
    if (calm) return;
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
  }, [calm]);
  useEffect(() => {
    engine.current?.play(!paused);
  }, [paused, ready]);

  return <figure className="winter-display" aria-label="Зимова ялинка">
    <div className="winter-stage" role="img" aria-label="Святий Миколай визирає з-за ялинки, вітається, кладе цукерку в подарункову коробку, садить ведмедика та запускає дзиґу.">
      {(!ready || calm) && <img className="winter-poster" src="/winter-story.webp" alt="" />}
      <canvas ref={canvas} aria-hidden="true" />
    </div>
    <figcaption className="winter-caption">
      <strong>Ялинка Святого Миколая</strong>
      {ready && !calm && <div className="winter-controls" role="group" aria-label="Керування ялинкою">
        <button type="button" aria-label="Повернути ялинку ліворуч" title="Повернути ліворуч" onClick={() => engine.current?.turn(-1)}>↶</button>
        <button type="button" className="winter-play" onClick={() => pause(!paused)}>{paused ? "Продовжити анімацію" : "Пауза"}</button>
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
