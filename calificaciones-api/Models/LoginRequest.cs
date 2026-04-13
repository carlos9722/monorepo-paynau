using System.ComponentModel.DataAnnotations;

namespace CalificacionesApi.Models;

public sealed class LoginRequest
{
    [Required]
    public string Usuario { get; set; } = "";

    [Required]
    public string Password { get; set; } = "";
}
