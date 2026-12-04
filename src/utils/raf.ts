/** Coalesce high-frequency WS updates onto one frame. */
export function createRafBatch(flush: () => void) {
  let id: number | null = null;
  let alive = true;

  return {
    schedule() {
      if (!alive || id != null) {
        return;
      }
      id = requestAnimationFrame(() => {
        id = null;
        if (alive) {
          flush();
        }
      });
    },
    cancel() {
      alive = false;
      if (id != null) {
        cancelAnimationFrame(id);
      }
    },
  };
}
