export class RateLimitedError extends Error {
  constructor() {
    super('AI provider responded with HTTP 429')
    this.name = 'RateLimitedError'
  }
}
