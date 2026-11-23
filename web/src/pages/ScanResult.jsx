
import { useParams, Link } from "react-router";

function ScanResult() {
  const { id } = useParams();

  // Temporary sample result
  const result = {
    fileName: "sample_image.jpg",
    status: "Likely Fake",
    confidence: 87,
    explanation:
      "The analysis detected visual inconsistencies that may indicate image manipulation.",
  };

  function getResultStyle(status) {
    if (status === "Real") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Likely Fake") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  }

  return (
    <div className="max-w-3xl mx-auto">

      <h1 className="text-3xl font-bold text-shield-dark mb-3">
        Scan Result
      </h1>

      <p className="text-gray-600 mb-8">
        Analysis report for scan #{id}
      </p>

      <div className="bg-white rounded-xl shadow p-8">

        <h2 className="text-xl font-bold mb-5">
          Analysis Summary
        </h2>

        <div className="mb-6">
          <p className="text-gray-500 text-sm">File Name</p>
          <p className="font-semibold">{result.fileName}</p>
        </div>

        <div className="mb-6">
          <p className="text-gray-500 text-sm mb-2">
            Detection Result
          </p>

          <span className={`inline-block px-4 py-2 rounded-full font-semibold ${getResultStyle(result.status)}`}>
            {result.status}
          </span>
        </div>

        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <p className="font-semibold">Confidence Score</p>
            <p className="font-bold text-shield-blue">
              {result.confidence}%
            </p>
          </div>

          <div
            className="w-full bg-gray-200 rounded-full h-3"
            role="progressbar"
            aria-label="Confidence score"
            aria-valuenow={result.confidence}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              className="bg-shield-blue h-3 rounded-full"
              style={{ width: `${result.confidence}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-blue-50 p-5 rounded-lg">
          <h3 className="font-bold mb-2">
            Detection Explanation
          </h3>

          <p className="text-gray-600">
            {result.explanation}
          </p>
        </div>

        <p className="text-sm text-gray-500 mt-6">
          This result is an estimate, not proof.
        </p>

        <Link
          to="/scan"
          className="inline-block mt-6 bg-shield-blue text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Scan Another File
        </Link>

      </div>
    </div>
  );
}

export default ScanResult;
