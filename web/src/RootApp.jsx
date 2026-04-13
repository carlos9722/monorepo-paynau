import { useCallback, useState } from 'react'
import { apiFetch, getToken, setToken } from './api/client.js'
import { formatApiErrorMessage } from './utils/formatApiError.js'
import { AuthenticatedLayout } from './layouts/AuthenticatedLayout.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { AlumnosListPage } from './pages/AlumnosListPage.jsx'
import { AlumnoFormPage } from './pages/AlumnoFormPage.jsx'

/**
 * Componente raíz del árbol React (orquestación, estado global de sesión y vista).
 * El punto de entrada del bundler sigue siendo `main.jsx`.
 */
export const RootApp = () => {
  const [authed, setAuthed] = useState(() => Boolean(getToken()))
  const [view, setView] = useState('list')
  const [editing, setEditing] = useState(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formApiError, setFormApiError] = useState('')
  const [listRefresh, setListRefresh] = useState(0)

  const bumpList = useCallback(() => {
    setListRefresh((n) => n + 1)
  }, [])

  const handleSessionExpired = useCallback(() => {
    setToken(null)
    setAuthed(false)
    setView('list')
    setEditing(null)
  }, [])

  const handleLoggedIn = useCallback(() => {
    setAuthed(true)
  }, [])

  const handleLogout = useCallback(() => {
    setToken(null)
    setAuthed(false)
    setView('list')
    setEditing(null)
  }, [])

  const handleAdd = useCallback(() => {
    setEditing(null)
    setFormApiError('')
    setView('form')
  }, [])

  const handleEdit = useCallback(
    async (row) => {
      setFormApiError('')
      try {
        const data = await apiFetch(`/api/alumnos/${row.id}`)
        setEditing(data.data)
        setView('form')
      } catch (err) {
        if (err.status === 401) {
          handleSessionExpired()
          return
        }
        window.alert(err.message || 'No se pudo cargar el alumno')
      }
    },
    [handleSessionExpired]
  )

  const handleCancelForm = useCallback(() => {
    setView('list')
    setEditing(null)
    setFormApiError('')
  }, [])

  const handleSubmitForm = useCallback(
    async (payload) => {
      setFormSubmitting(true)
      setFormApiError('')
      try {
        if (editing) {
          await apiFetch(`/api/alumnos/${editing.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          })
        } else {
          await apiFetch('/api/alumnos', {
            method: 'POST',
            body: JSON.stringify(payload)
          })
        }
        setView('list')
        setEditing(null)
        bumpList()
      } catch (err) {
        if (err.status === 401) {
          handleSessionExpired()
          return
        }
        setFormApiError(formatApiErrorMessage(err))
      } finally {
        setFormSubmitting(false)
      }
    },
    [bumpList, editing, handleSessionExpired]
  )

  if (!authed) {
    return <LoginPage onLoggedIn={handleLoggedIn} />
  }

  return (
    <AuthenticatedLayout onLogout={handleLogout}>
      {view === 'list' ? (
        <AlumnosListPage
          onSessionExpired={handleSessionExpired}
          onEdit={handleEdit}
          onAdd={handleAdd}
          refreshKey={listRefresh}
        />
      ) : (
        <AlumnoFormPage
          mode={editing ? 'edit' : 'create'}
          initial={editing}
          onCancel={handleCancelForm}
          onSubmit={handleSubmitForm}
          submitting={formSubmitting}
          apiError={formApiError}
        />
      )}
    </AuthenticatedLayout>
  )
}
