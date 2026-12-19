using API.Controllers.Base;
using API.Routing;
using Application.Features.Lookups.Queries.GetCategoriesLookup;
using Application.Features.Lookups.Queries.GetRolesLookup;
using Application.Features.Lookups.Queries.GetStatusesLookup;
using Application.Features.Lookups.Queries.GetSubCategoriesLookup;
using Application.Features.Lookups.Queries.GetUsersLookup;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Route(Router.Lookups.Controller)]
public sealed class LookupsController : ApiControllerBase
{
    [HttpGet(Router.Lookups.Roles)]
    public async Task<IActionResult> GetRoles(CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetRolesLookupQuery(), cancellationToken));

    [HttpGet(Router.Lookups.Categories)]
    public async Task<IActionResult> GetCategories(CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetCategoriesLookupQuery(), cancellationToken));

    [HttpGet(Router.Lookups.SubCategories)]
    public async Task<IActionResult> GetSubCategories([FromQuery] int? categoryId, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetSubCategoriesLookupQuery(categoryId), cancellationToken));

    [HttpGet(Router.Lookups.Users)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetUsers(CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetUsersLookupQuery(), cancellationToken));

    [HttpGet(Router.Lookups.Statuses)]
    public async Task<IActionResult> GetStatuses(CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetStatusesLookupQuery(), cancellationToken));
}
