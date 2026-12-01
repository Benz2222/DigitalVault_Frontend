import { describe, expect, it } from 'vitest'
import { translateApiError } from './apiErrors'

describe('translateApiError', () => {
  it('translateApiError_Override_Wins', () => {
    expect(translateApiError({ status: 401, message: 'x' }, { 401: 'Sai.' })).toBe('Sai.')
  })
  it('translateApiError_KnownEnglishMessage_Translated', () => {
    expect(translateApiError({ status: 409, message: 'Email already exists.' })).toBe('Email này đã được sử dụng.')
  })
  it('translateApiError_VietnameseMessage_KeptAsIs', () => {
    expect(translateApiError({ status: 400, message: 'Tên kho đã tồn tại.' })).toBe('Tên kho đã tồn tại.')
  })
  it('translateApiError_UnknownEnglishWithStatus_UsesStatusDefault', () => {
    expect(translateApiError({ status: 403, message: 'Forbidden' })).toMatch(/không có quyền/)
  })
  it('translateApiError_NetworkError_ConnectionMessage', () => {
    expect(translateApiError({ status: 0, message: '' })).toMatch(/kết nối/)
  })
  it('translateApiError_UnknownStatusAndMessage_ReturnsRaw', () => {
    expect(translateApiError({ status: 418, message: 'teapot' })).toBe('teapot')
  })
})
