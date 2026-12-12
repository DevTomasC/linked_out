import { urlPdf } from "../services/api";

function Link({ url }) {
  return url ? (
    <a href={url} target="_blank">
      abrir
    </a>
  ) : (
    "-"
  );
}

export default function TabelaEmpresas({ buscaId, empresas, soWhats, setSoWhats, soEmail, setSoEmail }) {
  return (
    <div className="card">
      <div>
        <label>
          <input type="checkbox" checked={soWhats} onChange={(e) => setSoWhats(e.target.checked)} />
          So com WhatsApp
        </label>
        <label>
          <input type="checkbox" checked={soEmail} onChange={(e) => setSoEmail(e.target.checked)} />
          So com e-mail
        </label>
        <a href={urlPdf(buscaId)} target="_blank">
          Baixar PDF
        </a>
      </div>

      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Area</th>
            <th>Telefone</th>
            <th>WhatsApp</th>
            <th>E-mail</th>
            <th>Site</th>
            <th>Trabalhe conosco</th>
          </tr>
        </thead>
        <tbody>
          {empresas.map((e) => (
            <tr key={e.id}>
              <td>{e.nome}</td>
              <td>{e.area}</td>
              <td>{e.telefone || "-"}</td>
              <td>{e.whatsapp_valido ? "Sim" : "Nao"}</td>
              <td>{e.email_valido ? e.email : "-"}</td>
              <td><Link url={e.site} /></td>
              <td><Link url={e.trabalhe_conosco_url} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
