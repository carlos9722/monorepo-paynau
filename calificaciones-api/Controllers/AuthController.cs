using CalificacionesApi.Models;
using CalificacionesApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CalificacionesApi.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public ActionResult<LoginResponse> Login([FromBody] LoginRequest request)
    {
        var response = _authService.TryDemoLogin(request.Usuario, request.Password);
        if (response is null)
        {
            return Unauthorized(new { error = "Credenciales inválidas (use usuario/contraseña demo configurados en Auth)" });
        }

        return Ok(response);
    }
}
