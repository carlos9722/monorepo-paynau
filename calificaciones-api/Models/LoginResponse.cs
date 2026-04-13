namespace CalificacionesApi.Models;

public sealed class LoginResponse
{
    public string Token { get; set; } = "";
    public string TokenType { get; set; } = "Bearer";
    public int ExpiresInSeconds { get; set; }
}
