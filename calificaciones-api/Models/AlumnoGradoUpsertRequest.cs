using System.ComponentModel.DataAnnotations;

namespace CalificacionesApi.Models;

public sealed class AlumnoGradoUpsertRequest
{
    [Required]
    [MaxLength(64)]
    public string IdAlumno { get; set; } = "";

    [Range(1, uint.MaxValue)]
    public uint IdGrado { get; set; }

    public bool Activo { get; set; } = true;
}
