using API.Routing;
using Application.Common;
using Application.Features.Questions.DTOs.Requests;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Queries;
using Application.Features.Questions.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route(Router.Questions.Controller)]
public sealed class QuestionsController(IQuestionService service) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] QuestionQuery query, CancellationToken cancellationToken = default)
    {
        // Drafts are for admins; everyone else sees published questions whatever they ask for.
        if (!User.IsInRole("Admin")) (query.IsActive, query.PublicOnly) = (true, true);
        var result = await service.GetPagedAsync(query, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpGet(Router.Questions.StatusCounts)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetStatusCounts(CancellationToken cancellationToken) =>
        Ok(await service.GetStatusCountsAsync(cancellationToken));

    [HttpGet(Router.Questions.ByCategoryId)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<IReadOnlyList<QuestionResponse>>>> GetByCategoryId(int categoryId, CancellationToken cancellationToken)
    {
        var result = await service.GetByCategoryIdAsync(categoryId, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpGet(Router.Questions.BySubCategoryId)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<IReadOnlyList<QuestionResponse>>>> GetBySubCategoryId(int subCategoryId, CancellationToken cancellationToken)
    {
        var result = await service.GetBySubCategoryIdAsync(subCategoryId, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpGet(Router.Questions.Id)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<QuestionResponse?>>> GetById(int id, CancellationToken cancellationToken)
    {
        var result = await service.GetByIdAsync(id, User.IsInRole("Admin"), cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        if (result.Data == null) return NotFound(result);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<QuestionResponse>>> Create([FromBody] CreateQuestionRequest dto, CancellationToken cancellationToken)
    {
        var result = await service.CreateAsync(dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result);
    }

    [HttpPut(Router.Questions.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<QuestionResponse>>> Update(int id, [FromBody] UpdateQuestionRequest dto, CancellationToken cancellationToken)
    {
        var result = await service.UpdateAsync(id, dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpPatch(Router.Questions.ToggleStatus)]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<QuestionResponse>>> ToggleStatus(int id, CancellationToken cancellationToken)
    {
        var result = await service.ToggleStatusAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpDelete(Router.Questions.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResult<bool>>> Delete(int id, CancellationToken cancellationToken)
    {
        var result = await service.DeleteAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }
}
