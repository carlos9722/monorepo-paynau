<?php

declare(strict_types=1);

$config = require dirname(__DIR__) . '/config.php';
$apiBase = $config['api_base_url'];

?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Inscripción alumno — grado</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="js/session.js"></script>
    <script>
        CalificacionesSession.redirectIfAnonymous('login.php');
    </script>
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 antialiased">
    <div class="mx-auto max-w-5xl px-4 py-8">
        <header class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
                <h1 class="text-2xl font-bold text-slate-800">Inscripción de alumnos a grado</h1>
                <p class="mt-1 text-sm text-slate-600">Solo alumnos con estatus <strong>activo</strong>. Un alumno tiene una inscripción vigente; puedes cambiar de grado o eliminar la inscripción.</p>
            </div>
            <div class="flex shrink-0 flex-wrap items-center gap-2">
                <a href="index.php"
                    class="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                    Calificaciones
                </a>
                <a href="login.php" id="link-cerrar-sesion"
                    class="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                    Cerrar sesión
                </a>
            </div>
        </header>

        <section class="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="form-heading">
            <h2 id="form-heading" class="mb-4 text-lg font-semibold text-slate-800">Alta o cambio de grado</h2>
            <form id="form-inscripcion" class="flex flex-wrap items-end gap-4">
                <div>
                    <label for="ins-id-alumno" class="mb-1 block text-sm font-medium text-slate-700">Alumno activo</label>
                    <select id="ins-id-alumno" name="idAlumno" required
                        class="min-w-[14rem] rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500">
                        <option value="">— Cargando… —</option>
                    </select>
                </div>
                <div>
                    <label for="ins-id-grado" class="mb-1 block text-sm font-medium text-slate-700">Grado</label>
                    <select id="ins-id-grado" name="idGrado" required
                        class="min-w-[12rem] rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500">
                        <option value="">— Cargando… —</option>
                    </select>
                </div>
                <div class="flex items-center gap-2 pt-6">
                    <input type="checkbox" id="ins-activo" name="activo" checked
                        class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                    <label for="ins-activo" class="text-sm text-slate-700">Inscripción activa</label>
                </div>
                <button type="submit" class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                    Guardar
                </button>
            </form>
            <p id="form-status" class="mt-3 text-sm text-slate-600" role="status" aria-live="polite"></p>
        </section>

        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="lista-heading">
            <h2 id="lista-heading" class="mb-4 text-lg font-semibold text-slate-800">Inscripciones actuales</h2>
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead class="bg-slate-100">
                        <tr>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">ID alumno</th>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">Nombre</th>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">Grado</th>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">Activo</th>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">Estatus alumno</th>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="tabla-inscripciones" class="divide-y divide-slate-100">
                        <tr>
                            <td colspan="6" class="px-4 py-6 text-center text-slate-500">Cargando…</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>

    <script>
        window.__CALIFICACIONES_API_BASE__ = <?= json_encode($apiBase, JSON_THROW_ON_ERROR | JSON_HEX_TAG | JSON_HEX_AMP) ?>;
    </script>
    <script src="js/inscripciones.js" defer></script>
</body>
</html>
