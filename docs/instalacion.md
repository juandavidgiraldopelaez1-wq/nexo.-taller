# Instalación de NEXO

Gestor elegido: npm
Motivo: viene incluido con Node, y el proyecto ya trae package-lock.json; usar otro gestor mezclaría lockfiles y la instalación dejaría de ser reproducible.

Instalación reproducible con npm: npm ci
Equivalente en pnpm: pnpm install --frozen-lockfile
Equivalente en Yarn moderno: yarn install --immutable

Versión de Node utilizada: v24.19.0
