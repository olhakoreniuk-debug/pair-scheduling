# Pair Scheduling API Contracts — MVP

Base URL: `/api`

Roles: `trainee`, `volunteer`, `admin`

## Shared rules

- Google Calendar is the source of truth for slot date, time and existence.
- The application manages booking and cancellation statuses.
- Slots must be 60 minutes long.
- Dates must include a timezone.
- Agenda must contain 2–500 characters.
- A fixed minimum booking notice period must be respected.
- A booking is never confirmed if Google Calendar integration fails.

## Authentication

### GET `/auth/google`

Starts Google Sign-In for trainees, volunteers and administrators.

The application requests only basic identity permissions:
`openid`, `profile` and `email`.

This does not provide access to the user’s Google Calendar.

### GET `/auth/google/callback`

Completes Google Sign-In and creates or finds the application user.

## Users

### GET `/users/me`

Returns the authenticated user:

    {
      "id": 1,
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "volunteer"
    }

## Google Calendar Integration

### GET `/calendar/authorize`

Requests Google Calendar permission from an authenticated volunteer.

Trainees and administrators do not grant Calendar access.

### GET `/calendar/callback`

Completes Calendar authorization for the volunteer.

### GET `/calendar/calendars`

Returns calendars belonging to the volunteer’s connected Google account.

### PUT `/calendar/selection`

Selects one dedicated CYF mentoring calendar.

Request:

    {
      "calendarId": "calendar-id@group.calendar.google.com"
    }

### GET `/calendar/status`

Returns whether Calendar access is connected and which calendar is selected.

Only events from the selected calendar are synchronized. Other calendars are not modified.

When a booking is confirmed, the trainee’s Google email is added as an event attendee. Google sends the calendar invitation and Google Meet link.

## Slots

Statuses: `available`, `pending`, `booked`, `cancelled`.

### GET `/slots?from={date}&to={date}`

Returns available slots for trainees.

### GET `/volunteers/me/slots`

Returns slots from the authenticated volunteer’s selected CYF calendar.

Slots are created, changed and removed in Google Calendar, not in the application.

## Bookings

Statuses: `pending`, `confirmed`, `declined`, `cancelled`.

### POST `/bookings`

A trainee requests an available slot.

Request:

    {
      "slotId": 15,
      "agenda": "Help with React routing"
    }

Returns `201` with booking status `pending`.

Returns `409` if the slot is no longer available.

Returns `422` if the agenda or booking time is invalid.

### GET `/bookings/me`

Returns bookings belonging to the authenticated trainee or volunteer.

### PATCH `/bookings/{id}/confirm`

The volunteer confirms a pending booking.

The backend updates the Google event, adds the trainee, creates a Google Meet link and sends calendar invitations.

The booking becomes `confirmed` only after Google Calendar succeeds.

If Google Calendar fails, the booking remains `pending` and the API returns an error.

### PATCH `/bookings/{id}/decline`

The volunteer declines a pending booking.

The booking becomes `declined` and the slot becomes available again.

### PATCH `/bookings/{id}/cancel`

Cancels a booking according to the agreed cancellation rules.

## Admin

All admin endpoints require the `admin` role.

### GET `/admin/users`

Returns trainees and volunteers.

### PATCH `/admin/users/{id}/ban`

Bans a trainee or volunteer.

### DELETE `/admin/users/{id}`

Removes a trainee or volunteer from the system.

### GET `/admin/slots`

Returns all slots and their statuses.

### PATCH `/admin/slots/{id}/cancel`

Cancels a slot so it cannot be booked.

The backend also updates the corresponding event in the dedicated CYF Google Calendar.

The admin does not manage Google accounts, OAuth connections or calendar synchronization.