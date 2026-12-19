using API.Controllers.Base;
using API.Routing;
using Application.Features.Categories.Commands.CreateCategory;
using Application.Features.Categories.Commands.DeleteCategory;
using Application.Features.Categories.Commands.ToggleCategoryStatus;
using Application.Features.Categories.Commands.UpdateCategory;
using Application.Features.Categories.DTOs.Requests;
using Application.Features.Categories.Queries;
using Application.Features.Categories.Queries.GetAllCategories;
using Application.Features.Categories.Queries.GetCategoryById;
using Application.Features.Categories.Queries.GetPagedCategories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Route(Router.Categories.Controller)]
public sealed class CategoriesController : ApiControllerBase
{
    [HttpGet(Router.Categories.GetAll)]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] bool activeOnly = false, CancellationToken cancellationToken = default) =>
        ActionResult(await _mediator.Send(new GetAllCategoriesQuery(activeOnly), cancellationToken));

    [HttpGet(Router.Categories.Paged)]
    [AllowAnonymous]
    public async Task<IActionResult> GetPaged([FromQuery] CategoryQuery query, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetPagedCategoriesQuery(query), cancellationToken));

    [HttpGet(Router.Categories.Id)]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetCategoryByIdQuery(id), cancellationToken));

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateCategoryCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpPut(Router.Categories.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCategoryRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new UpdateCategoryCommand(id, body), cancellationToken));

    [HttpPatch(Router.Categories.ToggleStatus)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ToggleStatus(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new ToggleCategoryStatusCommand(id), cancellationToken));

    [HttpDelete(Router.Categories.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new DeleteCategoryCommand(id), cancellationToken));
}
