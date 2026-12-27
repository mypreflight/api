/** Reads once for everyone who asks within `holdMs`. A read that fails is not kept. */
export class SharedRead<T> {
  private held: { since: number; answer: Promise<T> } | null = null;

  constructor(
    private readonly read: () => Promise<T>,
    private readonly holdMs: number,
  ) {}

  get(): Promise<T> {
    if (this.held !== null && Date.now() - this.held.since < this.holdMs) {
      return this.held.answer;
    }

    const held = { since: Date.now(), answer: this.read() };
    this.held = held;
    held.answer.catch(() => {
      if (this.held === held) {
        this.held = null;
      }
    });

    return held.answer;
  }
}
