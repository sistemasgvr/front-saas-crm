/**
 * Copia los primitivos de TailAdmin al CRM adaptando solo los imports.
 * Uso: node scripts/sync-tailadmin.cjs   (requiere el clon ./tailadmin-nextjs-2.5.2)
 *
 * `src/components/tailadmin/` es generado: no lo edites a mano. El comportamiento
 * propio del CRM va en los componentes que lo envuelven (src/components/ui, form…).
 */
const fs = require("node:fs");
const path = require("node:path");

const raiz = path.resolve(__dirname, "..");
const origen = path.join(raiz, "tailadmin-nextjs-2.5.2", "src");
const destino = path.join(raiz, "src", "components", "tailadmin");

const PRIMITIVOS = [
  "alert", "avatar", "badge", "button", "card", "checkbox", "collapsible", "combobox", "dialog",
  "dropdown", "field", "file-input", "input", "input-group", "label", "pagination", "popover",
  "radio-group", "scroll-area", "select", "separator", "sheet", "sidebar", "skeleton", "spinner",
  "switch", "table", "tabs", "textarea", "tooltip",
];

/** El template lo importa por archivo: no está en su index. */
const ICONOS_FUERA_DEL_INDEX = [["LoaderCircleIcon", "loader-circle"]];

/** Iconos usados por el layout del CRM además de los que importan los primitivos. */
const ICONOS_EXTRA = ["AlertIcon", "ChevronLeftIcon", "ChevronRightIcon", "InfoIcon", "CheckCircleIcon", "OctagonAlertIcon", "TimeIcon", "EyeIcon", "EyeCloseIcon", "CalendarIcon", "BellIcon", "MoonIcon", "SunIcon", "LogOutIcon", "UserCircleIcon", "GearIcon", "HorizontalDotsIcon", "MenuTwoIcon", "XIcon", "ChevronDownIcon"];

if (!fs.existsSync(origen)) {
  console.error(`No existe ${origen}. Clona TailAdmin antes de sincronizar.`);
  process.exit(1);
}

const iconos = new Set(ICONOS_EXTRA);
const barrel = fs.readFileSync(path.join(origen, "icons", "index.tsx"), "utf8");
const archivoDeIcono = new Map([
  ...ICONOS_FUERA_DEL_INDEX,
  ...[...barrel.matchAll(/export \{ (\w+) \} from "\.\/([\w-]+)";/g)].map(([, nombre, archivo]) => [nombre, archivo]),
]);

function adaptar(codigo) {
  for (const [, nombres] of codigo.matchAll(/import \{([^}]+)\} from "@\/icons";/g)) {
    for (const nombre of nombres.split(",").map((n) => n.trim()).filter(Boolean)) iconos.add(nombre);
  }
  return codigo
    .replace(/\r\n/g, "\n")
    .replaceAll('"@/components/ui/', '"@/src/components/tailadmin/')
    .replaceAll('"@/icons/loader-circle"', '"@/src/components/tailadmin/icons"')
    .replaceAll('"@/icons"', '"@/src/components/tailadmin/icons"')
    .replaceAll('"@/utils"', '"@/src/lib/cn"')
    .replaceAll('"@/hooks/use-mobile"', '"@/src/components/tailadmin/use-mobile"')
    .replaceAll('"@/i18n/navigation"', '"next/navigation"')
    // Globos por encima de los diálogos (z-101), igual que select, dropdown y combobox.
    .replaceAll('"isolate z-50 outline-none"', '"isolate z-99999 outline-none"')
    .replaceAll('<span className="sr-only">Close</span>', '<span className="sr-only">Cerrar</span>');
}

/** El CRM es solo español: el menú no necesita next-intl ni dirección RTL. */
function menuSinIdioma(codigo) {
  const salida = codigo
    .replace(/import \{ isRtl \} from "@\/i18n\/languages";\n/, "")
    .replace(/import \{ DirectionProvider \}.*\n/, "")
    .replace(/import \{ useLocale \}.*\n/, "")
    .replace(
      /function DropdownMenu\(\{ \.\.\.props \}: MenuPrimitive\.Root\.Props\) \{[\s\S]*?\n\}\n/,
      'function DropdownMenu({ ...props }: MenuPrimitive.Root.Props) {\n  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />;\n}\n',
    );
  if (/useLocale|isRtl|DirectionProvider/.test(salida)) throw new Error("dropdown: el template cambió, revisa menuSinIdioma()");
  return salida;
}

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(path.join(destino, "icons"), { recursive: true });

for (const nombre of PRIMITIVOS) {
  let codigo = adaptar(fs.readFileSync(path.join(origen, "components", "ui", `${nombre}.tsx`), "utf8"));
  if (nombre === "dropdown") codigo = menuSinIdioma(codigo);
  if (nombre === "spinner") iconos.add("LoaderCircleIcon");
  fs.writeFileSync(path.join(destino, `${nombre}.tsx`), codigo);
}
fs.writeFileSync(
  path.join(destino, "use-mobile.ts"),
  adaptar(fs.readFileSync(path.join(origen, "hooks", "use-mobile.ts"), "utf8")),
);

const exportaciones = [];
for (const nombre of [...iconos].sort()) {
  const archivo = archivoDeIcono.get(nombre);
  if (!archivo) throw new Error(`El icono ${nombre} no está en el template`);
  fs.copyFileSync(path.join(origen, "icons", `${archivo}.tsx`), path.join(destino, "icons", `${archivo}.tsx`));
  exportaciones.push(`export { ${nombre} } from "./${archivo}";`);
}
fs.writeFileSync(
  path.join(destino, "icons", "index.tsx"),
  `import { SVGProps } from "react";\n\nexport type IconProps = SVGProps<SVGSVGElement>;\n\n${exportaciones.join("\n")}\n`,
);

console.log(`${PRIMITIVOS.length} primitivos y ${iconos.size} iconos copiados a ${path.relative(raiz, destino)}`);
