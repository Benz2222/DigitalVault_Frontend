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
  it('validateNewPassword_Under20_Rejected', () => expect(validateNewPassword('Abcdefghij123456789')).toMatch(/20/))
  it('validateNewPassword_Over128_Rejected', () => expect(validateNewPassword(`a1${'x'.repeat(127)}`)).toMatch(/128/))
  it('validateNewPassword_NoDigit_Rejected', () => expect(validateNewPassword('a'.repeat(20))).toMatch(/chữ số/))
  it('validateNewPassword_NoLetter_Rejected', () => expect(validateNewPassword('1'.repeat(20))).toMatch(/chữ cái/))
  it('validateNewPassword_LettersAndDigitsNoSpecial_Valid', () => expect(validateNewPassword('matkhaudaihon20kytu2026')).toBe(''))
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
  it('toRegisterInput_OnlyBeFields_Trimmed', () => {
    const input = toRegisterInput({ fullName: ' An ', email: ' a@b.vn ', password: 'p', confirmPassword: 'p', agree: true })
    expect(input).toEqual({ fullName: 'An', email: 'a@b.vn', password: 'p' })
  })
})

describe('collectErrors', () => {
  it('collectErrors_OnlyFailingFields_Returned', () => {
    expect(collectErrors({ a: () => '', b: () => 'lỗi' })).toEqual({ b: 'lỗi' })
  })
})

describe('passwordChecks', () => {
  it('passwordChecks_PartialPassword_OnlyMetRulesOk', () => {
    expect(passwordChecks('abc').map((c) => c.ok)).toEqual([false, true, false])
  })
  it('passwordChecks_ValidPassword_AllOk', () => {
    expect(passwordChecks('matkhaudaihon20kytu2026').every((c) => c.ok)).toBe(true)
  })
})
