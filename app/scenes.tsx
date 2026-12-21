"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Warehouse } from "lucide-react";
import { HeadlightMist } from "./headlight-mist";
import { Ignition } from "./ignition";

const staticCarQuery = "(max-width: 45rem), (hover: none), (prefers-reduced-motion: reduce)";

type Phase = "loading" | "driving" | "parked";

export function HeroCar() {
  const intro = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [lit, setLit] = useState(false);
  const [visible, setVisible] = useState(true);
  const [staticCar, setStaticCar] = useState(false);

  function park() {
    setLit(true);
    setPhase("parked");
  }

  useEffect(() => {
    const scene = stage.current;
    if (!scene) return;

    const motion = window.matchMedia(staticCarQuery);
    function updateMotion() {
      setStaticCar(motion.matches);
      if (motion.matches) park();
    }
    updateMotion();
    motion.addEventListener("change", updateMotion);

    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });
    observer.observe(scene);
    return () => {
      motion.removeEventListener("change", updateMotion);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const video = film.current;
    const dialog = intro.current;
    if (!video || phase !== "loading" || window.matchMedia(staticCarQuery).matches) return;

    // Buffer during the logo intro. Closing the dialog also covers Escape and skip.
    if (!video.src || video.error) {
      video.src = "/media/coupe-arrival.mp4";
    } else {
      video.currentTime = 0;
    }

    function start() {
      setPhase("driving");
    }
    if (dialog?.open) dialog.addEventListener("close", start, { once: true });
    else start();
    return () => dialog?.removeEventListener("close", start);
  }, [phase]);

  useEffect(() => {
    const video = film.current;
    if (!video || phase !== "driving") return;

    // Always return to the interactive still if autoplay fails or the stream stalls.
    let active = true;
    const timeout = window.setTimeout(park, 6500);
    video.play().catch(() => {
      if (active) park();
    });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      video.pause();
    };
  }, [phase]);

  function replay() {
    intro.current?.showModal();
    setLit(false);
    setPhase("loading");
  }

  return (
    <>
      <Ignition dialog={intro} />
      <div className="hero-art" data-lit={phase === "parked" && lit} data-phase={phase}>
        <div className="camera" ref={stage} aria-hidden="true">
          <div className="chassis">
            <div className="exposure">
              <img src="/media/coupe-purple.webp"
                srcSet="/media/coupe-purple-1140.webp 1140w, /media/coupe-purple.webp 1774w"
                sizes="(max-width: 720px) 111vw, (max-width: 1024px) and (orientation: portrait) 103vw, 65vw"
                alt="" width="1774" height="887" fetchPriority="high" />
              <img className="lamps-off" src="/media/coupe-off.webp"
                srcSet="/media/coupe-off-1140.webp 1140w, /media/coupe-off.webp 1774w"
                sizes="(max-width: 720px) 111vw, (max-width: 1024px) and (orientation: portrait) 103vw, 65vw" alt="" width="1774" height="887" />
              <span className="lens-light" />
            </div>
            <video ref={film} className="arrival" muted playsInline preload="auto"
              width="1600" height="800"
              onTimeUpdate={event => {
                if (phase === "driving" && event.currentTarget.currentTime >= 1.85) setLit(true);
              }}
              onEnded={park} onError={park} />
            <HeadlightMist active={visible && lit && !staticCar && phase === "parked"} />
          </div>
        </div>
        {phase !== "loading" && (
          <div className="scene-controls">
            {!staticCar && <button className="replay" type="button" aria-label="Repetă animația" title="Repetă animația"
              onClick={replay} disabled={phase === "driving"}>
              <RotateCcw aria-hidden="true" size={18}/><span>Repetă animația</span>
            </button>}
            <button type="button" className="light-control" role="switch" aria-checked={lit} disabled={phase === "driving"}
              aria-label="Faruri" title={lit ? "Stinge farurile" : "Aprinde farurile"}
              onClick={() => setLit((value) => !value)}>
              <span className="lamp-icon" aria-hidden="true"><i /><i /><i /></span>
              Faruri
              <span className="light-toggle" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function Shutter({ side }: { side: "left" | "right" }) {
  return (
    <span className={"bay bay-" + side} aria-hidden="true">
      <span className="shutter">
        <img src="/media/atelier-rofa.webp"
          srcSet="/media/atelier-rofa-820.webp 820w, /media/atelier-rofa.webp 1550w"
          sizes="(max-width: 850px) 100vw, 55vw" width="1550" height="872" loading="lazy" alt="" />
      </span>
    </span>
  );
}

export function Workshop() {
  const garage = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const manual = useRef(false);

  useEffect(() => {
    const target = garage.current;
    if (!target) return;
    setReady(true);
    if (!("IntersectionObserver" in window)) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.intersectionRatio < 0.55 || manual.current || reduceMotion.matches) return;
      timer = window.setTimeout(() => {
        if (!manual.current && !reduceMotion.matches) setOpen(true);
        observer.disconnect();
      }, 520);
    }, { threshold: 0.55 });
    observer.observe(target);
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, []);

  return (
    <figure className="workshop" ref={garage} data-open={open}>
      <div className="garage-frame">
        <img className="garage-image" src="/media/atelier-deschis.webp"
          srcSet="/media/atelier-deschis-820.webp 820w, /media/atelier-deschis.webp 1550w"
          sizes="(max-width: 850px) 100vw, 55vw" width="1550" height="872" loading="lazy"
          alt={open ? "Atelierul ROFA cu porțile deschise, două mașini și un elevator." :
            "Fațada grafit a atelierului ROFA, cu porțile închise și intrare violet."} />
        <Shutter side="left" />
        <Shutter side="right" />
      </div>
      <figcaption>
        <span>Concept vizual ROFA</span>
        {ready && (
          <button type="button" aria-expanded={open} className="door-control" onClick={() => {
            manual.current = true;
            setOpen((value) => !value);
          }}>
            <Warehouse size={18} aria-hidden="true" />{open ? "Închide porțile" : "Deschide porțile"}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
