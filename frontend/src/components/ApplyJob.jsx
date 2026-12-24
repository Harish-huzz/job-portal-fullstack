import { useState } from "react";

function ApplyJob({ job, token, onBack }) {
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    setError("");
    setResume(null);

    if (!file) return;

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setResume(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("job", job.id);
      formData.append("cover_letter", coverLetter);

      if (resume) {
        formData.append("resume", resume);
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/applications/apply/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Object.entries(data)
            .map(
              ([key, value]) =>
                `${key}: ${Array.isArray(value) ? value.join(", ") : value}`,
            )
            .join(" | ") || "Application failed.",
        );
      }

      setMessage("Application submitted successfully!");
      setCoverLetter("");
      setResume(null);

      e.target.reset();
    } catch (err) {
      setError(err.message || "Unable to submit application.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <button className="btn btn-outline-primary mb-4" onClick={onBack}>
        ← Back to Job
      </button>

      <div className="auth-card mx-auto">
        <h2 className="fw-bold mb-2">Apply for Job</h2>

        <p className="text-secondary">
          {job.title} at {job.company_name}
        </p>

        <form onSubmit={handleSubmit}>
          <label className="form-label fw-semibold">Upload Resume (PDF)</label>

          <input
            className="form-control mb-2"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleResumeChange}
          />

          <small className="text-secondary d-block mb-3">
            PDF only. Maximum file size: 5 MB.
          </small>

          {resume && <p className="text-success">Selected: {resume.name}</p>}

          <label className="form-label fw-semibold">Cover Letter</label>

          <textarea
            className="form-control mb-3"
            rows="6"
            placeholder="Write why you are interested in this job..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            required
          />

          {error && <p className="text-danger">{error}</p>}

          {message && <p className="text-success">{message}</p>}

          <button
            className="btn btn-primary w-100"
            type="submit"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ApplyJob;
