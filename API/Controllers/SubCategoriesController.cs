using API.Routing;
using Application.Common;
using Application.Features.SubCategories.DTOs.Requests;
using Application.Features.SubCategories.DTOs.Responses;
using Application.Features.SubCategories.Queries;
using Application.Features.SubCategories.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route(Router.SubCategories.Controller)]
public sealed class SubCategoriesController(ISubCategoryService service) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<IReadOnlyList<SubCategoryResponse>>>> GetAll(CancellationToken cancellationToken)
    {
        var result = await service.GetAllAsync(cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpGet(Router.SubCategories.Paged)]
    [AllowAnonymous]
    public async Task<IActionResult> GetPaged([FromQuery] SubCategoryQuery query, CancellationToken cancellationToken) =>
        Ok(await service.GetPagedAsync(query, cancellationToken));

    [HttpGet(Router.SubCategories.Id)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<SubCategoryResponse>>> GetById(int id, CancellationToken cancellationToken)
    {
        var result = await service.GetByIdAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpGet(Router.SubCategories.ByCategoryId)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<IReadOnlyList<SubCategoryResponse>>>> GetByCategoryId(int categoryId, CancellationToken cancellationToken)
    {
        var result = await service.GetByCategoryIdAsync(categoryId, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<SubCategoryResponse>>> Create([FromBody] CreateSubCategoryRequest dto, CancellationToken cancellationToken)
    {
        var result = await service.CreateAsync(dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        var data = result.Data!;
        return CreatedAtAction(nameof(GetByCategoryId), new { categoryId = data.CategoryId }, result);
    }

    [HttpPut(Router.SubCategories.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<SubCategoryResponse>>> Update(int id, [FromBody] UpdateSubCategoryRequest dto, CancellationToken cancellationToken)
    {
        var result = await service.UpdateAsync(id, dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpDelete(Router.SubCategories.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<bool>>> Delete(int id, CancellationToken cancellationToken)
    {
        var result = await service.DeleteAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }
}
