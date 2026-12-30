export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Community Connect API',
    version: '0.1.0',
    description: 'Local development documentation for implemented application APIs. Admin endpoints use the existing browser sign-in session; Auth.js callback and session internals are intentionally omitted.',
  },
  servers: [{ url: '/', description: 'Same-origin local development server' }],
  tags: [
    { name: 'Public events', description: 'Published events available without sign-in' },
    { name: 'Admin events', description: 'Authenticated event reads and draft creation' },
    { name: 'Admin support', description: 'Authenticated admin statistics and creation options' },
    { name: 'Admin uploads', description: 'Authenticated cover upload' },
  ],
  paths: {
    '/api/public/events': {
      get: {
        tags: ['Public events'], summary: 'List published events', operationId: 'listPublicEvents',
        parameters: [
          { $ref: '#/components/parameters/Title' }, { $ref: '#/components/parameters/FacultySlug' },
          { $ref: '#/components/parameters/CategorySlug' }, { $ref: '#/components/parameters/StartDate' },
          { $ref: '#/components/parameters/EndDate' }, { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/PageSize' }, { $ref: '#/components/parameters/Sort' },
        ],
        responses: {
          '200': { description: 'Published events and pagination', content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedEvents' } } } },
          '400': { $ref: '#/components/responses/ValidationError' }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/public/events/{slug}': {
      get: {
        tags: ['Public events'], summary: 'Read one published event', operationId: 'getPublicEvent',
        parameters: [{ $ref: '#/components/parameters/Slug' }],
        responses: {
          '200': { description: 'Published event', content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
          '404': { $ref: '#/components/responses/NotFound' }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/admin/event-options': {
      get: {
        tags: ['Admin support'], summary: 'Read faculty-officer creation options',
        description: 'Requires an active PLATFORM_ADMIN or FACULTY_OFFICER. A faculty officer gets only the assigned faculty; a platform admin gets every faculty. Both get the seeded event types (categories) and community fields.',
        operationId: 'getAdminEventOptions', 'x-required-roles': ['PLATFORM_ADMIN', 'FACULTY_OFFICER'],
        responses: {
          '200': { description: 'Assigned faculty, event types and community fields', content: { 'application/json': { schema: { $ref: '#/components/schemas/EventOptions' } } } },
          '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/admin/stats': {
      get: {
        tags: ['Admin support'], summary: 'Read dashboard event counts',
        description: 'Requires active staff. FACULTY_OFFICER counts are restricted to the current faculty; PLATFORM_ADMIN retains cross-faculty access.',
        operationId: 'getAdminStats', 'x-required-roles': ['PLATFORM_ADMIN', 'FACULTY_OFFICER'],
        responses: {
          '200': { description: 'Event counts', content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminStats' } } } },
          '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/admin/events': {
      get: {
        tags: ['Admin events'], summary: 'List admin events',
        description: 'Requires active staff. FACULTY_OFFICER reads are restricted to the current faculty; PLATFORM_ADMIN retains cross-faculty access.',
        operationId: 'listAdminEvents', 'x-required-roles': ['PLATFORM_ADMIN', 'FACULTY_OFFICER'],
        parameters: [
          { $ref: '#/components/parameters/Title' }, { $ref: '#/components/parameters/FacultySlug' },
          { $ref: '#/components/parameters/CategorySlug' }, { $ref: '#/components/parameters/Status' },
          { $ref: '#/components/parameters/StartDate' }, { $ref: '#/components/parameters/EndDate' },
          { $ref: '#/components/parameters/Page' }, { $ref: '#/components/parameters/PageSize' }, { $ref: '#/components/parameters/Sort' },
        ],
        responses: {
          '200': { description: 'Scoped events and pagination', content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedEvents' } } } },
          '400': { $ref: '#/components/responses/ValidationError' }, '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      post: {
        tags: ['Admin events'], summary: 'Create a draft event',
        description: 'Documented only; Try it out is disabled. Requires PLATFORM_ADMIN or FACULTY_OFFICER. A faculty officer creates only for the assigned faculty; a platform admin may create for any faculty. The server verifies coverReceipt and always stores DRAFT.',
        operationId: 'createAdminEvent', 'x-required-roles': ['PLATFORM_ADMIN', 'FACULTY_OFFICER'],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateEventRequest' } } } },
        responses: {
          '201': { description: 'Draft event created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
          '400': { $ref: '#/components/responses/ValidationError' }, '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/admin/events/{id}': {
      get: {
        tags: ['Admin events'], summary: 'Read one scoped admin event',
        description: 'Requires active staff. A FACULTY_OFFICER can read only current-faculty events; missing and out-of-scope events both return 404.',
        operationId: 'getAdminEvent', 'x-required-roles': ['PLATFORM_ADMIN', 'FACULTY_OFFICER'],
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          '200': { description: 'Scoped event', content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
          '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '404': { $ref: '#/components/responses/NotFound' }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      patch: {
        tags: ['Admin events'], summary: 'Edit a draft event',
        description: 'Documented only; Try it out is disabled. Requires an active PLATFORM_ADMIN or FACULTY_OFFICER. Only DRAFT or REJECTED events can be changed, scoped to the officer\'s faculty for faculty officers and cross-faculty for platform admins. Faculty, status, slug, cover, and review fields are protected.',
        operationId: 'updateAdminDraftEvent', 'x-required-roles': ['PLATFORM_ADMIN', 'FACULTY_OFFICER'],
        parameters: [{ $ref: '#/components/parameters/Id' }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateEventRequest' } } } },
        responses: {
          '200': { description: 'Updated draft event', content: { 'application/json': { schema: { $ref: '#/components/schemas/Event' } } } },
          '400': { $ref: '#/components/responses/ValidationError' }, '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '404': { $ref: '#/components/responses/NotFound' }, '409': { description: 'Event is no longer a draft', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
      delete: {
        tags: ['Admin events'], summary: 'Delete a draft event',
        description: 'Documented only; Try it out is disabled. Requires an active PLATFORM_ADMIN or FACULTY_OFFICER. Only DRAFT events can be deleted, scoped to the officer\'s faculty for faculty officers and cross-faculty for platform admins; related event images are removed in the same transaction.',
        operationId: 'deleteAdminDraftEvent', 'x-required-roles': ['PLATFORM_ADMIN', 'FACULTY_OFFICER'],
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          '204': { description: 'Draft event deleted' },
          '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '404': { $ref: '#/components/responses/NotFound' }, '409': { description: 'Event is no longer a draft', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/admin/events/{id}/submit': {
      post: {
        tags: ['Admin events'], summary: 'Submit a draft event for review',
        description: 'Documented only; Try it out is disabled. Requires an active PLATFORM_ADMIN or FACULTY_OFFICER. The server accepts no body and conditionally changes a DRAFT to PENDING, scoped to the officer\'s faculty for faculty officers and cross-faculty for platform admins.',
        operationId: 'submitAdminDraftEvent', 'x-required-roles': ['PLATFORM_ADMIN', 'FACULTY_OFFICER'],
        parameters: [{ $ref: '#/components/parameters/Id' }],
        responses: {
          '200': { description: 'Draft submitted for review', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean', example: true } } } } } },
          '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '404': { $ref: '#/components/responses/NotFound' }, '409': { description: 'Event is no longer a draft', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/admin/events/{id}/approve': {
      post: {
        tags: ['Admin review'], summary: 'Approve a pending event',
        description: 'Documented only; Try it out is disabled. Requires an active PLATFORM_ADMIN. Accepts only an optional trimmed review note and changes a PENDING event to PUBLISHED across faculties.',
        operationId: 'approveAdminEvent', 'x-required-roles': ['PLATFORM_ADMIN'],
        parameters: [{ $ref: '#/components/parameters/Id' }],
        requestBody: { required: false, content: { 'application/json': { schema: { $ref: '#/components/schemas/ApproveEventRequest' } } } },
        responses: {
          '200': { description: 'Event approved', content: { 'application/json': { schema: { $ref: '#/components/schemas/DecisionResponse' } } } },
          '400': { $ref: '#/components/responses/ValidationError' }, '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '404': { $ref: '#/components/responses/NotFound' }, '409': { description: 'Event is no longer pending', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/admin/events/{id}/reject': {
      post: {
        tags: ['Admin review'], summary: 'Reject a pending event',
        description: 'Documented only; Try it out is disabled. Requires an active PLATFORM_ADMIN. Requires a non-blank trimmed review note and changes a PENDING event to REJECTED across faculties.',
        operationId: 'rejectAdminEvent', 'x-required-roles': ['PLATFORM_ADMIN'],
        parameters: [{ $ref: '#/components/parameters/Id' }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RejectEventRequest' } } } },
        responses: {
          '200': { description: 'Event rejected', content: { 'application/json': { schema: { $ref: '#/components/schemas/DecisionResponse' } } } },
          '400': { $ref: '#/components/responses/ValidationError' }, '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '404': { $ref: '#/components/responses/NotFound' }, '409': { description: 'Event is no longer pending', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }, '500': { $ref: '#/components/responses/InternalError' },
        },
      },
    },
    '/api/admin/uploads/cover': {
      post: {
        tags: ['Admin uploads'], summary: 'Upload an event cover',
        description: 'Documented only; Try it out is disabled. Requires PLATFORM_ADMIN or FACULTY_OFFICER; a platform admin names the target faculty in the facultyId form field. Accepts one JPEG, PNG, or WebP file up to 5 MiB and returns a short-lived signed receipt.',
        operationId: 'uploadAdminCover', 'x-required-roles': ['PLATFORM_ADMIN', 'FACULTY_OFFICER'],
        requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' } } } } } },
        responses: {
          '200': { description: 'Signed cover receipt', content: { 'application/json': { schema: { $ref: '#/components/schemas/CoverReceiptResponse' } } } },
          '400': { $ref: '#/components/responses/ValidationError' }, '401': { $ref: '#/components/responses/Unauthorized' }, '403': { $ref: '#/components/responses/Forbidden' }, '502': { $ref: '#/components/responses/ErrorResponse' }, '503': { $ref: '#/components/responses/ErrorResponse' },
        },
      },
    },
  },
  components: {
    parameters: {
      Id: { name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'evt_demo_123' } },
      Slug: { name: 'slug', in: 'path', required: true, schema: { type: 'string', example: 'research-workshop' } },
      Title: { name: 'title', in: 'query', schema: { type: 'string', example: 'workshop' } },
      FacultySlug: { name: 'faculty', in: 'query', schema: { type: 'string', example: 'education' } },
      CategorySlug: { name: 'category', in: 'query', schema: { type: 'string', example: 'seminar' } },
      Status: { name: 'status', in: 'query', schema: { type: 'string', enum: ['DRAFT', 'PUBLISHED'], example: 'DRAFT' } },
      StartDate: { name: 'startDate', in: 'query', schema: { type: 'string', example: '2026-01-01' } },
      EndDate: { name: 'endDate', in: 'query', schema: { type: 'string', example: '2026-12-31' } },
      Page: { name: 'page', in: 'query', schema: { type: 'string', default: '1', example: '1' } },
      PageSize: { name: 'pageSize', in: 'query', schema: { type: 'string', default: '10', example: '10' } },
      Sort: { name: 'sort', in: 'query', schema: { type: 'string', example: 'startAt_ASC' } },
    },
    responses: {
      ErrorResponse: { description: 'API error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
      ValidationError: { description: 'Validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
      Unauthorized: { description: 'No authorized browser session', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
      Forbidden: { description: 'Role or faculty scope denied', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
      NotFound: { description: 'Resource not found or outside scope', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
      InternalError: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
    },
    schemas: {
      ErrorResponse: { type: 'object', properties: { error: { type: 'object', required: ['code', 'message'], properties: { code: { type: 'string', example: 'NOT_FOUND' }, message: { type: 'string', example: 'Event not found' } } } } },
      ValidationErrorResponse: { type: 'object', properties: { error: { type: 'object', required: ['code', 'message'], properties: { code: { type: 'string', example: 'VALIDATION_ERROR' }, message: { type: 'string', example: 'Invalid event data' }, fields: { type: 'object', additionalProperties: { type: 'string' }, example: { endAt: 'يجب أن يكون تاريخ الانتهاء بعد تاريخ البدء' } } } } } },
      Faculty: { type: 'object', required: ['id', 'name', 'slug'], properties: { id: { type: 'string', example: 'fac_demo_123' }, name: { type: 'string', example: 'كلية التربية' }, slug: { type: 'string', example: 'education' } } },
      Category: { type: 'object', description: 'نوع الفعالية (event type)', required: ['id', 'name', 'slug'], properties: { id: { type: 'string', example: 'cat_demo_123' }, name: { type: 'string', example: 'ندوة' }, slug: { type: 'string', example: 'seminar' } } },
      CommunityField: { type: 'object', description: 'المجال (community field)', required: ['id', 'name', 'slug', 'sortOrder'], properties: { id: { type: 'string', example: 'field_cultural' }, name: { type: 'string', example: 'ثقافي' }, slug: { type: 'string', example: 'cultural' }, sortOrder: { type: 'integer', example: 1 } } },
      EventImage: { type: 'object', properties: { id: { type: 'string', example: 'img_demo_123' }, url: { type: 'string', format: 'uri', example: 'https://res.cloudinary.com/demo/image/upload/demo.jpg' }, altText: { type: ['string', 'null'] }, sortOrder: { type: 'integer', example: 0 } } },
      Event: { type: 'object', required: ['id', 'title', 'description', 'slug', 'startAt', 'endAt', 'facultyId', 'categoryId', 'fieldId', 'coverImageUrl', 'coverImagePublicId', 'status'], properties: { id: { type: 'string', example: 'evt_demo_123' }, title: { type: 'string', example: 'Research workshop' }, description: { type: 'string', example: 'A placeholder event description.' }, summary: { type: ['string', 'null'], example: 'Short summary' }, slug: { type: 'string', example: 'research-workshop' }, startAt: { type: 'string', format: 'date-time', example: '2026-06-01T10:00:00.000Z' }, endAt: { type: 'string', format: 'date-time', example: '2026-06-01T12:00:00.000Z' }, format: { type: 'string', enum: ['IN_PERSON', 'ONLINE'], example: 'IN_PERSON' }, venue: { type: ['string', 'null'], example: 'Demo hall' }, onlineUrl: { type: ['string', 'null'], format: 'uri', example: 'https://meet.example.test/demo' }, organizer: { type: ['string', 'null'], example: 'Demo department' }, facultyId: { type: 'string', example: 'fac_demo_123' }, categoryId: { type: 'string', example: 'cat_demo_123' }, fieldId: { type: 'string', example: 'field_cultural' }, coverImageUrl: { type: 'string', format: 'uri', example: 'https://res.cloudinary.com/demo/image/upload/demo.jpg' }, coverImagePublicId: { type: 'string', example: 'aswan-university-events/covers/demo' }, registrationUrl: { type: ['string', 'null'], format: 'uri', example: 'https://events.example.test/register' }, status: { type: 'string', enum: ['DRAFT', 'PUBLISHED', 'PENDING', 'REJECTED'], example: 'DRAFT' }, publishedAt: { type: ['string', 'null'], format: 'date-time' }, faculty: { $ref: '#/components/schemas/Faculty' }, category: { $ref: '#/components/schemas/Category' }, field: { $ref: '#/components/schemas/CommunityField' }, images: { type: 'array', items: { $ref: '#/components/schemas/EventImage' } } } },
      PaginatedEvents: { type: 'object', required: ['events', 'pagination'], properties: { events: { type: 'array', items: { $ref: '#/components/schemas/Event' } }, pagination: { $ref: '#/components/schemas/Pagination' } } },
      Pagination: { type: 'object', required: ['page', 'pageSize', 'totalCount', 'totalPages'], properties: { page: { type: 'integer', example: 1 }, pageSize: { type: 'integer', example: 10 }, totalCount: { type: 'integer', example: 2 }, totalPages: { type: 'integer', example: 1 } } },
      AdminStats: { type: 'object', required: ['total', 'published', 'draft', 'today'], properties: { total: { type: 'integer', example: 2 }, published: { type: 'integer', example: 1 }, draft: { type: 'integer', example: 1 }, today: { type: 'integer', example: 0 } } },
      EventOptions: { type: 'object', required: ['faculty', 'categories', 'fields'], properties: { faculty: { $ref: '#/components/schemas/Faculty' }, categories: { type: 'array', items: { $ref: '#/components/schemas/Category' } }, fields: { type: 'array', items: { $ref: '#/components/schemas/CommunityField' } } } },
      CreateEventRequest: { type: 'object', required: ['title', 'description', 'facultyId', 'categoryId', 'fieldId', 'format', 'startAt', 'endAt', 'status', 'coverReceipt'], properties: { title: { type: 'string', example: 'Research workshop' }, description: { type: 'string', example: 'A placeholder event description.' }, summary: { type: 'string', example: 'Short summary' }, facultyId: { type: 'string', example: 'fac_demo_123', description: 'Must match the authorized faculty; the server derives the stored value.' }, categoryId: { type: 'string', example: 'cat_demo_123' }, fieldId: { type: 'string', example: 'field_cultural' }, organizer: { type: 'string', example: 'Demo department' }, format: { type: 'string', enum: ['IN_PERSON', 'ONLINE'], example: 'IN_PERSON' }, startAt: { type: 'string', format: 'date-time', example: '2026-06-01T10:00:00.000Z' }, endAt: { type: 'string', format: 'date-time', example: '2026-06-01T12:00:00.000Z' }, venue: { type: 'string', example: 'Demo hall' }, onlineUrl: { type: 'string', format: 'uri', example: 'https://meet.example.test/demo' }, registrationUrl: { type: 'string', format: 'uri', example: 'https://events.example.test/register' }, status: { type: 'string', enum: ['DRAFT', 'PUBLISHED'], example: 'DRAFT', description: 'Accepted for validation but stored as DRAFT.' }, coverReceipt: { type: 'string', example: 'placeholder.signed.receipt' } } },
      UpdateEventRequest: { type: 'object', description: 'Allowlisted editable fields. Omitted fields retain their stored values. Protected fields are rejected.', properties: { title: { type: 'string', example: 'Updated workshop title' }, description: { type: 'string', example: 'Updated placeholder description.' }, summary: { type: 'string', example: 'Updated summary' }, categoryId: { type: 'string', example: 'cat_demo_123' }, fieldId: { type: 'string', example: 'field_cultural' }, organizer: { type: 'string', example: 'Demo department' }, format: { type: 'string', enum: ['IN_PERSON', 'ONLINE'], example: 'IN_PERSON' }, startAt: { type: 'string', format: 'date-time', example: '2026-06-01T10:00:00.000Z' }, endAt: { type: 'string', format: 'date-time', example: '2026-06-01T12:00:00.000Z' }, venue: { type: 'string', example: 'Demo hall' }, onlineUrl: { type: 'string', format: 'uri', example: 'https://meet.example.test/demo' }, registrationUrl: { type: 'string', format: 'uri', example: 'https://events.example.test/register' } } },
      CoverReceiptResponse: { type: 'object', required: ['receipt'], properties: { receipt: { type: 'string', example: 'placeholder.signed.receipt', description: 'Opaque short-lived server-signed receipt.' } } },
      ApproveEventRequest: { type: 'object', additionalProperties: false, properties: { reviewNote: { type: 'string', example: 'تمت مراجعة البيانات.' } } },
      RejectEventRequest: { type: 'object', additionalProperties: false, required: ['reviewNote'], properties: { reviewNote: { type: 'string', minLength: 1, example: 'يرجى استكمال بيانات المكان.' } } },
      DecisionResponse: { type: 'object', required: ['success'], properties: { success: { type: 'boolean', example: true } } },
    },
  },
} as const
