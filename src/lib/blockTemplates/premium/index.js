import structure from './structure';
import hero from './hero';
import sections from './sections';
import commerce from './commerce';
import media from './media';
import forms from './forms';
import extra from './extra';
import apps from './apps';

/**
 * Seven extra premium templates per block — one for each design system in
 * `systems.js` — merged onto the original five in the block registry.
 */
export default {
  ...structure,
  ...hero,
  ...sections,
  ...commerce,
  ...media,
  ...forms,
  ...extra,
  ...apps,
};
