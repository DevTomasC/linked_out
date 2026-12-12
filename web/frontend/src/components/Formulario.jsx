import { useState } from "react";

const ESTADOS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

export default function Formulario({ onEnviar, desabilitado }) {
  const [estado, setEstado] = useState("");
  const [cidade, setCidade] = useState("");
  const [areas, setAreas] = useState([]);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");

  function adicionarArea(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      const nova = texto.trim();
      if (nova && !areas.includes(nova)) setAreas([...areas, nova]);
      setTexto("");
    }
  }

  function enviar(e) {
    e.preventDefault();
    if (!estado || !cidade || areas.length === 0) {
      setErro("Preencha estado, cidade e ao menos uma area.");
      return;
    }
    setErro("");
    onEnviar({ estado, cidade, areas });
  }

  return (
    <form className="card" onSubmit={enviar}>
      <select value={estado} onChange={(e) => setEstado(e.target.value)}>
        <option value="">Estado</option>
        {ESTADOS.map((uf) => (
          <option key={uf}>{uf}</option>
        ))}
      </select>

      <input placeholder="Cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} />

      <div className="tags">
        {areas.map((a) => (
          <span className="tag" key={a} onClick={() => setAreas(areas.filter((x) => x !== a))}>
            {a} ×
          </span>
        ))}
        <input
          placeholder="Area (Enter para adicionar)"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={adicionarArea}
        />
      </div>

      <button disabled={desabilitado}>Buscar empresas</button>
      {erro && <p className="erro">{erro}</p>}
    </form>
  );
}
