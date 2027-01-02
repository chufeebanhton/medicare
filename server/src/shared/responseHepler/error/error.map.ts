interface errorBody {
  status: number;
  body: {
    code: string;
    message: string;
  };
}

export const errorMap = {
  // CRUD
  METHOD_NOT_ALLOWED: {
    status: 405,
    body: {
      code: "METHOD_NOT_ALLOWD",
      message: "Method Not Allowed: at Dispatcher",
    },
  },

  ROUTE_NOT_FOUND: {
    status: 404,
    body: {
      code: "404 NOT FOUND",
      message: "ROUTE NOT FOUND",
    },
  },

  INVALID_REQUEST: {
    status: 400,
    body: {
      code: "INVALID_REQUEST",
      message: "Invalid Request",
    },
  },

  INVALID_CREDENTIALS: {
    status: 401,
    body: {
      code: "INVALID_CREDENTIALS",
      message: "Wrong username or password",
    },
  },

  // Body Parser error
  UNSUPPORTED_MEDIA_TYPE: {
    status: 415,
    body: {
      code: "Unsupported Media Type",
      message: "Content-Type must be application/json",
    },
  },

  OVER_SIZE_REQUEST_BODY: {
    status: 413,
    body: {
      code: "Over size request body",
      message: "Request body is too large",
    },
  },

  INVALID_JSON_FORMAT: {
    status: 400,
    body: {
      code: "Invalid JSON format",
      message: "Invalid JSON format",
    },
  },

  // General Error
  INTERNAL_SERVER_ERROR: {
    status: 500,
    body: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Internal server error: Unknow scoped",
    },
  },
  BAD_REQUEST: {
    status: 400,
    body: {
      code: "Bad request",
      message: "Bad request / Unable to read request body",
    },
  },

  DOCTOR_NOT_FOUND: {
    status: 404,
    body: {
      code: "DOCTOR_NOT_FOUND",
      message: "Doctor is not found",
    },
  },

  PATIENT_NOT_FOUND: {
    status: 404,
    body: {
      code: "PATIENT_NOT_FOUND",
      message: "Patient is not found",
    },
  },

  SLOTS_NOT_FOUND: {
    status: 404,
    body: {
      code: "SLOTS_NOT_FOUND",
      message: "Slots are not found",
    },
  },

  SLOTS_NOT_IN_RANGE: {
    status: 400,
    body: {
      code: "SLOTS_NOT_IN_RANGE",
      message: "Schedule date is not in range",
    },
  },

  SLOT_TAKEN: {
    status: 409,
    body: {
      code: "SLOT_TAKEN",
      message: "Slot is taken",
    },
  },

  ANOTHER_SLOT_ACTIVE: {
    status: 409,
    body: {
      code: "ANOTHER_SLOT_ACTIVE",
      message: "You are having another slot booked",
    },
  },

  // DB
  SERVICE_UNAVAILABLE: {
    status: 503,
    body: {
      code: "Service Unavailable",
      message: "Service Unavailable / Unable connecting DB",
    },
  },
  DB_QUERY_FAIL: {
    status: 500,
    body: {
      code: "DB Query is fail",
      message: "Database query is fail",
    },
  },
  // Access Token
  UNAUTHORIZED: {
    status: 401,
    body: {
      code: "Token is not existed",
      message: "Access Token is not existed or has been revoked",
    },
  },
  INVALID_TOKEN: {
    status: 401,
    body: {
      code: "Token is not Invalid",
      message: "Token is not valid",
    },
  },
  TOKEN_EXPIRED: {
    status: 401,
    body: {
      code: "Token has expired",
      message: "Token has expired",
    },
  },
  UNAUTHORIZED_USER: {
    status: 401,
    body: {
      code: "User is not Existed",
      message: "User is not Existed",
    },
  },

  // Header Client error
  UNAUTHORIZED_HEADER: {
    status: 401,
    body: {
      code: "401 Unauthorized",
      message: "Header Invalid",
    },
  },
} as const satisfies Record<string, errorBody>;

export type ErrorCode = keyof typeof errorMap;
