export class Semaphore {
  #limit: number;
  #running = 0;
  #queue: Array<() => void> = [];

  constructor(limit: number) {
    if (limit < 1) {
      throw new RangeError(
        'Semaphore limit must be >= 1',
      );
    }
    this.#limit = limit;
  }

  async acquire(): Promise<void> {
    if (this.#running < this.#limit) {
      this.#running++;
      return;
    }
    await new Promise<void>(resolve => {
      this.#queue.push(resolve);
    });
    this.#running++;
  }

  release(): void {
    this.#running--;
    const next = this.#queue.shift();
    if (next) next();
  }

  async run<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await fn();
    } finally {
      this.release();
    }
  }

  get running(): number {
    return this.#running;
  }

  get queued(): number {
    return this.#queue.length;
  }
}

export async function fetchConcurrent<T>(
  tasks: Array<() => Promise<T>>,
  concurrency: number,
): Promise<PromiseSettledResult<T>[]> {
  const sem = new Semaphore(concurrency);
  return Promise.allSettled(
    tasks.map(task => sem.run(task)),
  );
}
