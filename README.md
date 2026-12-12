# LinkedOut

<img src="docs/screenshots/00-icone.png" alt="Ícone do LinkedOut" width="96" align="right">

App mobile (React Native / Expo) que encontra empresas de uma cidade, ou de um bairro/setor, pelo
Google Maps. Ele lê o site de cada empresa para achar **telefone, WhatsApp, e-mail e página de vagas**,
gera um **relatório em PDF** e salva as empresas na **agenda do celular**.

O app é independente: o banco de dados, a coleta e o PDF rodam no próprio celular, sem servidor.

## Telas

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-onde.png" width="200"><br><sub><b>1.</b> Onde procurar</sub></td>
    <td align="center"><img src="docs/screenshots/02-areas.png" width="200"><br><sub><b>2.</b> Tipo de empresa, com sugestões</sub></td>
    <td align="center"><img src="docs/screenshots/03-quantidade.png" width="200"><br><sub><b>3.</b> Quantidade e resumo</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/04-andamento.png" width="200"><br><sub><b>4.</b> Andamento da busca</sub></td>
    <td align="center"><img src="docs/screenshots/05-navegador.png" width="200"><br><sub><b>5.</b> Navegador interno (para resolver CAPTCHA)</sub></td>
    <td align="center"><img src="docs/screenshots/06-resultados.png" width="200"><br><sub><b>6.</b> Resultados (contatos omitidos)</sub></td>
  </tr>
</table>

## Rodar em desenvolvimento
```
cd mobile
npm install
npx expo start      # escaneie o QR code com o app Expo Go
```
Celular e computador precisam estar na mesma rede Wi-Fi.

## Gerar o APK (Android)
Na pasta `mobile/`, com uma conta gratuita no [Expo](https://expo.dev):
```
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
Ao terminar, o EAS mostra um link e um QR code para baixar e instalar o APK.
Se a pasta não for um repositório git, rode com `EAS_NO_VCS=1` na frente do comando.
Para a Play Store, use `--profile production` (gera `.aab`).

## Como o código está organizado
Camadas em `mobile/src/`, cada uma só conversa com a de baixo:

| Camada | Pasta | O que faz |
|---|---|---|
| Telas | `pages/` | Fluxo: nova busca (3 passos), andamento, resultados |
| Componentes | `components/` | Botão, campos, chips, seletor de estado, WebView |
| Serviços | `services/` | Regras: busca, coleta, Google Maps, sites, validação, PDF, contatos |
| Repositórios | `repositories/` | Acesso ao banco, sem regra de negócio |
| Banco | `database/` | SQLite local (`expo-sqlite`) |
| Dados | `data/` | Estados, municípios (IBGE) e áreas sugeridas |

A leitura do Google Maps é feita por um `WebView` controlado por código (`services/mapsService.js`
e `components/Navegador.js`). Se o Google pedir CAPTCHA, o botão "Ver o navegador" mostra a página
para resolver.

Limites: a coleta só avança com o app aberto (a tela fica ligada durante a busca). Se o Google
mudar a página do Maps, os seletores em `mapsService.js` precisam ser ajustados.

## Aviso
A coleta lê páginas públicas do Google Maps e dos sites das empresas. Isso pode ir contra os
termos de uso do Google, e o Google pode bloquear o acesso (CAPTCHA). Os contatos coletados são
dados pessoais/comerciais: use conforme a LGPD e só para fins legítimos.
