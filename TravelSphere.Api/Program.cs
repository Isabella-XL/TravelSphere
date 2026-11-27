using Microsoft.EntityFrameworkCore;
using TravelSphere.Api.Data;
using TravelSphere.Api.Models;


var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});


builder.Services.AddDbContext<TravelSphereContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("TravelSphere")
    )
);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

app.UseCors("AllowAngular");

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast =  Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast");

app.MapGet("/api/travelmemories", async (TravelSphereContext db) =>
{
    return await db.TravelMemories.ToListAsync();
});


app.MapPost("/api/travelmemories", async (
    TravelMemory memory,
    TravelSphereContext db) =>
{
    db.TravelMemories.Add(memory);
    await db.SaveChangesAsync();

    return Results.Created(
        $"/api/travelmemories/{memory.Id}",
        memory
    );
});

app.MapPut("/api/travelmemories/{id:int}", async (
    int id,
    TravelMemory updatedMemory,
    TravelSphereContext db) =>
{
    var memory = await db.TravelMemories.FindAsync(id);

    if (memory is null)
    {
        return Results.NotFound();
    }

    memory.PlaceName = updatedMemory.PlaceName;
    memory.Latitude = updatedMemory.Latitude;
    memory.Longitude = updatedMemory.Longitude;
    memory.MemoryText = updatedMemory.MemoryText;

    await db.SaveChangesAsync();

    return Results.Ok(memory);
});


app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}
