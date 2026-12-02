# Catálogo e imagens do Meta Center

O arquivo `content/characters/portraits.json` vincula cada imagem WebP ao jogo e ID estável do personagem. Os 14 retratos existentes são ilustrações conceituais geradas por IA para o GachaVerse. Qingxiao, Jingran e Aemeath usam artes veiculadas nos kits de imprensa da Kuro Games, com crédito no catálogo e origem registrada individualmente. As três miniaturas de imprensa foram reduzidas para WebP de 320 × 320 com margens, preservando a composição e as marcas originais. [Kit da versão 3.6](https://drive.google.com/drive/folders/1EFHUM3yYHvlLB3whOEb6IvcnImfi2avq) · [Comunicado e kit da versão 3.1](https://www.gamespress.com/en-US/Wuthering-Waves-Version-31-Launches-With-Major-Quality-of-Li-Kuro-Game)

Os arquivos dos índices de personagens servem como fontes de metadados. O catálogo mantém placeholders para personagens e variantes sem arte editorial documentada. Uma entrada nova deve identificar o personagem e a variante, incluir o WebP local e registrar a fonte e o crédito quando a imagem vier de imprensa.

O catálogo básico mantém a referência individual em `src/features/build-lab/meta.ts`. As fichas existentes registram versão, anúncio e data de revisão em `content/characters/catalog.json`. O catálogo básico habilita a seleção no montador. As fichas registram equipamento anunciado e permitem acompanhar planos pessoais. A confirmação de um item anunciado não implica recomendação de atributos, custos, alternativas econômicas ou prioridades de habilidades.

### Referências

- [Zenless Zone Zero 3.4](https://zenless.hoyoverse.com/m/en-us/news/167503), [Anby](https://wiki.hoyolab.com/pc/zzz/entry/2) e [Visita Especial de Robin](https://zenless.hoyoverse.com/en-us/news/167532).
- [Salto de Honkai: Star Rail](https://www.hoyolab.com/article/47618004) e [mecânica de Acheron](https://hsr.hoyoverse.com/en-us/news/123034).
- [Zibai](https://www.hoyolab.com/article/43220659), [Linnea](https://genshin.hoyoverse.com/en/news/detail/163454), [Amber](https://wiki.hoyolab.com/pc/genshin/entry/14), [Kaeya](https://wiki.hoyolab.com/pc/genshin/entry/9) e [Ressonância Geo](https://genshin.hoyoverse.com/en/news/detail/103841).
- [Sigrika](https://wutheringwaves.kurogames.com/en/main/news/detail/4403) e [Yangyang: Xuanling e Suisui](https://wutheringwaves.kurogames.com/m/en/main/news/detail/5091).

O Team Builder salva a formação por jogo. As fichas preservam as chaves de armazenamento anteriores. Materiais personalizados são armazenados separadamente. Todos esses dados ficam no navegador.
