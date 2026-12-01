import { StatusCodes } from 'http-status-codes'

export class DomainError extends Error {
  readonly statusCode: number
  readonly code: string

  constructor(params: { code: string; message: string; statusCode?: number }) {
    super(params.message)
    this.name = 'DomainError'
    this.code = params.code
    this.statusCode = params.statusCode ?? StatusCodes.BAD_REQUEST
  }
}
