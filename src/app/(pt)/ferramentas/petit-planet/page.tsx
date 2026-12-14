import { PlanetPage, planetCenterLabel } from '@/components/planet-page';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata(planetCenterLabel('pt-BR'), 'Planeje plantações, calcule materiais e acompanhe coleções e vizinhos nas ferramentas de Petit Planet.', '/ferramentas/petit-planet/');
export default function PetitPlanetTools() {
  return <PlanetPage locale="pt-BR" />;
}
