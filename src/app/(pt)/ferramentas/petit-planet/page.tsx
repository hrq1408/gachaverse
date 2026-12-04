import { PlanetPage, planetCenterLabel } from '@/components/planet-page';
import { petitLaunch } from '@/content/petit-planet';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata(planetCenterLabel('pt-BR'), petitLaunch.descriptions['pt-BR'], '/ferramentas/petit-planet/');
export default function PetitPlanetTools() {
  return <PlanetPage locale="pt-BR" />;
}
