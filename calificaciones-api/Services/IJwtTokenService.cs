using System.Security.Claims;

namespace CalificacionesApi.Services;

public interface IJwtTokenService
{
    string CreateToken(IEnumerable<Claim> claims, TimeSpan lifetime);
}
