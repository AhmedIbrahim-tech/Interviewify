using API.Routing;
using Application.Common;
using Application.Features.Users.DTOs.Requests;
using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Queries;
using Application.Features.Users.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route(Router.Users.Controller)]
[Authorize(Roles = "Admin")]
public sealed class UsersController(IUserService userService) : ControllerBase
{
    [HttpGet(Router.Users.GetAll)]
    public async Task<IActionResult> GetAll([FromQuery] UserQuery query, CancellationToken cancellationToken) =>
        Ok(await userService.GetPagedAsync(query, cancellationToken));

    [HttpGet(Router.Users.Summary)]
    public async Task<IActionResult> GetSummary(CancellationToken cancellationToken) =>
        Ok(await userService.GetSummaryAsync(cancellationToken));

    [HttpGet(Router.Users.Id)]
    public async Task<ActionResult<ApiResult<UserResponse?>>> GetById(int id, CancellationToken cancellationToken)
    {
        var result = await userService.GetByIdAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        if (result.Data == null) return NotFound(result);
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<ApiResult<UserResponse>>> CreateUser([FromBody] CreateUserRequest dto, CancellationToken cancellationToken)
    {
        var result = await userService.CreateUserAsync(dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result);
    }

    [HttpPut(Router.Users.Id)]
    public async Task<ActionResult<ApiResult<UserResponse>>> UpdateUser(int id, [FromBody] UpdateUserRequest dto, CancellationToken cancellationToken)
    {
        var result = await userService.UpdateUserAsync(id, dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpDelete(Router.Users.Id)]
    public async Task<ActionResult<ApiResult<bool>>> DeleteUser(int id, CancellationToken cancellationToken)
    {
        var result = await userService.DeleteUserAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpPatch(Router.Users.ToggleStatus)]
    public async Task<ActionResult<ApiResult<UserResponse>>> ToggleStatus(int id, CancellationToken cancellationToken)
    {
        var result = await userService.ToggleStatusAsync(id, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }
}
