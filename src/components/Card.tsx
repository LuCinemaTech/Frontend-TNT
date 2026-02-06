export default function Card({
  title,
  children,
  className = '',
}: {
  title?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`bg-gray-800 p-6 rounded-lg shadow-lg ${className}`}>
      {title && <h3 className="text-xl font-semibold mb-4 text-white">{title}</h3>}
      {children}
    </div>
  )
}
