import { HttpError } from '@tides/http-client'
import { describe, expect, it } from 'vitest'
import { isUnreachable, loadFailureReason } from './http-errors'

describe('[http errors]', () => {
  it('Given a request that never got a response, should call the server unreachable', () => {
    const offline = new HttpError({ code: 'NETWORK_ERROR', message: '', status: 0 })
    expect(isUnreachable(offline)).toBe(true)
    expect(loadFailureReason(offline)).toBe("The server couldn't be reached.")
  })

  it('Given the server answered with an error, or anything else went wrong, should say the server answered', () => {
    const serverError = new HttpError({ code: 'UNKNOWN', message: '', status: 500 })
    expect(isUnreachable(serverError)).toBe(false)
    expect(loadFailureReason(serverError)).toBe('The server answered with an error.')
    expect(loadFailureReason(new Error('boom'))).toBe('The server answered with an error.')
  })
})
