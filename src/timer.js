// Times are in milliseconds. Rendering frequency never affects the result.
export function createTimer() {
  let phase = "idle";
  let start = 0;
  let result = 0;

  function elapsed(now) {
    return phase === "running" ? now - start : result;
  }

  return {
    get phase() {
      return phase;
    },
    elapsed,
    press(now) {
      if (phase === "idle") {
        start = now;
        phase = "running";
      } else if (phase === "running") {
        result = elapsed(now);
        phase = "stopped";
      } else {
        result = 0;
        phase = "idle";
      }
    },
  };
}

const pad = (n) => String(n).padStart(2, "0");

export function formatTime(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = pad(Math.floor(ms / 1000) % 60);
  const hundredths = pad(Math.floor(ms / 10) % 100);
  return (minutes ? minutes + ":" : "") + seconds + "." + hundredths;
}
