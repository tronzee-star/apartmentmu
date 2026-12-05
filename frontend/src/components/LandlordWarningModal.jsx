import { useEffect, useRef } from 'react'

const LandlordWarningModal = ({ onCancel, onContinue }) => {
  const cancelButtonRef = useRef(null)

  useEffect(() => {
    cancelButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" aria-hidden="true" />
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="landlord-warning-title"
        aria-describedby="landlord-warning-description"
        className="relative w-full max-w-lg rounded-2xl border border-red-200 bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-xl font-bold text-red-700" aria-hidden="true">
            !
          </span>
          <h2 id="landlord-warning-title" className="text-xl font-bold text-red-800">
            Landlord registration warning
          </h2>
        </div>
        <p id="landlord-warning-description" className="mb-6 leading-relaxed text-red-800">
          Landlord registration is only for genuine landlords. If you falsely claim to be a landlord,
          your account and associated email address may be permanently banned.
        </p>
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="rounded-lg bg-red-700 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-red-800"
          >
            Continue
          </button>
        </div>
      </section>
    </div>
  )
}

export default LandlordWarningModal
