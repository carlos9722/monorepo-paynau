;(function () {
  const Session = window.CalificacionesSession
  if (!Session) {
    throw new Error('session.js debe cargarse antes que login.js')
  }

  const getApiBase = () => {
    const base = window.__CALIFICACIONES_API_BASE__
    if (!base || typeof base !== 'string') {
      throw new Error('API base no configurada')
    }
    return base.replace(/\/$/, '')
  }

  const parseErrorMessage = async (response) => {
    try {
      const data = await response.json()
      if (data && typeof data === 'object' && typeof data.error === 'string') {
        return data.error
      }
    } catch {
      /* ignorar */
    }
    return response.statusText || 'Error ' + response.status
  }

  const formLogin = document.getElementById('form-login')
  const loginStatus = document.getElementById('login-status')

  const handleLoginSubmit = async (event) => {
    event.preventDefault()
    const usuario = document.getElementById('login-usuario').value.trim()
    const password = document.getElementById('login-password').value
    loginStatus.textContent = 'Conectando…'
    try {
      const res = await fetch(getApiBase() + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ usuario, password })
      })
      if (!res.ok) {
        Session.setToken(null)
        loginStatus.textContent = 'Error: ' + (await parseErrorMessage(res))
        return
      }
      const data = await res.json()
      if (!data.token) {
        Session.setToken(null)
        loginStatus.textContent = 'Respuesta sin token'
        return
      }
      Session.setToken(data.token)
      loginStatus.textContent = 'Entrando…'
      window.location.replace('index.php')
    } catch (err) {
      Session.setToken(null)
      loginStatus.textContent = 'Red: ' + (err && err.message ? err.message : String(err))
    }
  }

  formLogin.addEventListener('submit', handleLoginSubmit)
})()
