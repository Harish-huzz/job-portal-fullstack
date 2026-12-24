import { useEffect, useState } from "react";

function MyApplications({ token, jobs, onBack }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/applications/my-applications/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error("Unable to load your applications.");
        }

        return data;
      })
      .then((data) => {
        setApplications(data.results || data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [token]);

  const getJob = (application) => {
    const jobId =
      typeof application.job === "object"
        ? application.job.id
        : application.job;

    return jobs.find((job) => job.id === jobId);
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "bg-success";
      case "rejected":
        return "bg-danger";
      default:
        return "bg-warning text-dark";
    }
  };

  return (
    <div className="container py-5">
      <button className="btn btn-outline-primary mb-4" onClick={onBack}>
        ← Back to Home
      </button>

      <h2 className="fw-bold mb-2">My Applications</h2>
      <p className="text-secondary mb-4">
        Track the jobs you have applied for.
      </p>

      {loading && <p>Loading applications...</p>}

      {error && <p className="text-danger">{error}</p>}

      {!loading && !error && applications.length === 0 && (
        <p className="text-secondary">You haven't applied for any jobs yet.</p>
      )}

      {!loading &&
        !error &&
        applications.map((application) => {
          const job = getJob(application);

          return (
            <div className="card shadow-sm border-0 mb-3" key={application.id}>
              <div className="card-body p-4">
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <div>
                    <h5 className="fw-bold mb-2">
                      {job?.title || `Job ID: ${application.job}`}
                    </h5>

                    <p className="text-secondary mb-1">
                      {job?.company_name || "Company information unavailable"}
                    </p>

                    {job?.location && (
                      <p className="text-secondary small mb-2">
                        📍 {job.location}
                      </p>
                    )}
                  </div>

                  <div>
                    <span
                      className={`badge ${getStatusClass(application.status)}`}
                    >
                      {application.status}
                    </span>
                  </div>
                </div>

                <hr />

                <p className="mb-1">
                  <strong>Application ID:</strong> {application.id}
                </p>

                <p className="mb-0 text-secondary small">
                  Applied on:{" "}
                  {application.applied_at
                    ? new Date(application.applied_at).toLocaleDateString()
                    : "Date unavailable"}
                </p>
              </div>
            </div>
          );
        })}
    </div>
  );
}

export default MyApplications;
