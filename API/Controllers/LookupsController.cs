using API.Routing;
using Application.Features.Lookups.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route(Router.Lookups.Controller)]
public sealed class LookupsController(ILookupService lookupService) : ControllerBase
{
    [HttpGet(Router.Lookups.Roles)]
    public async Task<IActionResult> GetRoles(CancellationToken cancellationToken)
    {
        var result = await lookupService.GetRolesAsync(cancellationToken);
        return Ok(result);
    }

    [HttpGet(Router.Lookups.Categories)]
    public async Task<IActionResult> GetCategories(CancellationToken cancellationToken)
    {
        var result = await lookupService.GetCategoriesAsync(cancellationToken);
        return Ok(result);
    }

    [HttpGet(Router.Lookups.SubCategories)]
    public async Task<IActionResult> GetSubCategories([FromQuery] int? categoryId, CancellationToken cancellationToken)
    {
        var result = await lookupService.GetSubCategoriesAsync(categoryId, cancellationToken);
        return Ok(result);
    }

    [HttpGet(Router.Lookups.Users)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetUsers(CancellationToken cancellationToken)
    {
        var result = await lookupService.GetUsersAsync(cancellationToken);
        return Ok(result);
    }

    [HttpGet(Router.Lookups.Statuses)]
    public async Task<IActionResult> GetStatuses(CancellationToken cancellationToken)
    {
        var result = await lookupService.GetStatusesAsync(cancellationToken);
        return Ok(result);
    }
}
