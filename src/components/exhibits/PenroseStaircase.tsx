// Interactive visitor experience for the Penrose Staircase exhibit.
"use client";

import { useEffect, useRef, useState } from "react";
import { claimExhibitScene, releaseExhibitScene } from "@/lib/exhibits/sceneGate";
import {
  createPenroseStaircaseScene,
  type PenroseSceneController,
} from "@/lib/exhibits/penroseStaircase/scene";
import {
  defaultPenroseStaircaseSpec,
  describeWalkerSpeed,
  MAXIMUM_WALKER_SPEED,
  MINIMUM_WALKER_SPEED,
} from "@/lib/exhibits/penroseStaircase/spec";

const guessChoices = [
  {
    id: "gap",
    label: "One corner hides a height gap",
    correct: true,
  },
  {
    id: "loop",
    label: "The staircase is a real closed loop",
    correct: false,
  },
  {
    id: "walker",
    label: "The walker teleports at every corner",
    correct: false,
  },
] as const;

type GuessId = (typeof guessChoices)[number]["id"];

// Render the exhibit canvas together with walker guess and reveal controls.
export function PenroseStaircase() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const sceneControllerRef = useRef<PenroseSceneController | null>(null);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(defaultPenroseStaircaseSpec.walkerSpeed);
  const [reveal, setReveal] = useState(false);
  const [guess, setGuess] = useState<GuessId | null>(null);
  const [sceneStatus, setSceneStatus] = useState<"waiting" | "ready" | "error">(
    "waiting",
  );
  const runningRef = useRef(running);
  const speedRef = useRef(speed);
  const revealRef = useRef(reveal);

  // Create the WebGL scene only while this exhibit is visible. This keeps one
  // active 3D context on the page and avoids blank canvases on weaker GPUs.
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) {
      return;
    }

    let controller: PenroseSceneController | null = null;
    let startTimer = 0;

    const stopScene = () => {
      window.clearTimeout(startTimer);
      controller?.dispose();
      controller = null;
      sceneControllerRef.current = null;
      releaseExhibitScene(host);
      setSceneStatus("waiting");
    };

    const startScene = () => {
      if (controller) {
        return;
      }

      claimExhibitScene(host, stopScene);
      window.clearTimeout(startTimer);
      startTimer = window.setTimeout(() => {
        try {
          controller = createPenroseStaircaseScene(host);
          sceneControllerRef.current = controller;
          controller.setRunning(runningRef.current);
          controller.setSpeed(speedRef.current);
          controller.setReveal(revealRef.current);
          setSceneStatus("ready");
        } catch {
          controller = null;
          sceneControllerRef.current = null;
          setSceneStatus("error");
        }
      }, 350);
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

    // Anchor navigation can settle before observers report in some browsers.
    // This bounded fallback starts the scene if the host is already visible.
    const fallbackTimer = window.setTimeout(() => {
      const bounds = host.getBoundingClientRect();
      const visibleHeight =
        Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0);
      const center = bounds.top + bounds.height / 2;
      if (visibleHeight > 300 && center > 0 && center < window.innerHeight) {
        startScene();
      }
    }, 800);

    const visibilityTimer = window.setInterval(() => {
      const bounds = host.getBoundingClientRect();
      const visibleHeight =
        Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0);
      const center = bounds.top + bounds.height / 2;
      if (visibleHeight > 300 && center > 0 && center < window.innerHeight) {
        startScene();
      }
    }, 1000);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.clearInterval(visibilityTimer);
      observer.disconnect();
      stopScene();
    };
  }, []);

  // Keep the deterministic scene synchronized with the visitor pace control.
  const handleSpeedChange = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    speedRef.current = nextSpeed;
    sceneControllerRef.current?.setSpeed(nextSpeed);
  };

  // Pause and resume controls let visitors inspect a single corner closely.
  const handleRunningChange = (nextRunning: boolean) => {
    setRunning(nextRunning);
    runningRef.current = nextRunning;
    sceneControllerRef.current?.setRunning(nextRunning);
  };

  // Reveal mode exposes the hidden height gap and moves to a wider view.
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
    <section className="exhibitExperience" aria-labelledby="penroseTitle">
      <div className="exhibitStage">
        <div className="stageMeta">
          <span>EXHIBIT 002</span>
          <span>PERSPECTIVE</span>
          <span>{reveal ? "REVEAL OPEN" : "ILLUSION LIVE"}</span>
        </div>
        <div
          ref={canvasHostRef}
          className="canvasHost"
          role="img"
          data-scene-status={sceneStatus}
          aria-label="A small walker climbs a square staircase that appears to rise forever and return to its starting point."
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
        <h2 id="penroseTitle">The Staircase That Climbs Forever</h2>
        <p className="panelCopy">
          The walker climbs every flight and returns to the beginning without ever
          walking down. Find where the loop breaks.
        </p>

        <div className="controlBlock">
          <div className="controlHeader">
            <label htmlFor="walkerSpeedControl">Walker pace</label>
            <output htmlFor="walkerSpeedControl">{describeWalkerSpeed(speed)}</output>
          </div>
          <input
            id="walkerSpeedControl"
            type="range"
            min={MINIMUM_WALKER_SPEED}
            max={MAXIMUM_WALKER_SPEED}
            step="0.05"
            value={speed}
            onChange={(event) => handleSpeedChange(Number(event.target.value))}
          />
          <div className="rangeLabels" aria-hidden="true">
            <span>Slow</span>
            <span>Steady</span>
            <span>Fast</span>
          </div>
        </div>

        <div className="buttonRow">
          <button
            className="primaryButton"
            type="button"
            onClick={() => handleRunningChange(!running)}
          >
            {running ? "Pause walker" : "Run walker"}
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
                name="penroseGuess"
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
                ? "That is the break in the loop. Open the reveal to measure it."
                : "Not quite. Open the reveal and inspect the front left corner."}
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
            <h3>Perspective can hide a broken loop</h3>
            <p>
              Every flight rises, so the final corner ends far above the first corner.
              The tall column hides that height gap from the opening viewpoint. Your
              visual system completes the missing connection and reads the model as one
              impossible loop.
            </p>
          </div>
        ) : null}
      </aside>
    </section>
  );
}
