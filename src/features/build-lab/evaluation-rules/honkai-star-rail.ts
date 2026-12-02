import { finding, has, text, type Rule } from './schema';
import { metaRoster } from '../meta';

const hsr21 = 'https://www.hoyolab.com/article/26377561';
const nihilityAllies = new Set(metaRoster.filter(row => row.game === 'honkai-star-rail' &&
  row.role?.en === 'Nihility' && row.id !== 'acheron').map(row => row.id));

export default [
    finding('march-starter', 'survival', 'positive', 'https://www.hoyolab.com/article/24647484',
      text('7 de Março da Preservação pode proteger o Desbravador Físico enquanto Dan Heng ataca. O escudo cobre um aliado por uso, então confira quem está sendo alvo antes de gastar a Perícia.',
        'Preservation March 7th can shield Physical Trailblazer while Dan Heng attacks. Each Skill shields one ally, so check who is being targeted before spending a Skill Point.',
        'Siete de Marzo de la Conservación puede proteger al Trazacaminos Físico mientras Dan Heng ataca. Cada habilidad protege a un aliado: comprueba quién es el objetivo antes de gastar el punto.'), has('hsr-1001','hsr-1002','hsr-8001')),
    finding('pela-acheron', 'synergy', 'positive', 'https://www.hoyolab.com/article/26916596',
      text('O Supremo de Pela reduz a DEF inimiga. A aplicação desse efeito negativo contribui para as cargas do Supremo de Acheron.',
        'Pela’s Ultimate lowers enemy DEF. Applying that debuff contributes to Acheron’s Ultimate stacks.',
        'La Definitiva de Pela reduce la DEF enemiga. Aplicar ese estado negativo contribuye a las cargas de la Definitiva de Acheron.'), has('acheron','pela')),
    finding('jiaoqiu-acheron', 'offense', 'positive', 'https://www.hoyolab.com/article/32356723',
      text('Ashen Roast de Jiaoqiu aumenta o dano recebido pelo inimigo e oferece aplicações de efeitos negativos para Acheron.',
        'Jiaoqiu’s Ashen Roast increases damage taken by enemies and provides debuff applications for Acheron.',
        'Ashen Roast de Jiaoqiu aumenta el daño recibido por los enemigos y aporta aplicaciones de estados negativos para Acheron.'), has('acheron','jiaoqiu')),
    finding('aventurine-shield', 'survival', 'positive', hsr21,
      text('A Perícia de Aventurine protege toda a equipe com um escudo acumulável. Renove o escudo quando necessário.',
        'Aventurine’s Skill protects the team with a stackable shield. Refresh the shield when needed.',
        'La Habilidad Básica de Aventurine protege al equipo con un escudo acumulable. Renuévalo cuando haga falta.'), has('aventurine')),
    finding('pela-skill-points', 'resources', 'positive', 'https://www.hoyolab.com/article/26916596',
      text('Pela aplica a redução de DEF com o Supremo. Use ataques básicos nos turnos em que ela não precisa remover um buff e reserve os pontos para outras Perícias.',
        'Pela applies DEF reduction with her Ultimate. Use Basics when she does not need to dispel a buff and reserve Skill Points for other Skills.',
        'Pela reduce la DEF con su Definitiva. Usa ataques básicos cuando no necesite disipar una mejora y reserva los puntos para otras habilidades.'), has('pela')),
    finding('acheron-order', 'rotation', 'positive', hsr21,
      text('Acheron usa cargas em vez de Energia para o Supremo. Se for possível, aplique os efeitos negativos dos aliados antes de lançar o Supremo.',
        'Acheron uses stacks instead of Energy for her Ultimate. When possible, apply ally debuffs before casting it.',
        'Acheron usa cargas en lugar de Energía para su Definitiva. Cuando sea posible, aplica los estados negativos de los aliados antes de lanzarla.'), has('acheron')),
    finding('acheron-trace', 'compatibility', 'positive', hsr21,
      text('Pela e Jiaoqiu são aliados de Inexistência e preenchem juntos a condição de dois aliados do Caminho para o Rastro de Acheron em E0.',
        'Pela and Jiaoqiu are both Nihility allies and together satisfy the two-allies condition for Acheron’s Trace at E0.',
        'Pela y Jiaoqiu son aliados de la Nihilidad y juntos cumplen la condición de dos aliados de la Vía para el Rastro de Acheron en E0.'),
      team => (team.upgrades.acheron ?? 0) < 2 && has('acheron','pela','jiaoqiu')(team)),
    finding('acheron-e2', 'compatibility', 'positive', hsr21,
      text('Em E2, o Rastro de Acheron exige um aliado a menos de Inexistência. Pela ou Jiaoqiu já atende à condição.',
        'At E2, Acheron’s Trace requires one fewer Nihility ally. Either Pela or Jiaoqiu meets that condition.',
        'En E2, el Rastro de Acheron requiere un aliado menos de la Nihilidad. Pela o Jiaoqiu ya cumple la condición.'),
      team => (team.upgrades.acheron ?? 0) >= 2 && team.ids.has('acheron') && (team.ids.has('pela') || team.ids.has('jiaoqiu'))),
    finding('acheron-missing-nihility', 'compatibility', 'gap', hsr21,
      text('Faltam aliados de Inexistência para atingir a condição máxima do Rastro de Acheron. Em E0 ou E1 são dois aliados. Em E2 basta um.',
        'This lineup lacks Nihility allies for the maximum effect of Acheron’s Trace. It needs two at E0 or E1 and one at E2.',
        'Faltan aliados de la Nihilidad para alcanzar el efecto máximo del Rastro de Acheron. Requiere dos en E0 o E1 y uno en E2.'),
      team => team.ids.size === 4 && team.ids.has('acheron') &&
        [...team.ids].filter(id => nihilityAllies.has(id)).length < ((team.upgrades.acheron ?? 0) >= 2 ? 1 : 2)),
] satisfies Rule[];
