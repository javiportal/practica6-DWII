"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const EsquemaReserva = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio."),
  correo: z.string().email("El correo no es válido."),
  fecha: z.string().min(1, "La fecha es obligatoria."),
  servicioId: z.coerce.number({ message: "Debe seleccionar un servicio." }),
});

export async function crearReserva(_estadoPrevio: any, formData: FormData) {
  const campos = EsquemaReserva.safeParse({
    nombre: formData.get("nombre"),
    correo: formData.get("correo"),
    fecha: formData.get("fecha"),
    servicioId: formData.get("servicioId"),
  });

  if (!campos.success) {
    return {
      errores: campos.error.flatten().fieldErrors,
      mensaje: "Error de validación.",
    };
  }

  const servicio = await prisma.servicio.findUnique({
    where: { id: campos.data.servicioId },
  });

  if (!servicio) {
    return { errores: { servicioId: ["El servicio no existe."] }, mensaje: "" };
  }

  const inicioNueva = new Date(campos.data.fecha);
  const finNueva = new Date(inicioNueva.getTime() + servicio.duracion * 60_000);

  // Buscar reservas activas del mismo servicio que se solapen con el rango solicitado
  const conflicto = await prisma.$queryRaw<{ id: number }[]>`
    SELECT r.id
    FROM "Reserva" r
    JOIN "Servicio" s ON s.id = r."servicioId"
    WHERE r."servicioId" = ${campos.data.servicioId}
      AND r.estado <> 'cancelada'
      AND r.fecha < ${finNueva}
      AND r.fecha + (s.duracion || ' minutes')::interval > ${inicioNueva}
    LIMIT 1
  `;

  if (conflicto.length > 0) {
    return {
      errores: { fecha: ["Ya existe una reserva para este servicio en ese horario."] },
      mensaje: "Conflicto de horario.",
    };
  }

  await prisma.reserva.create({
    data: {
      nombre: campos.data.nombre,
      correo: campos.data.correo,
      fecha: inicioNueva,
      servicioId: campos.data.servicioId,
    },
  });

  revalidatePath("/reservas");
  redirect("/reservas");
}

export async function cancelarReserva(id: number) {
  try {
    await prisma.reserva.update({
      where: { id },
      data: { estado: "cancelada" },
    });
    revalidatePath("/reservas");
    return { exito: true };
  } catch {
    return { exito: false, mensaje: "No se pudo cancelar la reserva." };
  }
}

export async function confirmarReserva(id: number) {
  try {
    await prisma.reserva.update({
      where: { id },
      data: { estado: "confirmada" },
    });
    revalidatePath("/reservas");
    return { exito: true };
  } catch {
    return { exito: false, mensaje: "No se pudo confirmar la reserva." };
  }
}