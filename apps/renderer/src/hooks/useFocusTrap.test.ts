import { describe, expect, it } from 'vitest';
import { wrappedFocusIndex } from './useFocusTrap';

describe('wrappedFocusIndex', () => {
  it('goes around at both ends', () => {
    expect(wrappedFocusIndex(3, 2, false)).toBe(0);
    expect(wrappedFocusIndex(3, 0, true)).toBe(2);
    expect(wrappedFocusIndex(1, 0, false)).toBe(0);
  });

  it('leaves steps inside the dialog to the browser', () => {
    expect(wrappedFocusIndex(3, 0, false)).toBeNull();
    expect(wrappedFocusIndex(3, 1, true)).toBeNull();
  });

  it('brings the focus in from outside', () => {
    expect(wrappedFocusIndex(3, -1, false)).toBe(0);
    expect(wrappedFocusIndex(3, -1, true)).toBe(2);
  });

  it('has nowhere to go in a dialog without controls', () => {
    expect(wrappedFocusIndex(0, -1, false)).toBeNull();
  });
});
