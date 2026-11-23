
function Card({ title, children }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 shadow-lg">

      <h2 className="text-xl font-bold text-blue-400 mb-4">
        {title}
      </h2>

      <div className="text-gray-300">
        {children}
      </div>

    </div>
  );
}

export default Card;
