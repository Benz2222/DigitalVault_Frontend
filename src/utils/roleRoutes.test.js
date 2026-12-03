import { describe, expect, it } from 'vitest'
import { homePathFor, roleForPath, sortRoles } from './roleRoutes'

describe('sortRoles', () => {
  it('sortRoles_MixedOrderAndUnknown_SortedByPriorityAndFiltered', () => {
    expect(sortRoles(['Owner', 'Unknown', 'Admin', 'Owner', 'Executor'])).toEqual(['Admin', 'Executor', 'Owner'])
  })
  it('sortRoles_DifferentCaseFromBe_Normalized', () => {
    expect(sortRoles(['OWNER', 'executor', ' Admin '])).toEqual(['Admin', 'Executor', 'Owner'])
  })
  it('sortRoles_NotArray_ReturnsEmpty', () => {
    expect(sortRoles(null)).toEqual([])
  })
})

describe('roleForPath', () => {
  it('roleForPath_PortalPath_ReturnsRole', () => {
    expect(roleForPath('/verifier/pending')).toBe('LegalVerifier')
    expect(roleForPath('/owner')).toBe('Owner')
  })
  it('roleForPath_SimilarPrefix_DoesNotMatch', () => {
    expect(roleForPath('/ownerx/assets')).toBeNull()
  })
})

describe('homePathFor', () => {
  it('homePathFor_MultipleRoles_UsesHighestPriority', () => {
    expect(homePathFor(['Owner', 'Executor'])).toBe('/executor/orders')
  })
  it('homePathFor_PreferredRoleOwned_UsesPreferred', () => {
    expect(homePathFor(['Owner', 'Executor'], { preferredRole: 'Owner' })).toBe('/owner/assets')
  })
  it('homePathFor_PreferredRoleNotOwned_Ignored', () => {
    expect(homePathFor(['Owner'], { preferredRole: 'Admin' })).toBe('/owner/assets')
  })
  it('homePathFor_FromPathOfOwnedRole_ReturnsFrom', () => {
    expect(homePathFor(['Owner'], { from: '/owner/security' })).toBe('/owner/security')
  })
  it('homePathFor_FromPathOfOtherRole_FallsBackHome', () => {
    expect(homePathFor(['Owner'], { from: '/admin/users' })).toBe('/owner/assets')
  })
  it('homePathFor_NoRoles_ReturnsRoot', () => {
    expect(homePathFor([])).toBe('/')
  })
})
