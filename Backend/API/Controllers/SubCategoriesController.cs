using API.Controllers.Base;
using API.Routing;
using Application.Features.SubCategories.Commands.CreateSubCategory;
using Application.Features.SubCategories.Commands.DeleteSubCategory;
using Application.Features.SubCategories.Commands.UpdateSubCategory;
using Application.Features.SubCategories.DTOs.Requests;
using Application.Features.SubCategories.Queries;
using Application.Features.SubCategories.Queries.GetAllSubCategories;
using Application.Features.SubCategories.Queries.GetPagedSubCategories;
using Application.Features.SubCategories.Queries.GetSubCategoriesByCategory;
using Application.Features.SubCategories.Queries.GetSubCategoryById;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Route(Router.SubCategories.Controller)]
public sealed class SubCategoriesController : ApiControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetAllSubCategoriesQuery(), cancellationToken));

    [HttpGet(Router.SubCategories.Paged)]
    [AllowAnonymous]
    public async Task<IActionResult> GetPaged([FromQuery] SubCategoryQuery query, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetPagedSubCategoriesQuery(query), cancellationToken));

    [HttpGet(Router.SubCategories.Id)]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetSubCategoryByIdQuery(id), cancellationToken));

    [HttpGet(Router.SubCategories.ByCategoryId)]
    [AllowAnonymous]
    public async Task<IActionResult> GetByCategoryId(int categoryId, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetSubCategoriesByCategoryQuery(categoryId), cancellationToken));

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateSubCategoryCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpPut(Router.SubCategories.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateSubCategoryRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new UpdateSubCategoryCommand(id, body), cancellationToken));

    [HttpDelete(Router.SubCategories.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new DeleteSubCategoryCommand(id), cancellationToken));
}
