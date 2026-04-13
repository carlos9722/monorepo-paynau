using System.ComponentModel.DataAnnotations;

namespace CalificacionesApi.Models;

public sealed class UpsertCalificacionRequest
{
    [Required]
    [MaxLength(64)]
    public string IdAlumno { get; set; } = "";

    [Range(1, uint.MaxValue)]
    public uint IdMateria { get; set; }

    [Range(1, 12)]
    public int Mes { get; set; }

    [Required]
    [Range(typeof(decimal), "0", "10")]
    public decimal Calificacion { get; set; }
}
