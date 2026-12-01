import { useCallback, useRef, useState } from 'react'

export interface UseMutationOptions<TInput, TOutput> {
  mutationFn: (input: TInput) => Promise<TOutput>
  onSuccess?: (output: TOutput, input: TInput) => void | Promise<void>
  onError?: (error: unknown, input: TInput) => void | Promise<void>
}

export interface UseMutationResult<TInput, TOutput> {
  mutate: (input: TInput) => Promise<TOutput>
  isPending: boolean
  isSuccess: boolean
  isError: boolean
  error: unknown
  data: TOutput | undefined
  reset: () => void
}

interface MutationState<TOutput> {
  status: 'idle' | 'pending' | 'success' | 'error'
  data: TOutput | undefined
  error: unknown
}

const initialState = <TOutput>(): MutationState<TOutput> => ({
  status: 'idle',
  data: undefined,
  error: undefined,
})

export const useMutation = <TInput, TOutput>(
  options: UseMutationOptions<TInput, TOutput>,
): UseMutationResult<TInput, TOutput> => {
  const mutationFnRef = useRef(options.mutationFn)
  mutationFnRef.current = options.mutationFn
  const onSuccessRef = useRef(options.onSuccess)
  onSuccessRef.current = options.onSuccess
  const onErrorRef = useRef(options.onError)
  onErrorRef.current = options.onError

  const [state, setState] = useState<MutationState<TOutput>>(() => initialState<TOutput>())

  const mutate = useCallback(async (input: TInput): Promise<TOutput> => {
    setState({ status: 'pending', data: undefined, error: undefined })
    try {
      const output = await mutationFnRef.current(input)
      setState({ status: 'success', data: output, error: undefined })
      await onSuccessRef.current?.(output, input)
      return output
    } catch (error) {
      setState({ status: 'error', data: undefined, error })
      await onErrorRef.current?.(error, input)
      throw error
    }
  }, [])

  const reset = useCallback(() => {
    setState(initialState<TOutput>())
  }, [])

  return {
    mutate,
    isPending: state.status === 'pending',
    isSuccess: state.status === 'success',
    isError: state.status === 'error',
    error: state.error,
    data: state.data,
    reset,
  }
}
