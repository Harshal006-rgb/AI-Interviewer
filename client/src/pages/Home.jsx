import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-4xl font-bold max-w-2xl leading-tight">
          Practice Smarter with{" "}
          <span className="text-indigo-400">AI Mock Interviews</span>
        </h2>
        <p className="mt-4 text-slate-400 max-w-xl">
          Upload your resume, get tailored technical and HR questions, and
          receive instant feedback to crack your next interview.
        </p>
        <Link
          to="/dashboard"
          className="mt-8 px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-medium"
        >
          Get Started
        </Link>
      </main>
    </div>
  );
};

export default Home;