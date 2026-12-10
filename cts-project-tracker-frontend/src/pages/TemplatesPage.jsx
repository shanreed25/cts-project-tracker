import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch.js";
import NewTemplateForm from "../components/NewTemplateForm";
import "../styles/HomePage.css"; // reuses home-title, home-heading, project-grid, project-card
import { Link } from "react-router";

function TemplatesPage() {
  const { user } = useAuth();

  // GET /api/templates: an instructor gets their own, an admin gets all of them
  const {
    data: templates,
    setData: setTemplates,
    loading,
    error,
  } = useFetch("/api/templates");

  /*
    POST /api/templates returns the template with user as a plain id
    (it is not populated like GET), so the creator's name is filled in
    from the logged in user, who is always the creator of a new template.
    The new template goes at the top; after a refresh the list is A to Z
  */
  function handleTemplateCreated(template) {
    const withCreator = {
      ...template,
      user: { _id: user._id, username: user.username, email: user.email },
    };
    setTemplates((prev) => [withCreator, ...prev]);
  }

  if (loading) {
    return <p className="state-message">Loading templates...</p>;
  }

  if (error) {
    return (
      <p className="state-error" role="alert">
        {error}
      </p>
    );
  }

  return (
    <>
      <h1 className="home-title">Templates</h1>

      <NewTemplateForm onTemplateCreated={handleTemplateCreated} />

      <div className="home-heading-row">
        <h2 className="home-heading">
          {user.role === "admin" ? "All templates" : "My templates"}
        </h2>
      </div>

      {templates.length === 0 ? (
        <p className="state-message">No templates yet.</p>
      ) : (
        <ul className="project-grid">
          {templates.map((template) => (
            <li className="project-card" key={template._id}>

              {/* a template opens the same details page as a personal project */}
              <h3 className="project-card-name">
                <Link to={`/projects/${template._id}`}>{template.name}</Link>
              </h3>

              <p className="project-card-description">{template.description}</p>

              {/* only admins see other people's templates, so only they need the creator */}
              {user.role === "admin" && (
                <p className="details-progress-count">
                  {/* 
                        covers a creator whose account was deleted. 
                        In that case populate returns null for user 
                    */}
                  Created by {template.user?.username ?? "unknown user"}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default TemplatesPage;
