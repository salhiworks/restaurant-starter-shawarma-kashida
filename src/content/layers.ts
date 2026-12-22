// Which photographed layer an option of the wrap draws, by the option's name on the menu.
// Rename an option in the dashboard and add its new name here (or keep the old one): an option
// that is not listed still works everywhere, it only does not change the picture.
// The files are public/photos/layer-<name>.png, all on the same canvas (PHOTOS.md).
export type Filling = 'beef' | 'chicken' | 'falafel' | 'half';

export const BREADS: Record<string, string> = { 'Saj': 'bread', 'Whole-wheat saj': 'bread-wheat' };
/** By the option "Filling", and by the name of a wrap whose filling is fixed. */
export const FILLINGS: Record<string, Filling> = {
  'Beef and lamb': 'beef', 'Chicken': 'chicken', 'Falafel': 'falafel', 'Half beef, half chicken': 'half', 'Half and half': 'half',
};
export const DOUBLE = 'Twice the filling';
/** Tucked behind the filling, against the back of the bread, where they stand up and fill it. */
export const BEHIND: [string, string][] = [['Fries inside', 'fries'], ['Tomato', 'tomato']];
/** Laid on the filling, in this order. */
export const TOPPINGS: [string, string][] = [
  ['Parsley and sumac onion', 'parsley'],
  ['Cucumber', 'cucumber'], ['Pickled turnip', 'turnip'], ['Hot peppers', 'peppers'], ['Chili', 'chili'], ['Tahini', 'tahini'], ['Garlic sauce', 'garlic'],
];
