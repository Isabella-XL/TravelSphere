
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Options;
using TravelSphere.Api.Options;

namespace TravelSphere.Api.Services;

public class CloudinaryPhotoService
{
    private readonly Cloudinary _cloudinary;

    public CloudinaryPhotoService(IOptions<CloudinaryOptions> options)
    {
        var settings = options.Value;

        var account = new Account(
            settings.CloudName,
            settings.ApiKey,
            settings.ApiSecret
        );

        _cloudinary = new Cloudinary(account);
    }

    public async Task<string> UploadAsync(IFormFile file)
    {
        await using var stream = file.OpenReadStream();

        var uploadParams = new ImageUploadParams
        {
            File = new FileDescription(file.FileName, stream),
            Folder = "travelsphere/journal-photos"
        };

        var result = await _cloudinary.UploadAsync(uploadParams);

        if (result.Error != null)
        {
            throw new InvalidOperationException(result.Error.Message);
        }

        return result.SecureUrl.ToString();
    }
}
