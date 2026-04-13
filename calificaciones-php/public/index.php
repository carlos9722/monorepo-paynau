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
    <title>Panel — Calificaciones</title>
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
                <h1 class="text-2xl font-bold text-slate-800">Consulta y captura de calificaciones</h1>
                <p class="mt-1 text-sm text-slate-600">El grado lo determina la <strong>inscripción activa</strong> del alumno (véase «Inscripción a grado»). Aquí solo indicas ID de alumno y mes.</p>
            </div>
            <div class="flex shrink-0 flex-wrap items-center gap-2">
                <a href="inscripciones.php"
                    class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                    Inscripción a grado
                </a>
                <a href="login.php" id="link-cerrar-sesion"
                    class="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                    Cerrar sesión
                </a>
            </div>
        </header>

        <section class="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="filtros-heading">
            <h2 id="filtros-heading" class="mb-4 text-lg font-semibold text-slate-800">Búsqueda</h2>
            <form id="form-busqueda" class="flex flex-wrap items-end gap-4">
                <div>
                    <label for="filtro-id-alumno" class="mb-1 block text-sm font-medium text-slate-700">ID alumno</label>
                    <input type="text" id="filtro-id-alumno" name="idAlumno" required placeholder="ej. ALU-001"
                        class="w-48 rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                </div>
                <div>
                    <label for="filtro-mes" class="mb-1 block text-sm font-medium text-slate-700">Mes</label>
                    <select id="filtro-mes" name="mes" required
                        class="rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500">
                        <?php for ($m = 1; $m <= 12; $m++) : ?>
                            <option value="<?= $m ?>" <?= $m === (int) date('n') ? 'selected' : '' ?>><?= $m ?></option>
                        <?php endfor; ?>
                    </select>
                </div>
                <button type="submit" class="rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white shadow hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2">
                    Cargar materias
                </button>
            </form>
            <p id="busqueda-status" class="mt-3 text-sm text-slate-600" role="status" aria-live="polite"></p>
        </section>

        <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="tabla-heading">
            <h2 id="tabla-heading" class="mb-4 text-lg font-semibold text-slate-800">Materias y calificaciones</h2>
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-slate-200 text-left text-sm" id="tabla-reticula">
                    <thead class="bg-slate-100">
                        <tr>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">Materia</th>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">Grado (asignado)</th>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">Calificación (0–10)</th>
                            <th scope="col" class="px-4 py-3 font-semibold text-slate-700">Estado</th>
                        </tr>
                    </thead>
                    <tbody id="tabla-reticula-body" class="divide-y divide-slate-100">
                        <tr>
                            <td colspan="4" class="px-4 py-6 text-center text-slate-500">Indica ID de alumno y mes, luego «Cargar materias».</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>

    <script>
        window.__CALIFICACIONES_API_BASE__ = <?= json_encode($apiBase, JSON_THROW_ON_ERROR | JSON_HEX_TAG | JSON_HEX_AMP) ?>;
    </script>
    <script src="js/calificaciones.js" defer></script>
</body>
</html>
