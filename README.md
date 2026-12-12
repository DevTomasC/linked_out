# LinkedOut

<img src="docs/screenshots/00-icone.png" alt="Ícone do LinkedOut" width="96" align="right">

Encontra empresas de uma cidade (ou de um bairro/setor) pelo Google Maps, lê o site de cada uma
para achar **telefone, WhatsApp, e-mail e página de vagas**, e permite gerar um **relatório em PDF**
ou salvar as empresas na **agenda do celular**.

Tem duas versões: um app **web** (React + API FastAPI) e um app **mobile** (React Native / Expo)
que funciona sozinho, sem servidor.

## Telas do app mobile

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

## Estrutura
```
web/backend    API FastAPI + coleta (Playwright)
web/frontend   app web (React + Vite)
mobile/        app React Native (Expo)
```

## Rodar com Docker
```
cd web
docker compose up --build
```
- Tela: http://localhost:5173
- API (docs): http://localhost:8000/docs

Apagar tambem o banco: `docker compose down -v` (dentro de `web/`)

## Rodar sem Docker
```
cd web/backend
pip install -r requirements.txt
playwright install chromium
uvicorn app.main:app --port 8000

cd web/frontend
npm install
npm run dev
```

## App mobile (React Native / Expo)
App **independente**: nao usa a API nem o `web/`. Tudo roda no proprio celular.
```
cd mobile
npm install
npx expo start      # escaneie o QR code com o app Expo Go
```
Como cada parte do backend foi reescrita no app (mesmas camadas):

| Backend (Python) | App (`mobile/src/`) |
|---|---|
| SQLite + SQLAlchemy | `database/` (expo-sqlite) |
| `repositories/` | `repositories/buscaRepo.js`, `empresaRepo.js` |
| `services/busca_service.py` | `services/buscaService.js` |
| `services/coleta_service.py` | `services/coletaService.js` |
| Playwright (`maps_service.py`) | `services/mapsService.js` + WebView (`components/Navegador.js`) |
| `site_service.py` (requests + BeautifulSoup) | `services/siteService.js` (fetch + regex) |
| `validacao.py` | `services/validacao.js` |
| reportlab (`pdf_service.py`) | `services/pdfService.js` (expo-print) |
| routers (HTTP) | `pages/Home.js` chama os services direto |

Limites: a coleta so anda com o app aberto (a tela fica ligada durante a busca).
Se o Google pedir CAPTCHA, ligue "Ver navegador interno" para resolver.

### Gerar o APK (Android)
Na pasta `mobile/`, com uma conta gratuita no [Expo](https://expo.dev):
```
npm install -g eas-cli
eas login
EAS_NO_VCS=1 eas build -p android --profile preview
```
Ao terminar, o EAS mostra um link e um QR code para baixar e instalar o APK.
(`EAS_NO_VCS=1` so e necessario se a pasta nao for um repositorio git.)
Para a Play Store, use `--profile production` (gera `.aab`).

## Aviso
A coleta le paginas publicas do Google Maps e dos sites das empresas. Isso pode ir contra os
termos de uso do Google e o Google pode bloquear (CAPTCHA). Os dados de contato coletados sao
dados pessoais/comerciais: use conforme a LGPD e so para fins legitimos.

