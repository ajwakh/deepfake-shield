
function History() {
  // Temporary sample data.
  // Real scan history will come from the backend later.
  const scans = [
    {
      id: 1,
      fileName: "image_sample.jpg",
      type: "Image",
      result: "Real",
      date: "2026-11-20",
    },
    {
      id: 2,
      fileName: "video_sample.mp4",
      type: "Video",
      result: "Likely Fake",
      date: "2026-11-21",
    },
    {
      id: 3,
      fileName: "photo_sample.png",
      type: "Image",
      result: "Uncertain",
      date: "2026-11-22",
    },
  ];

  function getResultStyle(result) {
    if (result === "Real") {
      return "bg-green-100 text-green-700";
    }

    if (result === "Likely Fake") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  }

  return (
    <div className="max-w-6xl mx-auto">

      <h1 className="text-3xl font-bold text-shield-dark mb-3">
        Scan History
      </h1>

      <p className="text-gray-600 mb-8">
        View your previous image and video analysis results.
      </p>

      <div className="bg-white rounded-xl shadow overflow-x-auto">

        <table className="w-full text-left">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-4">File Name</th>
              <th className="p-4">Type</th>
              <th className="p-4">Result</th>
              <th className="p-4">Date</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {scans.map((scan) => (
              <tr key={scan.id} className="border-t border-gray-200">

                <td className="p-4">{scan.fileName}</td>

                <td className="p-4">{scan.type}</td>

                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getResultStyle(scan.result)}`}>
                    {scan.result}
                  </span>
                </td>

                <td className="p-4">{scan.date}</td>

                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => alert(`Viewing scan ${scan.id}. Details will be added later.`)}
                    className="text-shield-blue font-semibold hover:underline"
                  >
                    View
                  </button>
                </td>

              </tr>
            ))}
          </tbody>

        </table>

      </div>

      <p className="text-gray-500 text-sm mt-6">
        This result is an estimate, not proof.
      </p>

    </div>
  );
}

export default History;
