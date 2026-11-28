# Dev Console

Portfólio Angular standalone com navegação inspirada em um console. Não é um produto oficial da Sony. Toda a arte incluída é própria e conceitual.

A composição da Home, a paleta extraída da referência, as otimizações de desempenho e os prompts das artes estão em [docs/visual-reference.md](docs/visual-reference.md).

## Executar

Node 22.12+ ou 24. Instale com `npm ci`, execute `npm start` e abra `http://localhost:4200`. Use `npm run build` para gerar `dist/`. O servidor de produção precisa redirecionar rotas desconhecidas para `index.html` (SPA).

## Personalizar

Edite **src/app/core/constants/content.ts**:

- `projects`: capas, fundos, screenshots, descrição, objetivo, funcionalidades, situação e URLs. Novos projetos aparecem automaticamente na biblioteca; não é necessário editar componentes.

Ao abrir um projeto, a tela **Acessar projeto** apresenta o acesso no estilo de uma tela de download do console e as especificações abaixo. Configure `liveUrl` com a URL HTTPS publicada para ativar o botão de acesso. `githubUrl` habilita o link do repositório. Não há download ou progresso simulado; campos não informados permanecem identificados.
- `profile`: nome, atuação, resumo, especialidades, trajetória, objetivos e avatar. Campos entre colchetes são placeholders explícitos.
- `technologies`: nome, ícone textual, categoria e descrição opcional. Não há níveis fictícios.
- `experience` e `education`: trajetória profissional e formação. As listas iniciais estão vazias.
- `contacts`: links com `label`, `icon`, `url`, `enabled`. Configure HTTPS para GitHub/LinkedIn/portfólio, `mailto:` para e-mail e uma URL HTTPS terminada em `.pdf` para o currículo. Somente links habilitados e com protocolo permitido são exibidos. O app Currículo lista os PDFs cadastrados.

Assets locais em `public/images/{backgrounds,projects,profile,technologies}`. As capas incluídas são conceitos, não screenshots reais. A galeria apresenta um estado vazio até receber imagens. `scripts/create-assets.py` regenera as ilustrações originais; não execute após substituí-las por arte própria. Ícones e fontes locais podem ser colocados em `public/icons` e `public/fonts`.

## Navegar

Na entrada, clique no Visitante ou pressione Enter. Na Home use ←/→ para selecionar; Enter abre o aplicativo. ↑ leva às guias, ↓ volta à faixa e à ação principal. Escape retorna à Home nas páginas internas e à seleção de usuário na Home. Tab mantém a navegação convencional. Clique seleciona e a ação principal abre; duplo clique também abre. A seleção e a guia são preservadas ao voltar à Home durante a sessão. Pesquisa e configurações estão no cabeçalho.

Gamepads com mapeamento padrão: direcional ou analógico, botão 0 para confirmar e 1 para voltar, com repetição limitada. Outros mapeamentos usam o fallback teclado/mouse, sem presumir botões. Movimento reduzido acompanha o sistema operacional. Não há login, backend ou áudio automático.

## Verificar

`npm run build` verifica TypeScript e templates. `npm test` executa os fluxos de integração Playwright, iniciando um servidor local. Instale o navegador de testes com `npx playwright install chromium` se necessário.

Em ambientes Windows restritos nos quais o executável esbuild não consegue consultar diretórios superiores, use `node scripts/restricted-build.cjs build`. O adaptador mantém a compilação Angular e resolve arquivos pelo processo Node, sem alterar dependências. Para inspecionar o resultado de produção, execute `node scripts/preview.mjs` e abra `http://127.0.0.1:4200`; os testes reutilizam esse servidor quando disponível. Os testes usam o Chrome instalado em seu caminho padrão no Windows; `CHROME_PATH` permite escolher outro executável.
