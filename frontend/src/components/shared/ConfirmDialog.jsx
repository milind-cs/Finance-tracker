import { Dialog } from '@headlessui/react'

export default function ConfirmDialog({ open, onClose, onConfirm, title, message }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/60" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="bg-gray-900 rounded-2xl p-6 w-full max-w-sm shadow-xl">
          <Dialog.Title className="text-lg font-semibold text-white mb-2">{title}</Dialog.Title>
          <p className="text-gray-400 text-sm mb-6">{message}</p>
          <div className="flex gap-3 justify-end">
            <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm bg-gray-800 hover:bg-gray-700 text-gray-200">
              Cancel
            </button>
            <button onClick={onConfirm} className="px-4 py-2 rounded-lg text-sm bg-red-600 hover:bg-red-500 text-white">
              Delete
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  )
}
