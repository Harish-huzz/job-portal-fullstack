import { useEffect, useState } from "react";

function EmployerDashboard({ token, onBack }) {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [applicationLoading, setApplicationLoading] = useState(true);

  const [error, setError] = useState("");
  const [applicationError, setApplicationError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingJobId, setEditingJobId] = useState(null);

  const emptyForm = {
    title: "",
    company_name: "",
    location: "",
    description: "",
    requirements: "",
    salary: "",
    job_type: "Full Time",
  };

  const [form, setForm] = useState(emptyForm);

  // FETCH MY JOBS
  const fetchMyJobs = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/my-jobs/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Unable to load your posted jobs.");
      }

      setJobs(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH EMPLOYER APPLICATIONS
  const fetchApplications = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/applications/employer-applications/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Unable to load applications.");
      }

      setApplications(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setApplicationError(err.message);
    } finally {
      setApplicationLoading(false);
    }
  };

  // LOAD DATA
  useEffect(() => {
    fetchMyJobs();
    fetchApplications();
  }, [token]);

  // FORM INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // CREATE OR UPDATE JOB
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const isEditing = editingJobId !== null;

    const url = isEditing
      ? `${import.meta.env.VITE_API_URL}/api/manage/${editingJobId}/`
      : `${import.meta.env.VITE_API_URL}/api/`;

    try {
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data) || "Unable to save job.");
      }

      setSuccess(
        isEditing ? "Job updated successfully!" : "Job posted successfully!",
      );

      setForm(emptyForm);
      setEditingJobId(null);

      await fetchMyJobs();
    } catch (err) {
      setError(err.message);
    }
  };

  // EDIT JOB
  const handleEdit = (job) => {
    setEditingJobId(job.id);

    setForm({
      title: job.title,
      company_name: job.company_name,
      location: job.location,
      description: job.description,
      requirements: job.requirements,
      salary: job.salary || "",
      job_type: job.job_type,
    });

    setSuccess("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE JOB
  const handleDelete = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/manage/${jobId}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Unable to delete this job.");
      }

      setSuccess("Job deleted successfully!");

      await fetchMyJobs();
      await fetchApplications();
    } catch (err) {
      setError(err.message);
    }
  };

  // CANCEL EDIT
  const cancelEdit = () => {
    setEditingJobId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
  };

  // UPDATE APPLICATION STATUS
  const updateApplicationStatus = async (applicationId, status) => {
    setApplicationError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/applications/update-status/${applicationId}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(JSON.stringify(data));
      }

      setSuccess("Application status updated!");

      await fetchApplications();
    } catch (err) {
      setApplicationError(err.message);
    }
  };

  return (
    <div className="container py-5">
      <button className="btn btn-outline-primary mb-4" onClick={onBack}>
        ← Back to Home
      </button>

      <h2 className="fw-bold">Employer Dashboard</h2>

      <p className="text-secondary mb-4">
        Manage your job postings and applications.
      </p>

      {/* POST / EDIT JOB FORM */}

      <div className="card border-0 shadow-sm p-4 mb-5">
        <h4 className="fw-bold mb-4">
          {editingJobId ? "Edit Job" : "Post a New Job"}
        </h4>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Job Title</label>
              <input
                className="form-control"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Company Name</label>
              <input
                className="form-control"
                name="company_name"
                value={form.company_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Location</label>
              <input
                className="form-control"
                name="location"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Salary</label>
              <input
                className="form-control"
                name="salary"
                value={form.salary}
                onChange={handleChange}
                placeholder="Example: 4 LPA"
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Job Type</label>
              <select
                className="form-select"
                name="job_type"
                value={form.job_type}
                onChange={handleChange}
              >
                <option>Full Time</option>
                <option>Part Time</option>
                <option>Internship</option>
                <option>Contract</option>
              </select>
            </div>

            <div className="col-12">
              <label className="form-label">Job Description</label>
              <textarea
                className="form-control"
                rows="3"
                name="description"
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label">Requirements</label>
              <textarea
                className="form-control"
                rows="3"
                name="requirements"
                value={form.requirements}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button className="btn btn-primary mt-4" type="submit">
            {editingJobId ? "Update Job" : "Post Job"}
          </button>

          {editingJobId && (
            <button
              className="btn btn-outline-secondary mt-4 ms-2"
              type="button"
              onClick={cancelEdit}
            >
              Cancel
            </button>
          )}
        </form>

        {success && <p className="text-success mt-3 mb-0">{success}</p>}

        {error && <p className="text-danger mt-3 mb-0">{error}</p>}
      </div>

      {/* MY POSTED JOBS */}

      <h4 className="fw-bold mb-3">My Posted Jobs</h4>

      {loading && <p>Loading your jobs...</p>}

      {!loading && jobs.length === 0 && (
        <p className="text-secondary">You haven't posted any jobs yet.</p>
      )}

      <div className="row g-3">
        {jobs.map((job) => (
          <div className="col-md-6" key={job.id}>
            <div className="card border-0 shadow-sm p-3 h-100">
              <h5 className="fw-bold">{job.title}</h5>

              <p className="text-secondary mb-1">{job.company_name}</p>

              <p className="text-secondary mb-1">📍 {job.location}</p>

              <p className="mb-1">{job.salary || "Salary not specified"}</p>

              <span className="badge bg-primary align-self-start">
                {job.job_type}
              </span>

              <div className="d-flex gap-2 mt-3">
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => handleEdit(job)}
                >
                  Edit
                </button>

                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => handleDelete(job.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* APPLICATIONS RECEIVED */}

      <div className="mt-5">
        <h4 className="fw-bold mb-3">Applications Received</h4>

        {applicationLoading && <p>Loading applications...</p>}

        {applicationError && <p className="text-danger">{applicationError}</p>}

        {!applicationLoading && applications.length === 0 && (
          <p className="text-secondary">No applications received yet.</p>
        )}

        <div className="row g-3">
          {applications.map((application) => (
            <div className="col-md-6" key={application.id}>
              <div className="card shadow-sm border-0 p-4 h-100">
                <h5 className="fw-bold">Application #{application.id}</h5>

                <p className="mb-2">
                  <strong>Applicant:</strong> {application.applicant_username}
                </p>

                <p className="mb-2">
                  <strong>Email:</strong> {application.applicant_email}
                </p>

                <p className="mb-2">
                  <strong>Applied For:</strong> {application.job_title}
                </p>

                <p className="mb-2">
                  <strong>Company:</strong> {application.company_name}
                </p>

                <p className="mb-2">
                  <strong>Cover Letter:</strong>
                </p>

                <p className="text-secondary">
                  {application.cover_letter || "No cover letter provided."}
                </p>

                {/* VIEW RESUME */}

                <div className="mb-3">
                  <strong>Resume:</strong>

                  {application.resume ? (
                    <div className="mt-2">
                      <a
                        href={
                          application.resume.startsWith("http")
                            ? application.resume
                            : `${import.meta.env.VITE_API_URL}${application.resume}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline-primary btn-sm"
                      >
                        View Resume (PDF)
                      </a>
                    </div>
                  ) : (
                    <p className="text-muted mb-0">No resume uploaded.</p>
                  )}
                </div>

                <p className="mb-3">
                  <strong>Current Status:</strong> {application.status}
                </p>

                <label className="form-label fw-semibold">Update Status</label>

                <select
                  className="form-select"
                  value={application.status}
                  onChange={(e) =>
                    updateApplicationStatus(application.id, e.target.value)
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default EmployerDashboard;
