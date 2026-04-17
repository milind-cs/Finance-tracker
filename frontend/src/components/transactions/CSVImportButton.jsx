import { useRef, useState } from 'react'
import Papa from 'papaparse'

export default function CSVImportButton({ onImport }) {
  const ref = useRef()
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState(null)

  const pickFile = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    setResult(null)
    Papa.parse(f, {
      header: true,
      preview: 3,
      complete: (res) => setPreview({ headers: res.meta.fields, rows: res.data }),
    })
  }

  const doImport = async () => {
    if (!file) return
    setImporting(true)
    try {
      const res = await onImport(file)
      setResult(res)
      setPreview(null)
      setFile(null)
      ref.current.value = ''
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="relative">
      <input ref={ref} type="file" accept=".csv" onChange={pickFile} className="hidden" />
      <button onClick={() => ref.current.click()} className="px-4 py-2 rounded-xl text-sm bg-gray-800 hover:bg-gray-700 text-gray-200 font-medium">
        📥 Import CSV
      </button>

      {preview && (
        <div className="absolute right-0 top-12 z-40 bg-gray-900 border border-gray-700 rounded-2xl p-4 w-96 shadow-xl">
          <p className="text-sm font-semibold text-white mb-2">Preview (first 3 rows)</p>
          <p className="text-xs text-gray-400 mb-3">Columns: {preview.headers?.join(', ')}</p>
          <div className="text-xs text-gray-300 overflow-auto max-h-32 mb-4">
            {preview.rows.map((r, i) => (
              <div key={i} className="border-b border-gray-800 py-1">{Object.values(r).join(' | ')}</div>
            ))}
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => { setPreview(null); setFile(null); ref.current.value = '' }} className="px-3 py-1.5 text-xs rounded-lg bg-gray-800 text-gray-300">Cancel</button>
            <button onClick={doImport} disabled={importing} className="px-3 py-1.5 text-xs rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50">
              {importing ? 'Importing…' : 'Confirm Import'}
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className={`absolute right-0 top-12 z-40 p-3 rounded-xl text-xs w-64 ${result.errors?.length ? 'bg-yellow-900/50 border border-yellow-700' : 'bg-green-900/50 border border-green-700'}`}>
          ✅ Imported {result.imported}, skipped {result.skipped}
          {result.errors?.length > 0 && <p className="text-yellow-400 mt-1">{result.errors[0]}</p>}
          <button onClick={() => setResult(null)} className="ml-2 text-gray-400 hover:text-white">✕</button>
        </div>
      )}
    </div>
  )
}
