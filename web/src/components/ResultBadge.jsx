
function ResultBadge({ result }) {

  const styles = {
    real: "bg-green-600 text-white",
    uncertain: "bg-yellow-500 text-black",
    likely_fake: "bg-red-600 text-white"
  };

  const labels = {
    real: "Real",
    uncertain: "Uncertain",
    likely_fake: "Likely Fake"
  };

  return (
    <span
      className={`px-4 py-2 rounded-full font-semibold ${
        styles[result] || "bg-gray-500 text-white"
      }`}
    >
      {labels[result] || "Unknown"}
    </span>
  );
}

export default ResultBadge;
