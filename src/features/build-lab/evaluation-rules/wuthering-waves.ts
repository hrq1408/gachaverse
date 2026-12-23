import { finding, has, text, type Rule } from './schema';
const woo35 = 'https://wutheringwaves.kurogames.com/en/main/news/detail/5091';

export default [
    finding('baizhi-starter', 'survival', 'positive', 'https://www.prydwen.gg/wuthering-waves/characters/baizhi',
      text('Baizhi oferece cura ao trocar de personagem com a Habilidade de Saída. Acumule Energia Concerto com ela antes de passar para Rover quando precisar da cura.',
        'Baizhi can heal through her Outro Skill. Build Concerto Energy on her before switching to Rover when healing is needed.',
        'Baizhi puede curar con su Habilidad Outro. Acumula Energía de Concierto antes de cambiar a Rover cuando necesites curación.'), has('baizhi','rover-spectro')),
    finding('hsin-suoming', 'offense', 'positive', 'https://wutheringwaves.kurogames.com/en/main/news/detail/5571',
      text('Hsin causa dano Electro e de Habilidade de Ressonância. Suoming oferece amplificação desses dois tipos. Planeje a troca para Hsin após preparar a amplificação.',
        'Hsin deals Electro and Resonance Skill damage. Suoming amplifies both. Prepare the amplification before switching to Hsin.',
        'Hsin inflige daño Electro y de Habilidad de Resonancia. Suoming amplifica ambos. Prepara la amplificación antes de cambiar a Hsin.'), has('hsin','suoming')),
    finding('mortefi-jiyan', 'rotation', 'positive', 'https://www.prydwen.gg/wuthering-waves/characters/mortefi',
      text('A Habilidade de Saída de Mortefi beneficia Ataques Pesados. Acumule Energia Concerto e troque diretamente para Jiyan antes da janela de dano. Sair de Jiyan encerra o bônus.',
        'Mortefi’s Outro benefits Heavy Attacks. Build Concerto Energy and switch straight to Jiyan before his damage window. Switching away from Jiyan ends the buff.',
        'La Habilidad Outro de Mortefi beneficia los Ataques Fuertes. Acumula Energía de Concierto y cambia directamente a Jiyan antes de su ventana de daño. Cambiar de nuevo termina la bonificación.'), has('mortefi','jiyan')),
    finding('suisui-yangyang', 'synergy', 'conditional', woo35,
      text('A Kuro descreve Yangyang: Xuanling como atacante principal de Ataque Pesado e Suisui como suporte com amplificação de dano. Confira o alvo e as condições da amplificação antes de fixar a ordem das trocas.',
        'Kuro describes Yangyang: Xuanling as a Heavy Attack main damage dealer and Suisui as a support with damage amplification. Check the buff target and conditions before locking in swap order.',
        'Kuro describe a Yangyang: Xuanling como atacante principal de Ataque Fuerte y a Suisui como apoyo con amplificación de daño. Comprueba el objetivo y las condiciones antes de fijar el orden de cambios.'), has('suisui','yangyang-xuanling')),
    finding('xuanling-heavy-attack', 'rotation', 'conditional', woo35,
      text('A versão Xuanling é uma atacante de Ataque Pesado. Na build, priorize bônus aplicáveis a esse tipo de dano e teste a janela principal em que ela entra depois dos suportes.',
        'Xuanling is a Heavy Attack damage dealer. Build for bonuses that apply to that damage type, and test the main damage window after your supports act.',
        'Xuanling inflige daño de Ataque Fuerte. Prioriza bonificaciones compatibles con ese daño y prueba su ventana principal tras las acciones de apoyo.'), has('yangyang-xuanling')),
    finding('suisui-heals', 'survival', 'positive', woo35,
      text('Suisui fornece cura. A fonte não estabelece uma duração de rotação para a sua formação.',
        'Suisui provides healing. The source does not establish a rotation length for your lineup.',
        'Suisui aporta curación. La fuente no establece una duración de rotación para tu formación.'), has('suisui')),
] satisfies Rule[];
