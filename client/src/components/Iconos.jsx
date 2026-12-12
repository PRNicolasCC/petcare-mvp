import {
  Bird,
  Cat,
  Dog,
  Footprints,
  Home,
  PawPrint,
  Scissors,
  Stethoscope,
} from 'lucide-react';

const CATEGORY_ICONS = {
  veterinaria: Stethoscope,
  peluqueria: Scissors,
  paseos: Footprints,
  guarderia: Home,
};

const SPECIES_ICONS = {
  Perro: Dog,
  Gato: Cat,
  Ave: Bird,
  Otro: PawPrint,
};

export function CategoryIcon({ category, size = 24, ...rest }) {
  const Icon = CATEGORY_ICONS[category] || PawPrint;
  return <Icon size={size} aria-hidden="true" {...rest} />;
}

export function SpeciesIcon({ species, size = 24, ...rest }) {
  const Icon = SPECIES_ICONS[species] || PawPrint;
  return <Icon size={size} aria-hidden="true" {...rest} />;
}
