# Let customers apply for the delivery-agent role on their existing account

## Problem

Backend [#110](https://github.com/Kanban4sem/MTOGO-Backend/issues/110) lets visitors apply with separate credentials. An application using an existing customer's email is refused. Rejections currently have no reason or notification. This change supports the signed-in flow in [frontend #79](https://github.com/Kanban4sem/MTOGO-Frontend/issues/79).

## Acceptance criteria

- [ ] A customer can submit an application with a title and description while signed in. The application belongs to their account and uses its name and email.
- [ ] A customer can view their latest application and apply again after rejection. A pending application or an existing delivery-agent role prevents another submission, including concurrent submissions.
- [ ] Only admins can list and decide applications. Approving a customer's application grants the delivery-agent role and keeps their customer role, credentials, account ID and order history.
- [ ] Only a pending application can be decided. A rejection requires a reason. For customer applications, the notification and any rejection reason are stored atomically with the decision.
- [ ] The customer receives a notification for either decision and can open it by ID and mark it as read. Other accounts cannot read or change it.
- [ ] A customer who also has the delivery-agent role chooses a role after verifying their credentials. All role-scoped endpoints use that role for the session. Accounts with one role still log in in one step.
- [ ] Existing accounts and applications remain usable after the migration.

## API contract

The paths below are consumed by frontend #79. Return the existing ProblemDetail format for errors and publish the contract in OpenAPI. There is no feature flag.

| Method and path                                                        | Access                   | Request                        | Success                                                                                                   |
| ---------------------------------------------------------------------- | ------------------------ | ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `POST /v1/customer/delivery-agent-applications`                        | Customer                 | `{ title, description }`       | `201` with the submitted application                                                                      |
| `GET /v1/customer/delivery-agent-applications/latest`                  | Customer                 | —                              | `200` with the latest application or `204` if there is none                                               |
| `GET /v1/admin/delivery-agent-applications`                            | Admin                    | —                              | `200` with applications in all statuses, newest first                                                     |
| `PATCH /v1/admin/delivery-agent-applications/{id}`                     | Admin                    | `{ "decision": "APPROVED" }`   | `200` with the decided application                                                                        |
| `PUT /v1/admin/delivery-agent-applications/{id}/rejection`             | Admin                    | `{ rejectionReason }`          | `200` with the decided application                                                                        |
| `GET /v1/customer/delivery-agent-applications/notifications`           | Customer                 | —                              | `200` with the customer's application decision notifications, newest first                                |
| `GET /v1/customer/delivery-agent-applications/notifications/{id}`      | Customer                 | —                              | `200` with the notification and any rejection reason                                                      |
| `PUT /v1/customer/delivery-agent-applications/notifications/{id}/read` | Customer                 | —                              | `204`, including when the notification was already read                                                   |
| `POST /v1/users/login`                                                 | Public                   | Existing credentials           | `200` with the existing session shape for one role, or `{ roleSelectionToken, roles }` for multiple roles |
| `POST /v1/users/login/role`                                            | Role-selection challenge | `{ roleSelectionToken, role }` | `200` with the existing session shape, including `user.role` set to the selected role                     |

- Application responses include `id`, `firstName`, `lastName`, `email`, `title`, `description`, `status` and nullable `rejectionReason`. Return `phoneNumber` where available so admins can still review legacy applications. Legacy applications can have null title and description. Status is `PENDING`, `APPROVED` or `REJECTED`.
- Trim and validate the title, description and rejection reason. The respective limits are 120, 2,000 and 1,000 characters, and each requires at least one non-whitespace character. Return `400` for invalid input, `404` for an unknown application, and `409` for a duplicate or an already decided application. Require a reason for rejection through every admin path. The frontend displays `cv.png` as a read-only mock. The API receives no file or filename.
- The notification list returns `id`, `applicationTitle`, `status` (`APPROVED` or `REJECTED`), `changedAt` (ISO-8601) and `read`. The detail also returns `rejectionReason` for rejections. Return `404` for unknown IDs and IDs belonging to another account. Keep order notifications and their read state intact.
- A multi-role login response contains the available roles `CUSTOMER` and `DELIVERY_AGENT` and a short-lived challenge. A challenge cannot authorize a protected endpoint. Return `401` if it is invalid or expired, and `403` if it is valid but the requested role is unavailable. Recheck role membership when issuing a role session.
- Include the active role in the server-issued session, report it from `GET /v1/users/me`, and check that the user is still entitled to that role on authenticated requests. Existing single-role accounts keep their existing role. Logout must continue to revoke sessions as described in backend ADR-005.

## Migration and tests

Preserve the decisions and ownership of existing records. Keep legacy applications reviewable. A pending legacy application without a linked account can still be approved under the original account-creation rules. If the email is taken, return `409` and leave the application pending for the admin to resolve. Store the reason on a legacy rejection and only create a notification when the application has a verified owner. Replace the public submission flow with the authenticated route when releasing the two repositories together.

Cover customer, delivery agent, restaurant, admin and anonymous access. Exercise concurrent submissions and decisions, rejection-reason validation and ownership, and attempts to use a challenge or the wrong active role at protected endpoints. Verify that approval preserves the account ID and permits both roles with the same email and password.
