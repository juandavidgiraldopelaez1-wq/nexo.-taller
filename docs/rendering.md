# Arquitecturas de rendering en NEXO

En `npm run build` (dentro de `apps/web`) Next.js marca cada ruta: `○` = estática (SSG) y `ƒ` = dinámica (SSR, se arma en cada visita).

| Ruta              | Estrategia                                                                                         | Qué llega en el HTML                                               | Qué JavaScript se hidrata                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `/reglas`         | **SSG** (`○`): no pide datos, se genera una vez al compilar                                        | Todo el texto de las reglas                                        | Nada propio de la página; solo lo común del layout (cabecera y proveedores)                                 |
| `/` Campaña       | **SSR** (`ƒ`) con componentes de servidor (RSC)                                                    | Las 6 tarjetas de misión completas (nombre, riesgo, cifras, roles) | Nada propio: las tarjetas son RSC y los enlaces `Link` usan el código común de Next                         |
| `/catalogo`       | **SSR + composición RSC**: la página (servidor) carga y valida; `FiltrosCatalogo` (cliente) filtra | Los 18 héroes, ya filtrados si la URL trae `?nombre=` o `?rol=`    | `FiltrosCatalogo`: buscador, selector de rol y escritura de la URL                                          |
| `/formacion/[id]` | **SSR de datos + planificador CSR**                                                                | Los héroes disponibles y el panel inicial del equipo               | `FiltrosCatalogo` y `PanelEquipo` (estado del equipo con Context); se arma el equipo sin volver al servidor |
| `/heroes/[id]`    | **SSR**                                                                                            | Los datos del héroe                                                | Nada propio de la página                                                                                    |

## Cómo lo comprobé

1. **HTML inicial:** en `/catalogo?rol=Control` abrí el código fuente (Ctrl+U) y aparecen los 6 héroes de Control antes de que corra JavaScript.
2. **Sin JavaScript:** con JavaScript desactivado (DevTools → Ctrl+Shift+P → "Disable JavaScript") las misiones y los héroes se ven igual, pero el buscador no filtra: esa parte es la que se hidrata.
3. **Build:** `/reglas` sale con `○` (estática) y `/`, `/catalogo`, `/formacion/[id]` y `/heroes/[id]` con `ƒ` (dinámicas, porque usan `cache: "no-store"` o parámetros).

## Por qué `cache: "no-store"` en el catálogo

El catálogo viene de la API docente y puede cambiar; con `no-store` cada visita trae datos frescos (SSR). La página de reglas no depende de la API, así que conviene que sea estática: se sirve más rápido y no consume la API.
