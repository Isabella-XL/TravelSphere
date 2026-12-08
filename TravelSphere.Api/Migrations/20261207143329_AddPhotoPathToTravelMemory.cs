using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TravelSphere.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddPhotoPathToTravelMemory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PhotoPath",
                table: "TravelMemories",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PhotoPath",
                table: "TravelMemories");
        }
    }
}
