using Application.Common;
using Application.Features.Questions;
using API.Routes;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route(ApiRoutes.Questions.Controller)]
public class QuestionsController(IQuestionService service) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] QuestionListFilter? filter, CancellationToken cancellationToken = default)
    {
        var f = filter ?? new QuestionListFilter();
        // Drafts are for admins: they see everything unless they filter; everyone else sees published only.
        var isActive = User.IsInRole("Admin") ? (Request.Query.ContainsKey("isActive") ? f.IsActive : null) : true;
        var page = f.Page < 1 ? 1 : f.Page;
        var pageSize = f.PageSize is < 1 or > 100 ? 20 : f.PageSize;
        var filterApplied = f with { IsActive = isActive, Page = page, PageSize = pageSize, SortBy = f.SortBy ?? "CreatedAt" };
        var result = await service.GetPagedAsync(filterApplied, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }
    [HttpGet(ApiRoutes.Questions.ByCategoryId)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<IReadOnlyList<QuestionResponseDto>>>> GetByCategoryId(int categoryId, CancellationToken cancellationToken)
    {
        var result = await service.GetByCategoryIdAsync(categoryId, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpGet(ApiRoutes.Questions.BySubCategoryId)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<IReadOnlyList<QuestionResponseDto>>>> GetBySubCategoryId(int subCategoryId, CancellationToken cancellationToken)
    {
        var result = await service.GetBySubCategoryIdAsync(subCategoryId, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpGet(ApiRoutes.Questions.Id)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<QuestionResponseDto?>>> GetById(int id, CancellationToken cancellationToken)
    {
        var result = await service.GetByIdAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        if (result.Data == null) return NotFound(result);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<QuestionResponseDto>>> Create([FromBody] CreateQuestionDto dto, CancellationToken cancellationToken)
    {
        var result = await service.CreateAsync(dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result);
    }

    [HttpPut(ApiRoutes.Questions.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<QuestionResponseDto>>> Update(int id, [FromBody] UpdateQuestionDto dto, CancellationToken cancellationToken)
    {
        var result = await service.UpdateAsync(id, dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpPatch(ApiRoutes.Questions.ToggleStatus)]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<QuestionResponseDto>>> ToggleStatus(int id, CancellationToken cancellationToken)
    {
        var result = await service.ToggleStatusAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpDelete(ApiRoutes.Questions.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<bool>>> Delete(int id, CancellationToken cancellationToken)
    {
        var result = await service.DeleteAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }
}
