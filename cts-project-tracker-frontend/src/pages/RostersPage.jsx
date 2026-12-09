import NewRosterForm from "../components/NewRosterForm";
import "../styles/AdminPage.css";

function RostersPage() {
  return (
    <>
      <h1 className="admin-title">Rosters</h1>
      <NewRosterForm />
    </>
  );
}

export default RostersPage;
