using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using MySqlConnector;

namespace CalificacionesApi.Filters;

public sealed class ApiExceptionFilter : IExceptionFilter
{
    public void OnException(ExceptionContext context)
    {
        switch (context.Exception)
        {
            case MySqlException mx when mx.SqlState == "45000":
                context.Result = new BadRequestObjectResult(new { error = mx.Message });
                context.ExceptionHandled = true;
                return;
            case ArgumentOutOfRangeException ox:
                context.Result = new BadRequestObjectResult(new { error = ox.Message });
                context.ExceptionHandled = true;
                return;
            case ArgumentException ax:
                context.Result = new BadRequestObjectResult(new { error = ax.Message });
                context.ExceptionHandled = true;
                return;
        }
    }
}
