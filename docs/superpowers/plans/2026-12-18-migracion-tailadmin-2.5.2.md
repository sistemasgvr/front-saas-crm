# Migración del frontend a TailAdmin 2.5.2 — diseño y plan

**Objetivo:** que los componentes del CRM sean los de TailAdmin 2.5.2, consistentes y responsive.

## Regla de oro
- Si el template lo tiene, manda el template: se conserva solo la API (props) y el comportamiento del CRM.
- Si el template no lo tiene, se conserva lo del CRM con el estilo del template: tablas → tarjetas en móvil,
  métricas compactas, chats, tablero de leads, llamada en curso.
- Se puede instalar lo que falte. No cambian permisos, datos, textos ni anclas `data-tour*`.

## Enfoques considerados
1. **Elegido:** copiar los primitivos del template a `src/components/tailadmin/` y que los componentes del CRM
   los usen por dentro. Las pantallas no cambian de API y una actualización futura se compara archivo a archivo.
2. Copiar solo clases CSS: más rápido, pero se vuelve a desfasar (es lo que pasó con la 2.3.0).
3. Reescribir las pantallas con la API del template: mucho más riesgo, mismo resultado visual.

## Restricciones
- `tailadmin-nextjs-2.5.2/` es referencia (ignorada por git); nunca se importa desde el CRM.
- `src/components/tailadmin/` se genera con `scripts/sync-tailadmin.cjs`; no se edita a mano.
- Sin `next-intl`: el CRM es solo español.
- Iconos: los primitivos traen los del template; las pantallas siguen con Iconify (`ui/Icon`).

## Tokens
| Antes | Template 2.5.2 |
|---|---|
| `text-theme-xs` / `text-theme-sm` / `text-theme-xl` | `text-xs` / `text-sm` / `text-title-lg` |
| `text-title-sm` (30px) / `text-title-md` (36px) | `text-heading-five` / `text-heading-four` |
| `success-*` / `error-*` / `warning-*` / `blue-light-*` | `green-*` / `red-*` / `amber-*` / `sky-*` |
| `bg-gray-dark` (popups) | `bg-[#1E2635]` |
| `white/[0.03]`, `white/[0.05]` | `white/3`, `white/5` |

## Etapas
- [ ] 1. Dependencias, script de sincronización, tokens y `globals.css`.
- [ ] 2. Componentes base: botón, insignia, aviso, avatar, campos, selectores, interruptor, modal, menú, tooltip,
      paginación, tarjetas, carga.
- [ ] 3. Barra lateral (móvil < 1280 px), cabecera, menú de usuario, notificaciones.
- [ ] 4. Pantallas con equivalente: botones y campos hechos a mano → componentes.
- [ ] 5. Chats, tablero, llamadas: mismo diseño, componentes y tokens del template.
- [ ] 6. Borrar lo que quede sin uso; actualizar Next.js y React.
- [ ] 7. Tipos, lint, pruebas y revisión en navegador (móvil, tablet, escritorio; claro y oscuro).

## Qué vigilar
- Menús y globos dentro de un modal deben quedar encima y no cerrarlo.
- Formularios que leen `FormData` (`name`) o usan `ref` de react-hook-form deben seguir enviando lo mismo.
- Los recorridos guiados resaltan elementos por `data-tour*` y necesitan la barra lateral visible.
- El chat en móvil ocupa toda la pantalla: no debe romperse con el nuevo contenedor.
- Escape y clic fuera no deben cerrar un modal mientras guarda.
