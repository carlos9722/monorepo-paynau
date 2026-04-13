using CalificacionesApi.Models;

namespace CalificacionesApi.Services;

public interface IAuthService
{
    LoginResponse? TryDemoLogin(string usuario, string password);
}
