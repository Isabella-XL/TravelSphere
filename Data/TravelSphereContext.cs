using Microsoft.EntityFrameworkCore;
using TravelSphere.Api.Models;


namespace TravelSphere.Api.Data;

public class TravelSphereContext : DbContext
{
    public DbSet<TravelMemory> TravelMemories => Set<TravelMemory>();
    
    public TravelSphereContext(
        DbContextOptions<TravelSphereContext> options
    ) : base(options)
    {
    }
}