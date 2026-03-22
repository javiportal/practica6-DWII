import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { BotonCancelarReserva, BotonConfirmarReserva } from "./boton-eliminar";
import { tarjeta } from "@/lib/estilos";

const etiquetaEstado: Record<string, string> = {
  pendiente: "bg-yellow-50 text-yellow-700 border-yellow-200",
  confirmada: "bg-green-50 text-green-700 border-green-200",
  cancelada: "bg-gray-100 text-gray-500 border-gray-200",
};

const estadosValidos = ["pendiente", "confirmada", "cancelada"];

export default async function PaginaReservas({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  const { estado } = await searchParams;
  const filtroEstado = estado && estadosValidos.includes(estado) ? estado : undefined;

  const reservas = await prisma.reserva.findMany({
    where: filtroEstado ? { estado: filtroEstado } : undefined,
    orderBy: { fecha: "asc" },
    include: { servicio: true },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Reservas</h1>
        <Link
          href="/reservas/nueva"
          className="bg-black text-white px-4 py-2 rounded text-sm hover:bg-gray-800 transition-colors"
        >
          Nueva reserva
        </Link>
      </div>

      <div className="flex gap-2 mb-6">
        <Link
          href="/reservas"
          className={`px-3 py-1 rounded text-sm border transition-colors ${
            !filtroEstado
              ? "bg-black text-white border-black"
              : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
          }`}
        >
          Todas
        </Link>
        {estadosValidos.map((e) => (
          <Link
            key={e}
            href={`/reservas?estado=${e}`}
            className={`px-3 py-1 rounded text-sm border transition-colors capitalize ${
              filtroEstado === e
                ? "bg-black text-white border-black"
                : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
            }`}
          >
            {e}
          </Link>
        ))}
      </div>

      {reservas.length === 0 ? (
        <p className="text-sm text-gray-400">No hay reservas registradas.</p>
      ) : (
        <ul className="space-y-3">
          {reservas.map((reserva) => (
            <li
              key={reserva.id}
              className={`${tarjeta} flex items-start justify-between`}
            >
              <div>
                <p className="font-medium text-sm">{reserva.nombre}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {reserva.correo}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {reserva.servicio.nombre}{" "}
                  {new Date(reserva.fecha).toLocaleString("es-SV")}
                </p>
                <span
                  className={`inline-block mt-2 text-xs px-2 py-0.5 rounded border ${
                    etiquetaEstado[reserva.estado] ??
                    etiquetaEstado.pendiente
                  }`}
                >
                  {reserva.estado}
                </span>
              </div>

              {reserva.estado === "pendiente" && (
                <div className="flex flex-col gap-2 text-right shrink-0 ml-4">
                  <BotonConfirmarReserva id={reserva.id} />
                  <BotonCancelarReserva id={reserva.id} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}