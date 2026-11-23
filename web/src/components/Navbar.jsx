
function Navbar() {
  return (
    <nav className="bg-slate-900 text-white px-8 py-5 flex justify-between items-center">

      {/* Logo */}
      <h1 className="text-2xl font-bold text-blue-400">
        🛡 DeepFake Shield
      </h1>

      {/* Navigation Links */}
      <div className="flex gap-8 items-center">

        <a href="#home" className="hover:text-blue-400">
          Home
        </a>

        <a href="#features" className="hover:text-blue-400">
          Features
        </a>

        <a href="#how-it-works" className="hover:text-blue-400">
          How It Works
        </a>

        <a href="#about" className="hover:text-blue-400">
          About
        </a>

      </div>

      {/* Buttons */}
      <div className="flex gap-3">

        <a
          href="/login"
          className="border border-blue-500 px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Login
        </a>

        <a
          href="/register"
          className="bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Get Started
        </a>

      </div>

    </nav>
  );
}

export default Navbar;
