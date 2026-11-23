
import { Link } from "react-router";

function Home() {
  return (
    <div className="max-w-6xl mx-auto">

      {/* Hero Section */}
      <section className="text-center py-16 px-6 bg-shield-light rounded-2xl">

        <h1 className="text-4xl md:text-5xl font-bold text-shield-dark mb-6">
          Welcome to DeepFake Shield
        </h1>

        <p className="text-gray-600 text-lg max-w-2xl mx-auto mb-8">
          Detect manipulated images and videos using AI technology.
          Upload your media and receive an authenticity analysis.
        </p>

        <Link
          to="/scan"
          className="inline-block bg-shield-blue text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Start Scanning
        </Link>

      </section>

      {/* Features Section */}
      <section className="py-14">

        <h2 className="text-3xl font-bold text-center text-shield-dark mb-10">
          Our Features
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-xl font-bold mb-3 text-shield-blue">
              Image Detection
            </h3>
            <p className="text-gray-600">
              Analyze images to identify possible AI manipulation.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-xl font-bold mb-3 text-shield-blue">
              Video Detection
            </h3>
            <p className="text-gray-600">
              Analyze short videos for signs of deepfake manipulation.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-xl font-bold mb-3 text-shield-blue">
              Scan History
            </h3>
            <p className="text-gray-600">
              View your previous scans and their analysis results.
            </p>
          </div>

        </div>

      </section>

      {/* Disclaimer */}
      <section className="bg-gray-100 p-5 rounded-xl text-center mb-8">
        <p className="text-gray-600 text-sm">
          This result is an estimate, not proof.
        </p>
      </section>

    </div>
  );
}

export default Home;
