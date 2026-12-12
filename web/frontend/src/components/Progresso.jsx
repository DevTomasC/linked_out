export default function Progresso({ busca, carregando }) {
  return (
    <div className="card">
      {carregando && <div className="spinner"></div>}
      <b>Status: {busca.status}</b>
      {busca.erro && <p className="erro">{busca.erro}</p>}
      <ul>
        {Object.entries(busca.progresso).map(([area, total]) => (
          <li key={area}>
            {area}: {total} empresas
          </li>
        ))}
      </ul>
    </div>
  );
}
