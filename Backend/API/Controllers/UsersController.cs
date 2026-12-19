using API.Controllers.Base;
using API.Routing;
using Application.Features.Users.Commands.CreateUser;
using Application.Features.Users.Commands.DeleteUser;
using Application.Features.Users.Commands.ToggleUserStatus;
using Application.Features.Users.Commands.UpdateUser;
using Application.Features.Users.DTOs.Requests;
using Application.Features.Users.Queries;
using Application.Features.Users.Queries.GetPagedUsers;
using Application.Features.Users.Queries.GetUserById;
using Application.Features.Users.Queries.GetUserSummary;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Route(Router.Users.Controller)]
[Authorize(Roles = "Admin")]
public sealed class UsersController : ApiControllerBase
{
    [HttpGet(Router.Users.GetAll)]
    public async Task<IActionResult> GetAll([FromQuery] UserQuery query, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetPagedUsersQuery(query), cancellationToken));

    [HttpGet(Router.Users.Summary)]
    public async Task<IActionResult> GetSummary(CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetUserSummaryQuery(), cancellationToken));

    [HttpGet(Router.Users.Id)]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetUserByIdQuery(id), cancellationToken));

    [HttpPost]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpPut(Router.Users.Id)]
    public async Task<IActionResult> UpdateUser(int id, [FromBody] UpdateUserRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new UpdateUserCommand(id, body), cancellationToken));

    [HttpDelete(Router.Users.Id)]
    public async Task<IActionResult> DeleteUser(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new DeleteUserCommand(id), cancellationToken));

    [HttpPatch(Router.Users.ToggleStatus)]
    public async Task<IActionResult> ToggleStatus(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new ToggleUserStatusCommand(id), cancellationToken));
}
