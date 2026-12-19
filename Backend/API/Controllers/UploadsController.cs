using API.Controllers.Base;
using API.Routing;
using Application.Abstractions;
using Application.Common;
using Application.Features.Uploads.Validators;
using Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Route(Router.Uploads.Controller)]
[Authorize]
public sealed class UploadsController(IFileService fileService) : ApiControllerBase
{
    private const long RequestOverheadBytes = 64 * 1024;

    [HttpPost(Router.Uploads.General)]
    [RequestSizeLimit(ImageFileRule.MaxBytes + RequestOverheadBytes)]
    public async Task<IActionResult> UploadGeneral(IFormFile? file, [FromQuery] string? folder = null, CancellationToken cancellationToken = default)
    {
        if (file is null || file.Length == 0)
            return ActionResult(GenericBaseResponse<string>.ValidationFail([new ValidationError("file", Messages.FileRequired)]));
        if (file.Length > ImageFileRule.MaxBytes)
            return ActionResult(GenericBaseResponse<string>.Fail(Messages.FileTooLarge, HttpStatusCode.RequestEntityTooLarge, code: ErrorCodes.PayloadTooLarge));

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        await using var content = file.OpenReadStream();
        var header = new byte[ImageFileRule.HeaderLength];
        var read = await content.ReadAtLeastAsync(header, header.Length, throwOnEndOfStream: false, cancellationToken);
        if (!ImageFileRule.Matches(header.AsSpan(0, read), extension))
            return ActionResult(GenericBaseResponse<string>.Fail(Messages.FileTypeNotAllowed, HttpStatusCode.UnsupportedMediaType, code: ErrorCodes.UnsupportedMediaType));
        content.Position = 0;

        var name = new string((folder ?? "").Where(char.IsAsciiLetterOrDigit).ToArray());
        var path = await fileService.SaveFileAsync(content, extension, $"uploads/{(name.Length == 0 ? "general" : name)}", cancellationToken);
        return ActionResult(GenericBaseResponse<string>.Success(path, Messages.FileUploaded));
    }

    [HttpDelete]
    [Authorize(Roles = "Admin")]
    public IActionResult DeleteFile([FromQuery] string filePath) =>
        fileService.DeleteFile(filePath)
            ? ActionResult(GenericBaseResponse<bool>.Success(true, Messages.FileDeleted))
            : ActionResult(GenericBaseResponse<bool>.Fail(Messages.InvalidFilePath, code: ErrorCodes.ValidationFailed));
}
