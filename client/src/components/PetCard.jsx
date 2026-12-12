import { Trash2 } from 'lucide-react';
import { SpeciesIcon } from './Iconos.jsx';

export default function PetCard({ pet, onDelete }) {
  return (
    <article className="tarjeta-mascota tarjeta-mascota--app">
      <div className="placa" aria-hidden="true">
        <span>{pet.name.slice(0, 2).toUpperCase()}</span>
      </div>

      <div className="tarjeta-mascota__info">
        <div className="tarjeta-mascota__titulo">
          <h3>{pet.name}</h3>
          <span className="etiqueta-suave">
            <SpeciesIcon species={pet.species} size={14} />
            {pet.species}
          </span>
        </div>
        <p className="texto-secundario">
          {pet.breed || 'Sin raza registrada'}
          {pet.age ? ` · ${pet.age} ${pet.age === 1 ? 'año' : 'años'}` : ''}
          {pet.weight ? ` · ${pet.weight} kg` : ''}
        </p>
        {pet.notes ? <p className="tarjeta-mascota__nota">“{pet.notes}”</p> : null}
      </div>

      {onDelete ? (
        <button
          type="button"
          className="boton boton--peligro boton--pequeno"
          onClick={() => onDelete(pet)}
        >
          <Trash2 size={16} aria-hidden="true" />
          Eliminar
        </button>
      ) : null}
    </article>
  );
}
