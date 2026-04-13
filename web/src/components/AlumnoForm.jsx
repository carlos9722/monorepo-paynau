import { useEffect, useMemo, useState } from 'react'

const ESTATUS_OPTIONS = [
  { value: 'activo', label: 'Activo' },
  { value: 'inactivo', label: 'Inactivo' },
  { value: 'suspendido', label: 'Suspendido' }
]

const GENERO_OPTIONS = [
  { value: 'Femenino', label: 'Femenino' },
  { value: 'Masculino', label: 'Masculino' },
  { value: 'No binario', label: 'No binario' },
  { value: 'Prefiero no decir', label: 'Prefiero no decir' }
]

const emptyForm = () => ({
  idAlumno: '',
  nombre: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  fechaNacimiento: '',
  genero: '',
  estatus: 'activo'
})

const todayLocalYmd = () => {
  const t = new Date()
  const y = t.getFullYear()
  const m = String(t.getMonth() + 1).padStart(2, '0')
  const d = String(t.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const toInputDate = (value) => {
  if (!value) {
    return ''
  }
  const s = String(value)
  return s.length >= 10 ? s.slice(0, 10) : s
}

const validate = (values) => {
  const fieldErrors = {}
  const required = [
    ['idAlumno', 'ID del alumno'],
    ['nombre', 'Nombre'],
    ['apellidoPaterno', 'Apellido paterno'],
    ['apellidoMaterno', 'Apellido materno'],
    ['fechaNacimiento', 'Fecha de nacimiento'],
    ['genero', 'Género']
  ]
  for (const [key, label] of required) {
    if (!String(values[key] ?? '').trim()) {
      fieldErrors[key] = `${label} es obligatorio`
    }
  }
  if (values.fechaNacimiento) {
    const raw = String(values.fechaNacimiento).trim()
    const d = new Date(`${raw}T12:00:00`)
    if (Number.isNaN(d.getTime())) {
      fieldErrors.fechaNacimiento = 'Fecha no válida'
    } else if (raw > todayLocalYmd()) {
      fieldErrors.fechaNacimiento = 'La fecha de nacimiento no puede ser posterior a hoy'
    }
  }
  const est = String(values.estatus ?? '').trim()
  if (est && !ESTATUS_OPTIONS.some((o) => o.value === est)) {
    fieldErrors.estatus = 'Estatus no válido'
  }
  return fieldErrors
}

export const AlumnoForm = ({
  initial,
  mode,
  onCancel,
  onSubmit,
  submitting,
  apiError
}) => {
  const [values, setValues] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})

  const generoChoices = useMemo(() => {
    const base = [...GENERO_OPTIONS]
    const v = initial?.genero
    if (v && !base.some((o) => o.value === v)) {
      base.unshift({ value: v, label: `${v} (valor guardado)` })
    }
    return base
  }, [initial?.genero])

  useEffect(() => {
    if (initial) {
      setValues({
        idAlumno: initial.idAlumno ?? '',
        nombre: initial.nombre ?? '',
        apellidoPaterno: initial.apellidoPaterno ?? '',
        apellidoMaterno: initial.apellidoMaterno ?? '',
        fechaNacimiento: toInputDate(initial.fechaNacimiento),
        genero: initial.genero ?? '',
        estatus: initial.estatus ?? 'activo'
      })
    } else {
      setValues(emptyForm())
    }
    setFieldErrors({})
  }, [initial, mode])

  const handleChange = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate(values)
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) {
      return
    }
    const payload = {
      idAlumno: values.idAlumno.trim(),
      nombre: values.nombre.trim(),
      apellidoPaterno: values.apellidoPaterno.trim(),
      apellidoMaterno: values.apellidoMaterno.trim(),
      fechaNacimiento: values.fechaNacimiento.trim(),
      genero: values.genero.trim(),
      estatus: values.estatus.trim() || 'activo'
    }
    onSubmit?.(payload)
  }

  const inputClass =
    'w-full rounded-lg border px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30'
  const borderOk = 'border-slate-300 focus:border-indigo-500'
  const borderErr = 'border-red-400 focus:border-red-500'
  const maxBirth = todayLocalYmd()

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800">
        {mode === 'edit' ? 'Editar alumno' : 'Registrar alumno'}
      </h2>
      {apiError ? (
        <div
          className="mt-3 whitespace-pre-line rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {apiError}
        </div>
      ) : null}
      <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit} noValidate>
        <div className="sm:col-span-2">
          <label htmlFor="f-idAlumno" className="mb-1 block text-sm font-medium text-slate-700">
            ID del alumno
          </label>
          <input
            id="f-idAlumno"
            name="idAlumno"
            className={`${inputClass} ${fieldErrors.idAlumno ? borderErr : borderOk}`}
            value={values.idAlumno}
            onChange={handleChange('idAlumno')}
            aria-invalid={Boolean(fieldErrors.idAlumno)}
            aria-describedby={fieldErrors.idAlumno ? 'err-idAlumno' : undefined}
          />
          {fieldErrors.idAlumno ? (
            <p id="err-idAlumno" className="mt-1 text-xs text-red-600">
              {fieldErrors.idAlumno}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="f-nombre" className="mb-1 block text-sm font-medium text-slate-700">
            Nombre
          </label>
          <input
            id="f-nombre"
            name="nombre"
            className={`${inputClass} ${fieldErrors.nombre ? borderErr : borderOk}`}
            value={values.nombre}
            onChange={handleChange('nombre')}
            aria-invalid={Boolean(fieldErrors.nombre)}
          />
          {fieldErrors.nombre ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.nombre}</p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="f-apellidoPaterno"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Apellido paterno
          </label>
          <input
            id="f-apellidoPaterno"
            name="apellidoPaterno"
            className={`${inputClass} ${fieldErrors.apellidoPaterno ? borderErr : borderOk}`}
            value={values.apellidoPaterno}
            onChange={handleChange('apellidoPaterno')}
            aria-invalid={Boolean(fieldErrors.apellidoPaterno)}
          />
          {fieldErrors.apellidoPaterno ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.apellidoPaterno}</p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="f-apellidoMaterno"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Apellido materno
          </label>
          <input
            id="f-apellidoMaterno"
            name="apellidoMaterno"
            className={`${inputClass} ${fieldErrors.apellidoMaterno ? borderErr : borderOk}`}
            value={values.apellidoMaterno}
            onChange={handleChange('apellidoMaterno')}
            aria-invalid={Boolean(fieldErrors.apellidoMaterno)}
          />
          {fieldErrors.apellidoMaterno ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.apellidoMaterno}</p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="f-fechaNacimiento"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Fecha de nacimiento
          </label>
          <input
            id="f-fechaNacimiento"
            name="fechaNacimiento"
            type="date"
            max={maxBirth}
            className={`${inputClass} ${fieldErrors.fechaNacimiento ? borderErr : borderOk}`}
            value={values.fechaNacimiento}
            onChange={handleChange('fechaNacimiento')}
            aria-invalid={Boolean(fieldErrors.fechaNacimiento)}
          />
          {fieldErrors.fechaNacimiento ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.fechaNacimiento}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="f-genero" className="mb-1 block text-sm font-medium text-slate-700">
            Género
          </label>
          <select
            id="f-genero"
            name="genero"
            className={`${inputClass} ${fieldErrors.genero ? borderErr : borderOk}`}
            value={values.genero}
            onChange={handleChange('genero')}
            aria-invalid={Boolean(fieldErrors.genero)}
          >
            <option value="">Selecciona género</option>
            {generoChoices.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {fieldErrors.genero ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.genero}</p>
          ) : null}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-estatus" className="mb-1 block text-sm font-medium text-slate-700">
            Estatus
          </label>
          <select
            id="f-estatus"
            name="estatus"
            className={`${inputClass} ${fieldErrors.estatus ? borderErr : borderOk}`}
            value={values.estatus}
            onChange={handleChange('estatus')}
            aria-invalid={Boolean(fieldErrors.estatus)}
          >
            {ESTATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {fieldErrors.estatus ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.estatus}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60"
            disabled={submitting}
          >
            {submitting ? 'Guardando…' : mode === 'edit' ? 'Guardar cambios' : 'Registrar'}
          </button>
          <button
            type="button"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
            onClick={onCancel}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
