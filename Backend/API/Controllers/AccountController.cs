using API.Controllers.Base;
using API.Routing;
using Application.Abstractions;
using Application.Features.Account.Queries.GetAccountStats;
using Application.Features.Users.Commands.ChangePassword;
using Application.Features.Users.Commands.UpdateProfile;
using Application.Features.Users.DTOs.Requests;
using Application.Features.Users.Queries.GetUserById;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Route(Router.Account.Controller)]
[Authorize]
public sealed class AccountController(ICurrentUserService currentUserService) : ApiControllerBase
{
    private int UserId => currentUserService.GetUserId();

    [HttpGet(Router.Account.Stats)]
    public async Task<IActionResult> GetStats(CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetAccountStatsQuery(User.IsInRole("Admin")), cancellationToken));

    [HttpGet(Router.Account.Profile)]
    public async Task<IActionResult> GetProfile(CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetUserByIdQuery(UserId), cancellationToken));

    [HttpPut(Router.Account.Profile)]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new UpdateProfileCommand(UserId, body), cancellationToken));

    [HttpPatch(Router.Account.ChangePassword)]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new ChangePasswordCommand(UserId, body), cancellationToken));
}
