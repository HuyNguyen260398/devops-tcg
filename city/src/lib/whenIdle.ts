// Safari cannot say when it is idle, so it gets a short rest instead.
const REST = 200;

// Runs something once the browser has nothing better to do. The answer calls
// it off.
export const whenIdle = (run: () => void): (() => void) => {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(run, { timeout: 2000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, REST);
  return () => clearTimeout(id);
};
