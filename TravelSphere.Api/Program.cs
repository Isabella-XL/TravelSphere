using Microsoft.EntityFrameworkCore;
using TravelSphere.Api.Data;
using TravelSphere.Api.Models;
using TravelSphere.Api.Options;
using TravelSphere.Api.Services;
using Microsoft.Extensions.Options;
using TravelSphere.Api.Models.Photos;

var builder = WebApplication.CreateBuilder(args);

// Configure Unsplash API options
builder.Services.Configure<UnsplashOptions>(
    builder.Configuration.GetSection(UnsplashOptions.SectionName));


builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins(
            "http://localhost:4200",
        "https://travelsphere-693x.onrender.com"
        )
        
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

// Register Unsplash photo service
builder.Services.AddHttpClient<UnsplashPhotoService>(
    (serviceProvider, httpClient) =>
    {
        var options = serviceProvider
            .GetRequiredService<IOptions<UnsplashOptions>>()
            .Value;

        httpClient.BaseAddress = new Uri(options.BaseUrl);
    });

builder.Services.AddHttpClient<OpenAIService>(
    httpClient =>
    {
        httpClient.BaseAddress =
            new Uri("https://api.openai.com/v1/");
    });

builder.Services.Configure<OpenAIOptions>(
    builder.Configuration.GetSection(OpenAIOptions.SectionName));
    
// Existing app configuration
var app = builder.Build();

var photoFolder = Path.Combine(
    app.Environment.ContentRootPath,
    "Uploads",
    "JournalPhotos");

Directory.CreateDirectory(photoFolder);

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(
        photoFolder),
    RequestPath = "/journal-photos"
});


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

app.MapPost("/api/travelmemories/{id:int}/photo", async (
    int id,
    IFormFile file,
    TravelSphereContext db,
    IWebHostEnvironment environment) =>
{
    var memory = await db.TravelMemories.FindAsync(id);

    if (memory is null)
    {
        return Results.NotFound("Journal entry not found.");
    }

    if (file.Length == 0 || file.Length > 5 * 1024 * 1024)
    {
        return Results.BadRequest("Photo must be between 1 byte and 5 MB.");
    }

    var allowedTypes = new Dictionary<string, string>
    {
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png",
        [".webp"] = "image/webp"
    };

    var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

    if (!allowedTypes.TryGetValue(extension, out var contentType) ||
        file.ContentType != contentType)
    {
        return Results.BadRequest("Only JPG, PNG and WebP photos are allowed.");
    }

    var uploadFolder = Path.Combine(
        environment.ContentRootPath,
        "Uploads",
        "JournalPhotos");

    Directory.CreateDirectory(uploadFolder);

    var fileName = $"{Guid.NewGuid():N}{extension}";
    var filePath = Path.Combine(uploadFolder, fileName);

    await using (var stream = File.Create(filePath))
    {
        await file.CopyToAsync(stream);
    }

    memory.PhotoPath = $"/journal-photos/{fileName}";

    await db.SaveChangesAsync();

    return Results.Ok(new { photoPath = memory.PhotoPath });
})
.DisableAntiforgery();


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

// Search destination photos
app.MapGet("/api/photos/search", async (
    string query,
    UnsplashPhotoService photoService,
    CancellationToken cancellationToken) =>
{
    if (string.IsNullOrWhiteSpace(query))
    {
        return Results.BadRequest("Search query is required.");
    }

    try
    {
        var photos = await photoService.SearchPhotosAsync(
            query,
            cancellationToken);

        return Results.Ok(photos);
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Unable to retrieve photos at the moment.",
            statusCode: 502);
    }
});

app.MapGet("/api/insights", async (
    string destination,
    OpenAIService openAIService,
    CancellationToken cancellationToken) =>
{
    if (string.IsNullOrWhiteSpace(destination))
    {
        return Results.BadRequest("Destination is required.");
    }

    try
    {
        var insights = await openAIService.GenerateInsightsAsync(
    destination,
    cancellationToken);

return Results.Ok(insights);

    }
    catch (HttpRequestException error)
    {
        Console.WriteLine($"OpenAI request failed: {error.Message}");

        return Results.Problem(
            "Unable to generate destination insights right now.",
            statusCode: 502);
    }
});

app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}
