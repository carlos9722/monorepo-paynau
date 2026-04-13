namespace CalificacionesApi.Models;

public sealed class ReticulaFilaDto
{
    public uint IdMateria { get; set; }
    public string NombreMateria { get; set; } = "";
    public uint IdGrado { get; set; }
    public string CodigoGrado { get; set; } = "";
    public string NombreGrado { get; set; } = "";
    public uint? IdCalificacion { get; set; }
    public decimal? Calificacion { get; set; }
    public uint? Mes { get; set; }
}
