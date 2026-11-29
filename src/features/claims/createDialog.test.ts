import { describe, expect, it } from 'vitest'
import { useCreateClaimDialog } from './createDialog'

describe('useCreateClaimDialog', () => {
  it('starts closed', () => {
    expect(useCreateClaimDialog.getState().isOpen).toBe(false)
  })

  it('open sets isOpen to true', () => {
    useCreateClaimDialog.getState().open()
    expect(useCreateClaimDialog.getState().isOpen).toBe(true)
  })

  it('close sets isOpen to false', () => {
    useCreateClaimDialog.getState().open()
    useCreateClaimDialog.getState().close()
    expect(useCreateClaimDialog.getState().isOpen).toBe(false)
  })
})
