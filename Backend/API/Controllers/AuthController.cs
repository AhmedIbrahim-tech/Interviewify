using API.Controllers.Base;
using API.Extensions;
using API.Routing;
using Application.Features.Auth.Commands.Login;
using Application.Features.Auth.Commands.Logout;
using Application.Features.Auth.Commands.RefreshToken;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace API.Controllers;

[Route(Router.Auth.Controller)]
public sealed class AuthController : ApiControllerBase
{
    [HttpPost(Router.Auth.Login)]
    [AllowAnonymous]
    [EnableRateLimiting(API.Extensions.ServiceCollectionExtensions.LoginPolicy)]
    public async Task<IActionResult> Login([FromBody] LoginCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpPost(Router.Auth.Refresh)]
    [AllowAnonymous]
    public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpPost(Router.Auth.Logout)]
    [AllowAnonymous]
    public async Task<IActionResult> Logout([FromBody] LogoutCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));
}
