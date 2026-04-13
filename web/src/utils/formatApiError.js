const FIELD_LABELS = {
  idAlumno: 'ID del alumno',
  nombre: 'Nombre',
  apellidoPaterno: 'Apellido paterno',
  apellidoMaterno: 'Apellido materno',
  fechaNacimiento: 'Fecha de nacimiento',
  genero: 'Género',
  estatus: 'Estatus'
}

export const formatApiErrorMessage = (err) => {
  if (!err) {
    return ''
  }
  const body = err.details
  if (body?.errors?.length) {
    return body.errors
      .map((e) => {
        const label = FIELD_LABELS[e.field] || e.field || 'Campo'
        return `${label}: ${e.message}`
      })
      .join('\n')
  }
  if (typeof body?.message === 'string' && body.message.trim()) {
    return body.message
  }
  if (typeof err.message === 'string' && err.message.trim()) {
    return err.message
  }
  return 'Ha ocurrido un error. Intenta de nuevo.'
}
