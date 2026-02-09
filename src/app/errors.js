export class ValidationError extends Error {
  constructor(message, context) {
    super(message)
    this.name = 'ValidationError'
    this.context = context
  }
}

export class ConfigurationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'ConfigurationError'
  }
}

export class LoginError extends Error {
  constructor(message) {
    super(message)
    this.name = 'LoginError'
  }
}

export class RegistrationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'RegistrationError'
  }
}

export class NotFoundError extends Error {
  constructor(message) {
    super(message)
    this.name = 'NotFoundError'
  }
}