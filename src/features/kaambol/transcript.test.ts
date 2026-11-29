import { describe, it, expect } from 'vitest';
import { appendTranscript } from './transcript';
describe('appendTranscript', () => {
  it('keeps earlier sentences when new speech arrives after a pause', () => {
    expect(appendTranscript('I worked 8 hours', 'at Sharma Construction')).toBe('I worked 8 hours at Sharma Construction');
  });
  it('does not repeat a sentence that is delivered twice after a restart', () => {
    expect(appendTranscript('I earned 800 rupees.', 'I earned 800 rupees')).toBe('I earned 800 rupees.');
  });
  it('keeps the existing text when nothing new was heard', () => {
    expect(appendTranscript('Took 200 advance', '  ')).toBe('Took 200 advance');
  });
});
