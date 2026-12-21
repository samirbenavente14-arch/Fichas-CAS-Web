# Gestión de fichas de mantenimiento – Salón del Reino

Página estática (HTML, CSS y JavaScript) que guarda **todo en este repositorio**: los datos en `data/` y los documentos en `fichas/`. Cada cambio del equipo (aprobar, comentar, renombrar, reemplazar un archivo) queda como un commit con el nombre de quien lo hizo.

## Publicar
1. Crea un repositorio en GitHub y sube **el contenido** de esta carpeta (incluida `fichas/` y `data/`).
2. En *Settings → Pages* elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
3. Tu página quedará en `https://USUARIO.github.io/REPOSITORIO/`.

## Dar acceso al equipo
1. Agrega a cada persona como colaboradora del repositorio (*Settings → Collaborators*).
2. Cada persona crea su propio token: *Settings (de su cuenta) → Developer settings → Personal access tokens → Fine-grained tokens*. Acceso solo a este repositorio, permiso **Contents: Read and write**.
3. En la página, sección «Conexión con GitHub»: escribe tu nombre, pega el token y pulsa *Guardar conexión*. Queda solo en ese navegador.

## Cosas que debes saber
- **Privacidad:** en un repositorio público cualquiera puede ver las fichas. Las páginas de repositorios privados requieren un plan de pago de GitHub.
- Sin token la página es de solo lectura. Las consultas sin token tienen un límite de 60 por hora por conexión.
- Si dos personas editan **la misma ficha** a la vez, gana el último guardado; ediciones en fichas distintas no se pisan.
- Los cambios pueden tardar un minuto en mostrarse a otros: usa *Sincronizar*. La página se actualiza sola cada 2 minutos.
- El historial completo está en la pestaña *Commits* del repositorio.
