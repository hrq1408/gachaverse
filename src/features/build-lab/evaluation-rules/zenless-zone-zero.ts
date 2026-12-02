import { finding, has, text, type Rule } from './schema';
import { metaRoster } from '../meta';

const zhuSource = 'https://zzz.gachabase.net/agents/1241/zhu-yuan/release/3.2.0/18404427?lang=en';
const zhuFull = 'https://zzz.gachabase.net/agents/1241/zhu-yuan/release/1.0.0/3463098?branch=creator&lang=en';
const zhuPartners = new Set(metaRoster.filter(row => row.game === 'zenless-zone-zero' && row.role?.en === 'Support').map(row => row.id));
for (const id of ['qingyi','jane-doe','seth-lowell']) zhuPartners.add(id);
export default [
    finding('starter-hares', 'rotation', 'positive', 'https://zenless.hoyoverse.com/en-us/character?catchSpider=1&id=103295',
      text('Anby, Nicole e Billy são da Casa das Lebres Astutas. Para a rotação inicial, prepare o atordoamento com Anby, use Nicole antes da troca e reserve o dano de Billy para a abertura.',
        'Anby, Nicole, and Billy are Cunning Hares. For a starter rotation, prepare the stun with Anby, bring in Nicole, then use Billy during the opening.',
        'Anby, Nicole y Billy pertenecen a las Liebres Astutas. En una rotación inicial, prepara el aturdimiento con Anby, usa a Nicole y reserva a Billy para la apertura.'), has('anby','nicole-demara','billy-kid')),
    finding('zhu-nicole', 'synergy', 'positive', zhuFull,
      text('Nicole é de Suporte e atende ao requisito de Coordenação Tática de Zhu Yuan. Use a janela de atordoamento para os disparos reforçados de Zhu Yuan.',
        'Nicole is a Support agent and satisfies Zhu Yuan’s Tactical Coordination requirement. Use the stun window for Zhu Yuan’s Enhanced Shotshells.',
        'Nicole es de apoyo y cumple el requisito de Coordinación táctica de Zhu Yuan. Aprovecha el aturdimiento para los disparos mejorados de Zhu Yuan.'), has('zhu-yuan','nicole-demara')),
    finding('zhu-missing-support', 'compatibility', 'gap', zhuFull,
      text('A habilidade adicional de Zhu Yuan pede um aliado de Suporte ou da mesma facção. Troque um dos outros slots por Nicole ou Qingyi.',
        'Zhu Yuan’s Additional Ability needs a Support or same-faction teammate. Try Nicole or Qingyi in one of the other slots.',
        'La habilidad adicional de Zhu Yuan requiere un aliado de apoyo o de la misma facción. Prueba a Nicole o Qingyi en uno de los otros puestos.'),
      team => team.ids.size === 3 && team.ids.has('zhu-yuan') && ![...team.ids].some(id => zhuPartners.has(id))),
    finding('qingyi-zhu', 'rotation', 'conditional', zhuSource,
      text('Qingyi pode preparar o atordoamento para Zhu Yuan. Guarde os disparos reforçados para a janela em que o inimigo estiver vulnerável.',
        'Qingyi can prepare the stun for Zhu Yuan. Save Enhanced Shotshells for the enemy’s vulnerable window.',
        'Qingyi puede preparar el aturdimiento para Zhu Yuan. Guarda los disparos mejorados para cuando el enemigo esté vulnerable.'), has('qingyi','zhu-yuan')),
    finding('sunbringer-content', 'offense', 'conditional', 'https://zenless.hoyoverse.com/en-us/news/167559',
      text('Na versão 3.4, a fase III do Nó Crítico tem um bônus de penetração de resistência para ataques da especialidade Armeiro. Confira o bônus vigente antes de usar a equipe nesse modo.',
        'In version 3.4, Critical Node Phase III has a resistance-ignoring bonus for Armorer attacks. Check the current bonus before using this team in that mode.',
        'En la versión 3.4, la fase III del Nodo crítico tiene una mejora que permite ignorar resistencia con ataques de Armero. Comprueba la mejora vigente antes de usar el equipo.'), has('sunbringer')),
    finding('anby-stun', 'rotation', 'conditional', 'https://zenless.hoyoverse.com/en-us/news/125645',
      text('Anby é de Atordoamento. Use suas janelas de atordoamento para alternar para a agente de dano e confirme os requisitos de habilidades adicionais no jogo.',
        'Anby specializes in Stun. Use stun windows to switch to a damage dealer and check additional ability requirements in game.',
        'Anby se especializa en Aturdimiento. Aprovecha esas ventanas para cambiar al agente de daño y consulta los requisitos de habilidades adicionales dentro del juego.'), has('anby','sunbringer')),
] satisfies Rule[];
