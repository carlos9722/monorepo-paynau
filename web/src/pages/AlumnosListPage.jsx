import { AlumnoList } from '../components/AlumnoList.jsx'

export const AlumnosListPage = ({
  onSessionExpired,
  onEdit,
  onAdd,
  refreshKey
}) => {
  return (
    <AlumnoList
      onSessionExpired={onSessionExpired}
      onEdit={onEdit}
      onAdd={onAdd}
      refreshKey={refreshKey}
    />
  )
}
