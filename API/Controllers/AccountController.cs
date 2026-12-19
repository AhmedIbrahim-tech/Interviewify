using API.Routing;
using Application.Abstractions;
using Application.Common;
using Application.Features.Account.DTOs.Responses;
using Application.Features.Account.Services;
using Application.Features.Users.DTOs.Requests;
using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace API.Controllers;

[ApiController]
[Route(Router.Account.Controller)]
[Authorize]
public sealed class AccountController(
    IUserService userService,
    IAccountStatsService stats,
    ICurrentUserService currentUserService) : ControllerBase
{
    private int UserId => currentUserService.GetUserId();

    [HttpGet(Router.Account.Stats)]
    public async Task<ActionResult<ApiResult<StatsResponse>>> GetStats(CancellationToken cancellationToken) =>
        Ok(await stats.GetAsync(User.IsInRole("Admin"), cancellationToken));

    [HttpGet(Router.Account.Profile)]
    public async Task<ActionResult<ApiResult<UserResponse?>>> GetProfile(CancellationToken cancellationToken)
    {
        var result = await userService.GetByIdAsync(UserId, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpPut(Router.Account.Profile)]
    public async Task<ActionResult<ApiResult<UserResponse>>> UpdateProfile([FromBody] UpdateProfileRequest dto, CancellationToken cancellationToken)
    {
        var result = await userService.UpdateProfileAsync(UserId, dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpPatch(Router.Account.ChangePassword)]
    public async Task<ActionResult<ApiResult<bool>>> ChangePassword([FromBody] ChangePasswordRequest dto, CancellationToken cancellationToken)
    {
        var result = await userService.ChangePasswordAsync(UserId, dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }
}
