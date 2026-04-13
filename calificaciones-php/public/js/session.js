;(function (global) {
  const TOKEN_KEY = 'calificaciones_jwt'

  global.CalificacionesSession = {
    tokenStorageKey: TOKEN_KEY,

    getToken() {
      return global.sessionStorage.getItem(TOKEN_KEY)
    },

    setToken(token) {
      if (token) {
        global.sessionStorage.setItem(TOKEN_KEY, token)
      } else {
        global.sessionStorage.removeItem(TOKEN_KEY)
      }
    },

    clearSession() {
      global.sessionStorage.removeItem(TOKEN_KEY)
    },

    redirectIfAnonymous(loginUrl) {
      if (!this.getToken()) {
        global.location.replace(loginUrl || 'login.php')
      }
    },

    redirectIfAuthenticated(homeUrl) {
      if (this.getToken()) {
        global.location.replace(homeUrl || 'index.php')
      }
    }
  }
})(window)
