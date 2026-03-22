"use client";

import { cancelarReserva, confirmarReserva } from "@/app/actions/reservas";
import { useState } from "react";
import { botonPeligro } from "@/lib/estilos";

export function BotonCancelarReserva({ id }: { id: number }) {
  const [error, setError] = useState<string | null>(null);

  async function manejarClick() {
    const resultado = await cancelarReserva(id);
    if (!resultado.exito) {
      setError(resultado.mensaje ?? "Error desconocido.");
    }
  }

  return (
    <div>
      <button onClick={manejarClick} className={botonPeligro}>
        Cancelar
      </button>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

export function BotonConfirmarReserva({ id }: { id: number }) {
  const [error, setError] = useState<string | null>(null);

  async function manejarClick() {
    const resultado = await confirmarReserva(id);
    if (!resultado.exito) {
      setError(resultado.mensaje ?? "Error desconocido.");
    }
  }

  return (
    <div>
      <button
        onClick={manejarClick}
        className="text-sm text-green-600 hover:text-green-800 transition-colors"
      >
        Confirmar
      </button>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}