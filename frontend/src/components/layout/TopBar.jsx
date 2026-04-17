export default function TopBar({ title, children }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-950">
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <div className="flex items-center gap-3">{children}</div>
    </div>
  )
}
