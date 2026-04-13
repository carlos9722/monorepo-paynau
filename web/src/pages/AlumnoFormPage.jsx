import { AlumnoForm } from '../components/AlumnoForm.jsx'

export const AlumnoFormPage = ({
  mode,
  initial,
  onCancel,
  onSubmit,
  submitting,
  apiError
}) => {
  return (
    <AlumnoForm
      mode={mode}
      initial={initial}
      onCancel={onCancel}
      onSubmit={onSubmit}
      submitting={submitting}
      apiError={apiError}
    />
  )
}
