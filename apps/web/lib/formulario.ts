import { z } from "zod";

// Reglas de la API para crear o reemplazar un equipo: nombre de 3 a 60 caracteres (sin espacios sobrantes)
// y de 2 a 4 IDs de héroes, enteros positivos y sin repetir. En la API integrantes es number[].
export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(60, "El nombre admite como máximo 60 caracteres."),
  integrantes: z
    .array(z.number().int("Cada integrante debe ser un ID entero.").positive("Cada integrante debe ser un ID positivo."))
    .min(2, "Recluta al menos 2 héroes.")
    .max(4, "El equipo admite como máximo 4 héroes.")
    .refine(ids => new Set(ids).size === ids.length, "No repitas héroes en el equipo."),
});

export type DatosEquipo = z.infer<typeof equipoSchema>;

// Lee un formulario HTML: el nombre y TODOS los campos "integrantes" (getAll), convierte los IDs a número
// y devuelve el resultado discriminado de Zod: { success: true, data } o { success: false, error }.
export function leerFormulario(form: FormData) {
  const nombre = form.get("nombre");
  const datos = {
    nombre: typeof nombre === "string" ? nombre : "",
    integrantes: form.getAll("integrantes").map(valor => Number(valor)),
  };
  return equipoSchema.safeParse(datos);
}

// Esquema del formulario con React Hook Form. useFieldArray guarda cada integrante como un objeto
// ({ heroeId }), así que primero se convierte a number[] y después se valida con equipoSchema (pipe).
// Los errores conservan las rutas de la API: "nombre", "integrantes" e "integrantes.N".
export const formularioEquipoSchema = z
  .object({
    nombre: z.string(),
    integrantes: z.array(z.object({ heroeId: z.number() })),
  })
  .transform(valores => ({ nombre: valores.nombre, integrantes: valores.integrantes.map(i => i.heroeId) }))
  .pipe(equipoSchema);

export type ValoresFormularioEquipo = z.input<typeof formularioEquipoSchema>;