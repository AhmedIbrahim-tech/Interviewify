namespace Application.Abstractions;

public interface IFileService
{
    /// <summary>Stores the content under a generated name and returns its site-relative path.</summary>
    Task<string> SaveFileAsync(Stream content, string extension, string folderName, CancellationToken cancellationToken = default);

    /// <summary>False when the path does not stay inside the uploads folder.</summary>
    bool DeleteFile(string filePath);
}
