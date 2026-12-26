import "server-only";

/** True while `next build` prerenders pages; false when a page revalidates in production. */
export const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

// Each route is bundled with its own copy of this file, so what they share hangs on the process.
const held = globalThis as typeof globalThis & { hifiReads?: Map<string, Promise<unknown>> };

/** Pages render side by side. Those that need the same read share one, and a build keeps its answer. */
export function once<A extends unknown[], T>(name: string, read: (...args: A) => Promise<T>) {
  return (...args: A): Promise<T> => {
    const reads = held.hifiReads ??= new Map();
    const key = name + JSON.stringify(args);
    const running = reads.get(key) as Promise<T> | undefined;
    if (running) return running;
    const reading = read(...args);
    reads.set(key, reading);
    reading.then(() => isBuildPhase || reads.delete(key), () => reads.delete(key));
    return reading;
  };
}
