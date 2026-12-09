import useFetch from "../hooks/useFetch.js";

/*
  instructor list of their rosters
  has its own loading and error state (from useFetch)
*/
function InstructorRosters() {
  // rename data to rosters because my code already used rosters before the hook
  const { data: rosters, loading, error } = useFetch("/api/rosters/mine");

  return (
    <section>
      {/* <div className="home-heading-row">
        <h2 className="home-heading">Instructor Rosters</h2>
      </div> */}

      {loading && <p className="state-message">Loading rosters...</p>}

      {error && (
        <p className="state-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          {rosters.length === 0 ? (
            <p className="state-message">No rosters are assigned to you yet.</p>
          ) : (
            <ul className="project-grid">
              {/* one card per roster*/}
              {rosters.map((roster) => (
                <li className="project-card" key={roster._id}>
                  <h3 className="project-card-name">{roster.name}</h3>

                  <p className="project-card-description">
                    {roster.students.length}{" "}
                    {roster.students.length === 1 ? "student" : "students"}
                  </p>

                  {roster.students.length === 0 ? (
                    <p className="state-message">No students yet.</p>
                  ) : (
                    <ul>
                      {roster.students.map((student) => (
                        <li key={student._id}>
                          {student.username} ({student.email})
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

export default InstructorRosters;
