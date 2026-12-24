import { dhaba, farm, homes, salon, tiles, truck, type PropSet } from './props-a';
import { boutique, clinic, jewels, phulkariSet, study, travel, wedding } from './props-b';

export type { PropSet };

/** Industry preset id -> its three stage props. */
export const PROP_SETS: Record<string, PropSet> = {
  'tile-stone': tiles,
  'flatbed-logistics': truck,
  'real-estate': homes,
  'boutique-salon': salon,
  'farm-machinery': farm,
  'dhaba-restaurant': dhaba,
  'wedding-palace': wedding,
  'ielts-immigration': travel,
  'coaching-institute': study,
  'jewellery-showroom': jewels,
  'phulkari-boutique': phulkariSet,
  'clothing-boutique': boutique,
  'family-clinic': clinic,
};
