import { SharedRead } from './shared-read';

describe('SharedRead', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('reads once for everyone who asks while the answer is held', async () => {
    const read = jest.fn().mockResolvedValue('feed');
    const shared = new SharedRead(read, 1000);

    await expect(Promise.all([shared.get(), shared.get()])).resolves.toEqual([
      'feed',
      'feed',
    ]);
    jest.advanceTimersByTime(999);
    await shared.get();

    expect(read).toHaveBeenCalledTimes(1);
  });

  it('reads again once the answer is no longer held', async () => {
    const read = jest.fn().mockResolvedValue('feed');
    const shared = new SharedRead(read, 1000);

    await shared.get();
    jest.advanceTimersByTime(1000);
    await shared.get();

    expect(read).toHaveBeenCalledTimes(2);
  });

  it('reads again after a failure', async () => {
    const read = jest
      .fn()
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValue('feed');
    const shared = new SharedRead(read, 1000);

    await expect(shared.get()).rejects.toThrow('down');
    await expect(shared.get()).resolves.toBe('feed');
  });
});
