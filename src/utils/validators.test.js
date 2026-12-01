import { describe, expect, it } from 'vitest'
import {
  collectErrors, passwordChecks, toRegisterInput, validateConfirmPassword, validateEmail, validateFullName,
  validateIdentityNumber, validateNewPassword, validateOtp, validatePhone,
} from './validators'

describe('validateEmail', () => {
  it('validateEmail_Empty_Required', () => expect(validateEmail('  ')).toMatch(/nhập email/))
  it('validateEmail_BadFormat_Invalid', () => expect(validateEmail('abc@')).toMatch(/không hợp lệ/))
  it('validateEmail_TooLong_Rejected', () => expect(validateEmail(`${'a'.repeat(145)}@x.com`)).toMatch(/150/))
  it('validateEmail_Valid_NoError', () => expect(validateEmail('a@b.vn')).toBe(''))
})

describe('validateNewPassword', () => {
  it('validateNewPassword_Short_Rejected', () => expect(validateNewPassword('Ab@1')).toMatch(/12/))
  it('validateNewPassword_NoDigit_Rejected', () => expect(validateNewPassword('Abcdefghijk@')).toMatch(/chữ số/))
  it('validateNewPassword_NoSpecial_Rejected', () => expect(validateNewPassword('Abcdefghijk1')).toMatch(/đặc biệt/))
  it('validateNewPassword_Valid_NoError', () => expect(validateNewPassword('Owner@123456')).toBe(''))
})

describe('other validators', () => {
  it('validateConfirmPassword_Mismatch_Rejected', () => expect(validateConfirmPassword('a', 'b')).toMatch(/không khớp/))
  it('validateFullName_Over100_Rejected', () => expect(validateFullName('a'.repeat(101))).toMatch(/100/))
  it('validatePhone_Empty_Optional', () => expect(validatePhone('')).toBe(''))
  it('validatePhone_Letters_Rejected', () => expect(validatePhone('abc12345')).toMatch(/không hợp lệ/))
  it('validateIdentityNumber_WithSpaces_Accepted', () => expect(validateIdentityNumber('0790 1234 5678')).toBe(''))
  it('validateIdentityNumber_11Digits_Rejected', () => expect(validateIdentityNumber('12345678901')).toMatch(/12 chữ số/))
  it('validateOtp_Letters_Rejected', () => expect(validateOtp('12ab56')).toMatch(/chữ số/))
})

describe('toRegisterInput', () => {
  it('toRegisterInput_OptionalEmpty_FieldsOmittedAndTrimmed', () => {
    const input = toRegisterInput({
      fullName: ' An ', email: ' a@b.vn ', phone: ' ', identityNumber: '', password: 'p', confirmPassword: 'p',
    })
    expect(input).toEqual({ fullName: 'An', email: 'a@b.vn', password: 'p', confirmPassword: 'p' })
  })
  it('toRegisterInput_IdentityWithSpaces_Normalized', () => {
    const input = toRegisterInput({
      fullName: 'An', email: 'a@b.vn', phone: '0901234567', identityNumber: '0790 1234 5678', password: 'p', confirmPassword: 'p',
    })
    expect(input.identityNumber).toBe('079012345678')
    expect(input.phone).toBe('0901234567')
  })
})

describe('collectErrors', () => {
  it('collectErrors_OnlyFailingFields_Returned', () => {
    expect(collectErrors({ a: () => '', b: () => 'lỗi' })).toEqual({ b: 'lỗi' })
  })
})

describe('passwordChecks', () => {
  it('passwordChecks_PartialPassword_OnlyMetRulesOk', () => {
    expect(passwordChecks('abc1').map((c) => c.ok)).toEqual([false, true, false])
  })
  it('passwordChecks_ValidPassword_AllOk', () => {
    expect(passwordChecks('Owner@123456').every((c) => c.ok)).toBe(true)
  })
})
