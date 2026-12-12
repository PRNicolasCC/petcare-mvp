export default function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <header className="encabezado-pagina">
      <div className="encabezado-pagina__textos">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1 className="titulo">{title}</h1>
        {subtitle ? <p className="texto-secundario">{subtitle}</p> : null}
      </div>
      {actions ? <div className="encabezado-pagina__acciones">{actions}</div> : null}
    </header>
  );
}
