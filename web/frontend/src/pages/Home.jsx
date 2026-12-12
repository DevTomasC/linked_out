import { useState, useEffect } from "react";
import { criarBusca, obterBusca, listarEmpresas } from "../services/api";
import Formulario from "../components/Formulario";
import Progresso from "../components/Progresso";
import TabelaEmpresas from "../components/TabelaEmpresas";

export default function Home() {
  const [busca, setBusca] = useState(null);
  const [empresas, setEmpresas] = useState([]);
  const [soWhats, setSoWhats] = useState(false);
  const [soEmail, setSoEmail] = useState(false);
  const [erro, setErro] = useState("");

  const carregando = busca && (busca.status === "pendente" || busca.status === "coletando");

  // consulta o status a cada 2 segundos enquanto estiver carregando
  useEffect(() => {
    if (!carregando) return;
    const timer = setInterval(async () => {
      setBusca(await obterBusca(busca.id));
    }, 2000);
    return () => clearInterval(timer);
  }, [carregando, busca?.id]);

  // quando concluir (ou mudar o filtro), carrega a tabela
  useEffect(() => {
    if (busca?.status !== "concluido") return;
    listarEmpresas(busca.id, soWhats, soEmail).then(setEmpresas);
  }, [busca?.status, soWhats, soEmail]);

  async function iniciar(dados) {
    setErro("");
    setEmpresas([]);
    try {
      setBusca(await criarBusca(dados));
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <main>
      <h1>LinkedOut</h1>
      <Formulario onEnviar={iniciar} desabilitado={carregando} />
      {erro && <p className="erro">{erro}</p>}
      {busca && <Progresso busca={busca} carregando={carregando} />}
      {busca?.status === "concluido" && (
        <TabelaEmpresas
          buscaId={busca.id}
          empresas={empresas}
          soWhats={soWhats}
          setSoWhats={setSoWhats}
          soEmail={soEmail}
          setSoEmail={setSoEmail}
        />
      )}
    </main>
  );
}
