# Atletiva

Aplicativo React Native com Expo, TypeScript e Expo Router, com execução em Android, iOS e web.

## Desenvolvimento

Instale as dependências com `npm ci` e inicie com `npm start`.

| Comando | Uso |
| --- | --- |
| `npm run web` | Iniciar no navegador |
| `npm run android` | Abrir em dispositivo ou emulador Android configurado |
| `npm run ios` | Abrir no simulador iOS, que exige macOS e Xcode |
| `npm run build:web` | Gerar a versão web em `dist/` |
| `npm run preview:web` | Servir a versão web gerada na porta 4173 |
| `npm run typecheck` | Verificar os tipos TypeScript |
| `npm test` | Executar os testes de navegação e configuração do Supabase |

Para testar em um iPhone físico a partir do Windows, use um cliente Expo compatível com o SDK do projeto ou um development build já configurado. A geração de bundles não substitui testes em dispositivos.

## Estrutura atual

- `src/app/`: layout de navegação, apresentação, login, cadastro (`/signup`) e recuperação de senha (`/forgot-password`).
- `assets/`: logotipo, splash e ícones referenciados pelo aplicativo e pela configuração nativa.
- `tests/`: testes do redirecionamento da apresentação e da navegação entre login, cadastro e recuperação de senha.
- `app.json`, `metro.config.js` e `tsconfig.json`: configurações Expo, Metro e TypeScript.

As telas de login, cadastro e recuperação de senha são visuais: autenticação, envio de e-mail e criação de conta ainda não estão integrados. No login, “Criar conta” abre o cadastro e “Esqueci minha senha” abre a recuperação. Os controles de voltar retornam ao login. “Enviar link de recuperação” informa que o envio está indisponível, sem simular um e-mail enviado.

Após adicionar rotas, inicie o Expo com `npm start` para atualizar os tipos gerados em `.expo/` antes de executar `npm run typecheck`.

## Validação multiplataforma

Além dos tipos e testes, gere os bundles com a CLI local:

```sh
npm exec -- expo export --platform all
```

Esse comando valida o empacotamento JavaScript e dos assets para web, iOS e Android. Não gera um APK/IPA nem comprova execução nativa. O ESLint e o Expo Doctor ainda não estão instalados; a configuração dessas ferramentas deve ser feita em tarefa própria.

`node_modules/`, `.expo/` e `dist/` são gerados localmente e não devem ser versionados. As regras de desenvolvimento estão em `AGENTS.md`.

## Supabase — ATL-001 / MT-01

O bootstrap está em `src/lib/supabase.ts`. `getSupabaseClient()` retorna um resultado
discriminado: `{ ok: true, client }` ou `{ ok: false, error: { code, message } }`.
O cliente é criado uma única vez na carga do módulo, fora da renderização. Os futuros
serviços devem verificar `ok` antes de usá-lo e apresentar a mensagem segura em caso
de erro. As telas atuais ainda não consomem esse módulo; o login continua visual.

Para configurar um ambiente autorizado:

1. Copie `.env.example` para `.env.local` na raiz.
2. Substitua os dois placeholders pela URL base do ambiente e sua chave publicável
   (`sb_publishable_...`). Obtenha a chave pelo painel ou conexão Supabase; não a
   compartilhe em chat, logs ou commits.
3. Reinicie o Expo após modificar as variáveis. O acesso estático a
   `process.env.EXPO_PUBLIC_*` permite incorporá-las ao bundle.

O projeto existente é **Atletiva**, referência `lbfgadyenegmgcmgdavm`, URL
`https://lbfgadyenegmgcmgdavm.supabase.co`. Sua identificação não autoriza operações
de escrita: nesta MT somente consultas de diagnóstico foram autorizadas. Use ambiente
local ou homologação autorizada nos testes de integração; não use contas reais.
Não há fallback automático para esse projeto quando as variáveis estão ausentes.

Somente chaves publicáveis são aceitas. Chaves `sb_secret_...` e JWTs legados,
inclusive `anon` e `service_role`, são rejeitados. `.env` e suas variantes são
ignorados, exceto `.env.example`, que contém apenas placeholders. Variáveis públicas
do Expo são visíveis no bundle: a validação em runtime não impede uma chave indevida
de ser empacotada, portanto nunca configure segredos em `EXPO_PUBLIC_*`.

A URL deve usar HTTPS; HTTP é aceito apenas para `localhost`, `127.0.0.1` ou `[::1]`
em ambiente local. Informe a URL base, sem usuário, senha, caminho, query ou fragmento.
No dispositivo físico, `localhost` aponta para o próprio dispositivo; use um endpoint
HTTPS de homologação autorizado. A configuração é validada localmente; isso não
comprova que o servidor está disponível ou que a chave pertence ao projeto.

Até a MT-03, `persistSession`, `autoRefreshToken` e `detectSessionInUrl` ficam
desativados. Não há armazenamento em AsyncStorage/localStorage, restauração de sessão,
callback ou fluxo de autenticação completo nesta etapa. O polyfill de URL é necessário
porque o SDK altera `URL.protocol`, operação incompatível com a implementação nativa
do React Native 0.88.1; ele é carregado antes do SDK e não substitui a URL no web.

Dependências diretas adicionadas e fixadas: `@supabase/supabase-js@2.120.0` e
`react-native-url-polyfill@4.0.0`. O SDK requer Node >=22; a validação local usou
Node 24.21.0. Resultados e limitações estão em `docs/reports/ATL-001.md`.
