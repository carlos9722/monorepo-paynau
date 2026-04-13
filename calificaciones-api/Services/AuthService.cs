using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using CalificacionesApi.Models;
using CalificacionesApi.Options;
using Microsoft.Extensions.Options;

namespace CalificacionesApi.Services;

public sealed class AuthService : IAuthService
{
    private readonly DemoAuthOptions _demo;
    private readonly JwtOptions _jwt;
    private readonly IJwtTokenService _tokens;

    public AuthService(
        IOptions<DemoAuthOptions> demoOptions,
        IOptions<JwtOptions> jwtOptions,
        IJwtTokenService tokens)
    {
        _demo = demoOptions.Value;
        _jwt = jwtOptions.Value;
        _tokens = tokens;
    }

    public LoginResponse? TryDemoLogin(string usuario, string password)
    {
        if (!string.Equals(usuario, _demo.DemoUser, StringComparison.Ordinal)
            || !string.Equals(password, _demo.DemoPassword, StringComparison.Ordinal))
        {
            return null;
        }

        var lifetime = TimeSpan.FromMinutes(Math.Max(1, _jwt.ExpiresMinutes));
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, usuario),
            new(ClaimTypes.Name, usuario),
            new("demo", "true")
        };
        var token = _tokens.CreateToken(claims, lifetime);
        return new LoginResponse
        {
            Token = token,
            TokenType = "Bearer",
            ExpiresInSeconds = (int)lifetime.TotalSeconds
        };
    }
}
