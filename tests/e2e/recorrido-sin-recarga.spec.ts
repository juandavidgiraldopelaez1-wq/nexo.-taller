import { expect, test, type Page } from "@playwright/test";

// Recorrido propio de NEXO (complementa a recorrido.spec.ts de la docente, que se deja igual).
//
// Por qué existe: la sesión de NEXO vive SOLO en memoria (Context de React, decisión del paso 19), así que
// cualquier recarga completa (page.reload o page.goto) cierra la sesión a propósito. La prueba de la docente
// recarga en el paso 4 y luego usa page.goto("/equipos"), por lo que falla con este diseño aunque la app
// funcione. Esta prueba recorre el mismo flujo navegando como una persona: con los enlaces de la interfaz
// (navegación del cliente, sin recargar), y comprueba igual que el equipo se lee de la API en /equipos.
//
// Ejecución (misma cuenta de prueba que la de la docente):
//   NEXO_URL=https://nexo-taller-apps.vercel.app NEXO_ALIAS=tu_alias NEXO_CLAVE=tu-clave npx playwright test recorrido-sin-recarga
const textos = {
  ingresar: /^ingresar$/i,
  salir: /^salir$/i,
  alias: /alias/i,
  clave: /clave|contraseña/i,
  verMision: /^ver misión/i, // tarjetas de misión de la campaña (aria-label)
  reclutar: /reclutar agente/i,
  nombreEquipo: /nombre del equipo/i,
  guardarEquipo: /guardar equipo/i,
  equipoGuardado: /equipo guardado/i,
  misEquipos: /^mis equipos$/i,
  editar: /^editar$/i,
  guardarCambios: /guardar cambios/i,
  eliminar: /^eliminar$/i,
  confirmarEliminar: /^sí, eliminar$/i,
};

const alias = process.env.NEXO_ALIAS;
const clave = process.env.NEXO_CLAVE;
test.skip(!alias || !clave, "Define NEXO_ALIAS y NEXO_CLAVE con una cuenta de prueba propia.");

// Única carga completa del recorrido: abrir la página de acceso. Después todo es navegación del cliente.
async function ingresar(page: Page) {
  await page.goto("/ingresar");
  await page.getByLabel(textos.alias).fill(alias!);
  await page.getByLabel(textos.clave).fill(clave!);
  await page.getByRole("button", { name: textos.ingresar }).click();
  await expect(page.getByRole("button", { name: textos.salir })).toBeVisible();
}

test("flujo completo sin recargar: crear, recuperar, editar y eliminar un equipo", async ({ page }) => {
  const nombre = `Propia ${Date.now().toString(36)}`;
  const nuevoNombre = `${nombre} editado`;

  await test.step("1. Ingresar con la cuenta de prueba", async () => {
    await ingresar(page);
  });

  await test.step("2. Ir a la primera misión desde la campaña y reclutar dos héroes", async () => {
    await page.getByRole("link", { name: "Campaña" }).click();
    await page.getByRole("link", { name: textos.verMision }).first().click();
    await expect(page).toHaveURL(/\/formacion\/\d+/);
    const botones = page.getByRole("button", { name: textos.reclutar });
    await expect(botones.first()).toBeVisible();
    await botones.nth(0).click();
    await botones.nth(0).click(); // el primero ya dice «Retirar»: el siguiente «Reclutar» pasa a ser el n.º 0
    await expect(page.getByRole("button", { name: /retirar agente/i })).toHaveCount(2);
  });

  await test.step("3. Guardar el equipo en la API", async () => {
    await page.getByLabel(textos.nombreEquipo).fill(nombre);
    await page.getByRole("button", { name: textos.guardarEquipo }).click();
    await expect(page.getByRole("status").filter({ hasText: textos.equipoGuardado })).toBeVisible();
  });

  await test.step("4. Abrir Mis equipos con el enlace y encontrar el equipo (lo lee de GET /equipos)", async () => {
    await page.getByRole("navigation").getByRole("link", { name: textos.misEquipos }).click();
    await expect(page).toHaveURL(/\/equipos$/);
    await expect(page.getByText(nombre, { exact: true })).toBeVisible();
  });

  const fila = (texto: string) => page.getByRole("listitem").filter({ hasText: texto });

  await test.step("5. Editar el nombre del equipo", async () => {
    await fila(nombre).getByRole("button", { name: textos.editar }).click();
    await page.getByLabel(textos.nombreEquipo).fill(nuevoNombre);
    await page.getByRole("button", { name: textos.guardarCambios }).click();
    await expect(page.getByText(nuevoNombre, { exact: true })).toBeVisible();
  });

  await test.step("6. Eliminar el equipo (con confirmación)", async () => {
    await fila(nuevoNombre).getByRole("button", { name: textos.eliminar }).click();
    await page.getByRole("dialog").getByRole("button", { name: textos.confirmarEliminar }).click();
    await expect(page.getByText(nuevoNombre, { exact: true })).toHaveCount(0);
  });

  await test.step("7. Cerrar sesión", async () => {
    await page.getByRole("button", { name: textos.salir }).click();
    await expect(page.getByRole("link", { name: textos.ingresar })).toBeVisible();
  });
});
