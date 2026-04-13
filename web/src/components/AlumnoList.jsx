import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '../api/client.js'

const formatDate = (v) => {
  if (!v) {
    return '—'
  }
  const s = String(v)
  return s.length >= 10 ? s.slice(0, 10) : s
}

export const AlumnoList = ({
  onSessionExpired,
  onEdit,
  onAdd,
  refreshKey
}) => {
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const q = appliedSearch.trim()
      const qs = new URLSearchParams()
      if (q) {
        qs.set('idAlumno', q)
        qs.set('textoNombre', q)
      }
      const query = qs.toString()
      const path = query ? `/api/alumnos?${query}` : '/api/alumnos'
      const data = await apiFetch(path)
      setRows(Array.isArray(data.data) ? data.data : [])
    } catch (err) {
      if (err.status === 401) {
        onSessionExpired?.()
        return
      }
      setError(err.message || 'No se pudo cargar la lista')
    } finally {
      setLoading(false)
    }
  }, [appliedSearch, onSessionExpired])

  useEffect(() => {
    load()
  }, [load, refreshKey])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setAppliedSearch(search)
  }

  const handleClearSearch = () => {
    setSearch('')
    setAppliedSearch('')
  }

  const handleDelete = async (row) => {
    const ok = window.confirm(
      `¿Eliminar al alumno ${row.nombre} ${row.apellidoPaterno} (ID interno ${row.id})?`
    )
    if (!ok) {
      return
    }
    try {
      await apiFetch(`/api/alumnos/${row.id}`, { method: 'DELETE' })
      await load()
    } catch (err) {
      if (err.status === 401) {
        onSessionExpired?.()
        return
      }
      window.alert(err.message || 'No se pudo eliminar')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <form
          className="flex w-full max-w-xl flex-col gap-2 sm:flex-row sm:items-center"
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Buscar alumnos por ID o nombre"
        >
          <div className="min-w-0 flex-1">
            <label htmlFor="buscar-alumnos" className="mb-1 block text-sm font-medium text-slate-700">
              Búsqueda
            </label>
            <input
              id="buscar-alumnos"
              type="search"
              placeholder="ID de alumno o parte del nombre completo"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-describedby="buscar-hint"
            />
            <p id="buscar-hint" className="mt-1 text-xs text-slate-500">
              Coincide por ID exacto o por nombre y apellidos (parcial)
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-600 focus:ring-offset-2"
            >
              Buscar
            </button>
            <button
              type="button"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
              onClick={handleClearSearch}
            >
              Limpiar
            </button>
          </div>
        </form>
        <button
          type="button"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          onClick={onAdd}
          aria-label="Registrar nuevo alumno"
        >
          Nuevo alumno
        </button>
      </div>

      {error ? (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <tr>
              <th scope="col" className="px-4 py-3">
                ID interno
              </th>
              <th scope="col" className="px-4 py-3">
                ID alumno
              </th>
              <th scope="col" className="px-4 py-3">
                Nombre completo
              </th>
              <th scope="col" className="px-4 py-3">
                Nacimiento
              </th>
              <th scope="col" className="px-4 py-3">
                Género
              </th>
              <th scope="col" className="px-4 py-3">
                Estatus
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Cargando…
                </td>
              </tr>
            ) : null}
            {!loading && rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No hay resultados
                </td>
              </tr>
            ) : null}
            {!loading &&
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{r.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{r.idAlumno}</td>
                  <td className="px-4 py-3 text-slate-800">
                    {[r.nombre, r.apellidoPaterno, r.apellidoMaterno].filter(Boolean).join(' ')}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(r.fechaNacimiento)}</td>
                  <td className="px-4 py-3 text-slate-600">{r.genero}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {r.estatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="mr-2 text-indigo-600 hover:underline"
                      onClick={() => onEdit?.(r)}
                      aria-label={`Editar alumno ${r.idAlumno}`}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="text-red-600 hover:underline"
                      onClick={() => handleDelete(r)}
                      aria-label={`Eliminar alumno ${r.idAlumno}`}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
