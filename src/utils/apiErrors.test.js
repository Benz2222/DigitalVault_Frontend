import { describe, expect, it } from 'vitest'
import { translateApiError, translateFieldErrors } from './apiErrors'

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
  it('translateApiError_BeCode_TranslatedByCode', () => {
    expect(translateApiError({ status: 400, code: 'INVALID_OTP', message: 'x' })).toMatch(/Mã xác nhận không đúng/)
  })
  it('translateApiError_CodeOverride_WinsOverStatus', () => {
    expect(translateApiError({ status: 403, code: 'X' }, { X: 'Riêng.', 403: 'Theo status.' })).toBe('Riêng.')
  })
  it('translateApiError_BePasswordRule_Translated', () => {
    expect(translateApiError({ status: 400, message: 'Password must be 20-128 characters long.' }))
      .toBe('Mật khẩu phải dài từ 20 đến 128 ký tự.')
  })
  it('translateFieldErrors_BeValidation_VietnamesePerField', () => {
    const out = translateFieldErrors({ fieldErrors: { Password: ['Password must contain at least one letter and one digit.'] } })
    expect(out).toEqual({ password: 'Mật khẩu phải có ít nhất một chữ cái và một chữ số.' })
  })
  it('translateApiError_UnknownStatusAndMessage_ReturnsRaw', () => {
    expect(translateApiError({ status: 418, message: 'teapot' })).toBe('teapot')
  })
})
