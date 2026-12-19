using API.Extensions;
using API.Routing;
using Application.Common;
using Application.Features.Auth.DTOs.Requests;
using Application.Features.Auth.DTOs.Responses;
using Application.Features.Auth.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace API.Controllers;

[ApiController]
[Route(Router.Auth.Controller)]
public sealed class AuthController(IAuthService authService) : ControllerBase
{
    [HttpPost(Router.Auth.Login)]
    [AllowAnonymous]
    [EnableRateLimiting(ServiceCollectionExtensions.LoginPolicy)]
    public async Task<ActionResult<ApiResult<AuthResponse>>> Login([FromBody] LoginRequest dto, CancellationToken cancellationToken)
    {
        var result = await authService.LoginAsync(dto, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpPost(Router.Auth.Refresh)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<AuthResponse>>> RefreshToken([FromBody] RefreshTokenRequest dto, CancellationToken cancellationToken)
    {
        var result = await authService.RefreshTokenAsync(dto.RefreshToken, cancellationToken);
        if (!result.IsSuccess) return BadRequest(result);
        return Ok(result);
    }

    [HttpPost(Router.Auth.Logout)]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResult<bool>>> Logout([FromBody] RefreshTokenRequest dto, CancellationToken cancellationToken)
    {
        var result = await authService.LogoutAsync(dto.RefreshToken, cancellationToken);
        result.Message = Messages.LoggedOut;
        return Ok(result);
    }
}
