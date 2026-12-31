import { describe, expect, it } from 'vitest';
import { getMeetingLink } from './meeting-link';

describe('getMeetingLink', () => {
  it('returns the link and its real host', () => {
    expect(getMeetingLink({ url: 'https://zoom.us.evil.example/j/1' })).toEqual({
      url: 'https://zoom.us.evil.example/j/1',
      host: 'zoom.us.evil.example',
    });
  });

  it('falls back to a link in the location', () => {
    expect(getMeetingLink({ url: 'message://abc', location: 'https://meet.example.com/x' })?.host).toBe('meet.example.com');
  });

  it('ignores rooms, disguised hosts and other schemes', () => {
    expect(getMeetingLink({ location: 'Room 4' })).toBeNull();
    expect(getMeetingLink({ location: 'https://zoom.us@evil.example/' })).toBeNull();
    expect(getMeetingLink({ url: 'javascript:alert(1)' })).toBeNull();
    expect(getMeetingLink({})).toBeNull();
  });
});
