namespace CalificacionesApi.Models;

public sealed class AlumnoGradoListItemDto
{
    public uint Id { get; set; }
    public uint AlumnoId { get; set; }
    public string IdAlumno { get; set; } = "";
    public string NombreCompleto { get; set; } = "";
    public uint IdGrado { get; set; }
    public string CodigoGrado { get; set; } = "";
    public string NombreGrado { get; set; } = "";
    public bool Activo { get; set; }
    public string EstatusAlumno { get; set; } = "";
}
