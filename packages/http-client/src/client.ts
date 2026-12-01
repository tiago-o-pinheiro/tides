import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { HttpError } from './errors'

export interface CreateHttpClientConfig {
  baseURL: string
  getAccessToken: () => Promise<string | null>
  onRefreshNeeded: () => Promise<string | null>
  timeoutMs?: number
  defaultHeaders?: Record<string, string>
}

type TaggedConfig = InternalAxiosRequestConfig & {
  __tidesRetried?: boolean
  __tidesSkipAuth?: boolean
}

export interface HttpClient {
  get: <TResponse>(path: string, config?: AxiosRequestConfig) => Promise<TResponse>
  post: <TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => Promise<TResponse>
  patch: <TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => Promise<TResponse>
  put: <TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ) => Promise<TResponse>
  delete: <TResponse>(path: string, config?: AxiosRequestConfig) => Promise<TResponse>
  raw: AxiosInstance
}

export const createHttpClient = (config: CreateHttpClientConfig): HttpClient => {
  const instance = axios.create({
    baseURL: config.baseURL,
    timeout: config.timeoutMs ?? 15_000,
    headers: { ...config.defaultHeaders, 'Content-Type': 'application/json' },
  })

  instance.interceptors.request.use(async (request) => {
    const tagged = request as TaggedConfig
    if (tagged.__tidesSkipAuth) return request
    const token = await config.getAccessToken()
    if (token) {
      request.headers.set('Authorization', `Bearer ${token}`)
    }
    return request
  })

  instance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      const axiosError = error as {
        response?: AxiosResponse<{ code?: string; message?: string }>
        config?: TaggedConfig
        code?: string
        message?: string
      }

      const requestConfig = axiosError.config

      if (
        axiosError.response?.status === 401 &&
        requestConfig &&
        !requestConfig.__tidesRetried &&
        !requestConfig.__tidesSkipAuth
      ) {
        const hadBearer = Boolean(
          (requestConfig.headers as { Authorization?: string } | undefined)?.Authorization,
        )
        if (hadBearer) {
          const refreshed = await config.onRefreshNeeded()
          if (refreshed) {
            requestConfig.__tidesRetried = true
            requestConfig.headers.set('Authorization', `Bearer ${refreshed}`)
            return instance.request(requestConfig)
          }
        }
      }

      if (axiosError.response) {
        const status = axiosError.response.status
        const body = axiosError.response.data as
          | { code?: unknown; message?: unknown }
          | null
          | undefined
        const code =
          body && typeof body.code === 'string' && body.code.length > 0
            ? body.code
            : 'UNKNOWN'
        const message =
          body && typeof body.message === 'string' && body.message.length > 0
            ? body.message
            : 'Something went wrong.'
        throw new HttpError({ code, message, status, body })
      }

      const aborted = axiosError.code === 'ECONNABORTED' || axiosError.code === 'ERR_CANCELED'
      throw new HttpError({
        code: aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: aborted ? 'The request took too long.' : "Couldn't reach Tides.",
        status: 0,
      })
    },
  )

  const unwrap = <T>(promise: Promise<AxiosResponse<T>>): Promise<T> =>
    promise.then((response) => response.data)

  return {
    get: <TResponse>(path: string, requestConfig?: AxiosRequestConfig) =>
      unwrap<TResponse>(instance.get(path, requestConfig)),
    post: <TResponse, TBody = unknown>(
      path: string,
      body?: TBody,
      requestConfig?: AxiosRequestConfig,
    ) => unwrap<TResponse>(instance.post(path, body, requestConfig)),
    patch: <TResponse, TBody = unknown>(
      path: string,
      body?: TBody,
      requestConfig?: AxiosRequestConfig,
    ) => unwrap<TResponse>(instance.patch(path, body, requestConfig)),
    put: <TResponse, TBody = unknown>(
      path: string,
      body?: TBody,
      requestConfig?: AxiosRequestConfig,
    ) => unwrap<TResponse>(instance.put(path, body, requestConfig)),
    delete: <TResponse>(path: string, requestConfig?: AxiosRequestConfig) =>
      unwrap<TResponse>(instance.delete(path, requestConfig)),
    raw: instance,
  }
}
