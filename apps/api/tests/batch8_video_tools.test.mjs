import assert from 'node:assert/strict';
import test from 'node:test';
import { VideoToolsService } from '../dist/modules/video/videoTools.service.js';

test('Batch 8 (Fitur 71-80): Motion Preset Library & SRT Subtitle Generator', () => {
  const tools = new VideoToolsService();

  const presets = tools.listMotionPresets();
  assert.equal(presets.length, 4);
  assert.ok(presets.some((p) => p.key === 'OIA_CRISP_EASE'));
  assert.ok(presets.some((p) => p.key === 'LOGO_STROKE_DRAW'));

  const srt = tools.generateSrtFromSegments([
    { startSec: 0, endSec: 2.5, text: 'Welcome to OIA Overthinker Image AI.' },
    { startSec: 2.5, endSec: 5.75, text: 'Local-first brand & motion studio.' },
  ]);
  assert.equal(srt.count, 2);
  assert.ok(srt.srtContent.includes('00:00:00,000 --> 00:00:02,500'));
  assert.ok(srt.srtContent.includes('00:00:02,500 --> 00:00:05,750'));
});
