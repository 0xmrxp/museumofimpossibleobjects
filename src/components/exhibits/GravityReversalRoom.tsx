// Interactive visitor experience for the Gravity Reversal Room exhibit.
"use client";

import { useEffect, useRef, useState } from "react";
import { claimExhibitScene, releaseExhibitScene } from "@/lib/exhibits/sceneGate";
import {
  createGravityReversalScene,
  type GravitySceneController,
} from "@/lib/exhibits/gravityReversal/scene";
import {
  defaultGravityReversalSpec,
  describeGravity,
  MAXIMUM_GRAVITY,
  MINIMUM_GRAVITY,
} from "@/lib/exhibits/gravityReversal/spec";

const guessChoices = [
  {
    id: "room",
    label: "The room and gravity are inverted",
    correct: true,
  },
  {
    id: "light",
    label: "The chair is lighter than air",
    correct: false,
  },
  {
    id: "camera",
    label: "Only the camera is upside down",
    correct: false,
  },
] as const;

type GuessId = (typeof guessChoices)[number]["id"];

// Render the exhibit canvas together with gravity guess and reveal controls.
export function GravityReversalRoom() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const sceneControllerRef = useRef<GravitySceneController | null>(null);
  const [gravity, setGravity] = useState(defaultGravityReversalSpec.gravity);
  const [reveal, setReveal] = useState(false);
  const [guess, setGuess] = useState<GuessId | null>(null);
  const [sceneStatus, setSceneStatus] = useState<"waiting" | "ready" | "error">(
    "waiting",
  );
  const gravityRef = useRef(gravity);
  const revealRef = useRef(reveal);

  // Create the WebGL scene only while this exhibit is visible. This keeps one
  // active 3D context on the page and avoids blank canvases on weaker GPUs.
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) {
      return;
    }

    let controller: GravitySceneController | null = null;
    let startTimer = 0;
    let startPending = false;

    const stopScene = () => {
      window.clearTimeout(startTimer);
      startPending = false;
      controller?.dispose();
      controller = null;
      sceneControllerRef.current = null;
      releaseExhibitScene(host);
      setSceneStatus("waiting");
    };

    const startScene = () => {
      if (controller || startPending) {
        return;
      }

      startPending = true;
      claimExhibitScene(host, stopScene);
      startTimer = window.setTimeout(() => {
        startPending = false;
        try {
          controller = createGravityReversalScene(host);
          sceneControllerRef.current = controller;
          controller.setGravity(gravityRef.current);
          controller.setReveal(revealRef.current);
          setSceneStatus("ready");
        } catch {
          controller = null;
          sceneControllerRef.current = null;
          setSceneStatus("error");
        }
      }, 800);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          startScene();
        } else {
          stopScene();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(host);

    // Some browsers miss observer transitions during fast anchor scrolling.
    // A light visibility check keeps the visible exhibit scene alive.
    const visibilityTimer = window.setInterval(() => {
      const bounds = host.getBoundingClientRect();
      const visibleHeight =
        Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0);
      const center = bounds.top + bounds.height / 2;
      const visible = visibleHeight > 300 && center > 0 && center < window.innerHeight;
      if (visible) {
        startScene();
      } else if (controller || startPending) {
        stopScene();
      }
    }, 1000);

    return () => {
      window.clearInterval(visibilityTimer);
      observer.disconnect();
      stopScene();
    };
  }, []);

  // Keep the deterministic scene synchronized with the visitor gravity control.
  const handleGravityChange = (nextGravity: number) => {
    setGravity(nextGravity);
    gravityRef.current = nextGravity;
    sceneControllerRef.current?.setGravity(nextGravity);
  };

  // Reveal mode exposes the supports and moves the camera to a wider view.
  const handleRevealChange = (nextReveal: boolean) => {
    setReveal(nextReveal);
    revealRef.current = nextReveal;
    sceneControllerRef.current?.setReveal(nextReveal);
  };

  // Reset returns the visitor to the original illusion viewpoint.
  const handleReset = () => {
    setReveal(false);
    revealRef.current = false;
    sceneControllerRef.current?.resetCamera();
  };

  const selectedGuess = guessChoices.find((choice) => choice.id === guess);

  return (
    <section className="exhibitExperience" aria-labelledby="exhibitTitle">
      <div className="exhibitStage">
        <div className="stageMeta">
          <span>EXHIBIT 001</span>
          <span>GRAVITY</span>
          <span>{reveal ? "REVEAL OPEN" : "ILLUSION LIVE"}</span>
        </div>
        <div
          ref={canvasHostRef}
          className="canvasHost"
          role="img"
          data-scene-status={sceneStatus}
          aria-label="A wooden chair rests on the ceiling of a bright museum room while a blue ball falls upward."
        />
        <div className="stageCaption">
          <span>Drag to orbit</span>
          <span>Scroll to zoom</span>
          <span>
            {sceneStatus === "ready"
              ? "Scene ready"
              : sceneStatus === "error"
                ? "Scene unavailable"
                : "Scene loading"}
          </span>
        </div>
      </div>

      <aside className="exhibitPanel">
        <p className="eyebrow">NOW OPEN</p>
        <h2 id="exhibitTitle">The Chair That Falls Up</h2>
        <p className="panelCopy">
          A wooden chair rests on the ceiling. A blue ball falls toward it. Test the
          room before you open the reveal.
        </p>

        <div className="controlBlock">
          <div className="controlHeader">
            <label htmlFor="gravityControl">Gravity</label>
            <output htmlFor="gravityControl">{describeGravity(gravity)}</output>
          </div>
          <input
            id="gravityControl"
            type="range"
            min={MINIMUM_GRAVITY}
            max={MAXIMUM_GRAVITY}
            step="0.1"
            value={gravity}
            onChange={(event) => handleGravityChange(Number(event.target.value))}
          />
          <div className="rangeLabels" aria-hidden="true">
            <span>Upward</span>
            <span>Weightless</span>
            <span>Downward</span>
          </div>
        </div>

        <div className="buttonRow">
          <button
            className="primaryButton"
            type="button"
            onClick={() => sceneControllerRef.current?.dropBall()}
          >
            Drop the ball
          </button>
          <button className="secondaryButton" type="button" onClick={handleReset}>
            Reset view
          </button>
        </div>

        <fieldset className="guessBlock">
          <legend>Guess the trick</legend>
          {guessChoices.map((choice) => (
            <label className="guessChoice" key={choice.id}>
              <input
                type="radio"
                name="gravityGuess"
                value={choice.id}
                checked={guess === choice.id}
                onChange={() => setGuess(choice.id)}
              />
              <span>{choice.label}</span>
            </label>
          ))}
          {selectedGuess ? (
            <p className="guessFeedback" role="status">
              {selectedGuess.correct
                ? "That is the mechanism. Open the reveal to see the supports."
                : "Not quite. Open the reveal and inspect the room from above."}
            </p>
          ) : null}
        </fieldset>

        <button
          className="revealButton"
          type="button"
          aria-expanded={reveal}
          onClick={() => handleRevealChange(!reveal)}
        >
          {reveal ? "Close the reveal" : "Reveal the trick"}
        </button>

        {reveal ? (
          <div className="revealCopy">
            <p className="eyebrow">PRINCIPLE</p>
            <h3>Reference frames shape up and down</h3>
            <p>
              The simulation reverses gravity and the chair is held by hidden supports.
              Your visual system reads the floor window and picture as fixed references,
              so the ceiling begins to feel like the ground.
            </p>
          </div>
        ) : null}
      </aside>
    </section>
  );
}
