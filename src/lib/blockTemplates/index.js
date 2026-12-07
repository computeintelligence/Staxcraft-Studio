import layout from './layout';
import navigation from './navigation';
import hero from './hero';
import content from './content';
import commerce from './commerce';
import media from './media';
import forms from './forms';
import premium from './premium';

const ORIGINAL = {
  ...layout,
  ...navigation,
  ...hero,
  ...content,
  ...commerce,
  ...media,
  ...forms,
};

/**
 * Premium templates per block.
 *
 * The palette lists every block once; opening a block's templates shows the
 * finished designs for that block — the original five, plus seven more from the
 * design systems in `premium/systems.js`, so every block has twelve alternatives.
 * Newer blocks ship from the premium library only, so their ids are collected
 * from both registries.
 */
const BLOCK_IDS = [...new Set([...Object.keys(ORIGINAL), ...Object.keys(premium)])];

export const BLOCK_TEMPLATES = Object.fromEntries(
  BLOCK_IDS.map((blockId) => [blockId, [...(ORIGINAL[blockId] || []), ...(premium[blockId] || [])]])
);

export const getBlockTemplates = (blockId) => BLOCK_TEMPLATES[blockId] || [];
