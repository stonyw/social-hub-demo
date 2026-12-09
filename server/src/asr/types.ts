export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface Transcript {
  provider: 'whisper-cpp' | 'python' | 'cloud';
  language: string | null;
  segments: TranscriptSegment[];
  text: string;
}

export interface AsrProviderStatus {
  id: 'whisper-cpp' | 'python' | 'cloud';
  label: string;
  available: boolean;
  reason: string;
}

export function joinSegments(segments: TranscriptSegment[]): string {
  return segments
    .map((segment) => segment.text.trim())
    .filter(Boolean)
    .join(' ');
}
