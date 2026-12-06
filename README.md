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
| `npm test` | Executar os testes de navegação existentes |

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
