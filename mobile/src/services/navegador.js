// Ponte entre os servicos e o WebView (o "navegador" que o app controla por codigo).
// O componente <Navegador /> registra aqui o "driver"; os servicos so usam esta API.
// A WebView so existe durante a coleta (economiza memoria e bateria), entao as chamadas
// esperam o driver ficar pronto em vez de falhar.

let driver = null;
let aguardando = [];

function obter() {
  if (driver) return Promise.resolve(driver);
  return new Promise((resolve, reject) => {
    const retomar = (d) => {
      clearTimeout(timer);
      resolve(d);
    };
    const timer = setTimeout(() => {
      aguardando = aguardando.filter((f) => f !== retomar);
      reject(new Error("O navegador interno não iniciou."));
    }, 15000);
    aguardando.push(retomar);
  });
}

export const navegador = {
  registrar(d) {
    driver = d;
    if (d) {
      aguardando.forEach((f) => f(d));
      aguardando = [];
    }
  },

  /** Abre a URL e espera a pagina carregar. */
  async ir(url) {
    return (await obter()).ir(url);
  },

  /** Executa uma expressao JS dentro da pagina e devolve o resultado (aceita Promise). */
  async executar(expressao) {
    return (await obter()).executar(expressao);
  },

  /** Espera ate um seletor CSS existir. Devolve true/false. */
  esperar(seletor, ms) {
    return this.executar(`new Promise((resolve) => {
      const fim = Date.now() + ${ms};
      const tick = () => {
        if (document.querySelector(${JSON.stringify(seletor)})) resolve(true);
        else if (Date.now() > fim) resolve(false);
        else setTimeout(tick, 300);
      };
      tick();
    })`);
  },
};
