/**
 * Ready-made starting points for the visual builder.
 *
 * Every template is a complete page (inline-styled HTML + a small base
 * stylesheet) so it can be loaded straight into the GrapesJS canvas, published
 * as-is, or bundled into a mobile/desktop build without any external assets.
 *
 * The premium templates lead the gallery; the classic six remain so existing
 * projects and muscle memory keep working.
 */

import { CLASSIC_TEMPLATES } from './templates/classic';
import aurora from './templates/aurora';
import maison from './templates/maison';
import nomad from './templates/nomad';
import pulse from './templates/pulse';
import aperture from './templates/aperture';
import ember from './templates/ember';
import harbor from './templates/harbor';
import studio from './templates/studio';
import mosaic from './templates/mosaic';
import ledger from './templates/ledger';
import keystone from './templates/keystone';
import bloom from './templates/bloom';
import vantage from './templates/vantage';
import cadence from './templates/cadence';
import northstar from './templates/northstar';
import scholar from './templates/scholar';
import marrow from './templates/marrow';
import haven from './templates/haven';
import orbit from './templates/orbit';
import verde from './templates/verde';
import petal from './templates/petal';

export const BUILDER_TEMPLATES = [
  aurora,
  maison,
  nomad,
  pulse,
  aperture,
  ember,
  harbor,
  studio,
  mosaic,
  ledger,
  keystone,
  bloom,
  vantage,
  cadence,
  northstar,
  scholar,
  marrow,
  haven,
  orbit,
  verde,
  petal,
  ...CLASSIC_TEMPLATES,
];

export const DEFAULT_TEMPLATE_ID = 'launch';

export function findTemplate(id) {
  return BUILDER_TEMPLATES.find((template) => template.id === id) || BUILDER_TEMPLATES[0];
}
