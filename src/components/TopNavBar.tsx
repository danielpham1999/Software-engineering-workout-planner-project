interface TopNavBarProps {
    title?: string
    onBack?: () => void
    onAdd?: () => void
}

export default function TopNavBar({ 
    title,
    onBack,
    onAdd,
}: TopNavBarProps) {
    return (
        <div className="fixed top-0 left-0 right-0 z-50 bg-black/30 backdrop-blur-md border-b border-white/10">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            {/**back button */}
            <button 
                className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white"
                onClick={onBack}
                aria-label="Go back"
            >←</button>

            <h1 className="text-2xl font-semibold text-center bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{title}</h1>

            <button 
                className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all font-bold text-white"
                onClick={onAdd}
                aria-label="Add exercise"
            >+</button>
          </div>
        </div>
    )
}