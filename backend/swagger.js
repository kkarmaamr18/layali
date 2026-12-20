const bearer = [{ bearerAuth: [] }];

const errors = {
  400: { description: "Missing or wrong data" },
  401: { description: "Not logged in" },
  403: { description: "Not allowed (wrong role or not your event)" },
  404: { description: "Not found" },
};

function body(schema) {
  return { required: true, content: { "application/json": { schema } } };
}

const eventInput = {
  type: "object",
  properties: {
    title: { type: "string", example: "Cairo Jazz Night" },
    description: { type: "string", example: "Live jazz on the Nile" },
    category: { type: "string", example: "Music" },
    date: { type: "string", format: "date-time", example: "2026-12-20T19:30:00.000Z" },
    venue: { type: "string", example: "Zamalek, Cairo" },
    imageUrl: { type: "string", example: "http://localhost:5000/api/images/6650c0ffee0000000000abcd" },
  },
};

const ticketTypeInput = {
  type: "object",
  properties: {
    name: { type: "string", example: "VIP" },
    price: { type: "number", example: 500 },
    quantity: { type: "integer", example: 50 },
  },
};

const idParam = [{ name: "id", in: "path", required: true, schema: { type: "string" } }];

module.exports = {
  openapi: "3.0.0",
  info: { title: "Event Ticketing API", version: "1.0.0" },
  servers: [{ url: "/api" }],
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
  },
  paths: {
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Create an account",
        requestBody: body({
          type: "object",
          required: ["name", "email", "password", "role"],
          properties: {
            name: { type: "string", example: "Karma" },
            email: { type: "string", example: "karma@test.com" },
            password: { type: "string", example: "123456" },
            role: { type: "string", enum: ["organizer", "attendee"] },
          },
        }),
        responses: { 201: { description: "Account created, returns token and user" }, 400: errors[400] },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Log in",
        requestBody: body({
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", example: "karma@test.com" },
            password: { type: "string", example: "123456" },
          },
        }),
        responses: { 200: { description: "Returns token and user" }, 401: { description: "Wrong email or password" } },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Current user",
        security: bearer,
        responses: { 200: { description: "The logged-in user" }, 401: errors[401] },
      },
    },
    "/events": {
      get: {
        tags: ["Browse and book (attendee)"],
        summary: "Browse upcoming events with search and filters",
        parameters: [
          { name: "search", in: "query", schema: { type: "string" }, description: "Text in the title, description or venue" },
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "from", in: "query", schema: { type: "string", format: "date" } },
          { name: "to", in: "query", schema: { type: "string", format: "date" } },
        ],
        responses: { 200: { description: "Active events, soonest first" } },
      },
      post: {
        tags: ["Events (organizer)"],
        summary: "Create event",
        security: bearer,
        requestBody: body({ ...eventInput, required: ["title", "category", "date", "venue"] }),
        responses: { 201: { description: "Event created" }, 400: errors[400], 401: errors[401], 403: errors[403] },
      },
    },
    "/events/mine": {
      get: {
        tags: ["Events (organizer)"],
        summary: "My events",
        security: bearer,
        responses: { 200: { description: "Events created by the logged-in organizer" }, 401: errors[401], 403: errors[403] },
      },
    },
    "/events/{id}": {
      get: {
        tags: ["Browse and book (attendee)"],
        summary: "One event with its ticket types",
        parameters: idParam,
        responses: { 200: { description: "The event, its organizer's name and its ticket types" }, 400: errors[400], 404: errors[404] },
      },
      put: {
        tags: ["Events (organizer)"],
        summary: "Edit own event",
        security: bearer,
        parameters: idParam,
        requestBody: body(eventInput),
        responses: { 200: { description: "Event updated" }, ...errors },
      },
    },
    "/events/{id}/cancel": {
      patch: {
        tags: ["Events (organizer)"],
        summary: "Cancel own event",
        security: bearer,
        parameters: idParam,
        responses: { 200: { description: "Event cancelled" }, ...errors },
      },
    },
    "/events/{id}/ticket-types": {
      post: {
        tags: ["Ticket types (organizer)"],
        summary: "Add ticket type",
        security: bearer,
        parameters: idParam,
        requestBody: body({ ...ticketTypeInput, required: ["name", "price", "quantity"] }),
        responses: { 201: { description: "Ticket type created" }, ...errors },
      },
    },
    "/ticket-types/{id}": {
      put: {
        tags: ["Ticket types (organizer)"],
        summary: "Edit ticket type",
        security: bearer,
        parameters: idParam,
        requestBody: body(ticketTypeInput),
        responses: { 200: { description: "Ticket type updated" }, ...errors },
      },
    },
    "/events/{id}/bookings": {
      get: {
        tags: ["Browse and book (attendee)"],
        summary: "Bookings and attendee list of own event (organizer)",
        security: bearer,
        parameters: idParam,
        responses: { 200: { description: "Returns { event, bookings }" }, ...errors },
      },
    },
    "/bookings": {
      post: {
        tags: ["Browse and book (attendee)"],
        summary: "Book tickets (simulated checkout)",
        security: bearer,
        requestBody: body({
          type: "object",
          required: ["ticketTypeId", "qty"],
          properties: {
            ticketTypeId: { type: "string", example: "6650c0ffee0000000000abcd" },
            qty: { type: "integer", minimum: 1, maximum: 10, example: 2 },
          },
        }),
        responses: {
          201: { description: "Booking created with one ticket code per ticket" },
          400: { description: "Quantity not 1 to 10, or the event is not open for booking" },
          401: errors[401],
          403: errors[403],
          404: { description: "Ticket type not found" },
          409: { description: "Not enough tickets left" },
        },
      },
    },
    "/bookings/mine": {
      get: {
        tags: ["Browse and book (attendee)"],
        summary: "My bookings, newest first",
        security: bearer,
        responses: { 200: { description: "Bookings with their event and ticket type" }, 401: errors[401], 403: errors[403] },
      },
    },
    "/bookings/{id}/cancel": {
      patch: {
        tags: ["Browse and book (attendee)"],
        summary: "Cancel own booking and give the tickets back",
        security: bearer,
        parameters: idParam,
        responses: {
          200: { description: "Booking cancelled" },
          400: { description: "Not your booking, already cancelled, a ticket was used, or the event has started" },
          401: errors[401],
          403: errors[403],
        },
      },
    },
    "/upload": {
      post: {
        tags: ["Upload (organizer)"],
        summary: "Upload an event image",
        security: bearer,
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: { type: "object", properties: { image: { type: "string", format: "binary" } } },
            },
          },
        },
        responses: { 201: { description: "Returns { url }" }, 400: errors[400], 401: errors[401], 403: errors[403] },
      },
    },
    "/images/{id}": {
      get: {
        tags: ["Upload (organizer)"],
        summary: "Show an uploaded image",
        parameters: idParam,
        responses: { 200: { description: "The image file" }, 404: errors[404] },
      },
    },
    "/events/{id}/comments": {
      get: {
        tags: ["Comments and AI summary"],
        summary: "List comments, newest first",
        parameters: idParam,
        responses: { 200: { description: "Comments with the author's name" }, 400: errors[400] },
      },
      post: {
        tags: ["Comments and AI summary"],
        summary: "Comment on an event you booked (attendee)",
        security: bearer,
        parameters: idParam,
        requestBody: body({
          type: "object",
          required: ["text"],
          properties: { text: { type: "string", example: "Great music, but it started late" } },
        }),
        responses: { 201: { description: "Comment created" }, ...errors, 403: { description: "Not an attendee who booked this event" } },
      },
    },
    "/events/{id}/summary": {
      get: {
        tags: ["Comments and AI summary"],
        summary: "AI summary of the event's comments (attendee)",
        security: bearer,
        parameters: idParam,
        responses: {
          200: { description: "Returns { summary, count }" },
          400: errors[400],
          401: errors[401],
          403: errors[403],
          502: { description: "The AI service failed" },
          503: { description: "GEMINI_API_KEY is missing on the server" },
        },
      },
    },
    "/events/{id}/ratings": {
      get: {
        tags: ["Ratings"],
        summary: "Average rating",
        parameters: idParam,
        responses: { 200: { description: "Returns { average, count }" }, 400: errors[400] },
      },
      post: {
        tags: ["Ratings"],
        summary: "Rate an event you booked (attendee), rating again updates it",
        security: bearer,
        parameters: idParam,
        requestBody: body({
          type: "object",
          required: ["stars"],
          properties: { stars: { type: "integer", minimum: 1, maximum: 5, example: 4 } },
        }),
        responses: { 200: { description: "Rating saved" }, 400: errors[400], 401: errors[401], 403: { description: "Not an attendee who booked this event" } },
      },
    },
    "/events/{id}/ratings/mine": {
      get: {
        tags: ["Ratings"],
        summary: "My own rating (attendee)",
        security: bearer,
        parameters: idParam,
        responses: { 200: { description: "Returns { stars }, null if not rated yet" }, 400: errors[400], 401: errors[401], 403: errors[403] },
      },
    },
    "/flags": {
      post: {
        tags: ["Flags"],
        summary: "Attendee flags the organizer, or organizer flags a no-show",
        security: bearer,
        requestBody: body({
          type: "object",
          required: ["eventId", "reason"],
          properties: {
            eventId: { type: "string" },
            reason: { type: "string", example: "Booked a ticket but did not show up" },
            attendeeId: { type: "string", description: "Only when an organizer flags an attendee" },
          },
        }),
        responses: { 201: { description: "Flag submitted" }, ...errors, 409: { description: "Already flagged for this event" } },
      },
    },
    "/tickets/{code}/check-in": {
      patch: {
        tags: ["Check-in (organizer)"],
        summary: "Mark a ticket as used",
        security: bearer,
        parameters: [{ name: "code", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Checked in" },
          ...errors,
          400: { description: "The booking or the event was cancelled" },
          409: { description: "Ticket already checked in" },
        },
      },
    },
  },
};
