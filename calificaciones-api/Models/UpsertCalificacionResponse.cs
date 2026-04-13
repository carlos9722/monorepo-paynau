namespace CalificacionesApi.Models;

public sealed class UpsertCalificacionResponse
{
    public uint IdCalificacion { get; set; }
    public uint AlumnoId { get; set; }
    public string IdAlumno { get; set; } = "";
    public uint IdMateria { get; set; }
    public int Mes { get; set; }
    public decimal Calificacion { get; set; }
    public DateTime CreadoEn { get; set; }
    public DateTime ActualizadoEn { get; set; }
}
