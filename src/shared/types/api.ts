export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface ApiErrorBody {
  success: false
  message: string
  data?: unknown
}
