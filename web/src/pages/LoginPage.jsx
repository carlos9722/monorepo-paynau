import { LoginForm } from '../components/LoginForm.jsx'

export const LoginPage = ({ onLoggedIn }) => {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <h1 className="text-xl font-bold text-slate-900">CRUD Alumnos</h1>
          <p className="text-sm text-slate-500">Inicia sesión para continuar</p>
        </div>
      </header>
      <LoginForm onLoggedIn={onLoggedIn} />
    </div>
  )
}
