
function Admin() {
  const statistics = [
    {
      title: "Total Users",
      value: "120",
      color: "text-blue-600",
      icon: "👥",
    },
    {
      title: "Total Scans",
      value: "350",
      color: "text-purple-600",
      icon: "🔍",
    },
    {
      title: "Real Results",
      value: "200",
      color: "text-green-600",
      icon: "✅",
    },
    {
      title: "Likely Fake",
      value: "100",
      color: "text-red-600",
      icon: "⚠️",
    },
  ];

  const recentScans = [
    {
      id: 1,
      file: "photo_sample.jpg",
      result: "Real",
      date: "2026-11-22",
    },
    {
      id: 2,
      file: "video_sample.mp4",
      result: "Likely Fake",
      date: "2026-11-22",
    },
    {
      id: 3,
      file: "image_test.png",
      result: "Uncertain",
      date: "2026-11-23",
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

      <h1 className="text-3xl font-bold text-shield-dark mb-2">
        Admin Dashboard
      </h1>

      <p className="text-gray-600 mb-8">
        Monitor users and DeepFake Shield system activity.
      </p>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">

        {statistics.map((item) => (
          <div
            key={item.title}
            className="bg-white p-6 rounded-xl shadow"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">
                  {item.title}
                </p>

                <h2 className={`text-3xl font-bold mt-2 ${item.color}`}>
                  {item.value}
                </h2>
              </div>

              <span className="text-3xl">
                {item.icon}
              </span>
            </div>
          </div>
        ))}

      </div>

      {/* Recent Scans */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">

        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-shield-dark">
            Recent Scans
          </h2>
        </div>

        <table className="w-full text-left">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-4">File Name</th>
              <th className="p-4">Result</th>
              <th className="p-4">Date</th>
            </tr>
          </thead>

          <tbody>
            {recentScans.map((scan) => (
              <tr key={scan.id} className="border-t">
                <td className="p-4">{scan.file}</td>

                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getResultStyle(scan.result)}`}>
                    {scan.result}
                  </span>
                </td>

                <td className="p-4">{scan.date}</td>
              </tr>
            ))}
          </tbody>

        </table>

      </div>

      <p className="text-gray-500 text-sm mt-6">
        Dashboard statistics are sample data for frontend development.
      </p>

    </div>
  );
}

export default Admin;
