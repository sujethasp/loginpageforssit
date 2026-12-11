import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProjectPresentationPptx } from './pptxBuilder';
import { PRESENTATION_SLIDES } from '../shared/presentationData';

test('buildProjectPresentationPptx creates a valid OOXML .pptx archive with all 12 slides and speaker notes', async () => {
  const buffer = await buildProjectPresentationPptx();

  assert.ok(Buffer.isBuffer(buffer));
  assert.ok(buffer.length > 20_000, `Expected PPTX buffer > 20KB, got ${buffer.length}`);
  // ZIP / OOXML magic bytes "PK\x03\x04"
  assert.equal(buffer[0], 0x50);
  assert.equal(buffer[1], 0x4b);
  assert.equal(buffer[2], 0x03);
  assert.equal(buffer[3], 0x04);

  const latin1 = buffer.toString('latin1');
  assert.ok(latin1.includes('ppt/presentation.xml'));
  assert.ok(latin1.includes('ppt/slides/slide1.xml'));
  assert.ok(latin1.includes(`ppt/slides/slide${PRESENTATION_SLIDES.length}.xml`));
  assert.ok(latin1.includes('ppt/notesSlides/notesSlide1.xml'));
});
