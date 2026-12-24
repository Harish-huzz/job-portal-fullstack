import { useEffect, useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import "./App.css";
import ApplyJob from "./components/ApplyJob";
import MyApplications from "./components/MyApplications";
import EmployerDashboard from "./components/EmployerDashboard";
function App() {
  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [authPage, setAuthPage] = useState("home");
  const [tokens, setTokens] = useState(() => {
    const savedTokens = localStorage.getItem("tokens");
    return savedTokens ? JSON.parse(savedTokens) : null;
  });
  const [applyingJob, setApplyingJob] = useState(false);
  const [showMyApplications, setShowMyApplications] = useState(false);
  const [showEmployerDashboard, setShowEmployerDashboard] = useState(false);
  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch jobs");
        }
        return response.json();
      })
      .then((data) => {
        setJobs(data.results || data);
        setLoading(false);
      })
      .catch(() => {
        setError("Unable to load jobs. Please try again later.");
        setLoading(false);
      });
  }, []);

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.company_name} ${job.location}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const handleLogin = (data) => {
    const userTokens = {
      access: data.access,
      refresh: data.refresh,
    };

    localStorage.setItem("tokens", JSON.stringify(userTokens));
    setTokens(userTokens);
    setAuthPage("home");
  };

  const handleLogout = () => {
    localStorage.removeItem("tokens");
    setTokens(null);
    setSelectedJob(null);
    setApplyingJob(false);
    setShowMyApplications(false);
    setShowEmployerDashboard(false);
    setAuthPage("home");
  };

  // LOGIN PAGE
  if (authPage === "login") {
    return (
      <Login onLogin={handleLogin} onSwitch={() => setAuthPage("register")} />
    );
  }

  // REGISTER PAGE
  if (authPage === "register") {
    return <Register onSwitch={() => setAuthPage("login")} />;
  }

  // MY APPLICATIONS PAGE
  if (showMyApplications && tokens) {
    return (
      <MyApplications
        token={tokens.access}
        jobs={jobs}
        onBack={() => setShowMyApplications(false)}
      />
    );
  }

  // EMPLOYER DASHBOARD
  if (showEmployerDashboard && tokens) {
    return (
      <EmployerDashboard
        token={tokens.access}
        onBack={() => setShowEmployerDashboard(false)}
      />
    );
  }
  // APPLY JOB PAGE
  if (applyingJob && selectedJob) {
    return (
      <ApplyJob
        job={selectedJob}
        token={tokens?.access}
        onBack={() => setApplyingJob(false)}
      />
    );
  }

  // JOB DETAILS PAGE
  if (selectedJob) {
    return (
      <div className="job-details-page">
        <nav className="navbar bg-white shadow-sm py-3">
          <div className="container">
            <a
              href="#"
              className="navbar-brand fw-bold text-primary fs-3"
              onClick={(e) => {
                e.preventDefault();
                setSelectedJob(null);
              }}
            >
              JobPortal
            </a>

            <div className="ms-auto">
              {tokens ? (
                <button
                  className="btn btn-outline-danger"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={() => setAuthPage("login")}
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </nav>

        <div className="container py-5">
          <button
            className="btn btn-outline-primary mb-4"
            onClick={() => setSelectedJob(null)}
          >
            ← Back to Jobs
          </button>

          <div className="details-card bg-white p-4 p-md-5 shadow-sm">
            <span className="badge bg-primary-subtle text-primary mb-3">
              {selectedJob.job_type}
            </span>

            <h1 className="fw-bold">{selectedJob.title}</h1>
            <h5 className="text-secondary mt-2">{selectedJob.company_name}</h5>

            <p className="text-secondary mt-3">📍 {selectedJob.location}</p>

            <div className="border-top border-bottom py-4 my-4">
              <h5 className="fw-bold">Salary</h5>
              <p className="fs-5 mb-0">
                {selectedJob.salary || "Not specified"}
              </p>
            </div>

            <h4 className="fw-bold mb-3">Job Description</h4>
            <p className="details-text">
              {selectedJob.description || "No description provided."}
            </p>

            <h4 className="fw-bold mt-4 mb-3">Requirements</h4>
            <p className="details-text">
              {selectedJob.requirements || "No requirements provided."}
            </p>

            <button
              className="btn btn-primary btn-lg mt-4"
              onClick={() => {
                if (!tokens) {
                  setAuthPage("login");
                } else {
                  setApplyingJob(true);
                }
              }}
            >
              Apply for Job
            </button>
          </div>
        </div>
      </div>
    );
  }

  // HOMEPAGE
  return (
    <>
      <nav className="navbar navbar-expand-lg bg-white shadow-sm py-3">
        <div className="container">
          <a className="navbar-brand fw-bold text-primary fs-3" href="#">
            JobPortal
          </a>

          <div className="ms-auto d-flex gap-3 align-items-center">
            <a href="#" className="nav-link">
              Home
            </a>
            <a href="#jobs" className="nav-link">
              Find Jobs
            </a>

            {tokens ? (
              <>
                <button
                  className="btn btn-outline-primary"
                  onClick={() => setShowMyApplications(true)}
                >
                  My Applications
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() => setShowEmployerDashboard(true)}
                >
                  Employer Dashboard
                </button>
                <button
                  className="btn btn-outline-danger"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn btn-outline-primary"
                  onClick={() => setAuthPage("login")}
                >
                  Login
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() => setAuthPage("register")}
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="hero text-center">
        <div className="container">
          <h1 className="display-4 fw-bold">
            Find Your <span className="text-primary">Dream Job</span>
          </h1>

          <p className="text-secondary fs-5 mt-3">
            Discover opportunities that match your skills and ambitions.
          </p>

          <form
            className="search-box bg-white shadow p-2 rounded mt-4 mx-auto"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              className="form-control border-0"
              placeholder="Search job title, company or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit" className="btn btn-primary px-4">
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="container py-5" id="jobs">
        <h2 className="fw-bold mb-4">Latest Jobs</h2>

        {loading && <p>Loading jobs...</p>}
        {error && <p className="text-danger">{error}</p>}

        {!loading && !error && (
          <div className="row g-4">
            {filteredJobs.map((job) => (
              <div className="col-md-6 col-lg-3" key={job.id}>
                <div className="job-card h-100 p-4 bg-white">
                  <div className="company-icon mb-3">💼</div>

                  <span className="badge bg-primary-subtle text-primary mb-3">
                    {job.job_type}
                  </span>

                  <h5 className="fw-bold">{job.title}</h5>
                  <p className="text-secondary mb-2">{job.company_name}</p>
                  <p className="text-secondary small">📍 {job.location}</p>

                  <div className="border-top pt-3 mt-3">
                    <strong>{job.salary || "Salary not specified"}</strong>
                  </div>

                  <button
                    className="btn btn-outline-primary w-100 mt-3"
                    onClick={() => setSelectedJob(job)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && filteredJobs.length === 0 && (
          <p className="text-secondary py-4">No jobs found.</p>
        )}
      </section>

      <footer className="bg-dark text-white text-center py-4 mt-5">
        <h4 className="fw-bold">JobPortal</h4>
        <p className="text-white-50 mb-0">
          Find opportunities. Build your future.
        </p>
        <small className="text-white-50">
          © 2026 JobPortal. All rights reserved.
        </small>
      </footer>
    </>
  );
}

export default App;
