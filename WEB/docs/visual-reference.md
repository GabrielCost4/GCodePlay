# Revisão visual da Home

Referência prioritária: imagem de 640 × 332 enviada pelo usuário em 08/11/2026, com a Home de um jogo sobre fundo vermelho. A referência cinza inicial representa uma página de exploração; esta nova imagem define a composição da Home dos projetos.

## Traços extraídos

| Elemento | Referência | Implementação |
|---|---|---|
| Navegação | Guias no alto, à esquerda; ferramentas e relógio à direita | Cabeçalho compacto, sem barra opaca |
| Faixa de jogos | Início em aproximadamente 8,9% da largura, a 8,7% da altura | Faixa horizontal com dimensões proporcionais à viewport |
| Seleção | Capa aproximadamente 1,6 vez maior; cantos arredondados e contorno branco fino | Escala por `transform`, sem animação de largura ou altura |
| Nome da seleção | Ao lado da base da capa ampliada | Rótulo à direita, com selo APP |
| Informações | Começam perto de 42,5% da altura, alinhadas com a faixa | Edição, marca tipográfica, frase curta e ação |
| Tipografia | Interface leve; marca do jogo condensada e forte | Segoe UI e Impact locais, sem baixar fontes |
| Ação | Cápsula escura com texto branco e menu circular ao lado | Botão funcional de detalhes e botão de informações |
| Composição | Arte grande na metade direita; ampla área vazia à esquerda | Key art própria com espaço negativo para o HTML |
| Rodapé | Discreto; sem seções promocionais empilhadas | Ajuda de navegação de baixo contraste, sem cards extras |

## Paleta amostrada

Pixels da imagem fornecida, sujeitos à compressão JPEG:

| Uso | Cor |
|---|---|
| Preto com vinho, lateral esquerda | `#100406`, `#120306` |
| Vermelho do fundo à direita | `#780405`, `#6b0304` |
| Vinho do topo | `#3f0303` |
| Botão escuro | `#221c1e` |

A paleta se aplica à arte SeenIt; Pudd usa arte própria índigo/violeta, mantendo geometria, materiais e contraste. As imagens são conceitos de identidade visual, não screenshots das aplicações.

## Desempenho

- Uma camada de fundo em repouso e, no máximo, duas durante o crossfade. A versão anterior mantinha oito elementos de fundo em tela cheia.
- Nenhum loop de gamepad sem controle conectado. Conexão e desconexão usam eventos; a leitura do controle ocorre fora do Angular, limitada a aproximadamente 30 Hz e suspensa com a aba oculta.
- Componentes raiz e Home com `OnPush`; relógio atualizado a cada 30 segundos.
- Sem `backdrop-filter`, sem animações contínuas no fundo da entrada e sem animação de dimensões dos cards.
- Novas artes WebP: SeenIt aproximadamente 140 KB e Pudd aproximadamente 94 KB. As versões PNG da ferramenta tinham aproximadamente 2 MB cada.
- `ng serve` usa configuração de desenvolvimento, com HMR e sem otimização de produção. O build padrão continua usando produção.

`scripts/measure-performance.mjs before|after` mede navegação no Chrome com CPU limitada a 4× e salva os dados em `artifacts/qa/performance-*.json`. A comparação é um diagnóstico local, não uma garantia de FPS em todos os dispositivos. O script usa o preview estático na porta 4202: `$env:PORT='4202'; npm run preview`.

Resultado da comparação local em produção, com o mesmo roteiro e limite de CPU 4×:

| Medida | Antes | Depois |
|---|---:|---:|
| Intervalo de frame p95 | 258,1 ms | 125 ms |
| Tempo acumulado em tarefas longas | 4.701 ms | 3.348 ms |
| Camadas de fundo em repouso | 8 | 1 |
| Consultas de gamepad em 1,5 s sem controle | 86 | 0 |

Para medir sem limitação artificial de CPU, use `$env:CPU_RATE='1'; node scripts/measure-performance.mjs native`. Os seis testes de integração incluem navegação, rotas diretas, pesquisa, foco, histórico, layouts desktop/tablet/mobile, gamepad simulado e geometria da referência. O servidor de desenvolvimento também foi aberto no Chrome e validado sem erros de execução capturados.

Na medição final sem limitação artificial, o intervalo de frame p95 foi de **9,2 ms**, com **zero tarefas longas** e nenhum frame acima de 50 ms durante o roteiro. Dados completos em `artifacts/qa/performance-native.json`. Capturas finais em `artifacts/qa/reference-after.png` e `artifacts/qa/home-mobile.png`.

## Artes e prompts

Ferramenta: imagegen integrada, modo built-in. Os PNGs originais continuam na biblioteca de imagens geradas. A conversão WebP preserva a composição e está em `scripts/optimize-art.mjs`.

Arquivos usados pela aplicação:

- `public/images/backgrounds/seenit-cinematic.webp`
- `public/images/backgrounds/pudd-cinematic.webp`

Prompt SeenIt:

> Use case: stylized-concept. Asset type: full-screen background key art for a series-tracking software portfolio presented as an installed console game. Generate a polished cinematic 3D rendered editorial artwork, wide landscape 16:9. Entire left 38% is almost black burgundy negative space, clean and nearly empty, reserved for HTML typography. On the right 60%, a spectacular large brushed-metal film reel with dark reflective circular film canisters, a sweeping dark red translucent film strip twisting diagonally behind it, floating in a dynamic diagonal composition. Sculptural, tactile, sophisticated AAA game-menu key-art quality, not a flat vector, not a phone or screen mockup. Intense crimson red backlight at upper right, black shadows, soft grain, subtle red fog, bright silver edge highlights, high material realism. Subject runs from x=50% to x=95%, from y=20% to y=95%; top 16% must be unobtrusive dark burgundy so small navigation icons can sit over it. Palette black #090407, dark wine #210308, crimson #9b0713, scarlet #cb1020, restrained silver. Background bleeds all edges. No text, no logo, no letters, no UI, no superheroes, no characters, no watermark. The asset is original conceptual cover artwork, not a screenshot of the actual software.

Prompt Pudd:

> Use case: stylized-concept. Asset type: original cinematic full-screen key art for an installed software project named Pudd in a console portfolio. Wide 16:9 composition. Entire left 40% clean near-black plum negative space with a subtle indigo glow. On the right, a beautifully rendered monumental sculpture of three staggered dark polished metal modular rings and a floating translucent cobalt glass cube with intricate internal connections, dynamic diagonal orientation, cinematic hard silver rim lights and violet electric glow, dark background, premium AAA console game-menu cover quality. Tactile realistic ray-traced materials and dramatic chiaroscuro, not a vector illustration or a phone mockup. Subject at x55%-95%, y20%-95%; top16% unobtrusive dark. Palette black #080710, graphite #20202a, deep indigo #202050, lavender #8574cc, silver. No text, UI, logos, branded objects, people or watermarks. Conceptual original artwork, not a real screenshot of the application.
